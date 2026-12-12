"use client";

import { Photo } from "@/components/ui/Media";
import { Lines } from "@/components/ui/Type";
import { openLeadDialog } from "@/lib/site";

const FORMATS = [
  {
    n: "01",
    title: "Отдых с детьми",
    text: "Учитываем возраст ребёнка: пологий вход в море, тень на пляже, детское меню, удобный перелёт и короткий трансфер.",
    id: "format-family",
    alt: "Атмосферный кадр: семейный отдых у моря",
    pos: "48% 54%",
  },
  {
    n: "02",
    title: "Поездка вдвоём",
    text: "Тихие бухты, стильные отели, ужины у воды или сочетание большого города с несколькими днями на побережье.",
    id: "format-coast",
    alt: "Атмосферный кадр: тихая бухта на побережье",
    pos: "30% 50%",
  },
  {
    n: "03",
    title: "Индивидуальный маршрут",
    text: "Несколько городов или стран в одной поездке: отели, стыковки, внутренние переезды и экскурсии в едином плане.",
    id: "format-route",
    alt: "Атмосферный кадр: живописная дорога вдоль побережья",
    pos: "65% 55%",
  },
  {
    n: "04",
    title: "Активный отдых и впечатления",
    text: "Каппадокия, Стамбул, Азия, редкие направления и насыщенные программы для тех, кому скучно сидеть в одном отеле.",
    id: "format-cappadocia",
    alt: "Атмосферный кадр: воздушные шары над Каппадокией",
    pos: "50% 40%",
  },
] as const;

/**
 * Спокойная, чистая сетка 2×2 на светлом фоне без тяжёлых скролл-пинов.
 */
export function Formats() {
  return (
    <section id="formaty" aria-labelledby="formats-title" className="bg-[var(--surface)] px-[var(--gutter)] py-20 md:py-28">
      <div className="mx-auto max-w-[1220px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-[var(--aegean)]">Форматы отдыха</p>
            <Lines
              id="formats-title"
              className="display mt-3 text-[clamp(2.1rem,4.4vw,3.9rem)] text-[var(--ink)]"
              lines={["Подбираем формат", "под ваш ритм"]}
            />
          </div>
          <p className="max-w-[26rem] text-[16px] leading-[1.6] text-[var(--ink-soft)]">
            От спокойного пляжного отпуска с семьёй или родителями до многоэтапных авторских маршрутов под конкретный запрос.
          </p>
        </div>

        <ul className="mt-12 grid gap-6 md:grid-cols-2 md:gap-8">
          {FORMATS.map((f, i) => (
            <li
              key={f.n}
              data-reveal="fade"
              style={{ transitionDelay: `${i * 60}ms` }}
              className="group overflow-hidden rounded-[22px] border border-[var(--ink)]/8 bg-white"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Photo
                  id={f.id}
                  alt={f.alt}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  pos={f.pos}
                  reveal="photo"
                  className="h-full w-full transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 md:p-7">
                <span className="text-[13px] font-semibold tracking-[0.08em] text-[var(--aegean)]">{f.n}</span>
                <h3 className="mt-2 text-[24px] font-semibold tracking-[-0.02em] text-[var(--ink)] md:text-[26px]">{f.title}</h3>
                <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--ink-soft)] md:text-[16px]">{f.text}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[var(--ink)]/8 bg-white px-6 py-5">
          <p className="text-[15px] text-[var(--ink-soft)]">
            Также под запрос организуем <strong className="font-medium text-[var(--ink)]">групповые и бизнес-поездки</strong> — с единым сопровождением перелётов, проживания и трансферов.
          </p>
          <button
            type="button"
            onClick={() => openLeadDialog()}
            className="text-[14px] font-semibold text-[var(--aegean)] underline decoration-1 underline-offset-4 hover:text-[var(--ink)]"
          >
            Обсудить задачу →
          </button>
        </div>
      </div>
    </section>
  );
}
