import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@hopper/ui/globals.css";

export const metadata: Metadata = { title: "Board · Hopper" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="antialiased">
      <body>{children}</body>
    </html>
  );
}
