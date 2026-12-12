import { Lines } from "@/components/ui/Type";

/**
 * Кейсы-истории: реальное антикризисное сопровождение (круиз из Дубая) + слоты под новые истории от Натальи.
 */
export function Cases() {
  return (
    <section id="kejsy" aria-labelledby="cases-title" className="bg-white px-[var(--gutter)] py-20 md:py-28">
      <div className="mx-auto max-w-[1220px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-[var(--aegean)]">Истории из практики</p>
            <Lines
              id="cases-title"
              className="display mt-3 text-[clamp(2.1rem,4.4vw,3.9rem)] text-[var(--ink)]"
              lines={["Как мы решаем", "задачи в поездках"]}
            />
          </div>
          <p className="max-w-[26rem] text-[16px] leading-[1.6] text-[var(--ink-soft)]">
            Главное отличие личного турагента проявляется не только при подборе отеля, но и тогда, когда в поездке что-то идёт не по плану.
          </p>
        </div>

        {/* Главный реальный кейс со встречи — Дубай / круиз */}
        <article
          data-reveal="fade"
          className="mt-12 rounded-[24px] border border-[var(--ink)]/10 bg-[var(--surface)] p-6 md:p-10"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-[var(--ink)] px-3.5 py-1 text-[12px] font-medium text-white">Кейс 01 · ОАЭ, Дубай</span>
            <span className="text-[13px] font-medium text-[var(--aegean)]">Поддержка в форс-мажоре</span>
          </div>

          <h3 className="mt-5 max-w-[34ch] text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)] md:text-[32px]">
            Круиз из Дубая не вышел в море — помогли с возвратом и компенсацией
          </h3>

          <div className="mt-7 grid gap-6 border-t border-[var(--ink)]/10 pt-7 md:grid-cols-3 md:gap-8">
            <div>
              <p className="label text-[var(--ink-soft)]">Ситуация</p>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--ink)]">
                Клиенты прилетели в Дубай и уже заселились на круизный лайнер, но из-за обострения обстановки в Персидском заливе корабль не вышел в море, а с обратными вылетами возникли сложности.
              </p>
            </div>
            <div>
              <p className="label text-[var(--ink-soft)]">Что сделали мы</p>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--ink)]">
                Не оставили туристов наедине с проблемой: Наталья подключилась к переговорам с туроператором, координировала действия по вылету и документально сопровождала запросы на перерасчёт.
              </p>
            </div>
            <div>
              <p className="label text-[var(--aegean)]">Результат</p>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--ink)]">
                Вопросы с возвратом средств и компенсацией за сорванную часть круиза были решены. Клиенты благополучно вернулись домой и сохранили доверие к агентству.
              </p>
            </div>
          </div>
        </article>

        {/* Два подписанных слота под дополнительные реальные кейсы от Натальи */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {[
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
          ].map((item) => (
            <article
              key={item.tag}
              data-reveal="fade"
              className="flex flex-col rounded-[20px] border border-dashed border-[var(--ink)]/18 bg-white p-6 md:p-7"
            >
              <span className="label text-[var(--ink-soft)]">{item.tag}</span>
              <h3 className="mt-3 text-[20px] font-medium leading-[1.3] text-[var(--ink)]">{item.title}</h3>
              <p className="mt-3 text-[14px] leading-[1.6] text-[var(--ink-soft)]">{item.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
