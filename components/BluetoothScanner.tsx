"use client";

import { useBluetooth } from "@/hooks/useBluetooth";
import DeviceCard from "./DeviceCard";
import { Capacitor } from '@capacitor/core';

export default function BluetoothScanner() {
  const {
    devices, scanState, errorMsg, supported, loadingPaired,
    requestDevice, connectDevice, disconnectDevice, removeDevice,
  } = useBluetooth();

  const isScanning      = scanState === "scanning";
  const showUnsupported = supported === false;
  const showSupported   = supported === true;
  const isNative        = Capacitor.isNativePlatform();

  const connectedCount  = devices.filter(d => d.connected).length;
  const pairedDevices   = devices.filter(d => d.source === "paired");
  const scannedDevices  = devices.filter(d => d.source === "scanned");

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "IBM Plex Sans, sans-serif" }}>

      {/* ── Header ── */}
      <header style={{
        borderBottom: "1.5px solid #111",
        padding: "0 24px",
        height: 52,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#f5f4f0",
        position: "sticky",
        top: 0,
        zIndex: 10,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <BtIcon />
          <span style={{ fontWeight: 600, fontSize: 15 }}>Bluetooth Scanner</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {connectedCount > 0 && (
            <span className="mono" style={{ fontSize: 12, color: "#555" }}>
              {connectedCount} connected
            </span>
          )}
          {showSupported && (
            <Pill bg="#111" color="#f5f4f0">READY</Pill>
          )}
          {showUnsupported && (
            <Pill bg="#cc3333" color="#fff">NOT SUPPORTED</Pill>
          )}
        </div>
      </header>

      {/* ── Main ── */}
      <main style={{ flex: 1, maxWidth: 680, margin: "0 auto", width: "100%", padding: "40px 24px 64px" }}>

        {/* Scan row */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 20, marginBottom: 40, flexWrap: "wrap" }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.15, marginBottom: 6 }}>
              {isScanning ? "Scanning…" : "Find Devices"}
            </h1>
            <p className="mono" style={{ fontSize: 12, color: "#888", lineHeight: 1.6 }}>
              {isScanning
                ? "Select a device from the browser picker"
                : showUnsupported
                ? isNative
                ? "Native Bluetooth enabled - scan to find devices"
                : "Use Chrome or Edge for Web Bluetooth support"
                : "Scan to add new devices or see previously paired ones below"}
            </p>
          </div>
          <button
            onClick={requestDevice}
            disabled={isScanning || (showUnsupported && !isNative) || supported === null}
            style={{
              background: isScanning || supported === null || (showUnsupported && !isNative) ? "#999" : "#111",
              color: "#f5f4f0",
              border: "none",
              padding: "11px 22px",
              fontSize: 13,
              fontWeight: 600,
              fontFamily: "IBM Plex Sans, sans-serif",
              cursor: isScanning || (showUnsupported && !isNative) || supported === null ? "not-allowed" : "pointer",
              borderRadius: 4,
              display: "flex",
              alignItems: "center",
              gap: 8,
              flexShrink: 0,
              transition: "background 0.15s",
            }}
          >
            {isScanning ? <><Spinner />&nbsp;Scanning</> : "+ Scan New"}
          </button>
        </div>

        {/* Error */}
        {scanState === "error" && errorMsg && (
          <div className="mono fade-up" style={{
            marginBottom: 24,
            fontSize: 12,
            color: "#cc3333",
            background: "#fdf0f0",
            border: "1px solid #f0c0c0",
            padding: "10px 14px",
            borderRadius: 4,
          }}>
            ⚠ {errorMsg}
          </div>
        )}

        {/* ── Previously paired / system-connected devices ── */}
        {(loadingPaired || pairedDevices.length > 0) && (
          <Section
            label="Previously Paired"
            count={pairedDevices.length}
            loading={loadingPaired}
            hint="Devices your browser has permission to access"
          >
            {pairedDevices.map((d, i) => (
              <DeviceCard
                key={d.id}
                device={d}
                index={i}
                onConnect={() => connectDevice(d.id)}
                onDisconnect={() => disconnectDevice(d.id)}
                onRemove={() => removeDevice(d.id)}
              />
            ))}
          </Section>
        )}

        {/* ── Scanned this session ── */}
        {scannedDevices.length > 0 && (
          <Section
            label="This Session"
            count={scannedDevices.length}
            hint="Devices found during this scan session"
          >
            {scannedDevices.map((d, i) => (
              <DeviceCard
                key={d.id}
                device={d}
                index={i}
                onConnect={() => connectDevice(d.id)}
                onDisconnect={() => disconnectDevice(d.id)}
                onRemove={() => removeDevice(d.id)}
              />
            ))}
          </Section>
        )}

        {/* Empty state */}
        {!loadingPaired && devices.length === 0 && scanState !== "scanning" && showSupported && (
          <div style={{
            border: "1px dashed #ccc",
            borderRadius: 4,
            padding: "36px 24px",
            textAlign: "center",
          }}>
            <div style={{ fontSize: 28, marginBottom: 10 }}>📡</div>
            <p style={{ fontWeight: 600, marginBottom: 6, fontSize: 14 }}>No devices found</p>
            <p className="mono" style={{ fontSize: 12, color: "#999" }}>
              Click &ldquo;+ Scan New&rdquo; to open the Bluetooth picker
            </p>
          </div>
        )}

        {/* Not supported detail */}
        {showUnsupported && !isNative && (
          <div style={{ border: "1.5px solid #111", borderRadius: 4, overflow: "hidden", marginTop: 8 }}>
            <div style={{ background: "#111", color: "#f5f4f0", padding: "10px 16px" }}>
              <span className="mono" style={{ fontSize: 12 }}>Browser Compatibility</span>
            </div>
            {[
              { b: "Chrome / Edge", note: "Full support — recommended", ok: true },
              { b: "Safari 16+ macOS", note: "Enable via Settings → Feature Flags → Web Bluetooth", ok: false },
              { b: "Firefox / iOS Safari", note: "Not supported (see iOS solution below)", ok: false },
            ].map(row => (
              <div key={row.b} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "12px 16px", borderTop: "1px solid #e8e8e4", gap: 12,
              }}>
                <span style={{ fontWeight: 500, fontSize: 14 }}>{row.b}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="mono" style={{ fontSize: 11, color: "#777" }}>{row.note}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: row.ok ? "#2a9d2a" : "#bbb" }}>
                    {row.ok ? "✓" : "✗"}
                  </span>
                </div>
              </div>
            ))}
            <div style={{ padding: "16px", borderTop: "1px solid #e8e8e4", background: "#faf9f5" }}>
              <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: "#111" }}>iOS Support Solution</p>
              <p style={{ fontSize: 12, lineHeight: 1.6, color: "#555", marginBottom: 8 }}>
                iOS Safari does not support Web Bluetooth API. To use this app on iOS, wrap it with <strong>Capacitor</strong> to create a native app with Bluetooth access.
              </p>
              <p className="mono" style={{ fontSize: 11, color: "#777" }}>
                See IOS_SUPPORT.md for setup instructions
              </p>
            </div>
          </div>
        )}

        {/* Native app info */}
        {isNative && (
          <div style={{ border: "1.5px solid #2a9d2a", borderRadius: 4, overflow: "hidden", marginTop: 8 }}>
            <div style={{ background: "#2a9d2a", color: "#fff", padding: "10px 16px" }}>
              <span className="mono" style={{ fontSize: 12 }}>Native App Mode</span>
            </div>
            <div style={{ padding: "16px", background: "#f0f9f0" }}>
              <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: "#111" }}>Capacitor Native Bluetooth</p>
              <p style={{ fontSize: 12, lineHeight: 1.6, color: "#555", marginBottom: 8 }}>
                Running in native mode with full Bluetooth Low Energy support via Capacitor. This app can now scan and connect to Bluetooth devices on iOS and Android.
              </p>
              <p className="mono" style={{ fontSize: 11, color: "#777" }}>
                Platform: {Capacitor.getPlatform()}
              </p>
            </div>
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer style={{ borderTop: "1px solid #ddddd8", padding: "12px 24px", display: "flex", justifyContent: "space-between" }}>
        <span className="mono" style={{ fontSize: 11, color: "#aaa" }}>Web Bluetooth API</span>
        <span className="mono" style={{ fontSize: 11, color: "#aaa" }}>Chrome · Edge · Safari (flags)</span>
      </footer>
    </div>
  );
}

