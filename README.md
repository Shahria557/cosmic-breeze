# Cosmic Breeze

A responsive, database-backed Bangladesh e-commerce store built from the supplied Cosmic Breeze HTML and product-image ZIP. React + TypeScript handles the storefront; a bundled Cloudflare Worker handles authenticated API routes, D1 persistence, inventory, checkout and administration. Vite and esbuild produce the deployable artifact.

## Included

- Eleven source catalog products, taka prices, color variations, product galleries, stock, original catalog ratings, discounts, categories, search, price/stock filters and sorting.
- Responsive homepage, product pages, related products, saved wishlist, persistent shopping bag, quantity updates, guest checkout, order confirmation, account history and saved delivery details.
- D1-backed orders and immutable purchased-item snapshots. Server-calculated totals. Atomic stock deduction with a database CHECK constraint prevents negative inventory. Checkout idempotency prevents duplicate orders. Cancellation restores inventory exactly once.
- Administrator email authorization on every admin endpoint. Product CRUD, category management, stock updates, customer notes/restrictions, orders, status transitions, CSV export and sales statistics.
- Stripe sandbox checkout, signed and timestamp-checked webhooks, duplicate-event handling, expired-session stock release and full sandbox refunds. Card payment controls appear only when both test credentials are configured. No live Stripe payments are enabled.
- Persistent newsletter subscriptions. This stores opt-ins; no email delivery service is connected. Manual unsubscribe/contact is described in the privacy policy.
- Loading skeletons, empty states, request errors, toast feedback, reduced-motion support, keyboard focus indicators, modal focus trapping, skip navigation, explicit form labels and validation.
- Locally optimized WebP images; remaining external image URLs, if any, are inherited from the original catalog. Reviews are original catalog aggregates and supplied testimonials, not invented purchase verification.

## Setup and commands

Node 22.13+ (Node 24 recommended), npm, and a Cloudflare-compatible Worker environment are required.

```
npm ci
npm run check
npm run build
npm test
```

`npm test` uses Node's SQLite implementation and the **built production Worker**, and applies the generated database migrations to an isolated in-memory database. Build before testing after source changes. The adapter reproduces the D1 prepare/bind/first/all/run API and transactional batch semantics. It does not replace hosted-D1 validation.

For standalone local development, use a Worker runtime such as Wrangler. The managed environment in which this project was authored had no supported browser QA integration, so no alternate browser or preview server was started.

A standalone Wrangler configuration can point `main` to `dist/server/index.js`, bind a local D1 database as `DB`, and use `drizzle` as its migration directory. Apply migrations before serving. Platform identity headers are injected by Sites in hosted deployment; do not trust user-supplied identity headers on a public standalone origin. Put standalone deployment behind equivalent trusted identity middleware.

## Database

`db/schema.ts` is the Drizzle schema. Generated SQL and metadata live in `drizzle/`. Run `npx drizzle-kit generate` after future schema changes and review the migration. Never edit an already applied migration. Sites provisions the `DB` binding declared in `.openai/hosting.json` and applies migrations during deployment.

The initial catalog is seeded with INSERT OR IGNORE on first catalog access; no tables are created during HTTP requests. Orders, customer profiles, wishlist data, subscription opt-ins, customer admin notes, webhook events and rate limits persist in D1. The shopping bag and guest-order access tokens are device-local. Guest order access requires an unguessable token; signed-in order history is scoped to the authenticated user ID.

K801 stock is 10, as confirmed by the owner. Source pricing and other stock quantities are retained. Color availability is represented at product level; all colors share the product inventory pool. Separate per-variant inventory is a future schema change if required.

## Authentication and administration

Sites owns sign-in, verification, session security and account recovery. The app uses its trusted `oai-authenticated-user-id` and `oai-authenticated-user-email` headers. No password database or custom OAuth flow is implemented. Account sign-in/out uses top-level platform navigation.

