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
 * Чистые 4 шага работы на светлом фоне — без нагромождения карточек и текстур.
 */
export function Process() {
  return (
    <section id="kak-rabotaem" aria-labelledby="process-title" className="bg-[var(--surface)] px-[var(--gutter)] py-20 md:py-28">
      <div className="mx-auto max-w-[1220px]">
        <p className="label text-[var(--aegean)]">Процесс</p>
        <Lines
          id="process-title"
          className="display mt-3 text-[clamp(2.1rem,4.4vw,3.9rem)] text-[var(--ink)]"
          lines={["Как мы организуем", "вашу поездку"]}
        />

        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li
              key={s.n}
              data-reveal="fade"
              style={{ transitionDelay: `${i * 60}ms` }}
              className="flex flex-col rounded-[20px] border border-[var(--ink)]/8 bg-white p-6"
            >
              <span className="text-[14px] font-semibold tracking-[0.06em] text-[var(--aegean)]">{s.n}</span>
              <h3 className="mt-4 text-[21px] font-semibold leading-[1.25] tracking-[-0.02em] text-[var(--ink)]">{s.title}</h3>
              <p className="mt-3 text-[15px] leading-[1.6] text-[var(--ink-soft)]">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
