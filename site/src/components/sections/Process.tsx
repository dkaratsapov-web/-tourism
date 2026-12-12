import { Lines } from "@/components/ui/Type";

const STEPS = [
  {
    n: "01",
    title: "Разговор и задача",
    text: "Обсуждаем даты, состав семьи, бюджет и пожелания к отдыху. Начинаем с ваших приоритетов, а не со случайного каталога.",
  },
  {
    n: "02",
    title: "Подбор и сравнение",
    text: "Собираем 3–5 подходящих вариантов и честно объясняем разницу между отелями, пляжами, питанием и перелётами.",
  },
  {
    n: "03",
    title: "Бронирование под ключ",
    text: "Оформляем тур, авиабилеты, трансферы, страховки и необходимые документы. Вы получаете понятный план поездки.",
  },
  {
    n: "04",
    title: "Связь во время отдыха",
    text: "Остаёмся на связи в Telegram и MAX от вылета до возвращения домой и помогаем, если возникают вопросы на месте.",
  },
] as const;

/**
 * Процесс работы: архитектурная горизонтальная ось на ПК (data-reveal="line-x"),
 * крупные тонкие номера 01–04 и вертикальная ось на мобильных.
 */
export function Process() {
  return (
    <section id="kak-rabotaem" aria-labelledby="process-title" className="bg-white px-[var(--gutter)] pb-24 md:pb-36">
      <div className="mx-auto max-w-[1220px] border-t border-[var(--ink)]/12 pt-20 md:pt-28">
        <Lines
          id="process-title"
          className="display max-w-[18ch] text-[clamp(2.2rem,4.4vw,3.8rem)] text-[var(--ink)]"
          lines={["Как мы организуем", "вашу поездку"]}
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