The configured admin email is **shahriahasan2020@gmail.com**. The verified Site owner is also authorized through the `ADMIN_OWNER_EMAIL` runtime secret. Authorized users see a Dashboard link in the main navigation and can open `/admin` directly. The deployed Site starts owner-private. App administrator authorization and platform Site audience are separate: that email must also be allowed to visit the Site by its owner before it can sign in and administer the store. No external invitations or public-audience changes were performed by this build.

`ADMIN_EMAIL` is a runtime secret. An email is never automatically promoted based on being the first visitor. Anonymous and non-admin users cannot invoke admin operations. Missing admin configuration disables administration.

## Admin orders, image uploads and login

Open `/admin/login`. The top navigation has no Dashboard link, and Store administration links in the footer and account area are shown only when the trusted platform identity matches the configured Site owner.

Administration now requires both platform account verification and a separate store admin password. This is an additional gate on the existing Sites identity, not a request for the visitor's Google/Gmail password. On first use, an already authorized and verified account sets its own store password (12–128 characters). There is no public admin registration and existing credentials cannot be overwritten through setup. The original configured administrator can still use the direct login URL if granted Site access; owner-only visibility does not silently revoke that prior authorization.

Passwords are salted and derived using PBKDF2-SHA256 with 100,000 iterations. Only hashes are stored in D1. Login issues an eight-hour `__Host-` cookie with Secure, HttpOnly and SameSite=Strict. Only a hash of the opaque session token is stored. Sessions are bound to the verified platform user ID, email and credential version. Every protected API call checks the session. Logout revokes it server-side; expired or stale-version cookies are rejected. Setup/login attempts have a five-per-minute limit. Password recovery by email has not been connected; lost-password recovery requires controlled owner maintenance rather than an unauthenticated reset endpoint.

The new `0001` migration adds only `admin_credentials` and `admin_sessions`; it does not change existing orders, products or inventory. No owner password was supplied, generated or written into source during implementation: the owner chooses it in the deployed interface.

The Orders tab at `/admin?tab=orders&status=all` includes All, Pending, Confirmed, Shipped, Delivered and Cancelled filters, authoritative database counts, an awaiting-action count for pending orders, status-specific empty states, 50-row pagination and CSV export of the currently displayed rows. Payment-specific statuses appear when applicable. Status updates refresh the counts and current filter.

The product editor supports a native multiple-file picker and drag-and-drop uploads. JPG, PNG and WebP images up to 10 MB each are accepted, with up to eight images through the uploader. Pending uploads show previews and status; failures can be retried. Uploaded images can be removed from a product or made primary. Advanced URL entry remains available. Product saving is disabled while uploads are active.

`.openai/hosting.json` declares the `BUCKET` R2 binding. Product files are stored persistently under generated UUID keys and served through `/images/uploads/…`. Uploads require administrator authorization, the same-origin mutation check and the existing write rate limits. The server verifies MIME type and raster signatures, rejects SVG/other active file types, and enforces the size limit while reading the stream. Removed product references do not immediately delete stored files, because the same file may be referenced elsewhere.

Checkout name and email fields now start empty instead of being populated automatically from the signed-in identity or saved profile. An explicit “Use saved address” action loads stored details. Name/email autocomplete is disabled for checkout, although browser-managed autofill remains controlled by the visitor's browser. Existing delivery validation still applies.

## Product, cart and order layout

The product page uses bounded image dimensions and `object-fit: contain` to show the full source photo. Product information appears before a separate Order details panel containing the selected color, quantity, item subtotal, delivery information and purchase controls. The shopping bag shows line totals for each quantity, the unit price, and proportionate image previews. Checkout summaries use contained thumbnails as well. The existing server-calculated totals and inventory rules remain authoritative.

## Multi-category storefront and photographic hero

The storefront represents audio, home/lighting, wearables, accessories, lifestyle and fans. `shared/merchandising.js` balances categories in featured selections and general browsing; explicit category filtering and sorting still work normally. `StoreHeader.tsx` includes persistent product search, collection navigation and the authorized admin link. The two editorial campaigns focus on audio and home.

