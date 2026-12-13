# AI_CONTEXT.md — Fashion Tours (`dkaratsapov-web/-tourism`)

- **Обновлено:** 2026-12-14
- **Кем:** Antigravity (v2.5 — устранение мигания GPU-тайлов и векторный вертикальный иллюминатор в `HeroFlight`)
- **Активная ветка:** `claude/youthful-noether-s4q0b3` (превью `gh-pages`: `https://dkaratsapov-web.github.io/-tourism/`)
- **Публичный репозиторий:** `https://github.com/dkaratsapov-web/-tourism` (локально `/home/agywork/projects/-tourism`, симлинк `/home/agywork/.gemini/antigravity/scratch/-tourism`)

> ⚠️ **Репозиторий ПУБЛИЧНЫЙ.** Никогда не коммитить записи диалогов с клиентом, расшифровки интервью, личные данные туристов, контакты без согласия и секреты (`materials/` и `.env*` в `.gitignore`).

## О проекте (концепция v2 — `docs/concept/decision-v2.md`)
- **Суть:** Премиальный брендовый сайт онлайн-турагентства **Fashion Tours** (основатель — Наталья, ~15 лет опыта, команда). Работают **по всему миру** (Турция, ОАЭ/Дубай, Египет, Мальдивы, Таиланд, Вьетнам, Тунис, Китай и индивидуальные маршруты); **Турция** подсвечивается как особая флагманская экспертиза (4 года жизни, ~120 дней в году в стране).
- **Дизайн v2:** чистый светлый минимализм (`#FFFFFF` + `#F5F7FA`), единый гротеск без засечек **`Onest`**, яркие полноэкранные фотографии, без тяжёлых текстур и журнального декора.
- **Анимация и ритм:** 1-й экран `HeroFlight` (крыло самолёта → облака → яркий берег моря → переход «шторкой» вверх), затем компактная бегущая строка, 3 чистых спокойных экрана (`Destinations`, `AboutNatalia`, `Formats`), полноэкранный эмоциональный акцент (`VisualBreak`), реальный сторителлинг-кейс (`Cases`), видеообзоры (`HotelReviews`), слайдер отзывов (`Letters`), 4 шага (`Process`), чистая форма (`Lead` — только **Telegram, MAX и телефон**, без email).
- **Стек (`site/`):** Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS 4, GSAP 3.15 + ScrollTrigger, Lenis, Motion, Three.js / React Three Fiber, Zod.

## Команды сборки, проверок и инструментов
- **Разработка / сборка:**
  - `cd site && npm run dev`
  - `cd site && npm run lint && npm run build && npm run build:pages`
- **Браузерный аудит (Playwright + Chromium):**
  - `node tools/web/audit.cjs http://localhost:3000 --out .out/audit/local --frames 12`
- **Контакт-листы кадров (ПК и телефон):**
  - `.venv/bin/python tools/web/contact_sheet.py .out/audit/local --device desktop`
  - `.venv/bin/python tools/web/contact_sheet.py .out/audit/local --device mobile`
- **Оптимизация медиа Higgsfield + манифест размеров:** `.venv/bin/python tools/web/media_variants.py`

## Развёрнутый плагин Antigravity (`fashion-tours`)
- Расположение: `~/.gemini/config/plugins/fashion-tours/`
- **6 агентов:** `ft-creative-director`, `ft-web-designer`, `ft-copywriter-cro`, `ft-backend-dev`, `ft-qa-tester`, `ft-media-producer`.
- **18 скиллов:** `ft-visual-qa`, `ft-deploy-guard` + 16 скиллов моушна и веб-дизайна (`lume`, `kinetic-typography`, `motion-art-direction`, `animation-principles`, `transitions`, `motion-design`, `motion-background`, `creative-direction`, `shot-composition`, `color-motion`, `logo-animation`, `cinematic-video`, `remotion-video`, `remotion-motion`, `beat-sync`, `beat-sync-editing`).

