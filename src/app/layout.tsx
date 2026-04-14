import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { ClientLayout } from "@/components/client-layout";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "IME Transfer Market - GTA 5 Roleplay Indonesia",
    template: "%s | IME Transfer Market",
  },
  description:
    "Platform transfer market resmi untuk GTA 5 Roleplay IME Server Indonesia. Pantau rumor transfer, berita terbaru, dan statistik faction dalam satu tempat.",
  keywords: [
    "GTA 5 Roleplay",
    "IME Server",
    "Transfer Market",
    "GTA RP Indonesia",
    "Faction Transfer",
    "GTA V RP",
    "ime roleplay",
    "ime roleplay transfer",
    "ime transfer market",
    "server ime roleplay",
    "fraksi ime roleplay",
    "ime rp",
    "ime gta 5",
    "ime gta rp",
  ],
  authors: [{ name: "IME Roleplay" }],
  creator: "IME Roleplay",
  publisher: "IME Roleplay",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://imetransfermarket.com",
    siteName: "IME Transfer Market",
    title: "IME Transfer Market - GTA 5 Roleplay Indonesia",
    description:
      "Platform transfer market resmi untuk GTA 5 Roleplay IME Server Indonesia. Pantau rumor transfer, berita terbaru, dan statistik faction dalam satu tempat.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "IME Transfer Market",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "IME Transfer Market - GTA 5 Roleplay Indonesia",
    description:
      "Platform transfer market resmi untuk GTA 5 Roleplay IME Server Indonesia.",
    images: ["/og-image.png"],
    creator: "@imeroleplay",
  },
  verification: {
    google: "your-google-verification-code",
  },
  alternates: {
    canonical: "https://imetransfermarket.com",
  },
  metadataBase: new URL("https://imetransfermarket.com"),
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "IME Transfer Market",
  description:
    "Platform transfer market resmi untuk GTA 5 Roleplay IME Server Indonesia",
  url: "https://imetransfermarket.com",
  publisher: {
    "@type": "Organization",
    name: "IME Roleplay",
    logo: {
      "@type": "ImageObject",
      url: "https://imetransfermarket.com/logo.png",
    },
  },
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate:
        "https://imetransfermarket.com/search?q={search_term_string}",
    },
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <Script
          id="structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
