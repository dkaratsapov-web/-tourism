"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { Photo } from "@/components/ui/Media";
import { asset, MAX_URL, openLeadDialog, TELEGRAM_URL } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger);

const CLOUDS = [
  { x: 14, y: 54, size: 70, quad: "0% 0%", drift: -68, start: 1.55 },
  { x: 84, y: 62, size: 64, quad: "100% 0%", drift: 62, start: 1.65 },
  { x: 48, y: 74, size: 56, quad: "0% 100%", drift: -20, start: 1.78 },
  { x: 70, y: 46, size: 58, quad: "100% 100%", drift: 48, start: 1.95 },
  { x: 32, y: 58, size: 76, quad: "100% 0%", drift: -46, start: 2.15 },
];

/** Статичный первый экран для prefers-reduced-motion: оцентрованный контент, без скролл-пина. */
function StaticHero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[88svh] items-center justify-center overflow-hidden bg-[var(--ink)] px-[var(--gutter)] pb-16 pt-[calc(var(--header-h)+48px)] text-center text-white"
    >
      <Photo
        id="story-wing"
        alt="Вид из самолёта на крыло над облаками"
        sizes="100vw"
        pos="48% 54%"
        posMobile="34% 58%"
        reveal="none"
        className="absolute! inset-0 -z-20"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(15,30,54,0.45)_0%,rgba(15,30,54,0.58)_55%,rgba(15,30,54,0.72)_100%)]"
      />
      <div className="mx-auto flex w-full max-w-[820px] flex-col items-center">
        <p className="label text-white/85">Онлайн-турагентство · ~15 лет в туризме</p>
        <h1 id="hero-title" className="display mt-4 max-w-[16ch] text-[clamp(2.4rem,5.4vw,4.8rem)] text-white">
          Подбор отпуска без дорогой ошибки
        </h1>
        <p className="mt-5 max-w-[36rem] text-[17px] leading-[1.55] text-white/90 md:text-[19px]">
          Сравниваем 3–5 отелей по реальным деталям: пляж, реновация номеров, еда и полная цена с перелётом. Турция, ОАЭ, Египет, Мальдивы, Азия и составные маршруты.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => openLeadDialog()}
            className="inline-flex h-13 cursor-pointer items-center gap-2.5 rounded-full bg-white px-7 text-[15px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--sky)]"
          >
            Подобрать поездку
            <span aria-hidden>→</span>
          </button>
          <a href={TELEGRAM_URL} target="_blank" rel="noopener" className="inline-flex h-13 items-center rounded-full border border-white/35 bg-white/10 px-5 text-[14px] font-medium text-white backdrop-blur-sm hover:bg-white/20">
            Telegram
          </a>
          <a href={MAX_URL} target="_blank" rel="noopener" className="inline-flex h-13 items-center rounded-full border border-white/35 bg-white/10 px-5 text-[14px] font-medium text-white backdrop-blur-sm hover:bg-white/20">
            MAX
          </a>
        </div>
      </div>
    </section>
  );
}

/**
 * Первый экран:
 * 0. Чистый белый экран с крупным логотипом Fashion Tours по центру.
 * 1. При скролле логотип расплывается (scale + blur + fade), открывая крыло самолёта над облаками и оцентрованный оффер.
 * 2. Пролёт сквозь облака → яркий берег моря сверху → «шторка» вверх в чистый белый сайт.
 */
