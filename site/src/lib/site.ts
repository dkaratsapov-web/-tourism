/**
 * Общие константы сайта Fashion Tours (концепция v2).
 * Все контакты, которые ещё уточняются у Натальи, вынесены сюда.
 */

export const TELEGRAM_URL = "https://t.me/";
export const MAX_URL = "https://max.ru/";

export function telegramLink(text: string) {
  return `${TELEGRAM_URL}?text=${encodeURIComponent(text)}`;
}

export const LEAD_ID = "zayavka";
export const LEAD_ENDPOINT = process.env.NEXT_PUBLIC_LEAD_ENDPOINT;
export const LEAD_DIALOG_ID = "trip-dialog";
export const LEAD_DIALOG_EVENT = "ft:open-lead-dialog";

export const NAV = [
  { id: "napravleniya", label: "Направления" },
  { id: "natalia", label: "О нас" },
  { id: "formaty", label: "Форматы" },
  { id: "kejsy", label: "Кейсы" },
  { id: "otzyvy", label: "Отзывы" },
] as const;

export const DESTINATIONS = [
  {
    code: "TR",
    city: "Турция",
    chip: "Турция",
    price: "от 180 000 ₽ на двоих",
    season: "Май — ноябрь · круглый год Стамбул",
    text: "Анталия, Бодрум, Эгейское побережье, Каппадокия и Стамбул. Особая экспертиза агентства.",
    featured: true,
    image: "hero-aegean" as const,
  },
  {
    code: "AE",
    city: "ОАЭ · Дубай",
    chip: "ОАЭ (Дубай)",
    price: "от 200 000 ₽ на двоих",
    season: "Октябрь — май",
    text: "Пляжные и городские отели Дубая, Абу-Даби и Рас-эль-Хаймы, семейный и деловой отдых.",
    featured: false,
    image: "story-terrace" as const,
  },
  {
    code: "EG",
    city: "Египет",
    chip: "Египет",
    price: "от 150 000 ₽ на двоих",
    season: "Круглый год",
    text: "Шарм-эль-Шейх и Хургада: бухты без ветра, коралловые рифы и проверенные семейные отели.",
    featured: false,
    image: "story-coast" as const,
  },
  {
    code: "MV",
    city: "Мальдивы",
    chip: "Мальдивы",
    price: "от 380 000 ₽ на двоих",
    season: "Ноябрь — апрель",
    text: "Острова-резорты, виллы у воды, гидросамолёт и спокойный отдых для пар и семей.",
    featured: false,
    image: "format-coast" as const,
  },
  {
    code: "TH",
    city: "Таиланд",
    chip: "Таиланд",
    price: "от 260 000 ₽ на двоих",
    season: "Ноябрь — апрель",
    text: "Пхукет, Самуи, Као Лак и Бангкок — сочетание пляжей, экскурсий и гастрономии.",
    featured: false,
    image: "format-family" as const,
  },
  {
    code: "VN",
    city: "Вьетнам",
    chip: "Вьетнам",
    price: "от 210 000 ₽ на двоих",
    season: "Зима — весна",
    text: "Фукуок, Нячанг и Дананг: тёплое море в несезон и комфортные семейные курорты.",
    featured: false,
    image: "format-route" as const,
  },
  {
    code: "TN",
    city: "Тунис",
    chip: "Тунис",
    price: "от 170 000 ₽ на двоих",
    season: "Май — октябрь",
    text: "Средиземноморские песчаные пляжи, талассотерапия и спокойный курортный формат.",
    featured: false,
    image: "format-istanbul" as const,
  },
  {
    code: "CN",
    city: "Китай · Хайнань",
    chip: "Китай",
    price: "от 220 000 ₽ на двоих",
    season: "Октябрь — май",
    text: "Тропический остров Хайнань, термальные источники и комбинированные маршруты с мегаполисами.",
    featured: false,
    image: "format-cappadocia" as const,
  },
] as const;

export type TripDestination = (typeof DESTINATIONS)[number];

export function openLeadDialog(destination?: TripDestination) {
  window.dispatchEvent(new CustomEvent(LEAD_DIALOG_EVENT, { detail: destination }));
}

export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
