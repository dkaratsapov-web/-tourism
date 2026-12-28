"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Picture } from "@/components/ui/Media";
import {
  LEAD_DIALOG_EVENT,
  LEAD_DIALOG_ID,
  LEAD_ENDPOINT,
  LEAD_ID,
  MAX_URL,
  TELEGRAM_URL,
  asset,
  type LeadDialogPayload,
} from "@/lib/site";

type ContactMethod = "telegram" | "max" | "phone";
type QuizStep = 1 | 2 | 3 | 4;

const CHANNELS: ReadonlyArray<{ id: ContactMethod; label: string; shortCta: string; thanks: string }> = [
  { id: "telegram", label: "Telegram", shortCta: "Напишите мне в Telegram", thanks: "Напишем вам в Telegram." },
  { id: "max", label: "MAX", shortCta: "Напишите мне в MAX", thanks: "Напишем вам в MAX." },
  { id: "phone", label: "Позвонить", shortCta: "Перезвоните мне", thanks: "Перезвоним вам." },
];

const INTRO_QUESTIONS = [
  {
    n: "01",
    q: "Сколько ехать из аэропорта?",
    a: "Сравним время в пути на групповом и индивидуальном трансфере.",
  },
  {
    n: "02",
    q: "Как далеко от номера до моря?",
    a: "Посмотрим, где находится ваш корпус и как пройти от него до пляжа. Уточним, есть ли по пути дорога или лестница.",
  },
  {
    n: "03",
    q: "В каком корпусе тише по вечерам?",
    a: "Узнаем, где проходят вечерние шоу и куда выходят окна номеров.",
  },
  {
    n: "04",
    q: "Можно ли дойти до кафе пешком?",
    a: "Посмотрим, что есть за пределами отеля и удобно ли гулять там вечером.",
  },
  {
    n: "05",
    q: "За что нужно доплатить на месте?",
    a: "Уточним, что входит в выбранный тариф и какие услуги оплачиваются отдельно.",
  },
] as const;

const TIMING_OPTIONS = [
  "В ближайшие 2 недели",
  "В течение месяца",
  "В этом сезоне",
  "В ближайшие полгода",
  "Пока не знаю",
  "Точные даты",
  "Свой вариант",
] as const;

const NIGHTS_OPTIONS = ["6–8", "9–11", "12–14", "Другой срок"] as const;

const PRIMARY_FORMATS = [
  { id: "У моря", label: "У моря" },
  { id: "В горах", label: "В горах" },
  { id: "Экскурсии", label: "Экскурсии" },
  { id: "Круиз", label: "Круиз" },
] as const;

const EXTRA_FORMATS = [
  "Семейный отдых",
  "Романтические путешествия",
  "Спокойный отдых",
  "Активный туризм",
  "Индивидуальные маршруты",
  "Морские круизы",
  "Авторские туры",
  "Групповые путешествия",
  "Деловые поездки",
] as const;

const COUNTRY_OPTIONS = [
  "Турция",
  "ОАЭ (Дубай)",
  "Египет",
  "Мальдивы",
  "Таиланд",
  "Вьетнам",
  "Тунис",
  "Китай",
] as const;

const PRIMARY_PRIORITIES = [
  "Первая линия и собственный пляж",
  "Пологий песчаный вход в море",
  "Обновлённые номера",
  "Питание и рестораны à la carte",
  "Детский клуб с аквапарком и анимацией",
  "Прямой рейс и быстрый трансфер",
] as const;

const EXTRA_PRIORITIES = [
  "Тихий отель 16+",
  "Коралловый риф и снорклинг",
  "Бассейны с подогревом",
  "Насыщенная экскурсионная программа",
] as const;

const BUDGET_OPTIONS = [
  "До 250 тыс. ₽",
  "250–400 тыс. ₽",
  "400–600 тыс. ₽",
  "От 600 тыс. ₽",
  "Своя сумма",
  "Обсудим с агентом",
] as const;

const CHILD_AGE_OPTIONS = [
  "Уточню позже",
  "До года",
  "1 год",
  "2 года",
  "3 года",
  "4 года",
  "5 лет",
  "6 лет",
  "7 лет",
  "8 лет",
  "9 лет",
  "10 лет",
  "11 лет",
  "12 лет",
  "13 лет",
  "14 лет",
  "15 лет",
  "16 лет",
  "17 лет",
] as const;

function formatPhoneMask(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  let d = digits;
  if (d.startsWith("8") || d.startsWith("7")) {
    d = d.slice(1);
  }
  d = d.slice(0, 10);
  if (!d) return "+7 ";
  let out = "+7 (";
  out += d.slice(0, 3);
  if (d.length >= 3) out += ") ";
  if (d.length > 3) out += d.slice(3, 6);
  if (d.length > 6) out += `-${d.slice(6, 8)}`;
  if (d.length > 8) out += `-${d.slice(8, 10)}`;
  return out;
}

function isPhoneValid(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 10;
}

function formatRuDate(iso: string): string {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

async function submitLeadPayload(payload: Record<string, unknown>): Promise<void> {
  if (LEAD_ENDPOINT) {
    const res = await fetch(LEAD_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return;
  }
  // Статический экспорт (GitHub Pages): имитируем корректный асинхронный ответ без дублей.
  await new Promise((resolve) => window.setTimeout(resolve, 260));
}

function FormatMiniIcon({ id }: { id: (typeof PRIMARY_FORMATS)[number]["id"] }) {
  if (id === "У моря") {
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 16c1.6-1.2 3.4-1.2 5 0s3.4 1.2 5 0 3.4-1.2 5 0 3.4 1.2 5 0" />
        <path d="M2 20c1.6-1.2 3.4-1.2 5 0s3.4 1.2 5 0 3.4-1.2 5 0 3.4 1.2 5 0" />
        <circle cx="12" cy="8" r="3" />
      </svg>
    );
  }
  if (id === "В горах") {
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 19l6.5-11 4.5 7 2.5-3.5L21 19H3z" />
      </svg>
    );
  }
  if (id === "Экскурсии") {
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M15.5 8.5l-2.3 5.2-5.2 2.3 2.3-5.2 5.2-2.3z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 15l2 4h12l2-4-8-3-8 3z" />
      <path d="M7 13.8V7h10v6.8" />
      <path d="M10 7V4h4v3" />
    </svg>
  );
}

/**
 * Короткая модальная заявка (один экран, одно поле ввода — телефон, обязательный способ связи и согласие).
 * Открывается со всех кнопок обращения к агенту на сайте с передачей выбранной темы, блока и кнопки.
 */
