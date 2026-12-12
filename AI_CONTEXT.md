# AI_CONTEXT.md — Fashion Tours (`dkaratsapov-web/-tourism`)

- **Обновлено:** 2026-12-13
- **Кем:** Antigravity (сессия первичного подключения и развёртывания окружения)
- **Активная ветка:** `claude/youthful-noether-s4q0b3` (последний коммит до этого файла: `d2bb38d`)
- **Публичный репозиторий:** `https://github.com/dkaratsapov-web/-tourism` (локально `/home/agywork/projects/-tourism`, симлинк `/home/agywork/.gemini/antigravity/scratch/-tourism`)

> ⚠️ **Репозиторий ПУБЛИЧНЫЙ.** Никогда не коммитить записи диалогов с клиентом, расшифровки интервью, личные данные туристов, контакты без согласия и секреты (`materials/` и `.env*` в `.gitignore`).

## О проекте
- **Суть:** Премиальный брендовый сайт онлайн-турагентства **Fashion Tours** (лицо бренда — Наталья, голос — «мы», фокус — Турция и индивидуальные маршруты: Каппадокия, Эгейское побережье, Бодрум, Стамбул).
- **Утверждённая концепция:** Направление А «Бортовой журнал» в модной редакционной подаче (fashion-журнал, дерзко, ритмично, точно) — см. `docs/concept/decision.md` и `docs/concept/storyboard.md`.
- **Стек (`site/`):** Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS 4, GSAP 3.15 + ScrollTrigger, Lenis, Motion, Three.js / React Three Fiber (`@react-three/fiber`, `@react-three/drei`), Zod.
- **Подробные правила и запреты:** `CLAUDE.md` (в корне) и `site/AGENTS.md`.

## Команды сборки, проверок и инструментов
- **Разработка / сборка:**
  - `cd site && npm run dev`
  - `cd site && npm run lint && npm run build`
  - Статический экспорт для GitHub Pages (`basePath: "/-tourism"`): `cd site && npm run build:pages`
- **Браузерный аудит (Playwright + Chromium):**
  - `node tools/web/audit.cjs http://localhost:3000 --out .out/audit/local --frames 12`
- **Контакт-листы кадров (ПК и телефон):**
  - `.venv/bin/python tools/web/contact_sheet.py .out/audit/local --device desktop`
  - `.venv/bin/python tools/web/contact_sheet.py .out/audit/local --device mobile`
- **Оптимизация медиа Higgsfield + манифест размеров (`CLS = 0`):**
  - `.venv/bin/python tools/web/media_variants.py`
- **Парсинг референсов:**
  - `.venv/bin/python tools/web/scrape.py <url> [--render] [--json]`
- **Генерация атмосферных сцен:** `tools/higgsfield/generate.sh` (`higgsfield` CLI установлен в `~/.local/bin/higgsfield`).

## Развёрнутый плагин Antigravity (`fashion-tours`)
- Расположение: `~/.gemini/config/plugins/fashion-tours/`
- **6 профильных агентов:** `ft-creative-director`, `ft-web-designer`, `ft-copywriter-cro`, `ft-backend-dev`, `ft-qa-tester`, `ft-media-producer`.
- **18 скиллов:** `ft-visual-qa`, `ft-deploy-guard` + 16 скиллов уникального анимированного веб-дизайна и моушна (`lume`, `kinetic-typography`, `motion-art-direction`, `animation-principles`, `transitions`, `motion-design`, `motion-background`, `creative-direction`, `shot-composition`, `color-motion`, `logo-animation`, `cinematic-video`, `remotion-video`, `remotion-motion`, `beat-sync`, `beat-sync-editing`). Дополнительно в системе уже активны `cg-web-animate`, `animate`, `claude-web-skills`, `design-taste-frontend`, `high-end-visual-design`, `higgsfield-*`, `cro`, `copywriting`, `stop-slop`.

## Текущее состояние и последние изменения
- **2026-12-13:** Подключён репозиторий, установлены зависимости `site/node_modules`, создан `.venv` (`pillow`, `httpx`, `trafilatura`, `selectolax`, `beautifulsoup4`, `lxml`, `playwright`), установлен Playwright + Chromium для `tools/web/audit.cjs`, развёрнут плагин `fashion-tours` (6 агентов + 18 скиллов + правила).
- **До 2026-12-13 (ветка `claude/youthful-noether-s4q0b3`):** собран интерактивный прототип главной в `site/src/` (Hero, FlightStory + 3D CloudFlight, Formats со SplitFlap, TurkishTiles с переворотом 9 изразцов, Natalia, Reviews, Process, Lead-талон, Marquee, Stamp, StickyCta).

## Принятые решения и жёсткие запреты
- Не выдумывать отзывы, кейсы, цифры, рейтинги, награды, состав команды.
- Запрещены формулировки: «24/7», «ответим за час», «все отели проверены лично», «лучшая цена», «апгрейд каждому», «гарантируем», «работаем только от N ₽», связь с отелем Fashion TV.
- Без скролл-джекинга; `prefers-reduced-motion` обязателен; кнопка заявки доступна на всём пути; LCP < 2.5 s, CLS ≈ 0, 60 fps.

## Следующие шаги
1. Получить и разобрать запись диалога с клиентом (Натальей) — сохранить выводы без ПДн, уточнить фактуру, акценты, тексты и требования к дизайну/анимациям.
2. Заменить плейсхолдеры реальными материалами и доработать сайт по итогам диалога.
