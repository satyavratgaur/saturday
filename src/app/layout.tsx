import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import ConvexClientProvider from "@/components/ConvexClientProvider";
import { THEME_BOOT_SCRIPT } from "@/lib/theme";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });

const SITE = "https://saturday.place";
const DESCRIPTION = "One real-world card a week for your group chat. Photo or it didn't happen. Results drop Saturday night.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Saturday",
  description: DESCRIPTION,
  applicationName: "Saturday",
  appleWebApp: { capable: true, title: "Saturday", statusBarStyle: "default" },
  openGraph: {
    type: "website",
    url: SITE,
    siteName: "Saturday",
    title: "Saturday",
    description: DESCRIPTION,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Saturday: one card a week. Photo or it didn't happen." }],
  },
  twitter: { card: "summary_large_image", title: "Saturday", description: DESCRIPTION, images: ["/og.png"] },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFF4E6" },
    { media: "(prefers-color-scheme: dark)", color: "#120B2E" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="day" className={`h-full antialiased ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ConvexClientProvider>{children}</ConvexClientProvider>
      </body>
    </html>
  );
}
