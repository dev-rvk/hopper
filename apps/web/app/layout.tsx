import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@hopper/ui/tokens.css";
import "./globals.css";

export const metadata: Metadata = { title: "Board · Hopper" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
