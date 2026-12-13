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
    season: "Май — ноябрь · Стамбул круглый год",
    text: "Пологий песок для детей или пирс для взрослых, свежие корпуса после реновации и реальное время дороги из Антальи или Бодрума. Наталья жила в стране 4 года и проводит здесь до 120 дней в году.",
    featured: true,
    image: "hero-aegean" as const,
  },
  {
    code: "AE",
    city: "ОАЭ · Дубай",
    chip: "ОАЭ (Дубай)",
    price: "от 200 000 ₽ на двоих",
    season: "Октябрь — май",
    text: "Разбираем, где выгоднее городской отель с трансфером на пляж, а где нужна первая линия. Подбираем сезон без жары в Дубае, Абу-Даби и Рас-эль-Хайме.",
    featured: false,
    image: "story-terrace" as const,
  },
  {
    code: "EG",
    city: "Египет",
    chip: "Египет",
    price: "от 150 000 ₽ на двоих",
    season: "Круглый год",
    text: "Зимой выбираем безветренные бухты Шарм-эль-Шейха. Отдельно проверяем заход в море: живой коралловый риф с понтона или пологий песок для детей.",
    featured: false,
    image: "story-coast" as const,
  },
  {
    code: "MV",
    city: "Мальдивы",
    chip: "Мальдивы",
    price: "от 380 000 ₽ на двоих",
    season: "Ноябрь — апрель",
    text: "Сравниваем острова по логистике и расходам на месте: катер за 20 минут или гидросамолёт, домашний риф у берега и реальная разница между FB и All Inclusive.",
    featured: false,
    image: "format-coast" as const,
  },
  {
    code: "TH",
    city: "Таиланд",
    chip: "Таиланд",
    price: "от 260 000 ₽ на двоих",
    season: "Ноябрь — апрель",
    text: "Смотрим сезонность волн по конкретным пляжам Пхукета и Самуи под ваши даты. Стыкуем прямые или удобные перелёты без ночных ожиданий в аэропорту.",
    featured: false,
    image: "format-family" as const,
  },
  {
    code: "VN",
    city: "Вьетнам",
    chip: "Вьетнам",
    price: "от 210 000 ₽ на двоих",
    season: "Зима — весна",
    text: "Фукуок и Нячанг на зимние каникулы, когда в Турции и Европе холодно, а бюджет заметно ниже Мальдив. Проверяем погоду по побережьям и уровень питания.",
    featured: false,
    image: "format-route" as const,
  },
  {
    code: "TN",
    city: "Тунис",
    chip: "Тунис",
    price: "от 170 000 ₽ на двоих",
    season: "Май — октябрь",
    text: "Мелкий светлый песок, отели с собственными центрами талассотерапии и прямой перелёт без сложных стыковок. Подходит для спокойного отпуска с родителями и детьми.",
    featured: false,
    image: "format-istanbul" as const,
  },
  {
    code: "CN",
    city: "Китай · Хайнань",
    chip: "Китай",
    price: "от 220 000 ₽ на двоих",
    season: "Октябрь — май",
    text: "Сравниваем бухты Ялонг Бэй и Дадунхай, подбираем отели с термальными источниками и при желании объединяем пляж с 2–3 днями в Пекине или Шанхае.",
    featured: false,
    image: "format-cappadocia" as const,
  },
] as const;

export type TripDestination = (typeof DESTINATIONS)[number];

export function openLeadDialog(destination?: TripDestination) {
  window.dispatchEvent(new CustomEvent(LEAD_DIALOG_EVENT, { detail: destination }));
}

export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
