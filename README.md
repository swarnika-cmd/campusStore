# CampusStore (`campusstore-mobile`)

A mobile campus-essentials browsing app built with **React Native**, **Expo**, **Expo Router**, **TypeScript**, **`StyleSheet`**, and **Supabase / PostgreSQL**.

## Running the App

1. Install dependencies:
   ```powershell
   npm install
   ```
2. Configure environment variables:
   - Copy `.env.example` to `.env` at the project root:
     ```env
     EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
     EXPO_PUBLIC_SUPABASE_KEY=your_publishable_key
     ```
   - Never commit `.env`, database passwords, or secret/service-role keys.
3. Start Expo (use `-c` after `.env` changes):
   ```powershell
   npx expo start -c
   ```
4. Run typecheck and lint:
   ```powershell
   npx tsc --noEmit
   npx expo lint
   ```

## Milestone Progress

### Assignment 1 — Foundation: CampusStore Home (`assignment-1`)
- Built the static **CampusStore** Home screen in `src/app/index.tsx` using React Native core primitives (`SafeAreaView`, `View`, `Text`, `TextInput`, `ScrollView`, `StyleSheet`).
- Added a collegiate navy header with app name, campus badge (`flexDirection: 'row'`), tagline (`"Ready for your next class"`), and campus location text.
- Added an uncontrolled search `TextInput` with a campus-relevant placeholder.
- Added a `ScrollView` with the `"Shop by Category"` heading, short introductory text, and a campus browsing guide section.

### Assignment 2 — Interactive Home + Data-Driven Categories (`assignment-2`)
- Converted the Home search `TextInput` into a controlled input with `useState`, a conditional clear (`✕`) button, and a trimmed `"Searching for: ..."` preview (no filtering yet).
- Added `Category` data and reusable `src/components/CategoryCard.tsx` with typed props (`category`, `onPress`), `Pressable`, square `Image`, and accessible labels.
- Rendered the category grid on Home with `flexWrap: 'wrap'` and an `Alert.alert` callback on press.

### Assignment 3 — Category Navigation (`assignment-3`)
- Added a root `Stack` navigator in `src/app/_layout.tsx` wrapping the `(tabs)` group (`headerShown: false` on `(tabs)`).
- Moved `index.tsx` and `explore.tsx` into `src/app/(tabs)/` with `src/app/(tabs)/_layout.tsx` preserving the `Home` and `Explore` native tabs.
- Created the dynamic route `src/app/category/[id].tsx` using `useLocalSearchParams`, dynamic `Stack.Screen` title, `"Products coming next"` placeholder, and `"Category not found"` fallback for unknown IDs.
- Updated `HomeScreen` to navigate with `useRouter().push({ pathname: '/category/[id]', params: { id: category.id } })`.

### Assignment 4 — Product Data and Reusable Cards (`assignment-4`)
- Built the reusable `src/components/ProductCard.tsx` component displaying product image, 2-line name, pack quantity, `₹` price, and an `ADD` `Pressable`.
- Updated `src/app/category/[id].tsx` to render `ProductCard`s and display a product-specific `Alert` on `ADD` while preserving the `"Category not found"` fallback.

### Assignment 5 — Complete CampusStore Browsing Experience (`assignment-5`)
- Refactored `src/app/category/[id].tsx` from `ScrollView + .map()` to a 2-column `FlatList` (`numColumns={2}`, `keyExtractor`, `columnWrapperStyle`, `ListHeaderComponent`, `ListEmptyComponent`).
- Kept distinct handling for an invalid category route (`/category/999` → `"Category not found"`) versus a valid category with 0 items (`ListEmptyComponent`).

