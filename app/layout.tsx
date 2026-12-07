import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Adwoa's Kitchen — Order Online (SAMPLE)",
  description: "Sample online ordering demo for a Ghanaian restaurant in Accra. Order, pay with Mobile Money or card, and track your order live.",
};

export const viewport = { themeColor: "#c2481a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
