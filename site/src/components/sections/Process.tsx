const STEPS = [
  {
    n: "01",
    title: "Знакомимся",
    text: "Узнаём, как вы хотите отдохнуть и кто едет с вами. Обсуждаем даты и бюджет.",
    tone: "ice" as const,
  },
  {
    n: "02",
    title: "Готовим подборку",
    text: "Присылаем 3–5 вариантов с полной стоимостью и объясняем, чем они отличаются.",
    tone: "navy" as const,
  },
  {
    n: "03",
    title: "Согласуем детали",
    text: "Вместе выбираем отель, номер, удобный рейс и трансфер. Уточняем итоговую цену.",
    tone: "mist" as const,
  },
  {
    n: "04",
    title: "Оформляем поездку",
    text: "Бронируем тур. Перед вылетом отправляем вам билеты, ваучеры и памятку.",
    tone: "sand" as const,
  },
  {
    n: "05",
    title: "Остаёмся на связи",
    text: "Рейс перенесли или возник вопрос при заселении? Напишите нам в Telegram или MAX. Поможем разобраться.",
    tone: "navy" as const,
  },
] as const;

type StepTone = (typeof STEPS)[number]["tone"];

const TONE_CLASS: Record<StepTone, { card: string; num: string; title: string; text: string }> = {
  ice: {
    card: "bg-[#d5ebf4] ring-1 ring-[#1d6f96]/12",
    num: "text-[#1d6f96]",
    title: "text-[var(--ink)]",
    text: "text-[var(--ink)]/78",
  },
  navy: {
    card: "bg-[#0d1c33] ring-1 ring-white/10 shadow-[0_24px_54px_-28px_rgba(8,22,41,0.65)]",
    num: "text-[#a9cdeb]",
    title: "text-white",
    text: "text-white/78",
  },
  mist: {
    card: "bg-[#f3f6fa] ring-1 ring-[var(--ink)]/8",
    num: "text-[var(--aegean)]",
    title: "text-[var(--ink)]",
    text: "text-[var(--ink-soft)]",
  },
  sand: {
    card: "bg-[#f7f2e8] ring-1 ring-[#b89763]/20",
    num: "text-[#9c7238]",
    title: "text-[var(--ink)]",
    text: "text-[var(--ink-soft)]",
  },
};

function StepCard({ step, className = "" }: { step: (typeof STEPS)[number]; className?: string }) {
  const t = TONE_CLASS[step.tone];
  return (
    <article
      data-reveal="fade"
      className={`group flex h-full flex-col justify-between rounded-[26px] p-6 transition-transform duration-500 ease-[var(--ease-expo)] hover:-translate-y-1 md:p-7 ${t.card} ${className}`}
    >
      <span className={`font-serif text-[26px] italic leading-none tracking-[-0.02em] tabular-nums ${t.num}`}>
        {step.n}
      </span>
      <div className="mt-8">
        <h3 className={`text-[19px] font-semibold leading-[1.25] tracking-[-0.02em] md:text-[20px] ${t.title}`}>
          {step.title}
        </h3>
        <p className={`mt-2.5 text-[14.5px] leading-[1.58] ${t.text}`}>{step.text}</p>
      </div>
    </article>
  );
}

/**
 * Фирменная иллюстрация паспорта и посадочного талона Fashion Tours в центре композиции этапов.
 */
