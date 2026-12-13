import { Photo } from "@/components/ui/Media";
import { Lines } from "@/components/ui/Type";

const STEPS = [
  {
    n: "01",
    label: "Ситуация",
    accent: false,
    text: "Туристы прилетели в Дубай и заселились на лайнер. Из-за обострения обстановки в Персидском заливе корабль остался в порту, маршрут сорвался, а с обратными вылетами возникли сбои.",
  },
  {
    n: "02",
    label: "Что сделали мы",
    accent: true,
    text: "Вместо переписки с чат-ботом подключилась Наталья. Она вела прямые переговоры с туроператором, координировала изменения по обратному вылету и собрала пакет документов на перерасчёт.",
  },
  {
    n: "03",
    label: "Результат",
    accent: false,
    text: "Туристы благополучно вернулись домой, а туроператор согласовал возврат средств и компенсацию за несостоявшуюся часть круиза.",
  },
] as const;

const UPCOMING_CASES = [
  {
    tag: "Типовая задача 02 · Семья с детьми",
    title: "Бюджет до 400 000 ₽: сравнить Турцию, ОАЭ и Вьетнам под даты отпуска",
    desc: "Отсеиваем отели со старыми номерами, плохим заходом в море и скрытыми доплатами за трансфер. Семья получает 3–5 честных вариантов с итоговой ценой. Реальный разбор и фото добавим после согласования с клиентами.",
  },
  {
    tag: "Типовая задача 03 · Сложный маршрут",
    title: "Связка Стамбул + море + Каппадокия или 4 недели на Кубе под ключ",
    desc: "Когда стандартный поиск не складывает перелёты, переезды и отели в один план. Берём стыковки, трансферы и проверку отелей на себя. Реальный разбор и фото добавим после согласования с клиентами.",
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
            lines={["Как мы спасаем бюджет", "и решаем форс-мажоры"]}
          />
          <p data-reveal="fade" className="mt-4 max-w-[36rem] text-[16px] leading-[1.6] text-[var(--ink-soft)] md:text-[17px]">
            Подобрать отель по фото может каждый. Ценность личного агента видна, когда нужно не ошибиться на 350 000 ₽ или вернуть деньги при срыве поездки.
          </p>
        </div>

        {/* Split-хроника: sticky левый блок + правая шкала этапов */}
        <article className="mt-14 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+28px)] lg:col-span-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[var(--ink)] px-3.5 py-1 text-[12px] font-medium text-white">
                Кейс 01 · ОАЭ, Дубай
              </span>
              <span className="text-[13px] font-medium text-[var(--aegean)]">Реальный форс-мажор</span>
            </div>

            <h3 className="mt-5 text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)] md:text-[30px]">
              Круиз из Дубая не вышел в море: добились возврата и компенсации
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
