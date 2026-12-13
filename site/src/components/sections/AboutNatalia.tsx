"use client";

import { Lines } from "@/components/ui/Type";
import { openLeadDialog } from "@/lib/site";

const METRICS = [
  { value: "~15 лет", label: "опыта в туризме" },
  { value: "4 года", label: "жизни в Турции" },
  { value: "до 120 дней", label: "в году на месте в стране" },
] as const;

/**
 * О нас и основателе Наталье: чистый белый фон, портретный слот с liquid-glass плашкой,
 * воздушная 12-колоночная сетка, крупные тонкие цифры и акцент на экспертизе по Турции.
 */
export function AboutNatalia() {
  return (
    <section id="natalia" aria-labelledby="natalia-title" className="bg-white px-[var(--gutter)] pb-24 md:pb-32">
      <div className="mx-auto max-w-[1520px] border-t border-[var(--ink)]/12 pt-20 md:pt-28">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <div
              role="img"
              aria-label="Плейсхолдер: портрет Натальи, основателя Fashion Tours (4:5)"
              data-reveal="photo"
              className="photo relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-[var(--surface)]"
            >
              <div className="photo-mask">
                <div className="photo-in tone-portrait" data-photo-in="" />
              </div>

              <div className="liquid-glass absolute inset-x-4 bottom-4 z-10 rounded-[20px] p-5 md:inset-x-5 md:bottom-5">
                <p className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--ink)]">
                  Наталья · основатель Fashion Tours
                </p>
                <p className="mt-1.5 text-[13.5px] leading-[1.5] text-[var(--ink-soft)]">
                  Лично ведём поездки от первого разговора до возвращения. Слот под реальный портрет Натальи (4:5).
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 lg:pt-2">
            <Lines
              id="natalia-title"
              className="display text-[clamp(2rem,4vw,3.5rem)] text-[var(--ink)]"
              lines={["Fashion Tours — агентство", "с личной ответственностью"]}
            />

            <div data-reveal="fade" className="mt-6 space-y-4 text-[17px] leading-[1.65] text-[var(--ink-soft)]">
              <p>
                Основатель и руководитель агентства — <strong className="font-medium text-[var(--ink)]">Наталья</strong>, в туризме около 15 лет.
                Мы работаем командой вместе с прямыми партнёрами и ведущими туроператорами, поэтому собираем поездки под ключ под ваш бюджет и задачу — от семейного пляжного отдыха до сложных индивидуальных маршрутов.
              </p>
              <p>
                Большинство клиентов приходят к нам по рекомендациям и возвращаются из года в год: мы объясняем реальную разницу между отелями, питанием и локациями и остаёмся на связи во время поездки.
              </p>
            </div>

            <dl
              data-reveal="fade"
              className="mt-10 grid grid-cols-1 divide-y divide-[var(--ink)]/12 border-y border-[var(--ink)]/12 py-6 md:grid-cols-3 md:divide-x md:divide-y-0 md:py-8"
            >
              {METRICS.map((item, i) => (
                <div
                  key={item.value}
                  className={`py-4 first:pt-0 last:pb-0 md:py-0 md:px-6 ${i === 0 ? "md:pl-0" : ""} ${
                    i === METRICS.length - 1 ? "md:pr-0" : ""
                  }`}
                >
                  <dt className="text-[clamp(1.9rem,3.4vw,3.1rem)] font-light leading-none tracking-[-0.04em] tabular-nums text-[var(--ink)]">
                    {item.value}
                  </dt>
                  <dd className="mt-2 text-[14px] leading-snug text-[var(--ink-soft)]">{item.label}</dd>
                </div>
              ))}
            </dl>

            <div data-reveal="fade" className="mt-8 border-l-2 border-[var(--aegean)] pl-5">
              <h3 className="text-[19px] font-medium tracking-[-0.02em] text-[var(--ink)] md:text-[21px]">
                Турция — направление, которое мы знаем изнутри
              </h3>
              <p className="mt-2 text-[15px] leading-[1.6] text-[var(--ink-soft)] md:text-[16px]">
                Наталья прожила в Турции 4 года и регулярно бывает в стране — до 120 дней в году. Многие отели, пляжи, персонал и маршруты проверены лично, поэтому для поездок в Турцию мы даём точные рекомендации без сюрпризов на месте.
              </p>
            </div>

            <div className="mt-9">
              <button
                type="button"
                onClick={() => openLeadDialog()}
                className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-[var(--ink)] pl-6 pr-2 text-[15px] font-medium text-white transition-all duration-300 ease-[var(--ease-expo)] hover:bg-[var(--aegean)] active:scale-[0.98]"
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
        </div>
      </div>
    </section>
  );
}