export function LeadDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const triggerElRef = useRef<HTMLElement | null>(null);
  const submitLockRef = useRef(false);

  const [payload, setPayload] = useState<LeadDialogPayload | undefined>(undefined);
  const [phone, setPhone] = useState("");
  const [channel, setChannel] = useState<ContactMethod | null>(null);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<{ phone?: string; channel?: string; consent?: string }>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");

  const phoneId = useId();
  const consentId = useId();

  const restoreFocus = useCallback(() => {
    const prev = triggerElRef.current;
    triggerElRef.current = null;
    if (prev && typeof prev.focus === "function" && document.contains(prev)) {
      requestAnimationFrame(() => prev.focus());
    }
  }, []);

  const close = useCallback(() => {
    const d = dialogRef.current;
    if (d?.open) {
      d.close();
    }
    restoreFocus();
  }, [restoreFocus]);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<LeadDialogPayload | undefined>).detail;
      triggerElRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setPayload(detail);
      setPhone("");
      setChannel(null);
      setConsent(false);
      setErrors({});
      setStatus("idle");
      submitLockRef.current = false;

      const d = dialogRef.current;
      if (d && !d.open) {
        d.showModal();
        requestAnimationFrame(() => phoneInputRef.current?.focus());
      }
    };

    window.addEventListener(LEAD_DIALOG_EVENT, onOpen);
    return () => window.removeEventListener(LEAD_DIALOG_EVENT, onOpen);
  }, []);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      close();
    };
    d.addEventListener("cancel", onCancel);
    return () => d.removeEventListener("cancel", onCancel);
  }, [close]);

  const topicLabel =
    payload?.topic || payload?.format || payload?.destination?.city || "";
  const headerTitle = topicLabel || "Fashion Tours";
  const selectedChannelMeta = CHANNELS.find((c) => c.id === channel) ?? null;
  const submitLabel = selectedChannelMeta ? selectedChannelMeta.shortCta : "Оставить заявку";

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (submitLockRef.current) return;

    const nextErrors: { phone?: string; channel?: string; consent?: string } = {};
    if (!isPhoneValid(phone)) {
      nextErrors.phone = "Укажите номер телефона полностью.";
    }
    if (!channel) {
      nextErrors.channel = "Выберите удобный способ связи.";
    }
    if (!consent) {
      nextErrors.consent = "Подтвердите согласие на обработку данных.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.phone) phoneInputRef.current?.focus();
      return;
    }

    setErrors({});
    submitLockRef.current = true;
    setStatus("submitting");

    try {
      await submitLeadPayload({
        kind: "short",
        phone,
        channel,
        topic: topicLabel,
        country: payload?.country ?? payload?.destination?.chip ?? "",
        resort: payload?.resort ?? "",
        format: payload?.format ?? "",
        sourceBlock: payload?.sourceBlock ?? "",
        sourceButton: payload?.sourceButton ?? "",
        pageUrl: typeof window !== "undefined" ? window.location.href : "",
      });
      setStatus("sent");
    } catch {
      setStatus("error");
      submitLockRef.current = false;
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id={LEAD_DIALOG_ID}
      aria-labelledby="short-lead-title"
      onClick={(e) => {
        if (e.target === dialogRef.current) close();
      }}
      className="m-auto w-[min(94vw,430px)] max-h-[94svh] overflow-y-auto rounded-[28px] bg-white p-0 text-[var(--ink)] shadow-[0_32px_90px_-16px_rgba(8,22,41,0.5)] backdrop:bg-[#081629]/68 backdrop:backdrop-blur-md"
    >
      {/* Шапка карточки: выбранная тема (или Fashion Tours) + фото формата/направления */}
      <div className="relative h-[126px] overflow-hidden bg-[#0c1b33]">
        {payload?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={asset(payload.image)}
            alt=""
            aria-hidden
            className="h-full w-full object-cover"
          />
        ) : payload?.destination?.image ? (
          <Picture
            id={payload.destination.image}
            alt=""
            sizes="430px"
            className="block h-full w-full"
          />
        ) : (
          <div
            aria-hidden
            className="h-full w-full bg-[radial-gradient(120%_110%_at_18%_20%,#1e4d72_0%,#0e223d_55%,#081629_100%)]"
          />
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,22,41,0.22)_0%,rgba(8,22,41,0.78)_100%)]"
        />

        <button
          type="button"
          onClick={close}
          aria-label="Закрыть окно"
          className="absolute right-3.5 top-3.5 z-10 grid size-9 cursor-pointer place-items-center rounded-full bg-white/92 text-[15px] text-[var(--ink)] shadow-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          ✕
        </button>

        <div className="absolute inset-x-6 bottom-4 z-10 pr-8">
          <p className="text-[10.5px] font-semibold tracking-[0.14em] text-[#e6c18a] uppercase">
            {topicLabel ? "Ваш выбор" : "Личный подбор"}
          </p>
          <p className="mt-0.5 truncate text-[21px] font-semibold leading-tight tracking-[-0.02em] text-white">
            {headerTitle}
          </p>
        </div>
      </div>

      {/* Тело короткой заявки */}
      <div className="px-6 py-6 sm:px-7">
        {status === "sent" ? (
          <div className="py-2 text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-full bg-[var(--aegean)]/12 text-[22px] text-[var(--aegean)]">
              ✓
            </div>
            <h2 id="short-lead-title" className="mt-4 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-[var(--ink)]">
              Спасибо! Мы получили вашу заявку
            </h2>
            <p className="mt-2 text-[15px] leading-[1.55] text-[var(--ink-soft)]">
              {selectedChannelMeta?.thanks}
            </p>
            <button
              type="button"
              onClick={close}
              className="mt-6 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-[var(--ink)] px-6 text-[14.5px] font-medium text-white transition-colors hover:bg-[var(--aegean)]"
            >
              Готово
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <h2 id="short-lead-title" className="text-[23px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
              Как с вами связаться?
            </h2>
            <p className="mt-1.5 text-[14.5px] leading-[1.5] text-[var(--ink-soft)]">
              Оставьте номер телефона. Детали поездки обсудим лично.
            </p>

            {/* Одно поле ввода — Телефон */}
            <div className="mt-5">
              <label htmlFor={phoneId} className="block text-[13px] font-medium text-[var(--ink)]">
                Телефон
              </label>
              <input
                ref={phoneInputRef}
                id={phoneId}
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => {
                  setPhone(formatPhoneMask(e.target.value));
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                placeholder="+7 (___) ___-__-__"
                className={`mt-1.5 h-12 w-full rounded-[14px] border bg-[#f7f8fb] px-4 text-[16px] text-[var(--ink)] outline-none transition-colors placeholder:text-[var(--ink-soft)]/60 focus:border-[var(--aegean)] focus:bg-white ${
                  errors.phone ? "border-[#b53d35]" : "border-[var(--ink)]/14"
                }`}
              />
              {errors.phone && (
                <p role="alert" className="mt-1.5 text-[12.5px] text-[#b53d35]">
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Выбор способа связи (при открытии ни один вариант не отмечен) */}
            <fieldset className="mt-4">
              <legend className="text-[13px] font-medium text-[var(--ink)]">Как вам удобнее?</legend>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {CHANNELS.map((ch) => {
                  const active = channel === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setChannel(ch.id);
                        if (errors.channel) setErrors((prev) => ({ ...prev, channel: undefined }));
                      }}
                      className={`inline-flex h-11 cursor-pointer items-center justify-center gap-1 rounded-[12px] border px-2 text-[13.5px] font-medium transition-all ${
                        active
                          ? "border-[var(--aegean)] bg-[#e8f4fa] text-[var(--ink)] shadow-[0_1px_4px_rgba(29,111,150,0.16)]"
                          : "border-[var(--ink)]/14 bg-white text-[var(--ink-soft)] hover:border-[var(--ink)]/30 hover:text-[var(--ink)]"
                      }`}
                    >
                      {active && <span aria-hidden className="text-[var(--aegean)]">✓</span>}
                      <span>{ch.label}</span>
                    </button>
                  );
                })}
              </div>
              {errors.channel && (
                <p role="alert" className="mt-1.5 text-[12.5px] text-[#b53d35]">
                  {errors.channel}
                </p>
              )}
            </fieldset>

            {/* Согласие на обработку ПДн (по умолчанию снято) */}
            <div className="mt-4">
              <label htmlFor={consentId} className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-[1.45] text-[var(--ink-soft)]">
                <input
                  id={consentId}
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (errors.consent) setErrors((prev) => ({ ...prev, consent: undefined }));
                  }}
                  className="mt-0.5 size-4 shrink-0 cursor-pointer accent-[var(--ink)]"
                />
                <span>
                  Соглашаюсь на{" "}
                  <a
                    href="#politika"
                    onClick={close}
                    className="text-[var(--ink)] underline decoration-[var(--ink)]/30 underline-offset-2 hover:text-[var(--aegean)]"
                  >
                    обработку персональных данных
                  </a>
                </span>
              </label>
              {errors.consent && (
                <p role="alert" className="mt-1.5 text-[12.5px] text-[#b53d35]">
                  {errors.consent}
                </p>
              )}
            </div>

            {status === "error" && (
              <div role="alert" className="mt-4 rounded-[14px] border border-[#b53d35]/25 bg-[#fdf3f2] px-3.5 py-2.5 text-[13px] text-[#9b2f28]">
                Не удалось отправить заявку. Попробуйте ещё раз.
              </div>
            )}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="mt-5 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-6 text-[14.5px] font-medium text-white transition-colors hover:bg-[var(--aegean)] disabled:cursor-not-allowed disabled:opacity-65"
            >
              <span>{status === "error" ? "Повторить" : status === "submitting" ? "Отправляем…" : submitLabel}</span>
              <span aria-hidden>→</span>
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}