The hero uses existing 2D product photos for audio, lighting and wearables. A restrained CSS perspective effect follows the mouse; touch devices and reduced-motion preferences use a stable layout. There is no automatic looping animation, generated geometry, canvas or WebGL dependency. Product links and prices are supplied by the live catalog. See `DESIGN.md` for reference-access limitations and the known sample-photo mismatch excluded from homepage highlights.

## Delivery validation

Checkout and the API share `shared/customer.js` validation. Names can use Bangla or other languages and do not need a surname. Bangladesh mobile numbers accept local, +880, 880, 00880, spaces, hyphens, parentheses, Bengali digits, and common pasted text formatting; they are stored in the canonical local `01XXXXXXXXX` form. Invalid fields receive individual inline errors. Email is optional for cash on delivery and required for Stripe receipts. The browser does not impose a separate restrictive phone-number pattern.

## Shipping and tax defaults — owner review required before public commerce

Initial defaults are ৳80 within Dhaka and ৳130 outside Dhaka. Delivery is free at a ৳3,000 subtotal, or if **every** item has the source Free Delivery tag. These rates and the threshold are implementation defaults; they were not specified by the uploaded HTML. Delivery estimates and warranties are confirmed by the team; no invented shipping guarantee or warranty duration is displayed.

No additional tax is collected. The owner must establish the applicable tax rules before enabling live transactions. The current operational shipping, returns, terms and privacy pages describe actual app behavior and require owner/legal review before a public commercial launch. There is no automated tax service or international shipping setup.

## Stripe sandbox setup

Configure runtime secrets `STRIPE_SECRET_KEY` (must begin with `sk_test_`) and `STRIPE_WEBHOOK_SECRET`, then redeploy. Never place them in source or client JavaScript. Set Stripe's webhook URL to the deployed origin plus `/api/stripe/webhook` and subscribe to `checkout.session.completed`, `checkout.session.expired`, and `charge.refunded`.

The app uses BDT, hosted Checkout and provider-side card entry. Confirm supported currency and account-country requirements with Stripe. This integration is not a Bangladesh merchant-account approval or a local bKash/Nagad integration.

Test with Stripe test cards only. On success, the webhook confirms the order; the browser redirect alone never marks it paid. Expired checkout webhooks release stock. Signature failures are rejected. Full sandbox refunds can be requested through admin; refund webhooks synchronize status. Physical inventory is not automatically returned for refunds, since goods may already have shipped. Inspect returns and adjust stock explicitly.

No Stripe credentials were supplied during authoring. Payment-provider network flows and refunds require sandbox verification after configuration. If creating a Stripe session fails, this implementation cancels the attempted reservation and restores stock. Before live payment support, implement reconciliation for ambiguous provider/network failures, payment recovery, delayed/missing webhook events and abandoned reservations; live keys are deliberately rejected.

## Security and operations

- Server validation of customer details, prices, quantities, selected colors, stock and admin product input.
- Same-origin mutation checks, D1-backed minute-window write limits, strict signed webhook validation and parameterized SQL.
- CSP, MIME-sniffing protection, referrer policy, and denied camera/microphone/geolocation permissions.
- Browser payment card data never enters app storage.
- Archive/source contain no credentials. `.env*`, `.dev.vars*`, runtime state and dependencies are ignored.
- CSV export escapes fields and neutralizes spreadsheet formula prefixes.

Use D1 provider backups/point-in-time recovery before significant changes and on a regular schedule. Document retention and restore objectives, export encrypted backups to an owner-controlled destination, and perform a restore drill in a separate database. Backup schedules and monitoring alerts are not configured by this build. No customer PII should be sent to application logs.

For a public launch: review tax/returns/shipping policies, confirm payment provider eligibility, configure a custom domain, verify end-to-end sandbox payments and email delivery, run browser/device and accessibility audits, validate hosted inventory concurrency, and configure backup/monitoring routines. This private build is reviewable and functional for COD; it is not a claim that operational/legal launch prerequisites are complete.

## Deployment

`.openai/hosting.json` stores Site identity and logical bindings only. `npm run build` embeds client assets into `dist/server/index.js`; no asset service is needed. The deployment archive includes `.openai/hosting.json`, the bundled Worker and the exact Drizzle migrations. Source must be pushed to the registered repository before saving/deploying a version. Preserve the Site ID and audience on updates.

