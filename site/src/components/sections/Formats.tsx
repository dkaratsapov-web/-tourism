"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Lines } from "@/components/ui/Type";
import { asset, openLeadDialog } from "@/lib/site";
import { useReducedMotion } from "@/lib/useReducedMotion";

interface FormatTile {
  id: string;
  title: string;
  desc: string;
  image: string;
  alt: string;
  posClass: string;
}

const FORMAT_TILES: readonly FormatTile[] = [
  {
    id: "family",
    title: "Семейный отдых",
    desc: "Отдых с детьми, аквапарки, детские клубы и развлечения для всей семьи.",
    image: "/media/formats/01-family.webp",
    alt: "Мама и ребёнок играют у кромки прибоя на закате.",
    posClass: "object-[50%_50%]",
  },
  {
    id: "romance",
    title: "Романтические путешествия",
    desc: "Свадебное путешествие, годовщина или просто несколько незабываемых дней вдвоём.",
    image: "/media/formats/02-romance.webp",
    alt: "Пара любуется закатом над Римом.",
    posClass: "object-[50%_62%]",
  },
  {
    id: "relax",
    title: "Спокойный отдых",
    desc: "Уединённые виллы, тихие бухты, спа-отели и неспешные завтраки с видом на море.",
    image: "/media/formats/03-relax.webp",
    alt: "Бассейн на террасе над морем и белые дома на склоне.",
    posClass: "object-[50%_43%]",
  },
  {
    id: "active",
    title: "Активный туризм",
    desc: "Горные походы, пешие маршруты, экскурсии, джип-сафари и путешествия на автомобиле.",
    image: "/media/formats/04-active.webp",
    alt: "Путешественник с красным рюкзаком на горной тропе.",
    posClass: "object-[21%_50%]",
  },
  {
    id: "route",
    title: "Индивидуальные маршруты",
    desc: "Несколько городов, стран и отелей за одну поездку. Маршрут, составленный специально для вас.",
    image: "/media/formats/05-route.webp",
    alt: "Разноцветные воздушные шары над долиной Каппадокии на рассвете.",
    posClass: "object-[50%_100%]",
  },
  {
    id: "cruise",
    title: "Морские круизы",
    desc: "Путешествия на круизных лайнерах с посещением разных городов и стран.",
    image: "/media/formats/06-cruise.webp",
    alt: "Круизный лайнер в открытом море в лучах заходящего солнца.",
    posClass: "object-[52%_50%]",
  },
  {
    id: "signature",
    title: "Авторские туры",
    desc: "Разработаем программу под ваши интересы — от гастрономических путешествий до знакомства с культурой страны.",
    image: "/media/formats/07-signature.webp",
    alt: "Стол с морепродуктами на террасе у воды.",
    posClass: "object-[50%_81%]",
  },
  {
    id: "group",
    title: "Групповые путешествия",
    desc: "Поездки для больших компаний друзей, нескольких семей, спортивных и творческих коллективов.",
    image: "/media/formats/08-group.webp",
    alt: "Компания путешественников встречает закат на вершине холма.",
    posClass: "object-[20%_50%]",
  },
  {
    id: "business",
    title: "Деловые поездки",
    desc: "Бизнес-встречи, международные выставки, конференции и корпоративные выезды.",
    image: "/media/formats/09-business.webp",
    alt: "Путешественник с чемоданом у панорамного окна аэропорта.",
    posClass: "object-[54%_52%] min-[701px]:max-[970px]:object-[50%_42%]",
  },
];

const COUNT = FORMAT_TILES.length;

/** Кратчайшее знаковое расстояние по кольцу [-COUNT/2 .. +COUNT/2]. */
function wrapSigned(diff: number, total: number) {
  let d = diff % total;
  if (d > total / 2) d -= total;
  if (d < -total / 2) d += total;
  return d;
}

function modIndex(n: number, total: number) {
  return ((Math.round(n) % total) + total) % total;
}