export function HeroFlight() {
  const reduced = useReducedMotion();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (reduced || !el) return;
    const mm = gsap.matchMedia();

    const build = (desktop: boolean) => {
      const q = gsap.utils.selector(el);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: desktop ? 0.5 : 0.3,
          invalidateOnRefresh: true,
        },
      });

      // Фаза 0 → 1 (0.0 – 0.85): логотип на белом фоне расплывается (увеличение + blur + растворение),
      // открывая экран с крылом, облаками и оцентрованным главным заголовком.
      tl.to(
        q("[data-logo-mark]"),
        { scale: desktop ? 1.42 : 1.28, filter: "blur(24px)", opacity: 0, duration: 0.72, ease: "power2.in" },
        0.04,
      )
        .to(q("[data-logo-meta]"), { opacity: 0, y: -18, duration: 0.42, ease: "power2.in" }, 0.02)
        .to(q("[data-logo-veil]"), { autoAlpha: 0, duration: 0.75, ease: "power2.inOut" }, 0.12)
        .fromTo(
          q("[data-wing] [data-photo-in]"),
          { scale: desktop ? 1.12 : 1.08 },
          { scale: 1.0, duration: 1.1, ease: "power2.out" },
          0.12,
        )
        .fromTo(
          q("[data-hero-intro]"),
          { autoAlpha: 0, y: 26, scale: 0.97 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: "expo.out" },
          0.55,
        );

      // Пауза на чтение оцентрованного заголовка (1.05 – 1.42), затем уход в полёт сквозь облака.
      tl.to(q("[data-hero-intro]"), { autoAlpha: 0, y: -32, duration: 0.4, ease: "power2.in" }, 1.42)
        .to(q("[data-wing] [data-photo-in]"), { scale: desktop ? 1.1 : 1.06, duration: 1.4, ease: "power1.inOut" }, 1.4)
        .to(q("[data-flight-clouds]"), { opacity: 1, duration: 0.35, ease: "sine.inOut" }, 1.5);

      const cloudLayers = q("[data-cloud-layer]");
      CLOUDS.forEach(({ drift, start }, i) => {
        if (!desktop && (i === 1 || i === 3)) return;
        const end = Math.min(start + 1.05, 3.15);
        tl.fromTo(
          cloudLayers[i],
          { scale: 0.45, xPercent: -50, yPercent: -50 },
          { scale: desktop ? 1.9 : 1.5, xPercent: -50 + drift, yPercent: -18, duration: end - start, ease: "power1.in" },
          start,
        )
          .to(cloudLayers[i], { opacity: 0.9, duration: 0.2 }, start)
          .to(cloudLayers[i], { opacity: 0, duration: 0.25 }, end - 0.25);
      });

      // Промежуточная оцентрованная фраза в полёте
      tl.fromTo(q("[data-mid-caption]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, 1.92)
        .to(q("[data-mid-caption]"), { autoAlpha: 0, y: -16, duration: 0.22, ease: "power2.in" }, 2.68);

      // Белый переход сквозь облако → яркий берег моря сверху
      tl.to(q("[data-whiteout]"), { opacity: 1, duration: 0.38 }, 2.78)
        .set(q("[data-sea]"), { autoAlpha: 1 }, 3.14)
        .fromTo(q("[data-sea] [data-photo-in]"), { scale: 1.2 }, { scale: 1, duration: 1.3, ease: "power2.out" }, 3.14)
        .to(q("[data-whiteout]"), { opacity: 0, duration: 0.45 }, 3.25);

      // Оцентрованный заголовок над ярким побережьем
      tl.fromTo(q("[data-sea-caption]"), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "expo.out" }, 3.45)
        .to(q("[data-sea-caption]"), { autoAlpha: 0, y: -24, duration: 0.25, ease: "power2.in" }, 4.2);

      // «Шторка» моря улетает вверх, открывая чистый белый экран
      tl.to(q("[data-curtain]"), { yPercent: -100, duration: 0.75, ease: "power3.inOut" }, 4.35)
        .fromTo(q("[data-after-curtain]"), { opacity: 0.4, y: 24 }, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" }, 4.45)
        .to({}, { duration: 0.2 });

      tl.to(q("[data-progress]"), { scaleX: 1, duration: tl.duration() }, 0);
    };

    mm.add("(min-width: 900px)", () => build(true));
    mm.add("(max-width: 899px)", () => build(false));
    return () => mm.revert();
  }, [reduced]);

  if (reduced) return <StaticHero />;

  return (
    <section
      ref={root}
      aria-labelledby="hero-title"
      className="relative h-[360svh] bg-white md:h-[430svh]"
    >
      <div className="sticky top-0 h-svh overflow-hidden bg-white">
        {/* Чистый белый слой под «шторкой» с лёгким живым картографическим узором и воздушными ореолами */}
        <div
          data-after-curtain
          className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden bg-white px-[var(--gutter)] text-center"
        >
          {/* Мягкие дрейфующие воздушные ореолы */}
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="animate-ambient-drift absolute -left-[12%] top-[8%] h-[58vw] w-[58vw] max-h-[680px] max-w-[680px] rounded-full bg-[radial-gradient(circle,rgba(169,205,235,0.34)_0%,rgba(169,205,235,0.08)_46%,transparent_72%)]" />
            <div className="animate-ambient-drift-slow absolute -right-[10%] bottom-[4%] h-[52vw] w-[52vw] max-h-[620px] max-w-[620px] rounded-full bg-[radial-gradient(circle,rgba(29,111,150,0.14)_0%,rgba(169,205,235,0.1)_48%,transparent_74%)]" />

            {/* Тонкий авиационно-картографический узор с живыми дугами маршрутов */}
            <svg
              viewBox="0 0 1440 900"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full"
              fill="none"
            >
              {/* Тонкая координатная сетка */}
              <g stroke="rgba(15, 30, 54, 0.045)" strokeWidth="1">
                <line x1="0" y1="225" x2="1440" y2="225" />
                <line x1="0" y1="450" x2="1440" y2="450" />
                <line x1="0" y1="675" x2="1440" y2="675" />
                <line x1="288" y1="0" x2="288" y2="900" />
                <line x1="720" y1="0" x2="720" y2="900" />
                <line x1="1152" y1="0" x2="1152" y2="900" />
              </g>

              {/* Медленно вращающиеся концентрические кольца навигации */}
              <g className="animate-orbit-slow origin-[720px_450px]" stroke="rgba(29, 111, 150, 0.13)" strokeWidth="1">
                <circle cx="720" cy="450" r="290" strokeDasharray="3 11" />
                <circle cx="720" cy="450" r="460" strokeDasharray="1 14" />
              </g>
              <g className="animate-orbit-reverse origin-[720px_450px]" stroke="rgba(15, 30, 54, 0.07)" strokeWidth="1">
                <circle cx="720" cy="450" r="375" strokeDasharray="8 18" />
                <circle cx="720" cy="450" r="560" strokeDasharray="2 10" />
              </g>

              {/* Плавные дуги авиамаршрутов с бегущим пунктиром */}
              <path
                d="M -60 660 Q 340 240 720 450 T 1500 220"
                stroke="rgba(29, 111, 150, 0.24)"
                strokeWidth="1.25"
                strokeDasharray="6 10"
                className="animate-route-flow"
              />
              <path
                d="M -40 260 Q 420 620 820 380 T 1490 610"
                stroke="rgba(29, 111, 150, 0.18)"
                strokeWidth="1.2"
                strokeDasharray="4 12"
                className="animate-route-flow"
                style={{ animationDuration: "24s" }}
              />
              <path
                d="M 160 880 Q 640 520 1280 120"
                stroke="rgba(15, 30, 54, 0.1)"
                strokeWidth="1"
                strokeDasharray="3 14"
                className="animate-route-flow"
                style={{ animationDuration: "28s", animationDirection: "reverse" }}
              />

              {/* Деликатные точки-координаты ключевых направлений */}
              {[
                { x: 250, y: 455, code: "IST · 41°N" },
                { x: 350, y: 270, code: "AYT · 36°N" },
                { x: 1120, y: 265, code: "DXB · 25°N" },
                { x: 1210, y: 545, code: "MLE · 4°N" },
                { x: 1030, y: 690, code: "HKT · 7°N" },
              ].map((pt) => (
                <g key={pt.code}>
                  <circle cx={pt.x} cy={pt.y} r="10" fill="rgba(29, 111, 150, 0.08)" />
                  <circle cx={pt.x} cy={pt.y} r="3" fill="rgba(29, 111, 150, 0.55)" />
                  <text
                    x={pt.x + 14}
                    y={pt.y + 4}
                    fill="rgba(15, 30, 54, 0.34)"
                    fontSize="11"
                    fontFamily="var(--font-text), sans-serif"
                    letterSpacing="0.12em"
                  >
                    {pt.code}
                  </text>
                </g>
              ))}
            </svg>

            {/* Мягкая белая вуаль в центре, чтобы текст всегда читался безупречно */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_52%_44%_at_50%_50%,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.58)_62%,transparent_100%)]" />
          </div>

          <div className="relative z-10 flex flex-col items-center">
            <p className="label text-[var(--aegean)]">Зачем нужен личный турагент</p>
            <p className="display mt-4 max-w-[18ch] text-[clamp(2rem,4.6vw,4.2rem)] text-[var(--ink)]">
              На фото 300 отелей 5* выглядят одинаково
            </p>
            <p className="mt-4 max-w-[34rem] text-[16px] leading-[1.6] text-[var(--ink-soft)] md:text-[18px]">
              Мы отбираем 3–5 вариантов под ваши даты и бюджет, честно показываем плюсы, минусы и полную стоимость с перелётом и трансфером.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openLeadDialog()}
                className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-7 text-[15px] font-medium text-white transition-colors hover:bg-[var(--aegean)]"
              >
                Подобрать поездку
                <span aria-hidden>→</span>
              </button>
              <a
                href="#napravleniya"
                className="inline-flex h-12 items-center rounded-full border border-[var(--ink)]/18 bg-white/80 px-6 text-[15px] font-medium text-[var(--ink)] backdrop-blur-sm hover:border-[var(--ink)]"
              >
                Смотреть направления ↓
              </a>
            </div>
          </div>
        </div>

        {/* Основная визуальная «шторка»: логотип на белом → расплывание → самолёт → облака → море */}
        <div data-curtain className="absolute inset-0 overflow-hidden bg-[var(--ink)]">
          {/* Слой 1: Крыло самолёта над облаками */}
          <Photo
            id="story-wing"
            alt="Крыло самолёта над облаками на рассвете"
            sizes="100vw"
            pos="48% 54%"
            posMobile="34% 58%"
            reveal="none"
            className="absolute! inset-0"
            data={{ "data-wing": "" }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(15,30,54,0.52)_0%,rgba(15,30,54,0.38)_55%,rgba(15,30,54,0.58)_100%)]"
          />

          {/* Летящие облака */}
          <div aria-hidden data-flight-clouds className="pointer-events-none absolute inset-0 overflow-hidden opacity-0">
            {CLOUDS.map(({ x, y, size, quad, start }, i) => (
              <span
                key={start}
                data-cloud-layer
                className={`absolute aspect-square opacity-0 [mask-image:radial-gradient(ellipse,#000_34%,transparent_70%)] ${i === 1 || i === 3 ? "hidden min-[900px]:block" : "block"}`}
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  width: `max(${size}vw, ${size * 0.78}svh)`,
                  backgroundImage: `url(${asset("/media/w/tex-cloud-atlas-rgba-1024.webp")})`,
                  backgroundPosition: quad,
                  backgroundSize: "200% 200%",
                  backgroundRepeat: "no-repeat",
                }}
              />
            ))}
          </div>

          {/* Слой 2: Яркий берег моря сверху */}
          <div data-sea className="invisible absolute inset-0">
            <Photo
              id="story-coast"
              mobileId="story-coast-m"
              alt="Яркое морское побережье с высоты"
              sizes="100vw"
              pos="50% 50%"
              posMobile="55% 60%"
              reveal="none"
              className="absolute! inset-0"
            />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(15,30,54,0.28)_0%,rgba(15,30,54,0.45)_55%,rgba(15,30,54,0.58)_100%)]" />
          </div>

          {/* Белая вспышка облака при смене кадра */}
          <div aria-hidden data-whiteout className="pointer-events-none absolute inset-0 bg-white opacity-0" />

          {/* Оцентрованный главный оффер поверх крыла и облаков */}
          <div
            data-hero-intro
            className="invisible absolute inset-0 flex items-center justify-center px-[var(--gutter)] pt-[var(--header-h)] text-center"
          >
            <div className="mx-auto flex w-full max-w-[820px] flex-col items-center">
              <p className="label text-white/85">Онлайн-турагентство · ~15 лет в туризме</p>
              <h1
                id="hero-title"
                className="display mt-4 max-w-[16ch] text-[clamp(2.35rem,5.4vw,4.9rem)] text-white drop-shadow-[0_6px_28px_rgba(15,30,54,0.35)]"
              >
                Подбор отпуска без дорогой ошибки
              </h1>
              <p className="mt-5 max-w-[35rem] text-[16px] leading-[1.55] text-white/92 md:text-[19px]">
                Сравниваем 3–5 отелей по реальным деталям: пляж, реновация номеров, еда и полная цена с перелётом. Турция, ОАЭ, Египет, Мальдивы, Азия и составные маршруты.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3 md:mt-8">
                <button
                  type="button"
                  onClick={() => openLeadDialog()}
                  className="inline-flex h-13 cursor-pointer items-center gap-2.5 rounded-full bg-white px-7 text-[15px] font-medium text-[var(--ink)] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)] transition-colors hover:bg-[var(--sky)]"
                >
                  Подобрать поездку
                  <span aria-hidden>→</span>
                </button>
                <a
                  href={TELEGRAM_URL}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex h-13 items-center rounded-full border border-white/35 bg-white/12 px-5 text-[14px] font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/22"
                >
                  Telegram
                </a>
                <a
                  href={MAX_URL}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex h-13 items-center rounded-full border border-white/35 bg-white/12 px-5 text-[14px] font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/22"
                >
                  MAX
                </a>
              </div>
            </div>
          </div>

          {/* Промежуточная оцентрованная фраза во время пролёта через облака */}
          <div data-mid-caption className="invisible pointer-events-none absolute inset-x-[var(--gutter)] top-1/2 -translate-y-1/2 text-center">
            <p className="display mx-auto max-w-[16ch] text-[clamp(2rem,4.6vw,4.2rem)] text-white drop-shadow-[0_6px_28px_rgba(15,30,54,0.45)]">
              Вход в море, корпус, трансфер и стыковки проверены до оплаты
            </p>
          </div>

          {/* Оцентрованная фраза над ярким побережьем */}
          <div data-sea-caption className="invisible pointer-events-none absolute inset-x-[var(--gutter)] top-1/2 -translate-y-1/2 text-center">
            <p className="label text-white/85">Честный разбор до бронирования</p>
            <p className="display mx-auto mt-3 max-w-[16ch] text-[clamp(2.2rem,5vw,4.6rem)] text-white drop-shadow-[0_6px_28px_rgba(15,30,54,0.45)]">
              Вы знаете, за что платите
            </p>
          </div>

          {/* Стартовый экран 0: чистый белый фон с тонким кольцом-компасом и логотипом по центру */}
          <div
            data-logo-veil
            className="absolute inset-0 z-10 flex flex-col items-center justify-center overflow-hidden bg-white px-[var(--gutter)] text-center"
          >
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="animate-ambient-drift absolute left-1/2 top-1/2 h-[64vw] w-[64vw] max-h-[700px] max-w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(169,205,235,0.22)_0%,rgba(169,205,235,0.05)_50%,transparent_72%)]" />
              <svg viewBox="0 0 800 800" className="absolute left-1/2 top-1/2 h-[min(86vw,680px)] w-[min(86vw,680px)] -translate-x-1/2 -translate-y-1/2" fill="none">
                <circle cx="400" cy="400" r="290" stroke="rgba(29, 111, 150, 0.12)" strokeWidth="1" strokeDasharray="3 12" className="animate-orbit-slow origin-[400px_400px]" />
                <circle cx="400" cy="400" r="360" stroke="rgba(15, 30, 54, 0.06)" strokeWidth="1" strokeDasharray="1 14" className="animate-orbit-reverse origin-[400px_400px]" />
              </svg>
            </div>
            <div data-logo-mark className="rise relative z-10 flex flex-col items-center will-change-[transform,filter,opacity]">
              <Image
                src={asset("/media/fashion-tours-logo.webp")}
                alt="Fashion Tours"
                width={420}
                height={286}
                unoptimized
                priority
                className="h-auto w-[min(64vw,300px)] md:w-[min(36vw,380px)]"
                style={{ filter: "url(#fashion-tours-paper-cutout)" }}
              />
            </div>

            <div data-logo-meta className="rise mt-6 flex flex-col items-center" style={{ "--d": "160ms" } as React.CSSProperties}>
              <p className="text-[14px] font-medium tracking-[0.14em] text-[var(--ink-soft)] uppercase md:text-[15px]">
                Подбор отелей и маршрутов · 15 лет опыта
              </p>
              <button
                type="button"
                onClick={() => openLeadDialog()}
                className="mt-7 inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-full bg-[var(--ink)] px-7 text-[15px] font-medium text-white transition-colors hover:bg-[var(--aegean)]"
              >
                Подобрать поездку
                <span aria-hidden>→</span>
              </button>
              <span className="mt-10 inline-flex items-center gap-2 text-[13px] text-[var(--ink-soft)]/80">
                Листайте вниз
                <span aria-hidden className="inline-block animate-bounce">↓</span>
              </span>
            </div>
          </div>

          {/* Нижняя полоса прогресса и ссылка пропуска */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/20">
            <div data-progress className="h-full origin-left scale-x-0 bg-white" />
          </div>
          <a
            href="#napravleniya"
            className="absolute bottom-6 right-[var(--gutter)] z-20 inline-flex h-10 items-center gap-2 rounded-full border border-white/30 bg-[var(--ink)]/35 px-4 text-[13px] font-medium text-white backdrop-blur-md transition-colors hover:bg-[var(--ink)]/55"
          >
            К направлениям
            <span aria-hidden>↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}
