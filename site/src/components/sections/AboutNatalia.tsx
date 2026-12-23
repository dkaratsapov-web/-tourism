"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FounderAtelierFallbackSvg } from "@/components/motion/FounderAtelierFallbackSvg";
import { Photo } from "@/components/ui/Media";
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
const QUOTE_AUTHOR = "Наталия, основательница Fashion Tours";
const QUOTE_AUTHOR_HERO = "Наталия · основательница Fashion Tours";
const CTA_LABEL = "Обсудить путешествие";

const METRICS = [
  { value: "15 лет", label: "В туризме", fanY: -8 },
  { value: "2 года", label: "Работы в авиации", fanY: -3 },
  { value: "3 года", label: "Жизни в Турции", fanY: 3 },
  { value: "Десятки стран", label: "Посетила лично", fanY: 8 },
] as const;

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
      onClick={() => openLeadDialog()}
      className={`group inline-flex h-[52px] cursor-pointer items-center justify-between gap-4 rounded-full bg-white pl-6 pr-2 text-[14.5px] font-medium text-[#0F1E36] shadow-[0_18px_40px_-14px_rgba(2,9,20,0.62)] transition-colors duration-300 ease-[var(--ease-expo)] hover:bg-[#F5E3C6] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#E6C18A] active:scale-[0.98] [@media(max-height:780px)]:h-12 [@media(max-height:780px)]:text-[14px] ${
        fullWidthMobile ? "w-full sm:w-auto sm:justify-start" : ""
      } ${className}`}
    >
      <span>{CTA_LABEL}</span>
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-full bg-[#0F1E36] text-[15px] text-white transition-transform duration-300 ease-[var(--ease-expo)] group-hover:translate-x-0.5 [@media(max-height:780px)]:size-8"
      >
        →
      </span>
    </button>
  );
}

/**
 * Блок 07 · Знакомство с основательницей (3D-версия по docs/concept/about-natalia-3d-spec.md):
 * — На ПК (≥ 1024px, без reduced-motion): сапфировый 3D-зал #081629 с ленивой WebGL армиллярной
 *   сферой (FounderAtelierCanvas), CSS sticky h-[290svh] и сквозным таймлайном 0.00 → 1.00.
 *   Портрет реализован по Плану Б (однослойный founder-wide-cinema.webp внутри Double-Bezel
 *   preserve-3d монолита с внутренним параллаксом, бликом стекла и вынесенной на +52px плашкой цитаты).
 * — На мобильных (< 1024px): единая сапфировая эстетика, нативный скролл без WebGL и sticky,
 *   вертикальный портрет 3:4 (founder-preview) с лёгким параллаксом и сетка показателей 2×2.
 * — При prefers-reduced-motion: статичная сапфировая 2-колоночная композиция (ПК) / стек (моб.).
 */
