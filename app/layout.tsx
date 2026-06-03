import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BTScanner — Web Bluetooth Explorer",
  description: "Discover, scan, and connect to Bluetooth devices directly from your browser using the Web Bluetooth API.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
