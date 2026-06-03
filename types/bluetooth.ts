export interface BluetoothDeviceInfo {
  id: string;
  shortId: string;
  name: string | null;
  connected: boolean;
  inRange?: boolean;          // detected via watchAdvertisements
  services: string[];
  device: BluetoothDevice;
  connectState: "idle" | "connecting" | "connected" | "disconnecting" | "error";
  errorMsg?: string;
  source: "paired" | "scanned"; // where it came from
}

export type ScanState = "idle" | "scanning" | "done" | "error" | "unsupported";