## Brand and search polish

The header and favicon use the existing Cosmic Breeze monogram image embedded in the owner-supplied Netlify reference. Facebook, Instagram, WhatsApp and Messenger SVG marks are self-hosted from Simple Icons v15 (CC0 source). Hero and footer links use the configured store accounts. Quick message drafts open in Messenger; the app does not send messages itself.

Search suggestions match product names, categories and descriptions, rank name matches first, and support arrow keys, Enter and Escape. They use the current catalog rather than a separate hardcoded list.

Authorized administrators can choose a custom sign-in email during enrollment, or change it under Overview → Change admin sign-in email after confirming their current store password. This is a store sign-in alias, not a change to the verified Site owner or admin allowlist. Existing credentials retain their existing email until changed. Changing an alias revokes old admin sessions and rotates the active session. Migration 0002 adds a nullable unique alias, preserving prior accounts.

## Homepage category photos

Admin → Categories includes a persistent photo editor for the six homepage collection tiles. Select an active product in the category, choose any of its gallery images, preview and save. Restore original resets the tile. Public catalog responses include the saved choices; inactive, removed or recategorized products fall back to the original tile. If the saved image is removed from the selected product, its current primary image is used. Product gallery uploads are managed in Products & inventory.

## SSLCommerz: bKash, Nagad and cards

The application integrates the documented SSLCommerz v4 hosted checkout and server validation APIs. No merchant credentials were supplied. Deployed online methods remain unavailable until configured; COD works independently. The preferred checkout method is recorded on the order; the customer chooses the actual merchant-enabled channel on SSLCommerz’s hosted page. Confirm the channel in the merchant dashboard when reconciling. Do not expose unsupported methods in configuration.

Configure these private Site runtime values, then redeploy:

- `SSLCOMMERZ_STORE_ID` and `SSLCOMMERZ_STORE_PASSWORD`: merchant credentials, both secrets.
- `SSLCOMMERZ_MODE=sandbox` initially.
- `SSLCOMMERZ_METHODS=bkash,nagad,card`: include only enabled merchant channels.
- `SSLCOMMERZ_ENABLED=true` after credentials and channels are configured.

Production endpoints require `SSLCOMMERZ_MODE=live` and `SSLCOMMERZ_LIVE_VERIFIED=true`. Set the latter only after real merchant approval, sandbox verification and a controlled end-to-end launch test. This authoring session did not verify gateway network transactions, refunds, settlement or live credentials. Do not use shared public demonstration credentials for store orders.

Callback paths:

- `/api/payments/sslcommerz/return`: success/failure/cancel browser return, with a private per-order return key set during initiation.
- `/api/payments/sslcommerz/ipn`: SSLCommerz POST notification endpoint. Configure it in the merchant portal as well.

The gateway must be able to reach IPN without a visitor login challenge. The current owner-private Site is preserved, so external IPN delivery is not yet verified. A public deployment/callback route and gateway merchant restrictions must be resolved before live activation; no sharing changes were made automatically. Never mark an order paid from a browser redirect or unverified posted fields.

Each order reserves inventory atomically and has one fenced gateway initiation. The server validates transaction ID, exact BDT amount, currency and risk via SSLCommerz. High-risk or late-after-cancellation successes remain `payment_review`; fulfillment is blocked. Trusted terminal session failure releases stock once. Network timeouts retain the reservation because the gateway may have accepted the request; repeated checkout does not initiate a second session. Invalid or unexpected gateway URLs cannot be used as redirects.

Customers can recheck payment on the order confirmation dialog, and administrators can use Orders → Check payment. Lost initiation responses are reconciled by transaction ID without initiating again. A pending or unknown gateway session is intentionally not cancelled by an unverified browser cancellation. There is no automated expiry scheduler; administrators must reconcile pending reservations and contact SSLCommerz for ambiguous sessions before releasing or replacing them. SSLCommerz refunds are handled in its merchant portal; the app blocks cancellation of paid online orders to prevent pretending a refund occurred. Stripe sandbox refunds remain a separate existing feature.

