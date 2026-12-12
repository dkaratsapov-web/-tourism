import { Placeholder } from "@/components/ui/Placeholder";
import { Lines } from "@/components/ui/Type";
import { openLeadDialog } from "@/lib/site";

/**
 * Чистый белый экран: агентство Fashion Tours + основатель Наталья + флагманская экспертиза по Турции.
 */
export function AboutNatalia() {
  return (
    <section id="natalia" aria-labelledby="natalia-title" className="bg-white px-[var(--gutter)] py-20 md:py-28">
      <div className="mx-auto grid max-w-[1220px] items-start gap-12 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <Placeholder
            tone="portrait"
            label="Портрет Натальи — нужна съёмка, вертикаль 4:5"
            className="aspect-[4/5] w-full rounded-[20px]"
          />
        </div>

        <div className="lg:col-span-7 lg:pt-2">
          <p className="label text-[var(--aegean)]">Агентство и основатель</p>
          <Lines
            id="natalia-title"
            className="display mt-3 text-[clamp(2rem,4vw,3.6rem)] text-[var(--ink)]"
            lines={[
              "Fashion Tours — агентство",
              "с личной ответственностью",
            ]}
          />

          <div data-reveal="fade" className="mt-6 space-y-4 text-[17px] leading-[1.65] text-[var(--ink-soft)]">
            <p>
              Основатель и руководитель агентства — <strong className="font-medium text-[var(--ink)]">Наталья</strong>, в туризме около 15 лет.
              Мы работаем командой вместе с прямыми партнёрами и ведущими туроператорами, поэтому собираем поездки под ключ под любой бюджет и задачу — от семейного пляжного отдыха до сложных индивидуальных маршрутов.
            </p>
            <p>
              Большинство клиентов приходят к нам по рекомендациям и возвращаются из года в год: мы объясняем реальную разницу между отелями, питанием и локациями и остаёмся на связи во время поездки.
            </p>
          </div>

          {/* Флагманский блок про Турцию — подчёркивает особую экспертизу, не ограничивая географию */}
          <div
            data-reveal="fade"
            className="mt-8 rounded-[20px] border border-[var(--ink)]/10 bg-[var(--surface)] p-6 md:p-8"
          >
            <p className="label text-[var(--aegean)]">Особая экспертиза</p>
            <h3 className="mt-2 text-[22px] font-medium tracking-[-0.02em] text-[var(--ink)] md:text-[25px]">
              Турция — направление, которое мы знаем изнутри
            </h3>
            <p className="mt-3 text-[15px] leading-[1.6] text-[var(--ink-soft)] md:text-[16px]">
              Наталья прожила в Турции 4 года и регулярно бывает в стране — до 120 дней в году. Многие отели, пляжи, персонал и маршруты проверены лично, поэтому для поездок в Турцию мы даём максимально точные рекомендации без сюрпризов на месте.
            </p>
            <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-[var(--ink)]/10 pt-5">
              {[
                ["~15 лет", "опыта в туризме"],
                ["4 года", "жизни в Турции"],
                ["Весь мир", "от пляжей до маршрутов"],
              ].map(([num, desc]) => (
                <div key={num}>
                  <dt className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink)] md:text-[24px]">{num}</dt>
                  <dd className="mt-1 text-[13px] leading-snug text-[var(--ink-soft)]">{desc}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-7">
            <AboutCta />
          </div>
        </div>
      </div>
    </section>
  );
}

function AboutCta() {
  return (
    <a
      href="#zayavka"
      className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--ink)] px-7 text-[15px] font-medium text-white transition-colors hover:bg-[var(--aegean)]"
    >
      Обсудить вашу поездку
      <span aria-hidden>→</span>
    </a>
  );
}

void openLeadDialog;
