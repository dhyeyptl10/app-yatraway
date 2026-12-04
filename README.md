# YatraWay — Mobile Travel Companion (React Native + Expo)

<p align="center">
  <strong>Your luxury travel planner, curated destination explorer, and emergency safety companion — built with React Native & Expo Router.</strong>
</p>

---

## Mobile Features & Native Expo Integrations

| Native Module | Where Used | Capability |
|---|---|---|
| **`expo-location`** | Home & Emergency SOS | Real-time GPS coordinates & reverse geocoding (city + full address) |
| **`expo-camera`** | Profile Avatar | Built-in live front/back camera modal to capture profile photos |
| **`expo-image-picker`** | Profile Avatar | Pick & crop profile photo from device photo library |
| **`expo-clipboard`** | Home, Trips, Emergency, Profile, Detail | One-tap copy for GPS Maps links, booking references, Travel ID, and destination summaries |
| **`expo-secure-store`** | Authentication (`authSlice`) | Encrypted storage for user auth tokens on iOS Keychain / Android Keystore |
| **`expo-local-authentication`** | Home (`BiometricVault`) | Fingerprint & Face ID hardware/enrollment/level checks (`hasHardwareAsync`, `isEnrolledAsync`, `supportedAuthenticationTypesAsync`, `getEnrolledLevelAsync`, `authenticateAsync`) to lock/unlock confidential data |
| **`expo-haptics`** | Tabs, SOS, Favorites, Copy Actions | Tactile haptic feedback across interactions & SOS hold countdown |
| **`expo-notifications`** | Home Top Bar | Local push notification triggers for upcoming trip reminders |
| **`expo-linear-gradient`** | Auth & Home Hero | Luxury navy-to-gold gradient surfaces |

---

## App Screens & Navigation (`expo-router`)

```
yatraway-rn/
├── app/
│   ├── _layout.jsx              # Redux Provider + SafeAreaProvider + Stack
│   ├── index.jsx                # Auth session restore & redirect
│   ├── auth/
│   │   ├── login.jsx            # Sign In + Demo Account login
│   │   └── register.jsx         # Create Account
│   ├── (tabs)/
│   │   ├── _layout.jsx          # 5-tab luxury bottom bar (Home, Explore, Trips, SOS, Profile)
│   │   ├── index.jsx            # Dashboard (Hero, Live GPS widget, Recommended, Trips, Newsletter)
│   │   ├── explore.jsx          # Destinations & Experiences with search + category pills
│   │   ├── trips.jsx            # My Trips planner (create/delete) + Bookings (copy ref)
│   │   ├── emergency.jsx        # 3s Hold SOS, Live GPS, Quick Dial (100/102/101/1091), Hospitals, Contacts
│   │   └── profile.jsx          # Camera/Gallery avatar, Edit profile, Travel stats, Saved favorites
│   └── destination/[id].jsx     # Full destination detail modal + Add to My Trips
├── components/
│   ├── BiometricVault.jsx       # Biometric-protected confidential data vault (auto-locks on blur/logout)
│   └── Toast.jsx                # Animated top notification toast
├── constants/
│   ├── data.js                  # Curated India & International destinations, trips, bookings, hospitals
│   └── theme.js                 # Luxury gold/cream/navy color system & shadows
└── store/
    ├── index.js                 # Redux Toolkit store
    └── slices/                  # authSlice, tripsSlice, emergencySlice, favoritesSlice
```

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start Expo development server
npx expo start
```

Scan the QR code with **Expo Go** on Android or iOS, or press `a` for Android Emulator / `i` for iOS Simulator.
