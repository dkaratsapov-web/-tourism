import { MAX_URL, TELEGRAM_URL } from "@/lib/site";

export function Footer() {
  return (
    <footer id="contacts" className="bg-[var(--ink)] px-[var(--gutter)] pb-[calc(84px+env(safe-area-inset-bottom))] pt-12 text-white md:pb-10 md:pt-14">
      <div className="mx-auto max-w-[1520px]">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/15 pb-8">
          <p className="text-[28px] font-semibold tracking-[-0.03em] md:text-[36px]">Fashion Tours</p>
          <p className="text-[14px] text-white/70">Онлайн-турагентство · отдых и индивидуальные маршруты по всему миру</p>
        </div>

        <div className="mt-8 grid gap-6 text-[14px] md:grid-cols-3">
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
