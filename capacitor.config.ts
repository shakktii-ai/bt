import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.bluetoothscanner.app',
  appName: 'Bluetooth Scanner',
  webDir: 'out',
  plugins: {
    BluetoothLE: {
      displayStrings: {
        scanning: "Scanning...",
        permissions: {
          description: "Bluetooth permissions are required to scan for and connect to devices"
        }
      }
    }
  }
};

export default config;
