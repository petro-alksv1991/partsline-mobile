# PARTSLINE — mobile app (iOS / Android)

A native React Native (Expo) app for the partsline.net shop. It uses the same server and database as the site, through the mobile API routes in `partsline/app/api/m/*`. It has no WebView and no database of its own.

## Stack
- Expo SDK 58, expo-router (file-based routes in `src/app`), React Compiler
- @tanstack/react-query (cache and requests), zustand (cart, vehicle, auth)
- expo-secure-store (token in Keychain / Keystore), expo-image (image caching)
- @stripe/stripe-react-native (PaymentSheet: cards, Apple Pay, Google Pay)

## Screens
| Route | Description |
|---|---|
| `(tabs)/index` | Home: category shortcuts, banners, vehicle search (plate / vehicle / VIN), categories, brands |
| `(tabs)/catalog` | Category tree |
| `category/[slug]` | Subcategories or product list: vehicle compatibility filter, part scheme, brand and attribute filters, sorting, infinite scroll |
| `product/[slug]` | Product: gallery, stock, specifications, OE references, compatible vehicles, similar products |
| `search` | Autocomplete plus search results |
| `vehicle` | Vehicle selection (modal) |
| `(tabs)/cart`, `checkout` | Cart → delivery method → customer details → order → Stripe payment |
| `(tabs)/service` | Workshop booking (services → date/time → details → confirmation with status polling) |
| `(tabs)/account`, `account/*` | Account: garage, appointments, orders, profile, address, password |
| `auth/*` | Login, registration, password reset |
| `info/[page]`, `contact` | About, delivery, returns, contact form |

## Running
```bash
npm install
npx expo start            # Expo Go / dev build
npx expo start --web      # web preview (the API must allow CORS)
npm run typecheck
```

The server URL comes from `EXPO_PUBLIC_API_URL` and defaults to `https://partsline.net`. For a local server:
```bash
EXPO_PUBLIC_API_URL=http://192.168.1.10:3000 npx expo start
```

## Payments (Stripe)
`@stripe/stripe-react-native` is a native module, so payments do not work in Expo Go. Use a development build:
```bash
npx eas-cli@latest build --profile development --platform ios   # or android
```
The publishable key comes from the server (`/api/m/config` → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`). Payment status is confirmed by the existing `/api/webhook`.
For Apple Pay, set up `merchant.net.partsline.app` in your Apple Developer account.

## Builds and publishing
```bash
npx eas-cli@latest build --profile production --platform all
npx eas-cli@latest submit --platform ios|android
```
Bundle ID / package: `net.partsline.app` (`app.json`).
