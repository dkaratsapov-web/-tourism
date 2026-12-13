import { Photo } from "@/components/ui/Media";
import { Lines } from "@/components/ui/Type";

const STEPS = [
  {
    n: "01",
    label: "Ситуация",
    accent: false,
    text: "Клиенты прилетели в Дубай и уже заселились на круизный лайнер, но из-за обострения обстановки в Персидском заливе корабль не вышел в море, а с обратными вылетами возникли сложности.",
  },
  {
    n: "02",
    label: "Что сделали мы",
    accent: true,
    text: "Не оставили туристов наедине с проблемой: Наталья подключилась к переговорам с туроператором, координировала действия по вылету и документально сопровождала запросы на перерасчёт.",
  },
  {
    n: "03",
    label: "Результат",
    accent: false,
    text: "Вопросы с возвратом средств и компенсацией за сорванную часть круиза были решены. Клиенты благополучно вернулись домой и сохранили доверие к агентству.",
  },
] as const;

const UPCOMING_CASES = [
  {
    tag: "Кейс 02 · Семейный отдых",
    title: "Подбор семейного отпуска под бюджет — история уточняется у Натальи",
    desc: "Формат: запрос семьи и бюджет → какие варианты сравнили → какой отель выбрали и впечатления после возвращения.",
  },
  {
    tag: "Кейс 03 · Индивидуальный маршрут",
    title: "Сложный составной маршрут — история уточняется у Натальи",
    desc: "Формат: несколько остановок или редкое направление → логистика перелётов и трансферов → фото и отзыв клиента.",
  },
] as const;

/**
 * Кейсы-истории: sticky-хроника реального антикризисного кейса в Дубае слева,
 * 3-шаговая шкала вдоль тонкой вертикальной оси справа и 2 чистых анонса внизу.
 */
export function Cases() {
  return (
    <section id="kejsy" aria-labelledby="cases-title" className="bg-white px-[var(--gutter)] py-24 md:py-32">
      <div className="mx-auto max-w-[1520px]">
        <div>
          <Lines
            id="cases-title"
            className="display max-w-[18ch] text-[clamp(2.2rem,4.4vw,3.8rem)] text-[var(--ink)]"
            lines={["Как мы решаем", "задачи в поездках"]}
          />
          <p data-reveal="fade" className="mt-4 max-w-[36rem] text-[16px] leading-[1.6] text-[var(--ink-soft)] md:text-[17px]">
            Главное отличие личного турагента проявляется не только при подборе отеля, но и тогда, когда в поездке что-то идёт не по плану.
          </p>
        </div>

        {/* Split-хроника: sticky левый блок + правая шкала этапов */}
        <article className="mt-14 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+28px)] lg:col-span-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[var(--ink)] px-3.5 py-1 text-[12px] font-medium text-white">
                Кейс 01 · ОАЭ, Дубай
              </span>
              <span className="text-[13px] font-medium text-[var(--aegean)]">Поддержка в форс-мажоре</span>
            </div>

            <h3 className="mt-5 text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)] md:text-[30px]">
              Круиз из Дубая не вышел в море — помогли с возвратом и компенсацией
            </h3>

            <figure className="mt-6">
              <Photo
                id="story-terrace"
                alt="Атмосферный кадр локации для кейса в Дубае"
                sizes="(min-width: 1024px) 40vw, 100vw"
                pos="45% 50%"
                reveal="photo"
                className="aspect-[16/10] w-full rounded-[22px] bg-[var(--surface)]"
              />
              <figcaption className="mt-2.5 text-[12px] text-[var(--ink-soft)]">
                Атмосферный кадр локации · реальный кейс агентства
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-7">
            <ol className="space-y-8 border-l border-[var(--ink)]/14 pl-7 md:pl-9">
              {STEPS.map((step) => (
                <li
                  key={step.n}
                  data-reveal="fade"
                  className={`relative ${step.accent ? "rounded-[22px] bg-[var(--surface)] p-6 md:p-7" : "py-1"}`}
                >
                  <span
                    aria-hidden
                    className={
                      step.accent
                        ? "absolute -left-[34.5px] top-7 size-3 rounded-full bg-[var(--aegean)] ring-4 ring-[var(--sky)]/45 md:-left-[42.5px]"
                        : "absolute -left-[33.5px] top-2.5 size-2.5 rounded-full border border-[var(--ink)]/35 bg-white md:-left-[41.5px]"
                    }
                  />
                  <p className={`text-[13px] font-semibold tracking-[0.06em] uppercase ${step.accent ? "text-[var(--aegean)]" : "text-[var(--ink-soft)]"}`}>
                    {step.n} · {step.label}
                  </p>
                  <p className="mt-2.5 text-[16px] leading-[1.65] text-[var(--ink)] md:text-[17px]">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </article>

        {/* Анонсы будущих историй без пунктирных рамок */}
        <div className="mt-16 grid gap-8 border-t border-[var(--ink)]/12 pt-8 md:grid-cols-2">
          {UPCOMING_CASES.map((item) => (
            <article key={item.tag} data-reveal="fade" className="border-l-2 border-[var(--ink)]/15 pl-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--aegean)]">{item.tag}</p>
              <h3 className="mt-2 text-[19px] font-medium leading-[1.35] text-[var(--ink)]">{item.title}</h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[var(--ink-soft)]">{item.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
