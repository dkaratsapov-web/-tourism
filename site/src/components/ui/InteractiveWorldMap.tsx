"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DESTINATIONS, openLeadDialog, type TripDestination } from "@/lib/site";
import { CountryFlag, type FlagCode } from "./CountryFlag";
import { projectGeo, WORLD_LAND_PATH, WORLD_MAP_VIEWBOX } from "./worldMapData";

type LabelSide = "left" | "right" | "top" | "bottom";

interface ResortPoint {
  id: string;
  iata: string;
  flagCode: FlagCode;
  pinLabel: string;
  resort: string;
  country: string;
  coordsLabel: string;
  lon: number;
  lat: number;
  flight: string;
  season: string;
  price: string;
  summary: string;
  destCode?: TripDestination["code"];
  flagship?: boolean;
  labelSide: LabelSide;
}

const DEPARTURE_HUB = {
  code: "MOW",
  label: "Москва",
  lon: 37.62,
  lat: 55.75,
};

const RESORTS: readonly ResortPoint[] = [
  {
    id: "turkey",
    iata: "AYT · BJV",
    flagCode: "TR",
    pinLabel: "Белек · Бодрум",
    resort: "Белек и Бодрум",
    country: "Турция",
    coordsLabel: "36.9°N · 30.7°E",
    lon: 30.71,
    lat: 36.89,
    flight: "~5 ч прямой",
    season: "Май — ноябрь",
    price: "от 180 000 ₽ на двоих",
    summary:
      "Белек — пологий песок и сильные детские клубы; Бодрум — хвойные бухты Эгейского моря без влажной жары. Личная экспертиза Наталии.",
    destCode: "TR",
    flagship: true,
    labelSide: "right",
  },
  {
    id: "uae",
    iata: "DXB · AUH",
    flagCode: "AE",
    pinLabel: "Дубай",
    resort: "Дубай и о. Саадият",
    country: "ОАЭ",
    coordsLabel: "25.2°N · 55.3°E",
    lon: 55.27,
    lat: 25.2,
    flight: "~5,5 ч прямой",
    season: "Октябрь — май",
    price: "от 200 000 ₽ на двоих",
    summary:
      "Пальма Джумейра, открытый бирюзовый пляж Саадията в Абу-Даби или городские 5* с трансфером к морю без переплаты.",
    destCode: "AE",
    labelSide: "right",
  },
  {
    id: "egypt",
    iata: "SSH",
    flagCode: "EG",
    pinLabel: "Шарм-эль-Шейх",
    resort: "Шарм-эль-Шейх",
    country: "Египет",
    coordsLabel: "27.9°N · 34.3°E",
    lon: 34.33,
    lat: 27.91,
    flight: "~5,5 ч прямой",
    season: "Круглый год",
    price: "от 150 000 ₽ на двоих",
    summary:
      "Зимой выбираем закрытые от ветра бухты Наама и Рас-Ум-эль-Сид; заранее сверяем длину понтона, живой риф или песок для детей.",
    destCode: "EG",
    labelSide: "left",
  },
  {
    id: "maldives",
    iata: "MLE",
    flagCode: "MV",
    pinLabel: "Мальдивы",
    resort: "Атоллы Мале и Баа",
    country: "Мальдивы",
    coordsLabel: "4.2°N · 73.5°E",
    lon: 73.51,
    lat: 4.17,
    flight: "~9 ч прямой",
    season: "Ноябрь — апрель",
    price: "от 380 000 ₽ на двоих",
    summary:
      "Сравниваем острова по полной смете: катер 20 минут или гидросамолёт, домашний риф у виллы и реальная разница FB vs All Inclusive.",
    destCode: "MV",
    labelSide: "bottom",
  },
  {
    id: "thailand",
    iata: "HKT · USM",
    flagCode: "TH",
    pinLabel: "Пхукет",
    resort: "Пхукет и Самуи",
    country: "Таиланд",
    coordsLabel: "7.9°N · 98.4°E",
    lon: 98.39,
    lat: 7.88,
    flight: "~9,5 ч прямой",
    season: "Ноябрь — апрель",
    price: "от 260 000 ₽ на двоих",
    summary:
      "Банг-Тао и Карон зимой, Самуи летом — проверяем карту волн и отливов по конкретной бухте под ваши даты.",
    destCode: "TH",
    labelSide: "left",
  },
  {
    id: "vietnam",
    iata: "CXR · PQC",
    flagCode: "VN",
    pinLabel: "Нячанг",
    resort: "Нячанг и Фукуок",
    country: "Вьетнам",
    coordsLabel: "12.2°N · 109.2°E",
    lon: 109.19,
    lat: 12.24,
    flight: "~9–10 ч",
    season: "Зима — весна",
    price: "от 210 000 ₽ на двоих",
    summary:
      "Спокойное тёплое море на зимние каникулы и свежие сетевые курорты с бюджетом заметно мягче островной экзотики.",
    destCode: "VN",
    labelSide: "right",
  },
  {
    id: "china",
    iata: "SYX",
    flagCode: "CN",
    pinLabel: "о. Хайнань",
    resort: "Санья · о. Хайнань",
    country: "Китай",
    coordsLabel: "18.3°N · 109.5°E",
    lon: 109.51,
    lat: 18.25,
    flight: "~9,5 ч прямой",
    season: "Октябрь — май",
    price: "от 220 000 ₽ на двоих",
    summary:
      "Бухта Ялонг Бэй с пологим чистым пляжем, термальные источники и возможность добавить 2–3 дня в Пекине или Шанхае.",
    destCode: "CN",
    labelSide: "top",
  },
  {
    id: "tunisia",
    iata: "NBE · DJE",
    flagCode: "TN",
    pinLabel: "Хаммамет",
    resort: "Хаммамет и Джерба",
    country: "Тунис",
    coordsLabel: "36.4°N · 10.6°E",
    lon: 10.62,
    lat: 36.4,
    flight: "~4,5 ч прямой",
    season: "Май — октябрь",
    price: "от 170 000 ₽ на двоих",
    summary:
      "Широкий светлый песок, отели с собственными центрами талассотерапии и мягкий средиземноморский климат для отдыха с детьми.",
    destCode: "TN",
    labelSide: "left",
  },
  {
    id: "cuba",
    iata: "VRA",
    flagCode: "CU",
    pinLabel: "Варадеро",
    resort: "Варадеро",
    country: "Куба",
    coordsLabel: "23.2°N · 81.3°W",
    lon: -81.25,
    lat: 23.15,
    flight: "~13 ч прямой",
    season: "Ноябрь — май",
    price: "индивидуальный расчёт",
    summary:
      "20 км белого атлантического песка и бирюзовая лагуна без волн; отбираем резорты со свежей реновацией и сильным сервисом.",
    labelSide: "right",
  },
  {
    id: "mexico",
    iata: "CUN",
    flagCode: "MX",
    pinLabel: "Канкун",
    resort: "Канкун и Ривьера-Майя",
    country: "Мексика",
    coordsLabel: "21.2°N · 86.9°W",
    lon: -86.85,
    lat: 21.16,
    flight: "1 удобная стыковка",
    season: "Ноябрь — апрель",
    price: "составной маршрут",
    summary:
      "Премиальный карибский All Inclusive, пляжи без водорослей, сеноты Юкатана и продуманная стыковка через Стамбул.",
    labelSide: "bottom",
  },
] as const;