export function AboutNatalia() {
  const sectionRef = useRef<HTMLElement>(null);
  const desktopRootRef = useRef<HTMLDivElement>(null);
  const mobileRootRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const phaseLabelRef = useRef<HTMLSpanElement>(null);
  const heroQuoteRef = useRef<HTMLDivElement>(null);
  const monolithStageRef = useRef<HTMLDivElement>(null);
  const ctaBtnRef = useRef<HTMLButtonElement>(null);

  // Мутабельные ref для 60 fps WebGL и интерактивов — 0 React ререндеров в скролле/движении мыши.
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const hoverEnabledRef = useRef(false);

  const reduced = useReducedMotion();
  const isDesktop = useIsDesktop();
  const isLowEnd = useIsLowEndDevice();

  const [nearView, setNearView] = useState(false);
  const [inView, setInView] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const handleWebglFallback = useCallback(() => {
    setWebglFailed(true);
  }, []);

  const shouldMountWebgl = isDesktop && !reduced && !isLowEnd && nearView && !webglFailed;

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

  // Десктопная 3D скролл-сцена (≥ 1024px) и отдельная мобильная постановка (< 1024px).
  useEffect(() => {
    if (reduced) return;

    const mm = gsap.matchMedia();

    // === 1. ПК: 3D скролл-таймлайн 0.00 → 1.00 (scrub: 0.65, CSS sticky h-[290svh]) ===
    mm.add("(min-width: 1024px)", () => {
      const root = desktopRootRef.current;
      if (!root) return;

      const ctx = gsap.context(() => {
        const q = gsap.utils.selector(root);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.65,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              scrollProgressRef.current = p;
              hoverEnabledRef.current = p >= 0.48;

              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleY(${Math.max(0.02, p)})`;
              }
              if (phaseLabelRef.current) {
                phaseLabelRef.current.textContent = p >= 0.42 ? "02" : "01";
              }
              if (heroQuoteRef.current) {
                heroQuoteRef.current.setAttribute("aria-hidden", p > 0.24 ? "true" : "false");
              }
            },
          },
        });

        // Бит 1 (0.00 – 0.14): лёгкое дыхание широкоформатного кадра у моря (Hold)
        tl.fromTo(
          q("[data-natalia-l2-img]"),
          { scale: 1.05 },
          { scale: 1.01, duration: 0.14, ease: "none" },
          0,
        );

        // Бит 2 (0.12 – 0.28): стартовый титр и правый вуаль улетают вверх и в глубину
        tl.fromTo(
          q("[data-natalia-hero-quote]"),
          { y: 0, z: 0, scale: 1, autoAlpha: 1 },
          { y: -44, z: -80, scale: 0.95, autoAlpha: 0, duration: 0.16, ease: "power3.in" },
          0.12,
        ).fromTo(
          q("[data-natalia-hero-scrim]"),
          { opacity: 1 },
          { opacity: 0, duration: 0.18, ease: "power3.inOut" },
          0.12,
        );

        // Бит 3A (0.18 – 0.50): полноэкранный слой L2 отлетает в глубину и растворяется
        tl.fromTo(
          q("[data-natalia-l2]"),
          { scale: 1, z: 0, autoAlpha: 1 },
          { scale: 1.16, z: -240, autoAlpha: 0, duration: 0.32, ease: "power3.inOut" },
          0.18,
        );

        // Бит 3B (0.16 – 0.58): посадка 3D Double-Bezel монолита (План Б)
        // ВАЖНО: opacity меняем только на внутренних плоскостях, не на самом preserve-3d родителе.
        tl.fromTo(
          q("[data-natalia-monolith-fade]"),
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.08, ease: "power2.out" },
          0.16,
        )
          .fromTo(
            q("[data-natalia-monolith-scroll]"),
            { rotateY: -22, rotateX: 8, z: 150, scale: 1.14 },
            { rotateY: 7, rotateX: -2, z: 0, scale: 1, duration: 0.38, ease: "power3.inOut" },
            0.18,
          )
          .fromTo(
            q("[data-natalia-photo-scroll]"),
            { x: 14 },
            { x: -10, duration: 0.38, ease: "power3.inOut" },
            0.18,
          )
          .fromTo(
            q("[data-natalia-quote]"),
            { z: 18, autoAlpha: 0 },
            { z: 52, autoAlpha: 1, duration: 0.14, ease: "expo.out" },
            0.44,
          )
          .fromTo(
            q("[data-natalia-quote-sheen]"),
            { xPercent: -120 },
            { xPercent: 140, duration: 0.16, ease: "power2.inOut" },
            0.46,
          );

        // Бит 4A (0.42 – 0.56): надзаголовок, H2, золотая линия и жирный лид
        tl.fromTo(
          q("[data-natalia-story-head]"),
          { y: 28, z: -60, rotateX: 12, autoAlpha: 0, transformOrigin: "50% 100%" },
          { y: 0, z: 0, rotateX: 0, autoAlpha: 1, duration: 0.14, ease: "expo.out" },
          0.42,
        ).fromTo(
          q("[data-natalia-gold-line]"),
          { scaleX: 0, transformOrigin: "left center" },
          { scaleX: 1, duration: 0.12, ease: "expo.out" },
          0.44,
        );

        // Бит 4B (0.50 – 0.68): 3 абзаца рассказа вылетают справа
        tl.fromTo(
          q("[data-natalia-story-p]"),
          { x: 36, z: -40, rotateY: -7, autoAlpha: 0 },
          {
            x: 0,
            z: 0,
            rotateY: 0,
            autoAlpha: 1,
            duration: 0.08,
            stagger: 0.05,
            ease: "expo.out",
          },
          0.5,
        );

        // Бит 5 (0.60 – 0.80): веерный 3D-вход 4 карточек показателей
        const metricNodes = q("[data-natalia-metric-scroll]");
        metricNodes.forEach((node, idx) => {
          const fanY = METRICS[idx]?.fanY ?? 0;
          tl.fromTo(
            node,
            {
              rotateX: 34,
              rotateY: fanY,
              y: 42,
              z: -80,
              scale: 0.92,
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
            0.6 + idx * 0.045,
          );
        });

        // Бит 6 (0.74 – 0.84): кнопка CTA
        tl.fromTo(
          q("[data-natalia-cta]"),
          { y: 22, z: -24, autoAlpha: 0 },
          { y: 0, z: 0, autoAlpha: 1, duration: 0.1, ease: "expo.out" },
          0.74,
        );

        // Бит 7 (0.84 – 1.00): зона покоя (Hold) — без .set autoAlpha: 0 для идеального реверса!
        tl.to({}, { duration: 0.16 }, 0.84);
      }, root);

      // Отслеживание позиции курсора для параллакса WebGL-камеры (только fine pointer).
      const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      const cleanups: Array<() => void> = [];

      if (supportsHover) {
        const onWindowMove = (e: PointerEvent) => {
          const rect = root.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > window.innerHeight) return;
          pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
          pointerRef.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
        };
        window.addEventListener("pointermove", onWindowMove, { passive: true });
        cleanups.push(() => window.removeEventListener("pointermove", onWindowMove));

        // 3D-tilt на монолите портрета (активен при progress ≥ 0.48)
        const stage = monolithStageRef.current;
        if (stage) {
          const tiltEl = stage.querySelector<HTMLElement>("[data-natalia-monolith-tilt]");
          const photoHoverEl = stage.querySelector<HTMLElement>("[data-natalia-photo-hover]");
          const quoteHoverEl = stage.querySelector<HTMLElement>("[data-natalia-quote-hover]");
          const glassSheenEl = stage.querySelector<HTMLElement>("[data-natalia-glass-sheen]");

          if (tiltEl && photoHoverEl && quoteHoverEl && glassSheenEl) {
            const tiltRotY = gsap.quickTo(tiltEl, "rotateY", { duration: 0.6, ease: "power3.out" });
            const tiltRotX = gsap.quickTo(tiltEl, "rotateX", { duration: 0.6, ease: "power3.out" });
            const photoX = gsap.quickTo(photoHoverEl, "x", { duration: 0.6, ease: "power3.out" });
            const photoY = gsap.quickTo(photoHoverEl, "y", { duration: 0.6, ease: "power3.out" });
            const quoteX = gsap.quickTo(quoteHoverEl, "x", { duration: 0.6, ease: "power3.out" });
            const quoteY = gsap.quickTo(quoteHoverEl, "y", { duration: 0.6, ease: "power3.out" });
            const sheenX = gsap.quickTo(glassSheenEl, "xPercent", {
              duration: 0.55,
              ease: "power3.out",
            });

            const onMove = (e: PointerEvent) => {
              if (!hoverEnabledRef.current) return;
              const r = stage.getBoundingClientRect();
              const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
              const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
              tiltRotY(nx * 5);
              tiltRotX(-ny * 3.5);
              photoX(-nx * 10);
              photoY(-ny * 7);
              quoteX(nx * 20);
              quoteY(ny * 8);
              sheenX(nx * 28);
            };
            const onLeave = () => {
              tiltRotY(0);
              tiltRotX(0);
              photoX(0);
              photoY(0);
              quoteX(0);
              quoteY(0);
              sheenX(0);
            };

            stage.addEventListener("pointermove", onMove, { passive: true });
            stage.addEventListener("pointerleave", onLeave);
            cleanups.push(() => {
              stage.removeEventListener("pointermove", onMove);
              stage.removeEventListener("pointerleave", onLeave);
            });
          }
        }

        // 3D-tilt + радиальный блик --mx/--my на 4 карточках показателей
        const metricTilts = root.querySelectorAll<HTMLElement>("[data-natalia-metric-tilt]");
        metricTilts.forEach((card) => {
          const rotY = gsap.quickTo(card, "rotateY", { duration: 0.55, ease: "power3.out" });
          const rotX = gsap.quickTo(card, "rotateX", { duration: 0.55, ease: "power3.out" });
          const tz = gsap.quickTo(card, "z", { duration: 0.55, ease: "power3.out" });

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
            tz(16);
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

        // Лёгкий внутренний параллакс портрета 3:4
        const imgWrap = q("[data-mob-portrait-parallax]");
        if (imgWrap.length) {
          gsap.fromTo(
            imgWrap,
            { y: -18, scale: 1.06 },
            {
              y: 18,
              scale: 1.06,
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

        // Единый короткий вход сетки 2×2 карточек (абзацы рассказа НЕ анимируются)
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
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      id="natalia"
      aria-labelledby="natalia-title"
      className="relative bg-[#081629] text-white"
    >
      {/* === ДЕСКТОПНАЯ 3D-СЦЕНА (≥ 1024px, без reduced-motion) === */}
      {!reduced && (
        <div ref={desktopRootRef} className="relative hidden h-[290svh] lg:block">
          <div className="sticky top-0 h-svh overflow-x-clip overflow-y-hidden bg-[#081629]">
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

            {/* L2: Полноэкранная вводная плита (в 0.18–0.50 отлетает по Z в глубину и растворяется) */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-[5]"
              style={{ perspective: "1400px" }}
            >
              <div
                data-natalia-l2
                className="relative h-full w-full overflow-hidden bg-[#081629] will-change-transform"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- статический экспорт: предподготовленный 16:9 кадр */}
                <img
                  data-natalia-l2-img
                  src={asset("/media/w/founder-wide-cinema.webp")}
                  alt=""
                  width={1600}
                  height={900}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full scale-[1.05] object-cover object-[32%_20%]"
                />
                {/* Направленный сапфировый вуаль справа под стартовую цитату */}
                <div
                  data-natalia-hero-scrim
                  className="absolute inset-0 supports-[background:linear-gradient(in_oklch,red,blue)]:hidden"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(8,22,41,0.04) 0%, rgba(8,22,41,0.18) 38%, rgba(8,22,41,0.64) 68%, rgba(8,22,41,0.86) 100%)",
                  }}
                />
                <div
                  data-natalia-hero-scrim
                  className="absolute inset-0 hidden supports-[background:linear-gradient(in_oklch,red,blue)]:block"
                  style={{
                    background:
                      "linear-gradient(90deg in oklch, oklch(0.195 0.045 256 / 0.04) 0%, oklch(0.195 0.045 256 / 0.18) 38%, oklch(0.195 0.045 256 / 0.62) 68%, oklch(0.195 0.045 256 / 0.84) 100%)",
                  }}
                />
                {/* Мягкая виньетка снизу и по краям */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(120% 90% at 32% 40%, rgba(8,22,41,0) 45%, rgba(8,22,41,0.58) 100%)",
                  }}
                />
              </div>
            </div>

            {/* L4: Стартовый полноэкранный титр справа (улетает вверх и в глубину в 0.12–0.28) */}
            <div
              ref={heroQuoteRef}
              aria-hidden="false"
              className="pointer-events-none absolute inset-0 z-20 flex items-center px-[var(--gutter)] pt-[var(--header-h)]"
              style={{ perspective: "1400px" }}
            >
              <div className="mx-auto grid w-full max-w-[1520px] grid-cols-12">
                <div
                  data-natalia-hero-quote
                  className="col-span-6 col-start-7 flex flex-col items-start text-left will-change-transform"
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#E6C18A]/30 bg-[#081629]/45 px-3.5 py-1.5 text-[11.5px] font-semibold tracking-[0.16em] text-[#E6C18A] uppercase">
                    <span className="size-1.5 rounded-full bg-[#E6C18A]" />
                    {EYEBROW}
                  </span>
                  <blockquote className="display mt-5 text-[clamp(2.05rem,3.3vw,3.35rem)] font-medium leading-[1.12] tracking-[-0.03em] text-white drop-shadow-[0_10px_36px_rgba(2,9,20,0.48)]">
                    {QUOTE}
                  </blockquote>
                  <p className="mt-5 text-[15px] font-medium tracking-[0.01em] text-[#E6C18A]">
                    {QUOTE_AUTHOR_HERO}
                  </p>
                  <p className="mt-7 flex items-center gap-2.5 text-[11.5px] font-semibold tracking-[0.16em] text-white/80 uppercase">
                    <span>Листайте дальше</span>
                    <span aria-hidden className="animate-scroll-chevron inline-block">
                      ↓
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* L3 + L5: Основная 2-колоночная 3D-композиция */}
            <div className="relative z-10 flex h-full items-center px-[var(--gutter)] pt-[calc(var(--header-h)+10px)] pb-6 [@media(max-height:780px)]:pt-[calc(var(--header-h)+8px)] [@media(max-height:780px)]:pb-4">
              <div className="mx-auto grid w-full max-w-[1520px] grid-cols-12 items-center gap-x-8 xl:gap-x-10">
                {/* L3: 3D Double-Bezel монолит портрета (План Б: без overflow/clip/opacity на preserve-3d) */}
                <div
                  ref={monolithStageRef}
                  className="col-span-5 col-start-1 flex items-center justify-start"
                  style={{ perspective: "1400px" }}
                >
                  <div
                    data-natalia-monolith-scroll
                    className="relative h-[min(78svh,690px)] w-[clamp(340px,36vw,510px)] [@media(max-height:780px)]:h-[min(76svh,556px)]"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <div
                      data-natalia-monolith-tilt
                      className="relative h-full w-full"
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      {/* Сиблинг 1 (z = -18px): внешний корпус Double-Bezel, фаска и глубокая тень */}
                      <div
                        data-natalia-monolith-fade
                        aria-hidden
                        className="invisible absolute inset-0 rounded-[32px] border border-white/18 bg-white/[0.05]"
                        style={{
                          transform: "translateZ(-18px)",
                          boxShadow:
                            "0 40px 100px -24px rgba(2, 9, 20, 0.72), inset 0 1px 0 rgba(255, 244, 220, 0.36)",
                        }}
                      />

                      {/* Сиблинг 2 (z = 0px): внутренняя рамка портрета (overflow-hidden только здесь!) */}
                      <div
                        data-natalia-monolith-fade
                        className="invisible absolute inset-0 rounded-[32px] p-2"
                        style={{ transform: "translateZ(0px)" }}
                      >
                        <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-[#0c1b33] ring-1 ring-white/12">
                          <div
                            data-natalia-photo-scroll
                            className="h-full w-full will-change-transform"
                          >
                            <div
                              data-natalia-photo-hover
                              className="h-full w-full will-change-transform"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element -- статический экспорт: однослойный кадр по Плану Б */}
                              <img
                                src={asset("/media/w/founder-wide-cinema.webp")}
                                alt="Наталия, основательница туристического агентства Fashion Tours, на террасе у моря"
                                width={1600}
                                height={900}
                                loading="eager"
                                decoding="async"
                                draggable={false}
                                className="h-full w-full scale-[1.12] object-cover object-[30%_18%]"
                              />
                            </div>
                          </div>

                          {/* Нижняя тональная глубина под парящей плашкой */}
                          <div
                            aria-hidden
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#081629]/72 via-[#081629]/24 to-transparent"
                          />

                          {/* Подвижный диагональный блик стекла (реагирует на X курсора) */}
                          <div
                            data-natalia-glass-sheen
                            aria-hidden
                            className="pointer-events-none absolute -inset-y-12 -left-[60%] w-[220%] opacity-65 will-change-transform"
                            style={{
                              background:
                                "linear-gradient(112deg, rgba(255,255,255,0) 36%, rgba(255,244,220,0.16) 49%, rgba(255,255,255,0.04) 54%, rgba(255,255,255,0) 64%)",
                            }}
                          />
                        </div>
                      </div>

                      {/* Сиблинг 3 (z = +52px): парящая плашка цитаты со смещением +20px за край рамки */}
                      <div
                        data-natalia-quote
                        className="invisible absolute -right-5 bottom-6 z-20 w-[min(92%,390px)] [@media(max-height:780px)]:bottom-4"
                        style={{ transform: "translateZ(52px)" }}
                      >
                        <div data-natalia-quote-hover className="will-change-transform">
                          <figure
                            className="relative overflow-hidden rounded-[20px] px-5 py-4 [@media(max-height:780px)]:px-4 [@media(max-height:780px)]:py-3"
                            style={{
                              background:
                                "linear-gradient(155deg, rgba(16, 36, 64, 0.88) 0%, rgba(7, 19, 36, 0.94) 100%)",
                              border: "1px solid rgba(255, 244, 220, 0.24)",
                              boxShadow:
                                "0 26px 56px -18px rgba(2, 9, 20, 0.78), inset 0 1px 0 rgba(255, 244, 220, 0.28)",
                            }}
                          >
                            {/* Бегущая диагональная полоса specular sheen */}
                            <div
                              data-natalia-quote-sheen
                              aria-hidden
                              className="pointer-events-none absolute -inset-y-8 left-0 w-2/3 will-change-transform"
                              style={{
                                background:
                                  "linear-gradient(108deg, rgba(255,244,220,0) 0%, rgba(255,244,220,0.22) 50%, rgba(255,244,220,0) 100%)",
                              }}
                            />
                            <blockquote className="relative text-[14.5px] font-medium leading-[1.44] text-white [@media(max-height:780px)]:text-[13.5px]">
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

                {/* L5: Правая колонка рассказа + 4 объёмные карточки + CTA */}
                <div
                  className="col-span-6 col-start-7 pl-2 xl:pl-6"
                  style={{ perspective: "1200px" }}
                >
                  <div data-natalia-story-head className="invisible will-change-transform">
                    <p className="flex items-center gap-2.5 text-[11.5px] font-semibold tracking-[0.16em] text-[#E6C18A] uppercase">
                      <span aria-hidden className="size-1.5 rounded-full bg-[#E6C18A]" />
                      {EYEBROW}
                    </p>
                    <h2
                      id={!reduced && isDesktop ? "natalia-title" : undefined}
                      className="display mt-2.5 text-[clamp(2.15rem,3.4vw,3.45rem)] font-medium leading-[1.06] tracking-[-0.03em] text-white [@media(max-height:780px)]:mt-1.5 [@media(max-height:780px)]:text-[clamp(2rem,2.9vw,2.65rem)]"
                    >
                      {TITLE}
                    </h2>
                    <div
                      data-natalia-gold-line
                      aria-hidden
                      className="mt-3.5 h-px w-20 bg-gradient-to-r from-[#E6C18A] to-[#4CA9CF]/40 [@media(max-height:780px)]:mt-2.5"
                    />
                    <p className="mt-4 max-w-[60ch] text-[clamp(16px,1.25vw,18.5px)] font-semibold leading-[1.46] tracking-[-0.015em] text-[#F2F6FB] [@media(max-height:780px)]:mt-2.5 [@media(max-height:780px)]:text-[15.5px] [@media(max-height:780px)]:leading-[1.4]">
                      {LEAD}
                    </p>
                  </div>

                  <div className="mt-4 max-w-[60ch] space-y-2.5 text-[14.5px] leading-[1.58] text-[#C6D4E6] xl:text-[15.5px] [@media(max-height:780px)]:mt-2.5 [@media(max-height:780px)]:space-y-2 [@media(max-height:780px)]:text-[13.5px] [@media(max-height:780px)]:leading-[1.46]">
                    {STORY_PARAGRAPHS.map((paragraph) => (
                      <p key={paragraph} data-natalia-story-p className="invisible will-change-transform">
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  {/* 4 Double-Bezel карточки показателей (2×2 на 1024–1279px, 4×1 на ≥1280px) */}
                  <dl
                    className="mt-5 grid grid-cols-2 gap-2.5 xl:grid-cols-4 xl:gap-3 [@media(max-height:780px)]:mt-3.5 [@media(max-height:780px)]:gap-2"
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
                          className="group relative h-full rounded-[20px] bg-white/[0.045] p-1 ring-1 ring-white/12 transition-colors duration-300 hover:ring-[#E6C18A]/35 [@media(max-height:780px)]:rounded-[16px]"
                          style={{ transformStyle: "preserve-3d" }}
                        >
                          <div
                            className="relative flex h-full flex-col overflow-hidden rounded-[16px] px-3.5 py-3 [@media(max-height:780px)]:rounded-[12px] [@media(max-height:780px)]:px-3 [@media(max-height:780px)]:py-2.5"
                            style={{
                              background:
                                "linear-gradient(160deg, rgba(255, 255, 255, 0.09) 0%, rgba(10, 24, 46, 0.76) 100%)",
                              boxShadow: "inset 0 1px 0 rgba(255, 244, 220, 0.22)",
                            }}
                          >
                            {/* Радиальный блик под курсором через --mx / --my */}
                            <div
                              aria-hidden
                              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                              style={{
                                background:
                                  "radial-gradient(200px circle at var(--mx, 50%) var(--my, 50%), rgba(243, 212, 160, 0.18), transparent 72%)",
                              }}
                            />
                            {/* Золотая hairline-риска 18px → 100% через GPU scaleX */}
                            <span
                              aria-hidden
                              className="relative block h-px w-full origin-left scale-x-[0.18] bg-[#E6C18A] transition-transform duration-500 ease-[var(--ease-expo)] group-hover:scale-x-100"
                            />
                            <dt className="relative mt-2.5 text-[clamp(1.2rem,1.55vw,1.52rem)] font-semibold leading-tight tracking-[-0.03em] tabular-nums text-white transition-colors duration-300 group-hover:text-[#F3D8AC] [@media(max-height:780px)]:mt-2 [@media(max-height:780px)]:text-[clamp(1.08rem,1.35vw,1.28rem)]">
                              {m.value}
                            </dt>
                            <dd className="relative mt-1 text-[12px] leading-snug text-[#9BB0C9] [@media(max-height:780px)]:text-[11.5px]">
                              {m.label}
                            </dd>
                          </div>
                        </div>
                      </div>
                    ))}
                  </dl>

                  <div
                    data-natalia-cta
                    className="invisible mt-6 [@media(max-height:780px)]:mt-4"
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

      {/* === МОБИЛЬНАЯ ВЕРСИЯ (< 1024px) И REDUCED-MOTION (единая сапфировая постановка) === */}
      <div
        ref={mobileRootRef}
        className={`relative isolate overflow-hidden bg-[#081629] px-[var(--gutter)] py-16 md:py-24 ${
          reduced ? "block" : "lg:hidden"
        }`}
      >
        <SapphireBackdrop />

        {/* Тонкая декоративная SVG-орбита справа сверху (единый стиль с ПК) */}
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

            {/* 2. Double-Bezel портрет 3:4 (founder-preview) с лёгким параллаксом и дымчатой цитатой */}
            <div className="lg:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1">
              <div
                data-mob-portrait-card={!reduced ? "" : undefined}
                className="rounded-[32px] border border-white/18 bg-white/[0.05] p-2"
                style={{
                  boxShadow:
                    "0 36px 84px -24px rgba(2, 9, 20, 0.72), inset 0 1px 0 rgba(255, 244, 220, 0.34)",
                }}
              >
                <div className="relative overflow-hidden rounded-[24px] bg-[#0c1b33]">
                  <div
                    data-mob-portrait-parallax={!reduced ? "" : undefined}
                    className="h-full w-full will-change-transform"
                  >
                    <Photo
                      id="founder-preview"
                      alt="Наталия, основательница туристического агентства Fashion Tours"
                      sizes="(min-width: 1024px) 40vw, 94vw"
                      pos="50% 18%"
                      reveal="none"
                      className="aspect-[3/4] w-full bg-[#0c1b33]"
                    />
                  </div>
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#081629]/82 via-[#081629]/28 to-transparent"
                  />
                  <figure
                    className="absolute inset-x-3 bottom-3 z-10 overflow-hidden rounded-[18px] px-4 py-3.5"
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

            {/* 3. Три абзаца рассказа (на мобильных БЕЗ анимаций и вращений) */}
            <div className="max-w-[60ch] space-y-4 text-[15.5px] leading-[1.64] text-[#C6D4E6] md:text-[16px] lg:col-span-6 lg:col-start-7 lg:row-start-2">
              {STORY_PARAGRAPHS.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}

              {/* 4. Сетка 2×2 Double-Bezel показателей (единый вход на мобильных, 4×1 на reduced ПК) */}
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
