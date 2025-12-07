import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { SessionProvider } from "@/components/providers/session-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "VEEGIE - Fresh Produce, Direct to Business",
  description:
    "India's premier B2B marketplace connecting restaurants, hotels & retailers with fresh produce suppliers. Order vegetables & fruits with early morning delivery (5-8 AM). Net-2 credit available.",
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    apple: "/favicon.ico",
  },
  themeColor: "#16a34a",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "VEEGIE",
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
    "VEEGIE",
    "B2B marketplace",
    "fresh vegetables",
    "wholesale vegetables",
    "restaurant supply",
    "mandi suppliers",
    "fresh produce",
    "vegetable delivery",
    "India",
  ],
  authors: [{ name: "VEEGIE" }],
  generator: "Next.js",
  applicationName: "VEEGIE",
  referrer: "origin-when-cross-origin",
  creator: "VEEGIE",
  publisher: "VEEGIE",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script src="https://checkout.razorpay.com/v1/checkout.js" async></script>
      </head>
      <body className={inter.className}>
        <SessionProvider>
          {children}
          <Toaster position="top-center" />
        </SessionProvider>
      </body>
    </html>
  );
}
