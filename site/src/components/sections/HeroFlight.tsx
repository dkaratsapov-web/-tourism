"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { Photo } from "@/components/ui/Media";
import { asset, MAX_URL, openLeadDialog, TELEGRAM_URL } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger);

const CLOUDS = [
  { x: 14, y: 54, size: 70, quad: "0% 0%", drift: -68, start: 0.25 },
  { x: 84, y: 62, size: 64, quad: "100% 0%", drift: 62, start: 0.32 },
  { x: 48, y: 74, size: 56, quad: "0% 100%", drift: -20, start: 0.45 },
  { x: 70, y: 46, size: 58, quad: "100% 100%", drift: 48, start: 0.62 },
  { x: 32, y: 58, size: 76, quad: "100% 0%", drift: -46, start: 0.85 },
];

/** Статичный первый экран для prefers-reduced-motion: без скролл-пина, весь смысл и CTA видны сразу. */
function StaticHero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate flex min-h-[88svh] items-end overflow-hidden bg-[var(--ink)] px-[var(--gutter)] pb-14 pt-[calc(var(--header-h)+48px)] text-white md:items-center md:pb-20">
      <Photo
        id="story-wing"
        alt="Вид из самолёта на крыло над облаками"
        sizes="100vw"
        pos="48% 54%"
        posMobile="34% 58%"
        reveal="none"
        className="absolute! inset-0 -z-20"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(15,30,54,0.42)_0%,rgba(15,30,54,0.62)_55%,rgba(15,30,54,0.78)_100%)] md:bg-[linear-gradient(90deg,rgba(15,30,54,0.78)_0%,rgba(15,30,54,0.48)_52%,rgba(15,30,54,0.18)_100%)]" />
      <div className="mx-auto w-full max-w-[1220px]">
        <p className="label text-white/80">Онлайн-турагентство Fashion Tours</p>
        <h1 id="hero-title" className="display mt-4 max-w-[16ch] text-[clamp(2.4rem,5.4vw,4.8rem)] text-white">
          Отдых по всему миру, собранный под вас
        </h1>
        <p className="mt-5 max-w-[34rem] text-[17px] leading-[1.55] text-white/88 md:text-[19px]">
          Подбираем отели, перелёты, трансферы и индивидуальные маршруты под ключ. 15 лет опыта — и особая экспертиза по Турции.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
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
 * Первый экран v2:
 * Крыло самолёта над облаками (сразу видны оффер и кнопка) → пролёт через облака →
 * яркий берег моря сверху → плавная «шторка» вверх в чистый белый сайт.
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

      // 0–0.85: первый оффер плавно уходит, крыло чуть приближается, сквозь кадр летят облака.
      tl.to(q("[data-hero-intro]"), { autoAlpha: 0, y: -36, duration: 0.45, ease: "power2.in" }, 0.08)
        .fromTo(q("[data-wing] [data-photo-in]"), { scale: 1 }, { scale: desktop ? 1.09 : 1.05, duration: 1.5, ease: "power1.inOut" }, 0)
        .to(q("[data-flight-clouds]"), { opacity: 1, duration: 0.35, ease: "sine.inOut" }, 0.15);

      const cloudLayers = q("[data-cloud-layer]");
      CLOUDS.forEach(({ drift, start }, i) => {
        if (!desktop && (i === 1 || i === 3)) return;
        const end = Math.min(start + 1.05, 1.85);
        tl.fromTo(
          cloudLayers[i],
          { scale: 0.45, xPercent: -50, yPercent: -50 },
          { scale: desktop ? 1.9 : 1.5, xPercent: -50 + drift, yPercent: -18, duration: end - start, ease: "power1.in" },
          start,
        )
          .to(cloudLayers[i], { opacity: 0.9, duration: 0.2 }, start)
          .to(cloudLayers[i], { opacity: 0, duration: 0.25 }, end - 0.25);
      });

      // Промежуточная фраза в полёте
      tl.fromTo(q("[data-mid-caption]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, 0.65)
        .to(q("[data-mid-caption]"), { autoAlpha: 0, y: -16, duration: 0.22, ease: "power2.in" }, 1.38);

      // 1.5–2.2: мягкий белый переход сквозь облако → открывается яркий берег моря сверху.
      tl.to(q("[data-whiteout]"), { opacity: 1, duration: 0.38 }, 1.48)
        .set(q("[data-sea]"), { autoAlpha: 1 }, 1.84)
        .fromTo(q("[data-sea] [data-photo-in]"), { scale: 1.2 }, { scale: 1, duration: 1.35, ease: "power2.out" }, 1.84)
        .to(q("[data-whiteout]"), { opacity: 0, duration: 0.45 }, 1.95);

      // 2.2–3.1: текст над ярким берегом моря
      tl.fromTo(q("[data-sea-caption]"), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "expo.out" }, 2.15)
        .to(q("[data-sea-caption]"), { autoAlpha: 0, y: -24, duration: 0.25, ease: "power2.in" }, 2.9);

      // 3.0–3.6: «шторка» моря улетает вверх, мягко открывая чистый белый переход к сайту
      tl.to(q("[data-curtain]"), { yPercent: -100, duration: 0.75, ease: "power3.inOut" }, 3.05)
        .fromTo(q("[data-after-curtain]"), { opacity: 0.4, y: 24 }, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" }, 3.15)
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
      className="relative h-[290svh] bg-white md:h-[340svh]"
    >
      <div className="sticky top-0 h-svh overflow-hidden bg-white">
        {/* Чистый белый слой под «шторкой» — плавный вход в основное содержание */}
        <div
          data-after-curtain
          className="absolute inset-0 flex flex-col items-center justify-center bg-white px-[var(--gutter)] text-center"
        >
          <p className="label text-[var(--aegean)]">Fashion Tours</p>
          <p className="display mt-4 max-w-[18ch] text-[clamp(2rem,4.6vw,4.2rem)] text-[var(--ink)]">
            Начинаем с разговора — и берём всё на себя
          </p>
          <p className="mt-4 max-w-[34rem] text-[16px] leading-[1.6] text-[var(--ink-soft)] md:text-[18px]">
            Ниже — популярные направления с ориентирами бюджета, команда, реальные кейсы и отзывы.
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
              className="inline-flex h-12 items-center rounded-full border border-[var(--ink)]/18 px-6 text-[15px] font-medium text-[var(--ink)] hover:border-[var(--ink)]"
            >
              Смотреть направления ↓
            </a>
          </div>
        </div>

        {/* Основная визуальная «шторка» первого экрана: самолёт → облака → яркое море */}
        <div data-curtain className="absolute inset-0 overflow-hidden bg-[var(--ink)]">
          {/* Слой 1: Крыло самолёта над облаками (виден с 0-й секунды, быстрый LCP) */}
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
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(15,30,54,0.34)_0%,rgba(15,30,54,0.52)_55%,rgba(15,30,54,0.72)_100%)] md:bg-[linear-gradient(90deg,rgba(15,30,54,0.74)_0%,rgba(15,30,54,0.42)_54%,rgba(15,30,54,0.14)_100%)]"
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

          {/* Начальный оффер (виден мгновенно до скролла) */}
          <div
            data-hero-intro
            className="absolute inset-0 flex items-end px-[var(--gutter)] pb-20 pt-[calc(var(--header-h)+32px)] md:items-center md:pb-16"
          >
            <div className="mx-auto w-full max-w-[1220px]">
              <p className="rise label text-white/85" style={{ "--d": "40ms" } as React.CSSProperties}>
                Онлайн-турагентство · 15 лет опыта
              </p>
              <h1
                id="hero-title"
                className="display rise mt-4 max-w-[15ch] text-[clamp(2.35rem,5.4vw,4.9rem)] text-white"
                style={{ "--d": "140ms" } as React.CSSProperties}
              >
                Отдых по всему миру, собранный под вас
              </h1>
              <p
                className="rise mt-5 max-w-[33rem] text-[16px] leading-[1.55] text-white/90 md:text-[19px]"
                style={{ "--d": "240ms" } as React.CSSProperties}
              >
                Подбираем отели, перелёты, трансферы и сложные маршруты под ключ. Турция, ОАЭ, Египет, Мальдивы, Азия и индивидуальные поездки.
              </p>
              <div
                className="rise mt-7 flex flex-wrap items-center gap-3 md:mt-8"
                style={{ "--d": "340ms" } as React.CSSProperties}
              >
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

          {/* Промежуточная фраза во время пролёта через облака */}
          <div data-mid-caption className="invisible pointer-events-none absolute inset-x-[var(--gutter)] top-1/2 -translate-y-1/2 text-center">
            <p className="display mx-auto max-w-[16ch] text-[clamp(2rem,4.6vw,4.2rem)] text-white drop-shadow-[0_6px_28px_rgba(15,30,54,0.45)]">
              Пока вы в пути — отели, трансферы и маршрут уже в плане
            </p>
          </div>

          {/* Фраза над ярким побережьем */}
          <div data-sea-caption className="invisible pointer-events-none absolute inset-x-[var(--gutter)] top-1/2 -translate-y-1/2 text-center">
            <p className="label text-white/85">Под ключ · от идеи до возвращения</p>
            <p className="display mx-auto mt-3 max-w-[16ch] text-[clamp(2.2rem,5vw,4.6rem)] text-white drop-shadow-[0_6px_28px_rgba(15,30,54,0.45)]">
              Здесь начинается ваш отпуск
            </p>
          </div>

          {/* Нижняя полоса прогресса и ссылка пропуска */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/20">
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
