import { MAX_URL, TELEGRAM_URL } from "@/lib/site";

export function Footer() {
  return (
    <footer
      id="contacts"
      className="overflow-hidden bg-[var(--ink)] px-[var(--gutter)] pb-[calc(84px+env(safe-area-inset-bottom))] pt-10 text-white md:pb-10 md:pt-14"
    >
      <div className="mx-auto max-w-[1520px]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 text-[12px] font-medium tracking-[0.12em] text-white/60 uppercase">
          <span>Онлайн-турагентство · ~15 лет опыта</span>
          <span>Отдых и индивидуальные маршруты по всему миру</span>
        </div>

        <p
          aria-hidden
          className="display select-none whitespace-nowrap text-center text-[clamp(2.75rem,11.6vw,11.8rem)] font-semibold leading-[0.88] tracking-[-0.045em] text-white uppercase"
        >
          Fashion Tours
        </p>

        <div className="mt-8 grid gap-6 border-t border-white/15 pt-7 text-[14px] md:mt-10 md:grid-cols-3">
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
          <div>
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
    </footer>
  );
}
