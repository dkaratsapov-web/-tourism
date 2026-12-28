"use client";

import { useEffect, useRef, useState } from "react";
import { Picture } from "@/components/ui/Media";
import { Lines } from "@/components/ui/Type";
import { asset } from "@/lib/site";

const HOTEL_PREVIEWS = [
  {
    n: "01",
    image: "/media/w/hotel-preview-01.webp",
    tag: "Пляж и пирс",
    title: "Вход в море и кабаны в бухте",
    alt: "Атмосферное превью: деревянный пирс с белыми кабанами и бирюзовая вода бухты Бодрума",
  },
  {
    n: "02",
    image: "/media/w/hotel-preview-02.webp",
    tag: "Номер вживую",
    title: "Свежая реновация и вид с балкона",
    alt: "Атмосферное превью: светлый номер люкс с панорамным выходом на балкон и видом на море",
  },
  {
    n: "03",
    image: "/media/w/hotel-preview-03.webp",
    tag: "Ресторан у моря",
    title: "Что реально подают на ужине",
    alt: "Атмосферное превью: сервированный стол на террасе ресторана у моря на закате",
  },
  {
    n: "04",
    image: "/media/w/hotel-preview-04.webp",
    tag: "Территория",
    title: "Бассейны, зелень и зона отдыха",
    alt: "Атмосферное превью: инфинити-бассейн и зелёная территория курортного отеля с видом на море",
  },
] as const;

const LETTERS = [
  {
    id: "review-04",
    num: "01",
    channel: "WhatsApp",
    author: "Ангелина",
    caption: "Знали о нюансах заранее и получили возврат за перенос рейса",
    alt: "Скриншот переписки в WhatsApp: отзыв Ангелины об отеле, питании и компенсации за перенос рейса",
  },
  {
    id: "review-02",
    num: "02",
    channel: "Telegram",
    author: "Юрий",
    caption: "Повторное обращение: после отдыха сразу запрос на Rixos в Египте",
    alt: "Скриншот переписки в Telegram: благодарность Юрия за подбор и запрос нового тура в Египет",
  },
  {
    id: "review-01",
    num: "03",
    channel: "Telegram",
    author: "Екатерина",
    caption: "«Всё понравилось, вернусь ли я опять в этот отель — конечно вернусь»",
    alt: "Скриншот переписки в Telegram: отзыв Екатерины после возвращения из отеля",
  },
  {
    id: "review-03",
    num: "04",
    channel: "Telegram",
    author: "Наталья",
    caption: "Живая связь сразу после прилёта и заселения в отель",
    alt: "Скриншот переписки в Telegram: сопровождение клиента в день прилёта и заселения",
  },
] as const;

/**
 * Ступенчатая 4-колоночная мозаика 9:16 под живые видеообзоры отелей Натальи.
 */
