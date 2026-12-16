# Cosmic Breeze — complete website package

This ZIP includes the latest saved source code, all source media, production client/Worker builds, database schema/migrations, tests and a snapshot of the published public storefront.

Published source commit: `003cc6c9bdc2d9ade5e05ac821d4a5cb4f73fad9`.
Packaged on 2026-11-17 02:02 Asia/Dhaka.

Includes the compact hero, scrollable full catalog, individual photo framing, and editable promo banners.

## Contents

- `src/`, `shared/`, `server/`: application and backend source.
- `public/`: logos, icons, bundled product photos and downloaded live uploaded images.
- `dist/client/`: built frontend; `dist/server/index.js`: built Cloudflare Worker.
- `db/`, `drizzle/`: D1 schema and ordered migrations.
- `exports/storefront.json`: current public catalog, category photos, hero photos and promo banner settings.
- `exports/restore-storefront.sql`: optional public storefront restore for a clean migrated database.
- `exports/media-manifest.json`: uploaded images and their R2 object keys.
- `package-lock.json`: reproducible dependency versions.

## Build and checks

Requires Node 22.13+ (Node 24 recommended) and npm:

```sh
npm ci
npm run check
npm run build
npm test
```

## Backend and deployment

This is a working React/TypeScript + Cloudflare Worker application. A static-only upload does not provide checkout, administration, uploads or database persistence. Deploy the Worker with a D1 binding named `DB` and an R2 binding named `BUCKET`. Apply the SQL migrations in order before serving requests.

On a NEW, clean migrated database, optionally apply `exports/restore-storefront.sql` before the first catalog request to reproduce the exported public catalog. This script updates matching product IDs; review it before running it against an existing store. It is not an orders/customers backup.

Restore the downloaded uploaded photos to R2 using the `products/<filename>` keys in `exports/media-manifest.json`. The matching files are in `public/images/uploads/`. The source catalog photos already exist under `public/images/`.

The existing `.openai/hosting.json` identifies the ORIGINAL hosted Site. Keep it only when updating that same Site. Register a separate Site/project and use its own identity/bindings for a separate deployment.

For hosting outside Sites, replace the trusted Sites account-verification integration with equivalent authentication middleware. Never accept spoofed `oai-authenticated-*` headers from untrusted requests. See `README.md` for architecture and payment requirements.

## Private configuration

Runtime secrets are NOT included. Set the values in `.env.example` through the host's private environment settings. The store owner display name is Sumon and the requested primary administrator email is shahriahasan2020@gmail.com. Verified account access and a separate store password remain required. SSLCommerz payment credentials must be configured and tested before live payment activation.

Orders, customer personal information, administrator passwords/hashes/sessions, private coupon records and other live database records are NOT included. Obtain a separate authorized D1/R2 backup from the hosting provider if a full operational database backup is required.

Visual device/browser testing was not available in the authoring environment. The included code has automated commerce and theme checks.