function buildFlightArcPath(from: { x: number; y: number }, to: { x: number; y: number }): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const lift = Math.min(138, Math.max(34, dist * 0.21));
  const cx = mx - dy * 0.06;
  const cy = my - lift;
  return `M ${from.x.toFixed(1)} ${from.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
}

export function InteractiveWorldMap() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string>("turkey");
  const [userLocked, setUserLocked] = useState(false);
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 1600, h: 900 });

  const hubPt = useMemo(() => projectGeo(DEPARTURE_HUB.lon, DEPARTURE_HUB.lat), []);
  const tropicY = useMemo(() => projectGeo(0, 23.43).y, []);
  const equatorY = useMemo(() => projectGeo(0, 0).y, []);

  const projectedResorts = useMemo(
    () =>
      RESORTS.map((r) => {
        const pt = projectGeo(r.lon, r.lat);
        return {
          ...r,
          svgX: pt.x,
          svgY: pt.y,
          arcPath: buildFlightArcPath(hubPt, pt),
        };
      }),
    [hubPt],
  );

  // Точный пересчёт координат SVG (xMidYMid slice) в экранные пиксели контейнера на любом мониторе
  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const update = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ w: rect.width, h: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  // Мягкий авто-обзор курортов раз в 5 с, пока пользователь сам не навёл или не кликнул по точке
  useEffect(() => {
    if (userLocked) return;
    const timer = window.setInterval(() => {
      setActiveId((prev) => {
        const idx = RESORTS.findIndex((r) => r.id === prev);
        return RESORTS[(idx + 1) % RESORTS.length].id;
      });
    }, 5000);
    return () => window.clearInterval(timer);
  }, [userLocked]);

  const activeIdx = Math.max(
    0,
    projectedResorts.findIndex((r) => r.id === activeId),
  );
  const activeResort = projectedResorts[activeIdx];
  const isMobile = stageSize.w < 768;

  const transformMetrics = useMemo(() => {
    const { width: vw, height: vh } = WORLD_MAP_VIEWBOX;
    const { w, h } = stageSize;
    const scale = Math.max(w / vw, h / vh);
    const offsetX = (w - vw * scale) / 2;
    const offsetY = (h - vh * scale) / 2;
    return { scale, offsetX, offsetY };
  }, [stageSize]);

  const selectResort = (id: string) => {
    setActiveId(id);
    setUserLocked(true);
  };

  const stepResort = (delta: number) => {
    const next = (activeIdx + delta + projectedResorts.length) % projectedResorts.length;
    selectResort(projectedResorts[next].id);
  };

  const handleBookResort = (resort: ResortPoint) => {
    const dest = resort.destCode
      ? DESTINATIONS.find((d) => d.code === resort.destCode)
      : undefined;
    openLeadDialog({
      destination: dest,
      country: resort.country,
      resort: resort.resort,
      topic: `${resort.resort} · ${resort.country}`,
      sourceBlock: "06. Карта",
      sourceButton: "Подобрать отель",
    });
  };

  // На мобильном фокусируем область карты вокруг выбранного курорта
  const mobileViewBox = useMemo(() => {
    const boxW = 680;
    const boxH = 540;
    const cx = Math.min(Math.max(boxW / 2, activeResort.svgX), WORLD_MAP_VIEWBOX.width - boxW / 2);
    const cy = Math.min(Math.max(boxH / 2, activeResort.svgY - 25), WORLD_MAP_VIEWBOX.height - boxH / 2);
    return `${(cx - boxW / 2).toFixed(1)} ${(cy - boxH / 2).toFixed(1)} ${boxW} ${boxH}`;
  }, [activeResort.svgX, activeResort.svgY]);

  return (
    <div
      ref={stageRef}
      className="absolute inset-0 select-none overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f7fbff_50%,#edf4fc_100%)]"
    >
      {/* Мягкое свечение океанских акваторий */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-[10%] bottom-[4%] h-[46vw] w-[46vw] max-h-[560px] max-w-[560px] rounded-full bg-[radial-gradient(circle,rgba(169,205,235,0.28)_0%,rgba(169,205,235,0.06)_52%,transparent_74%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-[8%] bottom-[8%] h-[44vw] w-[44vw] max-h-[540px] max-w-[540px] rounded-full bg-[radial-gradient(circle,rgba(29,111,150,0.14)_0%,rgba(169,205,235,0.08)_50%,transparent_74%)]"
      />

      {/* Векторный атлас мира Natural Earth 50m + живые авиамаршруты */}
      <svg
        viewBox={isMobile ? mobileViewBox : `0 0 ${WORLD_MAP_VIEWBOX.width} ${WORLD_MAP_VIEWBOX.height}`}
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
        fill="none"
        aria-hidden
      >
        <defs>
          <pattern id="ft-land-dots" width="9" height="9" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.95" fill="rgba(29, 111, 150, 0.17)" />
          </pattern>
          <linearGradient id="ft-land-fill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ecf3fa" />
            <stop offset="100%" stopColor="#e1ecf7" />
          </linearGradient>
          <linearGradient id="ft-active-arc" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(15, 30, 54, 0.4)" />
            <stop offset="55%" stopColor={activeResort.flagship ? "#c0483e" : "#1d6f96"} />
            <stop offset="100%" stopColor={activeResort.flagship ? "#c0483e" : "#1d6f96"} />
          </linearGradient>
        </defs>

        {/* Меридианы и параллели */}
        <g stroke="rgba(15, 30, 54, 0.045)" strokeWidth="1">
          {[260, 520, 800, 1080, 1340].map((x) => (
            <line key={x} x1={x} y1="110" x2={x} y2="885" />
          ))}
          <line x1="0" y1={tropicY} x2="1600" y2={tropicY} strokeDasharray="4 8" stroke="rgba(29, 111, 150, 0.13)" />
          <line x1="0" y1={equatorY} x2="1600" y2={equatorY} strokeDasharray="2 8" stroke="rgba(15, 30, 54, 0.08)" />
        </g>

        {!isMobile && (
          <g
            fill="rgba(15, 30, 54, 0.28)"
            fontSize="10"
            fontFamily="var(--font-text), sans-serif"
            letterSpacing="0.14em"
          >
            <text x="26" y={tropicY - 6}>
              ТРОПИК РАКА · 23.4°N
            </text>
            <text x="26" y={equatorY - 6}>
              ЭКВАТОР · 0°
            </text>
          </g>
        )}

        {/* Материки и острова с точечной фактурой */}
        <path
          d={WORLD_LAND_PATH}
          fill="url(#ft-land-fill)"
          stroke="rgba(29, 111, 150, 0.3)"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path d={WORLD_LAND_PATH} fill="url(#ft-land-dots)" />

        {/* Фоновые маршруты из Москвы ко всем курортам */}
        <g>
          {projectedResorts.map((r) => {
            if (r.id === activeResort.id) return null;
            return (
              <path
                key={r.id}
                d={r.arcPath}
                stroke="rgba(29, 111, 150, 0.16)"
                strokeWidth="1.15"
                strokeDasharray="3 7"
                fill="none"
              />
            );
          })}
        </g>

        {/* Активный авиамаршрут + летящий силуэт самолёта */}
        <g key={activeResort.id}>
          <path
            d={activeResort.arcPath}
            stroke={activeResort.flagship ? "rgba(192, 72, 62, 0.18)" : "rgba(29, 111, 150, 0.22)"}
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={activeResort.arcPath}
            stroke="url(#ft-active-arc)"
            strokeWidth="2"
            strokeDasharray="6 6"
            strokeLinecap="round"
            className="animate-route-flow"
            fill="none"
          />
          <g fill={activeResort.flagship ? "#c0483e" : "#1d6f96"}>
            <path d="M7.5 0 L1.8 1.6 L-1.8 7.2 L-3.4 7.2 L-1.6 1.6 L-6.2 1.2 L-7.6 3.6 L-8.8 3.6 L-7.8 0 L-8.8 -3.6 L-7.6 -3.6 L-6.2 -1.2 L-1.6 -1.6 L-3.4 -7.2 L-1.8 -7.2 L1.8 -1.6 Z">
              <animateMotion
                dur="3.4s"
                repeatCount="indefinite"
                rotate="auto"
                path={activeResort.arcPath}
              />
            </path>
          </g>
        </g>

        {/* Точка вылета — Москва */}
        <g transform={`translate(${hubPt.x}, ${hubPt.y})`}>
          <circle r="9" fill="rgba(15, 30, 54, 0.08)" />
          <circle r="3.5" fill="#0f1e36" stroke="#ffffff" strokeWidth="1.5" />
          <text
            x="10"
            y="3.5"
            fill="rgba(15, 30, 54, 0.56)"
            fontSize="10.5"
            fontWeight="600"
            fontFamily="var(--font-text), sans-serif"
            letterSpacing="0.08em"
          >
            МОСКВА · MOW
          </text>
        </g>

        {/* Точки курортов на мобильной карте */}
        {isMobile &&
          projectedResorts.map((r) => {
            const isAct = r.id === activeResort.id;
            const accent = r.flagship ? "#c0483e" : "#1d6f96";
            return (
              <g key={r.id} transform={`translate(${r.svgX}, ${r.svgY})`}>
                {isAct && (
                  <circle r="18" fill={r.flagship ? "rgba(192,72,62,0.2)" : "rgba(29,111,150,0.22)"} />
                )}
                <circle r={isAct ? "7" : "4.5"} fill={accent} stroke="#ffffff" strokeWidth="2" />
              </g>
            );
          })}
      </svg>

      {/* Мягкий белый ореол строго под верхним заголовком — весь пояс курортов остаётся чистым и контрастным */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[48%] bg-[radial-gradient(ellipse_44%_75%_at_50%_42%,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0.75)_58%,transparent_100%)]"
      />

      {/* Интерактивные пины реальных курортов на ПК и планшетах (>= 768px) */}
      {!isMobile && (
        <div className="absolute inset-0 z-10">
          {projectedResorts.map((r) => {
            const isAct = r.id === activeResort.id;
            const pxX = transformMetrics.offsetX + r.svgX * transformMetrics.scale;
            const pxY = transformMetrics.offsetY + r.svgY * transformMetrics.scale;

            const pillPosClass =
              r.labelSide === "left"
                ? "right-full mr-2 top-1/2 -translate-y-1/2"
                : r.labelSide === "top"
                  ? "bottom-full mb-1.5 left-1/2 -translate-x-1/2"
                  : r.labelSide === "bottom"
                    ? "top-full mt-1.5 left-1/2 -translate-x-1/2"
                    : "left-full ml-2 top-1/2 -translate-y-1/2";

            return (
              <button
                key={r.id}
                type="button"
                onMouseEnter={() => selectResort(r.id)}
                onFocus={() => selectResort(r.id)}
                onClick={() => selectResort(r.id)}
                aria-pressed={isAct}
                aria-label={`${r.resort}, ${r.country} — ${r.price}`}
                style={{ left: `${pxX}px`, top: `${pxY}px` }}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full p-2 focus:outline-none ${
                  isAct ? "z-30" : "z-10 hover:z-20"
                }`}
              >
                {/* Пульсирующий радар */}
                <span
                  aria-hidden
                  className={`pointer-events-none absolute inset-0 rounded-full transition-transform duration-500 ${
                    isAct
                      ? r.flagship
                        ? "animate-ping bg-[var(--brick)]/35"
                        : "animate-ping bg-[var(--aegean)]/35"
                      : "scale-50 opacity-0 group-hover:scale-100 group-hover:opacity-100 group-hover:bg-[var(--aegean)]/20"
                  }`}
                />

                {/* Точка пина */}
                <span
                  className={`relative flex size-4 items-center justify-center rounded-full border-2 border-white shadow-[0_4px_12px_rgba(15,30,54,0.28)] transition-transform duration-300 ease-[var(--ease-expo)] ${
                    r.flagship ? "bg-[var(--brick)]" : "bg-[var(--aegean)]"
                  } ${isAct ? "scale-125 ring-4 ring-white/80" : "group-hover:scale-115"}`}
                >
                  <span className="size-1.5 rounded-full bg-white" />
                </span>

                {/* Бейдж курорта возле пина */}
                <span
                  className={`pointer-events-none absolute flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11.5px] font-medium tracking-[-0.01em] shadow-[0_6px_18px_-6px_rgba(15,30,54,0.2)] backdrop-blur-md transition-all duration-300 ${pillPosClass} ${
                    isAct
                      ? r.flagship
                        ? "border-[var(--brick)] bg-[var(--brick)] text-white"
                        : "border-[var(--ink)] bg-[var(--ink)] text-white"
                      : "border-[var(--ink)]/12 bg-white/90 text-[var(--ink)] group-hover:border-[var(--aegean)]/50 group-hover:bg-white"
                  }`}
                >
                  <CountryFlag code={r.flagCode} className="h-[11px] w-[16px]" />
                  <span>{r.pinLabel}</span>
                  {r.pinLabel !== r.country && (
                    <span
                      className={`text-[10px] tracking-[0.06em] uppercase ${
                        isAct ? "text-white/80" : "text-[var(--ink-soft)]"
                      }`}
                    >
                      {r.country}
                    </span>
                  )}
                  {isAct && (
                    <span className="ml-0.5 rounded-full bg-white/18 px-1.5 py-0.2 text-[10px] tabular-nums text-white">
                      ✈ {r.flight}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Нижний интерактивный Liquid Glass паспорт выбранного курорта (ПК — не перекрывает ни один пин на карте!) */}
      {!isMobile && (
        <aside
          aria-live="polite"
          className="liquid-glass pointer-events-auto absolute bottom-4 left-1/2 z-30 w-[min(92vw,860px)] -translate-x-1/2 rounded-[24px] px-5 py-3.5 text-left shadow-[0_22px_48px_-16px_rgba(15,30,54,0.2)] md:bottom-5"
        >
          <div className="flex items-center justify-between gap-5">
            {/* Левая колонка: координаты, курорт и живое описание */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold tracking-[0.07em] uppercase ${
                    activeResort.flagship
                      ? "bg-[var(--brick)]/14 text-[var(--brick)]"
                      : "bg-[var(--aegean)]/14 text-[var(--aegean)]"
                  }`}
                >
                  {activeResort.flagship ? "Флагман" : activeResort.iata}
                </span>
                <span className="text-[11.5px] font-medium tabular-nums text-[var(--ink-soft)]">
                  {activeResort.coordsLabel}
                </span>
                <span className="text-[var(--ink)]/20">•</span>
                <span className="text-[11.5px] font-medium text-[var(--ink)]">
                  ✈ {activeResort.flight} из Москвы
                </span>
                <span className="text-[var(--ink)]/20">•</span>
                <span className="text-[11.5px] text-[var(--ink-soft)]">
                  Сезон: {activeResort.season}
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                <h3 className="flex items-center gap-2 text-[17px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
                  <CountryFlag code={activeResort.flagCode} className="h-[13px] w-[19px]" />
                  <span>{activeResort.resort} · {activeResort.country}</span>
                </h3>
                <span className="text-[13px] font-semibold tabular-nums text-[var(--aegean)]">
                  {activeResort.price}
                </span>
              </div>

              <p className="mt-1 line-clamp-2 text-[13px] leading-[1.48] text-[var(--ink-soft)]">
                {activeResort.summary}
              </p>
            </div>

            {/* Правая колонка: стрелки переключения + CTA по выбранному курорту */}
            <div className="flex shrink-0 items-center gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => stepResort(-1)}
                  aria-label="Предыдущий курорт"
                  className="grid size-9 cursor-pointer place-items-center rounded-full border border-[var(--ink)]/14 bg-white/75 text-[14px] text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-white"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => stepResort(1)}
                  aria-label="Следующий курорт"
                  className="grid size-9 cursor-pointer place-items-center rounded-full border border-[var(--ink)]/14 bg-white/75 text-[14px] text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-white"
                >
                  →
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleBookResort(activeResort)}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-4.5 text-[13px] font-medium text-white transition-colors hover:bg-[var(--aegean)]"
              >
                <span>Подобрать отель</span>
                <span aria-hidden>→</span>
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Мобильная панель выбора курорта (< 768px) */}
      {isMobile && (
        <div className="pointer-events-auto absolute inset-x-3 bottom-3 z-30 flex flex-col gap-2">
          <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {projectedResorts.map((r) => {
              const isAct = r.id === activeResort.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => selectResort(r.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                    isAct
                      ? r.flagship
                        ? "border-[var(--brick)] bg-[var(--brick)] text-white"
                        : "border-[var(--ink)] bg-[var(--ink)] text-white"
                      : "border-[var(--ink)]/14 bg-white/88 text-[var(--ink)] backdrop-blur-md"
                  }`}
                >
                  <CountryFlag code={r.flagCode} className="h-[11px] w-[16px]" />
                  <span>{r.pinLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="liquid-glass rounded-[18px] p-3.5 text-left">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[14.5px] font-semibold text-[var(--ink)]">
                <CountryFlag code={activeResort.flagCode} className="h-[12px] w-[17px]" />
                <span>{activeResort.resort} · {activeResort.country}</span>
              </p>
              <span className="text-[11px] font-medium text-[var(--aegean)]">
                ✈ {activeResort.flight}
              </span>
            </div>
            <p className="mt-1 line-clamp-2 text-[12.5px] leading-[1.45] text-[var(--ink-soft)]">
              {activeResort.summary}
            </p>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold tabular-nums text-[var(--ink)]">
                {activeResort.price}
              </span>
              <button
                type="button"
                onClick={() => handleBookResort(activeResort)}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-[var(--ink)] px-3 text-[12px] font-medium text-white"
              >
                Подобрать →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
