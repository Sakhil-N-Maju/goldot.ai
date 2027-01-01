import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SITE } from "@/lib/site";
import { BallPit } from "@/components/ball-pit";
import { Footer } from "@/components/footer";
import { Nav } from "@/components/nav";
import { SmoothScroll } from "@/components/smooth-scroll";
import "./globals.css";

// Inter at its largest optical size, the same cut the Humynex Robotics site uses.
const inter = localFont({ src: "../fonts/inter-display.woff2", weight: "400 700", variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: SITE.name, locale: "en_IN", title: SITE.title, description: SITE.description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={inter.variable} suppressHydrationWarning>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <noscript><style>{`.blur-text span{opacity:1!important;filter:none!important;transform:none!important}`}</style></noscript>
        <SmoothScroll />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <BallPit />
      </body>
    </html>
  );
}
