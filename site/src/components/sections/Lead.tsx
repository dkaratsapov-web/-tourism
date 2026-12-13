"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  DESTINATIONS,
  LEAD_DIALOG_EVENT,
  LEAD_DIALOG_ID,
  LEAD_ID,
  MAX_URL,
  TELEGRAM_URL,
  telegramLink,
  type TripDestination,
} from "@/lib/site";
import { CONTACT_ERRORS, CONTACT_LABELS, readContact, type ContactMethod } from "@/lib/contact";
import { ContactFields } from "@/components/ui/ContactFields";
import { Lines } from "@/components/ui/Type";

const CHIPS = [...DESTINATIONS.map((d) => d.chip), "Другая страна / маршрут", "Пока не определились"];

const LEAD_FACTS = [
  {
    n: "01",
    title: "Без 20 часов в поиске",
    text: "Отбираем 3–5 отелей с разбором плюсов, минусов и полной ценой без скрытых доплат.",
  },
  {
    n: "02",
    title: "~15 лет опыта по всему миру",
    text: "Турция, ОАЭ, Египет, Мальдивы, Азия, круизы и сложные составные маршруты.",
  },
  {
    n: "03",
    title: "Живой агент вместо чат-бота",
    text: "Сопровождаем в Telegram и MAX от вылета до возвращения домой.",
  },
] as const;

type Errors = Partial<Record<"name" | "contact" | "consent", string>>;

const field =
  "mt-1.5 block w-full rounded-[14px] border border-transparent bg-[var(--surface)]/70 px-4 py-3 text-[16px] text-[var(--ink)] outline-none transition-[background-color,border-color,box-shadow] duration-200 placeholder:text-[var(--ink-soft)] focus:border-[var(--aegean)] focus:bg-white focus:shadow-[0_0_0_3px_rgb(169_205_235/0.45)] aria-[invalid=true]:border-[var(--brick)] aria-[invalid=true]:bg-white";

