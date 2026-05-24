import type { Metadata, Viewport } from "next";
import "./globals.css";
import { eventConfig } from "@/lib/env";

export const metadata: Metadata = {
  title: eventConfig.eventName,
  description: "Share wedding photos from every guest perspective."
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8f3ec"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
