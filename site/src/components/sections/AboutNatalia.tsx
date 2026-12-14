"use client";

import { Photo } from "@/components/ui/Media";
import { Lines } from "@/components/ui/Type";
import { openLeadDialog } from "@/lib/site";

const METRICS = [
  { value: "~15 лет", label: "в туризме и работе с партнёрами" },
  { value: "4 года", label: "жизни в Турции" },
  { value: "до 120 дн.", label: "в году Наталья проводит в стране" },
] as const;

const LEFT_UTPS = [
  {
    num: "01",
    title: "Проверяем детали до оплаты",
    text: "Свежесть реновации корпусов, реальный вход в море, питание, стыковки рейсов и точное время дороги из аэропорта.",
  },
  {
    num: "02",
    title: "3–5 точных вариантов вместо каталога",
    text: "Честно показываем плюсы, минусы и полную стоимость с перелётом и трансфером — без скрытых доплат на месте.",
  },
] as const;

const RIGHT_UTPS = [
  {
    num: "03",
    title: "Личная экспертиза по Турции",
    text: "Наталья прожила в стране 4 года и бывает здесь до 120 дней в году: знает обновлённые отели, пляжи и людей на заселении.",
  },
  {
    num: "04",
    title: "Прямая связь, если планы сбились",
    text: "Не оставляем один на один с чат-ботом агрегатора — подключаемся при переносах рейсов, овербукинге и сложных ситуациях.",
  },
] as const;

/**
 * О нас и основателе Наталье:
 * симметричная 3-колоночная композиция — редакционный портрет по центру,
 * описания, цифры и 4 ключевых УТП слева и справа, лёгкая анимированная графика на фоне.
 */