## Последние изменения
- **2026-12-14 (v2.5 — фикс GPU-мигания в `HeroFlight`):** устранено прямоугольное мигание тайлов Chrome (GPU Tile Eviction) и белые полосы по краям при зуме иллюминатора (`c8ef231`, `gh-pages` `415bff2`): гигантский `box-shadow: 240vmax` с `scale(12)` заменён на 1×-экранную векторную SVG-стену `fillRule="evenodd"` с вертикальным иллюминатором `268×392 px` (`~1:1.46`) и непрозрачной белой вуалью логотипа на старте (`scroll = 0`), а слои с тяжёлым CSS `mask-image` заменены на предзапечённые полупрозрачные WebP-спрайты `site/public/media/w/cloud-sprite-0..3.webp` (`512×512`, ~28 КБ).
- **2026-12-14 (v2.4 — чистый старт и портал-переход Hero):** со стартового белого экрана убраны шапка (теперь плавно выезжает сверху после раскрытия неба), кнопка под лого и нижняя пилюля «К направлениям»; логотип увеличен (`min(46vw, 560px)`), добавлена тонкая анимированная линия скролла и кинематографичный переход-портал (`scale + blur` логотипа + раскрытие овальной маски иллюминатора с облачными шлейфами и проявлением оцентрованного оффера).
- **2026-12-14 (v2.3 — анти-слоп редактура текстов):** силами `ft-copywriter-cro` (Carbon + `stop-slop`) полностью переписаны тексты всех 9 секций и `site.ts` через реальные боли ЦА (риск дорогой ошибки за 180–500+ тыс. ₽, одинаковые 5* на фото, скрытые доплаты, форс-мажоры вместо чат-бота агрегатора), конкретные критерии по всем 8 странам, усиленный реальный кейс в Дубае и живые формулировки без ИИ-штампов.
- **2026-12-14 (v2.2):** Обновлён первый экран (`HeroFlight.tsx`) — белый старт с крупным логотипом Fashion Tours, который при скролле расплывается (`scale + blur + fade`) в экран с крылом и облаками; все заголовки и CTA в Hero оцентрованы; `Marquee.tsx` переведена на равномерный ход, независимый от скролла; `Header.tsx` адаптирует Liquid Glass под белый старт и синее небо.
- **2026-12-13 (v2.1 — дизайнерский редизайн секций ниже Hero):** силами `ft-creative-director` + `ft-web-designer` (Pro) полностью переработаны все 8 секций ниже `HeroFlight` с уникальной композицией в каждом блоке: асимметричная витрина Турции + интерактивный индекс 7 направлений со sticky-превью (`Destinations`), журнальная асимметрия со стеклянной плашкой и крупными цифрами `Onest 300` (`AboutNatalia`), горизонтальный фото-аккордеон (`Formats`), кадр с видоискателем и Liquid Glass (`VisualBreak`), split-хроника дубайского кейса (`Cases`), ступенчатые видеообзоры 9:16 и iOS-переписки Double-Bezel (`Reviews`), архитектурный таймлайн без карточек (`Process`), белый лист анкеты со скользящим переключателем `Telegram / MAX / Телефон` (`Lead` + `ContactFields`).
- **2026-12-13 (v2):** Разобраны записи встречи 08.12.2026 (локально в `materials/`). Создан `docs/concept/decision-v2.md`. Пересобрана главная страница под v2:
  - новый 1-й экран `HeroFlight.tsx` (самолёт → облака → яркий берег моря → «шторка»);
  - единый гротеск `Onest` (`layout.tsx`, `globals.css`), чистый белый/светлый минимализм без текстур и засечек;
  - новые секции `Destinations.tsx` (8 направлений мира с ориентирами цен), `AboutNatalia.tsx` (бренд + Наталья + экспертиза по Турции), `VisualBreak.tsx`, `Cases.tsx` (реальный антикризисный кейс круиза в Дубае + 2 слота);
  - обновлены `Formats.tsx`, `Reviews.tsx` (слайдер отзывов), `Process.tsx`, `Lead.tsx`, `ContactFields.tsx`, `Header.tsx` (эффект Apple iOS Liquid Glass с адаптацией при скролле), `Footer.tsx`; убран Email (оставлены Telegram, MAX и телефон); убраны `TurkishTiles` (Изник) и сцена «Сборы».

## Незавершённые задачи и ожидания от клиента
1. Получить от Натальи: реальные портреты, ~10 скриншотов переписок-отзывов, 2–3 дополнительных кейса, короткие видеообзоры/Reels отелей, актуальные ссылки на Telegram и MAX, реквизиты и политику 152-ФЗ.
2. По желанию — сгенерировать в Higgsfield индивидуальные атмосферные фото для ОАЭ, Мальдив, Азии и Египта в карточках `Destinations`.
3. На 2-ю итерацию — вынести виджет поиска туров (типа Слетать.ру) на отдельную страницу и настроить серверный приём заявок при переезде на VPS.
