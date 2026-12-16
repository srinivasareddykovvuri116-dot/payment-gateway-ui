# Payment Gateway UI

A React + TypeScript payment gateway front end built for the **React.js Intern Frontend Assignment (Round 1)**. It collects card details with live validation, simulates a payment gateway with a mock service, and manages the full payment lifecycle (Idle → Processing → Success / Failed / Timeout) with retry handling, idempotent transaction IDs and persistent transaction history. No third-party payment SDK (Stripe, Razorpay, PayPal, etc.) is used.

## Author

| | |
|---|---|
| **Name** | Kovvuri Rudra Satya Srinivasa Reddy |
| **Email** | srinivasareddykovvuri116@gmail.com |
| **GitHub** | [https://github.com/srinivasareddykovvuri116-dot](https://github.com/srinivasareddykovvuri116-dot) |

## Links

- **Live demo:** [https://payment-gateway-ui-837.netlify.app/](https://payment-gateway-ui-837.netlify.app/)
- **Repository:** [https://github.com/srinivasareddykovvuri116-dot/payment-gateway-ui](https://github.com/srinivasareddykovvuri116-dot/payment-gateway-ui)

## Tech stack

| Area | Choice |
|---|---|
| Framework | React (with StrictMode) |
| Language | TypeScript (no `any`) |
| Build tool | Vite |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Global state | Zustand |
| Gateway | Mock service in the frontend (`setTimeout` + `AbortSignal`) |
| Persistence | `localStorage` |

## Getting started

### Prerequisites
- Node.js 18 or newer
- npm

### Install and run

```bash
git clone https://github.com/srinivasareddykovvuri116-dot/payment-gateway-ui.git
cd payment-gateway-ui
npm install
npm run dev
```

The app runs at [http://localhost:5173](http://localhost:5173).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check (`tsc -b`) and create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |

### Deployment

Deployed as a static site on Netlify (build command `npm run build`, publish directory `dist`). There is no backend to deploy. The app must be served over HTTPS (or localhost) because it uses `crypto.randomUUID()`, which needs a secure context.

## Project structure

```text
src/
├── components/
│   ├── Logo.tsx                   App logo (inline SVG)
│   ├── PaymentForm.tsx            Form layout and wiring
│   ├── FormField.tsx              Reusable labelled input with linked error message
│   ├── formStyles.ts              Shared Tailwind class constants for fields
│   ├── CardPreview.tsx             Live card preview
│   ├── StatusScreen.tsx           Result screens, retry button, receipt
│   ├── TransactionHistory.tsx     History list
│   └── TransactionDetailModal.tsx Accessible detail dialog
├── hooks/
│   ├── usePaymentForm.ts          Form state, formatting, per-field validation
│   ├── usePaymentFlow.ts          Lifecycle, 6s abort, retry, idempotency
│   └── useSlowNetworkNotice.ts    "Taking longer than usual" notice
├── services/
│   └── mockGateway.ts             Mock gateway (payload + AbortSignal → Promise)
├── store/
│   └── usePaymentStore.ts         Zustand store (lifecycle, history, selection)
├── types/
│   └── payment.ts                 PaymentPayload, Transaction, PaymentStatus, CardType...
├── utils/
│   ├── cardUtils.ts               Formatting, card detection, input sanitizers
│   ├── validation.ts               Field validation rules
│   └── storage.ts                  localStorage load/save helpers
├── App.tsx                         Page layout and focus handling
├── main.tsx                        Entry point
└── index.css                       Tailwind import and base styles
public/
└── favicon.svg                     App icon
```

Separation of concerns: components only render; validation, formatting, API calls and lifecycle logic live in `utils/`, `hooks/` and `services/`.

## Features

### Payment form

- Fields: cardholder name, card number, expiry (MM/YY), CVV, amount, currency.
- Validation is per field: errors appear on blur, then update as the user types. Errors are never all shown at once on submit.
- The **Pay Now** button is disabled until the whole form is valid.
- Every input has a visible label. Errors are linked with `aria-describedby` and `aria-invalid`, and announced with `role="alert"`.

### Validation rules

| Field | Rule |
| --- | --- |
| Cardholder name | Required, at least 2 characters, letters (any language), spaces, dots, hyphens and apostrophes only |
| Card number | Required; 16 digits (15 for Amex) |
| Expiry | Must match `MM/YY`, month 01–12, and must not be in the past (current month is still valid) |
| CVV | 3 digits, or 4 digits for Amex; re-validated when the card type changes |
| Amount | Required, greater than 0, at most 1,000,000; max 2 decimal places; digits and `.` only |
| Currency | INR or USD |

### Card handling

- Card number auto-formats with a space every 4 digits (`4242 4242 4242 4242`).
- Card type is detected from the leading digits and shown as a badge in the preview and a "Detected:" label:
  - **Visa**: starts with `4`
  - **Mastercard**: `51–55` and `2221–2720`
  - **Amex**: `34` or `37` (number capped at 15 digits, CVV length 4)
- Expiry auto-inserts the `/`. CVV length is limited by card type.

### Live card preview

Shows the formatted card number, cardholder name, expiry date, card type badge and the amount in the selected currency, updating as the user types. Placeholders (`•••• •••• •••• ••••`, `CARDHOLDER NAME`, `MM/YY`) show when fields are empty.

### Payment lifecycle

States: **Idle, Processing, Success, Failed, Timeout**. On submit the form is replaced by a status screen with a distinct title, colour badge and message for each state. Processing lasts about 2 seconds in the normal case. Success shows a receipt (amount, card, attempts used, transaction ID); failures show the gateway's reason.

### Mock gateway (`services/mockGateway.ts`)

`processPaymentRequest(payload, signal)` returns a Promise and randomises the outcome inside the service:

| Outcome | Probability | Behaviour |
| --- | --- | --- |
| Success | ~60% | Resolves after 2s |
| Failed | ~25% | Resolves after 2s with a reason (for example "Insufficient funds", "Card declined by issuing bank", "Do not honor", "Suspected fraud — transaction blocked") |
| Timeout | ~15% | Would respond after 8s |

Delays use `setTimeout`. The service listens to the `AbortSignal` and rejects with an `AbortError` when it is aborted.

### Timeout handling

The frontend starts a 6-second timer for every attempt and calls `AbortController.abort()` when it fires. The resulting `AbortError` moves the flow to the **Timeout** state. Timers and controllers are cleaned up on completion and on unmount. After about 3 seconds of waiting, a "taking longer than usual" message is shown.

### Retry logic

- Failed and timed-out payments offer a **Retry** button labelled "Retry Payment (Attempt 2 of 3)". The current attempt is always shown as "Attempt X of 3".
- Maximum 3 attempts per transaction. After the third failed attempt the retry button is disabled ("Retry unavailable") and a final failure message is shown.
- A retry reuses the same transaction ID, so the history never contains duplicates.

### Idempotency

A transaction ID is generated once with `crypto.randomUUID()` before the first attempt and sent in every request (`PaymentPayload.transactionId`) for that payment.

### Transaction history

- Shows amount, status, shortened ID and date/time for each transaction.
- Persisted in `localStorage` (key `payflow_transactions_v1`), so it survives page refreshes.
- Click an entry to open a detail dialog (full ID, amount, cardholder, card type and last 4 digits, attempts used, outcome note, timestamp).
- Each transaction has one entry; retries update it in place (latest status wins).
- A **Clear** button empties the history.

### State management (Zustand)

The store holds the lifecycle `status`, `statusMessage`, the active payment context (`transactionId`, `attempt`, `maxAttempts`), the `transactions` list and the selected transaction. Form field values stay in local `useState` inside `usePaymentForm`, as allowed by the brief.

**Why Zustand instead of Redux Toolkit:** the state is small and has a handful of actions. Zustand needs no providers, reducers or action boilerplate, and the store can be read with `getState()` outside React (used by the double-submit guard and retry).

### Error handling

- **Gateway failures** (a returned `Failed` response) and **network errors** (any non-abort error) are handled in separate branches.
- Timeouts (abort) are a third, separate state.
- Raw error objects are never shown; users always see a friendly message, for example "Unable to reach the payment network. Please check your connection and try again."
- Storage errors (quota, restricted environments) are caught and ignored safely.

### Real-world payment UX

- **Double-submit prevention:** the form is replaced while processing, and `executeAttempt` ignores calls while the status is Processing.
- **Slow network feedback:** processing spinner plus a delayed "taking longer than usual" notice.
- **Clear feedback at every stage:** status badge, attempt counter, messages and a receipt.
- **Sensitive data:** the full card number and CVV are never stored or sent in the payload; only the last 4 digits and card type are kept.

### Accessibility

- Visible labels on all inputs; errors linked via `aria-describedby`.
- Result screen is an `aria-live` region, and focus moves to its heading after each state change (including retries).
- After "New Payment" / "Back to Form", focus returns to the first form field.
- The detail dialog uses `role="dialog"` and `aria-modal`, moves focus in, traps Tab, closes with Esc, and returns focus to the item that opened it.
- Timestamps use the semantic `<time>` element.

### Responsiveness

Mobile-first Tailwind layout designed for 375px and 1280px: single column on mobile, form and history side by side on large screens, fields stack on small screens.

### Branding

A custom inline-SVG logo (payment card with a verified check badge) is shown in the header and used as the browser favicon (`public/favicon.svg`).

## Testing the app

Any 16-digit number is accepted (Amex: 15 digits). Example data:

| Card | Number | CVV | Expiry |
| --- | --- | --- | --- |
| Visa | 4242 4242 4242 4242 | 123 | 08/28 |
| Mastercard | 5555 5555 5555 4444 | 123 | 08/28 |
| Mastercard (2-series) | 2221 0000 0000 0009 | 123 | 12/27 |
| Amex | 3782 8224 6310 005 | 1234 | 08/28 |

Use any name (for example `Tony Stark`) and any amount (for example `1500.00`).

Validation examples: expiry `11/26` or `01/20` → "Card has expired."; expiry `13/28` → "Invalid month"; Visa with CVV `12` → "CVV must be 3 digits."; amount `0` → "Amount must be greater than 0."

Outcomes are random. To force one while developing, temporarily change `roll` in `src/services/mockGateway.ts` to `0.1` (success), `0.7` (failure) or `0.9` (timeout), then restore `Math.random()`.

## Assumptions

- A frontend mock gateway is used (allowed by the brief); no backend was built.
- The **Luhn checksum is not enforced**, so reviewers can test with arbitrary card numbers. `isValidLuhn` exists in `utils/cardUtils.ts` if stricter validation is wanted.
- A card expiring in the current month is treated as valid.
- Amex numbers use the same 4-digit grouping as other cards, as the brief specifies spaces every 4 digits.
- Amounts are limited to 1,000,000 per transaction.
- The mock gateway never throws a non-abort network error, so the network-error branch exists in the frontend but is not triggered in the demo.
- History keeps the latest status per transaction ID.

## Known limitations

- No automated tests.
- Refreshing during an in-flight payment drops that attempt; it is not recorded.
- Only INR and USD are supported.
- Dark theme only.

## Brief compliance summary

| Requirement | Status |
| --- | --- |
| Payment form with real-time per-field validation, submit disabled until valid | Done |
| Card auto-format, type detection and badge, past-expiry rejection, CVV rules | Done |
| INR/USD currency selector | Done |
| Live card preview | Done |
| Lifecycle states with distinct result screens, ~2s processing | Done |
| Mock gateway service with AbortSignal, 60/25/15 outcomes | Done |
| 6s timeout via AbortController | Done |
| Retry (max 3, attempt counter, same transaction ID, final failure message) | Done |
| Transaction history persisted in localStorage with detail view | Done |
| Idempotency via `crypto.randomUUID()` | Done |
| Modular code, folder structure, logic outside JSX | Done |
| TypeScript with defined types, no `any` | Done |
| Zustand global state | Done |
| Separate network vs API error handling, friendly messages | Done |
| Responsive (375px / 1280px) and accessible | Done |
| Deployment and README | Done |
