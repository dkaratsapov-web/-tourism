"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { Photo } from "@/components/ui/Media";
import { InteractiveWorldMap } from "@/components/ui/InteractiveWorldMap";
import { asset, MAX_URL, openLeadDialog, TELEGRAM_URL } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger);

const PORTAL_WISPS = [
  { x: 34, y: 44, sprite: 0, fromX: -35, toX: -110, fromY: -46, toY: -72, start: 0.72, end: 1.4, peak: 0.58 },
  { x: 66, y: 58, sprite: 3, fromX: -60, toX: 18, fromY: -50, toY: -22, start: 0.78, end: 1.46, peak: 0.52 },
];

const CLOUDS = [
  { x: 16, y: 54, size: 46, sprite: 0, drift: -62, start: 1.95 },
  { x: 82, y: 62, size: 44, sprite: 1, drift: 58, start: 2.06 },
  { x: 48, y: 72, size: 40, sprite: 2, drift: -18, start: 2.2 },
  { x: 70, y: 46, size: 42, sprite: 3, drift: 44, start: 2.36 },
  { x: 32, y: 58, size: 50, sprite: 1, drift: -42, start: 2.54 },
];

function roundedRectPath(hw: number, hh: number, r: number) {
  const cr = Math.min(r, hw, hh);
  return `M ${(-hw + cr).toFixed(1)} ${(-hh).toFixed(1)} H ${(hw - cr).toFixed(1)} A ${cr.toFixed(1)} ${cr.toFixed(1)} 0 0 1 ${hw.toFixed(1)} ${(-hh + cr).toFixed(1)} V ${(hh - cr).toFixed(1)} A ${cr.toFixed(1)} ${cr.toFixed(1)} 0 0 1 ${(hw - cr).toFixed(1)} ${hh.toFixed(1)} H ${(-hw + cr).toFixed(1)} A ${cr.toFixed(1)} ${cr.toFixed(1)} 0 0 1 ${(-hw).toFixed(1)} ${(hh - cr).toFixed(1)} V ${(-hh + cr).toFixed(1)} A ${cr.toFixed(1)} ${cr.toFixed(1)} 0 0 1 ${(-hw + cr).toFixed(1)} ${(-hh).toFixed(1)} Z`;
}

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
 * Первый экран (облегчённый GPU-пайплайн без CSS mask-image и без гигантских box-shadow слоёв):
 * 0. Чистый белый экран с крупным логотипом Fashion Tours, кольцами-компасами и индикатором скролла.
 * 1. Логотип мягко растворяется на сплошном белом фоне → проявляется векторный вертикальный иллюминатор →
 *    шторка иллюминатора поднимается вверх → векторное окно физически расширяется за края экрана (0 лишнего VRAM).
 * 2. Пролёт сквозь лёгкие альфа-спрайты облаков → яркий берег моря → «шторка» вверх в чистый белый сайт.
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
      const wallPath = el.querySelector<SVGPathElement>("[data-wall-path]") ?? undefined;
      const outerRim = el.querySelector<SVGRectElement>("[data-rim-outer]") ?? undefined;
      const midRim = el.querySelector<SVGRectElement>("[data-rim-mid]") ?? undefined;
      const innerRim = el.querySelector<SVGRectElement>("[data-rim-inner]") ?? undefined;

      // Базовые полуразмеры вертикального иллюминатора (пропорция ~1 : 1.46)
      const baseHw = desktop ? 134 : 108;
      const baseHh = desktop ? 196 : 158;
      const baseR = desktop ? 110 : 88;
      const zoom = { z: 1 };

      const applyWindowGeometry = () => {
        const z = zoom.z;
        const hw = baseHw * z;
        const hh = baseHh * z;
        const r = baseR * z;
        if (wallPath) {
          wallPath.setAttribute(
            "d",
            `M -4500 -4500 H 4500 V 4500 H -4500 Z ${roundedRectPath(hw, hh, r)}`,
          );
        }
        const setRect = (node: SVGRectElement | undefined, pad: number, sw: number) => {
          if (!node) return;
          const rw = (hw + pad * z) * 2;
          const rh = (hh + pad * z) * 2;
          const rr = Math.min(r + pad * z, rw / 2, rh / 2);
          node.setAttribute("x", (-rw / 2).toFixed(1));
          node.setAttribute("y", (-rh / 2).toFixed(1));
          node.setAttribute("width", rw.toFixed(1));
          node.setAttribute("height", rh.toFixed(1));
          node.setAttribute("rx", rr.toFixed(1));
          node.setAttribute("stroke-width", (sw * Math.min(z, 3.5)).toFixed(1));
        };
        setRect(outerRim, 14, 22);
        setRect(midRim, 3, 6);
        setRect(innerRim, 0, 2);
      };
      applyWindowGeometry();

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: desktop ? 0.5 : 0.32,
          invalidateOnRefresh: true,
        },
      });

      // Шаг 1 (0.00 – 0.34): логотип, подпись и кольца компаса уходят в расфокус на сплошном белом фоне.
      tl.to(q("[data-logo-meta]"), { opacity: 0, y: -18, duration: 0.2, ease: "power2.in" }, 0.01)
        .fromTo(
          q("[data-logo-mark]"),
          { scale: 1, filter: "blur(0px)", opacity: 1 },
          { scale: 1.26, filter: "blur(18px)", opacity: 0, duration: 0.26, ease: "power2.inOut" },
          0.02,
        )
        .fromTo(
          q("[data-compass-rings]"),
          { scale: 1, rotate: 0, opacity: 1 },
          { scale: 1.5, rotate: 18, opacity: 0, duration: 0.28, ease: "power2.inOut" },
          0.02,
        )
        .to(q("[data-logo-veil]"), { autoAlpha: 0, duration: 0.16, ease: "power2.inOut" }, 0.22)
        .set(q("[data-logo-foreground]"), { autoAlpha: 0 }, 0.36);

      // Шаг 2 (0.22 – 0.70): проявляется рама вертикального иллюминатора, шторка поднимается вверх.
      tl.fromTo(
        q("[data-window-rims], [data-window-glass]"),
        { opacity: 0 },
        { opacity: 1, duration: 0.18, ease: "power2.out" },
        0.22,
      )
        .fromTo(
          q("[data-window-shade]"),
          { yPercent: 0 },
          { yPercent: -105, duration: 0.4, ease: "power2.inOut" },
          0.3,
        )
        .set(q("[data-window-aperture]"), { autoAlpha: 0 }, 0.71)
        .fromTo(
          q("[data-wing] [data-photo-in]"),
          { scale: 1.2 },
          { scale: 1.0, duration: 1.08, ease: "power2.out" },
          0.28,
        );

      // Шаг 3 (0.68 – 1.36): векторное окно иллюминатора физически увеличивается за все углы экрана
      // без создания гигантских GPU-слоёв, затем SVG-стена скрывается.
      tl.to(
        zoom,
        { z: desktop ? 11.5 : 9.5, duration: 0.68, ease: "power3.in", onUpdate: applyWindowGeometry },
        0.68,
      )
        .to(q("[data-window-rims]"), { opacity: 0, duration: 0.22 }, 1.14)
        .set(q("[data-cabin-wall]"), { autoAlpha: 0 }, 1.37);

      const wisps = q("[data-portal-wisp]");
      PORTAL_WISPS.forEach((w, i) => {
        const wisp = wisps[i];
        if (!wisp) return;
        const span = w.end - w.start;
        tl.fromTo(
          wisp,
          { scale: 0.5, xPercent: w.fromX, yPercent: w.fromY, opacity: 0 },
          { scale: desktop ? 1.75 : 1.45, xPercent: w.toX, yPercent: w.toY, duration: span, ease: "power1.out" },
          w.start,
        )
          .to(wisp, { opacity: w.peak, duration: span * 0.36, ease: "sine.out" }, w.start)
          .to(wisp, { opacity: 0, duration: span * 0.48, ease: "sine.in" }, w.start + span * 0.52);
      });

      // Проявление оцентрованного главного оффера в открытом небе
      tl.fromTo(
        q("[data-hero-intro]"),
        { autoAlpha: 0, y: 28 },
        { autoAlpha: 1, y: 0, duration: 0.44, ease: "expo.out" },
        1.14,
      );

      // Пауза на чтение оцентрованного заголовка (1.58 – 1.90), затем уход в полёт сквозь облака.
      tl.to(q("[data-hero-intro]"), { autoAlpha: 0, y: -28, duration: 0.38, ease: "power2.in" }, 1.9)
        .to(q("[data-wing] [data-photo-in]"), { scale: desktop ? 1.07 : 1.04, duration: 1.35, ease: "power1.inOut" }, 1.88)
        .to(q("[data-flight-clouds]"), { opacity: 1, duration: 0.3, ease: "sine.inOut" }, 1.92);

      const cloudLayers = q("[data-cloud-layer]");
      CLOUDS.forEach(({ drift, start }, i) => {
        if (!desktop && (i === 1 || i === 3)) return;
        const end = Math.min(start + 1.05, 3.52);
        tl.fromTo(
          cloudLayers[i],
          { scale: 0.52, xPercent: -50, yPercent: -50 },
          { scale: desktop ? 1.65 : 1.38, xPercent: -50 + drift, yPercent: -18, duration: end - start, ease: "power1.in" },
          start,
        )
          .to(cloudLayers[i], { opacity: 0.9, duration: 0.2 }, start)
          .to(cloudLayers[i], { opacity: 0, duration: 0.26 }, end - 0.26);
      });

      // Промежуточная оцентрованная фраза в полёте
      tl.fromTo(q("[data-mid-caption]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, 2.32)
        .to(q("[data-mid-caption]"), { autoAlpha: 0, y: -16, duration: 0.22, ease: "power2.in" }, 3.08);

      // Белый переход сквозь облако → яркий берег моря сверху (скрываем облака под белым)
      tl.to(q("[data-whiteout]"), { opacity: 1, duration: 0.38 }, 3.18)
        .set(q("[data-flight-clouds]"), { autoAlpha: 0 }, 3.54)
        .to(q("[data-sea]"), { opacity: 1, duration: 0.05 }, 3.52)
        .fromTo(q("[data-sea] [data-photo-in]"), { scale: 1.15 }, { scale: 1, duration: 1.25, ease: "power2.out" }, 3.54)
        .to(q("[data-whiteout]"), { opacity: 0, duration: 0.45 }, 3.64);

      // Оцентрованный заголовок над ярким побережьем
      tl.fromTo(q("[data-sea-caption]"), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "expo.out" }, 3.84)
        .to(q("[data-sea-caption]"), { autoAlpha: 0, y: -24, duration: 0.25, ease: "power2.in" }, 4.58);

      // «Шторка» моря улетает вверх, открывая экран с интерактивной картой курортов мира
      tl.set(q("[data-curtain]"), { pointerEvents: "auto" }, 4.7)
        .to(q("[data-curtain]"), { yPercent: -100, duration: 0.75, ease: "power3.inOut" }, 4.74)
        .set(q("[data-curtain]"), { pointerEvents: "none" }, 5.22)
        .fromTo(q("[data-after-curtain]"), { opacity: 0.45, y: 20 }, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" }, 4.84)
        .to({}, { duration: 0.52 });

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
      className="relative h-[420svh] bg-white md:h-[500svh]"
    >
      <div className="sticky top-0 h-svh overflow-hidden bg-white">
        {/* Интерактивная карта мира с реальными курортами под «шторкой» */}
        <div
          data-after-curtain
          className="absolute inset-0 z-0 isolate flex flex-col items-center justify-start overflow-hidden bg-white px-[var(--gutter)] pt-[calc(var(--header-h)+12px)] text-center md:pt-[calc(var(--header-h)+20px)]"
        >
          <InteractiveWorldMap />

          <div className="pointer-events-none relative z-20 flex max-w-[780px] flex-col items-center">
            <p className="label text-[var(--aegean)]">Зачем нужен личный турагент</p>
            <p className="display mt-2.5 max-w-[20ch] text-[clamp(1.75rem,3.5vw,3.25rem)] text-[var(--ink)]">
              На фото 300 отелей 5* выглядят одинаково
            </p>
            <p className="mt-2.5 max-w-[36rem] text-[14.5px] leading-[1.55] text-[var(--ink-soft)] md:text-[16.5px]">
              Мы отбираем 3–5 вариантов под ваши даты и бюджет, честно показываем плюсы, минусы и полную стоимость с перелётом и трансфером.
            </p>
            <div className="pointer-events-auto mt-4 flex flex-wrap items-center justify-center gap-2.5 md:mt-5">
              <button
                type="button"
                onClick={() => openLeadDialog()}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-6 text-[14.5px] font-medium text-white shadow-[0_10px_24px_-10px_rgba(15,30,54,0.35)] transition-colors hover:bg-[var(--aegean)]"
              >
                Подобрать поездку
                <span aria-hidden>→</span>
              </button>
              <a
                href="#napravleniya"
                className="inline-flex h-11 items-center rounded-full border border-[var(--ink)]/16 bg-white/85 px-5 text-[14.5px] font-medium text-[var(--ink)] backdrop-blur-md transition-colors hover:border-[var(--ink)] hover:bg-white"
              >
                Смотреть направления ↓
              </a>
            </div>
            <p className="mt-2.5 hidden text-[11.5px] font-medium tracking-[0.04em] text-[var(--ink-soft)]/80 md:block">
              Наведите или нажмите на любой курорт на карте, чтобы посмотреть перелёт, сезон и детали
            </p>
          </div>
        </div>

        {/* Основная сцена: небо и море сзади, поверх — лёгкая векторная стена салона с вертикальным иллюминатором */}
        <div data-curtain className="absolute inset-0 z-10 isolate overflow-hidden bg-[var(--ink)]">
          {/* Слой неба с крылом самолёта */}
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
            {/* Два лёгких альфа-спрайта облаков при пролёте сквозь окно (без CSS mask-image!) */}
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
              {PORTAL_WISPS.map((w, i) => (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  key={i}
                  data-portal-wisp
                  src={asset(`/media/w/cloud-sprite-${w.sprite}.webp`)}
                  alt=""
                  width={512}
                  height={512}
                  decoding="async"
                  className="pointer-events-none absolute aspect-square w-[min(46vw,540px)] max-w-none select-none opacity-0"
                  style={{ left: `${w.x}%`, top: `${w.y}%` }}
                />
              ))}
            </div>
          </div>

          {/* Летящие облака второго акта — готовые 512px WebP-спрайты с запечённой мягкой альфой (0 mask-image, 0 GPU OOM) */}
          <div aria-hidden data-flight-clouds className="pointer-events-none absolute inset-0 z-[12] overflow-hidden opacity-0">
            {CLOUDS.map(({ x, y, size, sprite, start }, i) => (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                key={start}
                data-cloud-layer
                src={asset(`/media/w/cloud-sprite-${sprite}.webp`)}
                alt=""
                width={512}
                height={512}
                decoding="async"
                className={`pointer-events-none absolute aspect-square max-w-none select-none opacity-0 ${i === 1 || i === 3 ? "hidden min-[900px]:block" : "block"}`}
                style={{ left: `${x}%`, top: `${y}%`, width: `min(${size}vw, 580px)` }}
              />
            ))}
          </div>

          {/* Слой яркого берега моря сверху (держим в DOM с opacity-0 вместо invisible, чтобы тайлы были прогреты) */}
          <div data-sea className="pointer-events-none absolute inset-0 z-[14] opacity-0">
            <Photo
              id="story-coast"
              mobileId="story-coast-m"
              alt="Яркое морское побережье с высоты"
              sizes="100vw"
              pos="50% 50%"
              posMobile="55% 60%"
              eager
              reveal="none"
              className="absolute! inset-0"
            />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(15,30,54,0.28)_0%,rgba(15,30,54,0.45)_55%,rgba(15,30,54,0.58)_100%)]" />
          </div>

          {/* Белая вспышка облака при смене кадра на море */}
          <div aria-hidden data-whiteout className="pointer-events-none absolute inset-0 z-[18] bg-white opacity-0" />

          {/* Лёгкая векторная стена салона (1× экранный SVG с evenodd-вырезом вертикального иллюминатора — 0 лишнего VRAM и 0 белых полос по краям) */}
          <div
            data-cabin-wall
            aria-hidden
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
          >
            {/* Внутренний проём окна фиксированного размера: поднимающаяся шторка и блик стекла (отключаются перед пролётом) */}
            <div
              data-window-aperture
              className="relative z-10 h-[316px] w-[216px] overflow-hidden rounded-[88px] md:h-[392px] md:w-[268px] md:rounded-[110px]"
            >
              <div
                data-window-glass
                className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(132deg,rgba(255,255,255,0.32)_0%,rgba(255,255,255,0.05)_34%,transparent_58%)] opacity-0 shadow-[inset_0_10px_22px_rgba(15,30,54,0.24)]"
              >
                <span className="absolute bottom-3.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-white/55" />
              </div>
              <div
                data-window-shade
                className="absolute inset-0 flex flex-col justify-end bg-[linear-gradient(180deg,#ffffff_0%,#f7f9fc_86%,#eaeff6_100%)] shadow-[0_10px_24px_rgba(15,30,54,0.2)]"
              >
                <div className="mb-4 flex flex-col items-center gap-1.5">
                  <span className="h-px w-16 bg-[var(--ink)]/8" />
                  <span className="h-1.5 w-11 rounded-full bg-[var(--ink)]/12 shadow-[inset_0_1px_1.5px_rgba(15,30,54,0.24)]" />
                </div>
              </div>
            </div>

            {/* Векторная белая стена + многослойный объёмный откос вертикального иллюминатора */}
            <svg className="pointer-events-none absolute inset-0 z-20 h-full w-full">
              <defs>
                <linearGradient id="ft-window-bevel" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#e8eef6" />
                  <stop offset="50%" stopColor="#f6f8fb" />
                  <stop offset="100%" stopColor="#ffffff" />
                </linearGradient>
                <linearGradient id="ft-window-inner" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#cfd9e6" />
                  <stop offset="55%" stopColor="#eef2f7" />
                  <stop offset="100%" stopColor="#dce4ef" />
                </linearGradient>
              </defs>
              <g style={{ transform: "translate(50%, 50%)" }}>
                <path
                  data-wall-path
                  fill="#ffffff"
                  fillRule="evenodd"
                  d={`M -4500 -4500 H 4500 V 4500 H -4500 Z ${roundedRectPath(134, 196, 110)}`}
                />
                <g data-window-rims className="opacity-0">
                  <rect data-rim-outer fill="none" stroke="url(#ft-window-bevel)" />
                  <rect data-rim-mid fill="none" stroke="url(#ft-window-inner)" />
                  <rect data-rim-inner fill="none" stroke="rgba(15, 30, 54, 0.18)" />
                </g>
              </g>
            </svg>
          </div>

          {/* Стартовый сплошной белый экран с лёгким премиальным гильоше-узором и кольцами компаса (на 100% перекрывает иллюминатор до скролла) */}
          <div data-logo-veil aria-hidden className="pointer-events-none absolute inset-0 z-[22] overflow-hidden bg-[#fcfdff]">
            {/* Мягкое небесное свечение по краям и в центре */}
            <div className="animate-ambient-drift absolute left-1/2 top-1/2 h-[68vw] w-[68vw] max-h-[760px] max-w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(169,205,235,0.22)_0%,rgba(169,205,235,0.06)_52%,transparent_74%)]" />

            {/* Деликатный полноэкранный геометрический гильоше-узор + линии меридианов */}
            <svg
              viewBox="0 0 1600 900"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full"
              fill="none"
            >
              <defs>
                {/* Премиальная ромбическая сетка-гильоше с микро-звёздочками на стыках */}
                <pattern id="ft-hero-guilloche" width="64" height="64" patternUnits="userSpaceOnUse">
                  <path
                    d="M 32 0 L 64 32 L 32 64 L 0 32 Z"
                    stroke="rgba(15, 30, 54, 0.048)"
                    strokeWidth="0.85"
                  />
                  <path
                    d="M 32 10 L 54 32 L 32 54 L 10 32 Z"
                    stroke="rgba(29, 111, 150, 0.036)"
                    strokeWidth="0.7"
                  />
                  <circle cx="32" cy="32" r="1.15" fill="rgba(29, 111, 150, 0.14)" />
                  <circle cx="0" cy="0" r="1" fill="rgba(15, 30, 54, 0.09)" />
                  <circle cx="64" cy="0" r="1" fill="rgba(15, 30, 54, 0.09)" />
                  <circle cx="0" cy="64" r="1" fill="rgba(15, 30, 54, 0.09)" />
                  <circle cx="64" cy="64" r="1" fill="rgba(15, 30, 54, 0.09)" />
                </pattern>
                <radialGradient id="ft-hero-center-mist" cx="50%" cy="48%" r="44%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
                  <stop offset="56%" stopColor="#ffffff" stopOpacity="0.76" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
              </defs>

              <rect width="1600" height="900" fill="url(#ft-hero-guilloche)" />

              {/* Тонкие дуги глобуса и воздушных маршрутов по периферии */}
              <g stroke="rgba(29, 111, 150, 0.1)" strokeWidth="1">
                <ellipse cx="800" cy="450" rx="680" ry="300" />
                <ellipse cx="800" cy="450" rx="520" ry="440" strokeDasharray="3 10" />
                <path d="M -80 650 Q 420 260 800 450 T 1680 230" strokeDasharray="4 10" stroke="rgba(29, 111, 150, 0.14)" />
                <path d="M -60 220 Q 480 640 860 430 T 1660 660" strokeDasharray="2 11" stroke="rgba(15, 30, 54, 0.08)" />
              </g>

              {/* Чистый белый ореол в центре — чтобы логотип читался с идеальным контрастом */}
              <rect width="1600" height="900" fill="url(#ft-hero-center-mist)" />
            </svg>

            {/* Тонкая редакционная паспарту-рамка с уголками */}
            <div className="pointer-events-none absolute inset-4 rounded-[20px] border border-[var(--ink)]/[0.06] md:inset-7 md:rounded-[26px]">
              <span className="absolute -left-px -top-px h-5 w-5 rounded-tl-[20px] border-l-[1.5px] border-t-[1.5px] border-[var(--aegean)]/35 md:rounded-tl-[26px]" />
              <span className="absolute -right-px -top-px h-5 w-5 rounded-tr-[20px] border-r-[1.5px] border-t-[1.5px] border-[var(--aegean)]/35 md:rounded-tr-[26px]" />
              <span className="absolute -bottom-px -left-px h-5 w-5 rounded-bl-[20px] border-b-[1.5px] border-l-[1.5px] border-[var(--aegean)]/35 md:rounded-bl-[26px]" />
              <span className="absolute -bottom-px -right-px h-5 w-5 rounded-br-[20px] border-b-[1.5px] border-r-[1.5px] border-[var(--aegean)]/35 md:rounded-br-[26px]" />
            </div>

            {/* Вращающиеся концентрические кольца-компас вокруг логотипа */}
            <div data-compass-rings className="pointer-events-none absolute inset-0">
              <svg viewBox="0 0 800 800" className="absolute left-1/2 top-1/2 h-[min(92vw,740px)] w-[min(92vw,740px)] -translate-x-1/2 -translate-y-1/2" fill="none">
                <circle cx="400" cy="400" r="268" stroke="rgba(15, 30, 54, 0.075)" strokeWidth="1" />
                <circle cx="400" cy="400" r="306" stroke="rgba(29, 111, 150, 0.2)" strokeWidth="1.15" strokeDasharray="3 11" className="animate-orbit-slow origin-[400px_400px]" />
                <circle cx="400" cy="400" r="368" stroke="rgba(15, 30, 54, 0.11)" strokeWidth="1" strokeDasharray="1.5 13" className="animate-orbit-reverse origin-[400px_400px]" />
                {/* Деликатные компасные риски по 4 сторонам света */}
                <g stroke="rgba(29, 111, 150, 0.28)" strokeWidth="1.15" strokeLinecap="round">
                  <line x1="400" y1="22" x2="400" y2="38" />
                  <line x1="400" y1="762" x2="400" y2="778" />
                  <line x1="22" y1="400" x2="38" y2="400" />
                  <line x1="762" y1="400" x2="778" y2="400" />
                </g>
              </svg>
            </div>
          </div>

          {/* Передний слой стартового экрана 0: крупный логотип, подпись и вертикальный индикатор скролла */}
          <div
            data-logo-foreground
            className="pointer-events-none absolute inset-0 z-[25] flex flex-col items-center justify-center px-[var(--gutter)] text-center"
          >
            <div data-logo-mark className="relative z-10 flex flex-col items-center">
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

            <div data-logo-meta className="mt-5 flex flex-col items-center md:mt-6">
              <div className="rise flex flex-col items-center" style={{ "--d": "160ms" } as React.CSSProperties}>
                <p className="text-[14px] font-medium tracking-[0.14em] text-[var(--ink-soft)] uppercase md:text-[15px]">
                  Премиальное турагентство · 15 лет опыта
                </p>
                <div className="mt-7 flex flex-col items-center gap-2.5 md:mt-9">
                  <button
                    type="button"
                    onClick={() =>
                      window.scrollBy({ top: Math.round(window.innerHeight * 0.92), behavior: "smooth" })
                    }
                    className="group pointer-events-auto inline-flex cursor-pointer items-center gap-3 rounded-full border border-[var(--ink)]/18 bg-white/95 py-2 pl-5 pr-2.5 shadow-[0_12px_28px_-14px_rgba(15,30,54,0.28)] transition-all duration-300 ease-[var(--ease-expo)] hover:-translate-y-0.5 hover:border-[var(--aegean)]/55 hover:shadow-[0_16px_32px_-14px_rgba(29,111,150,0.34)]"
                  >
                    <span className="text-[12px] font-semibold tracking-[0.16em] text-[var(--ink)] uppercase">
                      Листайте вниз
                    </span>
                    <span
                      aria-hidden
                      className="grid size-7 place-items-center rounded-full bg-[var(--ink)] text-white transition-colors duration-300 group-hover:bg-[var(--aegean)]"
                    >
                      <svg
                        viewBox="0 0 16 16"
                        className="animate-scroll-chevron size-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M8 3.25v9.5M4.25 9.25 8 13l3.75-3.75" />
                      </svg>
                    </span>
                  </button>
                  <span aria-hidden className="relative h-7 w-px overflow-hidden bg-[var(--ink)]/16">
                    <span className="animate-scroll-line absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-transparent via-[var(--aegean)] to-[var(--ink)]" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Оцентрованный главный оффер поверх крыла и облаков */}
          <div
            data-hero-intro
            className="invisible absolute inset-0 z-30 flex items-center justify-center px-[var(--gutter)] pt-[var(--header-h)] text-center"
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
            <p className="label text-white/85">Что мы проверяем до оплаты</p>
            <p className="display mx-auto mt-3 max-w-[18ch] text-[clamp(2rem,4.6vw,4.2rem)] text-white drop-shadow-[0_6px_28px_rgba(15,30,54,0.45)]">
              Пляж, номер, дорогу до отеля и пересадки
            </p>
            <p className="mx-auto mt-4 max-w-[38rem] text-[15px] leading-[1.55] text-white/92 drop-shadow-[0_2px_12px_rgba(15,30,54,0.5)] md:text-[18px]">
              Песок или камни при входе в море, новый корпус или старый, сколько ехать из аэропорта и хватит ли времени на пересадку между рейсами.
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
