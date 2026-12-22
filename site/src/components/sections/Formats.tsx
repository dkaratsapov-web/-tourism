"use client";

import { Lines } from "@/components/ui/Type";
import { asset, openLeadDialog } from "@/lib/site";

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
    posClass: "object-[50%_83%] min-[701px]:max-[970px]:object-[50%_40%]",
  },
];

/**
 * Блок 10 · Форматы путешествий:
 * сетка из 9 фотоплиток (3×3 от 971px, 2 колонки + широкая 9-я на 701–970px, 1 колонка до 700px).
 * Клик по плитке открывает форму подбора с выбранным форматом поездки.
 */
export function Formats() {
  return (
    <section
      id="formaty"
      aria-labelledby="formats-title"
      className="bg-white px-[var(--gutter)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1520px]">
        <div className="mx-auto max-w-[760px] text-center">
          <div className="flex items-center justify-center gap-3">
            <span aria-hidden className="h-px w-8 bg-[var(--ink)]/20" />
            <p className="label text-[var(--aegean)]">Форматы путешествий</p>
            <span aria-hidden className="h-px w-8 bg-[var(--ink)]/20" />
          </div>
          <Lines
            id="formats-title"
            className="display mx-auto mt-3 text-[clamp(2rem,4vw,3.45rem)] text-[var(--ink)]"
            lines={["Как вам хочется провести отпуск?"]}
          />
        </div>

        {/* 9 фотоплиток строго в порядке таблицы ТЗ */}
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

                  {/* Плавное затемнение снизу для безупречной читаемости белого текста без наведения */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(10,22,41,0.14)_0%,rgba(10,22,41,0.08)_34%,rgba(10,22,41,0.72)_72%,rgba(10,22,41,0.92)_100%)]"
                  />

                  {/* Правый верхний угол: стрелка + «Хочу так же» при hover/focus (на тач-экранах видно сразу) */}
                  <div className="pointer-events-none absolute right-4 top-4 z-10 flex items-center gap-2">
                    <span className="rounded-full border border-white/25 bg-[#0a1629]/60 px-3 py-1 text-[12px] font-medium text-white opacity-0 backdrop-blur-md transition-all duration-300 ease-[var(--ease-expo)] translate-x-2 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-100">
                      Хочу так же
                    </span>
                    <span
                      aria-hidden
                      className="grid size-9 place-items-center rounded-full border border-white/30 bg-white/16 text-[15px] text-white backdrop-blur-md transition-all duration-300 ease-[var(--ease-expo)] group-hover:border-white group-hover:bg-white group-hover:text-[var(--ink)] group-focus-visible:border-white group-focus-visible:bg-white group-focus-visible:text-[var(--ink)]"
                    >
                      ↗
                    </span>
                  </div>

                  {/* Название и описание поверх фотографии */}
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

        {/* Нижняя полоса под сеткой */}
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