// ── Sub-components ──

function Section({ label, count, hint, loading, children }: {
  label: string; count: number; hint: string; loading?: boolean; children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: 36 }}>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        borderBottom: "1.5px solid #111", paddingBottom: 8, marginBottom: 12,
      }}>
        <div>
          <span className="mono" style={{ fontSize: 11, color: "#777", letterSpacing: "0.08em" }}>
            {label.toUpperCase()}
          </span>
          <span className="mono" style={{ fontSize: 11, color: "#bbb", marginLeft: 8 }}>
            — {hint}
          </span>
        </div>
        {loading ? (
          <Spinner color="#999" />
        ) : (
          <span className="mono" style={{ fontSize: 11, color: "#999" }}>{count}</span>
        )}
      </div>
      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {[0, 1].map(i => (
            <div key={i} style={{
              height: 58,
              background: "#ececea",
              borderRadius: 4,
              animation: "blink 1.4s ease-in-out infinite",
              animationDelay: `${i * 0.15}s`,
            }} />
          ))}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>{children}</div>
      )}
    </div>
  );
}

function Pill({ bg, color, children }: { bg: string; color: string; children: React.ReactNode }) {
  return (
    <span className="mono" style={{
      fontSize: 10, fontWeight: 700,
      background: bg, color,
      padding: "3px 10px", borderRadius: 2, letterSpacing: "0.07em",
    }}>
      {children}
    </span>
  );
}

function Spinner({ color = "#f5f4f0" }: { color?: string }) {
  return (
    <span style={{
      display: "inline-block", width: 13, height: 13,
      border: `2px solid ${color}33`,
      borderTopColor: color,
      borderRadius: "50%",
      animation: "spin 0.7s linear infinite",
      flexShrink: 0,
    }} />
  );
}

function BtIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M12 3v18M12 3l5.5 5.5L12 14M12 21l5.5-5.5L12 9M12 14l-5.5-5.5M12 9l-5.5 5.5"
        stroke="#111" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
