import type { Metadata, Viewport } from "next";

import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/public-sans";
import "./globals.css";

// Full site address, needed so WhatsApp can load the preview image.
// On Vercel this is filled in automatically; elsewhere set NEXT_PUBLIC_SITE_URL.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Research desk for Neo Risk's CEO office (unofficial demo)",
  description:
    "Ask about Neo Risk, the Indian insurance broking market and Neo Group. Answers come from public sources only, with a link for every fact.",
  openGraph: {
    title: "Research desk for Neo Risk's CEO office",
    description: "Unofficial demo by Sangam Gupta. Answers from public sources, with a link for every fact.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#F3F4F1",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