function buildMessage(v: {
  name: string;
  contact: string;
  contactMethod: ContactMethod;
  when: string;
  who: string;
  budget: string;
  dest: string[];
  comment: string;
}) {
  return [
    "Заявка с сайта Fashion Tours",
    `Имя: ${v.name}`,
    `${CONTACT_LABELS[v.contactMethod]}: ${v.contact}`,
    v.when && `Когда: ${v.when}`,
    v.who && `Кто едет: ${v.who}`,
    v.budget && `Ориентир бюджета: ${v.budget}`,
    v.dest.length ? `Направление: ${v.dest.join(", ")}` : "",
    v.comment && `Комментарий: ${v.comment}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Чистая минималистичная форма заявки без email (только Telegram, MAX или телефон).
 */
export function Lead({ popup }: { popup?: { destination?: TripDestination } }) {
  const uid = useId();
  const [name, setName] = useState("");
  const [when, setWhen] = useState("");
  const [who, setWho] = useState("");
  const [budget, setBudget] = useState("");
  const [comment, setComment] = useState("");
  const [dest, setDest] = useState<string[]>(() => (popup?.destination ? [popup.destination.chip] : []));
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const toggle = (c: string) => setDest((d) => (d.includes(c) ? d.filter((x) => x !== c) : [...d, c]));

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Errors = {};
    const { value: contact, method: contactMethod } = readContact(new FormData(e.currentTarget));
    if (!name.trim()) next.name = "Напишите, как к вам обращаться.";
    if (!contact) next.contact = CONTACT_ERRORS[contactMethod];
    if (!consent) next.consent = "Подтвердите согласие на обработку персональных данных.";
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(`${uid}-${Object.keys(next)[0]}`)?.focus();
      return;
    }
    const text = buildMessage({ name: name.trim(), contact, contactMethod, when, who, budget, dest, comment });
    window.open(telegramLink(text), "_blank", "noopener");
    setSent(text);
  };

  const copy = async () => {
    if (!sent) return;
    try {
      await navigator.clipboard.writeText(sent);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`${uid}-${k}-err`} className="mt-1.5 text-[14px] text-[var(--brick)]">
        {errors[k]}
      </p>
    ) : null;

  const headingId = popup ? `${LEAD_DIALOG_ID}-title` : "lead-title";

  return (
    <section
      id={popup ? undefined : LEAD_ID}
      aria-labelledby={headingId}
      className={popup ? "bg-white p-5 pt-6 sm:p-8" : "bg-[var(--surface)] px-[var(--gutter)] py-24 md:py-32"}
    >
      <div className="mx-auto max-w-[1520px]">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {!popup && (
            <div className="lg:sticky lg:top-[calc(var(--header-h)+28px)] lg:col-span-5">
              <Lines
                id={headingId}
                className="display max-w-[14ch] text-[clamp(2.2rem,4.4vw,3.8rem)] text-[var(--ink)]"
                lines={["Узнайте, куда реально", "стоит лететь в ваши даты"]}
              />
              <p className="mt-5 max-w-[26rem] text-[16px] leading-[1.6] text-[var(--ink-soft)]">
                Назовите бюджет, даты и состав поездки. Подготовим 3–5 отобранных вариантов с итоговой ценой и напишем в Telegram, MAX или позвоним.
              </p>

              <dl className="mt-8 divide-y divide-[var(--ink)]/10 border-y border-[var(--ink)]/10">
                {LEAD_FACTS.map((fact) => (
                  <div key={fact.n} className="flex items-start gap-4 py-4">
                    <dt className="w-7 shrink-0 pt-0.5 text-[12px] font-medium tracking-[0.08em] tabular-nums text-[var(--aegean)]">
                      {fact.n}
                    </dt>
                    <dd className="min-w-0">
                      <p className="text-[15px] font-medium text-[var(--ink)]">{fact.title}</p>
                      <p className="mt-1 text-[13.5px] leading-[1.5] text-[var(--ink-soft)]">{fact.text}</p>
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={TELEGRAM_URL}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--ink)]/14 bg-white/90 px-5 text-[14px] font-medium text-[var(--ink)] shadow-[0_12px_28px_-16px_rgba(15,30,54,0.18)] backdrop-blur-md transition-colors hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
                >
                  Написать в Telegram
                  <span aria-hidden>↗</span>
                </a>
                <a
                  href={MAX_URL}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--ink)]/14 bg-white/90 px-5 text-[14px] font-medium text-[var(--ink)] shadow-[0_12px_28px_-16px_rgba(15,30,54,0.18)] backdrop-blur-md transition-colors hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
                >
                  Написать в MAX
                  <span aria-hidden>↗</span>
                </a>
              </div>
            </div>
          )}

          <div className={popup ? "lg:col-span-12" : "lg:col-span-7"}>
            {popup && (
              <div className="mb-6 pr-10">
                <p className="label text-[var(--aegean)]">{popup.destination ? popup.destination.city : "Заявка на подбор"}</p>
                <h2 id={headingId} className="display mt-2 text-[clamp(1.8rem,4vw,2.6rem)] text-[var(--ink)]">
                  Назовите даты и бюджет
                </h2>
              </div>
            )}

            {sent ? (
              <div
                role="status"
                className={
                  popup
                    ? "rounded-[22px] bg-[var(--surface)] p-6 md:p-8"
                    : "rounded-[28px] bg-white p-6 shadow-[0_28px_64px_-32px_rgba(15,30,54,0.14)] sm:p-8 md:p-10"
                }
              >
                <p className="label text-[var(--aegean)]">Заявка сформирована</p>
                <h3 className="mt-2 text-[26px] font-semibold tracking-[-0.02em] text-[var(--ink)]">Текст заявки готов</h3>
                <p className="mt-2 text-[15px] leading-[1.6] text-[var(--ink-soft)]">
                  Мы открыли Telegram с готовым сообщением. Если окно не открылось — нажмите кнопку ниже или скопируйте текст и отправьте в Telegram или MAX.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={telegramLink(sent)}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex h-11 items-center rounded-full bg-[var(--ink)] px-6 text-[14px] font-medium text-white hover:bg-[var(--aegean)]"
                  >
                    Открыть Telegram
                  </a>
                  <button
                    type="button"
                    onClick={copy}
                    className="inline-flex h-11 cursor-pointer items-center rounded-full border border-[var(--ink)]/20 bg-white px-5 text-[14px] font-medium text-[var(--ink)] hover:border-[var(--ink)]"
                  >
                    {copied ? "Скопировано" : "Скопировать текст"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(null);
                      requestAnimationFrame(() => document.getElementById(`${uid}-name`)?.focus());
                    }}
                    className="inline-flex h-11 cursor-pointer items-center px-3 text-[14px] text-[var(--ink-soft)] underline underline-offset-4"
                  >
                    Изменить заявку
                  </button>
                </div>
              </div>
            ) : (
              <form
                noValidate
                onSubmit={submit}
                method="dialog"
                aria-label="Заявка на подбор поездки"
                className={
                  popup
                    ? "grid gap-5"
                    : "grid gap-6 rounded-[28px] bg-white p-6 shadow-[0_28px_64px_-32px_rgba(15,30,54,0.14)] sm:p-8 md:p-10"
                }
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${uid}-name`} className="block text-[14px] font-medium text-[var(--ink)]">
                      Как к вам обращаться *
                    </label>
                    <input
                      id={`${uid}-name`}
                      name="name"
                      autoComplete="given-name"
                      placeholder="Ваше имя"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? `${uid}-name-err` : undefined}
                      className={field}
                    />
                    {err("name")}
                  </div>

                  <ContactFields
                    id={`${uid}-contact`}
                    inputClass={field}
                    labelClass="block text-[14px] font-medium text-[var(--ink)]"
                    error={errors.contact}
                    onEdit={() => setErrors((previous) => (previous.contact ? { ...previous, contact: undefined } : previous))}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <label htmlFor={`${uid}-when`} className="block text-[14px] font-medium text-[var(--ink)]">
                      Когда планируете
                    </label>
                    <input
                      id={`${uid}-when`}
                      name="when"
                      value={when}
                      onChange={(e) => setWhen(e.target.value)}
                      placeholder="Июнь / осень"
                      className={field}
                    />
                  </div>
                  <div>
                    <label htmlFor={`${uid}-who`} className="block text-[14px] font-medium text-[var(--ink)]">
                      Кто едет
                    </label>
                    <input
                      id={`${uid}-who`}
                      name="who"
                      value={who}
                      onChange={(e) => setWho(e.target.value)}
                      placeholder="2 взрослых, ребёнок 6 лет"
                      className={field}
                    />
                  </div>
                  <div>
                    <label htmlFor={`${uid}-budget`} className="block text-[14px] font-medium text-[var(--ink)]">
                      Ориентир бюджета
                    </label>
                    <input
                      id={`${uid}-budget`}
                      name="budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder="Например, до 400 тыс. ₽"
                      className={field}
                    />
                  </div>
                </div>

                <fieldset>
                  <legend className="block text-[14px] font-medium text-[var(--ink)]">Интересующие направления</legend>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {CHIPS.map((c) => {
                      const on = dest.includes(c);
                      return (
                        <label
                          key={c}
                          className={`flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-[14px] transition-colors ${
                            on
                              ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                              : "border-[var(--ink)]/14 bg-[var(--surface)]/65 text-[var(--ink)] hover:border-[var(--ink)]/40 hover:bg-white"
                          }`}
                        >
                          <input
                            type="checkbox"
                            name="dest"
                            value={c}
                            checked={on}
                            onChange={() => toggle(c)}
                            className="sr-only"
                          />
                          {c}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <label htmlFor={`${uid}-comment`} className="block text-[14px] font-medium text-[var(--ink)]">
                    Пожелания к отдыху
                  </label>
                  <textarea
                    id={`${uid}-comment`}
                    name="comment"
                    rows={3}
                    placeholder="Например: пологий песок для ребёнка, свежий номер, прямой перелёт"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className={`${field} resize-y`}
                  />
                </div>

                <div>
                  <label htmlFor={`${uid}-consent`} className="flex cursor-pointer items-start gap-3 py-1 text-[13px] leading-[1.5] text-[var(--ink-soft)]">
                    <input
                      id={`${uid}-consent`}
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      aria-invalid={!!errors.consent}
                      aria-describedby={errors.consent ? `${uid}-consent-err` : undefined}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--ink)]"
                    />
                    <span>Согласен(на) на обработку персональных данных по 152-ФЗ. Политика обработки данных — документ готовится.</span>
                  </label>
                  {err("consent")}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="submit"
                    className="group relative isolate inline-flex h-14 cursor-pointer select-none items-center justify-between gap-4 overflow-hidden rounded-full bg-[var(--ink)] pl-7 pr-2.5 text-[15px] font-medium text-white transition-transform duration-150 ease-[var(--ease-ui)] active:scale-[0.97]"
                  >
                    <span
                      aria-hidden
                      className="absolute inset-0 -z-10 origin-left scale-x-0 bg-[var(--aegean)] transition-transform duration-500 ease-[var(--ease-expo)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
                    />
                    <span className="whitespace-nowrap">Получить подборку</span>
                    <span
                      aria-hidden
                      className="grid aspect-square h-[calc(100%-12px)] place-items-center rounded-full bg-white text-[var(--ink)] transition-transform duration-300 ease-[var(--ease-expo)] group-hover:translate-x-0.5 group-hover:-rotate-45"
                    >
                      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <path d="M2 8h11M9 4l4 4-4 4" />
                      </svg>
                    </span>
                  </button>
                  <span className="text-[13px] text-[var(--ink-soft)]">* — обязательные поля</span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function LeadDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [popup, setPopup] = useState<{ destination?: TripDestination } | null>(null);

  useEffect(() => {
    const show = (event: Event) => {
      const destination = (event as CustomEvent<TripDestination | undefined>).detail;
      setPopup({ destination });
      const el = dialog.current;
      if (el && !el.open) el.showModal();
    };
    window.addEventListener(LEAD_DIALOG_EVENT, show);
    return () => window.removeEventListener(LEAD_DIALOG_EVENT, show);
  }, []);

  return (
    <dialog
      ref={dialog}
      id={LEAD_DIALOG_ID}
      aria-labelledby={`${LEAD_DIALOG_ID}-title`}
      data-lenis-prevent
      onClose={() => setPopup(null)}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(calc(100%-2rem),46rem)] max-w-none overflow-y-auto overscroll-contain rounded-[28px] bg-white text-[var(--ink)] shadow-[0_24px_80px_rgba(15,30,54,0.34)] backdrop:bg-[var(--ink)]/55 backdrop:backdrop-blur-[4px]"
    >
      <div className="pointer-events-none sticky top-0 z-20 -mb-14 flex h-14 justify-end p-3">
        <button
          type="button"
          aria-label="Закрыть заявку"
          onClick={() => dialog.current?.close()}
          className="pointer-events-auto grid size-10 cursor-pointer place-items-center rounded-full border border-[var(--ink)]/15 bg-white text-[22px] text-[var(--ink)] hover:bg-[var(--surface)]"
        >
          ×
        </button>
      </div>
      {popup && <Lead popup={popup} />}
    </dialog>
  );
}
