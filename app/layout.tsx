import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Adwoa's Kitchen — Order Online (SAMPLE)",
  description:
    "Sample online ordering demo for a Ghanaian restaurant in Osu, Accra. Order jollof, banku and tilapia, pay with Mobile Money or card, and track your order live. Prices in GH₵.",
  keywords: ["Adwoa's Kitchen", "Osu", "Accra", "Ghanaian food", "online ordering", "jollof", "banku", "tilapia"],
  openGraph: {
    title: "Adwoa's Kitchen — Dinner that tastes like home (SAMPLE)",
    description:
      "Sample online ordering demo for a Ghanaian restaurant in Osu, Accra. Prices in GH₵.",
    type: "website",
    locale: "en_GH",
  },
  robots: { index: false, follow: false },
};

export const viewport = { themeColor: "#c2481a" };

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "Adwoa's Kitchen",
  description:
    "Sample/demo restaurant in Osu, Accra. Home-style Ghanaian food ordered online. Not a real business.",
  servesCuisine: ["Ghanaian", "Continental"],
  priceRange: "GH₵8 - GH₵150",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Osu",
    addressLocality: "Accra",
    addressCountry: "GH",
  },
  openingHours: "Mo-Su 08:00-21:00",
  acceptsReservations: "False",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
