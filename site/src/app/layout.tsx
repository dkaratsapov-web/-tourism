import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import { asset } from "@/lib/site";
import "./globals.css";

const onest = Onest({
  variable: "--font-text",
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Fashion Tours — подбор туров и индивидуальных путешествий по всему миру",
  description:
    "Онлайн-турагентство Fashion Tours Наталии: отдых под ключ по всему миру — Турция, ОАЭ, Египет, Мальдивы, Таиланд, Вьетнам, Тунис, Китай и индивидуальные маршруты.",
  icons: {
    icon: [
      { url: asset("/favicon.ico?v=2"), sizes: "any" },
      { url: asset("/icon.png?v=2"), type: "image/png", sizes: "192x192" },
    ],
    shortcut: asset("/favicon.ico?v=2"),
    apple: asset("/apple-touch-icon.png?v=2"),
  },
  openGraph: {
    title: "Fashion Tours — отдых по всему миру под ключ",
    description:
      "Подбор отелей, перелётов, трансферов и сложных маршрутов по всему миру. Особая экспертиза по Турции.",
    locale: "ru_RU",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
  viewportFit: "cover",
};

const JS_FLAG = "document.documentElement.classList.add('js')";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${onest.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: JS_FLAG }} />
      </head>
      <body>
        <a
          href="#main"
          className="fixed left-3 top-3 z-[100] -translate-y-24 rounded-full bg-[var(--ink)] px-5 py-3 text-sm font-medium text-white transition-transform focus-visible:translate-y-0"
        >
          Перейти к содержанию
        </a>
        {children}
      </body>
    </html>
  );
}
