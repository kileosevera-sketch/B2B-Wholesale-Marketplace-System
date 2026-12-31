# Wholesale Data Integration Notes

## Current mode

The project currently contains only the React/Vite frontend. No README, SQL schema, migration, FastAPI source, or database connection configuration was present when the pages were implemented. A local MySQL port responded, but there is no MySQL CLI or database credential/configuration in this project, so table columns and foreign-key relationships could not be inspected.

The existing `b2b_wholesale_marketplace` database was not queried, modified, recreated, or migrated. The sample records in `src/wholesaleData.js` are frontend-only view data and do not claim to represent verified MySQL rows or columns.

The business rule is reflected in the samples: every wholesale order references exactly one product type. Separate product types use separate order IDs. No `ORDER_ITEM` table is introduced.

## Optional FastAPI mode

Copy `.env.example` to `.env.local` and set `VITE_USE_API=true` only after a FastAPI service is available at `VITE_API_BASE_URL`. In API mode, these frontend resource routes are expected:

- `GET /business-customers` returns `{ "customers": [], "orders": [], "payments": [], "suppliers": [] }`.
- `GET /wholesale-orders` returns `{ "orders": [], "buyers": [], "suppliers": [], "payments": [] }`.
- `GET /transactions` returns `{ "transactions": [], "buyers": [], "suppliers": [] }`.

The response objects are presentation DTOs consumed by the React pages. They are not proposed database columns. The API should map only fields and relationships confirmed from the actual six-table schema (`ADMIN`, `SUPPLIER`, `BUYER`, `STOCKS`, `ORDERS`, `PAYMENT`). Do not assume the sample identifiers, column names, or relationships are present in MySQL.

For the current screens, the presentation DTOs need buyer profile/contact and summary values; order identity, buyer/supplier/product references, one product name/SKU, quantity, unit price, calculated order amount, date, and optional status; and payment identity, related order reference, amount, optional paid timestamp/status/reference. Transactions are composed for display from the order and payment DTOs. The backend should calculate customer aggregates from verified, non-cancelled order records and return them as view values. These names describe the frontend contract only.

When the API runs on a different origin, configure FastAPI CORS to allow the Vite frontend origin (for example `http://localhost:5174`).

The pages expect linked DTO data for order-to-buyer, order-to-supplier, order-to-product, and payment-to-order display. Verify the actual schema and payment cardinality before implementing those joins in FastAPI. Keep payment status and registration metadata optional if the database does not store them.

With API mode enabled, the three new pages display loading, empty, and retryable error states. With API mode disabled (the default), they use the clearly identified sample dataset.