export function AboutNatalia() {
  return (
    <section
      id="natalia"
      aria-labelledby="natalia-title"
      className="relative isolate overflow-hidden bg-white px-[var(--gutter)] pb-24 md:pb-32"
    >
      {/* Лёгкий анимированный фон: мягкие небесные ореолы, орбиты и воздушные дуги */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="animate-ambient-drift absolute -left-[8%] top-[14%] h-[42vw] w-[42vw] max-h-[520px] max-w-[520px] rounded-full bg-[radial-gradient(circle,rgba(169,205,235,0.28)_0%,rgba(169,205,235,0.06)_52%,transparent_74%)]" />
        <div className="animate-ambient-drift-slow absolute -right-[8%] bottom-[8%] h-[40vw] w-[40vw] max-h-[500px] max-w-[500px] rounded-full bg-[radial-gradient(circle,rgba(29,111,150,0.13)_0%,rgba(169,205,235,0.07)_50%,transparent_74%)]" />

        <svg
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          fill="none"
        >
          {/* Медленно вращающиеся концентрические кольца за центральным портретом */}
          <g className="animate-orbit-slow origin-[720px_455px]" stroke="rgba(29, 111, 150, 0.14)" strokeWidth="1">
            <circle cx="720" cy="455" r="275" strokeDasharray="3 12" />
            <circle cx="720" cy="455" r="420" strokeDasharray="1.5 14" />
          </g>
          <g className="animate-orbit-reverse origin-[720px_455px]" stroke="rgba(15, 30, 54, 0.065)" strokeWidth="1">
            <circle cx="720" cy="455" r="345" strokeDasharray="7 18" />
          </g>

          {/* Деликатные бегущие маршрутные дуги слева направо через центр */}
          <path
            d="M -60 610 Q 340 270 720 455 T 1500 265"
            stroke="rgba(29, 111, 150, 0.2)"
            strokeWidth="1.2"
            strokeDasharray="5 11"
            className="animate-route-flow"
          />
          <path
            d="M -50 285 Q 380 620 720 455 T 1490 615"
            stroke="rgba(15, 30, 54, 0.085)"
            strokeWidth="1"
            strokeDasharray="3 13"
            className="animate-route-flow"
            style={{ animationDuration: "24s", animationDirection: "reverse" }}
          />
        </svg>
      </div>

      <div className="mx-auto max-w-[1520px] border-t border-[var(--ink)]/12 pt-20 md:pt-28">
        {/* Оцентрованная шапка блока */}
        <div className="mx-auto max-w-[760px] text-center">
          <p className="label text-[var(--aegean)]">О нас и основателе</p>
          <Lines
            id="natalia-title"
            className="display mx-auto mt-3 max-w-[20ch] text-[clamp(2rem,4vw,3.5rem)] text-[var(--ink)]"
            lines={["Опыт, который страхует", "от плохих номеров"]}
          />
          <p data-reveal="fade" className="mx-auto mt-4 max-w-[40rem] text-[16px] leading-[1.6] text-[var(--ink-soft)] md:text-[17.5px]">
            Агентство основала <strong className="font-medium text-[var(--ink)]">Наталья</strong> — в туризме около 15 лет.
            Мы работаем командой с ведущими туроператорами и прямыми партнёрами, и большинство клиентов приходят к нам по рекомендациям друзей.
          </p>
        </div>

        {/* 3-колоночная композиция: слева описания и УТП, по центру портрет, справа цифры и УТП */}
        <div className="mt-12 grid items-center gap-8 md:mt-16 lg:grid-cols-12 lg:gap-7 xl:gap-10">
          {/* Левая колонка: УТП 01 и 02 */}
          <div data-reveal="fade" className="order-2 space-y-5 lg:order-1 lg:col-span-4">
            {LEFT_UTPS.map((item) => (
              <article
                key={item.num}
                className="rounded-[24px] border border-[var(--ink)]/10 bg-white/85 p-6 shadow-[0_14px_36px_-24px_rgba(15,30,54,0.18)] backdrop-blur-md transition-colors duration-300 hover:border-[var(--aegean)]/35"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-[12px] font-semibold tracking-[0.1em] tabular-nums text-[var(--aegean)]">
                    {item.num}
                  </span>
                  <span aria-hidden className="h-px w-6 bg-[var(--aegean)]/35" />
                </div>
                <h3 className="mt-3 text-[19px] font-medium leading-snug tracking-[-0.02em] text-[var(--ink)] md:text-[20px]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--ink-soft)]">
                  {item.text}
                </p>
              </article>
            ))}
          </div>

          {/* Центральная колонка: портрет по центру */}
          <div className="order-1 lg:order-2 lg:col-span-4">
            <Photo
              id="founder-preview"
              alt="Редакционный превью-портрет основателя Fashion Tours (заменить на реальное фото Натальи)"
              sizes="(min-width: 1024px) 32vw, 92vw"
              pos="50% 18%"
              reveal="photo"
              className="mx-auto aspect-[3/4] w-full max-w-[440px] rounded-[30px] bg-[var(--surface)] shadow-[0_32px_70px_-28px_rgba(15,30,54,0.28)] ring-1 ring-[var(--ink)]/10"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#0f1e36]/55 via-[#0f1e36]/15 to-transparent"
              />
              <span className="liquid-glass absolute left-4 top-4 z-10 rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[0.03em] text-[var(--ink)]">
                Превью · заменить на фото Натальи
              </span>
              <div className="liquid-glass absolute inset-x-4 bottom-4 z-10 rounded-[20px] p-4">
                <p className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--ink)]">
                  Наталья · основатель Fashion Tours
                </p>
                <p className="mt-1 text-[13px] leading-[1.45] text-[var(--ink-soft)]">
                  Личный контроль подбора и поддержка клиентов в сложных ситуациях.
                </p>
              </div>
            </Photo>
          </div>

          {/* Правая колонка: ключевые цифры + УТП 03 и 04 */}
          <div data-reveal="fade" className="order-3 space-y-5 lg:col-span-4">
            <dl className="grid grid-cols-3 divide-x divide-[var(--ink)]/10 rounded-[24px] border border-[var(--ink)]/10 bg-white/85 px-2 py-4 text-center shadow-[0_14px_36px_-24px_rgba(15,30,54,0.18)] backdrop-blur-md">
              {METRICS.map((item) => (
                <div key={item.value} className="px-2">
                  <dt className="text-[clamp(1.25rem,2vw,1.75rem)] font-medium leading-none tracking-[-0.03em] tabular-nums text-[var(--ink)]">
                    {item.value}
                  </dt>
                  <dd className="mt-1.5 text-[11.5px] leading-snug text-[var(--ink-soft)] md:text-[12px]">
                    {item.label}
                  </dd>
                </div>
              ))}
            </dl>

            {RIGHT_UTPS.map((item) => (
              <article
                key={item.num}
                className="rounded-[24px] border border-[var(--ink)]/10 bg-white/85 p-6 shadow-[0_14px_36px_-24px_rgba(15,30,54,0.18)] backdrop-blur-md transition-colors duration-300 hover:border-[var(--aegean)]/35"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-[12px] font-semibold tracking-[0.1em] tabular-nums text-[var(--aegean)]">
                    {item.num}
                  </span>
                  <span aria-hidden className="h-px w-6 bg-[var(--aegean)]/35" />
                </div>
                <h3 className="mt-3 text-[19px] font-medium leading-snug tracking-[-0.02em] text-[var(--ink)] md:text-[20px]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--ink-soft)]">
                  {item.text}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Оцентрованная кнопка действия под 3-колоночной композицией */}
        <div className="mt-12 flex justify-center md:mt-14">
          <button
            type="button"
            onClick={() => openLeadDialog()}
            className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-[var(--ink)] pl-6 pr-2 text-[15px] font-medium text-white shadow-[0_14px_30px_-14px_rgba(15,30,54,0.35)] transition-all duration-300 ease-[var(--ease-expo)] hover:bg-[var(--aegean)] active:scale-[0.98]"
          >
            <span>Обсудить вашу поездку</span>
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