function PassportIllustration() {
  return (
    <div
      aria-hidden
      className="relative mx-auto flex h-full min-h-[210px] w-full max-w-[300px] items-center justify-center py-4 lg:min-h-[240px]"
    >
      {/* Мягкий воздушный ореол */}
      <div className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(169,205,235,0.38)_0%,rgba(247,242,232,0.22)_52%,transparent_75%)] blur-xl" />

      {/* Посадочный талон выглядывает из-за обложки */}
      <div className="relative flex items-center justify-center">
        <div
          className="absolute -top-3.5 left-1/2 h-[72px] w-[178px] -translate-x-[38%] rotate-[9deg] rounded-[14px] border border-[var(--ink)]/12 bg-white px-4 py-2.5 shadow-[0_14px_30px_-14px_rgba(15,30,54,0.25)]"
        >
          <div className="flex items-center justify-between text-[9px] font-semibold tracking-[0.14em] text-[var(--ink-soft)] uppercase">
            <span>BOARDING PASS</span>
            <span className="text-[var(--aegean)]">✈</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-dashed border-[var(--ink)]/15 pt-1.5 text-[10px] font-semibold tracking-[0.08em] text-[var(--ink)]">
            <span>MOW</span>
            <span className="h-px w-10 bg-[var(--aegean)]/40" />
            <span>AYT / DXB</span>
          </div>
        </div>

        {/* Обложка паспорта Fashion Tours */}
        <div
          className="relative flex h-[212px] w-[158px] -rotate-[10deg] flex-col items-center justify-between overflow-hidden rounded-[18px] border border-[#e6c18a]/35 bg-[linear-gradient(155deg,#183659_0%,#0c1f38_58%,#081527_100%)] px-4 py-5 text-center shadow-[0_28px_56px_-18px_rgba(8,22,41,0.58)] transition-transform duration-500 ease-[var(--ease-expo)] hover:-rotate-[6deg]"
        >
          {/* Тиснёная золотая рамка внутри обложки */}
          <div className="pointer-events-none absolute inset-2.5 rounded-[12px] border border-[#e6c18a]/25" />

          <span className="relative text-[9.5px] font-semibold tracking-[0.2em] text-[#e6c18a] uppercase">
            Fashion Tours
          </span>

          {/* Золотая эмблема глобуса и розы ветров */}
          <svg
            viewBox="0 0 64 64"
            width="58"
            height="58"
            fill="none"
            className="relative text-[#e6c18a]"
          >
            <circle cx="32" cy="32" r="24" stroke="currentColor" strokeWidth="1.2" opacity="0.85" />
            <ellipse cx="32" cy="32" rx="12" ry="24" stroke="currentColor" strokeWidth="1.1" opacity="0.6" />
            <path d="M8 32h48M11 21h42M11 43h42" stroke="currentColor" strokeWidth="1.1" opacity="0.55" />
            <path
              d="M32 13l2.6 14.4L49 32l-14.4 2.6L32 49l-2.6-14.4L15 32l14.4-2.6L32 13z"
              fill="currentColor"
              opacity="0.92"
            />
          </svg>

          <span className="relative text-[9px] font-semibold tracking-[0.26em] text-[#e6c18a]/90 uppercase">
            Passport
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Блок 14 · «Как мы работаем»: 5 этапов от первой заявки до возвращения домой.
 * На ПК карточки выстроены вокруг фирменной иллюстрации паспорта Fashion Tours,
 * на мобильных сохраняется строгий последовательный порядок 01–05.
 */
export function Process() {
  return (
    <section id="kak-rabotaem" aria-labelledby="process-title" className="bg-white px-[var(--gutter)] py-20 md:py-28">
      <div className="mx-auto max-w-[1520px] border-t border-[var(--ink)]/10 pt-16 md:pt-24">
        {/* Мобильная и планшетная постановка (< lg): заголовок + последовательные 01–05 */}
        <div className="lg:hidden">
          <p className="label text-[var(--aegean)]">Как мы работаем</p>
          <h2
            id="process-title-mobile"
            className="display mt-2.5 max-w-[18ch] text-[clamp(2rem,6vw,2.85rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[var(--ink)]"
          >
            От первой заявки до возвращения домой.
            <span className="mt-1 block text-[var(--aegean)]">Мы рядом.</span>
          </h2>

          <ol className="mt-8 grid gap-4 sm:grid-cols-2">
            {STEPS.map((step) => (
              <li key={step.n}>
                <StepCard step={step} />
              </li>
            ))}
          </ol>
        </div>

        {/* Десктопная журнальная сетка вокруг паспорта Fashion Tours (≥ lg) */}
        <div className="hidden lg:block">
          <div className="grid grid-cols-12 items-stretch gap-5 xl:gap-6">
            {/* Заголовок занимает левые 6 колонок верхнего ряда */}
            <div className="col-span-6 flex flex-col justify-center pr-6">
              <p className="label text-[var(--aegean)]">Как мы работаем</p>
              <h2
                id="process-title"
                className="display mt-3 text-[clamp(2.2rem,3.1vw,3.05rem)] font-medium leading-[1.1] tracking-[-0.03em] text-[var(--ink)]"
              >
                От первой заявки
                <br />
                до возвращения домой.
                <span className="mt-1.5 block text-[var(--aegean)]">Мы рядом.</span>
              </h2>
            </div>

            {/* 01 и 02 в верхнем ряду справа */}
            <div className="col-span-3">
              <StepCard step={STEPS[0]} />
            </div>
            <div className="col-span-3">
              <StepCard step={STEPS[1]} />
            </div>

            {/* Нижний ряд: 03 — Паспорт Fashion Tours — 04 — 05 */}
            <div className="col-span-3">
              <StepCard step={STEPS[2]} />
            </div>
            <div className="col-span-3 flex items-center justify-center">
              <PassportIllustration />
            </div>
            <div className="col-span-3">
              <StepCard step={STEPS[3]} />
            </div>
            <div className="col-span-3">
              <StepCard step={STEPS[4]} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
