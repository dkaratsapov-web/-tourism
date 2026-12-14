"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  DESTINATIONS,
  LEAD_DIALOG_EVENT,
  LEAD_DIALOG_ID,
  LEAD_ID,
  MAX_URL,
  TELEGRAM_URL,
  asset,
  telegramLink,
  type TripDestination,
} from "@/lib/site";
import { CONTACT_ERRORS, CONTACT_LABELS, readContact, type ContactMethod } from "@/lib/contact";
import { ContactFields } from "@/components/ui/ContactFields";
import { Lines } from "@/components/ui/Type";

const CHIPS = [...DESTINATIONS.map((d) => d.chip), "Другая страна / маршрут", "Пока не определились"];

const WHEN_PRESETS = ["Ближайший месяц", "Лето", "Осень / зима"] as const;
const WHO_PRESETS = ["Вдвоём", "Семья с детьми", "Компания"] as const;
const BUDGET_PRESETS = ["до 250 тыс. ₽", "250–400 тыс. ₽", "400+ тыс. ₽"] as const;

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
  "mt-1.5 block w-full rounded-[14px] border border-[var(--ink)]/10 bg-[#f7f8fb] px-4 py-3 text-[15.5px] text-[var(--ink)] outline-none transition-[background-color,border-color,box-shadow] duration-200 placeholder:text-[var(--ink-soft)]/75 hover:border-[var(--ink)]/22 focus:border-[var(--aegean)] focus:bg-white focus:shadow-[0_0_0_3px_rgb(169_205_235/0.38)] aria-[invalid=true]:border-[var(--brick)] aria-[invalid=true]:bg-white";

const fieldCompact =
  "mt-1 block w-full rounded-[12px] border border-[var(--ink)]/10 bg-[#f7f8fb] px-3.5 py-2 text-[14.5px] text-[var(--ink)] outline-none transition-[background-color,border-color,box-shadow] duration-200 placeholder:text-[var(--ink-soft)]/75 hover:border-[var(--ink)]/22 focus:border-[var(--aegean)] focus:bg-white focus:shadow-[0_0_0_3px_rgb(169_205_235/0.38)] aria-[invalid=true]:border-[var(--brick)] aria-[invalid=true]:bg-white";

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

