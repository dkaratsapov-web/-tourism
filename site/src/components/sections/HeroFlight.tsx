"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { Photo } from "@/components/ui/Media";
import { asset, MAX_URL, openLeadDialog, TELEGRAM_URL } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger);

const PORTAL_WISPS = [
  { x: 36, y: 44, size: 56, quad: "0% 0%", fromX: -42, toX: -118, fromY: -48, toY: -74, start: 0.72, end: 1.42, peak: 0.62 },
  { x: 64, y: 58, size: 54, quad: "100% 100%", fromX: -58, toX: 20, fromY: -50, toY: -20, start: 0.78, end: 1.48, peak: 0.56 },
];

const CLOUDS = [
  { x: 14, y: 54, size: 70, quad: "0% 0%", drift: -68, start: 1.95 },
  { x: 84, y: 62, size: 64, quad: "100% 0%", drift: 62, start: 2.05 },
  { x: 48, y: 74, size: 56, quad: "0% 100%", drift: -20, start: 2.18 },
  { x: 70, y: 46, size: 58, quad: "100% 100%", drift: 48, start: 2.35 },
  { x: 32, y: 58, size: 76, quad: "100% 0%", drift: -46, start: 2.55 },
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
        <p className="label text-white/85">Премиальное турагентство · ~15 лет в туризме</p>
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
 * 0. Чистый белый экран с крупным логотипом Fashion Tours, кольцами-компасами и индикатором скролла.
 * 1. Логотип мягко растворяется в расфокусе (без наложения на синее небо) → проявляется реалистичный
 *    вертикальный иллюминатор самолёта → его шторка поднимается вверх → камера физически влетает сквозь
 *    окно прямо в открытое небо с крылом и облаками.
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
          scrub: desktop ? 0.55 : 0.35,
          invalidateOnRefresh: true,
        },
      });

      // Шаг 1 (0.00 – 0.34): логотип, подпись и кольца компаса чисто уходят в мягкий расфокус на сплошном белом фоне
      // (пока data-logo-veil непрозрачен, иллюминатор сзади на 100% скрыт).
      tl.to(q("[data-logo-meta]"), { opacity: 0, y: -18, duration: 0.2, ease: "power2.in" }, 0.01)
        .fromTo(
          q("[data-logo-mark]"),
          { scale: 1, filter: "blur(0px)", opacity: 1 },
          { scale: 1.28, filter: "blur(22px)", opacity: 0, duration: 0.26, ease: "power2.inOut" },
          0.02,
        )
        .fromTo(
          q("[data-compass-rings]"),
          { scale: 1, rotate: 0, opacity: 1 },
          { scale: 1.55, rotate: 18, opacity: 0, duration: 0.28, ease: "power2.inOut" },
          0.02,
        )
        .to(q("[data-logo-veil]"), { autoAlpha: 0, duration: 0.16, ease: "power2.inOut" }, 0.22)
        .set(q("[data-logo-foreground]"), { autoAlpha: 0 }, 0.32);

      // Шаг 2 (0.22 – 0.74): после растворения логотипа проявляется объёмная рама вертикального иллюминатора,
      // и его матовая шторка плавно поднимается вверх, открывая за стеклом крыло и утреннее небо.
      tl.fromTo(
        q("[data-window-bezel], [data-window-glass]"),
        { opacity: 0 },
        { opacity: 1, duration: 0.18, ease: "power2.out" },
        0.22,
      )
        .fromTo(
          q("[data-window-shade]"),
          { yPercent: 0 },
          { yPercent: -104, duration: 0.44, ease: "power2.inOut" },
          0.32,
        )
        .fromTo(
          q("[data-wing] [data-photo-in]"),
          { scale: 1.26 },
          { scale: 1.0, duration: 1.12, ease: "power2.out" },
          0.28,
        );

      // Шаг 3 (0.62 – 1.36): камера физически разгоняется и ВЛЕТАЕТ сквозь вертикальный иллюминатор в небо!
      // Рама окна увеличивается и уходит за края монитора, стеклянный блик растворяется, мимо летят облачные шлейфы.
      tl.fromTo(
        q("[data-cabin-wall]"),
        { scale: 1 },
        { scale: desktop ? 12 : 10, duration: 0.74, ease: "power3.in" },
        0.62,
      )
        .to(q("[data-window-glass]"), { opacity: 0, duration: 0.32, ease: "power1.out" }, 0.74)
        .to(q("[data-cabin-wall]"), { autoAlpha: 0, duration: 0.1 }, 1.28);

      const wisps = q("[data-portal-wisp]");
      PORTAL_WISPS.forEach((w, i) => {
        const wisp = wisps[i];
        if (!wisp) return;
        const span = w.end - w.start;
        tl.fromTo(
          wisp,
          { scale: 0.42, xPercent: w.fromX, yPercent: w.fromY, opacity: 0 },
          { scale: desktop ? 1.9 : 1.55, xPercent: w.toX, yPercent: w.toY, duration: span, ease: "power1.out" },
          w.start,
        )
          .to(wisp, { opacity: w.peak, duration: span * 0.36, ease: "sine.out" }, w.start)
          .to(wisp, { opacity: 0, duration: span * 0.48, ease: "sine.in" }, w.start + span * 0.52);
      });

      // Проявление оцентрованного главного оффера в открытом небе
      tl.fromTo(
        q("[data-hero-intro]"),
        { autoAlpha: 0, y: 30, filter: "blur(8px)" },
        { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.46, ease: "expo.out" },
        1.12,
      );

      // Пауза на чтение оцентрованного заголовка (1.58 – 1.90), затем уход в полёт сквозь облака.
      tl.to(q("[data-hero-intro]"), { autoAlpha: 0, y: -32, duration: 0.4, ease: "power2.in" }, 1.9)
        .to(q("[data-wing] [data-photo-in]"), { scale: desktop ? 1.1 : 1.06, duration: 1.4, ease: "power1.inOut" }, 1.88)
        .to(q("[data-flight-clouds]"), { opacity: 1, duration: 0.35, ease: "sine.inOut" }, 1.92);

      const cloudLayers = q("[data-cloud-layer]");
      CLOUDS.forEach(({ drift, start }, i) => {
        if (!desktop && (i === 1 || i === 3)) return;
        const end = Math.min(start + 1.05, 3.55);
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
      tl.fromTo(q("[data-mid-caption]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, 2.32)
        .to(q("[data-mid-caption]"), { autoAlpha: 0, y: -16, duration: 0.22, ease: "power2.in" }, 3.08);

      // Белый переход сквозь облако → яркий берег моря сверху
      tl.to(q("[data-whiteout]"), { opacity: 1, duration: 0.38 }, 3.18)
        .set(q("[data-sea]"), { autoAlpha: 1 }, 3.54)
        .fromTo(q("[data-sea] [data-photo-in]"), { scale: 1.2 }, { scale: 1, duration: 1.3, ease: "power2.out" }, 3.54)
        .to(q("[data-whiteout]"), { opacity: 0, duration: 0.45 }, 3.65);

      // Оцентрованный заголовок над ярким побережьем
      tl.fromTo(q("[data-sea-caption]"), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "expo.out" }, 3.85)
        .to(q("[data-sea-caption]"), { autoAlpha: 0, y: -24, duration: 0.25, ease: "power2.in" }, 4.6);

      // «Шторка» моря улетает вверх, открывая чистый белый экран
      tl.to(q("[data-curtain]"), { yPercent: -100, duration: 0.75, ease: "power3.inOut" }, 4.75)
        .fromTo(q("[data-after-curtain]"), { opacity: 0.4, y: 24 }, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" }, 4.85)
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
      className="relative h-[390svh] bg-white md:h-[465svh]"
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
              <g stroke="rgba(15, 30, 54, 0.045)" strokeWidth="1">
                <line x1="0" y1="225" x2="1440" y2="225" />
                <line x1="0" y1="450" x2="1440" y2="450" />
                <line x1="0" y1="675" x2="1440" y2="675" />
                <line x1="288" y1="0" x2="288" y2="900" />
                <line x1="720" y1="0" x2="720" y2="900" />
                <line x1="1152" y1="0" x2="1152" y2="900" />
              </g>

              <g className="animate-orbit-slow origin-[720px_450px]" stroke="rgba(29, 111, 150, 0.13)" strokeWidth="1">
                <circle cx="720" cy="450" r="290" strokeDasharray="3 11" />
                <circle cx="720" cy="450" r="460" strokeDasharray="1 14" />
              </g>
              <g className="animate-orbit-reverse origin-[720px_450px]" stroke="rgba(15, 30, 54, 0.07)" strokeWidth="1">
                <circle cx="720" cy="450" r="375" strokeDasharray="8 18" />
                <circle cx="720" cy="450" r="560" strokeDasharray="2 10" />
              </g>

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

        {/* Основная сцена: небо и море сзади, поверх — физическая белая стена салона с вертикальным иллюминатором */}
        <div data-curtain className="absolute inset-0 overflow-hidden bg-[var(--ink)]">
          {/* Слой неба с крылом самолёта (всегда полноэкранный позади иллюминатора) */}
          <div className="absolute inset-0 z-0 overflow-hidden bg-[var(--ink)]">
            <Photo
              id="story-wing"
              alt="Крыло самолёта над облаками на рассвете"
              sizes="100vw"
              pos="48% 54%"
              posMobile="34% 58%"
              eager
              reveal="none"
              className="absolute! inset-0"
              data={{ "data-wing": "" }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(15,30,54,0.44)_0%,rgba(15,30,54,0.34)_55%,rgba(15,30,54,0.56)_100%)]"
            />
            {/* Два облачных шлейфа, пролетающих навстречу при пролёте камеры сквозь окно */}
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
              {PORTAL_WISPS.map((w, i) => (
                <span
                  key={i}
                  data-portal-wisp
                  className="absolute aspect-square opacity-0 will-change-[transform,opacity] [mask-image:radial-gradient(ellipse,#000_32%,transparent_70%)]"
                  style={{
                    left: `${w.x}%`,
                    top: `${w.y}%`,
                    width: `max(${w.size}vw, ${w.size * 0.78}svh)`,
                    backgroundImage: `url(${asset("/media/w/tex-cloud-atlas-rgba-1024.webp")})`,
                    backgroundPosition: w.quad,
                    backgroundSize: "200% 200%",
                    backgroundRepeat: "no-repeat",
                  }}
                />
              ))}
            </div>
          </div>

          {/* Летящие облака второго акта */}
          <div aria-hidden data-flight-clouds className="pointer-events-none absolute inset-0 z-[12] overflow-hidden opacity-0">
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

          {/* Слой яркого берега моря сверху */}
          <div data-sea className="invisible absolute inset-0 z-[14]">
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

          {/* Белая вспышка облака при смене кадра на море */}
          <div aria-hidden data-whiteout className="pointer-events-none absolute inset-0 z-[18] bg-white opacity-0" />

          {/* Физическая белая стена салона с реалистичным ВЕРТИКАЛЬНЫМ иллюминатором (пропорция ~1 : 1.46) */}
          <div
            data-cabin-wall
            aria-hidden
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center will-change-[transform,opacity]"
          >
            {/* Вертикальное окно Boeing 787 / Airbus A350: строгие пиксельные пропорции 216×316 на моб и 268×392 на ПК */}
            <div className="relative h-[316px] w-[216px] rounded-[88px] md:h-[392px] md:w-[268px] md:rounded-[110px]">
              {/* Сплошная белая стена вокруг выреза окна */}
              <div
                className="absolute inset-0 rounded-[inherit]"
                style={{ boxShadow: "0 0 0 240vmax #ffffff" }}
              />

              {/* Внутренний проём окна: шторка иллюминатора и блик двойного авиационного стекла */}
              <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
                {/* Оптический блик и внутренний резиновый кант двойного стекла */}
                <div
                  data-window-glass
                  className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(132deg,rgba(255,255,255,0.34)_0%,rgba(255,255,255,0.06)_34%,transparent_58%)] opacity-0 shadow-[inset_0_0_0_2px_rgba(15,30,54,0.22),inset_0_12px_26px_rgba(15,30,54,0.28)]"
                >
                  {/* Крошечное компенсационное отверстие внизу двойного стекла иллюминатора */}
                  <span className="absolute bottom-3.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-white/55 shadow-[0_0_2px_rgba(15,30,54,0.4)]" />
                </div>

                {/* Поднимающаяся матовая шторка иллюминатора (на старте закрыта → 100% белый экран) */}
                <div
                  data-window-shade
                  className="absolute inset-0 flex flex-col justify-end bg-[linear-gradient(180deg,#ffffff_0%,#f7f9fc_86%,#eaeff6_100%)] shadow-[0_10px_24px_rgba(15,30,54,0.22)] will-change-transform"
                >
                  <div className="mb-4 flex flex-col items-center gap-1.5">
                    <span className="h-px w-16 bg-[var(--ink)]/8" />
                    <span className="h-1.5 w-11 rounded-full bg-[var(--ink)]/12 shadow-[inset_0_1px_1.5px_rgba(15,30,54,0.24)]" />
                  </div>
                </div>
              </div>

              {/* Объёмная многослойная рама (откос) вертикального иллюминатора (проявляется из белого при уходе логотипа) */}
              <div
                data-window-bezel
                className="pointer-events-none absolute -inset-[18px] rounded-[104px] opacity-0 will-change-[transform,opacity] md:-inset-[22px] md:rounded-[130px]"
                style={{
                  boxShadow:
                    "inset 0 2px 3px rgba(255,255,255,0.95), inset 0 -10px 20px rgba(15,30,54,0.08), inset 0 10px 18px rgba(15,30,54,0.12), 0 18px 44px -14px rgba(15,30,54,0.16), 0 0 0 1px rgba(15,30,54,0.07)",
                  border: "18px solid #f4f7fb",
                }}
              />
            </div>
          </div>

          {/* Стартовый сплошной белый экран с кольцами-компасом и мягким ореолом (на 100% перекрывает иллюминатор до скролла) */}
          <div data-logo-veil aria-hidden className="pointer-events-none absolute inset-0 z-[22] overflow-hidden bg-white">
            <div className="animate-ambient-drift absolute left-1/2 top-1/2 h-[64vw] w-[64vw] max-h-[700px] max-w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(169,205,235,0.22)_0%,rgba(169,205,235,0.05)_50%,transparent_72%)]" />
            <div data-compass-rings className="pointer-events-none absolute inset-0 will-change-[transform,opacity]">
              <svg viewBox="0 0 800 800" className="absolute left-1/2 top-1/2 h-[min(86vw,680px)] w-[min(86vw,680px)] -translate-x-1/2 -translate-y-1/2" fill="none">
                <circle cx="400" cy="400" r="290" stroke="rgba(29, 111, 150, 0.14)" strokeWidth="1" strokeDasharray="3 12" className="animate-orbit-slow origin-[400px_400px]" />
                <circle cx="400" cy="400" r="360" stroke="rgba(15, 30, 54, 0.08)" strokeWidth="1" strokeDasharray="1 14" className="animate-orbit-reverse origin-[400px_400px]" />
              </svg>
            </div>
          </div>

          {/* Передний слой стартового экрана 0: крупный логотип, подпись и вертикальный индикатор скролла */}
          <div
            data-logo-foreground
            className="pointer-events-none absolute inset-0 z-[25] flex flex-col items-center justify-center px-[var(--gutter)] text-center"
          >
            <div data-logo-mark className="relative z-10 flex flex-col items-center will-change-[transform,filter,opacity]">
              <div className="rise">
                <Image
                  src={asset("/media/fashion-tours-logo.webp")}
                  alt="Fashion Tours"
                  width={420}
                  height={286}
                  unoptimized
                  priority
                  className="h-auto w-[min(80vw,440px)] md:w-[min(46vw,560px)]"
                  style={{ filter: "url(#fashion-tours-paper-cutout)" }}
                />
              </div>
            </div>

            <div data-logo-meta className="mt-5 flex flex-col items-center will-change-[transform,opacity] md:mt-6">
              <div className="rise flex flex-col items-center" style={{ "--d": "160ms" } as React.CSSProperties}>
                <p className="text-[14px] font-medium tracking-[0.14em] text-[var(--ink-soft)] uppercase md:text-[15px]">
                  Премиальное турагентство · 15 лет опыта
                </p>
                <div className="mt-8 flex flex-col items-center gap-3 md:mt-10" aria-hidden="true">
                  <span className="text-[11px] font-medium tracking-[0.2em] text-[var(--ink-soft)]/75 uppercase">
                    Листайте вниз
                  </span>
                  <span className="relative h-10 w-px overflow-hidden bg-[var(--ink)]/14">
                    <span className="animate-scroll-line absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-[var(--aegean)] to-[var(--ink)]" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Оцентрованный главный оффер поверх крыла и облаков */}
          <div
            data-hero-intro
            className="invisible absolute inset-0 z-30 flex items-center justify-center px-[var(--gutter)] pt-[var(--header-h)] text-center will-change-[transform,filter,opacity]"
          >
            <div className="mx-auto flex w-full max-w-[820px] flex-col items-center">
              <p className="label text-white/85">Премиальное турагентство · ~15 лет в туризме</p>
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
          <div data-mid-caption className="invisible pointer-events-none absolute inset-x-[var(--gutter)] top-1/2 z-30 -translate-y-1/2 text-center">
            <p className="display mx-auto max-w-[16ch] text-[clamp(2rem,4.6vw,4.2rem)] text-white drop-shadow-[0_6px_28px_rgba(15,30,54,0.45)]">
              Вход в море, корпус, трансфер и стыковки проверены до оплаты
            </p>
          </div>

          {/* Оцентрованная фраза над ярким побережьем */}
          <div data-sea-caption className="invisible pointer-events-none absolute inset-x-[var(--gutter)] top-1/2 z-30 -translate-y-1/2 text-center">
            <p className="label text-white/85">Честный разбор до бронирования</p>
            <p className="display mx-auto mt-3 max-w-[16ch] text-[clamp(2.2rem,5vw,4.6rem)] text-white drop-shadow-[0_6px_28px_rgba(15,30,54,0.45)]">
              Вы знаете, за что платите
            </p>
          </div>

          {/* Нижняя полоса прогресса */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[35] h-[3px] bg-white/20">
            <div data-progress className="h-full origin-left scale-x-0 bg-white" />
          </div>
        </div>
      </div>
    </section>
  );
}
