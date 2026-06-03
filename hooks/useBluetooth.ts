"use client";
import { useState, useCallback, useEffect, useRef } from "react";
import type { BluetoothDeviceInfo, ScanState } from "@/types/bluetooth";
import { Capacitor } from '@capacitor/core';
import { BluetoothLe } from '@capacitor-community/bluetooth-le';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const bt = () => (navigator as any).bluetooth;

// Check if running in Capacitor native environment
const isCapacitorNative = () => Capacitor.isNativePlatform();

function formatDeviceId(id: string): string {
  try {
    const bytes = atob(id);
    return Array.from(bytes)
      .map(b => b.charCodeAt(0).toString(16).padStart(2, "0").toUpperCase())
      .join(":");
  } catch {
    return id.slice(0, 17);
  }
}

function makeInfo(device: BluetoothDevice, source: BluetoothDeviceInfo["source"]): BluetoothDeviceInfo {
  return {
    id: device.id,
    shortId: formatDeviceId(device.id),
    name: device.name || null,
    connected: device.gatt?.connected ?? false,
    services: [],
    device,
    connectState: "idle",
    source,
  };
}

export function useBluetooth() {
  const [devices, setDevices]     = useState<BluetoothDeviceInfo[]>([]);
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [errorMsg, setErrorMsg]   = useState<string>("");
  const [supported, setSupported] = useState<boolean | null>(null);
  const [loadingPaired, setLoadingPaired] = useState(false);
  const listenersAttached = useRef<Set<string>>(new Set());

  // ── 1. Check support on client only (avoids hydration mismatch) ──
  useEffect(() => {
    const webBtSupported = typeof navigator !== "undefined" && "bluetooth" in navigator;
    const capacitorSupported = isCapacitorNative();
    setSupported(webBtSupported || capacitorSupported);
  }, []);

  // ── Helper: attach disconnect listener once per device ──
  const attachListener = useCallback((device: BluetoothDevice) => {
    if (listenersAttached.current.has(device.id)) return;
    listenersAttached.current.add(device.id);
    device.addEventListener("gattserverdisconnected", () => {
      setDevices(prev =>
        prev.map(d => d.id === device.id ? { ...d, connected: false, connectState: "idle" } : d)
      );
    });
  }, []);

  // ── 2. Load previously-permitted devices via getDevices() (Web Bluetooth only) ──
  useEffect(() => {
    if (!supported || isCapacitorNative()) return;

    async function loadPaired() {
      setLoadingPaired(true);
      try {
        // getDevices() returns devices the user previously granted permission to
        const list: BluetoothDevice[] = await bt().getDevices?.() ?? [];
        if (list.length === 0) { setLoadingPaired(false); return; }

        const infos: BluetoothDeviceInfo[] = list.map(d => {
          attachListener(d);
          return makeInfo(d, "paired");
        });

        setDevices(infos);

        // Try to auto-reconnect each one silently using watchAdvertisements
        // (this works on Chrome 84+ and tells us if the device is in range)
        for (const info of infos) {
          tryWatchAdvertisements(info.device);
        }
      } catch {
        // getDevices() may throw if permission denied — silently ignore
      } finally {
        setLoadingPaired(false);
      }
    }

    loadPaired();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supported]);

  // ── 3. watchAdvertisements to detect if paired device is in range ──
  function tryWatchAdvertisements(device: BluetoothDevice) {
    if (!("watchAdvertisements" in device)) return;
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (device as any).watchAdvertisements();
      device.addEventListener("advertisementreceived", () => {
        // Device is in range — mark it as "in range"
        setDevices(prev =>
          prev.map(d => d.id === device.id ? { ...d, inRange: true } : d)
        );
      });
    } catch { /**/ }
  }

  const updateDevice = useCallback((id: string, patch: Partial<BluetoothDeviceInfo>) => {
    setDevices(prev => prev.map(d => d.id === id ? { ...d, ...patch } : d));
  }, []);

  // ── 4. Manual scan (requestDevice picker) ──
  const requestDevice = useCallback(async () => {
    if (!supported) return;
    setScanState("scanning");
    setErrorMsg("");

    try {
      if (isCapacitorNative()) {
        // Capacitor Bluetooth LE scanning
        await BluetoothLe.initialize();

        // Start scanning with requestLEScan
        await BluetoothLe.requestLEScan({
          services: [],
          allowDuplicates: false,
        });

        // Listen for scan results using addListener
        const listener = await BluetoothLe.addListener('onScanResult', (result: any) => {
          const deviceInfo: BluetoothDeviceInfo = {
            id: result.device.deviceId,
            shortId: result.device.deviceId.slice(0, 17),
            name: result.device.name || null,
            connected: false,
            services: [],
            device: null as any, // Capacitor uses different device object
            connectState: "idle",
            source: "scanned",
            inRange: true,
          };

          setDevices(prev => {
            if (prev.find(d => d.id === deviceInfo.id)) {
              return prev.map(d => d.id === deviceInfo.id ? { ...d, source: "scanned", inRange: true } : d);
            }
            return [deviceInfo, ...prev];
          });
        });

        // Stop scanning after 10 seconds
        setTimeout(async () => {
          await BluetoothLe.stopLEScan();
          await listener.remove();
          setScanState("done");
        }, 10000);

      } else {
        // Web Bluetooth scanning
        const device: BluetoothDevice = await bt().requestDevice({
          acceptAllDevices: true,
          optionalServices: [
            "battery_service",
            "device_information",
            "generic_access",
            "generic_attribute",
            "heart_rate",
            "human_interface_device",
          ],
        });

        setScanState("done");
        attachListener(device);

        setDevices(prev => {
          if (prev.find(d => d.id === device.id)) {
            // Already listed (was in paired list) — just update source
            return prev.map(d => d.id === device.id ? { ...d, source: "scanned", inRange: true } : d);
          }
          return [makeInfo(device, "scanned"), ...prev];
        });
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "NotFoundError") {
        setScanState(devices.length > 0 ? "done" : "idle");
      } else if (err instanceof Error) {
        setErrorMsg(err.message);
        setScanState("error");
      } else {
        setScanState("idle");
      }
    }
  }, [supported, devices.length, attachListener]);

  // ── 5. Connect ──
  const connectDevice = useCallback(async (id: string) => {
    const entry = devices.find(d => d.id === id);
    if (!entry) return;
    updateDevice(id, { connectState: "connecting", errorMsg: undefined });
    try {
      const server = await entry.device.gatt?.connect();
      if (!server) throw new Error("GATT unavailable");
      let services: string[] = [];
      try { services = (await server.getPrimaryServices()).map(s => s.uuid); } catch { /**/ }
      updateDevice(id, { connected: true, connectState: "connected", services, inRange: true });
    } catch (err: unknown) {
      updateDevice(id, {
        connectState: "error",
        errorMsg: err instanceof Error ? err.message : "Failed",
        connected: false,
      });
    }
  }, [devices, updateDevice]);

  // ── 6. Disconnect ──
  const disconnectDevice = useCallback((id: string) => {
    devices.find(d => d.id === id)?.device.gatt?.disconnect();
    updateDevice(id, { connected: false, connectState: "idle" });
  }, [devices, updateDevice]);

  // ── 7. Remove ──
  const removeDevice = useCallback((id: string) => {
    const entry = devices.find(d => d.id === id);
    if (entry?.connected) entry.device.gatt?.disconnect();
    setDevices(prev => prev.filter(d => d.id !== id));
  }, [devices]);

  return {
    devices,
    scanState,
    errorMsg,
    supported,
    loadingPaired,
    requestDevice,
    connectDevice,
    disconnectDevice,
    removeDevice,
  };
}
