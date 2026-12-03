# CampusStore (`campusstore-mobile`)

A mobile campus-essentials browsing app built with **React Native**, **Expo**, **Expo Router**, **TypeScript**, and **`StyleSheet`**.

## Running the App

1. Install dependencies:
   ```powershell
   npm install
   ```
2. Start Expo:
   ```powershell
   npx expo start
   ```
3. Run typecheck and lint:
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
- Added `src/data/categories.ts` exporting the `Category` type and 4 original campus categories.
- Created the reusable `src/components/CategoryCard.tsx` component with typed props (`category`, `onPress`), `Pressable`, square `Image`, and accessible labels.
- Rendered the category grid on Home using `categories.map()` with `flexWrap: 'wrap'` and an `Alert.alert` callback on press.

### Assignment 3 — Category Navigation (`assignment-3`)
- Added a root `Stack` navigator in `src/app/_layout.tsx` wrapping the `(tabs)` group (`headerShown: false` on `(tabs)`).
- Moved `index.tsx` and `explore.tsx` into `src/app/(tabs)/` with `src/app/(tabs)/_layout.tsx` preserving the `Home` and `Explore` native tabs.
- Created the dynamic route `src/app/category/[id].tsx` using `useLocalSearchParams`, `categories.find()`, dynamic `Stack.Screen` title (`category?.name ?? 'Category'`), `"Products coming next"` placeholder, and `"Category not found"` fallback for unknown IDs.
- Updated `HomeScreen` to navigate with `useRouter().push({ pathname: '/category/[id]', params: { id: category.id } })`.

### Assignment 4 — Product Data and Reusable Cards (`assignment-4`)
- Added `src/data/products.ts` exporting the `Product` type and 8 campus products (2 per category) linked via `categoryId`.
- Built the reusable `src/components/ProductCard.tsx` component displaying product image, 2-line name, pack quantity, `₹` price, and an `ADD` `Pressable`.
- Updated `src/app/category/[id].tsx` to filter `products` by `categoryId`, render `ProductCard`s inside a `ScrollView` with `.map()`, and display a product-specific `Alert` on `ADD` while preserving the `"Category not found"` fallback.

### Assignment 5 — Complete CampusStore Browsing Experience (`assignment-5`)
- Refactored `src/app/category/[id].tsx` from `ScrollView + .map()` to a 2-column `FlatList` (`numColumns={2}`, `keyExtractor`, `columnWrapperStyle`, `ListHeaderComponent`, `ListEmptyComponent`).
- Kept distinct handling for an invalid category route (`/category/999` → `"Category not found"`) versus a valid category with 0 items (`ListEmptyComponent`).

## Architecture & Documentation

### Navigation Flow
1. Root `Stack` (`src/app/_layout.tsx`) wraps `(tabs)` (`headerShown: false`).
2. `(tabs)/_layout.tsx` renders `Home` (`src/app/(tabs)/index.tsx`) and `Explore` (`src/app/(tabs)/explore.tsx`).
3. Tapping a `CategoryCard` on Home calls `router.push({ pathname: '/category/[id]', params: { id: category.id } })`.
4. `src/app/category/[id].tsx` looks up the category (`categories.find`), filters `products` by `categoryId`, and renders a 2-column `FlatList` of `ProductCard`s.

### Folder Tree
```text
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
  data/
    categories.ts
    products.ts
```

### TypeScript Models
- `Category`: `{ id: string; name: string; image: string }`
- `Product`: `{ id: string; categoryId: string; name: string; price: number; quantity: string; image: string }`

### Test Scenarios Verified
- Home header, controlled search preview + clear button, and 2-column category grid.
- Tab switching between `Home` and `Explore`.
- All 4 categories open `/category/<id>` with matching header titles and filtered 2-column `ProductCard`s.
- `ADD` triggers a product-specific `Alert` with no cart state.
- Valid empty category displays `ListEmptyComponent`; unknown `/category/999` displays `"Category not found"`.