import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/data/portfolio";
import { getAlbumData } from "@/lib/googlePhotos";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
    { media: "(prefers-color-scheme: light)", color: "#f6f4ef" },
  ],
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const album = await getAlbumData();
  const title = `${siteConfig.name} — ${siteConfig.tagline}`;
  const ogImages = album.meta.coverUrl
    ? [
        {
          url: album.meta.coverUrl,
          width: 1920,
          height: 1080,
          alt: `${siteConfig.name}: ${siteConfig.tagline}`,
        },
      ]
    : undefined;

  return {
    metadataBase: new URL(siteConfig.siteUrl),
    title: {
      default: title,
      template: `%s | ${siteConfig.name}`,
    },
    description: siteConfig.heroDescription,
    keywords: [
      "FooDelicious",
      "food photography",
      "culinary archive",
      "tasting journal",
      "Google Photos gallery",
      "tried and tasted",
      siteConfig.curator,
    ],
    authors: [{ name: siteConfig.curator }],
    openGraph: {
      title,
      description: siteConfig.heroDescription,
      type: "website",
      locale: "en_US",
      siteName: siteConfig.name,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: siteConfig.heroDescription,
      images: album.meta.coverUrl ? [album.meta.coverUrl] : undefined,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('gallery-theme');
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.setAttribute('data-theme', saved);
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${cormorant.variable} ${jetbrains.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased selection:bg-[var(--accent)] selection:text-[var(--accent-ink)]">
        <GoogleAnalytics />
        <div
          aria-hidden="true"
          className="film-grain pointer-events-none fixed inset-0 z-[90]"
        />
        {children}
      </body>
    </html>
  );
}
