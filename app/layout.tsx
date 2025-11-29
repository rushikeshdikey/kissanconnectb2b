import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { SessionProvider } from "@/components/providers/session-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Kissan B2B Connect - Fresh Produce Marketplace Nagpur",
  description:
    "Nagpur's B2B marketplace connecting restaurants, hotels & retailers with fresh produce suppliers. Order vegetables & fruits with early morning delivery (5-8 AM). Net-2 credit available.",
  manifest: "/manifest.json",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='0.9em' font-size='90'>🌾</text></svg>",
  },
  themeColor: "#16a34a",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Kissan B2B",
  },
  formatDetection: {
    telephone: false,
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
    userScalable: true,
  },
  keywords: [
    "B2B marketplace",
    "fresh vegetables",
    "Nagpur",
    "wholesale vegetables",
    "restaurant supply",
    "mandi suppliers",
    "fresh produce",
    "vegetable delivery",
  ],
  authors: [{ name: "Kissan B2B Connect" }],
  generator: "Next.js",
  applicationName: "Kissan B2B Connect",
  referrer: "origin-when-cross-origin",
  creator: "Kissan B2B Connect",
  publisher: "Kissan B2B Connect",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionProvider>
          {children}
          <Toaster position="top-center" />
        </SessionProvider>
      </body>
    </html>
  );
}
