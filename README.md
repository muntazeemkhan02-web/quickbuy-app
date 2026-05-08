# QuickBuy - Smartphone Buyback App for Dealers

## Core Concept
QuickBuy is a mobile-first app designed for Indian independent mobile dealers to provide instant buyback quotes to customers.

## Tech Stack
- **Frontend**: Next.js (App Router), Tailwind CSS v4, TypeScript
- **Database**: Shared team-db (SQLite via Turso)
- **Theme**: Green and White

## Valuation Logic
The valuation engine is implemented in `src/lib/valuation.ts`. It takes a base price for a model and applies deductions based on condition answers.

## Features
- **Instant Valuation**: Multi-step flow for model selection and condition checking.
- **WhatsApp Integration**: Dealers can share quotes directly with customers.
- **Persistent Storage**: Deals are saved to the `buyback_deals` table.

## Getting Started
1. Project is located at `/home/team/shared/quickbuy`.
2. Run `npm install`.
3. Start the dev server: `npm run dev -- -H 0.0.0.0`.

## Database Schema
- `buyback_models`: Top models with base prices.
- `buyback_deals`: History of generated quotes and customer info.