export function HotelReviews() {
  return (
    <section id="obzory" aria-labelledby="obzory-title" className="bg-[var(--surface)] px-[var(--gutter)] py-24 md:py-32">
      <div className="mx-auto max-w-[1520px]">
        <div>
          <Lines
            id="obzory-title"
            className="display max-w-[18ch] text-[clamp(2.2rem,4.4vw,3.8rem)] text-[var(--ink)]"
            lines={["Отели без фотошопа:", "обзоры от Наталии"]}
          />
          <p data-reveal="fade" className="mt-4 max-w-[36rem] text-[16px] leading-[1.6] text-[var(--ink-soft)] md:text-[17px]">
            Короткие видео прямо с территории: какой вход в море, как выглядят номера вживую и что реально подают в ресторане.
          </p>
        </div>

        <ul className="mt-12 grid grid-cols-2 items-start gap-4 md:grid-cols-4 md:gap-6">
          {HOTEL_PREVIEWS.map((item, i) => (
            <li key={item.n} className={i % 2 === 1 ? "mt-5 md:mt-12" : ""}>
              <div
                role="img"
                aria-label={`Превью-заглушка: видеообзор отеля ${item.n} — ${item.title} (готовится к публикации)`}
                data-reveal="photo"
                className="photo group relative aspect-[9/16] w-full overflow-hidden rounded-[22px] bg-[var(--ink)] shadow-[0_22px_50px_-26px_rgba(15,30,54,0.34)]"
              >
                <div className="photo-mask">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset(item.image)}
                    alt={item.alt}
                    width={540}
                    height={960}
                    loading="lazy"
                    decoding="async"
                    data-photo-in=""
                    className="photo-in h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(15,30,54,0.22)_0%,rgba(15,30,54,0.08)_36%,rgba(15,30,54,0.78)_100%)]"
                  />

                  <div className="absolute inset-x-3.5 top-3.5 z-10 flex items-center justify-between gap-2 md:inset-x-4 md:top-4">
                    <span className="rounded-full border border-white/25 bg-[#0f1e36]/55 px-2.5 py-1 text-[10.5px] font-medium tracking-[0.06em] text-white backdrop-blur-md uppercase">
                      {item.tag}
                    </span>
                    <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.05em] text-[var(--ink)] uppercase">
                      Превью
                    </span>
                  </div>

                  <span
                    aria-hidden
                    className="liquid-glass-dark absolute left-1/2 top-[46%] z-10 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white transition-transform duration-300 ease-[var(--ease-expo)] group-hover:scale-108 md:size-16"
                  >
                    <svg viewBox="0 0 16 16" width="17" height="17" fill="currentColor" className="translate-x-[1px] drop-shadow-[0_2px_6px_rgba(15,30,54,0.45)]">
                      <path d="M5 3.2v9.6L13 8z" />
                    </svg>
                  </span>

                  <div className="absolute inset-x-4 bottom-4 z-10 text-white md:inset-x-5 md:bottom-5">
                    <p className="text-[10.5px] font-medium uppercase tracking-[0.1em] text-white/80">
                      Обзор {item.n} · слот под видео Наталии
                    </p>
                    <p className="mt-1 text-[14px] font-medium leading-[1.32] text-white md:text-[15px]">
                      {item.title}
                    </p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Живые скриншоты переписок клиентов из Telegram и WhatsApp в iOS Double-Bezel рамках
 * с просмотром в полный экран по клику.
 */
export function Letters() {
  const scrollerRef = useRef<HTMLUListElement>(null);
  const cardBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastOpenedIdxRef = useRef<number | null>(null);
  const [zoomedIdx, setZoomedIdx] = useState<number | null>(null);

  const openLightbox = (idx: number) => {
    lastOpenedIdxRef.current = idx;
    setZoomedIdx(idx);
  };

  const closeLightbox = () => {
    const returnIdx = zoomedIdx ?? lastOpenedIdxRef.current;
    setZoomedIdx(null);
    if (returnIdx !== null) {
      requestAnimationFrame(() => {
        cardBtnRefs.current[returnIdx]?.focus();
      });
    }
  };

  const slide = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.85, 360), behavior: "smooth" });
  };

  useEffect(() => {
    if (zoomedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const returnIdx = zoomedIdx;
        setZoomedIdx(null);
        requestAnimationFrame(() => {
          cardBtnRefs.current[returnIdx]?.focus();
        });
      }
      if (e.key === "ArrowRight") setZoomedIdx((i) => (i === null ? 0 : (i + 1) % LETTERS.length));
      if (e.key === "ArrowLeft") setZoomedIdx((i) => (i === null ? 0 : (i - 1 + LETTERS.length) % LETTERS.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomedIdx]);

  const zoomed = zoomedIdx !== null ? LETTERS[zoomedIdx] : null;

  return (
    <section id="otzyvy" aria-labelledby="reviews-title" className="bg-white px-[var(--gutter)] py-24 md:py-32">
      <div className="mx-auto max-w-[1520px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-[var(--aegean)]">Реальные отзывы клиентов</p>
            <Lines
              id="reviews-title"
              className="display mt-2.5 max-w-[18ch] text-[clamp(2.2rem,4.4vw,3.8rem)] text-[var(--ink)]"
              lines={["Живые переписки", "после возвращения"]}
            />
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-[13px] text-[var(--ink-soft)] md:inline">
              Нажмите на скриншот, чтобы открыть крупнее
            </span>
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => slide(-1)}
                aria-label="Предыдущий отзыв"
                className="grid size-11 cursor-pointer place-items-center rounded-full border border-[var(--ink)]/15 text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => slide(1)}
                aria-label="Следующий отзыв"
                className="grid size-11 cursor-pointer place-items-center rounded-full border border-[var(--ink)]/15 text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
              >
                →
              </button>
            </div>
          </div>
        </div>

        <ul
          ref={scrollerRef}
          className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:thin] lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:pb-0"
        >
          {LETTERS.map((item, idx) => (
            <li key={item.id} className="w-[78vw] max-w-[330px] shrink-0 snap-start lg:w-auto lg:max-w-none">
              <article className="group flex h-full flex-col rounded-[28px] bg-[var(--surface)] p-2.5 ring-1 ring-[var(--ink)]/8 transition-all duration-300 ease-[var(--ease-expo)] hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(15,30,54,0.22)]">
                <button
                  ref={(node) => {
                    cardBtnRefs.current[idx] = node;
                  }}
                  type="button"
                  onClick={() => openLightbox(idx)}
                  aria-label={`Открыть скриншот отзыва: ${item.author}`}
                  className="relative block aspect-[472/1024] w-full cursor-zoom-in overflow-hidden rounded-[22px] bg-white shadow-[0_10px_28px_-18px_rgba(15,30,54,0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--aegean)]"
                >
                  <Picture
                    id={item.id}
                    alt={item.alt}
                    sizes="(min-width: 1024px) 23vw, 78vw"
                    pos="50% 50%"
                    className="block h-full w-full"
                    imgClassName="transition-transform duration-500 ease-[var(--ease-expo)] group-hover:scale-[1.02]"
                  />
                  <span className="liquid-glass-dark pointer-events-none absolute bottom-3 right-3 rounded-full px-3 py-1 text-[11px] font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    Открыть ↗
                  </span>
                </button>

                <div className="px-2 pb-1.5 pt-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-[var(--ink)]">{item.author}</span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-semibold tracking-[0.06em] text-[var(--aegean)] uppercase ring-1 ring-[var(--ink)]/8">
                      {item.channel}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-[1.45] text-[var(--ink-soft)]">
                    {item.caption}
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>

      {/* Полноэкранный просмотр скриншота переписки */}
      {zoomed && zoomedIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Отзыв: ${zoomed.author}`}
          onClick={closeLightbox}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0b182c]/82 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92svh] flex-col items-center gap-3"
          >
            <div className="relative max-h-[82svh] overflow-hidden rounded-[26px] bg-white shadow-[0_32px_90px_-20px_rgba(0,0,0,0.65)] ring-1 ring-white/25">
              <Picture
                id={zoomed.id}
                alt={zoomed.alt}
                sizes="90vw"
                className="block max-h-[82svh] w-auto"
                imgClassName="max-h-[82svh] w-auto object-contain"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setZoomedIdx((zoomedIdx - 1 + LETTERS.length) % LETTERS.length)}
                aria-label="Предыдущий скриншот"
                className="grid size-10 cursor-pointer place-items-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[var(--ink)]"
              >
                ←
              </button>
              <span className="text-[13px] font-medium text-white/90">
                {zoomed.author} · {zoomed.channel} ({zoomedIdx + 1}/{LETTERS.length})
              </span>
              <button
                type="button"
                onClick={() => setZoomedIdx((zoomedIdx + 1) % LETTERS.length)}
                aria-label="Следующий скриншот"
                className="grid size-10 cursor-pointer place-items-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[var(--ink)]"
              >
                →
              </button>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Закрыть просмотр"
                className="ml-2 grid size-10 cursor-pointer place-items-center rounded-full bg-white text-[var(--ink)] transition-colors hover:bg-[var(--sky)]"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
