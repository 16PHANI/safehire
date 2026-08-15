import type { Metadata, Viewport } from "next";
import { Sora } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

import { Analytics } from "@vercel/analytics/next";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/theme-provider";
import { SavedJobsProvider } from "@/components/saved-jobs";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { SafetyBanner } from "@/components/safety-banner";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["500", "600", "700"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SafeHire, Jobs you can trust",
    template: "%s · SafeHire",
  },
  description:
    "A modern job board with a built-in trust & safety layer that automatically detects recruitment scams and helps you report suspicious postings.",
  keywords: [
    "job board",
    "jobs",
    "hiring",
    "recruitment scams",
    "job scam detection",
    "trust and safety",
    "remote jobs",
  ],
  authors: [{ name: "Boyinapalli Phani Shankar" }],
  openGraph: {
    type: "website",
    url: siteUrl,
    title: "SafeHire, Jobs you can trust",
    description:
      "The job board that scans every posting for recruitment-fraud signals, so you can apply with confidence.",
    siteName: "SafeHire",
  },
  twitter: {
    card: "summary_large_image",
    title: "SafeHire, Jobs you can trust",
    description:
      "The job board that scans every posting for recruitment-fraud signals.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfbfe" },
    { media: "(prefers-color-scheme: dark)", color: "#060612" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(GeistSans.variable, GeistMono.variable, sora.variable)}
    >
      <body className="min-h-[100dvh] bg-background">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <SavedJobsProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
            >
              Skip to content
            </a>
            <SafetyBanner />
            <Navbar />
            <main id="main">{children}</main>
            <Footer />
          </SavedJobsProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