function NataliaQuoteCard({ dark = false }: { dark?: boolean }) {
  return (
    <figure
      className={
        dark
          ? "rounded-[20px] border border-white/14 bg-white/[0.06] p-5 backdrop-blur-md"
          : "rounded-[22px] border border-[var(--ink)]/10 bg-white p-5 shadow-[0_18px_44px_-28px_rgba(15,30,54,0.2)]"
      }
    >
      <div className="flex items-center gap-3.5">
        <div
          className={`relative size-12 shrink-0 overflow-hidden rounded-full ring-2 ${
            dark ? "ring-[#e6c18a]/50" : "ring-[var(--sky)]/60"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset("/media/w/founder-preview-640.webp")}
            alt="Наталья, основатель Fashion Tours"
            width={96}
            height={96}
            loading="lazy"
            className="h-full w-full object-cover object-top"
          />
        </div>
        <div className="min-w-0">
          <figcaption className={`text-[14px] font-semibold ${dark ? "text-white" : "text-[var(--ink)]"}`}>
            Наталья · основатель Fashion Tours
          </figcaption>
          <p className={`text-[12px] ${dark ? "text-[#e6c18a]" : "text-[var(--aegean)]"}`}>
            ~15 лет в туризме · личный контроль подбора
          </p>
        </div>
      </div>

      <blockquote
        className={`mt-3.5 text-[13.5px] leading-[1.58] ${
          dark ? "text-white/85" : "text-[var(--ink-soft)]"
        }`}
      >
        «На фото все пятёрки одинаковые. Я всегда сначала уточняю, с кем вы летите и что для вас важно — и сразу отсекаю отели, где экономят на номерах, питании или заходе в море».
      </blockquote>
    </figure>
  );
}

/**
 * Премиальная интерактивная форма заявки (только Telegram, MAX или телефон):
 * быстрые пресеты дат/состава/бюджета, живой прогресс-бар и посадочный талон заявки,
 * редакционная цитата от Натальи.
 */
export function Lead({ popup }: { popup?: { destination?: TripDestination } }) {
  const uid = useId();
  const [name, setName] = useState("");
  const [contactLive, setContactLive] = useState<{ method: ContactMethod; value: string }>({
    method: "telegram",
    value: "",
  });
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

  const inputCls = popup ? fieldCompact : field;

  // Живой расчёт готовности заявки (6 критериев) для плавной полоски прогресса
  const filledCount =
    (name.trim() ? 1 : 0) +
    (contactLive.value.trim() ? 1 : 0) +
    (when.trim() ? 1 : 0) +
    (who.trim() ? 1 : 0) +
    (budget.trim() ? 1 : 0) +
    (dest.length > 0 ? 1 : 0);
  const progressPct = Math.max(12, Math.round((filledCount / 6) * 100));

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
      <p id={`${uid}-${k}-err`} className="mt-1.5 text-[13.5px] text-[var(--brick)]">
        {errors[k]}
      </p>
    ) : null;

  const headingId = popup ? `${LEAD_DIALOG_ID}-title` : "lead-title";

  const formBody = sent ? (
    <div
      role="status"
      className={
        popup
          ? "rounded-[22px] bg-[#f7f8fb] p-6 md:p-8"
          : "rounded-[28px] border border-[var(--ink)]/8 bg-white p-6 shadow-[0_28px_64px_-32px_rgba(15,30,54,0.16)] sm:p-8 md:p-10"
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
          ? "grid gap-3.5"
          : "grid gap-6 rounded-[28px] border border-[var(--ink)]/8 bg-white p-6 shadow-[0_28px_64px_-32px_rgba(15,30,54,0.16)] sm:p-8 md:p-10"
      }
    >
      {/* Интерактивный индикатор заполнения заявки */}
      <div className={`flex items-center justify-between gap-3 ${popup ? "pr-11" : ""}`}>
        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[var(--ink)]/8">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--aegean)] via-[var(--ink)] to-[#c79d63] transition-[width] duration-500 ease-[var(--ease-expo)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span className="shrink-0 text-[11.5px] font-medium tabular-nums text-[var(--ink-soft)]">
          {filledCount === 0
            ? "Пара штрихов до подборки"
            : filledCount < 6
              ? `Заполнено ${filledCount} из 6`
              : "Готово к отправке"}
        </span>
      </div>

      {/* Имя и способ связи */}
      <div className={popup ? "grid gap-3.5 sm:grid-cols-2" : "grid gap-5 sm:grid-cols-2"}>
        <div>
          <label htmlFor={`${uid}-name`} className="block text-[13px] font-medium text-[var(--ink)]">
            Как к вам обращаться *
          </label>
          <input
            id={`${uid}-name`}
            name="name"
            autoComplete="given-name"
            placeholder="Ваше имя"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${uid}-name-err` : undefined}
            className={inputCls}
          />
          {err("name")}
        </div>

        <ContactFields
          id={`${uid}-contact`}
          inputClass={inputCls}
          labelClass="block text-[13px] font-medium text-[var(--ink)]"
          error={errors.contact}
          compact={!!popup}
          onValueChange={setContactLive}
          onEdit={() => setErrors((previous) => (previous.contact ? { ...previous, contact: undefined } : previous))}
        />
      </div>

      {/* Даты, состав и бюджет с быстрыми интерактивными пресетами */}
      <div className={popup ? "grid gap-3 sm:grid-cols-3" : "grid gap-4 sm:grid-cols-3"}>
        <div>
          <label htmlFor={`${uid}-when`} className="block text-[13px] font-medium text-[var(--ink)]">
            Когда планируете
          </label>
          <input
            id={`${uid}-when`}
            name="when"
            value={when}
            onChange={(e) => setWhen(e.target.value)}
            placeholder="Июнь / осень"
            className={inputCls}
          />
          <div className="mt-1.5 flex flex-wrap gap-1">
            {WHEN_PRESETS.map((preset) => {
              const active = when === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setWhen(active ? "" : preset)}
                  className={`cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    active
                      ? "bg-[var(--ink)] text-white"
                      : "bg-[var(--surface)] text-[var(--ink-soft)] hover:bg-[var(--ink)]/10 hover:text-[var(--ink)]"
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor={`${uid}-who`} className="block text-[13px] font-medium text-[var(--ink)]">
            Кто едет
          </label>
          <input
            id={`${uid}-who`}
            name="who"
            value={who}
            onChange={(e) => setWho(e.target.value)}
            placeholder="2 взрослых, ребёнок 6 лет"
            className={inputCls}
          />
          <div className="mt-1.5 flex flex-wrap gap-1">
            {WHO_PRESETS.map((preset) => {
              const active = who === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setWho(active ? "" : preset)}
                  className={`cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    active
                      ? "bg-[var(--ink)] text-white"
                      : "bg-[var(--surface)] text-[var(--ink-soft)] hover:bg-[var(--ink)]/10 hover:text-[var(--ink)]"
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor={`${uid}-budget`} className="block text-[13px] font-medium text-[var(--ink)]">
            Ориентир бюджета
          </label>
          <input
            id={`${uid}-budget`}
            name="budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="Например, до 400 тыс. ₽"
            className={inputCls}
          />
          <div className="mt-1.5 flex flex-wrap gap-1">
            {BUDGET_PRESETS.map((preset) => {
              const active = budget === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setBudget(active ? "" : preset)}
                  className={`cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    active
                      ? "bg-[var(--ink)] text-white"
                      : "bg-[var(--surface)] text-[var(--ink-soft)] hover:bg-[var(--ink)]/10 hover:text-[var(--ink)]"
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Интерактивные чипы направлений с галочкой */}
      <fieldset>
        <legend className="block text-[13px] font-medium text-[var(--ink)]">Интересующие направления</legend>
        <div className={popup ? "mt-1.5 flex flex-wrap gap-1.5" : "mt-2.5 flex flex-wrap gap-2"}>
          {CHIPS.map((c) => {
            const on = dest.includes(c);
            return (
              <label
                key={c}
                className={`inline-flex cursor-pointer select-none items-center gap-1.5 rounded-full border font-medium transition-all duration-200 active:scale-[0.97] ${
                  popup ? "min-h-8 px-3 text-[12.5px]" : "min-h-10 px-3.5 text-[13.5px]"
                } ${
                  on
                    ? "border-[var(--ink)] bg-[var(--ink)] text-white shadow-[0_8px_18px_-10px_rgba(15,30,54,0.65)]"
                    : "border-[var(--ink)]/12 bg-[#f7f8fb] text-[var(--ink)] hover:border-[var(--ink)]/35 hover:bg-white"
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
                {on && (
                  <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden>
                    <path d="M2 6.2 4.7 9 10 3.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                <span>{c}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${uid}-comment`} className="block text-[13px] font-medium text-[var(--ink)]">
          Пожелания к отдыху
        </label>
        {popup ? (
          <input
            id={`${uid}-comment`}
            name="comment"
            placeholder="Например: пологий песок для ребёнка, свежий номер, прямой перелёт"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className={inputCls}
          />
        ) : (
          <textarea
            id={`${uid}-comment`}
            name="comment"
            rows={3}
            placeholder="Например: пологий песок для ребёнка, свежий номер, прямой перелёт"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className={`${inputCls} resize-y`}
          />
        )}
      </div>

      <div>
        <label htmlFor={`${uid}-consent`} className="flex cursor-pointer items-start gap-2.5 py-0.5 text-[12px] leading-[1.45] text-[var(--ink-soft)]">
          <input
            id={`${uid}-consent`}
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              if (errors.consent) setErrors((prev) => ({ ...prev, consent: undefined }));
            }}
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? `${uid}-consent-err` : undefined}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--ink)]"
          />
          <span>Согласен(на) на обработку персональных данных по 152-ФЗ. Политика обработки данных — документ готовится.</span>
        </label>
        {err("consent")}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
        <button
          type="submit"
          className={`group relative isolate inline-flex cursor-pointer select-none items-center justify-between gap-3.5 overflow-hidden rounded-full bg-[var(--ink)] pl-6 pr-2 text-[14.5px] font-medium text-white shadow-[0_14px_30px_-14px_rgba(15,30,54,0.55)] transition-transform duration-150 ease-[var(--ease-ui)] active:scale-[0.97] ${
            popup ? "h-11" : "h-13"
          }`}
        >
          <span
            aria-hidden
            className="absolute inset-0 -z-10 origin-left scale-x-0 bg-[var(--aegean)] transition-transform duration-500 ease-[var(--ease-expo)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
          />
          <span className="whitespace-nowrap">Получить подборку</span>
          <span
            aria-hidden
            className="grid aspect-square h-[calc(100%-10px)] place-items-center rounded-full bg-white text-[var(--ink)] transition-transform duration-300 ease-[var(--ease-expo)] group-hover:translate-x-0.5 group-hover:-rotate-45"
          >
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M2 8h11M9 4l4 4-4 4" />
            </svg>
          </span>
        </button>
        <span className="text-[12.5px] text-[var(--ink-soft)]">* — обязательные поля</span>
      </div>
    </form>
  );

  // Режим модального окна: компактная двухколоночная консьерж-карточка в 1 экран без скролла на ПК
  if (popup) {
    return (
      <section aria-labelledby={headingId} className="grid bg-white lg:grid-cols-12">
        {/* Левая тёмно-сапфировая консьерж-панель с полной живой сводкой всех полей и цитатой Натальи */}
        <aside className="relative flex flex-col justify-between overflow-hidden bg-[#0c1b33] p-5 text-white sm:p-6 lg:col-span-5 lg:p-6">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[radial-gradient(circle,rgba(230,193,138,0.2)_0%,transparent_70%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -left-20 size-72 rounded-full bg-[radial-gradient(circle,rgba(169,205,235,0.18)_0%,transparent_70%)]"
          />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[10.5px] font-semibold tracking-[0.09em] text-[#e6c18a] uppercase">
              <span className="size-1.5 rounded-full bg-[#e6c18a]" />
              {popup.destination ? popup.destination.city : "Личный подбор Fashion Tours"}
            </span>

            <h2 id={headingId} className="display mt-3 text-[clamp(1.6rem,2.6vw,2.15rem)] leading-[1.08] text-white">
              Назовите даты и бюджет
            </h2>
            <p className="mt-2 text-[13.5px] leading-[1.52] text-white/75">
              Подготовим 3–5 честных вариантов с полной ценой (перелёт + трансфер) и разбором нюансов каждого отеля.
            </p>

            {/* Живая полная сводка «Ваш запрос» — отображает все поля формы в реальном времени */}
            <div className="mt-4 space-y-2 rounded-[16px] border border-white/12 bg-white/[0.05] p-3.5">
              <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.1em] text-white/50 uppercase">
                <span>Ваш запрос</span>
                <span>{dest.length ? `${dest.length} напр.` : "черновик"}</span>
              </div>

              {(name.trim() || contactLive.value.trim()) && (
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12.5px] text-white">
                  {name.trim() && <span className="font-semibold">{name.trim()}</span>}
                  {contactLive.value.trim() && (
                    <span className="text-white/75">
                      {CONTACT_LABELS[contactLive.method]}: {contactLive.value.trim()}
                    </span>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {dest.length > 0 ? (
                  dest.map((item) => (
                    <span key={item} className="rounded-full bg-white/14 px-2.5 py-0.5 text-[11.5px] font-medium text-white">
                      {item}
                    </span>
                  ))
                ) : (
                  <span className="text-[12px] text-white/55">Выберите страну справа</span>
                )}
              </div>

              {(when.trim() || who.trim() || budget.trim()) && (
                <div className="flex flex-wrap gap-x-2.5 gap-y-1 border-t border-white/10 pt-2 text-[11.5px] text-[#e6c18a]">
                  {when.trim() && <span>✈ {when.trim()}</span>}
                  {who.trim() && <span>· {who.trim()}</span>}
                  {budget.trim() && <span>· {budget.trim()}</span>}
                </div>
              )}

              {comment.trim() && (
                <p className="line-clamp-2 border-t border-white/10 pt-2 text-[11.5px] leading-[1.45] text-white/78">
                  «{comment.trim()}»
                </p>
              )}
            </div>
          </div>

          <div className="relative z-10 mt-4 space-y-3">
            <NataliaQuoteCard dark />
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-white/60">
              <li>• Полная цена без доплат</li>
              <li>• Telegram / MAX без спама</li>
            </ul>
          </div>
        </aside>

        {/* Правая светлая часть: компактная интерактивная форма в 1 экран */}
        <div className="p-5 sm:p-6 lg:col-span-7 lg:p-6">{formBody}</div>
      </section>
    );
  }

  // Основная секция формы на странице
  return (
    <section
      id={LEAD_ID}
      aria-labelledby={headingId}
      className="bg-[var(--surface)] px-[var(--gutter)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1520px]">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+28px)] lg:col-span-5">
            <Lines
              id={headingId}
              className="display max-w-[14ch] text-[clamp(2.2rem,4.4vw,3.8rem)] text-[var(--ink)]"
              lines={["Узнайте, куда реально", "стоит лететь в ваши даты"]}
            />
            <p className="mt-5 max-w-[26rem] text-[16px] leading-[1.6] text-[var(--ink-soft)]">
              Назовите бюджет, даты и состав поездки. Подготовим 3–5 отобранных вариантов с итоговой ценой и напишем в Telegram, MAX или позвоним.
            </p>

            <div className="mt-7">
              <NataliaQuoteCard />
            </div>

            <dl className="mt-7 divide-y divide-[var(--ink)]/10 border-y border-[var(--ink)]/10">
              {LEAD_FACTS.map((fact) => (
                <div key={fact.n} className="flex items-start gap-4 py-3.5">
                  <dt className="w-7 shrink-0 pt-0.5 text-[12px] font-medium tracking-[0.08em] tabular-nums text-[var(--aegean)]">
                    {fact.n}
                  </dt>
                  <dd className="min-w-0">
                    <p className="text-[14.5px] font-medium text-[var(--ink)]">{fact.title}</p>
                    <p className="mt-0.5 text-[13px] leading-[1.5] text-[var(--ink-soft)]">{fact.text}</p>
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-7 flex flex-wrap gap-3">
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

          <div className="lg:col-span-7">{formBody}</div>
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
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[min(calc(100%-1.5rem),70rem)] max-w-none overflow-y-auto overscroll-contain rounded-[28px] bg-white text-[var(--ink)] shadow-[0_32px_90px_rgba(10,22,41,0.48)] backdrop:bg-[#091426]/65 backdrop:backdrop-blur-[6px] lg:overflow-hidden"
    >
      <div className="pointer-events-none sticky top-0 z-30 -mb-12 flex h-12 justify-end p-3">
        <button
          type="button"
          aria-label="Закрыть заявку"
          onClick={() => dialog.current?.close()}
          className="pointer-events-auto grid size-9 cursor-pointer place-items-center rounded-full border border-[var(--ink)]/14 bg-white/95 text-[20px] text-[var(--ink)] shadow-[0_8px_20px_-6px_rgba(15,30,54,0.28)] backdrop-blur-md transition-colors hover:bg-[var(--ink)] hover:text-white"
        >
          ×
        </button>
      </div>
      {popup && <Lead popup={popup} />}
    </dialog>
  );
}