The automated suite uses mocked SSLCommerz responses to cover initiation, channel gating, idempotency, callbacks, amount/currency/order tampering, duplicate events, risky payments, failed-session release, lost responses, redirect allowlisting and late success. Real provider callbacks and device/browser behavior still need verification after secure configuration.

## Additional administrators and hero photos

Owner-only Admin → Administrators adds or revokes Gmail/account emails after confirming the owner’s current store password. New administrators verify the exact approved account email and enroll a separate store password. The owner cannot be removed through this interface. Revocation overrides the original environment-based administrator grant, deletes that administrator’s credentials and sessions, and is checked on every protected request. Re-adding requires fresh password setup. No invitation emails are sent. Private Site viewer permission must be granted separately in Site sharing; adding an app administrator does not change Site audience or native access settings. The original environment owner remains the protected recovery authority.

Admin → Hero photos manages the main, upper and lower feature photos. Upload a JPG/PNG/WebP directly without selecting a product (one image per slot, up to 10 MB), or optionally select an active product and one of its gallery images. Direct upload supports replacement without first removing the existing photo. Preview and save each slot. Unlinked uploaded photos open the full collection; linked photos open their selected product. Photos retain the existing perspective effect without displaying prices. Restore original resets an individual slot. Saved choices persist in D1; uploaded bytes persist in R2. Inactive or removed featured products fall back to the original slot selection. Existing category tile settings are separate.

## Light and dark mode

The header sun/moon toggle changes the storefront and admin theme. The first visit always uses light mode, regardless of operating system settings. Dark mode is enabled only by an explicit user choice. That choice is stored locally as `cb-theme` and persists across navigation/reloads. System theme changes do not change the selected theme. Storage events synchronize open tabs. Blocked browser storage is handled gracefully so the toggle still works for the current visit. Product photos retain their original colours; only interface surfaces and monochrome social icons change.

A small self-hosted `/theme.js` script applies the chosen theme before application startup without an inline script or weaker Content Security Policy. The automated theme tests cover the light-mode default even on dark-system devices, persistence, cross-tab updates, reset behaviour and blocked storage. Visual contrast/device QA still requires browser verification.


Homepage collection and product sections, the catalog, and the wishlist use the full viewport width with responsive side gutters. Product and collection images use containment so the complete photograph remains visible. The cart buttons keep their bottom alignment within each row.

## Coupon codes and owner profile

Admin → Coupons creates percentage or fixed-BDT coupons with minimum product subtotal, optional discount cap, expiry, enabled status and a total redemption limit. Checkout applies the code through a server quote; delivery/free-shipping eligibility is based on the product subtotal before discounts. Discounts apply only to product value, never below zero, and are snapshotted with the order. Provider payment amounts use the discounted total. No coupon is seeded or enabled automatically.

Coupon redemption is claimed in the same D1 batch as the order and inventory reservation. A database trigger enforces the final usage limit under concurrent checkout; any failure rolls back the complete order. Duplicate checkout does not claim twice. Cancellation releases the redemption once, including gateway initialization failures and verified failed sessions. Refunds retain their usage. Existing order snapshots are not rewritten when coupons are edited or disabled.

`ADMIN_OWNER_NAME` controls the store owner display name. `ADMIN_OWNER_EMAIL` and `ADMIN_EMAIL` control the protected store owner and primary administrator. A configured `ADMIN_RETIRED_EMAIL` triggers a one-time atomic cleanup of the old administrator credentials, active sessions and app access grant, tracked in `owner_transitions`. Orders, customer data and the hosting account are preserved. A newly assigned verified owner sets their own store password if none exists. Native Site sharing is independent of app ownership and must include the new account; this does not transfer or delete the hosting account itself.

Category photos now also support direct device uploads without selecting a product. The uploaded image is saved on the category tile and the tile still opens its category. Gallery choices and reset-to-original remain available. Admin typography, product gallery size and purchase-panel alignment have been enlarged; the small wordmark tagline is removed.
