# Payment Gateway UI

A React + TypeScript payment gateway front end built for the **React.js Intern Frontend Assignment (Round 1)**.

The application collects card details with live validation, simulates payment processing through a mock gateway, and manages the payment lifecycle:

**Idle → Processing → Success / Failed / Timeout**

It includes retry handling, idempotent transaction IDs, and persistent transaction history. This is a frontend demonstration project; it does not use a third-party payment SDK such as Stripe, Razorpay, or PayPal.

> **Note:** This project uses a mock payment gateway. It does not process real payments. Use only the sample test data provided in this README.

---

## Author

| Detail | Information |
|---|---|
| **Name** | Kovvuri Rudra Satya Srinivasa Reddy |
| **Email** | srinivasareddykovvuri116@gmail.com |
| **GitHub** | [srinivasareddykovvuri116-dot](https://github.com/srinivasareddykovvuri116-dot) |

## Project links

- **Live demo:** [Payment Gateway UI](https://payment-gateway-6e0eutwktv.vercel.app/)
- **GitHub repository:** [payment-gateway-ui](https://github.com/srinivasareddykovvuri116-dot/payment-gateway-ui)

## Tech stack

| Area | Technology |
|---|---|
| Frontend framework | React with StrictMode |
| Language | TypeScript (without `any`) |
| Build tool | Vite |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Global state | Zustand |
| Mock gateway | Frontend service using `setTimeout` and `AbortSignal` |
| Persistence | Browser `localStorage` |

---

## Getting started

### Prerequisites

- Node.js 18 or newer
- npm

### Installation

Clone the repository and install its dependencies:

```bash
git clone https://github.com/srinivasareddykovvuri116-dot/payment-gateway-ui.git
cd payment-gateway-ui
npm install
```

### Run locally

Start the Vite development server:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Runs TypeScript checks (`tsc -b`) and creates the production build in `dist/` |
| `npm run preview` | Serves the production build locally |

## Deployment

The application is deployed as a static site on **Vercel**.

| Setting | Value |
|---|---|
| Framework preset | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |

There is no backend to deploy. The application should be served over HTTPS (or localhost) because it uses `crypto.randomUUID()`, which requires a secure context.

---

## Project structure

```text
payment-gateway-ui/
├── public/
│   └── favicon.svg
└── src/
    ├── components/
    │   ├── Logo.tsx
    │   ├── PaymentForm.tsx
    │   ├── FormField.tsx
    │   ├── formStyles.ts
    │   ├── CardPreview.tsx
    │   ├── StatusScreen.tsx
    │   ├── TransactionHistory.tsx
    │   └── TransactionDetailModal.tsx
    ├── hooks/
    │   ├── usePaymentForm.ts
    │   ├── usePaymentFlow.ts
    │   └── useSlowNetworkNotice.ts
    ├── services/
    │   └── mockGateway.ts
    ├── store/
    │   └── usePaymentStore.ts
    ├── types/
    │   └── payment.ts
    ├── utils/
    │   ├── cardUtils.ts
    │   ├── validation.ts
    │   └── storage.ts
    ├── App.tsx
    ├── main.tsx
    └── index.css
```

### Separation of concerns

- **Components:** UI rendering and layout.
- **Hooks:** Form state, validation flow, payment lifecycle, retry handling, and slow-network feedback.
- **Services:** Mock payment gateway logic.
- **Store:** Global payment state and transaction history.
- **Utilities:** Card formatting, card detection, validation rules, and local storage helpers.
- **Types:** Shared TypeScript types for payment data and transactions.

---

## Features

### 1. Payment form

- Cardholder name, card number, expiry date, CVV, amount, and currency fields.
- Per-field validation: errors appear on blur and update as the user types.
- The **Pay Now** button remains disabled until the form is valid.
- Visible labels for all inputs.
- Accessible error messages connected with `aria-describedby` and `aria-invalid`, and announced using `role="alert"`.

### 2. Validation rules

| Field | Validation |
|---|---|
| Cardholder name | Required; at least 2 characters. Allows letters from any language, spaces, dots, hyphens, and apostrophes. |
| Card number | Required; 16 digits, or 15 digits for Amex. |
| Expiry date | Must use `MM/YY`; month must be 01–12; expired dates are rejected. The current month is valid. |
| CVV | 3 digits, or 4 digits for Amex. Revalidated when the detected card type changes. |
| Amount | Required; greater than 0 and at most 1,000,000; maximum 2 decimal places; digits and `.` only. |
| Currency | INR or USD. |

### 3. Card detection and formatting

- Card numbers are automatically formatted with a space after every four digits.
- Card type is detected from the leading digits and shown in the form and card preview.

Supported card types:

| Card type | Detection rule | CVV length |
|---|---|---|
| Visa | Starts with `4` | 3 digits |
| Mastercard | Starts with `51–55` or `2221–2720` | 3 digits |
| American Express (Amex) | Starts with `34` or `37` | 4 digits |

The expiry field automatically inserts `/`, and the CVV input length is limited according to the detected card type.

### 4. Live card preview

The preview updates as the user enters:

- Formatted card number
- Cardholder name
- Expiry date
- Detected card type
- Amount and selected currency

Placeholders are displayed when fields are empty.

### 5. Payment lifecycle

The application supports five payment states:

| State | Behaviour |
|---|---|
| Idle | The user can enter payment details. |
| Processing | Displays a processing screen while the mock gateway handles the request. |
| Success | Displays a successful payment message and receipt. |
| Failed | Displays the payment failure reason. |
| Timeout | Displays a timeout message when the request exceeds the allowed time. |

In the normal mock-gateway case, processing takes approximately 2 seconds. A successful receipt includes the amount, card details, attempts used, and transaction ID.

### 6. Mock payment gateway

The service is implemented in `src/services/mockGateway.ts`.

`processPaymentRequest(payload, signal)` returns a Promise and randomly selects an outcome:

| Outcome | Probability | Behaviour |
|---|---:|---|
| Success | Approximately 60% | Resolves after 2 seconds. |
| Failed | Approximately 25% | Resolves after 2 seconds with a failure reason. |
| Timeout | Approximately 15% | The mock response would take 8 seconds. |

Example failure reasons include:

- Insufficient funds
- Card declined by issuing bank
- Do not honor
- Suspected fraud — transaction blocked

The service uses `setTimeout` and listens to the supplied `AbortSignal`. If the request is aborted, it rejects with an `AbortError`.

### 7. Timeout and slow-network handling

- Each payment attempt has a 6-second timeout.
- `AbortController.abort()` is called when the timeout is reached.
- An `AbortError` moves the payment flow to the **Timeout** state.
- Timers and abort controllers are cleaned up after completion and when the component unmounts.
- After approximately 3 seconds, the user sees a **Taking longer than usual** message.

### 8. Retry handling

- Failed and timed-out payments can be retried.
- A maximum of 3 attempts is allowed per transaction.
- The current attempt is displayed as `Attempt X of 3`.
- After the third unsuccessful attempt, retry is unavailable and a final failure message is displayed.
- Retries reuse the original transaction ID, preventing duplicate history entries.

### 9. Idempotency

A transaction ID is generated once using `crypto.randomUUID()` before the first attempt.

The same `PaymentPayload.transactionId` is reused for every retry of that payment.

### 10. Transaction history

- Displays the transaction amount, status, shortened transaction ID, and date/time.
- Persists transactions in `localStorage` using the key `payflow_transactions_v1`.
- Selecting a transaction opens a detail dialog containing its full ID, amount, cardholder, card type, last four card digits, attempts used, outcome note, and timestamp.
- Retries update the existing transaction instead of creating duplicate entries.
- A **Clear** button removes the transaction history.

### 11. State management with Zustand

The Zustand store manages:

- Payment lifecycle status and status message
- Active payment context (`transactionId`, `attempt`, and `maxAttempts`)
- Transaction history
- Selected transaction

Form field values remain in local React `useState` inside `usePaymentForm`.

**Why Zustand?**

The application has a relatively small amount of global state and a limited set of actions. Zustand avoids the provider, reducer, and action boilerplate required by Redux Toolkit. Its `getState()` API also allows the store to be accessed outside React, including in the double-submit guard and retry logic.

### 12. Error handling

- Gateway failures and network errors are handled separately.
- Aborted requests are handled as timeouts.
- Raw error objects are not displayed to users; friendly messages are used instead.
- Storage errors, such as quota or restricted-environment errors, are caught safely.

### 13. Accessibility

- All form inputs have visible labels.
- Validation errors are linked to their inputs.
- The result screen uses an `aria-live` region.
- Focus moves to the result heading after payment state changes, including retries.
- Focus returns to the first form field after selecting **New Payment** or **Back to Form**.
- The transaction detail dialog uses `role="dialog"` and `aria-modal`, moves focus into the dialog, traps Tab navigation, closes with Escape, and restores focus to the opening item.
- Timestamps use the semantic `<time>` element.

### 14. Responsive design

The layout uses a mobile-first Tailwind CSS approach.

- On mobile, the form and transaction history use a single-column layout.
- On larger screens, the form and history appear side by side.
- Fields stack on smaller screens.
- The layout is designed for viewport widths of 375px and 1280px.

### 15. Branding

A custom inline SVG logo, featuring a payment card and verified-check badge, is used in the application header and as the browser favicon (`public/favicon.svg`).

---

## Testing the application

The mock application accepts any 16-digit card number (15 digits for Amex) that satisfies its configured validation rules. The Luhn checksum is not enforced.

### Sample test data

Use these sample values to test the supported card types:

| Card type | Card number | CVV | Expiry |
|---|---|---|---|
| Visa | `4242 4242 4242 4242` | `123` | `08/28` |
| Mastercard | `5555 5555 5555 4444` | `123` | `08/28` |
| Mastercard (2-series) | `2221 0000 0000 0009` | `123` | `12/27` |
| American Express | `3782 8224 6310 005` | `1234` | `08/28` |

For the other fields, you can use:

| Field | Example |
|---|---|
| Cardholder name | `Tony Stark` |
| Amount | `1500.00` |
| Currency | `INR` |

These are demonstration values only. Do not enter real card details.

### Validation test cases

| Test | Input | Expected result |
|---|---|---|
| Empty cardholder name | Empty value | Required-field error |
| Short cardholder name | `A` | Minimum 2 characters |
| Invalid expiry month | `13/28` | `Invalid month` |
| Expired card | `01/20` | `Card has expired.` |
| Invalid Visa CVV | `12` | `CVV must be 3 digits.` |
| Zero amount | `0` | `Amount must be greater than 0.` |
| More than 2 decimal places | `100.123` | Maximum 2 decimal places |

### Testing payment outcomes

Payment outcomes are random. During development, you can temporarily change the random value in `src/services/mockGateway.ts` to force an outcome:

```typescript
const roll = 0.1; // Success
```

```typescript
const roll = 0.7; // Failed
```

```typescript
const roll = 0.9; // Timeout
```

Restore the original `Math.random()` behaviour after testing.

---

## Assumptions

- The frontend mock gateway is used as permitted by the assignment; no backend has been implemented.
- Luhn checksum validation is not enforced so reviewers can test with arbitrary card numbers. An `isValidLuhn` utility exists in `utils/cardUtils.ts` if stricter validation is required.
- A card expiring in the current month is treated as valid.
- Amex card numbers use the same four-digit grouping format as other supported cards.
- The maximum transaction amount is 1,000,000.
- The mock gateway does not generate non-abort network errors, so the frontend network-error branch is present but is not triggered by the demo service.
- Transaction history keeps the latest status for each transaction ID.

## Known limitations

- Automated tests have not been added.
- Refreshing the page during an in-flight payment drops that attempt; it is not recorded.
- Only INR and USD currencies are supported.
- The application currently supports a dark theme only.

## Assignment compliance

| Requirement | Status |
|---|---|
| Payment form with per-field validation and disabled submit until valid | Completed |
| Card formatting, type detection, badge, expiry validation, and CVV rules | Completed |
| INR/USD currency selector | Completed |
| Live card preview | Completed |
| Payment lifecycle with distinct result screens | Completed |
| Mock gateway with AbortSignal and 60/25/15 outcome probabilities | Completed |
| 6-second timeout using AbortController | Completed |
| Retry handling with a maximum of 3 attempts and the same transaction ID | Completed |
| Transaction history persisted in localStorage with a detail view | Completed |
| Idempotency using `crypto.randomUUID()` | Completed |
| Modular project structure and separation of concerns | Completed |
| TypeScript types without `any` | Completed |
| Zustand global state management | Completed |
| Separate gateway/network error handling and friendly messages | Completed |
| Responsive layout and accessibility support | Completed |
| Deployment and project documentation | Completed |

---

**Built with React, TypeScript, Vite, Tailwind CSS, and Zustand.**