### Assignment 6 — CampusStore Database Schema (`assignment-6`)
- Added `database/schema.sql` defining `public.category` and `public.products` with identity primary keys, `NOT NULL`, `UNIQUE`, `CHECK (price >= 0)`, `CHECK (stock >= 0)`, `is_available` default `true`, and `category_id` foreign key (`ON UPDATE CASCADE ON DELETE RESTRICT`).
- Enabled Row Level Security (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`) on both tables.

### Assignment 7 — Seed & Query Campus Catalogue (`assignment-7`)
- Added `database/seed.sql` with 5 original campus categories and 16 distinct products (including odd-count categories of 3 products), resolving `category_id` via `JOIN` on category names.
- Added `database/queries.sql` covering `SELECT`, category filtering, `ILIKE` search, `price < 100`, `ORDER BY price ASC`, `JOIN`, `LEFT JOIN` + `COUNT` + `GROUP BY`, and a targeted `UPDATE ... WHERE ... RETURNING`.

### Assignment 8 — Secure Data API & Postman Verification (`assignment-8`)
- Added `database/permissions.sql` revoking broad privileges, granting `SELECT` only on `public.category` and `public.products` to `anon` and `authenticated`, and creating `SELECT` RLS policies (`USING (true)` on `category`, `USING (is_available = true)` on `products`).

### Assignment 9 — Connect Expo & Live Home Categories (`assignment-9`)
- Installed `@supabase/supabase-js`, added `.env.example`, ignored `.env` in `.gitignore`, and created `utils/supabase.ts` reading `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`.
- Added `src/types/category.ts` and updated `HomeScreen` (`src/app/(tabs)/index.tsx`) to fetch categories from Supabase with `useEffect`, active cleanup guard, ID string normalization, and loading/error/empty states.

### Assignment 10 — Live Product Catalogue (`assignment-10`)
- Added `src/types/product.ts` (`category_id`, numeric `price`) and updated `ProductCard.tsx`.
- Updated `src/app/category/[id].tsx` to fetch category details (`maybeSingle`) and server-filtered products (`eq('category_id', id)`) concurrently via `Promise.all`, with stale-response cleanup, distinct loading/error/not-found/empty states, and a layout-only empty grid cell (`key: 'empty-column'`) for odd product counts.
- Removed local `src/data/` mock arrays so all categories and products come from Supabase.

## Architecture & Documentation

### Data & Navigation Flow
1. `utils/supabase.ts` initializes the read-only Supabase client from `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` (or `null` when missing).
2. Root `Stack` (`src/app/_layout.tsx`) wraps `(tabs)` (`headerShown: false`).
3. `HomeScreen` (`src/app/(tabs)/index.tsx`) fetches `category` rows from Supabase, normalizes `id` to `string`, and navigates via `router.push({ pathname: '/category/[id]', params: { id: category.id } })`.
4. `CategoryScreen` (`src/app/category/[id].tsx`) fetches `category` (`maybeSingle`) and `products` (`eq('category_id', id)`) concurrently with `Promise.all` and renders a 2-column `FlatList` of `ProductCard`s.

### Database Relationship & Security Model
- **One-to-Many:** One `public.category` row has many `public.products` rows via `products.category_id -> category.id` (`ON UPDATE CASCADE ON DELETE RESTRICT`).
- **Security:** `anon` and `authenticated` roles have `SELECT` grant only (no `INSERT`, `UPDATE`, or `DELETE`), RLS is enabled on both tables, and the mobile app uses only the `EXPO_PUBLIC_SUPABASE_KEY` publishable key.

### Folder Tree
```text
campusstore-mobile/
  database/
    schema.sql
    seed.sql
    queries.sql
    permissions.sql
  utils/
    supabase.ts
  src/
    app/
      _layout.tsx
      (tabs)/
        _layout.tsx
        index.tsx
        explore.tsx
      category/
        [id].tsx
    components/
      CategoryCard.tsx
      ProductCard.tsx
    types/
      category.ts
      product.ts
  .env.example
  .gitignore
  README.md
```

### Known Limitations & Test Scenarios
- **Image URLs:** Initial seed images use temporary `placehold.co` raster PNG placeholders (`.../png`) for reliable native `Image` rendering; external image hosts depend on network availability.
- **Test scenarios:**
  - Missing `.env` shows a clear Supabase configuration error without crashing.
  - Home loads live categories from Supabase; search preview/clear button and tabs work as before.
  - Populated categories (including 3-item odd-count categories) render equal-width 2-column cards without stretching the last card.
  - Valid empty category renders `ListEmptyComponent`; unknown ID (`/category/999`) renders `"Category not found"`.
  - `ADD` shows a product-specific placeholder `Alert` with no cart state.
