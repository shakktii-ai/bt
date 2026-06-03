# iOS Support for Bluetooth Scanner

## The Problem

iOS Safari does **not** natively support the Web Bluetooth API. This is a browser/platform limitation imposed by Apple due to security and privacy concerns. The `navigator.bluetooth` API simply does not exist on iOS Safari.

## The Solution

This project now uses **@ios-web-bluetooth** - a polyfill that brings Web Bluetooth API support to iOS Safari without requiring native apps. The polyfill uses WebAssembly and other techniques to enable Bluetooth functionality directly in the browser.

## Current Status

✅ **Already Implemented:**
- `@ios-web-bluetooth/core` and `@ios-web-bluetooth/react` packages installed
- `WebBLEProvider` wrapper added to app
- Auto polyfill imported in `app/page.tsx`
- UI updated to reflect iOS support via polyfill
- All Capacitor dependencies and code removed

## How It Works

The `@ios-web-bluetooth` polyfill automatically:
1. Detects if the browser is iOS Safari
2. Loads the WebAssembly-based Bluetooth implementation
3. Polyfills the `navigator.bluetooth` API
4. Enables standard Web Bluetooth API calls to work on iOS

Your code remains unchanged - you use the standard Web Bluetooth API:
```javascript
const device = await navigator.bluetooth.requestDevice({
  filters: [{ services: ['heart_rate'] }]
});
const server = await device.gatt.connect();
```

The same code now works on:
- Chrome / Edge (native Web Bluetooth)
- Safari 16+ macOS (with flags)
- iOS Safari (via @ios-web-bluetooth polyfill)

## Testing

- **Web**: Test in Chrome, Edge, or Safari (macOS with flags)
- **iOS**: Test on physical iOS device with Safari
- **Android**: Test in Chrome on Android device

## Important Notes

1. **iOS Version**: Requires iOS 14.5 or later for WebAssembly support
2. **HTTPS Required**: Web Bluetooth requires HTTPS (or localhost)
3. **User Interaction**: Bluetooth operations must be triggered by user gesture (button click)
4. **Permissions**: iOS will prompt for Bluetooth permissions on first use
5. **Feature Parity**: The polyfill supports most Web Bluetooth features, but some advanced features may have limitations

## Browser Compatibility

| Browser | Support | Notes |
|---------|----------|-------|
| Chrome / Edge | ✅ Full | Native Web Bluetooth API |
| Safari 16+ macOS | ⚠️ Partial | Enable via Settings → Feature Flags → Web Bluetooth |
| Firefox | ❌ No | Not supported |
| iOS Safari | ✅ Yes | Via @ios-web-bluetooth polyfill (iOS 14.5+) |

## Resources

- [@ios-web-bluetooth Documentation](https://github.com/mobilityteam/ios-web-bluetooth)
- [Web Bluetooth API Documentation](https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API)
- [Web Bluetooth Browser Support](https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API#browser_compatibility)