/**
 * Блок 15 · Вступление (15.1) + 4-шаговый индивидуальный подбор тура (15.2).
 */
export function Lead() {
  const quizAnchorRef = useRef<HTMLDivElement>(null);
  const quizSubmitLockRef = useRef(false);

  // 15.1: раскрытые вопросы аккордеона
  const [openQuestionIdx, setOpenQuestionIdx] = useState<number | null>(0);

  // 15.2: состояние 4-шагового квиза
  const [step, setStep] = useState<QuizStep>(1);
  const [returnToContacts, setReturnToContacts] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  // Шаг 1: сроки и состав
  const [timing, setTiming] = useState<string>("");
  const [departDate, setDepartDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [customTiming, setCustomTiming] = useState("");
  const [nights, setNights] = useState<string>("");
  const [customNights, setCustomNights] = useState("");
  const [adults, setAdults] = useState(2);
  const [childAges, setChildAges] = useState<string[]>([]);
  const [guestsTouched, setGuestsTouched] = useState(false);
  const [step1Error, setStep1Error] = useState<string | null>(null);

  // Шаг 2: формат и направление
  const [formats, setFormats] = useState<string[]>([]);
  const [showExtraFormats, setShowExtraFormats] = useState(false);
  const [adviseMe, setAdviseMe] = useState(false);
  const [countries, setCountries] = useState<string[]>([]);
  const [customRouteOpen, setCustomRouteOpen] = useState(false);
  const [customRoute, setCustomRoute] = useState("");
  const [departureCity, setDepartureCity] = useState("");

  // Шаг 3: пожелания и бюджет
  const [priorities, setPriorities] = useState<string[]>([]);
  const [showExtraPriorities, setShowExtraPriorities] = useState(false);
  const [budget, setBudget] = useState<string>("");
  const [customBudget, setCustomBudget] = useState("");
  const [notes, setNotes] = useState("");

  // Шаг 4: контакты
  const [contactChannel, setContactChannel] = useState<ContactMethod | null>(null);
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [quizConsent, setQuizConsent] = useState(false);
  const [step4Errors, setStep4Errors] = useState<{
    channel?: string;
    name?: string;
    phone?: string;
    consent?: string;
  }>({});
  const [quizStatus, setQuizStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");

  const nameId = useId();
  const phoneId = useId();
  const consentId = useId();

  const hasValidDateRange =
    timing === "Точные даты" && Boolean(departDate) && Boolean(returnDate) && returnDate >= departDate;

  const scrollToQuiz = () => {
    setStep(1);
    setReturnToContacts(false);
    quizAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const handleAddChild = () => {
    setGuestsTouched(true);
    setChildAges((prev) => (prev.length >= 6 ? prev : [...prev, "Уточню позже"]));
  };

  const handleRemoveChild = () => {
    setGuestsTouched(true);
    setChildAges((prev) => prev.slice(0, -1));
  };

  const handleNextFromStep1 = () => {
    if (timing === "Точные даты" && departDate && returnDate && returnDate < departDate) {
      setStep1Error("Дата возвращения не может быть раньше даты выезда.");
      return;
    }
    setStep1Error(null);
    setGuestsTouched(true);
    if (returnToContacts) {
      setReturnToContacts(false);
      setStep(4);
    } else {
      setStep(2);
    }
  };

  const handleJumpToContacts = () => {
    if (timing === "Точные даты" && departDate && returnDate && returnDate < departDate) {
      setStep1Error("Дата возвращения не может быть раньше даты выезда.");
      return;
    }
    setStep1Error(null);
    setReturnToContacts(false);
    setStep(4);
  };

  const handleGoStep = (next: QuizStep) => {
    setReturnToContacts(false);
    setStep(next);
  };

  const handleEditFromSummary = (target: 1 | 2 | 3) => {
    setReturnToContacts(true);
    setStep(target);
  };

  // Сводка ответов для Шага 4
  const summary = useMemo(() => {
    const timingLabel =
      timing === "Точные даты"
        ? departDate
          ? returnDate && returnDate >= departDate
            ? `${formatRuDate(departDate)} — ${formatRuDate(returnDate)}`
            : `Выезд ${formatRuDate(departDate)}`
          : "Точные даты"
        : timing === "Свой вариант"
          ? customTiming.trim() || "Свой вариант"
          : timing;

    const nightsLabel = hasValidDateRange
      ? ""
      : nights === "Другой срок"
        ? customNights.trim()
        : nights
          ? `${nights} ночей`
          : "";

    const guestsLabel = guestsTouched
      ? childAges.length > 0
        ? `${adults} взр., ${childAges.length} реб. (${childAges.join(", ")})`
        : `${adults} взр., без детей`
      : "";

    const step1Text = [timingLabel, nightsLabel, guestsLabel].filter(Boolean).join(" · ");

    const destParts = [
      ...(adviseMe ? ["Посоветуйте направление"] : countries),
      ...(customRoute.trim() ? [customRoute.trim()] : []),
    ];
    const step2Text = [
      formats.length ? formats.join(", ") : "",
      destParts.length ? destParts.join(", ") : "",
      departureCity.trim() ? `из г. ${departureCity.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" · ");

    const budgetLabel =
      budget === "Своя сумма" ? customBudget.trim() || "Своя сумма" : budget;

    const step3Text = [
      priorities.length ? priorities.join(", ") : "",
      budgetLabel,
      notes.trim(),
    ]
      .filter(Boolean)
      .join(" · ");

    const preview = [step1Text, step2Text, step3Text].filter(Boolean).join(" · ");
    return {
      step1Text,
      step2Text,
      step3Text,
      preview,
      isEmpty: !preview,
    };
  }, [
    timing,
    departDate,
    returnDate,
    customTiming,
    hasValidDateRange,
    nights,
    customNights,
    guestsTouched,
    adults,
    childAges,
    adviseMe,
    countries,
    customRoute,
    formats,
    departureCity,
    priorities,
    budget,
    customBudget,
    notes,
  ]);

  const selectedExtraFormats = formats.filter((f) =>
    (EXTRA_FORMATS as readonly string[]).includes(f),
  );
  const selectedExtraPriorities = priorities.filter((p) =>
    (EXTRA_PRIORITIES as readonly string[]).includes(p),
  );

  const handleQuizSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (quizSubmitLockRef.current) return;

    const nextErr: typeof step4Errors = {};
    if (!contactChannel) nextErr.channel = "Выберите удобный способ связи.";
    if (!clientName.trim()) nextErr.name = "Укажите, как к вам обращаться.";
    if (!isPhoneValid(clientPhone)) nextErr.phone = "Укажите номер телефона полностью.";
    if (!quizConsent) nextErr.consent = "Подтвердите согласие на обработку данных.";

    if (Object.keys(nextErr).length > 0) {
      setStep4Errors(nextErr);
      return;
    }

    setStep4Errors({});
    quizSubmitLockRef.current = true;
    setQuizStatus("submitting");

    try {
      await submitLeadPayload({
        kind: "quiz",
        name: clientName.trim(),
        phone: clientPhone,
        channel: contactChannel,
        timing: summary.step1Text,
        formatAndDestination: summary.step2Text,
        prioritiesAndBudget: summary.step3Text,
        guestsConfirmed: guestsTouched,
        adults: guestsTouched ? adults : null,
        childAges: guestsTouched ? childAges : [],
        formats,
        adviseMe,
        countries: adviseMe ? [] : countries,
        customRoute: customRoute.trim(),
        departureCity: departureCity.trim(),
        priorities,
        budget: budget === "Своя сумма" ? customBudget.trim() : budget,
        notes: notes.trim(),
        sourceBlock: "15.2. Индивидуальный подбор тура",
        pageUrl: typeof window !== "undefined" ? window.location.href : "",
      });
      setQuizStatus("sent");
    } catch {
      setQuizStatus("error");
      quizSubmitLockRef.current = false;
    }
  };

  const resetQuiz = () => {
    quizSubmitLockRef.current = false;
    setQuizStatus("idle");
    setStep(1);
    setReturnToContacts(false);
    setSummaryOpen(false);
    setTiming("");
    setDepartDate("");
    setReturnDate("");
    setCustomTiming("");
    setNights("");
    setCustomNights("");
    setAdults(2);
    setChildAges([]);
    setGuestsTouched(false);
    setFormats([]);
    setAdviseMe(false);
    setCountries([]);
    setCustomRouteOpen(false);
    setCustomRoute("");
    setDepartureCity("");
    setPriorities([]);
    setBudget("");
    setCustomBudget("");
    setNotes("");
    setContactChannel(null);
    setClientName("");
    setClientPhone("");
    setQuizConsent(false);
    setStep4Errors({});
  };

  return (
    <section
      id={LEAD_ID}
      aria-labelledby="lead-title"
      className="bg-[var(--surface)] px-[var(--gutter)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1520px]">
        {/* === 15.1. ВСТУПЛЕНИЕ К ИНДИВИДУАЛЬНОМУ ПОДБОРУ === */}
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Левая колонка: заголовок, текст, пример сообщения на фоне моря и кнопки перехода */}
          <div className="lg:col-span-6">
            <p className="label text-[var(--aegean)]">Индивидуальный подбор</p>
            <h2
              id="lead-title"
              className="display mt-2.5 max-w-[20ch] text-[clamp(1.95rem,3.2vw,2.95rem)] font-medium leading-[1.1] tracking-[-0.03em] text-[var(--ink)]"
            >
              Подготовка к отпуску не должна превращаться во вторую работу
            </h2>
            <p className="mt-4 max-w-[34rem] text-[15.5px] leading-[1.6] text-[var(--ink-soft)] md:text-[16.5px]">
              Расскажите, как вы хотите отдохнуть. Мы сравним отели и перелёты, уточним детали и возьмём на себя бронирование.
            </p>

            {/* Карточка «Пример сообщения» на фоне моря */}
            <div className="relative mt-7 overflow-hidden rounded-[24px] bg-[#0c1b33] p-5 shadow-[0_22px_50px_-28px_rgba(15,30,54,0.35)] sm:p-6">
              <div aria-hidden className="absolute inset-0">
                <Picture
                  id="dest-turkey"
                  alt=""
                  sizes="(min-width: 1024px) 44vw, 94vw"
                  className="block h-full w-full"
                />
                <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(8,22,41,0.58)_0%,rgba(8,22,41,0.34)_60%,rgba(8,22,41,0.62)_100%)]" />
              </div>

              <div className="relative z-10 max-w-[27rem] rounded-[18px] bg-white/95 px-5 py-4 shadow-[0_14px_34px_-12px_rgba(8,22,41,0.35)] backdrop-blur-md">
                <p className="text-[11px] font-semibold tracking-[0.08em] text-[var(--aegean)] uppercase">
                  Пример сообщения
                </p>
                <p className="mt-1.5 text-[15px] font-medium leading-[1.48] text-[var(--ink)]">
                  «Хотим в тихий отель у моря. И чтобы вечером можно было пешком дойти до кафе».
                </p>
              </div>
            </div>

            {/* Переход к подбору и мессенджерам (доступен и при свёрнутых вопросах) */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={scrollToQuiz}
                className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-[var(--ink)] pl-6 pr-2 text-[14.5px] font-medium text-white shadow-[0_14px_30px_-14px_rgba(15,30,54,0.35)] transition-all duration-300 ease-[var(--ease-expo)] hover:bg-[var(--aegean)] active:scale-[0.98]"
              >
                <span>Подобрать тур</span>
                <span
                  aria-hidden
                  className="grid size-8 place-items-center rounded-full bg-white text-[var(--ink)] transition-transform duration-300 ease-[var(--ease-expo)] group-hover:translate-y-0.5"
                >
                  ↓
                </span>
              </button>

              <a
                href={TELEGRAM_URL}
                target="_blank"
                rel="noopener"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--ink)]/14 bg-white px-5 text-[14px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
              >
                Telegram
              </a>
              <a
                href={MAX_URL}
                target="_blank"
                rel="noopener"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--ink)]/14 bg-white px-5 text-[14px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
              >
                MAX
              </a>
            </div>
          </div>

          {/* Правая колонка (на телефоне после сообщения): «Что мы выясним за вас» */}
          <div className="lg:col-span-6 lg:pt-2">
            <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
              Что мы выясним за вас
            </h3>

            <ul className="mt-4 space-y-3">
              {INTRO_QUESTIONS.map((item, idx) => {
                const isOpen = openQuestionIdx === idx;
                return (
                  <li key={item.n}>
                    <div
                      className={`rounded-[20px] border transition-colors duration-300 ${
                        isOpen
                          ? "border-[var(--aegean)]/35 bg-white shadow-[0_16px_38px_-24px_rgba(15,30,54,0.22)]"
                          : "border-[var(--ink)]/10 bg-[#eef5f9]/75 hover:border-[var(--ink)]/22 hover:bg-white"
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenQuestionIdx(isOpen ? null : idx)}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--aegean)]"
                      >
                        <span className="flex min-w-0 items-center gap-3.5">
                          <span className="font-serif text-[17px] italic tabular-nums text-[var(--aegean)]">
                            {item.n}
                          </span>
                          <span className="text-[15px] font-medium leading-snug text-[var(--ink)] sm:text-[15.5px]">
                            {item.q}
                          </span>
                        </span>
                        <span
                          aria-hidden
                          className={`grid size-8 shrink-0 place-items-center rounded-full border text-[16px] leading-none transition-all duration-300 ${
                            isOpen
                              ? "rotate-45 border-[var(--ink)] bg-[var(--ink)] text-white"
                              : "border-[var(--aegean)]/30 bg-white text-[var(--aegean)]"
                          }`}
                        >
                          +
                        </span>
                      </button>

                      <div
                        className={`grid transition-[grid-template-rows] duration-300 ease-[var(--ease-expo)] ${
                          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <p className="px-5 pb-4 pt-0.5 pl-[3.35rem] text-[14.5px] leading-[1.58] text-[var(--ink-soft)]">
                            {item.a}
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* === 15.2. ИНДИВИДУАЛЬНЫЙ ПОДБОР ТУРА (4 ШАГА ВНУТРИ СТРАНИЦЫ) === */}
        <div
          ref={quizAnchorRef}
          id="podbor-shag-1"
          className="mt-14 scroll-mt-24 rounded-[30px] border border-[var(--ink)]/10 bg-white p-5 shadow-[0_28px_72px_-36px_rgba(15,30,54,0.24)] sm:p-8 lg:mt-16 lg:p-10"
        >
          {/* Шапка шагов и 4-сегментный прогресс */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.14em] text-[var(--aegean)] uppercase">
              <span aria-hidden>✈</span>
              <span>Подбор тура</span>
            </div>
            <span className="text-[13px] font-medium tabular-nums text-[var(--ink-soft)]">
              Шаг {step} из 4
            </span>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-2" aria-hidden>
            {([1, 2, 3, 4] as const).map((n) => (
              <div
                key={n}
                className={`h-1.5 rounded-full transition-colors duration-300 ${
                  n <= step ? "bg-[var(--ink)]" : "bg-[var(--ink)]/10"
                }`}
              />
            ))}
          </div>

          {quizStatus === "sent" ? (
            <div className="mx-auto max-w-[34rem] py-10 text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-full bg-[var(--aegean)]/12 text-[24px] text-[var(--aegean)]">
                ✓
              </div>
              <h3 className="mt-5 text-[24px] font-semibold leading-tight tracking-[-0.02em] text-[var(--ink)] sm:text-[27px]">
                Спасибо! Мы получили вашу заявку и свяжемся с вами выбранным способом
              </h3>
              {summary.preview && (
                <p className="mt-3 text-[14px] leading-[1.55] text-[var(--ink-soft)]">
                  {summary.preview}
                </p>
              )}
              <button
                type="button"
                onClick={resetQuiz}
                className="mt-7 inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[var(--ink)]/16 px-6 text-[14px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
              >
                Отправить ещё один запрос
              </button>
            </div>
          ) : (
            <div className="mt-7">
              {/* --- ШАГ 1: КОГДА ПЛАНИРУЕТЕ ОТПУСК? --- */}
              {step === 1 && (
                <div>
                  <h3 className="text-[24px] font-semibold leading-[1.18] tracking-[-0.025em] text-[var(--ink)] sm:text-[28px]">
                    Когда планируете отпуск?
                  </h3>
                  <p className="mt-1.5 text-[14.5px] text-[var(--ink-soft)]">
                    Можно указать примерный срок.
                  </p>

                  {/* Срок */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {TIMING_OPTIONS.map((opt) => {
                      const active = timing === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setTiming(active ? "" : opt);
                            setStep1Error(null);
                          }}
                          className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-[14px] font-medium transition-colors ${
                            active
                              ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                              : "border-[var(--ink)]/14 bg-[#f7f8fb] text-[var(--ink)] hover:border-[var(--ink)]/35 hover:bg-white"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {/* Точные даты */}
                  {timing === "Точные даты" && (
                    <div className="mt-4 grid max-w-[34rem] gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[12.5px] font-medium text-[var(--ink-soft)]">
                          Дата выезда
                        </label>
                        <input
                          type="date"
                          value={departDate}
                          onChange={(e) => {
                            setDepartDate(e.target.value);
                            setStep1Error(null);
                          }}
                          className="mt-1 h-11 w-full rounded-[12px] border border-[var(--ink)]/14 bg-[#f7f8fb] px-3.5 text-[15px] text-[var(--ink)] outline-none focus:border-[var(--aegean)] focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[12.5px] font-medium text-[var(--ink-soft)]">
                          Дата возвращения (необязательно)
                        </label>
                        <input
                          type="date"
                          min={departDate || undefined}
                          value={returnDate}
                          onChange={(e) => {
                            setReturnDate(e.target.value);
                            setStep1Error(null);
                          }}
                          className="mt-1 h-11 w-full rounded-[12px] border border-[var(--ink)]/14 bg-[#f7f8fb] px-3.5 text-[15px] text-[var(--ink)] outline-none focus:border-[var(--aegean)] focus:bg-white"
                        />
                      </div>
                    </div>
                  )}

                  {/* Свой вариант срока */}
                  {timing === "Свой вариант" && (
                    <div className="mt-4 max-w-[30rem]">
                      <input
                        type="text"
                        value={customTiming}
                        onChange={(e) => setCustomTiming(e.target.value)}
                        placeholder="Например, в июне или на ноябрьские праздники"
                        className="h-11 w-full rounded-[12px] border border-[var(--ink)]/14 bg-[#f7f8fb] px-4 text-[15px] text-[var(--ink)] outline-none focus:border-[var(--aegean)] focus:bg-white"
                      />
                      <div className="mt-2 flex flex-wrap gap-2">
                        {["Лето", "Осень / зима"].map((hint) => (
                          <button
                            key={hint}
                            type="button"
                            onClick={() => setCustomTiming(hint)}
                            className="cursor-pointer rounded-full bg-[var(--surface)] px-3 py-1 text-[12.5px] font-medium text-[var(--ink-soft)] transition-colors hover:bg-[var(--ink)] hover:text-white"
                          >
                            {hint}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {step1Error && (
                    <p role="alert" className="mt-3 text-[13px] text-[#b53d35]">
                      {step1Error}
                    </p>
                  )}

                  {/* Сколько ночей? (скрываем, если заданы обе даты в календаре) */}
                  {!hasValidDateRange && (
                    <div className="mt-7">
                      <p className="text-[14px] font-semibold text-[var(--ink)]">Сколько ночей?</p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {NIGHTS_OPTIONS.map((opt) => {
                          const active = nights === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setNights(active ? "" : opt)}
                              className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-[14px] font-medium transition-colors ${
                                active
                                  ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                                  : "border-[var(--ink)]/14 bg-[#f7f8fb] text-[var(--ink)] hover:border-[var(--ink)]/35 hover:bg-white"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {nights === "Другой срок" && (
                        <input
                          type="text"
                          value={customNights}
                          onChange={(e) => setCustomNights(e.target.value)}
                          placeholder="Например, 5 ночей или 21 день"
                          className="mt-3 h-11 w-full max-w-[24rem] rounded-[12px] border border-[var(--ink)]/14 bg-[#f7f8fb] px-4 text-[15px] text-[var(--ink)] outline-none focus:border-[var(--aegean)] focus:bg-white"
                        />
                      )}
                    </div>
                  )}

                  {/* Кто едет? */}
                  <div className="mt-7">
                    <p className="text-[14px] font-semibold text-[var(--ink)]">Кто едет?</p>
                    <div className="mt-2.5 grid max-w-[34rem] gap-3 sm:grid-cols-2">
                      <div className="flex h-12 items-center justify-between rounded-[14px] border border-[var(--ink)]/12 bg-[#f7f8fb] px-4">
                        <span className="text-[14px] font-medium text-[var(--ink)]">Взрослые</span>
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="Уменьшить количество взрослых"
                            disabled={adults <= 1}
                            onClick={() => {
                              setGuestsTouched(true);
                              setAdults((a) => Math.max(1, a - 1));
                            }}
                            className="grid size-8 cursor-pointer place-items-center rounded-full border border-[var(--ink)]/14 bg-white text-[16px] text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-[15px] font-semibold tabular-nums">
                            {adults}
                          </span>
                          <button
                            type="button"
                            aria-label="Увеличить количество взрослых"
                            disabled={adults >= 12}
                            onClick={() => {
                              setGuestsTouched(true);
                              setAdults((a) => Math.min(12, a + 1));
                            }}
                            className="grid size-8 cursor-pointer place-items-center rounded-full border border-[var(--ink)]/14 bg-white text-[16px] text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="flex h-12 items-center justify-between rounded-[14px] border border-[var(--ink)]/12 bg-[#f7f8fb] px-4">
                        <span className="text-[14px] font-medium text-[var(--ink)]">Дети</span>
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="Уменьшить количество детей"
                            disabled={childAges.length <= 0}
                            onClick={handleRemoveChild}
                            className="grid size-8 cursor-pointer place-items-center rounded-full border border-[var(--ink)]/14 bg-white text-[16px] text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-[15px] font-semibold tabular-nums">
                            {childAges.length}
                          </span>
                          <button
                            type="button"
                            aria-label="Увеличить количество детей"
                            disabled={childAges.length >= 6}
                            onClick={handleAddChild}
                            className="grid size-8 cursor-pointer place-items-center rounded-full border border-[var(--ink)]/14 bg-white text-[16px] text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Возраст каждого ребёнка на дату возвращения */}
                    {childAges.length > 0 && (
                      <div className="mt-4 max-w-[34rem]">
                        <p className="text-[12.5px] text-[var(--ink-soft)]">
                          Возраст на дату возвращения — по желанию
                        </p>
                        <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                          {childAges.map((age, idx) => (
                            <label
                              key={idx}
                              className="flex items-center justify-between gap-3 rounded-[12px] border border-[var(--ink)]/12 bg-white px-3.5 py-2 text-[13.5px]"
                            >
                              <span className="shrink-0 font-medium text-[var(--ink)]">
                                Ребёнок {idx + 1}
                              </span>
                              <select
                                value={age}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setGuestsTouched(true);
                                  setChildAges((prev) =>
                                    prev.map((item, i) => (i === idx ? val : item)),
                                  );
                                }}
                                className="min-w-0 cursor-pointer rounded-lg bg-[#f7f8fb] px-2.5 py-1.5 text-[14px] text-[var(--ink)] outline-none focus:ring-1 focus:ring-[var(--aegean)]"
                              >
                                {CHILD_AGE_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Навигация шага 1 */}
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ink)]/10 pt-5">
                    <button
                      type="button"
                      onClick={handleJumpToContacts}
                      className="inline-flex min-h-11 cursor-pointer items-center text-[14px] font-medium text-[var(--ink-soft)] underline decoration-[var(--ink)]/25 underline-offset-4 transition-colors hover:text-[var(--ink)]"
                    >
                      Сразу к контактам
                    </button>
                    <button
                      type="button"
                      onClick={handleNextFromStep1}
                      className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-7 text-[14.5px] font-medium text-white transition-colors hover:bg-[var(--aegean)]"
                    >
                      <span>{returnToContacts ? "Вернуться к контактам" : "Далее"}</span>
                      <span aria-hidden>→</span>
                    </button>
                  </div>
                </div>
              )}

              {/* --- ШАГ 2: КАК ХОЧЕТСЯ ОТДОХНУТЬ? --- */}
              {step === 2 && (
                <div>
                  <h3 className="text-[24px] font-semibold leading-[1.18] tracking-[-0.025em] text-[var(--ink)] sm:text-[28px]">
                    Как хочется отдохнуть?
                  </h3>
                  <p className="mt-1.5 text-[14.5px] text-[var(--ink-soft)]">
                    Выберите всё, что нравится. Если с местом пока не решили, мы предложим варианты.
                  </p>

                  {/* 4 основных формата */}
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {PRIMARY_FORMATS.map((f) => {
                      const active = formats.includes(f.id);
                      return (
                        <button
                          key={f.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleItem(formats, f.id, setFormats)}
                          className={`flex min-h-[84px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[18px] border px-3 py-4 text-center text-[14px] font-medium transition-all ${
                            active
                              ? "border-[var(--aegean)] bg-[#e8f4fa] text-[var(--ink)] shadow-[0_6px_18px_-12px_rgba(29,111,150,0.4)]"
                              : "border-[var(--ink)]/12 bg-[#f7f8fb] text-[var(--ink)] hover:border-[var(--ink)]/30 hover:bg-white"
                          }`}
                        >
                          <span className={active ? "text-[var(--aegean)]" : "text-[var(--ink-soft)]"}>
                            <FormatMiniIcon id={f.id} />
                          </span>
                          <span>{f.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Другие форматы (из блока 10) */}
                  <div className="mt-3.5">
                    <button
                      type="button"
                      aria-expanded={showExtraFormats}
                      onClick={() => setShowExtraFormats((v) => !v)}
                      className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-[13.5px] font-medium text-[var(--aegean)] transition-colors hover:text-[var(--ink)]"
                    >
                      <span>Другие форматы</span>
                      <span aria-hidden>{showExtraFormats ? "▴" : "▾"}</span>
                    </button>

                    {!showExtraFormats && selectedExtraFormats.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {selectedExtraFormats.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleItem(formats, item, setFormats)}
                            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--ink)] px-3.5 text-[13px] font-medium text-white"
                          >
                            <span>{item}</span>
                            <span aria-hidden className="text-white/70">×</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {showExtraFormats && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {EXTRA_FORMATS.map((item) => {
                          const active = formats.includes(item);
                          return (
                            <button
                              key={item}
                              type="button"
                              aria-pressed={active}
                              onClick={() => toggleItem(formats, item, setFormats)}
                              className={`inline-flex min-h-10 cursor-pointer items-center rounded-full border px-3.5 text-[13.5px] font-medium transition-colors ${
                                active
                                  ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                                  : "border-[var(--ink)]/14 bg-white text-[var(--ink)] hover:border-[var(--ink)]/35"
                              }`}
                            >
                              {item}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Куда хотите поехать? */}
                  <div className="mt-7">
                    <p className="text-[14px] font-semibold text-[var(--ink)]">
                      Куда хотите поехать?{" "}
                      <span className="font-normal text-[var(--ink-soft)]">Можно несколько</span>
                    </p>

                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        aria-pressed={adviseMe}
                        onClick={() => {
                          const next = !adviseMe;
                          setAdviseMe(next);
                          if (next) {
                            setCountries([]);
                            setCustomRouteOpen(false);
                            setCustomRoute("");
                          }
                        }}
                        className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-[14px] font-medium transition-colors ${
                          adviseMe
                            ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                            : "border-[var(--ink)]/14 bg-[#f7f8fb] text-[var(--ink)] hover:border-[var(--ink)]/35 hover:bg-white"
                        }`}
                      >
                        Пока не знаю, посоветуйте
                      </button>

                      {COUNTRY_OPTIONS.map((c) => {
                        const active = !adviseMe && countries.includes(c);
                        return (
                          <button
                            key={c}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setAdviseMe(false);
                              toggleItem(countries, c, setCountries);
                            }}
                            className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-[14px] font-medium transition-colors ${
                              active
                                ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                                : "border-[var(--ink)]/14 bg-[#f7f8fb] text-[var(--ink)] hover:border-[var(--ink)]/35 hover:bg-white"
                            }`}
                          >
                            {c}
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        aria-pressed={customRouteOpen}
                        onClick={() => {
                          setAdviseMe(false);
                          setCustomRouteOpen((v) => !v);
                        }}
                        className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-[14px] font-medium transition-colors ${
                          customRouteOpen || customRoute.trim()
                            ? "border-[var(--aegean)] bg-[#e8f4fa] text-[var(--ink)]"
                            : "border-dashed border-[var(--ink)]/25 bg-white text-[var(--ink-soft)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                        }`}
                      >
                        + Свой маршрут
                      </button>
                    </div>

                    {customRouteOpen && (
                      <input
                        type="text"
                        value={customRoute}
                        onChange={(e) => {
                          setAdviseMe(false);
                          setCustomRoute(e.target.value);
                        }}
                        placeholder="Например, Австралия или Хибины"
                        className="mt-3 h-11 w-full max-w-[28rem] rounded-[12px] border border-[var(--ink)]/14 bg-[#f7f8fb] px-4 text-[15px] text-[var(--ink)] outline-none focus:border-[var(--aegean)] focus:bg-white"
                      />
                    )}
                  </div>

                  {/* Откуда выезжаете? */}
                  <div className="mt-7 max-w-[28rem]">
                    <label className="block text-[14px] font-semibold text-[var(--ink)]">
                      Откуда выезжаете?{" "}
                      <span className="font-normal text-[var(--ink-soft)]">По желанию</span>
                    </label>
                    <input
                      type="text"
                      value={departureCity}
                      onChange={(e) => setDepartureCity(e.target.value)}
                      placeholder="Город отправления"
                      className="mt-2 h-11 w-full rounded-[12px] border border-[var(--ink)]/14 bg-[#f7f8fb] px-4 text-[15px] text-[var(--ink)] outline-none focus:border-[var(--aegean)] focus:bg-white"
                    />
                  </div>

                  {/* Навигация шага 2 */}
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ink)]/10 pt-5">
                    <button
                      type="button"
                      onClick={() => handleGoStep(1)}
                      className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--ink)]/15 px-5 text-[14px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
                    >
                      <span aria-hidden>←</span>
                      <span>Назад</span>
                    </button>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {returnToContacts && (
                        <button
                          type="button"
                          onClick={() => {
                            setReturnToContacts(false);
                            setStep(4);
                          }}
                          className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-7 text-[14.5px] font-medium text-white transition-colors hover:bg-[var(--aegean)]"
                        >
                          <span>Вернуться к контактам</span>
                          <span aria-hidden>→</span>
                        </button>
                      )}
                      {!returnToContacts && (
                        <button
                          type="button"
                          onClick={() => setStep(3)}
                          className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-7 text-[14.5px] font-medium text-white transition-colors hover:bg-[var(--aegean)]"
                        >
                          <span>Далее</span>
                          <span aria-hidden>→</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* --- ШАГ 3: ЧТО ДЛЯ ВАС ВАЖНО? --- */}
              {step === 3 && (
                <div>
                  <h3 className="text-[24px] font-semibold leading-[1.18] tracking-[-0.025em] text-[var(--ink)] sm:text-[28px]">
                    Что для вас важно?
                  </h3>
                  <p className="mt-1.5 text-[14.5px] text-[var(--ink-soft)]">
                    Можно выбрать несколько пожеланий. Выбранные пункты всегда видны.
                  </p>

                  {/* 6 основных пожеланий */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {PRIMARY_PRIORITIES.map((item) => {
                      const active = priorities.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleItem(priorities, item, setPriorities)}
                          className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-left text-[13.5px] font-medium transition-colors sm:text-[14px] ${
                            active
                              ? "border-[var(--aegean)] bg-[#e8f4fa] text-[var(--ink)]"
                              : "border-[var(--ink)]/14 bg-[#f7f8fb] text-[var(--ink)] hover:border-[var(--ink)]/35 hover:bg-white"
                          }`}
                        >
                          {active && <span aria-hidden className="text-[var(--aegean)]">✓</span>}
                          <span>{item}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Другие пожелания */}
                  <div className="mt-3.5">
                    <button
                      type="button"
                      aria-expanded={showExtraPriorities}
                      onClick={() => setShowExtraPriorities((v) => !v)}
                      className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-[13.5px] font-medium text-[var(--aegean)] transition-colors hover:text-[var(--ink)]"
                    >
                      <span>Другие пожелания</span>
                      <span aria-hidden>{showExtraPriorities ? "▴" : "▾"}</span>
                    </button>

                    {/* Выбранные пункты из скрытого раздела всегда остаются видны */}
                    {!showExtraPriorities && selectedExtraPriorities.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedExtraPriorities.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleItem(priorities, item, setPriorities)}
                            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--aegean)] bg-[#e8f4fa] px-3.5 text-[13.5px] font-medium text-[var(--ink)]"
                          >
                            <span aria-hidden className="text-[var(--aegean)]">✓</span>
                            <span>{item}</span>
                            <span aria-hidden className="ml-0.5 text-[var(--ink-soft)]">×</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {showExtraPriorities && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {EXTRA_PRIORITIES.map((item) => {
                          const active = priorities.includes(item);
                          return (
                            <button
                              key={item}
                              type="button"
                              aria-pressed={active}
                              onClick={() => toggleItem(priorities, item, setPriorities)}
                              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[13.5px] font-medium transition-colors ${
                                active
                                  ? "border-[var(--aegean)] bg-[#e8f4fa] text-[var(--ink)]"
                                  : "border-[var(--ink)]/14 bg-white text-[var(--ink)] hover:border-[var(--ink)]/35"
                              }`}
                            >
                              {active && <span aria-hidden className="text-[var(--aegean)]">✓</span>}
                              <span>{item}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Какой бюджет на всех? */}
                  <div className="mt-7">
                    <p className="text-[14px] font-semibold text-[var(--ink)]">Какой бюджет на всех?</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {BUDGET_OPTIONS.map((opt) => {
                        const active = budget === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setBudget(active ? "" : opt)}
                            className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-[14px] font-medium transition-colors ${
                              active
                                ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                                : "border-[var(--ink)]/14 bg-[#f7f8fb] text-[var(--ink)] hover:border-[var(--ink)]/35 hover:bg-white"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {budget === "Своя сумма" && (
                      <input
                        type="text"
                        value={customBudget}
                        onChange={(e) => setCustomBudget(e.target.value)}
                        placeholder="Например, до 320 тыс. ₽"
                        className="mt-3 h-11 w-full max-w-[24rem] rounded-[12px] border border-[var(--ink)]/14 bg-[#f7f8fb] px-4 text-[15px] text-[var(--ink)] outline-none focus:border-[var(--aegean)] focus:bg-white"
                      />
                    )}
                  </div>

                  {/* Что ещё учесть? */}
                  <div className="mt-7 max-w-[38rem]">
                    <label className="block text-[14px] font-semibold text-[var(--ink)]">
                      Что ещё учесть?{" "}
                      <span className="font-normal text-[var(--ink-soft)]">По желанию</span>
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Например, хотим тихий номер и кафе рядом с отелем"
                      className="mt-2 w-full rounded-[14px] border border-[var(--ink)]/14 bg-[#f7f8fb] px-4 py-3 text-[15px] text-[var(--ink)] outline-none focus:border-[var(--aegean)] focus:bg-white"
                    />
                  </div>

                  {/* Навигация шага 3 */}
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ink)]/10 pt-5">
                    <button
                      type="button"
                      onClick={() => handleGoStep(2)}
                      className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--ink)]/15 px-5 text-[14px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
                    >
                      <span aria-hidden>←</span>
                      <span>Назад</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReturnToContacts(false);
                        setStep(4);
                      }}
                      className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-7 text-[14.5px] font-medium text-white transition-colors hover:bg-[var(--aegean)]"
                    >
                      <span>{returnToContacts ? "Вернуться к контактам" : "Далее"}</span>
                      <span aria-hidden>→</span>
                    </button>
                  </div>
                </div>
              )}

              {/* --- ШАГ 4: КАК С ВАМИ СВЯЗАТЬСЯ? --- */}
              {step === 4 && (
                <form onSubmit={handleQuizSubmit} noValidate>
                  <h3 className="text-[24px] font-semibold leading-[1.18] tracking-[-0.025em] text-[var(--ink)] sm:text-[28px]">
                    Как с вами связаться?
                  </h3>
                  <p className="mt-1.5 text-[14.5px] text-[var(--ink-soft)]">
                    Обсудим детали и подберём для вас 3–5 вариантов отдыха.
                  </p>

                  {/* Сводка «Проверить и изменить ответы» или «Добавить пожелания к поездке» */}
                  <div className="mt-5 max-w-[40rem]">
                    {summary.isEmpty ? (
                      <button
                        type="button"
                        onClick={() => handleGoStep(1)}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[14px] border border-dashed border-[var(--aegean)]/40 bg-[#f4f9fc] px-4 py-2.5 text-[14px] font-medium text-[var(--aegean)] transition-colors hover:border-[var(--aegean)] hover:bg-[#e8f4fa]"
                      >
                        <span>Добавить пожелания к поездке</span>
                        <span aria-hidden>→</span>
                      </button>
                    ) : (
                      <div className="rounded-[18px] border border-[var(--ink)]/12 bg-[#f7f9fc]">
                        <button
                          type="button"
                          aria-expanded={summaryOpen}
                          onClick={() => setSummaryOpen((v) => !v)}
                          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left"
                        >
                          <span className="min-w-0">
                            <span className="block text-[13.5px] font-semibold text-[var(--ink)]">
                              Проверить и изменить ответы
                            </span>
                            <span className="mt-0.5 block truncate text-[13px] text-[var(--ink-soft)]">
                              {summary.preview}
                            </span>
                          </span>
                          <span aria-hidden className="shrink-0 text-[14px] text-[var(--aegean)]">
                            {summaryOpen ? "▴" : "▾"}
                          </span>
                        </button>

                        {summaryOpen && (
                          <div className="space-y-2.5 border-t border-[var(--ink)]/10 px-4 py-3.5 text-[13.5px]">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <span className="text-[12px] font-medium text-[var(--ink-soft)]">
                                  Шаг 1 · Срок и состав
                                </span>
                                <p className="text-[var(--ink)]">{summary.step1Text || "Не указано"}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleEditFromSummary(1)}
                                className="shrink-0 cursor-pointer text-[13px] font-medium text-[var(--aegean)] underline underline-offset-2 hover:text-[var(--ink)]"
                              >
                                Изменить
                              </button>
                            </div>

                            <div className="flex items-start justify-between gap-3 border-t border-[var(--ink)]/8 pt-2.5">
                              <div className="min-w-0">
                                <span className="text-[12px] font-medium text-[var(--ink-soft)]">
                                  Шаг 2 · Формат и направление
                                </span>
                                <p className="text-[var(--ink)]">{summary.step2Text || "Не указано"}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleEditFromSummary(2)}
                                className="shrink-0 cursor-pointer text-[13px] font-medium text-[var(--aegean)] underline underline-offset-2 hover:text-[var(--ink)]"
                              >
                                Изменить
                              </button>
                            </div>

                            <div className="flex items-start justify-between gap-3 border-t border-[var(--ink)]/8 pt-2.5">
                              <div className="min-w-0">
                                <span className="text-[12px] font-medium text-[var(--ink-soft)]">
                                  Шаг 3 · Пожелания и бюджет
                                </span>
                                <p className="text-[var(--ink)]">{summary.step3Text || "Не указано"}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleEditFromSummary(3)}
                                className="shrink-0 cursor-pointer text-[13px] font-medium text-[var(--aegean)] underline underline-offset-2 hover:text-[var(--ink)]"
                              >
                                Изменить
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Удобный способ связи */}
                  <fieldset className="mt-6 max-w-[40rem]">
                    <legend className="text-[13.5px] font-medium text-[var(--ink)]">
                      Удобный способ связи *
                    </legend>
                    <div className="mt-2 grid grid-cols-3 gap-2.5">
                      {CHANNELS.map((ch) => {
                        const active = contactChannel === ch.id;
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setContactChannel(ch.id);
                              if (step4Errors.channel) {
                                setStep4Errors((prev) => ({ ...prev, channel: undefined }));
                              }
                            }}
                            className={`inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border px-3 text-[14px] font-medium transition-all ${
                              active
                                ? "border-[var(--aegean)] bg-[#e8f4fa] text-[var(--ink)]"
                                : "border-[var(--ink)]/14 bg-white text-[var(--ink-soft)] hover:border-[var(--ink)]/35 hover:text-[var(--ink)]"
                            }`}
                          >
                            {active && <span aria-hidden className="text-[var(--aegean)]">✓</span>}
                            <span>{ch.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    {step4Errors.channel && (
                      <p role="alert" className="mt-1.5 text-[12.5px] text-[#b53d35]">
                        {step4Errors.channel}
                      </p>
                    )}
                  </fieldset>

                  {/* Имя и телефон */}
                  <div className="mt-5 grid max-w-[40rem] gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor={nameId} className="block text-[13.5px] font-medium text-[var(--ink)]">
                        Ваше имя *
                      </label>
                      <input
                        id={nameId}
                        name="name"
                        type="text"
                        autoComplete="given-name"
                        required
                        value={clientName}
                        onChange={(e) => {
                          setClientName(e.target.value);
                          if (step4Errors.name) {
                            setStep4Errors((prev) => ({ ...prev, name: undefined }));
                          }
                        }}
                        placeholder="Как к вам обращаться"
                        className={`mt-1.5 h-12 w-full rounded-[14px] border bg-[#f7f8fb] px-4 text-[16px] text-[var(--ink)] outline-none transition-colors focus:border-[var(--aegean)] focus:bg-white ${
                          step4Errors.name ? "border-[#b53d35]" : "border-[var(--ink)]/14"
                        }`}
                      />
                      {step4Errors.name && (
                        <p role="alert" className="mt-1.5 text-[12.5px] text-[#b53d35]">
                          {step4Errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor={phoneId} className="block text-[13.5px] font-medium text-[var(--ink)]">
                        Телефон *
                      </label>
                      <input
                        id={phoneId}
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        required
                        value={clientPhone}
                        onChange={(e) => {
                          setClientPhone(formatPhoneMask(e.target.value));
                          if (step4Errors.phone) {
                            setStep4Errors((prev) => ({ ...prev, phone: undefined }));
                          }
                        }}
                        placeholder="+7 (___) ___-__-__"
                        className={`mt-1.5 h-12 w-full rounded-[14px] border bg-[#f7f8fb] px-4 text-[16px] text-[var(--ink)] outline-none transition-colors focus:border-[var(--aegean)] focus:bg-white ${
                          step4Errors.phone ? "border-[#b53d35]" : "border-[var(--ink)]/14"
                        }`}
                      />
                      {step4Errors.phone && (
                        <p role="alert" className="mt-1.5 text-[12.5px] text-[#b53d35]">
                          {step4Errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Согласие на обработку ПДн */}
                  <div className="mt-5 max-w-[40rem]">
                    <label
                      htmlFor={consentId}
                      className="flex cursor-pointer items-start gap-2.5 text-[13.5px] leading-[1.48] text-[var(--ink-soft)]"
                    >
                      <input
                        id={consentId}
                        type="checkbox"
                        checked={quizConsent}
                        onChange={(e) => {
                          setQuizConsent(e.target.checked);
                          if (step4Errors.consent) {
                            setStep4Errors((prev) => ({ ...prev, consent: undefined }));
                          }
                        }}
                        className="mt-0.5 size-4 shrink-0 cursor-pointer accent-[var(--ink)]"
                      />
                      <span>
                        Согласен(на) на{" "}
                        <a
                          href="#politika"
                          className="text-[var(--ink)] underline decoration-[var(--ink)]/30 underline-offset-2 hover:text-[var(--aegean)]"
                        >
                          обработку персональных данных
                        </a>{" "}
                        *
                      </span>
                    </label>
                    {step4Errors.consent && (
                      <p role="alert" className="mt-1.5 text-[12.5px] text-[#b53d35]">
                        {step4Errors.consent}
                      </p>
                    )}
                  </div>

                  {quizStatus === "error" && (
                    <div
                      role="alert"
                      className="mt-4 max-w-[40rem] rounded-[14px] border border-[#b53d35]/25 bg-[#fdf3f2] px-4 py-3 text-[13.5px] text-[#9b2f28]"
                    >
                      Не удалось отправить заявку. Попробуйте ещё раз.
                    </div>
                  )}

                  {/* Навигация шага 4 */}
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ink)]/10 pt-5">
                    <button
                      type="button"
                      onClick={() => handleGoStep(3)}
                      className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--ink)]/15 px-5 text-[14px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
                    >
                      <span aria-hidden>←</span>
                      <span>Назад</span>
                    </button>
                    <button
                      type="submit"
                      disabled={quizStatus === "submitting"}
                      className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-7 text-[14.5px] font-medium text-white transition-colors hover:bg-[var(--aegean)] disabled:cursor-not-allowed disabled:opacity-65"
                    >
                      <span>
                        {quizStatus === "error"
                          ? "Повторить"
                          : quizStatus === "submitting"
                            ? "Отправляем…"
                            : "Получить подборку"}
                      </span>
                      <span aria-hidden>→</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
