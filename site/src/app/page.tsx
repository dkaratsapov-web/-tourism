import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { RevealObserver } from "@/components/motion/RevealObserver";
import { Header } from "@/components/ui/Header";
import { HeroFlight } from "@/components/sections/HeroFlight";
import { Marquee } from "@/components/ui/Marquee";
import { AboutNatalia } from "@/components/sections/AboutNatalia";
import { Destinations } from "@/components/sections/Destinations";
import { Formats } from "@/components/sections/Formats";
import { VisualBreak } from "@/components/sections/VisualBreak";
import { Cases } from "@/components/sections/Cases";
import { HotelReviews, Letters } from "@/components/sections/Reviews";
import { Process } from "@/components/sections/Process";
import { Lead, LeadDialog } from "@/components/sections/Lead";
import { Footer } from "@/components/sections/Footer";
import { StickyCta } from "@/components/ui/StickyCta";

const PLACES = ["Турция", "ОАЭ · Дубай", "Египет", "Мальдивы", "Таиланд", "Вьетнам", "Тунис", "Китай", "Индивидуальные маршруты"];

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <RevealObserver />
      <Header />
      <main id="main">
        {/* 1. Анимационный первый экран: крыло самолёта → облака → яркий берег моря → «шторка» вверх */}
        <HeroFlight />

        {/* Компактная минималистичная бегущая строка направлений */}
        <Marquee
          items={PLACES}
          starClass="text-[var(--aegean)]"
          className="border-y border-[var(--ink)]/10 bg-white py-3.5 text-[15px] font-medium tracking-[-0.01em] text-[var(--ink)] md:py-4 md:text-[17px]"
        />

        {/* 2–4. Спокойные чистые экраны на белом и светлом фоне */}
        <Destinations />
        <AboutNatalia />
        <Formats />

        {/* 5. Яркий полноэкранный визуальный акцент */}
        <VisualBreak />

        {/* 6–9. Кейсы-истории, живые обзоры, слайдер отзывов, процесс и чистая форма */}
        <Cases />
        <HotelReviews />
        <Letters />
        <Process />
        <Lead />
      </main>
      <Footer />
      <StickyCta />
      <LeadDialog />
    </>
  );
}
