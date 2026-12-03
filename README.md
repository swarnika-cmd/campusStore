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