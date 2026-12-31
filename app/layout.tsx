import type { Metadata } from "next"
import Script from "next/script"
import { PageAd, TransitionOverlay } from "@/components/elements/ad"
import { Footer, Header, Main, navItems } from "@/components/elements/layout"
import { LinkTracker } from "@/components/elements/link-tracker"
import { jsonLdScript } from "@/lib/json-ld"
import {
  absoluteUrl,
  siteDescription,
  siteName,
  siteNameEn,
  siteUrl,
} from "@/lib/site"
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName}｜銀座のイベント・最新情報`,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  alternates: { canonical: "/" },
  openGraph: {
    siteName,
    locale: "ja_JP",
    type: "website",
    images: [{ url: "/images/og.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
  // Google Discover で大きな画像のカードを出すため max-image-preview:large を全ページに付ける
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
}

const siteJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    url: absoluteUrl("/"),
    name: siteName,
    alternateName: siteNameEn,
    inLanguage: "ja",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: absoluteUrl("/search/?q={search_term_string}"),
      },
      "query-input": "required name=search_term_string",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: siteName,
    alternateName: siteNameEn,
    url: absoluteUrl("/"),
    // Google は SVG のロゴを使わないため PNG を指定する
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/images/logo.png"),
      width: 512,
      height: 512,
    },
    description: siteDescription,
    publishingPrinciples: absoluteUrl("/about/#editorial-policy"),
    correctionsPolicy: absoluteUrl("/about/#corrections"),
    parentOrganization: {
      "@type": "Organization",
      name: "株式会社リロード",
      url: "https://reload.co.jp",
    },
  },
]

const RootLayout = ({ children }: { children: React.ReactNode }) => (
  <html lang="ja">
    <head>
      {/* 子ページの alternates（canonical）で消えないよう、RSS は全ページの head に直接出す。
          Google Discover の「フォロー」はこのフィードを使う */}
      <link
        rel="alternate"
        type="application/rss+xml"
        title={siteName}
        href={absoluteUrl("/rss.xml")}
      />
    </head>
    <body>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(siteJsonLd) }}
      />
      <a href="#content" className="skip-link">
        本文へスキップ
      </a>
      <Header />
      <Main>
        {children}
        <PageAd />
      </Main>
      <Footer />
      <LinkTracker />
      <TransitionOverlay
        labels={{ label: "広告", close: "閉じる", top: "トップへ" }}
        links={navItems}
        topHref="/"
      />
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-E3C7FL77DZ"
        strategy="afterInteractive"
      />
      <Script id="gtag-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-E3C7FL77DZ');
        `}
      </Script>
      <Script
        async
        crossOrigin="anonymous"
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6542845006087970"
        strategy="afterInteractive"
      />
    </body>
  </html>
)

export default RootLayout