/**
 * Блок 10 · Форматы путешествий:
 * Интерактивная объёмная 3D-орбита из 9 карточек (передняя карточка ближе и крупнее,
 * соседние и дальние карточки уходят по эллиптической 3D-дуге в глубину и вверх)
 * с перетаскиванием мышью/свайпом, кликом по любой дальней карточке для подлёта на передний план,
 * 3D-наклоном активной карточки за курсором и переключателем в полную сетку 3×3.
 */
export function Formats() {
  const reduced = useReducedMotion();
  const [viewMode, setViewMode] = useState<"ring" | "grid">("ring");
  const [activeIndex, setActiveIndex] = useState(0);

  const isRingMode = !reduced && viewMode === "ring";

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const descElsRef = useRef<(HTMLParagraphElement | null)[]>([]);
  const badgeElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const sheenElsRef = useRef<(HTMLDivElement | null)[]>([]);

  // Плавное состояние 3D-кольца без React-ререндеров на каждый кадр
  const currentPosRef = useRef(0);
  const targetPosRef = useRef(0);
  const introRef = useRef(0.15);
  const introDoneRef = useRef(false);
  const stageSizeRef = useRef({ w: 1280, h: 540 });
  const hoverTiltRef = useRef({ rx: 0, ry: 0, targetRx: 0, targetRy: 0, sheen: 0, targetSheen: 0 });
  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);

  // Состояние перетаскивания (drag / swipe)
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startPos: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
  });

  const isHoveredOrFocusedRef = useRef(false);
  const lastInteractRef = useRef(0);

  const renderRingFrame = useCallback(() => {
    const { w: stageW } = stageSizeRef.current;
    const isMobile = stageW < 640;
    const isTablet = stageW >= 640 && stageW < 1060;

    const cardW = isMobile
      ? Math.min(292, Math.max(238, stageW * 0.75))
      : isTablet
        ? Math.min(344, stageW * 0.41)
        : Math.min(392, Math.max(344, stageW * 0.275));

    const cardH = isMobile ? cardW * 0.78 : cardW * 0.73;

    const rxFront = isMobile
      ? Math.max(46, (stageW - cardW * 0.76) * 0.56)
      : isTablet
        ? Math.min(398, (stageW - cardW * 0.58) * 0.5)
        : Math.min(595, (stageW - cardW * 0.52) * 0.5);

    const liftY = isMobile ? 122 : isTablet ? 172 : 214;
    const frontDropY = isMobile ? 44 : isTablet ? 58 : 70;
    const zSpan = isMobile ? 170 : isTablet ? 215 : 255;

    const pos = currentPosRef.current;
    const intro = introRef.current;
    const tilt = hoverTiltRef.current;

    for (let i = 0; i < COUNT; i++) {
      const el = cardElsRef.current[i];
      if (!el) continue;

      const d = wrapSigned(i - pos, COUNT);
      const absD = Math.abs(d);
      const theta = (d / COUNT) * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      // 0 на переднем плане (d = 0), 1 на дальней точке орбиты (|d| = 4.5)
      const depth = (1 - cosT) * 0.5;

      // Широкий эллипс: соседние карточки ±1 раскрыты шире, чтобы заголовки читались целиком,
      // а дальняя дуга аккуратно поднимается выше за передним рядом
      const spreadSin = Math.sign(sinT) * Math.pow(Math.abs(sinT), isMobile ? 0.9 : 0.72);
      const rx = rxFront * (0.76 + 0.24 * Math.max(0, cosT));
      const x = spreadSin * rx * intro;
      const y = (frontDropY - depth * liftY) * intro;
      const z = ((1 - depth * 2) * zSpan - zSpan * 0.68) * intro;

      const baseScale = 1 - depth * (isMobile ? 0.3 : 0.33);
      const scale = baseScale * (0.86 + 0.14 * intro);

      // Передняя дуга развёрнута внутрь к зрителю, дальняя мягко смотрит вперёд
      const baseRotY = -sinT * (isMobile ? 18 : 24) * (0.28 + 0.72 * Math.max(0, cosT)) * intro;
      const frontWeight = Math.max(0, 1 - absD * 1.25);
      const rotY = baseRotY + tilt.ry * frontWeight;
      const rotX = tilt.rx * frontWeight;

      const opacity = isMobile
        ? Math.max(0.22, 1 - depth * 0.78)
        : Math.max(0.38, 1 - depth * 0.58);

      const brightness = 1 - depth * 0.26;
      const zIndex = Math.round(100 - depth * 80);

      el.style.width = `${cardW.toFixed(1)}px`;
      el.style.height = `${cardH.toFixed(1)}px`;
      el.style.marginLeft = `${(-cardW / 2).toFixed(1)}px`;
      el.style.marginTop = `${(-cardH / 2).toFixed(1)}px`;
      el.style.zIndex = String(zIndex);
      el.style.opacity = opacity.toFixed(3);
      el.style.filter = depth > 0.06 ? `brightness(${brightness.toFixed(3)})` : "none";
      el.style.transform = `perspective(1650px) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

      const descEl = descElsRef.current[i];
      if (descEl) {
        const descAlpha = Math.max(0, Math.min(1, 1.25 - absD * 0.92));
        descEl.style.opacity = descAlpha.toFixed(2);
      }

      const badgeEl = badgeElsRef.current[i];
      if (badgeEl) {
        const isFront = absD < 0.42;
        badgeEl.style.opacity = isFront ? "1" : "0.65";
      }

      const sheenEl = sheenElsRef.current[i];
      if (sheenEl) {
        sheenEl.style.transform = `translateX(${(tilt.sheen * frontWeight).toFixed(1)}%)`;
        sheenEl.style.opacity = (0.55 * frontWeight).toFixed(2);
      }
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastFrameTimeRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTimeRef.current) / 1000));
      lastFrameTimeRef.current = now;

      // Плавный вход орбиты при первом появлении блока в экране
      const targetIntro = introDoneRef.current ? 1 : 0.15;
      const introDiff = targetIntro - introRef.current;
      if (Math.abs(introDiff) > 0.001) {
        introRef.current += introDiff * (1 - Math.exp(-5.5 * dt));
      } else {
        introRef.current = targetIntro;
      }

      // Пружинящее сглаживание позиции на кольце
      const posDiff = targetPosRef.current - currentPosRef.current;
      const posSpeed = dragRef.current.active ? 22 : 7.5;
      if (Math.abs(posDiff) > 0.0006) {
        currentPosRef.current += posDiff * (1 - Math.exp(-posSpeed * dt));
      } else {
        currentPosRef.current = targetPosRef.current;
      }

      // Сглаживание 3D-наклона активной карточки за курсором
      const tilt = hoverTiltRef.current;
      const tiltLerp = 1 - Math.exp(-10 * dt);
      tilt.rx += (tilt.targetRx - tilt.rx) * tiltLerp;
      tilt.ry += (tilt.targetRy - tilt.ry) * tiltLerp;
      tilt.sheen += (tilt.targetSheen - tilt.sheen) * tiltLerp;

      renderRingFrame();

      const stillMoving =
        dragRef.current.active ||
        Math.abs(targetPosRef.current - currentPosRef.current) > 0.0006 ||
        Math.abs(targetIntro - introRef.current) > 0.001 ||
        Math.abs(tilt.targetRx - tilt.rx) > 0.02 ||
        Math.abs(tilt.targetRy - tilt.ry) > 0.02;

      if (stillMoving) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [renderRingFrame]);

  const goToIndex = useCallback(
    (nextIdx: number) => {
      const currentTarget = targetPosRef.current;
      const currentMod = modIndex(currentTarget, COUNT);
      const delta = wrapSigned(nextIdx - currentMod, COUNT);
      const nextTarget = Math.round(currentTarget) + delta;
      targetPosRef.current = nextTarget;
      setActiveIndex(modIndex(nextTarget, COUNT));
      startLoop();
    },
    [startLoop],
  );

  const stepBy = useCallback(
    (delta: number) => {
      const nextTarget = Math.round(targetPosRef.current) + delta;
      targetPosRef.current = nextTarget;
      setActiveIndex(modIndex(nextTarget, COUNT));
      startLoop();
    },
    [startLoop],
  );

  // Измерение ширины сцены + раскрытие 3D-кольца при доскролле до секции
  useEffect(() => {
    if (!isRingMode) return;
    const stageEl = stageRef.current;
    const sectionEl = sectionRef.current;
    if (!stageEl || !sectionEl) return;

    const updateSize = () => {
      stageSizeRef.current = {
        w: stageEl.clientWidth || 1200,
        h: stageEl.clientHeight || 540,
      };
      renderRingFrame();
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(stageEl);

    const io = new IntersectionObserver(
      (entries) => {
        const isVisible = entries.some((e) => e.isIntersecting);
        if (isVisible && !inViewRef.current) {
          lastInteractRef.current = performance.now();
        }
        inViewRef.current = isVisible;
        if (isVisible && !introDoneRef.current) {
          introDoneRef.current = true;
          startLoop();
        }
      },
      { threshold: 0.16 },
    );
    io.observe(sectionEl);

    return () => {
      ro.disconnect();
      io.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isRingMode, renderRingFrame, startLoop]);

  const inViewRef = useRef(false);

  // Мягкое автопрокручивание кольца в покое (только спустя 5.6с после входа в блок / последнего действия)
  useEffect(() => {
    if (!isRingMode) return;
    const timer = window.setInterval(() => {
      if (!inViewRef.current || isHoveredOrFocusedRef.current || dragRef.current.active) return;
      if (document.hidden) return;
      if (performance.now() - lastInteractRef.current < 5400) return;
      lastInteractRef.current = performance.now();
      stepBy(1);
    }, 1200);
    return () => window.clearInterval(timer);
  }, [isRingMode, stepBy]);

  // Перетаскивание мышью и свайп пальцем + 3D-наклон центральной карточки
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    // Не перехватывать клики по кнопкам стрелок внутри сцены
    if ((e.target as HTMLElement).closest("[data-ring-arrow]")) return;

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPos: targetPosRef.current,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocity: 0,
      moved: false,
    };
    hoverTiltRef.current.targetRx = 0;
    hoverTiltRef.current.targetRy = 0;
    startLoop();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    if (dragRef.current.active && e.pointerId === dragRef.current.pointerId) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;

      if (!dragRef.current.moved && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
        dragRef.current.moved = true;
        try {
          stageEl.setPointerCapture(e.pointerId);
        } catch {
          // Игнорируем, если pointer уже отпущен
        }
      }

      if (dragRef.current.moved) {
        const now = performance.now();
        const dt = Math.max(8, now - dragRef.current.lastTime);
        const instVel = (e.clientX - dragRef.current.lastX) / dt;
        dragRef.current.velocity = dragRef.current.velocity * 0.65 + instVel * 0.35;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastTime = now;

        const pxPerCard = stageSizeRef.current.w < 640 ? 190 : 270;
        const nextPos = dragRef.current.startPos - dx / pxPerCard;
        targetPosRef.current = nextPos;
        setActiveIndex(modIndex(nextPos, COUNT));
        startLoop();
      }
      return;
    }

    // Лёгкий 3D-tilt передней карточки за курсором на ПК
    if (e.pointerType === "mouse") {
      const rect = stageEl.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      hoverTiltRef.current.targetRy = nx * 5.5;
      hoverTiltRef.current.targetRx = -ny * 4;
      hoverTiltRef.current.targetSheen = nx * 24;
      startLoop();
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || e.pointerId !== dragRef.current.pointerId) return;
    const wasMoved = dragRef.current.moved;
    const vel = dragRef.current.velocity;
    dragRef.current.active = false;

    if (wasMoved) {
      try {
        stageRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        // Без ошибки при потерянном capture
      }
      const momentumCards = Math.max(-2, Math.min(2, -vel * 0.62));
      const snapped = Math.round(targetPosRef.current + momentumCards);
      targetPosRef.current = snapped;
      setActiveIndex(modIndex(snapped, COUNT));
      startLoop();
    }
  };

  const handleCardClick = (idx: number, title: string) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    const dist = Math.abs(wrapSigned(idx - currentPosRef.current, COUNT));
    if (dist < 0.36) {
      openLeadDialog({ format: title });
    } else {
      goToIndex(idx);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    // Поддержка горизонтального жеста двумя пальцами на тачпаде без перехвата вертикального скролла
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.35 && Math.abs(e.deltaX) > 8) {
      e.preventDefault();
      const nextPos = targetPosRef.current + e.deltaX * 0.0042;
      targetPosRef.current = nextPos;
      setActiveIndex(modIndex(nextPos, COUNT));
      window.clearTimeout((stageRef.current as HTMLDivElement & { _wheelSnap?: number })?._wheelSnap);
      if (stageRef.current) {
        (stageRef.current as HTMLDivElement & { _wheelSnap?: number })._wheelSnap = window.setTimeout(
          () => {
            const snapped = Math.round(targetPosRef.current);
            targetPosRef.current = snapped;
            setActiveIndex(modIndex(snapped, COUNT));
            startLoop();
          },
          160,
        );
      }
      startLoop();
    }
  };

  const activeItem = FORMAT_TILES[activeIndex] ?? FORMAT_TILES[0];

  return (
    <section
      ref={sectionRef}
      id="formaty"
      aria-labelledby="formats-title"
      className="overflow-x-clip bg-white px-[var(--gutter)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1520px]">
        {/* Шапка блока + переключатель 3D-орбита / Сетка */}
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center justify-center gap-3">
            <span aria-hidden className="h-px w-8 bg-[var(--ink)]/20" />
            <p className="label text-[var(--aegean)]">Форматы путешествий</p>
            <span aria-hidden className="h-px w-8 bg-[var(--ink)]/20" />
          </div>
          <Lines
            id="formats-title"
            className="display mx-auto mt-3 max-w-[780px] text-[clamp(2rem,4vw,3.45rem)] text-[var(--ink)]"
            lines={["Как вам хочется провести отпуск?"]}
          />
          <p className="mt-3 max-w-[38rem] text-[15px] leading-[1.55] text-[var(--ink-soft)]">
            Вращайте витрину форматов или нажмите на любую карточку в глубине, чтобы приблизить её и обсудить маршрут.
          </p>

          {!reduced && (
            <div className="mt-5 inline-flex items-center gap-1 rounded-full border border-[var(--ink)]/10 bg-[#F4F7FB] p-1">
              <button
                type="button"
                onClick={() => setViewMode("ring")}
                aria-pressed={viewMode === "ring"}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-medium transition-all duration-300 ${
                  viewMode === "ring"
                    ? "bg-[var(--ink)] text-white shadow-[0_6px_16px_-6px_rgba(15,30,54,0.38)]"
                    : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
                }`}
              >
                3D-галерея
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-medium transition-all duration-300 ${
                  viewMode === "grid"
                    ? "bg-[var(--ink)] text-white shadow-[0_6px_16px_-6px_rgba(15,30,54,0.38)]"
                    : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
                }`}
              >
                Все 9 плитками
              </button>
            </div>
          )}
        </div>

        {/* === РЕЖИМ 1: ОБЪЁМНАЯ ИНТЕРАКТИВНАЯ 3D-ОРБИТА КАРТОЧЕК === */}
        {isRingMode ? (
          <div
            className="mt-6 md:mt-8"
            onMouseEnter={() => {
              isHoveredOrFocusedRef.current = true;
            }}
            onMouseLeave={() => {
              isHoveredOrFocusedRef.current = false;
              hoverTiltRef.current.targetRx = 0;
              hoverTiltRef.current.targetRy = 0;
              hoverTiltRef.current.targetSheen = 0;
              startLoop();
            }}
            onFocusCapture={() => {
              isHoveredOrFocusedRef.current = true;
            }}
            onBlurCapture={() => {
              isHoveredOrFocusedRef.current = false;
            }}
          >
            {/* 3D-сцена кольца */}
            <div
              ref={stageRef}
              role="region"
              aria-roledescription="3D-карусель форматов отдыха"
              aria-label="Форматы отдыха — листайте стрелками или перетаскиванием"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  stepBy(-1);
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  stepBy(1);
                }
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
              onWheel={handleWheel}
              className="relative h-[445px] w-full cursor-grab touch-pan-y select-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--aegean)]/45 focus-visible:ring-offset-4 active:cursor-grabbing sm:h-[505px] lg:h-[565px]"
            >
              {/* Фоновые навигационные орбиты и мягкий воздушный ореол глубины */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
              >
                <div
                  className="h-[78%] w-[78%] max-w-[1160px] rounded-full"
                  style={{
                    background:
                      "radial-gradient(54% 50% at 50% 54%, rgba(47, 111, 143, 0.11) 0%, rgba(169, 205, 235, 0.08) 44%, rgba(255, 255, 255, 0) 76%)",
                  }}
                />
                <svg
                  viewBox="0 0 1200 460"
                  fill="none"
                  className="absolute inset-x-0 top-1/2 mx-auto h-[88%] w-[94%] max-w-[1260px] -translate-y-1/2 opacity-80"
                >
                  <ellipse
                    cx="600"
                    cy="228"
                    rx="545"
                    ry="152"
                    stroke="rgba(19, 41, 75, 0.09)"
                    strokeWidth="1.2"
                    strokeDasharray="5 8"
                  />
                  <ellipse
                    cx="600"
                    cy="238"
                    rx="410"
                    ry="112"
                    stroke="rgba(47, 111, 143, 0.12)"
                    strokeWidth="1"
                  />
                </svg>
              </div>

              {/* Боковые кнопки пролистывания */}
              <button
                type="button"
                data-ring-arrow
                onClick={() => stepBy(-1)}
                aria-label="Предыдущий формат отдыха"
                className="group absolute top-[54%] left-1 z-[130] grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-[var(--ink)]/12 bg-white/90 text-[var(--ink)] shadow-[0_14px_32px_-12px_rgba(15,30,54,0.28)] backdrop-blur-md transition-all duration-300 ease-[var(--ease-expo)] hover:scale-105 hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white sm:left-3 sm:size-12 lg:left-4 lg:size-13"
              >
                <span aria-hidden className="text-[18px] transition-transform group-hover:-translate-x-0.5">
                  ←
                </span>
              </button>

              <button
                type="button"
                data-ring-arrow
                onClick={() => stepBy(1)}
                aria-label="Следующий формат отдыха"
                className="group absolute top-[54%] right-1 z-[130] grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-[var(--ink)]/12 bg-white/90 text-[var(--ink)] shadow-[0_14px_32px_-12px_rgba(15,30,54,0.28)] backdrop-blur-md transition-all duration-300 ease-[var(--ease-expo)] hover:scale-105 hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white sm:right-3 sm:size-12 lg:right-4 lg:size-13"
              >
                <span aria-hidden className="text-[18px] transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </button>

              {/* 9 карточек на 3D-орбите */}
              {FORMAT_TILES.map((item, idx) => {
                const isFront = idx === activeIndex;
                return (
                  <div
                    key={item.id}
                    ref={(node) => {
                      cardElsRef.current[idx] = node;
                    }}
                    className=" absolute top-1/2 left-1/2 will-change-transform"
                  >
                    <button
                      type="button"
                      onClick={() => handleCardClick(idx, item.title)}
                      aria-label={
                        isFront
                          ? `${item.title} — открыть подбор поездки`
                          : `${item.title} — приблизить карточку`
                      }
                      className={`group relative block h-full w-full cursor-pointer overflow-hidden rounded-[24px] bg-[#0c1b33] text-left transition-shadow duration-300 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--aegean)] ${
                        isFront
                          ? "ring-1 ring-white/40 shadow-[0_34px_80px_-24px_rgba(12,27,51,0.55),0_12px_28px_-14px_rgba(12,27,51,0.3)]"
                          : "ring-1 ring-[var(--ink)]/10 shadow-[0_22px_50px_-24px_rgba(12,27,51,0.36)]"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset(item.image)}
                        alt={item.alt}
                        loading="eager"
                        decoding="async"
                        draggable={false}
                        className={`h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.05] ${item.posClass}`}
                      />

                      {/* Градиент читаемости */}
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(10,22,41,0.16)_0%,rgba(10,22,41,0.06)_36%,rgba(10,22,41,0.74)_72%,rgba(10,22,41,0.94)_100%)]"
                      />

                      {/* Живой световой блик на передней карточке */}
                      <div
                        ref={(node) => {
                          sheenElsRef.current[idx] = node;
                        }}
                        aria-hidden
                        className="pointer-events-none absolute -inset-y-10 -left-[55%] w-[210%] opacity-0 will-change-transform"
                        style={{
                          background:
                            "linear-gradient(112deg, rgba(255,255,255,0) 38%, rgba(255,255,255,0.18) 50%, rgba(255,255,255,0) 62%)",
                        }}
                      />

                      {/* Верхняя строка карточки: номер 01..09 слева + действие справа */}
                      <div
                        ref={(node) => {
                          badgeElsRef.current[idx] = node;
                        }}
                        className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2"
                      >
                        <span className="rounded-full border border-white/22 bg-[#0a1629]/55 px-2.5 py-1 text-[11px] font-semibold tracking-[0.12em] tabular-nums text-white/90 backdrop-blur-md">
                          {String(idx + 1).padStart(2, "0")}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <span
                            className={`rounded-full border border-white/25 bg-[#0a1629]/65 px-3 py-1 text-[12px] font-medium text-white backdrop-blur-md transition-all duration-300 ${
                              isFront
                                ? "translate-x-0 opacity-100"
                                : "translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                            }`}
                          >
                            {isFront ? "Хочу так же" : "Приблизить"}
                          </span>
                          <span
                            aria-hidden
                            className={`grid size-8.5 place-items-center rounded-full border text-[14px] backdrop-blur-md transition-all duration-300 ${
                              isFront
                                ? "border-white bg-white text-[var(--ink)]"
                                : "border-white/30 bg-white/16 text-white group-hover:border-white group-hover:bg-white group-hover:text-[var(--ink)]"
                            }`}
                          >
                            {isFront ? "↗" : "↔"}
                          </span>
                        </div>
                      </div>

                      {/* Текст карточки */}
                      <div className="pointer-events-none absolute inset-x-5 bottom-5 z-10">
                        <h3 className="text-[19px] font-semibold leading-[1.2] tracking-[-0.02em] text-white sm:text-[21px]">
                          {item.title}
                        </h3>
                        <p
                          ref={(node) => {
                            descElsRef.current[idx] = node;
                          }}
                          className="mt-1.5 line-clamp-3 text-[13px] leading-[1.46] text-white/88 transition-opacity duration-200 sm:text-[13.5px]"
                        >
                          {item.desc}
                        </p>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Панель быстрого выбора любого из 9 форматов + CTA активной карточки */}
            <div className="mt-4 flex flex-col items-center gap-4">
              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                {FORMAT_TILES.map((item, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goToIndex(idx)}
                      aria-current={selected ? "true" : undefined}
                      className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-all duration-300 sm:text-[13px] ${
                        selected
                          ? "border-[var(--ink)] bg-[var(--ink)] text-white shadow-[0_10px_22px_-10px_rgba(15,30,54,0.45)]"
                          : "border-[var(--ink)]/12 bg-[#F7F9FC] text-[var(--ink-soft)] hover:border-[var(--ink)]/30 hover:bg-white hover:text-[var(--ink)]"
                      }`}
                    >
                      <span className="mr-1.5 text-[11px] tabular-nums opacity-65">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      {item.title}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 text-[13px] text-[var(--ink-soft)]">
                <span className="tabular-nums font-medium text-[var(--ink)]">
                  {String(activeIndex + 1).padStart(2, "0")} / {String(COUNT).padStart(2, "0")}
                </span>
                <span aria-hidden className="text-[var(--ink)]/25">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => openLeadDialog({ format: activeItem.title })}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[var(--aegean)] underline-offset-4 transition-colors hover:text-[var(--ink)] hover:underline"
                >
                  <span>Подобрать: {activeItem.title}</span>
                  <span aria-hidden>↗</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* === РЕЖИМ 2: ВСЕ 9 ФОТОПЛИТОК СЕТКОЙ 3×3 (и режим reduced-motion) === */
          <ul className="mt-10 grid grid-cols-1 gap-4 min-[701px]:grid-cols-2 min-[971px]:grid-cols-3 md:mt-12 md:gap-5">
            {FORMAT_TILES.map((item, idx) => {
              const isLast = idx === FORMAT_TILES.length - 1;
              return (
                <li
                  key={item.id}
                  className={isLast ? "min-[701px]:max-[970px]:col-span-2" : ""}
                >
                  <button
                    type="button"
                    onClick={() => openLeadDialog({ format: item.title })}
                    className={`group relative block w-full cursor-pointer overflow-hidden rounded-[22px] bg-[#0c1b33] text-left shadow-[0_18px_44px_-24px_rgba(15,30,54,0.28)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--aegean)] ${
                      isLast
                        ? "aspect-[4/3] min-[701px]:max-[970px]:aspect-[16/7] min-[971px]:aspect-[4/3.1]"
                        : "aspect-[4/3] min-[971px]:aspect-[4/3.1]"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset(item.image)}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      className={`h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.06] group-focus-visible:scale-[1.06] ${item.posClass}`}
                    />

                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(10,22,41,0.14)_0%,rgba(10,22,41,0.08)_34%,rgba(10,22,41,0.72)_72%,rgba(10,22,41,0.92)_100%)]"
                    />

                    <div className="pointer-events-none absolute right-4 top-4 z-10 flex items-center gap-2">
                      <span className="translate-x-2 rounded-full border border-white/25 bg-[#0a1629]/60 px-3 py-1 text-[12px] font-medium text-white opacity-0 backdrop-blur-md transition-all duration-300 ease-[var(--ease-expo)] group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-100">
                        Хочу так же
                      </span>
                      <span
                        aria-hidden
                        className="grid size-9 place-items-center rounded-full border border-white/30 bg-white/16 text-[15px] text-white backdrop-blur-md transition-all duration-300 ease-[var(--ease-expo)] group-hover:border-white group-hover:bg-white group-hover:text-[var(--ink)] group-focus-visible:border-white group-focus-visible:bg-white group-focus-visible:text-[var(--ink)]"
                      >
                        ↗
                      </span>
                    </div>

                    <div className="absolute inset-x-5 bottom-5 z-10 sm:inset-x-6 sm:bottom-6">
                      <h3 className="text-[20px] font-semibold leading-[1.2] tracking-[-0.02em] text-white sm:text-[22px]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] leading-[1.48] text-white/88 sm:text-[14px]">
                        {item.desc}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {/* Нижняя полоса под витриной */}
        <div className="mt-10 flex flex-col items-start justify-between gap-5 border-t border-[var(--ink)]/12 pt-7 sm:flex-row sm:items-center md:mt-12 md:pt-8">
          <div className="max-w-[40rem]">
            <h3 className="text-[21px] font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-[24px]">
              Есть своя идея путешествия?
            </h3>
            <p className="mt-1.5 text-[15px] leading-[1.58] text-[var(--ink-soft)]">
              Расскажите, куда и как вы хотите отправиться, а мы продумаем маршрут и возьмём организацию на себя.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openLeadDialog()}
            className="group inline-flex h-12 shrink-0 cursor-pointer items-center gap-3 rounded-full bg-[var(--ink)] pl-6 pr-2 text-[14.5px] font-medium text-white shadow-[0_14px_30px_-14px_rgba(15,30,54,0.35)] transition-all duration-300 ease-[var(--ease-expo)] hover:bg-[var(--aegean)] active:scale-[0.98]"
          >
            <span>Обсудить путешествие</span>
            <span
              aria-hidden
              className="grid size-8 place-items-center rounded-full bg-white text-[var(--ink)] transition-transform duration-300 ease-[var(--ease-expo)] group-hover:translate-x-0.5"
            >
              →
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
