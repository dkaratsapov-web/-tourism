"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FounderAtelierFallbackSvg } from "@/components/motion/FounderAtelierFallbackSvg";
import { asset, openLeadDialog } from "@/lib/site";
import { useReducedMotion } from "@/lib/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

// Ленивый WebGL-бэкдроп: отдельный чанк, не грузится на SSR, мобильных и при reduced-motion.
const FounderAtelierCanvas = dynamic(
  () =>
    import("@/components/motion/FounderAtelierCanvas").then((mod) => mod.FounderAtelierCanvas),
  { ssr: false },
);

const EYEBROW = "ПОЧЕМУ FASHION TOURS?";
const TITLE = "Давайте знакомиться";
const LEAD =
  "Меня зовут Наталия. Я основательница туристического агентства Fashion Tours. Вместе со своей командой я организую путешествия по всему миру.";

const STORY_PARAGRAPHS = [
  "Моя история началась в небе. Два года я работала бортпроводницей и летала по всей России. Именно там я научилась замечать мелочи, от которых зависит комфорт человека в путешествии.",
  "За эти годы я побывала в десятках стран, лично изучила множество курортов и отелей. Мне важно знать, как проходит ваш отдых, как вас встретили, понравился ли номер и оправдались ли ваши ожидания. Поэтому я остаюсь на связи с вами на протяжении всей поездки.",
  "Особое место в моём сердце занимает Турция. Я прожила там три года, изучила её побережья, отельную базу и с удовольствием открою для вас эту страну во всём её многообразии — от уютных бухт Эгейского моря до удивительных пещерных отелей Каппадокии.",
] as const;

const QUOTE = "«Я подбираю туры так, как выбрала бы для себя и своих близких»";
// Предразбиение цитаты на слова и символы: все слова сразу стоят на своих финальных строках (0 скачков переносов при печати).
const QUOTE_TOKENS = (() => {
  const tokens: Array<{ chars: Array<{ ch: string; idx: number }>; isSpace: boolean }> = [];
  let cursor = 0;
  for (const part of QUOTE.split(/(\s+)/)) {
    if (!part) continue;
    const isSpace = /^\s+$/.test(part);
    const chars = Array.from(part).map((ch) => ({ ch, idx: cursor++ }));
    tokens.push({ chars, isSpace });
  }
  return tokens;
})();
const QUOTE_AUTHOR = "Наталия, основательница Fashion Tours";
const QUOTE_AUTHOR_HERO = "Наталия · основательница Fashion Tours";
const CTA_LABEL = "Обсудить путешествие";

const METRICS = [
  { value: "15 лет", label: "В туризме", fanY: -8 },
  { value: "2 года", label: "Работы в авиации", fanY: -3 },
  { value: "3 года", label: "Жизни в Турции", fanY: 3 },
  { value: "Десятки стран", label: "Посетила лично", fanY: 8 },
] as const;

type PhotoIdx = 0 | 1 | 2;

const FOUNDER_TRIPTYCH = [
  {
    idx: 0 as PhotoIdx,
    num: "01",
    caption: "Личный контакт",
    wingLabel: "01 · Личный контакт",
    desktopSrc: "/media/w/founder-wide-cinema.webp",
    desktopWidth: 1600,
    desktopHeight: 900,
    desktopObjectPos: "object-[14%_18%]",
    mobileSrc: "/media/w/founder-preview-960.webp",
    mobileSrc640: "/media/w/founder-preview-640.webp",
    mobileWidth: 960,
    mobileHeight: 1280,
    mobileObjectPos: "object-[50%_18%]",
    alt: "Наталия, основательница туристического агентства Fashion Tours, у морской набережной",
  },
  {
    idx: 1 as PhotoIdx,
    num: "02",
    caption: "Утро в Турции",
    wingLabel: "02 · Утро в Турции",
    desktopSrc: "/media/w/founder-turkey-morning-960.webp",
    desktopWidth: 900,
    desktopHeight: 1200,
    desktopObjectPos: "object-[58%_28%]",
    mobileSrc: "/media/w/founder-turkey-morning-960.webp",
    mobileSrc640: undefined,
    mobileWidth: 900,
    mobileHeight: 1200,
    mobileObjectPos: "object-[58%_28%]",
    alt: "Наталия, основательница туристического агентства Fashion Tours, с утренним кофе на террасе отеля в Турции над бухтой с пирсами",
  },
  {
    idx: 2 as PhotoIdx,
    num: "03",
    caption: "У моря",
    wingLabel: "03 · У Эгейского моря",
    desktopSrc: "/media/w/founder-sea-horizon-960.webp",
    desktopWidth: 900,
    desktopHeight: 1200,
    desktopObjectPos: "object-[50%_22%]",
    mobileSrc: "/media/w/founder-sea-horizon-960.webp",
    mobileSrc640: undefined,
    mobileWidth: 900,
    mobileHeight: 1200,
    mobileObjectPos: "object-[50%_22%]",
    alt: "Наталия, основательница туристического агентства Fashion Tours, с улыбкой смотрит на морской горизонт",
  },
] as const;

// Замороженные ссылки начальных стилей (Object.is === true между ререндерами — React не перезаписывает императивный 60fps DOM-стиль).
const INITIAL_PRIMARY_CARD_STYLE: React.CSSProperties = Object.freeze({
  display: "block",
  transform: "translate3d(0px, 0px, 0px) rotateY(0deg) rotateZ(0deg) scale(1)",
  zIndex: 3,
});

const INITIAL_WING_CARD_STYLE: React.CSSProperties = Object.freeze({
  display: "none",
  transform: "translate3d(0px, 0px, -36px) rotateY(0deg) rotateZ(0deg) scale(0.9)",
  opacity: 0,
  pointerEvents: "none",
  zIndex: 1,
});

const INITIAL_PILL_STYLE: React.CSSProperties = Object.freeze({
  transform: "translate3d(0px, -8px, 36px)",
  opacity: 0,
  pointerEvents: "none",
  background: "linear-gradient(155deg, rgba(14, 32, 58, 0.88) 0%, rgba(7, 19, 36, 0.94) 100%)",
  border: "1px solid rgba(255, 244, 220, 0.22)",
  boxShadow:
    "0 16px 36px -12px rgba(2, 9, 20, 0.78), inset 0 1px 0 rgba(255, 244, 220, 0.24)",
});

// Лёгкая статичная SVG-текстура против бандинга градиента (opacity 0.025).
const NOISE_TEXTURE_URL =
  'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 160 160\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'2\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'1\'/%3E%3C/svg%3E")';

const DESKTOP_MQ = "(min-width: 1024px)";

function subscribeDesktop(onChange: () => void) {
  const mql = window.matchMedia(DESKTOP_MQ);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

function useIsDesktop() {
  return useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP_MQ).matches,
    () => false,
  );
}

function noopSubscribe() {
  return () => {};
}

function useIsLowEndDevice() {
  return useSyncExternalStore(
    noopSubscribe,
    () => {
      const cores = navigator.hardwareConcurrency ?? 4;
      const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
      return cores <= 2 || (typeof memory === "number" && memory <= 2);
    },
    () => true,
  );
}

/** Глубокий сапфировый зал с двумя мягкими OKLCH-ореолами (и RGBA fallback) + статичным зерном. */
function SapphireBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#081629]">
      {/* Эгейский ореол (верх-право, за 3D-сферой) */}
      <div
        className="animate-ambient-drift absolute -top-[18%] -right-[10%] h-[82%] w-[68%] rounded-full supports-[background:oklch(0_0_0)]:hidden"
        style={{
          background:
            "radial-gradient(closest-side, rgba(18, 72, 105, 0.36) 0%, rgba(18, 72, 105, 0) 100%)",
        }}
      />
      <div
        className="animate-ambient-drift pointer-events-none absolute -top-[18%] -right-[10%] hidden h-[82%] w-[68%] rounded-full supports-[background:oklch(0_0_0)]:block"
        style={{
          background:
            "radial-gradient(closest-side in oklch, oklch(0.39 0.08 232 / 0.34) 0%, oklch(0.39 0.08 232 / 0) 100%)",
        }}
      />
      {/* Тёплый ореол шампань (низ-лево, за монолитом портрета) */}
      <div
        className="animate-ambient-drift-slow absolute -bottom-[22%] -left-[10%] h-[78%] w-[62%] rounded-full supports-[background:oklch(0_0_0)]:hidden"
        style={{
          background:
            "radial-gradient(closest-side, rgba(217, 174, 115, 0.14) 0%, rgba(217, 174, 115, 0) 100%)",
        }}
      />
      <div
        className="animate-ambient-drift-slow pointer-events-none absolute -bottom-[22%] -left-[10%] hidden h-[78%] w-[62%] rounded-full supports-[background:oklch(0_0_0)]:block"
        style={{
          background:
            "radial-gradient(closest-side in oklch, oklch(0.77 0.095 76 / 0.14) 0%, oklch(0.77 0.095 76 / 0) 100%)",
        }}
      />
      {/* Статичный шум против бандинга градиента */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{ backgroundImage: NOISE_TEXTURE_URL, backgroundSize: "160px 160px" }}
      />
    </div>
  );
}

