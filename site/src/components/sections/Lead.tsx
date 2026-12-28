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
  type LeadDialogPayload,
} from "@/lib/site";
import { CONTACT_LABELS, maskPhone, phoneDigits, type ContactMethod } from "@/lib/contact";
import { Lines } from "@/components/ui/Type";

const CHIPS = [...DESTINATIONS.map((d) => d.chip), "Другая страна / маршрут", "Пока не определились"];

const WHEN_PRESETS = ["Ближайший месяц", "Лето", "Осень / зима"] as const;
const NIGHTS_PRESETS = ["6–8 ночей", "9–11 ночей", "12–14 ночей"] as const;
const BUDGET_PRESETS = ["до 250 тыс. ₽", "250–400 тыс. ₽", "400–600 тыс. ₽", "600 тыс. ₽+"] as const;

const REPLY_CHANNELS: readonly { id: ContactMethod; label: string }[] = [
  { id: "telegram", label: "Telegram" },
  { id: "max", label: "MAX" },
  { id: "phone", label: "Позвонить" },
];

const TRIP_PRIORITIES = [
  "Пологий песчаный вход в море",
  "Свежая реновация и новые номера",
  "Сильное питание и рестораны a la carte",
  "Детский клуб, аквапарк и анимация",
  "Тихий отель / Adults Only 16+",
  "Прямой перелёт и быстрый трансфер",
  "Живой коралловый риф / снорклинг",
  "Тёплые подогреваемые бассейны",
  "Первая линия и свой пляж",
  "Экскурсии и насыщенный маршрут",
] as const;

const LEAD_FACTS = [
  {
    n: "01",
    title: "Без 20 часов в поиске",
    text: "Отбираем 3–5 отелей с разбором плюсов, минусов и полной ценой без скрытых доплат.",
  },
  {
    n: "02",
    title: "15 лет опыта в туризме",
    text: "Турция, ОАЭ, Египет, Мальдивы, Азия, круизы и сложные составные маршруты.",
  },
  {
    n: "03",
    title: "Живой агент вместо чат-бота",
    text: "Сопровождаем в Telegram и MAX от вылета до возвращения домой.",
  },
] as const;

type Errors = Partial<Record<"name" | "phone" | "consent", string>>;

const field =
  "mt-1.5 block h-12 w-full min-w-0 rounded-[14px] border border-[var(--ink)]/10 bg-[#f7f8fb] px-4 text-[15px] text-[var(--ink)] outline-none transition-[background-color,border-color,box-shadow] duration-200 placeholder:text-[var(--ink-soft)]/75 hover:border-[var(--ink)]/22 focus:border-[var(--aegean)] focus:bg-white focus:shadow-[0_0_0_3px_rgb(169_205_235/0.38)] aria-[invalid=true]:border-[var(--brick)] aria-[invalid=true]:bg-white";

const textareaField =
  "mt-1.5 block w-full min-w-0 rounded-[14px] border border-[var(--ink)]/10 bg-[#f7f8fb] px-4 py-3 text-[15px] text-[var(--ink)] outline-none transition-[background-color,border-color,box-shadow] duration-200 placeholder:text-[var(--ink-soft)]/75 hover:border-[var(--ink)]/22 focus:border-[var(--aegean)] focus:bg-white focus:shadow-[0_0_0_3px_rgb(169_205_235/0.38)]";

const fieldCompact =
  "mt-1 block h-10 w-full min-w-0 rounded-[12px] border border-[var(--ink)]/10 bg-[#f7f8fb] px-3.5 text-[14px] text-[var(--ink)] outline-none transition-[background-color,border-color,box-shadow] duration-200 placeholder:text-[var(--ink-soft)]/75 hover:border-[var(--ink)]/22 focus:border-[var(--aegean)] focus:bg-white focus:shadow-[0_0_0_3px_rgb(169_205_235/0.38)] aria-[invalid=true]:border-[var(--brick)] aria-[invalid=true]:bg-white";

function formatGuests(adults: number, children: number) {
  const aWord = adults === 1 ? "взрослый" : "взрослых";
  if (children === 0) return `${adults} ${aWord}`;
  const cWord = children === 1 ? "ребёнок" : children < 5 ? "ребёнка" : "детей";
  return `${adults} ${aWord}, ${children} ${cWord}`;
}

