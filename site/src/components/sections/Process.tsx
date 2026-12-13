import { Lines } from "@/components/ui/Type";

const STEPS = [
  {
    n: "01",
    title: "Короткий разбор задачи",
    text: "Уточняем даты, состав семьи, возраст детей, ориентир бюджета и что для вас критично: пляж, еда, тишина или короткий перелёт.",
  },
  {
    n: "02",
    title: "3–5 отелей с честными минусами",
    text: "Присылаем компактную подборку вместо 400 ссылок: плюсы, подводные камни по каждому отелю и финальную цену с перелётом, багажом и трансфером.",
  },
  {
    n: "03",
    title: "Бронирование и документы",
    text: "Фиксируем тариф у туроператора, оформляем билеты, трансфер и страховку. Перед вылетом вы получаете готовый пакет документов и памятку по поездке.",
  },
  {
    n: "04",
    title: "Поддержка в поездке",
    text: "Остаёмся на связи в Telegram и MAX до возвращения домой. Если задержат рейс или возникнет спор при заселении, подключаемся и решаем вопрос с партнёрами.",
  },
] as const;

/**
 * Процесс работы: архитектурная горизонтальная ось на ПК (data-reveal="line-x"),
 * крупные тонкие номера 01–04 и вертикальная ось на мобильных.
 */
export function Process() {
  return (
    <section id="kak-rabotaem" aria-labelledby="process-title" className="bg-white px-[var(--gutter)] pb-24 md:pb-36">
      <div className="mx-auto max-w-[1520px] border-t border-[var(--ink)]/12 pt-20 md:pt-28">
        <Lines
          id="process-title"
          className="display max-w-[18ch] text-[clamp(2.2rem,4.4vw,3.8rem)] text-[var(--ink)]"
          lines={["Четыре шага от запроса", "до посадки в самолёт"]}
        />

        {/* Горизонтальная ось на ПК */}
        <div className="relative mt-14 hidden h-px w-full bg-[var(--ink)]/10 lg:block">
          <span aria-hidden data-reveal="line-x" className="absolute inset-0 bg-[var(--aegean)]" />
        </div>

        <ol className="mt-10 max-sm:space-y-9 max-sm:border-l max-sm:border-[var(--ink)]/14 max-sm:pl-6 sm:grid sm:grid-cols-2 sm:gap-8 lg:mt-0 lg:grid-cols-4 lg:gap-0">
          {STEPS.map((s, i) => (
            <li
              key={s.n}
              data-reveal="fade"
              style={{ transitionDelay: `${i * 70}ms` }}
              className="group relative sm:border-t sm:border-[var(--ink)]/10 sm:pt-6 lg:border-t-0 lg:border-l lg:border-[var(--ink)]/8 lg:px-7 lg:pt-8 first:lg:border-l-0 first:lg:pl-0 last:lg:pr-0"
            >
              {/* Узел-точка на вертикальной оси на телефонах (< 640px) */}
              <span
                aria-hidden
                className="absolute -left-[29px] top-3 size-2 rounded-full border border-[var(--aegean)] bg-white sm:hidden"
              />
              {/* Узел-точка на горизонтальной оси на ПК */}
              <span
                aria-hidden
                className={`hidden lg:block absolute -top-[4.5px] size-2 rounded-full border border-[var(--ink)]/30 bg-white transition-colors duration-300 group-hover:border-[var(--aegean)] group-hover:bg-[var(--aegean)] ${
                  i === 0 ? "left-0" : "-left-[4.5px]"
                }`}
              />

              <span className="block text-[clamp(3rem,4.8vw,4.6rem)] font-light leading-none tracking-[-0.04em] tabular-nums text-[var(--ink)]/18 transition-colors duration-300 group-hover:text-[var(--aegean)]">
                {s.n}
              </span>
              <h3 className="mt-5 text-[21px] font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink)]">
                {s.title}
              </h3>
              <p className="mt-3 text-[15px] leading-[1.6] text-[var(--ink-soft)]">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
