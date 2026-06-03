"use client";
import { useState } from "react";
import type { BluetoothDeviceInfo } from "@/types/bluetooth";

const SERVICE_LABELS: Record<string, string> = {
  "0000180f-0000-1000-8000-00805f9b34fb": "Battery",
  "0000180a-0000-1000-8000-00805f9b34fb": "Device Info",
  "00001800-0000-1000-8000-00805f9b34fb": "Generic Access",
  "00001801-0000-1000-8000-00805f9b34fb": "Generic Attribute",
  "0000180d-0000-1000-8000-00805f9b34fb": "Heart Rate",
  "00001812-0000-1000-8000-00805f9b34fb": "HID",
};
const svcLabel = (uuid: string) =>
  SERVICE_LABELS[uuid.toLowerCase()] ?? uuid.slice(4, 8).toUpperCase();

interface Props {
  device: BluetoothDeviceInfo;
  index: number;
  onConnect: () => void;
  onDisconnect: () => void;
  onRemove: () => void;
}

export default function DeviceCard({ device, onConnect, onDisconnect, onRemove }: Props) {
  const [expanded, setExpanded] = useState(false);
  const { connected, connectState, inRange, name, shortId, services, source } = device;
  const isConnecting = connectState === "connecting";
  const isError      = connectState === "error";
  const displayName  = name ?? "Unknown Device";
  const isUnnamed    = !name;

  // Status dot color
  const dotColor = connected ? "#2a9d2a" : isError ? "#cc3333" : inRange ? "#f0a500" : "#ccc";
  const dotTitle = connected ? "Connected" : isError ? "Error" : inRange ? "In range" : source === "paired" ? "Previously paired" : "Not connected";

  return (
    <div
      className="fade-up"
      style={{
        border: connected ? "1.5px solid #111" : "1px solid #ddddd8",
        borderRadius: 4,
        background: connected ? "#fff" : "#fafaf8",
        overflow: "hidden",
        transition: "border-color 0.2s",
      }}
    >
      {/* Main row */}
      <div style={{ display: "flex", alignItems: "center", padding: "14px 16px", gap: 14 }}>

        {/* Status dot */}
        <div title={dotTitle} style={{ position: "relative", flexShrink: 0, width: 10, height: 10 }}>
          <div style={{
            width: 10, height: 10, borderRadius: "50%",
            background: dotColor,
            transition: "background 0.3s",
          }} />
          {connected && (
            <div style={{
              position: "absolute", inset: 0, borderRadius: "50%",
              background: "#2a9d2a",
              animation: "ping 1.4s ease-out infinite",
            }} />
          )}
        </div>

        {/* Name + meta */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
            <span style={{
              fontWeight: 600,
              fontSize: 14,
              color: isUnnamed ? "#888" : "#111",
              fontStyle: isUnnamed ? "italic" : "normal",
            }}>
              {displayName}
            </span>

            {/* Connected badge */}
            {connected && (
              <span className="mono" style={{
                fontSize: 10, fontWeight: 700,
                background: "#111", color: "#f5f4f0",
                padding: "1px 7px", borderRadius: 2, letterSpacing: "0.06em",
              }}>CONNECTED</span>
            )}

            {/* In-range badge (not connected but detected) */}
            {!connected && inRange && !isError && (
              <span className="mono" style={{
                fontSize: 10, color: "#f0a500",
                border: "1px solid #f0a500",
                padding: "1px 6px", borderRadius: 2,
              }}>IN RANGE</span>
            )}

            {/* Previously paired badge */}
            {source === "paired" && !connected && !inRange && (
              <span className="mono" style={{
                fontSize: 10, color: "#aaa",
                border: "1px solid #ddd",
                padding: "1px 6px", borderRadius: 2,
              }}>PAIRED</span>
            )}

            {isError && (
              <span className="mono" style={{ fontSize: 10, color: "#cc3333", fontWeight: 600 }}>
                ERROR
              </span>
            )}
          </div>

          {/* MAC-style ID */}
          <span className="mono" style={{ fontSize: 11, color: "#bbb" }}>{shortId}</span>

          {/* Error message */}
          {isError && device.errorMsg && (
            <p className="mono" style={{ fontSize: 11, color: "#cc3333", marginTop: 2 }}>
              {device.errorMsg}
            </p>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          {/* Expand services */}
          {services.length > 0 && (
            <button onClick={() => setExpanded(e => !e)} style={ghostBtn}>
              {expanded ? "▲" : "▼"}
            </button>
          )}

          {connected ? (
            <button onClick={onDisconnect} style={outlineBtn}>Disconnect</button>
          ) : (
            <button onClick={onConnect} disabled={isConnecting} style={solidBtn(isConnecting)}>
              {isConnecting
                ? <><InlineSpinner />&nbsp;Connecting</>
                : isError ? "Retry" : "Connect"}
            </button>
          )}

          {/* Remove */}
          <button
            onClick={onRemove}
            title="Remove"
            style={ghostBtn}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.color = "#cc3333";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "#cc3333";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.color = "#bbb";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "#ddddd8";
            }}
          >
            ×
          </button>
        </div>
      </div>

      {/* Services panel */}
      {expanded && services.length > 0 && (
        <div style={{
          borderTop: "1px solid #e8e8e4",
          padding: "10px 16px 12px 40px",
          background: "#f5f4f0",
        }}>
          <span className="mono" style={{ fontSize: 10, color: "#aaa", letterSpacing: "0.08em", display: "block", marginBottom: 8 }}>
            SERVICES ({services.length})
          </span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {services.map(s => (
              <span key={s} className="mono" style={{
                fontSize: 11,
                padding: "3px 8px",
                border: "1px solid #ddddd8",
                borderRadius: 2,
                color: "#555",
                background: "#fff",
              }}>
                {svcLabel(s)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Button styles ──
const base = {
  borderRadius: 3,
  fontSize: 12,
  fontWeight: 600,
  fontFamily: "IBM Plex Sans, sans-serif",
  cursor: "pointer",
  display: "flex" as const,
  alignItems: "center" as const,
  padding: "6px 14px",
  gap: 6,
  transition: "opacity 0.15s",
  border: "none" as const,
};

const solidBtn = (disabled: boolean) => ({
  ...base,
  background: disabled ? "#999" : "#111",
  color: "#f5f4f0",
  cursor: disabled ? "not-allowed" as const : "pointer" as const,
});

const outlineBtn = {
  ...base,
  background: "transparent",
  color: "#111",
  border: "1px solid #111",
};

const ghostBtn = {
  background: "none",
  border: "1px solid #ddddd8",
  borderRadius: 3,
  width: 30, height: 30,
  cursor: "pointer",
  fontFamily: "IBM Plex Mono, monospace",
  fontSize: 11,
  color: "#bbb",
  display: "flex" as const,
  alignItems: "center" as const,
  justifyContent: "center" as const,
};

function InlineSpinner() {
  return (
    <span style={{
      display: "inline-block", width: 10, height: 10,
      border: "1.5px solid rgba(245,244,240,0.3)",
      borderTopColor: "#f5f4f0",
      borderRadius: "50%",
      animation: "spin 0.7s linear infinite",
      flexShrink: 0,
    }} />
  );
}