/** Инвертированная светлая капсула Button-in-Button без кирпичного акцента. */
function FounderCtaButton({
  className = "",
  buttonRef,
  fullWidthMobile = false,
}: {
  className?: string;
  buttonRef?: React.RefObject<HTMLButtonElement | null>;
  fullWidthMobile?: boolean;
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={() =>
        openLeadDialog({
          sourceBlock: "07. О нас",
          sourceButton: CTA_LABEL,
        })
      }
      className={`group inline-flex h-[52px] cursor-pointer items-center justify-between gap-4 rounded-full bg-white pl-6 pr-2 text-[14.5px] font-medium text-[#0F1E36] shadow-[0_18px_40px_-14px_rgba(2,9,20,0.62)] transition-colors duration-300 ease-[var(--ease-expo)] hover:bg-[#F5E3C6] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#E6C18A] active:scale-[0.98] [@media(max-height:800px)]:h-11 [@media(max-height:800px)]:text-[14px] ${
        fullWidthMobile ? "w-full sm:w-auto sm:justify-start" : ""
      } ${className}`}
    >
      <span>{CTA_LABEL}</span>
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-full bg-[#0F1E36] text-[15px] text-white transition-transform duration-300 ease-[var(--ease-expo)] group-hover:translate-x-0.5 [@media(max-height:800px)]:size-8"
      >
        →
      </span>
    </button>
  );
}

/**
 * Блок 07 · Знакомство с основательницей (бесшовный морф + интерактивный 3D-триптих из 3 живых фотографий v2.25):
 * — На ПК (≥ 1024px, без reduced-motion): на интервале 0.00–0.48 летит СТРОГО один кадр `01` (`founder-wide-cinema.webp`,
 *   `object-[14%_18%]`) без дублирования и торчащих углов. После стыковки монолита (0.48–0.64) в `preserve-3d`
 *   пространстве веером раскрываются 2 живые карточки (`02 · Утро в Турции` и `03 · У Эгейского моря`) и верхняя
 *   капсула-селектор `01 · 02 · 03`. При обратном скролле (< 0.46) активный кадр автоматически возвращается в `01`
 *   для бесшовного разворота обратно в панораму 16:9.
 * — На мобильных (< 1024px) и при prefers-reduced-motion: интерактивная свайп/тап-галерея из всех 3 реальных фото 3:4.
 */
export function AboutNatalia() {
  const sectionRef = useRef<HTMLElement>(null);
  const desktopRootRef = useRef<HTMLDivElement>(null);
  const stickyStageRef = useRef<HTMLDivElement>(null);
  const monolithSlotRef = useRef<HTMLDivElement>(null);
  const monolithRigRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const mobileRootRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const phaseLabelRef = useRef<HTMLSpanElement>(null);
  const heroQuoteRef = useRef<HTMLDivElement>(null);
  const ctaBtnRef = useRef<HTMLButtonElement>(null);

  // Рефы интерактивного 3D-триптиха (0 React-ререндеров на скролле 60 fps).
  const triptychCardRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const triptychPillRef = useRef<HTMLDivElement>(null);
  const quoteSheenRef = useRef<HTMLDivElement>(null);
  const activePhotoIdxRef = useRef<PhotoIdx>(0);
  const hoveredWingIdxRef = useRef<number | null>(null);
  const interactiveTransitionRef = useRef(false);
  const transitionTimerRef = useRef<number | null>(null);

  // Мутабельные ref для 60 fps WebGL и интерактивов — 0 React ререндеров при скролле и движении мыши.
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const hoverEnabledRef = useRef(false);
  const resetHoverRef = useRef<(() => void) | null>(null);

  const reduced = useReducedMotion();
  const isDesktop = useIsDesktop();
  const isLowEnd = useIsLowEndDevice();

  const [activePhotoIdx, setActivePhotoIdx] = useState<PhotoIdx>(0);
  const [mobilePhotoIdx, setMobilePhotoIdx] = useState<PhotoIdx>(0);
  const [nearView, setNearView] = useState(false);
  const [inView, setInView] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [typedChars, setTypedChars] = useState(0);
  const [caretVisible, setCaretVisible] = useState(false);
  const hasTypedHeroRef = useRef(false);

  const handleWebglFallback = useCallback(() => {
    setWebglFailed(true);
  }, []);

  const shouldMountWebgl = isDesktop && !reduced && !isLowEnd && nearView && !webglFailed;

  // Единый 60fps-расчёт 3D-слотов веера и скролл-раскрытия (0.48 → 0.64) без чтения layout.
  const applyTriptychTransforms = useCallback(() => {
    const p = scrollProgressRef.current;
    const rawT = (p - 0.48) / (0.64 - 0.48);
    const clamped = rawT <= 0 ? 0 : rawT >= 1 ? 1 : rawT;
    const fanOpen = clamped === 0 ? 0 : clamped === 1 ? 1 : 1 - Math.pow(1 - clamped, 3);

    const activeIdx = activePhotoIdxRef.current;
    const hoveredWing = hoveredWingIdxRef.current;
    const isCompact = typeof window !== "undefined" && window.innerWidth < 1280;
    const spreadScale = isCompact ? 0.65 : 1;

    const useSmoothTransition = fanOpen >= 0.99 || interactiveTransitionRef.current;
    const transitionValue = useSmoothTransition
      ? "transform 560ms cubic-bezier(0.16, 1, 0.3, 1), filter 450ms ease, opacity 400ms ease"
      : fanOpen > 0
        ? "filter 350ms ease"
        : "none";

    for (let idx = 0; idx < 3; idx += 1) {
      const el = triptychCardRefs.current[idx];
      if (!el) continue;

      const rel = (idx - activeIdx + 3) % 3;
      el.style.transition = transitionValue;

      if (rel === 0) {
        // Передний слот (rel = 0): Z = +108px (с точной компенсацией перспективы 1500px: 1392/1500 = 0.928),
        // гарантирует запас > 15px спереди от повернутых крыльев (0 пересечений плоскостей) и мировой Z > 0 для кликов.
        const frontZ = 108 * fanOpen;
        const frontScale = 1 - 0.072 * fanOpen;
        el.style.display = "block";
        el.style.transform = `translate3d(0px, 0px, ${frontZ.toFixed(2)}px) rotateY(0deg) rotateZ(0deg) scale(${frontScale.toFixed(4)})`;
        el.style.filter = "brightness(1) saturate(1)";
        el.style.opacity = "1";
        el.style.pointerEvents = fanOpen >= 0.2 ? "auto" : "none";
        el.style.zIndex = "3";
      } else if (fanOpen <= 0.001) {
        // До p = 0.48 крылья отключены из GPU-композитинга (0 лишних текстур на 1440×900 и 0 двоения)
        el.style.display = "none";
        el.style.transform = "translate3d(0px, 0px, 0px) rotateY(0deg) rotateZ(0deg) scale(0.9)";
        el.style.filter =
          rel === 1 ? "brightness(0.74) saturate(0.92)" : "brightness(0.68) saturate(0.90)";
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        el.style.zIndex = rel === 1 ? "2" : "1";
      } else if (rel === 1) {
        // Левое крыло (rel = 1): Z = +60px, max Z левой кромки ~91px (< 108px передней карточки — 0 пересечений плоскостей)
        const isHovered = hoveredWing === idx && fanOpen >= 0.45;
        const tx = (isHovered ? -28 : -22) * spreadScale * fanOpen;
        const ty = (isHovered ? 12 : 14) * fanOpen;
        const tz = (isHovered ? 65 : 60) * fanOpen;
        const ry = (isHovered ? 8 : 8.5) * fanOpen;
        const rz = (isHovered ? -6.5 : -5.5) * fanOpen;
        const sc = 0.9 + ((isHovered ? 0.868 : 0.855) - 0.9) * fanOpen;
        const op = Math.min(1, fanOpen * 1.35);

        el.style.display = "block";
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        el.style.filter = isHovered
          ? "brightness(0.88) saturate(0.98)"
          : "brightness(0.74) saturate(0.92)";
        el.style.opacity = op.toFixed(3);
        el.style.pointerEvents = fanOpen >= 0.2 ? "auto" : "none";
        el.style.zIndex = "2";
      } else {
        // Правое верхнее крыло (rel = 2): Z = +36px, мировой Z > 0 по всей ширине и ниже левого крыла
        const isHovered = hoveredWing === idx && fanOpen >= 0.45;
        const tx = (isHovered ? 34 : 27) * spreadScale * fanOpen;
        const ty = (isHovered ? -19 : -15) * fanOpen;
        const tz = (isHovered ? 41 : 36) * fanOpen;
        const ry = (isHovered ? -7.5 : -8) * fanOpen;
        const rz = (isHovered ? 6 : 5) * fanOpen;
        const sc = 0.89 + ((isHovered ? 0.864 : 0.852) - 0.89) * fanOpen;
        const op = Math.min(1, fanOpen * 1.25);

        el.style.display = "block";
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        el.style.filter = isHovered
          ? "brightness(0.86) saturate(0.98)"
          : "brightness(0.68) saturate(0.90)";
        el.style.opacity = op.toFixed(3);
        el.style.pointerEvents = fanOpen >= 0.2 ? "auto" : "none";
        el.style.zIndex = "1";
      }
    }

    const pill = triptychPillRef.current;
    if (pill) {
      if (fanOpen <= 0.01) {
        pill.style.opacity = "0";
        pill.style.pointerEvents = "none";
        pill.style.transform = "translate3d(0px, -8px, 136px) scale(0.91)";
      } else {
        const pillT = Math.min(1, Math.max(0, (fanOpen - 0.06) / 0.84));
        pill.style.opacity = pillT.toFixed(3);
        pill.style.pointerEvents = fanOpen >= 0.2 ? "auto" : "none";
        pill.style.transform = `translate3d(0px, ${((1 - pillT) * -8).toFixed(2)}px, 136px) scale(0.91)`;
      }
    }
  }, []);

  const triggerInteractiveWindow = useCallback(() => {
    interactiveTransitionRef.current = true;
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = window.setTimeout(() => {
      interactiveTransitionRef.current = false;
      transitionTimerRef.current = null;
    }, 600);
  }, []);

  const selectDesktopPhoto = useCallback(
    (nextIdx: PhotoIdx) => {
      if (scrollProgressRef.current < 0.48) return;
      if (activePhotoIdxRef.current === nextIdx) return;
      activePhotoIdxRef.current = nextIdx;
      hoveredWingIdxRef.current = null;
      triggerInteractiveWindow();
      setActivePhotoIdx(nextIdx);
      applyTriptychTransforms();

      // Secondary follow-through: мягкий пробег шампань-блика по плашке цитаты при смене кадра
      if (quoteSheenRef.current) {
        gsap.fromTo(
          quoteSheenRef.current,
          { xPercent: -120 },
          { xPercent: 145, duration: 0.65, ease: "power2.inOut", overwrite: true },
        );
      }
    },
    [applyTriptychTransforms, triggerInteractiveWindow],
  );

  const cycleDesktopPhoto = useCallback(() => {
    const next = ((activePhotoIdxRef.current + 1) % 3) as PhotoIdx;
    selectDesktopPhoto(next);
  }, [selectDesktopPhoto]);

  const handleWingHover = useCallback(
    (idx: number | null) => {
      if (scrollProgressRef.current < 0.48) return;
      if (idx !== null && idx === activePhotoIdxRef.current) return;
      hoveredWingIdxRef.current = idx;
      triggerInteractiveWindow();
      applyTriptychTransforms();
    },
    [applyTriptychTransforms, triggerInteractiveWindow],
  );

  // Синхронизация 3D-слотов после смены активного индекса
  useEffect(() => {
    if (!reduced && isDesktop) {
      applyTriptychTransforms();
    }
  }, [activePhotoIdx, reduced, isDesktop, applyTriptychTransforms]);

  // Очистка таймера интерактивного окна при размонтировании
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // Мобильная / reduced-motion свайп-галерея 3:4
  const selectMobilePhoto = useCallback(
    (nextIdx: PhotoIdx) => {
      setMobilePhotoIdx(nextIdx);
      const track = mobileTrackRef.current;
      if (track && track.clientWidth > 0) {
        track.scrollTo({
          left: nextIdx * track.clientWidth,
          behavior: reduced ? "auto" : "smooth",
        });
      }
    },
    [reduced],
  );

  const handleMobileTrackScroll = useCallback(() => {
    const track = mobileTrackRef.current;
    if (!track || track.clientWidth <= 0) return;
    const idx = Math.min(2, Math.max(0, Math.round(track.scrollLeft / track.clientWidth))) as PhotoIdx;
    setMobilePhotoIdx((prev) => (prev === idx ? prev : idx));
  }, []);

  // Ленивое монтирование WebGL (rootMargin: 400px) и остановка GPU вне экрана (threshold: 0.05).
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reduced || !isDesktop) return;

    const nearObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearView(true);
          nearObserver.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );

    const viewObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        setInView(visible);
      },
      { threshold: 0.05 },
    );

    nearObserver.observe(el);
    viewObserver.observe(el);

    return () => {
      nearObserver.disconnect();
      viewObserver.disconnect();
    };
  }, [reduced, isDesktop]);

  // Посимвольная печать стартовой цитаты при появлении панорамы в кадре (0 CLS за счёт скрытого резерва высоты).
  useEffect(() => {
    if (reduced || !isDesktop) return;

    if (!inView) {
      const el = sectionRef.current;
      if (el && el.getBoundingClientRect().top > window.innerHeight * 0.5) {
        hasTypedHeroRef.current = false;
        setTypedChars(0);
        setCaretVisible(false);
      }
      return;
    }

    if (scrollProgressRef.current >= 0.2) {
      hasTypedHeroRef.current = true;
      setTypedChars(QUOTE.length);
      setCaretVisible(false);
      return;
    }

    if (hasTypedHeroRef.current) return;
    hasTypedHeroRef.current = true;

    let cancelled = false;
    let timerId: number | null = null;
    let index = 0;

    setTypedChars(0);
    setCaretVisible(true);

    const step = () => {
      if (cancelled) return;
      index += 1;
      setTypedChars(index);

      if (index >= QUOTE.length) {
        timerId = window.setTimeout(() => {
          if (!cancelled) setCaretVisible(false);
        }, 1800);
        return;
      }

      const ch = QUOTE[index - 1];
      const delay =
        ch === ","
          ? 340
          : ch === "«"
            ? 180
            : ch === " "
              ? 48
              : 66 + ((index * 11) % 24);
      timerId = window.setTimeout(step, delay);
    };

    timerId = window.setTimeout(step, 360);

    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [inView, reduced, isDesktop]);

  // Десктопная 3D скролл-сцена (≥ 1024px) и отдельная мобильная постановка (< 1024px).
  useEffect(() => {
    if (reduced) return;

    const mm = gsap.matchMedia();

    // === 1. ПК: бесшовный однокадровый морф 0.00 → 0.48 + 3D-триптих 0.48 → 1.00 ===
    mm.add("(min-width: 1024px)", () => {
      const root = desktopRootRef.current;
      const stageEl = stickyStageRef.current;
      const slotEl = monolithSlotRef.current;
      const rigEl = monolithRigRef.current;
      if (!root || !stageEl || !slotEl || !rigEl) return;

      applyTriptychTransforms();

      // Инвариантные относительно скролла координаты целевого слота монолита внутри sticky-сцены.
      const getSlotMetrics = () => {
        const stageW = stageEl.clientWidth || window.innerWidth;
        const stageH = stageEl.clientHeight || window.innerHeight;
        const stageRect = stageEl.getBoundingClientRect();
        const slotRect = slotEl.getBoundingClientRect();
        return {
          stageW,
          stageH,
          slotX: slotRect.left - stageRect.left,
          slotY: slotRect.top - stageRect.top,
          slotW: slotRect.width || Math.min(480, stageW * 0.35),
          slotH: slotRect.height || Math.min(640, stageH * 0.74),
        };
      };

      const ctx = gsap.context(() => {
        const q = gsap.utils.selector(root);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.55,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              scrollProgressRef.current = p;

              // Правило обратного скролла (p < 0.46): автоматический возврат в кадр 01
              // для бесшовного разворота обратно в полноэкранную 16:9 морскую панораму.
              if (p < 0.46 && activePhotoIdxRef.current !== 0) {
                activePhotoIdxRef.current = 0;
                hoveredWingIdxRef.current = null;
                setActivePhotoIdx(0);
              }
              if (p < 0.48 && hoveredWingIdxRef.current !== null) {
                hoveredWingIdxRef.current = null;
              }
              applyTriptychTransforms();

              const canHover = p >= 0.48;
              if (hoverEnabledRef.current && !canHover) {
                resetHoverRef.current?.();
              }
              hoverEnabledRef.current = canHover;

              if (rightColRef.current) {
                rightColRef.current.style.pointerEvents = p >= 0.44 ? "auto" : "none";
              }
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleY(${Math.max(0.02, p)})`;
              }
              if (phaseLabelRef.current) {
                phaseLabelRef.current.textContent = p >= 0.44 ? "02" : "01";
              }
              if (heroQuoteRef.current) {
                heroQuoteRef.current.setAttribute("aria-hidden", p > 0.22 ? "true" : "false");
              }
            },
          },
        });

        // Бит 1 (0.00 – 0.12): мягкое дыхание полноэкранного кадра на входе
        tl.fromTo(
          q("[data-natalia-photo-scroll]"),
          { scale: 1.045, xPercent: 0 },
          { scale: 1.02, xPercent: 0, duration: 0.12, ease: "none" },
          0,
        );

        // Бит 2 (0.07 – 0.22): стартовая полноэкранная цитата и правый вуаль полностью уходят
        // ДО того, как начнёт появляться правая колонка текста (0 пересечений текстов).
        tl.fromTo(
          q("[data-natalia-hero-quote]"),
          { y: 0, z: 0, scale: 1, autoAlpha: 1 },
          { y: -48, z: -90, scale: 0.96, autoAlpha: 0, duration: 0.14, ease: "power2.inOut" },
          0.07,
        )
          .fromTo(
            q("[data-natalia-hero-scrim]"),
            { opacity: 1 },
            { opacity: 0, duration: 0.17, ease: "power2.inOut" },
            0.09,
          )
          .fromTo(
            q("[data-natalia-hero-vignette]"),
            { opacity: 1 },
            { opacity: 0, duration: 0.2, ease: "power2.inOut" },
            0.12,
          );

        // Бит 3A (0.12 – 0.48): ЕДИНСТВЕННЫЙ кадр 01 отделяется от краёв экрана
        // и стыкуется в левый слот (col 1–5) без единого дубля изображения!
        tl.fromTo(
          rigEl,
          {
            x: 0,
            y: 0,
            width: () => getSlotMetrics().stageW,
            height: () => getSlotMetrics().stageH,
          },
          {
            x: () => getSlotMetrics().slotX,
            y: () => getSlotMetrics().slotY,
            width: () => getSlotMetrics().slotW,
            height: () => getSlotMetrics().slotH,
            duration: 0.36,
            ease: "power3.inOut",
          },
          0.12,
        )
          .fromTo(
            q("[data-natalia-monolith-frame]"),
            { borderRadius: "0px" },
            { borderRadius: "24px", duration: 0.24, ease: "power2.out" },
            0.12,
          )
          .to(
            q("[data-natalia-photo-scroll]"),
            { scale: 1.06, xPercent: 0, duration: 0.36, ease: "power3.inOut" },
            0.12,
          );

        // Бит 3B (0.16 – 0.50): объёмный 3D-разворот монолита по дуге в пространстве
        tl.fromTo(
          q("[data-natalia-monolith-orbit]"),
          { rotateY: 0, rotateX: 0, z: 0 },
          { rotateY: 9.5, rotateX: 1.6, z: -95, duration: 0.17, ease: "power2.inOut" },
          0.16,
        ).to(
          q("[data-natalia-monolith-orbit]"),
          { rotateY: 7.5, rotateX: -1.8, z: 0, duration: 0.17, ease: "power2.out" },
          0.33,
        );

        // Бит 3C (0.22 – 0.48): проявление внешнего Double-Bezel стекла (z = -18px), канта и нижней тени
        tl.fromTo(
          q("[data-natalia-monolith-bezel]"),
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.22, ease: "power2.out" },
          0.22,
        )
          .fromTo(
            q("[data-natalia-card-scrim]"),
            { opacity: 0.25 },
            { opacity: 1, duration: 0.24, ease: "power2.out" },
            0.22,
          )
          .fromTo(
            q("[data-natalia-quote]"),
            { z: 116, y: 14, scale: 0.9, autoAlpha: 0 },
            { z: 148, y: 0, scale: 0.9, autoAlpha: 1, duration: 0.13, ease: "expo.out" },
            0.46,
          )
          .fromTo(
            q("[data-natalia-quote-sheen]"),
            { xPercent: -120 },
            { xPercent: 145, duration: 0.16, ease: "power2.inOut" },
            0.48,
          );

        // Бит 4A (0.44 – 0.57): надзаголовок, H2, золотая линия и лид в чистой правой колонке
        tl.fromTo(
          q("[data-natalia-story-head]"),
          { y: 26, z: -50, rotateX: 10, autoAlpha: 0, transformOrigin: "50% 100%" },
          { y: 0, z: 0, rotateX: 0, autoAlpha: 1, duration: 0.13, ease: "expo.out" },
          0.44,
        ).fromTo(
          q("[data-natalia-gold-line]"),
          { scaleX: 0, transformOrigin: "left center" },
          { scaleX: 1, duration: 0.12, ease: "expo.out" },
          0.46,
        );

        // Бит 4B (0.51 – 0.68): 3 абзаца рассказа вылетают каскадом
        tl.fromTo(
          q("[data-natalia-story-p]"),
          { x: 28, y: 10, z: -32, autoAlpha: 0 },
          {
            x: 0,
            y: 0,
            z: 0,
            autoAlpha: 1,
            duration: 0.08,
            stagger: 0.045,
            ease: "expo.out",
          },
          0.51,
        );

        // Бит 5 (0.62 – 0.80): веерный 3D-вход 4 карточек показателей
        const metricNodes = q("[data-natalia-metric-scroll]");
        metricNodes.forEach((node, idx) => {
          const fanY = METRICS[idx]?.fanY ?? 0;
          tl.fromTo(
            node,
            {
              rotateX: 30,
              rotateY: fanY,
              y: 34,
              z: -68,
              scale: 0.93,
              autoAlpha: 0,
              transformOrigin: "50% 100%",
            },
            {
              rotateX: 0,
              rotateY: 0,
              y: 0,
              z: 0,
              scale: 1,
              autoAlpha: 1,
              duration: 0.065,
              ease: "expo.out",
            },
            0.62 + idx * 0.04,
          );
        });

        // Бит 6 (0.74 – 0.84): кнопка CTA
        tl.fromTo(
          q("[data-natalia-cta]"),
          { y: 20, z: -20, autoAlpha: 0 },
          { y: 0, z: 0, autoAlpha: 1, duration: 0.1, ease: "expo.out" },
          0.74,
        );

        // Бит 7 (0.84 – 1.00): комфортная зона покоя для чтения и 3D-интерактива триптиха
        tl.to({}, { duration: 0.16 }, 0.84);
      }, root);

      const onResize = () => applyTriptychTransforms();
      window.addEventListener("resize", onResize, { passive: true });

      // Отслеживание позиции курсора для параллакса WebGL-камеры и 3D-tilt карточек (fine pointer).
      const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      const cleanups: Array<() => void> = [() => window.removeEventListener("resize", onResize)];

      if (supportsHover) {
        const onWindowMove = (e: PointerEvent) => {
          const rect = root.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > window.innerHeight) return;
          pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
          pointerRef.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
        };
        window.addEventListener("pointermove", onWindowMove, { passive: true });
        cleanups.push(() => window.removeEventListener("pointermove", onWindowMove));

        // 3D-tilt на состыкованном триптихе портретов (активен при progress ≥ 0.48)
        const tiltEl = rigEl.querySelector<HTMLElement>("[data-natalia-monolith-tilt]");
        const photoHoverEls = Array.from(
          rigEl.querySelectorAll<HTMLElement>("[data-natalia-photo-hover]"),
        );
        const quoteHoverEl = rigEl.querySelector<HTMLElement>("[data-natalia-quote-hover]");
        const glassSheenEls = Array.from(
          rigEl.querySelectorAll<HTMLElement>("[data-natalia-glass-sheen]"),
        );

        if (tiltEl && photoHoverEls.length && quoteHoverEl && glassSheenEls.length) {
          const tiltRotY = gsap.quickTo(tiltEl, "rotateY", { duration: 0.55, ease: "power3.out" });
          const tiltRotX = gsap.quickTo(tiltEl, "rotateX", { duration: 0.55, ease: "power3.out" });
          const photoXs = photoHoverEls.map((el) =>
            gsap.quickTo(el, "x", { duration: 0.55, ease: "power3.out" }),
          );
          const photoYs = photoHoverEls.map((el) =>
            gsap.quickTo(el, "y", { duration: 0.55, ease: "power3.out" }),
          );
          const quoteX = gsap.quickTo(quoteHoverEl, "x", { duration: 0.55, ease: "power3.out" });
          const quoteY = gsap.quickTo(quoteHoverEl, "y", { duration: 0.55, ease: "power3.out" });
          const sheenXs = glassSheenEls.map((el) =>
            gsap.quickTo(el, "xPercent", { duration: 0.55, ease: "power3.out" }),
          );

          const resetTilt = () => {
            tiltRotY(0);
            tiltRotX(0);
            photoXs.forEach((fn) => fn(0));
            photoYs.forEach((fn) => fn(0));
            quoteX(0);
            quoteY(0);
            sheenXs.forEach((fn) => fn(0));
          };
          resetHoverRef.current = resetTilt;

          let isTiltActive = false;
          const onMove = (e: PointerEvent) => {
            if (!hoverEnabledRef.current) {
              if (isTiltActive) {
                isTiltActive = false;
                resetTilt();
              }
              return;
            }
            const r = rigEl.getBoundingClientRect();
            if (!r.width || !r.height) return;
            const padX = 56;
            const padY = 32;
            const inside =
              e.clientX >= r.left - padX &&
              e.clientX <= r.right + padX &&
              e.clientY >= r.top - padY &&
              e.clientY <= r.bottom + padY;
            if (!inside) {
              if (isTiltActive) {
                isTiltActive = false;
                resetTilt();
              }
              return;
            }
            isTiltActive = true;
            const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
            const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
            tiltRotY(nx * 5);
            tiltRotX(-ny * 3.5);
            photoXs.forEach((fn) => fn(-nx * 9));
            photoYs.forEach((fn) => fn(-ny * 6));
            quoteX(nx * 18);
            quoteY(ny * 7);
            sheenXs.forEach((fn) => fn(nx * 22));
          };

          stageEl.addEventListener("pointermove", onMove, { passive: true });
          stageEl.addEventListener("pointerleave", resetTilt);
          cleanups.push(() => {
            resetHoverRef.current = null;
            stageEl.removeEventListener("pointermove", onMove);
            stageEl.removeEventListener("pointerleave", resetTilt);
          });
        }

        // 3D-tilt + радиальный блик --mx/--my на 4 карточках показателей
        const metricTilts = root.querySelectorAll<HTMLElement>("[data-natalia-metric-tilt]");
        metricTilts.forEach((card) => {
          const rotY = gsap.quickTo(card, "rotateY", { duration: 0.5, ease: "power3.out" });
          const rotX = gsap.quickTo(card, "rotateX", { duration: 0.5, ease: "power3.out" });
          const tz = gsap.quickTo(card, "z", { duration: 0.5, ease: "power3.out" });

          const onMove = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            const px = ((e.clientX - r.left) / r.width) * 100;
            const py = ((e.clientY - r.top) / r.height) * 100;
            card.style.setProperty("--mx", `${px.toFixed(1)}%`);
            card.style.setProperty("--my", `${py.toFixed(1)}%`);
            const nx = Math.max(-1, Math.min(1, px / 50 - 1));
            const ny = Math.max(-1, Math.min(1, py / 50 - 1));
            rotY(nx * 10);
            rotX(-ny * 9);
            tz(14);
          };
          const onLeave = () => {
            rotY(0);
            rotX(0);
            tz(0);
          };

          card.addEventListener("pointermove", onMove, { passive: true });
          card.addEventListener("pointerleave", onLeave);
          cleanups.push(() => {
            card.removeEventListener("pointermove", onMove);
            card.removeEventListener("pointerleave", onLeave);
          });
        });

        // Магнитная кнопка CTA (до 6px к курсору)
        const btn = ctaBtnRef.current;
        if (btn) {
          const btnX = gsap.quickTo(btn, "x", { duration: 0.45, ease: "power3.out" });
          const btnY = gsap.quickTo(btn, "y", { duration: 0.45, ease: "power3.out" });
          const onMove = (e: PointerEvent) => {
            const r = btn.getBoundingClientRect();
            const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
            const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
            btnX(Math.max(-6, Math.min(6, dx * 6)));
            btnY(Math.max(-6, Math.min(6, dy * 6)));
          };
          const onLeave = () => {
            btnX(0);
            btnY(0);
          };
          btn.addEventListener("pointermove", onMove, { passive: true });
          btn.addEventListener("pointerleave", onLeave);
          cleanups.push(() => {
            btn.removeEventListener("pointermove", onMove);
            btn.removeEventListener("pointerleave", onLeave);
          });
        }
      }

      return () => {
        cleanups.forEach((fn) => fn());
        ctx.revert();
      };
    });

    // === 2. Мобильная постановка (< 1024px): без WebGL и без sticky ===
    mm.add("(max-width: 1023px)", () => {
      const mRoot = mobileRootRef.current;
      if (!mRoot) return;

      const ctx = gsap.context(() => {
        const q = gsap.utils.selector(mRoot);

        gsap.fromTo(
          q("[data-mob-head]"),
          { y: 20, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.75,
            ease: "expo.out",
            scrollTrigger: { trigger: mRoot, start: "top 86%", once: true },
          },
        );

        // Деликатный внутренний параллакс фотографий 3:4 внутри каждого слайда
        const imgWrap = q("[data-mob-portrait-parallax]");
        if (imgWrap.length) {
          gsap.fromTo(
            imgWrap,
            { y: -12, scale: 1.05 },
            {
              y: 12,
              scale: 1.05,
              ease: "none",
              scrollTrigger: {
                trigger: q("[data-mob-portrait-card]"),
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }

        // Единый короткий вход сетки 2×2 карточек
        const metricGrid = q("[data-mob-metrics]");
        if (metricGrid.length) {
          gsap.fromTo(
            metricGrid,
            { y: 20, rotateX: 20, autoAlpha: 0, transformOrigin: "50% 100%" },
            {
              y: 0,
              rotateX: 0,
              autoAlpha: 1,
              duration: 0.65,
              ease: "expo.out",
              scrollTrigger: { trigger: metricGrid, start: "top 88%", once: true },
            },
          );
        }
      }, mRoot);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [reduced, applyTriptychTransforms]);

  const activePhoto = FOUNDER_TRIPTYCH[activePhotoIdx];
  const activeMobilePhoto = FOUNDER_TRIPTYCH[mobilePhotoIdx];

  return (
    <section
      ref={sectionRef}
      id="natalia"
      aria-labelledby="natalia-title"
      className="relative bg-[#081629] text-white"
    >
      {/* === ДЕСКТОПНАЯ 3D-СЦЕНА (≥ 1024px, без reduced-motion) === */}
      {!reduced && (
        <div ref={desktopRootRef} className="relative hidden h-[285svh] lg:block">
          <div
            ref={stickyStageRef}
            className="sticky top-0 h-svh overflow-x-clip overflow-y-hidden bg-[#081629]"
          >
            {/* L0: Глубокий сапфировый зал + 2 OKLCH-ореола + статичное зерно */}
            <SapphireBackdrop />

            {/* L1: Ленивый WebGL (или тихий SVG-откат при слабом GPU / ошибке / до входа) */}
            <div aria-hidden className="pointer-events-none absolute inset-0 z-[2]">
              {shouldMountWebgl ? (
                <FounderAtelierCanvas
                  progressRef={scrollProgressRef}
                  pointerRef={pointerRef}
                  inView={inView}
                  onFallback={handleWebglFallback}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-end overflow-hidden pr-[3%]">
                  <FounderAtelierFallbackSvg className="h-[min(86svh,760px)] w-[min(86svh,760px)] opacity-90" />
                </div>
              )}
            </div>

            {/* L3: БЕСШОВНЫЙ МОРФ 16:9 → 3:4 + ИНТЕРАКТИВНЫЙ 3D-ТРИПТИХ ИЗ 3 ЖИВЫХ ФОТО */}
            <div
              className="pointer-events-none absolute inset-0 z-[12]"
              style={{ perspective: "1500px" }}
            >
              <div
                ref={monolithRigRef}
                data-natalia-monolith-rig
                className="pointer-events-none absolute top-0 left-0 h-full w-full"
                style={{ transformStyle: "preserve-3d" }}
              >
                <div
                  data-natalia-monolith-orbit
                  className="pointer-events-none relative h-full w-full"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {/* preserve-3d узел БЕЗ overflow-hidden и БЕЗ will-change-transform (сохраняет честный 3D hit-testing в Blink) */}
                  <div
                    data-natalia-monolith-tilt
                    className="pointer-events-none relative h-full w-full"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    {/* Плоскость корпуса (z = +96px): внешний стеклянный контур Double-Bezel переднего слота */}
                    <div
                      data-natalia-monolith-bezel
                      aria-hidden
                      className="invisible pointer-events-none absolute -inset-1.5 rounded-[32px] border border-white/18 bg-white/[0.05]"
                      style={{
                        transform: "translateZ(96px) scale(0.936)",
                        boxShadow:
                          "0 40px 100px -24px rgba(2, 9, 20, 0.76), inset 0 1px 0 rgba(255, 244, 220, 0.36)",
                      }}
                    />

                    {/* 3 пространственные карточки триптиха: rel=0 (z=0), rel=1 (левое крыло z=-44), rel=2 (правое крыло z=-72) */}
                    {FOUNDER_TRIPTYCH.map((photo) => {
                      const rel = (photo.idx - activePhotoIdx + 3) % 3;
                      const isFront = rel === 0;
                      const isPrimaryCard = photo.idx === 0;

                      return (
                        <div
                          key={photo.num}
                          ref={(node) => {
                            triptychCardRefs.current[photo.idx] = node;
                          }}
                          data-triptych-card={photo.idx}
                          role={!isFront ? "button" : undefined}
                          tabIndex={!isFront ? 0 : -1}
                          aria-label={!isFront ? `Показать фото ${photo.wingLabel}` : undefined}
                          onClick={!isFront ? () => selectDesktopPhoto(photo.idx) : undefined}
                          onKeyDown={
                            !isFront
                              ? (e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    selectDesktopPhoto(photo.idx);
                                  }
                                }
                              : undefined
                          }
                          onPointerEnter={!isFront ? () => handleWingHover(photo.idx) : undefined}
                          onPointerLeave={!isFront ? () => handleWingHover(null) : undefined}
                          className={`group/wing absolute inset-0 h-full w-full will-change-transform ${
                            !isFront
                              ? "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#E6C18A]"
                              : ""
                          }`}
                          style={isPrimaryCard ? INITIAL_PRIMARY_CARD_STYLE : INITIAL_WING_CARD_STYLE}
                        >
                          {/* Внутренняя фото-рамка с overflow-hidden */}
                          <div
                            data-natalia-monolith-frame={isPrimaryCard ? "" : undefined}
                            className={`relative h-full w-full overflow-hidden bg-[#0c1b33] ${
                              isPrimaryCard
                                ? "rounded-none"
                                : "rounded-[24px] shadow-[0_32px_72px_-20px_rgba(2,9,20,0.82)]"
                            }`}
                          >
                            <div
                              data-natalia-photo-scroll={isPrimaryCard ? "" : undefined}
                              className={`h-full w-full ${
                                isPrimaryCard ? "" : "scale-[1.05]"
                              }`}
                            >
                              <div
                                data-natalia-photo-hover
                                className="h-full w-full"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element -- бесшовный морф 16:9→3:4 и 3D-триптих с учётом basePath */}
                                <img
                                  src={asset(photo.desktopSrc)}
                                  alt={photo.alt}
                                  width={photo.desktopWidth}
                                  height={photo.desktopHeight}
                                  loading={isPrimaryCard ? "eager" : "lazy"}
                                  decoding={isPrimaryCard ? "sync" : "async"}
                                  fetchPriority={isPrimaryCard ? "high" : "auto"}
                                  draggable={false}
                                  className={`h-full w-full object-cover ${photo.desktopObjectPos}`}
                                />
                              </div>
                            </div>

                            {/* Стартовые полноэкранные вуаль и виньетка только на главном кадре 01 (растворяются к p = 0.32) */}
                            {isPrimaryCard && (
                              <>
                                <div
                                  data-natalia-hero-scrim
                                  aria-hidden
                                  className="pointer-events-none absolute inset-0"
                                  style={{
                                    background:
                                      "linear-gradient(90deg, rgba(8,22,41,0) 0%, rgba(8,22,41,0.05) 34%, rgba(8,22,41,0.68) 62%, rgba(8,22,41,0.88) 100%)",
                                  }}
                                />
                                <div
                                  data-natalia-hero-vignette
                                  aria-hidden
                                  className="pointer-events-none absolute inset-0"
                                  style={{
                                    background:
                                      "radial-gradient(120% 92% at 28% 42%, rgba(8,22,41,0) 48%, rgba(8,22,41,0.52) 100%)",
                                  }}
                                />
                              </>
                            )}

                            {/* Тонкий внутренний кант и нижний сапфировый градиент карточки */}
                            <div
                              data-natalia-monolith-bezel={isPrimaryCard ? "" : undefined}
                              aria-hidden
                              className={`pointer-events-none absolute inset-0 rounded-[24px] ring-1 ring-inset ${
                                isPrimaryCard ? "invisible ring-white/14" : "ring-white/18"
                              }`}
                            />
                            <div
                              data-natalia-card-scrim={isPrimaryCard ? "" : undefined}
                              aria-hidden
                              className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#081629]/80 via-[#081629]/24 to-transparent"
                            />

                            {/* Номерной маркер на выступающем углу неактивного крыла веера */}
                            {!isFront && (
                              <span
                                aria-hidden
                                className={`pointer-events-none absolute top-3.5 inline-flex items-center rounded-full border border-white/22 bg-[#081629]/78 px-2 py-0.5 text-[10.5px] font-semibold tracking-[0.08em] tabular-nums text-white/80 transition-colors duration-200 group-hover/wing:border-[#E6C18A]/55 group-hover/wing:text-[#E6C18A] ${
                                  rel === 1 ? "left-3.5" : "right-3.5"
                                }`}
                              >
                                {photo.num}
                              </span>
                            )}

                            {/* Подвижный диагональный блик стекла (компактный размер без переполнения GPU-тайлов на 1440×900) */}
                            <div
                              data-natalia-glass-sheen
                              aria-hidden
                              className="pointer-events-none absolute inset-y-0 -left-[25%] w-[150%] opacity-60"
                              style={{
                                background:
                                  "linear-gradient(112deg, rgba(255,255,255,0) 36%, rgba(255,244,220,0.16) 49%, rgba(255,255,255,0.04) 54%, rgba(255,255,255,0) 64%)",
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}

                    {/* Парящая капсула-селектор 01 · 02 · 03 (top-3.5 left-3.5, translateZ(36px)) */}
                    <div
                      ref={triptychPillRef}
                      role="group"
                      aria-label="Фотографии Наталии"
                      className="absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-1 rounded-full px-1.5 py-1"
                      style={INITIAL_PILL_STYLE}
                    >
                      <div className="inline-flex items-center gap-0.5">
                        {FOUNDER_TRIPTYCH.map((photo) => {
                          const isCurrent = activePhotoIdx === photo.idx;
                          return (
                            <button
                              key={photo.num}
                              type="button"
                              aria-pressed={isCurrent}
                              aria-label={`Кадр ${photo.wingLabel}`}
                              onClick={() => selectDesktopPhoto(photo.idx)}
                              className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[11px] font-semibold tracking-[0.06em] tabular-nums transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C18A] ${
                                isCurrent
                                  ? "bg-[#E6C18A]/18 text-[#E6C18A] ring-1 ring-[#E6C18A]/45"
                                  : "text-white/60 hover:bg-white/10 hover:text-white"
                              }`}
                            >
                              {isCurrent && (
                                <span
                                  aria-hidden
                                  className="size-1 shrink-0 rounded-full bg-[#E6C18A]"
                                />
                              )}
                              <span>{photo.num}</span>
                            </button>
                          );
                        })}
                      </div>

                      <span aria-hidden className="mx-0.5 h-3.5 w-px bg-white/16" />

                      <span className="px-1 text-[11.5px] font-medium tracking-[0.01em] whitespace-nowrap text-white/90">
                        {activePhoto.caption}
                      </span>

                      <button
                        type="button"
                        aria-label="Следующая фотография Наталии"
                        onClick={cycleDesktopPhoto}
                        className="ml-0.5 grid size-6 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 text-[12px] leading-none text-[#E6C18A] transition-all duration-200 hover:bg-[#E6C18A] hover:text-[#081629] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C18A] active:scale-95"
                      >
                        →
                      </button>
                    </div>

                    {/* Плоскость цитаты (z = +52px): неизменная цитата ТЗ внизу справа */}
                    <div
                      data-natalia-quote
                      className="invisible pointer-events-none absolute -right-5 bottom-6 z-20 w-[min(92%,386px)] [@media(max-height:800px)]:bottom-4"
                      style={{ transform: "translateZ(52px)" }}
                    >
                      <div data-natalia-quote-hover className="will-change-transform">
                        <figure
                          className="relative overflow-hidden rounded-[20px] px-5 py-4 [@media(max-height:800px)]:px-4 [@media(max-height:800px)]:py-3"
                          style={{
                            background:
                              "linear-gradient(155deg, rgba(16, 36, 64, 0.9) 0%, rgba(7, 19, 36, 0.95) 100%)",
                            border: "1px solid rgba(255, 244, 220, 0.25)",
                            boxShadow:
                              "0 26px 56px -18px rgba(2, 9, 20, 0.8), inset 0 1px 0 rgba(255, 244, 220, 0.28)",
                          }}
                        >
                          <div
                            ref={quoteSheenRef}
                            data-natalia-quote-sheen
                            aria-hidden
                            className="pointer-events-none absolute -inset-y-8 left-0 w-2/3 will-change-transform"
                            style={{
                              background:
                                "linear-gradient(108deg, rgba(255,244,220,0) 0%, rgba(255,244,220,0.22) 50%, rgba(255,244,220,0) 100%)",
                            }}
                          />
                          <blockquote className="relative text-[14.5px] font-medium leading-[1.42] text-white [@media(max-height:800px)]:text-[13.5px]">
                            {QUOTE}
                          </blockquote>
                          <figcaption className="relative mt-2 flex items-center gap-2 text-[12px] font-medium text-[#E6C18A]">
                            <span aria-hidden className="inline-block h-px w-4 bg-[#E6C18A]/75" />
                            <span>{QUOTE_AUTHOR}</span>
                          </figcaption>
                        </figure>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* L4: Стартовый полноэкранный титр справа (полностью уходит в 0.07–0.21) */}
            <div
              ref={heroQuoteRef}
              aria-hidden="false"
              className="pointer-events-none absolute inset-0 z-[20] flex items-center px-[var(--gutter)] pt-[var(--header-h)]"
              style={{ perspective: "1400px" }}
            >
              <div className="mx-auto grid w-full max-w-[1520px] grid-cols-12">
                <div
                  data-natalia-hero-quote
                  className="col-span-6 col-start-7 flex flex-col items-start text-left will-change-transform"
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#E6C18A]/35 bg-[#081629]/55 px-3.5 py-1.5 text-[11.5px] font-semibold tracking-[0.16em] text-[#E6C18A] uppercase backdrop-blur-sm">
                    <span className="size-1.5 rounded-full bg-[#E6C18A]" />
                    {EYEBROW}
                  </span>
                  <blockquote
                    aria-label={QUOTE}
                    className="display relative mt-5 text-[clamp(2.05rem,3.3vw,3.35rem)] font-medium leading-[1.12] tracking-[-0.03em] text-white drop-shadow-[0_10px_36px_rgba(2,9,20,0.52)]"
                  >
                    <span aria-hidden>
                      {QUOTE_TOKENS.map((token, tIdx) =>
                        token.isSpace ? (
                          <span key={`sp-${tIdx}`}>
                            {token.chars.map(({ ch, idx }) => (
                              <span key={idx} className={idx < typedChars ? "opacity-100" : "opacity-0"}>
                                {ch}
                              </span>
                            ))}
                          </span>
                        ) : (
                          <span key={`w-${tIdx}`} className="inline-block whitespace-nowrap">
                            {token.chars.map(({ ch, idx }) => (
                              <span key={idx}>
                                {caretVisible && typedChars === 0 && idx === 0 && (
                                  <span className="relative inline-block w-0 align-baseline">
                                    <span className="animate-type-caret absolute bottom-[0.04em] left-0 h-[0.86em] w-[2px] rounded-full bg-[#E6C18A] shadow-[0_0_12px_rgba(230,193,138,0.65)]" />
                                  </span>
                                )}
                                <span className={idx < typedChars ? "opacity-100" : "opacity-0"}>{ch}</span>
                                {caretVisible && idx === typedChars - 1 && (
                                  <span className="relative inline-block w-0 align-baseline">
                                    <span className="animate-type-caret absolute bottom-[0.04em] left-[2px] h-[0.86em] w-[2px] rounded-full bg-[#E6C18A] shadow-[0_0_12px_rgba(230,193,138,0.65)]" />
                                  </span>
                                )}
                              </span>
                            ))}
                          </span>
                        ),
                      )}
                    </span>
                  </blockquote>
                  <p className="mt-5 text-[15px] font-medium tracking-[0.01em] text-[#E6C18A]">
                    {QUOTE_AUTHOR_HERO}
                  </p>
                  <p className="mt-7 flex items-center gap-2.5 text-[11.5px] font-semibold tracking-[0.16em] text-white/85 uppercase">
                    <span>Листайте дальше</span>
                    <span aria-hidden className="animate-scroll-chevron inline-block">
                      ↓
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Сетка целевого слота монолита (col 1–5) + L5: Правая колонка рассказа, 4 карточек и CTA (col 7–12) */}
            <div className="pointer-events-none relative z-[15] flex h-full items-center px-[var(--gutter)] pt-[calc(var(--header-h)+10px)] pb-6 [@media(max-height:800px)]:pt-[calc(var(--header-h)+6px)] [@media(max-height:800px)]:pb-4">
              <div className="mx-auto grid w-full max-w-[1520px] grid-cols-12 items-center gap-x-8 xl:gap-x-10">
                {/* Невидимый геометрический якорь для точной стыковки 3D-монолита с запасом слева под левое крыло веера */}
                <div className="pointer-events-none col-span-5 col-start-1 flex items-center justify-start">
                  <div
                    ref={monolithSlotRef}
                    aria-hidden
                    className="h-[min(74svh,650px)] w-[clamp(320px,33vw,468px)] lg:ml-7 xl:ml-9 [@media(max-height:800px)]:h-[min(72svh,528px)]"
                  />
                </div>

                {/* L5: Правая колонка рассказа + 4 объёмные карточки + CTA */}
                <div
                  ref={rightColRef}
                  className="pointer-events-none col-span-6 col-start-7 pl-2 xl:pl-6"
                  style={{ perspective: "1200px" }}
                >
                  <div data-natalia-story-head className="invisible will-change-transform">
                    <p className="flex items-center gap-2.5 text-[11.5px] font-semibold tracking-[0.16em] text-[#E6C18A] uppercase">
                      <span aria-hidden className="size-1.5 rounded-full bg-[#E6C18A]" />
                      {EYEBROW}
                    </p>
                    <h2
                      id={!reduced && isDesktop ? "natalia-title" : undefined}
                      className="display mt-2.5 text-[clamp(2.1rem,3.3vw,3.35rem)] font-medium leading-[1.06] tracking-[-0.03em] text-white [@media(max-height:800px)]:mt-1.5 [@media(max-height:800px)]:text-[clamp(1.85rem,2.7vw,2.55rem)]"
                    >
                      {TITLE}
                    </h2>
                    <div
                      data-natalia-gold-line
                      aria-hidden
                      className="mt-3 h-px w-20 bg-gradient-to-r from-[#E6C18A] to-[#4CA9CF]/40 [@media(max-height:800px)]:mt-2"
                    />
                    <p className="mt-3.5 max-w-[60ch] text-[clamp(15.5px,1.2vw,18px)] font-semibold leading-[1.45] tracking-[-0.015em] text-[#F2F6FB] [@media(max-height:800px)]:mt-2.5 [@media(max-height:800px)]:text-[15px] [@media(max-height:800px)]:leading-[1.38]">
                      {LEAD}
                    </p>
                  </div>

                  <div className="mt-3.5 max-w-[60ch] space-y-2.5 text-[14.5px] leading-[1.56] text-[#C6D4E6] xl:text-[15px] [@media(max-height:800px)]:mt-2 [@media(max-height:800px)]:space-y-1.5 [@media(max-height:800px)]:text-[13.25px] [@media(max-height:800px)]:leading-[1.44]">
                    {STORY_PARAGRAPHS.map((paragraph) => (
                      <p key={paragraph} data-natalia-story-p className="invisible will-change-transform">
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  {/* 4 Double-Bezel карточки показателей всегда в 1 ряд на ≥1024px */}
                  <dl
                    className="mt-4.5 grid grid-cols-4 gap-2.5 xl:gap-3 [@media(max-height:800px)]:mt-3 [@media(max-height:800px)]:gap-2"
                    style={{ perspective: "1000px" }}
                  >
                    {METRICS.map((m) => (
                      <div
                        key={m.label}
                        data-natalia-metric-scroll
                        className="invisible will-change-transform"
                        style={{ transformStyle: "preserve-3d" }}
                      >
                        <div
                          data-natalia-metric-tilt
                          className="group relative h-full rounded-[18px] bg-white/[0.045] p-1 ring-1 ring-white/12 transition-colors duration-300 hover:ring-[#E6C18A]/35 [@media(max-height:800px)]:rounded-[15px]"
                          style={{ transformStyle: "preserve-3d" }}
                        >
                          <div
                            className="relative flex h-full flex-col overflow-hidden rounded-[14px] px-3 py-2.5 xl:px-3.5 xl:py-3 [@media(max-height:800px)]:rounded-[11px] [@media(max-height:800px)]:px-2.5 [@media(max-height:800px)]:py-2"
                            style={{
                              background:
                                "linear-gradient(160deg, rgba(255, 255, 255, 0.09) 0%, rgba(10, 24, 46, 0.78) 100%)",
                              boxShadow: "inset 0 1px 0 rgba(255, 244, 220, 0.22)",
                            }}
                          >
                            <div
                              aria-hidden
                              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                              style={{
                                background:
                                  "radial-gradient(200px circle at var(--mx, 50%) var(--my, 50%), rgba(243, 212, 160, 0.18), transparent 72%)",
                              }}
                            />
                            <span
                              aria-hidden
                              className="relative block h-px w-full origin-left scale-x-[0.18] bg-[#E6C18A] transition-transform duration-500 ease-[var(--ease-expo)] group-hover:scale-x-100"
                            />
                            <dt className="relative mt-2 text-[clamp(1.1rem,1.45vw,1.46rem)] font-semibold leading-tight tracking-[-0.03em] tabular-nums text-white transition-colors duration-300 group-hover:text-[#F3D8AC] [@media(max-height:800px)]:mt-1.5 [@media(max-height:800px)]:text-[clamp(1.02rem,1.28vw,1.24rem)]">
                              {m.value}
                            </dt>
                            <dd className="relative mt-1 text-[11.5px] leading-snug text-[#9BB0C9] xl:text-[12px] [@media(max-height:800px)]:text-[11px]">
                              {m.label}
                            </dd>
                          </div>
                        </div>
                      </div>
                    ))}
                  </dl>

                  <div
                    data-natalia-cta
                    className="invisible mt-5 [@media(max-height:800px)]:mt-3.5"
                  >
                    <FounderCtaButton buttonRef={ctaBtnRef} />
                  </div>
                </div>
              </div>
            </div>

            {/* L6: Минималистичная шкала прогресса сцены (01 / 02) */}
            <div
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-[max(12px,1.4vw)] z-30 hidden -translate-y-1/2 flex-col items-center gap-2.5 xl:flex"
            >
              <span
                ref={phaseLabelRef}
                className="text-[10.5px] font-semibold tracking-[0.14em] tabular-nums text-[#E6C18A]"
              >
                01
              </span>
              <div className="relative h-[88px] w-[2px] overflow-hidden rounded-full bg-white/14">
                <div
                  ref={progressBarRef}
                  className="h-full w-full origin-top rounded-full bg-gradient-to-b from-[#E6C18A] to-[#4CA9CF]"
                  style={{ transform: "scaleY(0.02)" }}
                />
              </div>
              <span className="text-[10.5px] font-medium tracking-[0.14em] tabular-nums text-white/45">
                02
              </span>
            </div>
          </div>
        </div>
      )}

      {/* === МОБИЛЬНАЯ ВЕРСИЯ (< 1024px) И REDUCED-MOTION (свайп/тап-галерея из 3 реальных фото 3:4) === */}
      <div
        ref={mobileRootRef}
        className={`relative isolate overflow-hidden bg-[#081629] px-[var(--gutter)] pt-24 pb-16 md:py-24 ${
          reduced ? "block" : "lg:hidden"
        }`}
      >
        <SapphireBackdrop />

        <FounderAtelierFallbackSvg
          className={`absolute -top-20 -right-28 z-[1] h-[420px] w-[420px] md:h-[620px] md:w-[620px] ${
            reduced ? "opacity-25 lg:opacity-90" : "opacity-65"
          }`}
        />

        <div className="relative z-10 mx-auto max-w-[1520px]">
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-6">
            {/* 1. Надзаголовок + H2 + золотая линия + лид */}
            <div
              data-mob-head={!reduced ? "" : undefined}
              className="lg:col-span-6 lg:col-start-7 lg:row-start-1"
            >
              <p className="flex items-center gap-2.5 text-[11.5px] font-semibold tracking-[0.16em] text-[#E6C18A] uppercase">
                <span aria-hidden className="size-1.5 rounded-full bg-[#E6C18A]" />
                {EYEBROW}
              </p>
              <h2
                id={reduced || !isDesktop ? "natalia-title" : undefined}
                className="display mt-3 max-w-[16ch] text-[clamp(2.15rem,4.2vw,3.45rem)] font-medium leading-[1.06] tracking-[-0.03em] text-white"
              >
                {TITLE}
              </h2>
              <div
                aria-hidden
                className="mt-4 h-px w-20 bg-gradient-to-r from-[#E6C18A] to-[#4CA9CF]/40"
              />
              <p className="mt-5 max-w-[60ch] text-[17.5px] font-semibold leading-[1.48] tracking-[-0.015em] text-[#F2F6FB] md:text-[18.5px]">
                {LEAD}
              </p>
            </div>

            {/* 2. Double-Bezel галерея 3:4 из 3 реальных фото с переключателем 01 · 02 · 03 и неизменной цитатой */}
            <div className="lg:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1">
              <div
                data-mob-portrait-card={!reduced ? "" : undefined}
                className="rounded-[32px] border border-white/18 bg-white/[0.05] p-2"
                style={{
                  boxShadow:
                    "0 36px 84px -24px rgba(2, 9, 20, 0.72), inset 0 1px 0 rgba(255, 244, 220, 0.34)",
                }}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[24px] bg-[#0c1b33]">
                  {/* Горизонтальная свайп-лента из 3 реальных кадров 3:4 */}
                  <div
                    ref={mobileTrackRef}
                    onScroll={handleMobileTrackScroll}
                    className={`flex h-full w-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                      reduced ? "" : "scroll-smooth"
                    }`}
                  >
                    {FOUNDER_TRIPTYCH.map((photo) => (
                      <div
                        key={photo.num}
                        className="relative h-full w-full shrink-0 snap-center snap-always overflow-hidden bg-[#0c1b33]"
                      >
                        <div
                          data-mob-portrait-parallax={!reduced ? "" : undefined}
                          className="h-full w-full will-change-transform"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element -- реальные портреты 3:4 в свайп-галерее с поддержкой basePath */}
                          <img
                            src={asset(photo.mobileSrc)}
                            srcSet={
                              photo.mobileSrc640
                                ? `${asset(photo.mobileSrc640)} 640w, ${asset(photo.mobileSrc)} 960w`
                                : undefined
                            }
                            sizes={photo.mobileSrc640 ? "(min-width: 1024px) 40vw, 94vw" : undefined}
                            alt={photo.alt}
                            width={photo.mobileWidth}
                            height={photo.mobileHeight}
                            loading={photo.idx === 0 ? "eager" : "lazy"}
                            decoding="async"
                            draggable={false}
                            className={`h-full w-full object-cover ${photo.mobileObjectPos}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Верхний переключатель 01 · 02 · 03 (тач-цели ≥ 44×44px) + подпись сюжета */}
                  <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
                    <div
                      role="group"
                      aria-label="Фотографии Наталии"
                      className="pointer-events-auto inline-flex items-center rounded-full p-0.5"
                      style={{
                        background:
                          "linear-gradient(155deg, rgba(14, 32, 58, 0.86) 0%, rgba(7, 19, 36, 0.92) 100%)",
                        border: "1px solid rgba(255, 244, 220, 0.22)",
                        boxShadow: "0 12px 28px -10px rgba(2, 9, 20, 0.72)",
                      }}
                    >
                      {FOUNDER_TRIPTYCH.map((photo) => {
                        const isCurrent = mobilePhotoIdx === photo.idx;
                        return (
                          <button
                            key={photo.num}
                            type="button"
                            aria-pressed={isCurrent}
                            aria-label={`Кадр ${photo.wingLabel}`}
                            onClick={() => selectMobilePhoto(photo.idx)}
                            className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-full px-2.5 text-[12px] font-semibold tracking-[0.06em] tabular-nums transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C18A] ${
                              isCurrent
                                ? "bg-[#E6C18A]/20 text-[#E6C18A] ring-1 ring-[#E6C18A]/45"
                                : "text-white/65 hover:text-white"
                            }`}
                          >
                            {isCurrent && (
                              <span aria-hidden className="size-1 rounded-full bg-[#E6C18A]" />
                            )}
                            <span>{photo.num}</span>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      aria-label={`Следующий кадр (сейчас: ${activeMobilePhoto.caption})`}
                      onClick={() =>
                        selectMobilePhoto(((mobilePhotoIdx + 1) % 3) as PhotoIdx)
                      }
                      className="pointer-events-auto inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[12px] font-medium text-white/90 transition-colors hover:text-[#E6C18A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C18A] active:scale-[0.98]"
                      style={{
                        background:
                          "linear-gradient(155deg, rgba(14, 32, 58, 0.86) 0%, rgba(7, 19, 36, 0.92) 100%)",
                        border: "1px solid rgba(255, 244, 220, 0.2)",
                        boxShadow: "0 12px 28px -10px rgba(2, 9, 20, 0.72)",
                      }}
                    >
                      <span className="truncate">{activeMobilePhoto.caption}</span>
                      <span aria-hidden className="text-[#E6C18A]">
                        →
                      </span>
                    </button>
                  </div>

                  {/* Нижний сапфировый градиент и неизменная цитата ТЗ */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-t from-[#081629]/82 via-[#081629]/28 to-transparent"
                  />
                  <figure
                    className="pointer-events-none absolute inset-x-3 bottom-3 z-20 overflow-hidden rounded-[18px] px-4 py-3.5"
                    style={{
                      background:
                        "linear-gradient(155deg, rgba(16, 36, 64, 0.88) 0%, rgba(7, 19, 36, 0.94) 100%)",
                      border: "1px solid rgba(255, 244, 220, 0.24)",
                      boxShadow: "inset 0 1px 0 rgba(255, 244, 220, 0.24)",
                    }}
                  >
                    <blockquote className="text-[14.5px] font-medium leading-[1.42] text-white">
                      {QUOTE}
                    </blockquote>
                    <figcaption className="mt-2 flex items-center gap-2 text-[12px] font-medium text-[#E6C18A]">
                      <span aria-hidden className="inline-block h-px w-4 bg-[#E6C18A]/75" />
                      <span>{QUOTE_AUTHOR}</span>
                    </figcaption>
                  </figure>
                </div>
              </div>
            </div>

            {/* 3. Три абзаца рассказа */}
            <div className="max-w-[60ch] space-y-4 text-[15.5px] leading-[1.64] text-[#C6D4E6] md:text-[16px] lg:col-span-6 lg:col-start-7 lg:row-start-2">
              {STORY_PARAGRAPHS.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}

              {/* 4. Сетка 2×2 Double-Bezel показателей */}
              <div
                data-mob-metrics={!reduced ? "" : undefined}
                style={{ perspective: "900px" }}
                className="pt-4 lg:pt-2"
              >
                <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                  {METRICS.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-[20px] bg-white/[0.045] p-1 ring-1 ring-white/12"
                    >
                      <div
                        className="flex h-full flex-col rounded-[16px] px-3.5 py-3.5"
                        style={{
                          background:
                            "linear-gradient(160deg, rgba(255, 255, 255, 0.09) 0%, rgba(10, 24, 46, 0.76) 100%)",
                          boxShadow: "inset 0 1px 0 rgba(255, 244, 220, 0.22)",
                        }}
                      >
                        <span aria-hidden className="block h-px w-[18px] bg-[#E6C18A]" />
                        <dt className="mt-2.5 text-[clamp(1.25rem,4.5vw,1.52rem)] font-semibold leading-tight tracking-[-0.03em] tabular-nums text-white lg:text-[clamp(1.2rem,1.55vw,1.5rem)]">
                          {m.value}
                        </dt>
                        <dd className="mt-1 text-[12.5px] leading-snug text-[#9BB0C9]">
                          {m.label}
                        </dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>

              {/* 5. Белая кнопка CTA */}
              <div className="pt-4">
                <FounderCtaButton fullWidthMobile />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
