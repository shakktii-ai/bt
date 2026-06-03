# iOS Support for Bluetooth Scanner

## The Problem

iOS Safari does **not** support the Web Bluetooth API. This is a browser/platform limitation imposed by Apple due to security and privacy concerns. The `navigator.bluetooth` API simply does not exist on iOS Safari.

## The Solution

This project now includes **Capacitor** integration to provide native Bluetooth access on iOS and Android. The code has been updated to automatically detect if running in a native Capacitor environment and use the appropriate Bluetooth API.

## Current Status

✅ **Already Implemented:**
- Capacitor dependencies installed
- Capacitor configuration created (`capacitor.config.ts`)
- Next.js configured for static export
- `useBluetooth` hook updated to support both Web Bluetooth and Capacitor Bluetooth LE
- UI updated to show native support when running in Capacitor
- Build scripts added to `package.json`

## Setup Instructions

### Prerequisites

1. **Node.js Version**: Capacitor CLI requires Node.js >=22.0.0. Current version is v21.4.0 - you may need to upgrade.

2. **iOS Development**: You need a Mac with Xcode installed to build for iOS.

3. **Android Development**: You need Android Studio installed to build for Android.

### Step 1: Initialize Capacitor

```bash
npx cap init
```

When prompted:
- App name: `Bluetooth Scanner`
- App ID: `com.bluetoothscanner.app`
- Web directory: `out` (already configured in `capacitor.config.ts`)

### Step 2: Add Platforms

```bash
npx cap add android
npx cap add ios
```

### Step 3: Build and Sync

```bash
npm run build
npx cap sync
```

Or use the convenience scripts:
```bash
npm run cap:build:ios    # Builds and opens Xcode
npm run cap:build:android # Builds and opens Android Studio
```

### Step 4: Configure iOS (Xcode)

```bash
npx cap open ios
```

In Xcode:
1. Select your project in the navigator
2. Set your **Signing Team** and **Bundle Identifier**
3. Add Bluetooth permissions to `Info.plist`:
   ```xml
   <key>NSBluetoothAlwaysUsageDescription</key>
   <string>Bluetooth permissions are required to scan for and connect to devices</string>
   <key>NSBluetoothPeripheralUsageDescription</key>
   <string>Bluetooth permissions are required to scan for and connect to devices</string>
   ```
4. Build and run on a physical iOS device (Bluetooth doesn't work in simulator)

### Step 5: Configure Android (Android Studio)

```bash
npx cap open android
```

In Android Studio:
1. Open `android/app/src/main/AndroidManifest.xml`
2. Add Bluetooth permissions:
   ```xml
   <uses-permission android:name="android.permission.BLUETOOTH" />
   <uses-permission android:name="android.permission.BLUETOOTH_ADMIN" />
   <uses-permission android:name="android.permission.BLUETOOTH_SCAN" />
   <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
   <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
   ```
3. Build and run on a physical Android device

## How It Works

The application now automatically detects the runtime environment:

- **Web Browser**: Uses Web Bluetooth API (`navigator.bluetooth`)
- **Capacitor Native**: Uses Capacitor Bluetooth LE plugin (`@capacitor-community/bluetooth-le`)

The `useBluetooth` hook in `hooks/useBluetooth.ts` handles this detection and switches between the two APIs automatically.

## Testing

- **Web**: Test in Chrome, Edge, or Safari (macOS with flags)
- **iOS**: Must test on physical device (Bluetooth doesn't work in iOS Simulator)
- **Android**: Can test on physical device or emulator with Bluetooth support

## Available Scripts

```bash
npm run dev              # Start Next.js development server
npm run build            # Build for production
npm run cap:sync         # Sync Capacitor after build
npm run cap:open:ios     # Open iOS project in Xcode
npm run cap:open:android # Open Android project in Android Studio
npm run cap:build:ios    # Build and open iOS
npm run cap:build:android # Build and open Android
```

## Important Notes

1. **Node Version Warning**: You may see warnings about Node version compatibility. Capacitor CLI requires Node >=22.0.0, but the current version is v21.4.0. Consider upgrading if you encounter issues.

2. **Bluetooth Permissions**: Both iOS and Android require explicit Bluetooth permissions. These are configured in the native project files.

3. **Platform Detection**: The UI automatically detects if running in native mode and shows appropriate messages.

4. **API Differences**: The Capacitor Bluetooth LE plugin has a different API than Web Bluetooth. The implementation handles scanning for both, but full feature parity may require additional work for advanced features.

## Alternative Solutions

If Capacitor doesn't meet your needs, consider:

- **React Native**: Build a native app from scratch using React Native with `react-native-ble-plx`
- **Cordova**: Older alternative to Capacitor with `cordova-plugin-ble-central`
- **Native iOS App**: Build using Swift with CoreBluetooth framework

## Resources

- [Capacitor Documentation](https://capacitorjs.com/)
- [Capacitor Bluetooth LE Plugin](https://github.com/capacitor-community/bluetooth-le)
- [Web Bluetooth API Browser Support](https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API)
