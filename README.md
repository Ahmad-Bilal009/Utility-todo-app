# Utility Tools App

A professional React Native app built with Expo featuring three essential utility tools: PDF Scanner, QR Code Scanner, and Simple Notes.

## Features

- 📄 **PDF Scanner**: Camera-based document scanning with multi-page PDF generation
- 🔍 **QR Code Scanner**: Advanced QR/barcode scanning with smart actions and history
- 📝 **Simple Notes**: Offline-first note-taking with categories, search, and auto-save

## Quick Start

### Prerequisites

- Node.js 18+ installed
- Expo CLI installed globally: `npm install -g expo-cli`
- iOS Simulator (Mac) or Android Emulator
- Expo Go app on your phone (optional)

### Installation

```bash
# Install dependencies
npm install

# Start development server
npx expo start

# Run on iOS simulator (Mac only)
npx expo run:ios

# Run on Android emulator
npx expo run:android
```

### Testing on Physical Device

1. Install "Expo Go" from App Store or Play Store
2. Scan the QR code shown in terminal
3. App will load on your device

## Project Structure

```
src/
├── components/       # Reusable UI components
├── screens/          # Feature screens (PDF, QR, Notes)
├── navigation/       # React Navigation setup
├── services/         # Business logic
├── utils/            # Helper functions
├── hooks/            # Custom React hooks
├── theme/            # Design system
└── types/            # TypeScript definitions
```

## Tech Stack

- **Framework**: Expo SDK 52
- **Language**: TypeScript
- **Navigation**: React Navigation v6
- **Animations**: React Native Reanimated 4.1
- **Storage**: AsyncStorage
- **UI**: Custom components with dark mode support

## Camera Permissions

The app requires camera permissions for PDF and QR scanning. Permissions are requested when entering the scanner screens for the first time.

## Build for Production

```bash
# Install EAS CLI
npm install -g eas-cli

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

## License

MIT

## Author

Created using best practices in React Native development with Expo.