function buildMessage(v: {
  name: string;
  phone: string;
  replyChannel: ContactMethod;
  guests: string;
  when: string;
  nights: string;
  budget: string;
  format?: string;
  dest: string[];
  priorities: string[];
  comment: string;
}) {
  return [
    "Заявка с сайта Fashion Tours",
    `Имя: ${v.name}`,
    `Телефон: ${v.phone} (удобнее: ${CONTACT_LABELS[v.replyChannel]})`,
    `Количество человек: ${v.guests}`,
    v.format && `Формат поездки: ${v.format}`,
    v.when && `Когда: ${v.when}`,
    v.nights && `Длительность: ${v.nights}`,
    v.budget && `Ориентир бюджета: ${v.budget}`,
    v.dest.length ? `Направление: ${v.dest.join(", ")}` : "",
    v.priorities.length ? `Что важно в поездке: ${v.priorities.join("; ")}` : "",
    v.comment && `Пожелания: ${v.comment}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function dispatchMessenger(text: string, channel: ContactMethod) {
  try {
    navigator.clipboard?.writeText(text);
  } catch {
    // Буфер обмена может быть недоступен без HTTPS — оставляем кнопку ручного копирования
  }
  if (channel === "max") {
    window.open(MAX_URL, "_blank", "noopener");
  } else {
    window.open(telegramLink(text), "_blank", "noopener");
  }
}

/**
 * Единый цельный контрол счётчиков «Взрослых / Детей»:
 * точно совпадает по высоте с соседним input (h-10 в модалке, h-12 в открытых формах),
 * пропорционально делит ширину (1.14fr / 1fr) и никогда не вылезает за границы ячейки.
 */
function GuestCounters({
  adults,
  childrenCount,
  onAdults,
  onChildren,
  compact = false,
}: {
  adults: number;
  childrenCount: number;
  onAdults: (updater: (prev: number) => number) => void;
  onChildren: (updater: (prev: number) => number) => void;
  compact?: boolean;
}) {
  const btnCls = compact
    ? "grid size-[22px] cursor-pointer place-items-center rounded-full text-[14px] leading-none text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[var(--ink)]"
    : "grid size-6 cursor-pointer place-items-center rounded-full text-[14.5px] leading-none text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[var(--ink)]";

  return (
    <div
      className={`grid w-full min-w-0 grid-cols-1 divide-y divide-[var(--ink)]/10 overflow-hidden border border-[var(--ink)]/10 bg-[#f7f8fb] min-[420px]:grid-cols-[1.16fr_1fr] min-[420px]:divide-x min-[420px]:divide-y-0 ${
        compact ? "mt-1 min-h-10 rounded-[12px]" : "mt-1.5 min-h-12 rounded-[14px]"
      }`}
    >
      <div className={`flex min-w-0 items-center justify-between gap-1 ${compact ? "px-2 py-1 sm:px-2.5" : "px-2.5 py-1.5 sm:px-3"}`}>
        <span className="whitespace-nowrap text-[12.5px] font-medium text-[var(--ink-soft)]">Взрослых</span>
        <div className="inline-flex shrink-0 items-center rounded-full border border-[var(--ink)]/12 bg-white p-0.5 shadow-[0_1px_2px_rgba(15,30,54,0.04)]">
          <button
            type="button"
            aria-label="Уменьшить количество взрослых"
            disabled={adults <= 1}
            onClick={() => onAdults((a) => Math.max(1, a - 1))}
            className={btnCls}
          >
            −
          </button>
          <span className="w-4 text-center text-[13px] font-semibold tabular-nums text-[var(--ink)]">
            {adults}
          </span>
          <button
            type="button"
            aria-label="Увеличить количество взрослых"
            disabled={adults >= 12}
            onClick={() => onAdults((a) => Math.min(12, a + 1))}
            className={btnCls}
          >
            +
          </button>
        </div>
      </div>

      <div className={`flex min-w-0 items-center justify-between gap-1 ${compact ? "px-2 py-1 sm:px-2.5" : "px-2.5 py-1.5 sm:px-3"}`}>
        <span className="whitespace-nowrap text-[12.5px] font-medium text-[var(--ink-soft)]">Детей</span>
        <div className="inline-flex shrink-0 items-center rounded-full border border-[var(--ink)]/12 bg-white p-0.5 shadow-[0_1px_2px_rgba(15,30,54,0.04)]">
          <button
            type="button"
            aria-label="Уменьшить количество детей"
            disabled={childrenCount <= 0}
            onClick={() => onChildren((c) => Math.max(0, c - 1))}
            className={btnCls}
          >
            −
          </button>
          <span className="w-4 text-center text-[13px] font-semibold tabular-nums text-[var(--ink)]">
            {childrenCount}
          </span>
          <button
            type="button"
            aria-label="Увеличить количество детей"
            disabled={childrenCount >= 8}
            onClick={() => onChildren((c) => Math.min(8, c + 1))}
            className={btnCls}
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
}

/** Переключатель удобного канала связи в одной строке с подписью «Телефон *». */
function PhoneFieldHeader({
  htmlFor,
  channel,
  onChange,
}: {
  htmlFor: string;
  channel: ContactMethod;
  onChange: (next: ContactMethod) => void;
}) {
  return (
    <div className="flex min-h-6 flex-wrap items-center justify-between gap-x-2 gap-y-1">
      <label htmlFor={htmlFor} className="whitespace-nowrap text-[13.5px] font-medium text-[var(--ink)]">
        Телефон *
      </label>
      <div className="inline-flex shrink-0 rounded-full bg-[var(--surface)] p-0.5">
        {REPLY_CHANNELS.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => onChange(ch.id)}
            className={`cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors sm:px-2.5 ${
              channel === ch.id
                ? "bg-[var(--ink)] text-white"
                : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
            }`}
          >
            {ch.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function NataliaQuoteCard({
  dark = false,
  avatar = dark ? "direct" : "smile",
}: {
  dark?: boolean;
  avatar?: "direct" | "smile";
}) {
  const avatarSrc =
    avatar === "direct"
      ? asset("/media/w/founder-avatar-240.webp")
      : asset("/media/w/founder-avatar-smile-240.webp");
  const avatarAlt =
    avatar === "direct"
      ? "Наталия, основательница туристического агентства Fashion Tours"
      : "Наталия, основательница туристического агентства Fashion Tours, у моря";

  return (
    <figure
      className={
        dark
          ? "rounded-[20px] border border-white/14 bg-white/[0.06] p-4 backdrop-blur-md"
          : "rounded-[22px] border border-[var(--ink)]/10 bg-white p-5 shadow-[0_18px_44px_-28px_rgba(15,30,54,0.2)]"
      }
    >
      <div className="flex items-center gap-3.5">
        <div
          className={`relative size-12 shrink-0 overflow-hidden rounded-full ring-2 ${
            dark ? "ring-[#e6c18a]/55" : "ring-[var(--sky)]/65"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={avatarSrc}
            alt={avatarAlt}
            width={120}
            height={120}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-center"
          />
        </div>
        <div className="min-w-0">
          <figcaption className={`text-[14px] font-semibold ${dark ? "text-white" : "text-[var(--ink)]"}`}>
            Наталия · основательница Fashion Tours
          </figcaption>
          <p className={`text-[12px] ${dark ? "text-[#e6c18a]" : "text-[var(--aegean)]"}`}>
            15 лет в туризме · личный контроль подбора
          </p>
        </div>
      </div>

      <blockquote
        className={`mt-3 text-[13.5px] leading-[1.56] ${
          dark ? "text-white/85" : "text-[var(--ink-soft)]"
        }`}
      >
        «На фото все пятёрки одинаковые. Я всегда сначала уточняю, с кем вы летите и что для вас важно — и сразу отсекаю отели, где экономят на номерах, питании или заходе в море».
      </blockquote>
    </figure>
  );
}

/**
 * Выпадающее меню с мультивыбором на вопрос «Что для вас важно в поездке?».
 */
function PrioritiesDropdown({
  selected,
  onToggle,
  compact = false,
}: {
  selected: string[];
  onToggle: (item: string) => void;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  return (
    <div ref={boxRef} className="relative min-w-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full min-w-0 cursor-pointer items-center justify-between gap-3 border text-left transition-all duration-200 ${
          compact
            ? "mt-1 h-10 rounded-[12px] px-3.5 text-[14px]"
            : "mt-1.5 h-12 rounded-[14px] px-4 text-[15px]"
        } ${
          open
            ? "border-[var(--aegean)] bg-white shadow-[0_0_0_3px_rgb(169_205_235/0.38)]"
            : "border-[var(--ink)]/10 bg-[#f7f8fb] hover:border-[var(--ink)]/24"
        }`}
      >
        <span className={`min-w-0 truncate ${selected.length ? "font-medium text-[var(--ink)]" : "text-[var(--ink-soft)]/80"}`}>
          {selected.length === 0
            ? "Выберите несколько вариантов из списка"
            : selected.length === 1
              ? selected[0]
              : `Выбрано: ${selected.length} — ${selected.slice(0, 2).join(", ")}${selected.length > 2 ? "…" : ""}`}
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {selected.length > 0 && (
            <span className="grid min-w-5 place-items-center rounded-full bg-[var(--ink)] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">
              {selected.length}
            </span>
          )}
          <svg
            viewBox="0 0 16 16"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden
            className={`text-[var(--ink-soft)] transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          >
            <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>

      {/* Выбранные пункты под полем с быстрым удалением (в открытых формах на странице) */}
      {selected.length > 0 && !compact && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {selected.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onToggle(item)}
              className="inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-full bg-[var(--ink)]/8 px-2.5 py-1 text-left text-[12px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--ink)]/14"
            >
              <span className="truncate">{item}</span>
              <span aria-hidden className="shrink-0 text-[var(--ink-soft)]">×</span>
            </button>
          ))}
        </div>
      )}

      {/* Выпадающий список с чекбоксами */}
      {open && (
        <div
          role="listbox"
          aria-multiselectable="true"
          data-lenis-prevent
          className="absolute inset-x-0 top-full z-40 mt-2 max-h-[250px] overflow-y-auto overscroll-contain rounded-[18px] border border-[var(--ink)]/12 bg-white p-2 shadow-[0_24px_56px_-18px_rgba(15,30,54,0.28)]"
        >
          <div className="grid gap-1 sm:grid-cols-2">
            {TRIP_PRIORITIES.map((item) => {
              const checked = selected.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  role="option"
                  aria-selected={checked}
                  onClick={() => onToggle(item)}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] px-3 py-2 text-left text-[13.5px] transition-colors ${
                    checked
                      ? "bg-[var(--ink)] text-white"
                      : "text-[var(--ink)] hover:bg-[var(--surface)]"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`grid size-4 shrink-0 place-items-center rounded-[5px] border transition-colors ${
                      checked
                        ? "border-white bg-white text-[var(--ink)]"
                        : "border-[var(--ink)]/25 bg-white"
                    }`}
                  >
                    {checked && (
                      <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.1">
                        <path d="M2 6.2 4.7 9 10 3.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </span>
                  <span className="leading-snug">{item}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-[var(--ink)]/8 px-2 pt-2">
            <span className="text-[11.5px] text-[var(--ink-soft)]">Можно выбрать несколько пунктов</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-pointer rounded-full bg-[var(--ink)] px-3.5 py-1 text-[12px] font-medium text-white hover:bg-[var(--aegean)]"
            >
              Готово
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Единый экран подтверждения отправки заявки для всех форм сайта. */
function SentConfirmation({
  sent,
  replyChannel,
  copied,
  onCopy,
  onEdit,
  className,
}: {
  sent: string;
  replyChannel: ContactMethod;
  copied: boolean;
  onCopy: () => void;
  onEdit: () => void;
  className: string;
}) {
  return (
    <div role="status" className={className}>
      <p className="label text-[var(--aegean)]">Заявка сформирована</p>
      <h3 className="mt-2 text-[24px] font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-[26px]">
        Текст заявки готов
      </h3>
      <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--ink-soft)] sm:text-[15px]">
        {replyChannel === "max"
          ? "Мы скопировали текст вашего запроса и открыли MAX. Вставьте сообщение в чат или отправьте его в Telegram в один клик."
          : "Мы открыли Telegram с готовым сообщением. Если окно не открылось автоматически — нажмите кнопку ниже или скопируйте текст заявки."}
      </p>
      <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-6 sm:gap-3">
        <a
          href={telegramLink(sent)}
          target="_blank"
          rel="noopener"
          className="inline-flex h-11 items-center rounded-full bg-[var(--ink)] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[var(--aegean)] sm:px-6"
        >
          Открыть Telegram
        </a>
        <a
          href={MAX_URL}
          target="_blank"
          rel="noopener"
          className="inline-flex h-11 items-center rounded-full border border-[var(--ink)]/18 bg-white px-5 text-[14px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
        >
          Открыть MAX
        </a>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex h-11 cursor-pointer items-center rounded-full border border-[var(--ink)]/18 bg-white px-5 text-[14px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
        >
          {copied ? "Скопировано ✓" : "Скопировать текст"}
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex h-11 cursor-pointer items-center px-2.5 text-[14px] text-[var(--ink-soft)] underline underline-offset-4 hover:text-[var(--ink)]"
        >
          Изменить заявку
        </button>
      </div>
    </div>
  );
}

/**
 * Открытая расширенная форма заявки на странице (#lead) + компактная консьерж-модалка (LeadDialog).
 */
export function Lead({ popup }: { popup?: LeadDialogPayload }) {
  const uid = useId();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [replyChannel, setReplyChannel] = useState<ContactMethod>("telegram");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [when, setWhen] = useState("");
  const [nights, setNights] = useState("");
  const [budget, setBudget] = useState("");
  const [dest, setDest] = useState<string[]>(() => (popup?.destination ? [popup.destination.chip] : []));
  const [priorities, setPriorities] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const selectedFormat = popup?.format;

  const toggleDest = (c: string) => setDest((d) => (d.includes(c) ? d.filter((x) => x !== c) : [...d, c]));
  const togglePriority = (item: string) =>
    setPriorities((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));

  const guestsLabel = formatGuests(adults, children);
  const inputCls = popup ? fieldCompact : field;

  // Двухколоночная сетка полей: включается только там, где у каждой колонки достаточно ширины без обрезки подписей!
  const twoColCls = popup
    ? "grid min-w-0 gap-3 md:max-lg:grid-cols-2 min-[1100px]:grid-cols-2"
    : "grid min-w-0 gap-5 md:max-lg:grid-cols-2 min-[1140px]:grid-cols-2";

  // Живой расчёт готовности заявки (6 критериев)
  const filledCount =
    (name.trim() ? 1 : 0) +
    (phoneDigits(phone).length >= 10 ? 1 : 0) +
    (when.trim() ? 1 : 0) +
    (budget.trim() ? 1 : 0) +
    (dest.length > 0 ? 1 : 0) +
    (priorities.length > 0 ? 1 : 0);
  const progressPct = Math.max(14, Math.round((filledCount / 6) * 100));

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Errors = {};
    const digits = phoneDigits(phone);
    if (!name.trim()) next.name = "Напишите, как к вам обращаться.";
    if (digits.length < 10) next.phone = "Укажите корректный номер телефона.";
    if (!consent) next.consent = "Подтвердите согласие на обработку персональных данных.";
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(`${uid}-${Object.keys(next)[0]}`)?.focus();
      return;
    }
    const text = buildMessage({
      name: name.trim(),
      phone: phone.trim(),
      replyChannel,
      guests: guestsLabel,
      when: when.trim(),
      nights: nights.trim(),
      budget: budget.trim(),
      format: selectedFormat,
      dest,
      priorities,
      comment: comment.trim(),
    });
    setCopied(false);
    dispatchMessenger(text, replyChannel);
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
      <p id={`${uid}-${k}-err`} className="mt-1 text-[12.5px] text-[var(--brick)]">
        {errors[k]}
      </p>
    ) : null;

  const headingId = popup ? `${LEAD_DIALOG_ID}-title` : "lead-title";

  const formBody = sent ? (
    <SentConfirmation
      sent={sent}
      replyChannel={replyChannel}
      copied={copied}
      onCopy={copy}
      onEdit={() => {
        setSent(null);
        requestAnimationFrame(() => document.getElementById(`${uid}-name`)?.focus());
      }}
      className={
        popup
          ? "rounded-[22px] bg-[#f7f8fb] p-6 md:p-8"
          : "rounded-[28px] border border-[var(--ink)]/8 bg-white p-6 shadow-[0_28px_64px_-32px_rgba(15,30,54,0.16)] sm:p-8 md:p-10"
      }
    />
  ) : (
    <form
      noValidate
      onSubmit={submit}
      aria-label="Заявка на подбор поездки"
      className={
        popup
          ? "grid min-w-0 gap-3"
          : "grid min-w-0 gap-5 rounded-[28px] border border-[var(--ink)]/8 bg-white p-5 shadow-[0_28px_64px_-32px_rgba(15,30,54,0.16)] sm:p-8 lg:p-8 xl:gap-6 xl:p-10"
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
            ? "Анкета подбора поездки"
            : filledCount < 6
              ? `Заполнено ${filledCount} из 6`
              : "Готово к отправке"}
        </span>
      </div>

      {/* Строка 1: Имя + Телефон (с выровненной высотой заголовков и выбором канала связи) */}
      <div className={twoColCls}>
        <div className="min-w-0">
          <div className="flex min-h-6 items-center">
            <label htmlFor={`${uid}-name`} className="block text-[13.5px] font-medium text-[var(--ink)]">
              Имя *
            </label>
          </div>
          <input
            id={`${uid}-name`}
            name="name"
            autoComplete="given-name"
            placeholder="Как к вам обращаться"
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

        <div className="min-w-0">
          <PhoneFieldHeader
            htmlFor={`${uid}-phone`}
            channel={replyChannel}
            onChange={setReplyChannel}
          />
          <input
            id={`${uid}-phone`}
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="+7 (___) ___-__-__"
            value={phone}
            onChange={(e) => {
              setPhone(maskPhone(phoneDigits(e.target.value)));
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? `${uid}-phone-err` : undefined}
            className={inputCls}
          />
          {err("phone")}
        </div>
      </div>

      {/* Строка 2: Количество человек (единый контрол без вылетов +) + Ориентировочный бюджет */}
      <div className={twoColCls}>
        <div className="min-w-0">
          <span className="block text-[13.5px] font-medium text-[var(--ink)]">Количество человек</span>
          <GuestCounters
            adults={adults}
            childrenCount={children}
            onAdults={setAdults}
            onChildren={setChildren}
            compact={!!popup}
          />
        </div>

        <div className="min-w-0">
          <label htmlFor={`${uid}-budget`} className="block text-[13.5px] font-medium text-[var(--ink)]">
            Ориентировочный бюджет
          </label>
          <input
            id={`${uid}-budget`}
            name="budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="Например, до 400 тыс. ₽"
            className={inputCls}
          />
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {BUDGET_PRESETS.map((preset) => {
              const active = budget === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setBudget(active ? "" : preset)}
                  className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11.5px] font-medium transition-colors ${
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

      {/* Строка 3: Выпадающее меню с мультивыбором «Что для вас важно в поездке?» */}
      <div className="min-w-0">
        <span className="block text-[13.5px] font-medium text-[var(--ink)]">
          Что для вас важно в поездке? <span className="font-normal text-[var(--ink-soft)]">(можно несколько)</span>
        </span>
        <PrioritiesDropdown selected={priorities} onToggle={togglePriority} compact={!!popup} />
      </div>

      {/* Строка 4: Когда планируете + Длительность поездки */}
      <div className={twoColCls}>
        <div className="min-w-0">
          <label htmlFor={`${uid}-when`} className="block text-[13.5px] font-medium text-[var(--ink)]">
            Когда планируете
          </label>
          <input
            id={`${uid}-when`}
            name="when"
            value={when}
            onChange={(e) => setWhen(e.target.value)}
            placeholder="Июнь / бархатный сезон"
            className={inputCls}
          />
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {WHEN_PRESETS.map((preset) => {
              const active = when === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setWhen(active ? "" : preset)}
                  className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11.5px] font-medium transition-colors ${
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

        <div className="min-w-0">
          <label htmlFor={`${uid}-nights`} className="block text-[13.5px] font-medium text-[var(--ink)]">
            Длительность поездки
          </label>
          <input
            id={`${uid}-nights`}
            name="nights"
            value={nights}
            onChange={(e) => setNights(e.target.value)}
            placeholder="Например, 7–10 ночей"
            className={inputCls}
          />
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {NIGHTS_PRESETS.map((preset) => {
              const active = nights === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setNights(active ? "" : preset)}
                  className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11.5px] font-medium transition-colors ${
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
      <fieldset className="min-w-0">
        <legend className="block text-[13.5px] font-medium text-[var(--ink)]">Интересующие направления</legend>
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
                  onChange={() => toggleDest(c)}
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

      {/* Пожелания к отдыху */}
      <div className="min-w-0">
        <label htmlFor={`${uid}-comment`} className="block text-[13.5px] font-medium text-[var(--ink)]">
          Дополнительные пожелания
        </label>
        {popup ? (
          <input
            id={`${uid}-comment`}
            name="comment"
            placeholder="Вылет из Москвы, отель с видом на море, любимые курорты…"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className={inputCls}
          />
        ) : (
          <textarea
            id={`${uid}-comment`}
            name="comment"
            rows={3}
            placeholder="Например: вылет из Москвы или Санкт-Петербурга, любимые отели, пожелания по питанию и пляжу"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className={`${textareaField} resize-y`}
          />
        )}
      </div>

      <div className="min-w-0">
        <label htmlFor={`${uid}-consent`} className="flex cursor-pointer items-start gap-2.5 py-0.5 text-[12.5px] leading-[1.45] text-[var(--ink-soft)]">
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

  // Режим модального окна: компактная двухколоночная консьерж-карточка в 1 экран
  if (popup) {
    return (
      <section aria-labelledby={headingId} className="grid bg-white lg:grid-cols-[4.6fr_7.4fr]">
        <aside className="relative flex min-w-0 flex-col justify-between overflow-hidden bg-[#0c1b33] p-5 text-white sm:p-6 lg:p-6">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[radial-gradient(circle,rgba(230,193,138,0.2)_0%,transparent_70%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -left-20 size-72 rounded-full bg-[radial-gradient(circle,rgba(169,205,235,0.18)_0%,transparent_70%)]"
          />

          <div className="relative z-10 min-w-0">
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[10.5px] font-semibold tracking-[0.09em] text-[#e6c18a] uppercase">
              <span className="size-1.5 shrink-0 rounded-full bg-[#e6c18a]" />
              <span className="truncate">
                {popup.destination
                  ? popup.destination.city
                  : selectedFormat
                    ? selectedFormat
                    : "Личный подбор Fashion Tours"}
              </span>
            </span>

            <h2 id={headingId} className="display mt-3 text-[clamp(1.55rem,2.5vw,2.1rem)] leading-[1.08] text-white">
              Назовите даты и бюджет
            </h2>
            <p className="mt-2 text-[13px] leading-[1.52] text-white/75">
              Подготовим 3–5 честных вариантов с полной ценой (перелёт + трансфер) и разбором нюансов каждого отеля.
            </p>

            {/* Живая полная сводка всех полей формы */}
            <div className="mt-4 space-y-2 rounded-[16px] border border-white/12 bg-white/[0.05] p-3.5">
              <div className="flex items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.1em] text-white/50 uppercase">
                <span>Ваш запрос</span>
                <span className="shrink-0">{guestsLabel}</span>
              </div>

              {(name.trim() || phone.trim()) && (
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12px] text-white">
                  {name.trim() && <span className="font-semibold">{name.trim()}</span>}
                  {phone.trim() && (
                    <span className="text-white/75">
                      {phone.trim()} ({CONTACT_LABELS[replyChannel]})
                    </span>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {selectedFormat && (
                  <span className="rounded-full border border-[#e6c18a]/40 bg-[#e6c18a]/15 px-2.5 py-0.5 text-[11.5px] font-medium text-[#f4d7a7]">
                    Формат: {selectedFormat}
                  </span>
                )}
                {dest.length > 0 ? (
                  dest.map((item) => (
                    <span key={item} className="rounded-full bg-white/14 px-2.5 py-0.5 text-[11.5px] font-medium text-white">
                      {item}
                    </span>
                  ))
                ) : !selectedFormat ? (
                  <span className="text-[12px] text-white/55">Выберите страну справа</span>
                ) : null}
              </div>

              {(when.trim() || nights.trim() || budget.trim()) && (
                <div className="flex flex-wrap gap-x-2.5 gap-y-1 border-t border-white/10 pt-2 text-[11.5px] text-[#e6c18a]">
                  {when.trim() && <span>✈ {when.trim()}</span>}
                  {nights.trim() && <span>· {nights.trim()}</span>}
                  {budget.trim() && <span>· {budget.trim()}</span>}
                </div>
              )}

              {priorities.length > 0 && (
                <div className="flex flex-wrap gap-1 border-t border-white/10 pt-2">
                  {priorities.slice(0, 4).map((p) => (
                    <span key={p} className="rounded-full bg-[#e6c18a]/15 px-2 py-0.5 text-[10.5px] text-[#f4d7a7]">
                      ✓ {p}
                    </span>
                  ))}
                  {priorities.length > 4 && (
                    <span className="text-[10.5px] text-white/60">+{priorities.length - 4}</span>
                  )}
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
            <NataliaQuoteCard dark avatar="direct" />
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-white/60">
              <li>• Полная цена без доплат</li>
              <li>• Telegram / MAX без спама</li>
            </ul>
          </div>
        </aside>

        <div className="min-w-0 p-5 sm:p-6 lg:p-5 xl:p-6">{formBody}</div>
      </section>
    );
  }

  // Основная открытая расширенная форма на странице (#lead)
  return (
    <section
      id={LEAD_ID}
      aria-labelledby={headingId}
      className="bg-[var(--surface)] px-[var(--gutter)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1520px]">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-10 xl:gap-12">
          <div className="min-w-0 lg:sticky lg:top-[calc(var(--header-h)+28px)] lg:col-span-5">
            <Lines
              id={headingId}
              className="display max-w-[14ch] text-[clamp(2.2rem,4.4vw,3.8rem)] text-[var(--ink)]"
              lines={["Узнайте, куда реально", "стоит лететь в ваши даты"]}
            />
            <p className="mt-5 max-w-[26rem] text-[16px] leading-[1.6] text-[var(--ink-soft)]">
              Заполните анкету — укажите состав поездки, бюджет и что для вас важно. Подготовим 3–5 отобранных вариантов с итоговой ценой и напишем в Telegram, MAX или позвоним.
            </p>

            <div className="mt-7">
              <NataliaQuoteCard avatar="smile" />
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

          <div className="min-w-0 lg:col-span-7">{formBody}</div>
        </div>
      </div>
    </section>
  );
}

/**
 * Открытая инлайн-форма под списком стран в Destinations.tsx («Нужна другая страна или сложный маршрут?»).
 */
export function CustomRouteInlineForm() {
  const uid = useId();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [replyChannel, setReplyChannel] = useState<ContactMethod>("telegram");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [budget, setBudget] = useState("");
  const [route, setRoute] = useState("");
  const [priorities, setPriorities] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const togglePriority = (item: string) =>
    setPriorities((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));

  const guestsLabel = formatGuests(adults, children);
  const inlineTwoColCls = "grid min-w-0 gap-4 md:max-lg:grid-cols-2 min-[1120px]:grid-cols-2";

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Напишите, как к вам обращаться.";
    if (phoneDigits(phone).length < 10) next.phone = "Укажите корректный номер телефона.";
    if (!consent) next.consent = "Подтвердите согласие по 152-ФЗ.";
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(`${uid}-${Object.keys(next)[0]}`)?.focus();
      return;
    }

    const text = buildMessage({
      name: name.trim(),
      phone: phone.trim(),
      replyChannel,
      guests: guestsLabel,
      when: "",
      nights: "",
      budget: budget.trim(),
      dest: route.trim() ? [route.trim()] : ["Сложный маршрут / другая страна"],
      priorities,
      comment: "",
    });
    setCopied(false);
    dispatchMessenger(text, replyChannel);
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

  return (
    <div className="mt-14 w-full max-w-full overflow-x-clip rounded-[24px] border border-[var(--ink)]/10 bg-[var(--surface)] p-4 shadow-[0_24px_60px_-34px_rgba(15,30,54,0.16)] sm:rounded-[28px] sm:p-8 lg:mt-16 lg:p-10">
      <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-10">
        {/* Левая колонка: заголовок, пояснение и живая мини-сводка */}
        <div className="min-w-0 lg:col-span-4">
          <p className="label text-[var(--aegean)]">Индивидуальный расчёт</p>
          <h3 className="display mt-2.5 text-[clamp(1.65rem,2.6vw,2.3rem)] leading-[1.1] text-[var(--ink)]">
            Нужна другая страна или сложный маршрут?
          </h3>
          <p className="mt-3 text-[14.5px] leading-[1.6] text-[var(--ink-soft)]">
            Собираем поездки на Кубу, в Мексику, на Гавайи, в Европу и стыкуем несколько городов, отелей и перелётов под ваш бюджет.
          </p>

          <div className="mt-5 rounded-[18px] border border-[var(--ink)]/8 bg-white p-4">
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tracking-[0.08em] text-[var(--aegean)] uppercase">
              <span>Ваш запрос</span>
              <span className="shrink-0 text-[var(--ink-soft)]">{guestsLabel}</span>
            </div>

            {(name.trim() || phone.trim()) && (
              <p className="mt-1.5 truncate text-[13px] font-medium text-[var(--ink)]">
                {name.trim()}
                {name.trim() && phone.trim() ? " · " : ""}
                {phone.trim() ? `${phone.trim()} (${CONTACT_LABELS[replyChannel]})` : ""}
              </p>
            )}

            <p className="mt-1 text-[13.5px] font-medium text-[var(--ink)]">
              {route.trim() || "Индивидуальный маршрут"}
              {budget.trim() ? ` · ${budget.trim()}` : ""}
            </p>

            {priorities.length > 0 ? (
              <p className="mt-1 line-clamp-2 text-[12.5px] leading-[1.45] text-[var(--ink-soft)]">
                Важно: {priorities.join(", ")}
              </p>
            ) : (
              <p className="mt-1 text-[12.5px] text-[var(--ink-soft)]">
                Отметьте важные критерии справа — подберём 3–5 точных вариантов.
              </p>
            )}
          </div>
        </div>

        {/* Правая колонка: открытая расширенная форма */}
        <div className="min-w-0 lg:col-span-8">
          {sent ? (
            <SentConfirmation
              sent={sent}
              replyChannel={replyChannel}
              copied={copied}
              onCopy={copy}
              onEdit={() => {
                setSent(null);
                requestAnimationFrame(() => document.getElementById(`${uid}-name`)?.focus());
              }}
              className="rounded-[22px] bg-white p-5 shadow-sm sm:p-8"
            />
          ) : (
            <form
              noValidate
              onSubmit={submit}
              aria-label="Открытая форма подбора тура"
              className="grid w-full min-w-0 gap-4 rounded-[20px] bg-white p-4 shadow-[0_14px_38px_-24px_rgba(15,30,54,0.18)] sm:rounded-[22px] sm:p-6"
            >
              {/* Имя + Телефон с выбором канала связи */}
              <div className={inlineTwoColCls}>
                <div className="min-w-0">
                  <div className="flex min-h-6 items-center">
                    <label htmlFor={`${uid}-name`} className="block text-[13.5px] font-medium text-[var(--ink)]">
                      Имя *
                    </label>
                  </div>
                  <input
                    id={`${uid}-name`}
                    name="name"
                    autoComplete="given-name"
                    placeholder="Как к вам обращаться"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                    }}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? `${uid}-name-err` : undefined}
                    className={field}
                  />
                  {errors.name && (
                    <p id={`${uid}-name-err`} className="mt-1 text-[12.5px] text-[var(--brick)]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="min-w-0">
                  <PhoneFieldHeader
                    htmlFor={`${uid}-phone`}
                    channel={replyChannel}
                    onChange={setReplyChannel}
                  />
                  <input
                    id={`${uid}-phone`}
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder="+7 (___) ___-__-__"
                    value={phone}
                    onChange={(e) => {
                      setPhone(maskPhone(phoneDigits(e.target.value)));
                      if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                    }}
                    aria-invalid={!!errors.phone}
                    aria-describedby={errors.phone ? `${uid}-phone-err` : undefined}
                    className={field}
                  />
                  {errors.phone && (
                    <p id={`${uid}-phone-err`} className="mt-1 text-[12.5px] text-[var(--brick)]">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              {/* Количество человек + Ориентировочный бюджет */}
              <div className={inlineTwoColCls}>
                <div className="min-w-0">
                  <span className="block text-[13.5px] font-medium text-[var(--ink)]">Количество человек</span>
                  <GuestCounters
                    adults={adults}
                    childrenCount={children}
                    onAdults={setAdults}
                    onChildren={setChildren}
                  />
                </div>

                <div className="min-w-0">
                  <label htmlFor={`${uid}-budget`} className="block text-[13.5px] font-medium text-[var(--ink)]">
                    Ориентировочный бюджет
                  </label>
                  <input
                    id={`${uid}-budget`}
                    name="budget"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="Например, до 400 тыс. ₽"
                    className={field}
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {BUDGET_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setBudget(budget === preset ? "" : preset)}
                        className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11.5px] font-medium transition-colors ${
                          budget === preset
                            ? "bg-[var(--ink)] text-white"
                            : "bg-[var(--surface)] text-[var(--ink-soft)] hover:bg-[var(--ink)]/10 hover:text-[var(--ink)]"
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Выпадающее меню с мультивыбором «Что для вас важно в поездке?» + Страна/маршрут */}
              <div className={inlineTwoColCls}>
                <div className="min-w-0">
                  <span className="block text-[13.5px] font-medium text-[var(--ink)]">
                    Что для вас важно в поездке? <span className="font-normal text-[var(--ink-soft)]">(несколько)</span>
                  </span>
                  <PrioritiesDropdown selected={priorities} onToggle={togglePriority} />
                </div>

                <div className="min-w-0">
                  <label htmlFor={`${uid}-route`} className="block text-[13.5px] font-medium text-[var(--ink)]">
                    Желаемая страна или маршрут
                  </label>
                  <input
                    id={`${uid}-route`}
                    name="route"
                    value={route}
                    onChange={(e) => setRoute(e.target.value)}
                    placeholder="Например: Куба, Мексика или Стамбул + море"
                    className={field}
                  />
                </div>
              </div>

              {/* Согласие + Кнопка */}
              <div className="flex flex-col justify-between gap-4 border-t border-[var(--ink)]/8 pt-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <label htmlFor={`${uid}-consent`} className="flex cursor-pointer items-start gap-2.5 text-[12px] leading-[1.45] text-[var(--ink-soft)]">
                    <input
                      id={`${uid}-consent`}
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => {
                        setConsent(e.target.checked);
                        if (errors.consent) setErrors((p) => ({ ...p, consent: undefined }));
                      }}
                      aria-invalid={!!errors.consent}
                      aria-describedby={errors.consent ? `${uid}-consent-err` : undefined}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--ink)]"
                    />
                    <span>Согласен(на) на обработку персональных данных по 152-ФЗ.</span>
                  </label>
                  {errors.consent && (
                    <p id={`${uid}-consent-err`} className="mt-1 text-[12px] text-[var(--brick)]">
                      {errors.consent}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="group relative isolate inline-flex h-12 shrink-0 cursor-pointer select-none items-center justify-between gap-3.5 overflow-hidden rounded-full bg-[var(--ink)] pl-6 pr-2 text-[14.5px] font-medium text-white shadow-[0_14px_30px_-14px_rgba(15,30,54,0.48)] transition-transform duration-150 ease-[var(--ease-ui)] active:scale-[0.97]"
                >
                  <span
                    aria-hidden
                    className="absolute inset-0 -z-10 origin-left scale-x-0 bg-[var(--aegean)] transition-transform duration-500 ease-[var(--ease-expo)] group-hover:scale-x-100"
                  />
                  <span>Получить подборку</span>
                  <span
                    aria-hidden
                    className="grid size-8 place-items-center rounded-full bg-white text-[var(--ink)] transition-transform duration-300 ease-[var(--ease-expo)] group-hover:translate-x-0.5 group-hover:-rotate-45"
                  >
                    →
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function LeadDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [popup, setPopup] = useState<LeadDialogPayload | null>(null);
  const [openKey, setOpenKey] = useState(0);

  useEffect(() => {
    const show = (event: Event) => {
      const detail = (event as CustomEvent<LeadDialogPayload | undefined>).detail;
      setPopup(detail ?? {});
      setOpenKey((k) => k + 1);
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
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[min(calc(100%-1.5rem),74rem)] max-w-none overflow-y-auto overscroll-contain rounded-[28px] bg-white text-[var(--ink)] shadow-[0_32px_90px_rgba(10,22,41,0.48)] backdrop:bg-[#091426]/65 backdrop:backdrop-blur-[6px]"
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
      {popup && <Lead key={openKey} popup={popup} />}
    </dialog>
  );
}
