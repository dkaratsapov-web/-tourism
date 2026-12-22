import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { RevealObserver } from "@/components/motion/RevealObserver";
import { Header } from "@/components/ui/Header";
import { HeroFlight } from "@/components/sections/HeroFlight";
import { Marquee } from "@/components/ui/Marquee";
import { AboutNatalia } from "@/components/sections/AboutNatalia";
import { Destinations } from "@/components/sections/Destinations";
import { Formats } from "@/components/sections/Formats";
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
        {/* 1. Анимационный первый экран: крыло самолёта → облака → яркий берег моря → интерактивная карта */}
        <HeroFlight />

        {/* 2. Знакомство с основательницей (блок 07 — сразу после карты, перед направлениями) */}
        <AboutNatalia />

        {/* Бегущая строка стран вместе с разделом «Направления» */}
        <Marquee
          items={PLACES}
          starClass="text-[var(--aegean)]"
          className="border-y border-[var(--ink)]/10 bg-white py-3.5 text-[15px] font-medium tracking-[-0.01em] text-[var(--ink)] md:py-4 md:text-[17px]"
        />

        {/* 3–5. Направления (+ короткая форма расчёта), 9 форматов путешествий и истории */}
        <Destinations />
        <Formats />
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
