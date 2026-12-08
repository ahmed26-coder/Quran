import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { IBM_Plex_Sans_Arabic, Amiri_Quran, Amiri, Tajawal } from "next/font/google";
import "./globals.css";
import { UserProvider } from "@/context/UserContext";
import { AudioProvider } from "@/context/AudioContext";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Footer } from "@/components/Footer";
import { AudioPlayer } from "@/components/AudioPlayer";

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
  display: "swap",
  preload: true,
});

const amiriQuran = Amiri_Quran({
  subsets: ["arabic"],
  weight: ["400"],
  variable: "--font-amiri-quran",
  display: "swap",
  preload: true,
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
  preload: false,
});

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-tajawal",
  display: "swap",
  preload: false,
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://quran-gules-nine.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "بوابة القرآن — القرآن الكريم، التلاوات، الأذكار ومواقيت الصلاة",
    template: "%s | بوابة القرآن",
  },
  description:
    "منصة إسلامية عربية هادئة وحديثة لقراءة القرآن الكريم بخط المصحف العثماني مع التفسير الميسّر، والاستماع لنخبة من القراء، والأذكار اليومية، والأحاديث الصحيحة، ومواقيت الصلاة الدقيقة.",
  keywords: [
    "بوابة القرآن",
    "القرآن الكريم",
    "تفسير القرآن",
    "تلاوات القرآن",
    "أذكار الصباح والمساء",
    "مواقيت الصلاة",
    "أحاديث نبوية",
  ],
  applicationName: "بوابة القرآن",
  openGraph: {
    type: "website",
    locale: "ar_SA",
    siteName: "بوابة القرآن",
    title: "بوابة القرآن — اقرأ واستمع وتدبّر كتاب الله بسكينة",
    description:
      "مصحف شريف تفاعلي بوضع النص والصفحات، مشغل تلاوات مستمر، أذكار بعدّاد، ومواقيت الصلاة حسب موقعك.",
    url: "/",
    images: [
      {
        url: "/images/hero-sanctuary.jpg",
        width: 1200,
        height: 675,
        alt: "بوابة القرآن — منصة روحانية لقراءة القرآن الكريم والاستماع للتلاوات",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "بوابة القرآن — القرآن الكريم والتلاوات والأذكار",
    description: "اقرأ واستمع وتدبّر كتاب الله بسكينة على الجوال والكمبيوتر.",
    images: ["/images/hero-sanctuary.jpg"],
  },
  alternates: {
    canonical: "/",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FCFAF4",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${ibmArabic.variable} ${amiriQuran.variable} ${amiri.variable} ${tajawal.variable}`}
    >
      <body className="min-h-screen bg-canvas text-ink font-sans antialiased selection:bg-gold/30 selection:text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-[100] focus:rounded-full focus:bg-emerald-brand focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
        >
          تخطّ إلى المحتوى الرئيسي
        </a>
        <UserProvider>
          <AudioProvider>
            <div className="flex min-h-screen flex-col">
              <Header />
              <main id="main-content" className="flex-1">
                {children}
              </main>
              <Footer />
              <AudioPlayer />
              <BottomNav />
            </div>
          </AudioProvider>
        </UserProvider>
      </body>
    </html>
  );
}
