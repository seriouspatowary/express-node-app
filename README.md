# Fintech Payment & Settlement System

A full-stack payment gateway simulator built with Express.js, TypeScript, Next.js and React.js. It demonstrates payment fee calculation, idempotent payment creation, secure webhook verification and settlement management.

## Tech Stack

- Node.js and Express.js
- TypeScript (strict mode)
- Next.js and React.js
- Tailwind CSS
- pnpm
- In-memory Map storage
- Node.js Crypto

## Features

- Razorpay and Stripe fee calculation using OOP and the Factory pattern.
- Integer paise-based financial calculations.
- Maximum settlement fee of ₹500 per successful transaction.
- Idempotent payment creation.
- HMAC-SHA256 webhook verification using timingSafeEqual.
- Payment state transition guards.
- Transaction filtering and settlement summaries.
- Interactive checkout and transaction dashboard.

## Setup Instructions

Prerequisites: Node.js 22 LTS or newer, pnpm and Git.

### Backend

```bash
cd backend
pnpm install
cp .env.example .env
pnpm dev
```

Configure PORT and WEBHOOK_SECRET in the backend .env file.

Backend URL: http://localhost:3080

### Frontend

```bash
cd frontend
pnpm install
cp .env.example .env.local
pnpm dev
```

Configure NEXT_PUBLIC_API_URL, API_URL and WEBHOOK_SECRET. Use the same webhook secret as the backend.

Frontend URL: http://localhost:3000

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/payments/create | Create an idempotent payment order |
| POST | /api/payments/webhook | Securely update payment status |
| GET | /api/payments | Retrieve transactions and settlement |
| GET | /api/payments?status=SUCCESS | Filter successful transactions |

## Payment Providers

- Razorpay: 2% fee.
- Stripe: 2.9% + 300 paise.
- Fees are rounded to the nearest paise using integer arithmetic.
- Settlement fees are capped at 50000 paise per successful transaction.

## Payment Lifecycle

Every new payment starts with PENDING status. It can transition to SUCCESS or FAILED only once. Finalized transactions cannot be overwritten.

## Fintech Best Practices

### Why is an idempotency key critical?

Idempotency keys prevent duplicate payment orders when requests are retried because of network failures or repeated user actions.
The server returns the existing order instead of creating another transaction for the same key.

### Why store money in integer paise or cents?

Floating-point arithmetic can introduce precision and rounding errors in financial calculations.
Storing monetary values in integer minor units provides predictable and accurate arithmetic within the supported integer range.

## Webhook Security

Webhook signatures are generated using HMAC-SHA256 and verified against the raw request body with crypto.timingSafeEqual.

Webhook secrets are stored only in server-side environment variables and are never exposed to browser components.

## Testing

Test payment creation, duplicate idempotency keys, invalid input, invalid signatures, successful and failed status updates, finalized-order conflicts and settlement fee caps.

## Limitations

This is a technical assessment simulator, not a production payment gateway integration.

The in-memory store resets when the backend restarts. The Simulate Success endpoint is intended only for local demonstration and must not be exposed in a production environment.

Production systems would require persistent storage, database-level uniqueness constraints, authentication, authorization, rate limiting, audit logging and actual payment gateway integration.