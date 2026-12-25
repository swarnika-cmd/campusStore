# CampusStore

A React Native (Expo) app for students to browse and order campus essentials: stationery, snacks, bottles, study and room gear. The catalogue lives in Supabase/PostgreSQL. Orders go through a single database function that checks prices and stock on the server.

Built with **Expo Router, TypeScript, Supabase (Postgres, Auth, Row Level Security), AsyncStorage, Jest + React Native Testing Library**.

> Screenshots / demo: _add `docs/screenshots/*.png` and a short screen recording here._

## Features

- **Live catalogue.** Categories and products load from Supabase; a category page fetches its details and products in parallel.
- **Works offline.** Every catalogue read is network-first with a device cache fallback. With no connection the app shows the last saved catalogue and an "Offline: saved N min ago" banner; pull down to retry.
- **Search.** Debounced (300 ms) case-insensitive search across all products. `%` and `_` in the query are escaped, and late responses from an older query are discarded so results never appear out of order.
- **Cart.** Add, increase and decrease from any product card or the Cart tab, capped at 10 per item. The cart is saved on the device and restored on restart. Saved data is validated on load, so a corrupt entry is dropped instead of crashing the app. Totals are computed in paise to avoid floating-point rounding.
- **Accounts and orders.** Email sign-in with Supabase Auth; the session survives restarts and token refresh pauses while the app is in the background. "My orders" lists only the signed-in user's orders (enforced by RLS, not by the client).

## How ordering works

The app never writes to the order tables. Checkout calls one Postgres function, `place_order(p_items)` in [`database/orders.sql`](database/orders.sql), with only product ids and quantities:

1. Rejects the call if there is no signed-in user, an empty cart or a quantity outside 1–10.
2. Reads each **price from `products`**, so a modified client cannot choose its own price.
3. Decrements stock with a conditional `UPDATE ... WHERE stock >= quantity`. If any line is unavailable or out of stock, the whole order rolls back.
4. Locks product rows in id order, so two concurrent orders for the same items cannot deadlock.

Order rows are readable only by their owner (`user_id = auth.uid()` policies). Catalogue tables are read-only for clients ([`database/permissions.sql`](database/permissions.sql)).

## Project structure

```text
src/
  app/                    Expo Router screens
    (tabs)/index.tsx      Home: categories, search, offline banner
    (tabs)/cart.tsx       Cart and checkout
    category/[id].tsx     Products in a category
    sign-in.tsx           Sign in / create account (modal)
    orders.tsx            My orders
  auth/auth-context.tsx   Session state + app-lifecycle token refresh
  cart/cart-reducer.ts    Pure cart logic (tested)
  cart/cart-context.tsx   Cart provider with AsyncStorage persistence
  lib/cache.ts            Network-first loader with device cache fallback
  lib/catalog.ts          Catalogue queries and row mapping
  lib/orders.ts           place_order RPC and order history
  components/             ProductCard, CategoryCard, OfflineBanner, ...
database/
  schema.sql  seed.sql  permissions.sql  orders.sql  queries.sql
```

## Running locally

1. `npm install`
2. Create a Supabase project and run, in the SQL editor, `database/schema.sql`, `seed.sql`, `permissions.sql`, then `orders.sql`.
3. Copy `.env.example` to `.env` and fill in the project URL and **publishable** key. Never commit `.env` or a service-role key.
4. `npx expo start -c`, then open in Expo Go or an emulator.

Without a `.env`, every screen shows a clear "Supabase is not configured" message instead of crashing.

## Quality checks

```bash
npm run typecheck   # tsc --noEmit
npx expo lint
npm test            # Jest + React Native Testing Library
```

GitHub Actions runs all three on every push and pull request.

The tests cover cart logic (limits, removal, totals, restoring and validating saved carts), the offline cache fallback, search escaping, row mapping, the order payload (it must not contain prices), the debounce hook and the product card's add/stepper states.

## Android build

`eas.json` has a `preview` profile that builds an installable APK:

```bash
npx eas-cli build --platform android --profile preview
```

## Known limitations

- Seed images are `placehold.co` placeholders and need a network connection.
- There is no payment step; an order is a confirmed reservation of stock.
- Search reads from the network only and is not cached for offline use.

## Background

CampusStore started as a structured React Native course project covering the browsing UI and the read-only Supabase catalogue. I then extended it with search, the cart, offline caching, authentication, server-side ordering, tests and CI.
