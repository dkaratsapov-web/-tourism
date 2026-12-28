import { MAX_URL, TELEGRAM_URL } from "@/lib/site";

export function Footer() {
  return (
    <footer
      id="contacts"
      className="overflow-hidden bg-[var(--ink)] pt-12 text-white md:pt-14"
    >
      <div className="mx-auto max-w-[1520px] px-[var(--gutter)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-5 text-[12px] font-medium tracking-[0.12em] text-white/60 uppercase">
          <span>Онлайн-турагентство · 15 лет в туризме</span>
          <span>Отдых и индивидуальные маршруты по всему миру</span>
        </div>

        <div className="mt-7 grid gap-6 text-[14px] md:grid-cols-3">
          <div>
            <p className="label text-[var(--sky)]">Мессенджеры</p>
            <div className="mt-3 flex flex-wrap gap-4">
              <a href={TELEGRAM_URL} target="_blank" rel="noopener" className="link-draw inline-flex h-10 items-center text-white">
                Telegram (ссылку уточнить)
              </a>
              <a href={MAX_URL} target="_blank" rel="noopener" className="link-draw inline-flex h-10 items-center text-white">
                MAX (ссылку уточнить)
              </a>
            </div>
          </div>
          <div id="politika" className="scroll-mt-28">
            <p className="label text-[var(--sky)]">Документы</p>
            <p className="mt-3 leading-[1.6] text-white/70">
              Политика обработки персональных данных (152-ФЗ) и реквизиты агентства — готовятся.
            </p>
          </div>
          <div>
            <p className="label text-[var(--sky)]">Примечание</p>
            <p className="mt-3 leading-[1.6] text-white/70">
              Ориентиры цен указаны справочно и зависят от дат и состава поездки. Часть фото — атмосферные иллюстрации до съёмки материалов.
            </p>
          </div>
        </div>
      </div>

      {/* Полноширинный мастхед «в пол» от края до края экрана */}
      <div className="mt-8 w-full overflow-hidden pb-[calc(64px+env(safe-area-inset-bottom))] md:mt-10 md:pb-0">
        <p
          aria-hidden
          className="display -mb-[0.08em] w-full select-none whitespace-nowrap text-center text-[13.2vw] font-semibold leading-[0.78] tracking-[-0.045em] text-white uppercase"
        >
          Fashion Tours
        </p>
      </div>
    </footer>
  );
}
