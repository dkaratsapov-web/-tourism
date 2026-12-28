"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import { MAX_URL, NAV, LEAD_ID, TELEGRAM_URL, asset, openLeadDialog } from "@/lib/site";
import { scroller, scrollToId } from "@/lib/scroll";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { CtaButton } from "./CtaButton";

/** Официальный знак Telegram (бумажный самолётик) в монохромном стиле сайта. */
function TelegramLogo({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M21.44 4.21a1.1 1.1 0 0 0-1.15-.16L2.77 11.15a.92.92 0 0 0 .06 1.72l4.41 1.41 1.71 5.27a.9.9 0 0 0 1.49.36l2.49-2.46 4.53 3.34a1.1 1.1 0 0 0 1.72-.66l2.63-14.79a1.1 1.1 0 0 0-.37-1.13ZM9.46 14.37l8.21-6.51a.2.2 0 0 1 .26.3l-6.77 7.4-.37 2.86-1.33-4.05Z" />
    </svg>
  );
}

/** Официальный знак мессенджера MAX (речевое кольцо с хвостиком слева-снизу) в монохромном стиле сайта. */
function MaxLogo({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.2 2.5C6.84 2.5 2.5 6.72 2.5 11.95c0 2.02.64 3.89 1.74 5.43-.3 1.44-.97 2.74-1.56 3.58-.23.33.04.78.44.71 1.84-.3 3.67-.92 5.02-1.56 1.25.49 2.62.76 4.06.76 5.36 0 9.7-4.22 9.7-9.45S17.56 2.5 12.2 2.5Zm0 4.35a4.95 4.95 0 1 0 0 9.9 4.95 4.95 0 0 0 0-9.9Z"
      />
    </svg>
  );
}

/**
 * Чистая светлая шапка-капсула.
 * Скрыта на стартовом белом экране (scrollY < vh * 0.45) и плавно выезжает сверху,
 * когда портал раскрывается в сцену с крылом и облаками. При reduced-motion видна сразу.
 */
export function Header() {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [pastIntro, setPastIntro] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const nextAnchor = useRef<string | null>(null);

  const visible = reduced || open || pastIntro;

  useEffect(() => {
    const onScroll = () => {
      const vh = window.innerHeight || 800;
      const y = window.scrollY;
      // Шапка выезжает сразу после пролёта камеры сквозь иллюминатор в открытое небо.
      setPastIntro(y >= vh * 0.78);
      // Над синим небом и морем — максимально воздушное прозрачное стекло,
      // ниже Hero — плотное светлое стекло.
      const overSky = y > vh * 0.72 && y < vh * 3.45;
      setScrolled(!overSky);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const els = [...NAV.map((n) => n.id), LEAD_ID].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
          else setActive((cur) => (cur === e.target.id ? null : cur));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const main = document.getElementById("main");
    main?.setAttribute("inert", "");
    scroller.lenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const desktop = window.matchMedia("(min-width: 768px)");
    const onResize = () => {
      if (desktop.matches) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    const button = btn.current;
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
      main?.removeAttribute("inert");
      scroller.lenis?.start();
      document.body.style.overflow = prev;
      if (!desktop.matches) button?.focus({ preventScroll: true });
      const id = nextAnchor.current;
      if (id) {
        nextAnchor.current = null;
        scrollToId(id);
        history.replaceState(null, "", `#${id}`);
      }
    };
  }, [open]);

  const onMenuClick = (event: MouseEvent<HTMLElement>) => {
    const id = (event.target as Element).closest<HTMLAnchorElement>("a[href^='#']")?.hash.slice(1);
    if (!id) return;
    event.preventDefault();
    event.stopPropagation();
    nextAnchor.current = id;
    setOpen(false);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-[var(--header-inset)] z-50 px-3 md:px-6">
      <svg aria-hidden="true" className="absolute size-0 overflow-hidden">
        <defs>
          <filter id="fashion-tours-paper-cutout" colorInterpolationFilters="sRGB">
            <feColorMatrix result="inkOnly" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -0.638 -2.146 -0.216 0 2.82" />
            <feComposite in="inkOnly" in2="SourceAlpha" operator="in" />
          </filter>
        </defs>
      </svg>
      {open && <div aria-hidden className="pointer-events-auto fixed inset-0 bg-[var(--ink)]/20 md:hidden" onClick={() => setOpen(false)} />}
      <div
        data-scrolled={scrolled ? "true" : "false"}
        aria-hidden={!visible || undefined}
        inert={!visible || undefined}
        className={`liquid-glass relative mx-auto flex h-[calc(var(--header-h)-var(--header-inset))] max-w-[1520px] items-center justify-between gap-3 rounded-full pr-1.5 pl-1.5 transition-all duration-500 ease-[var(--ease-expo)] md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4 md:pr-2.5 md:pl-2.5 ${
          visible ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-[120%] opacity-0"
        }`}
      >
        <a
          href="#main"
          onClick={open ? onMenuClick : undefined}
          className="relative z-10 flex h-10 w-fit shrink-0 items-center rounded-full bg-white/92 px-3.5 shadow-[0_4px_14px_-6px_rgba(15,30,54,0.22),inset_0_1px_0_rgba(255,255,255,0.95)] ring-1 ring-white/85 transition-colors hover:bg-white md:h-11 md:px-4"
          aria-label="Fashion Tours — в начало"
        >
          <Image
            src={asset("/media/fashion-tours-logo-alpha.webp")}
            alt="Fashion Tours"
            width={420}
            height={286}
            unoptimized
            loading="eager"
            className="h-8 w-auto md:h-9"
          />
        </a>

        <nav aria-label="Основное меню" className="relative z-10 hidden items-center gap-1 md:flex lg:gap-1.5">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              aria-current={active === n.id ? "location" : undefined}
              className={`relative flex h-10 items-center rounded-full px-3.5 text-[14px] font-medium whitespace-nowrap transition-all lg:px-4 ${
                active === n.id
                  ? "bg-white/60 text-[var(--ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_-4px_rgba(15,30,54,0.2)]"
                  : "text-[var(--ink)]/80 hover:bg-white/40 hover:text-[var(--ink)]"
              }`}
            >
              <span
                aria-hidden
                className={`absolute bottom-1.5 left-1/2 size-[4px] -translate-x-1/2 rounded-full bg-[var(--aegean)] transition-transform duration-200 ${active === n.id ? "scale-100" : "scale-0"}`}
              />
              {n.label}
            </a>
          ))}
        </nav>

        <div className="relative z-10 hidden justify-self-end md:flex md:items-center md:gap-2">
          <div className="flex items-center gap-1.5">
            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener"
              aria-label="Написать в Telegram"
              title="Написать в Telegram"
              className="group inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--ink)]/12 bg-white/75 px-3 text-[13px] font-medium text-[var(--ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_12px_-6px_rgba(15,30,54,0.22)] backdrop-blur-md transition-all duration-300 ease-[var(--ease-expo)] hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white xl:px-3.5"
            >
              <TelegramLogo className="size-[15px] shrink-0 text-[var(--aegean)] transition-colors group-hover:text-white" />
              <span className="hidden xl:inline">Telegram</span>
            </a>
            <a
              href={MAX_URL}
              target="_blank"
              rel="noopener"
              aria-label="Написать в MAX"
              title="Написать в MAX"
              className="group inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--ink)]/12 bg-white/75 px-3 text-[13px] font-medium text-[var(--ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_12px_-6px_rgba(15,30,54,0.22)] backdrop-blur-md transition-all duration-300 ease-[var(--ease-expo)] hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white xl:px-3.5"
            >
              <MaxLogo className="size-[15px] shrink-0 text-[var(--ink)] transition-colors group-hover:text-white" />
              <span className="hidden xl:inline">MAX</span>
            </a>
          </div>
          <CtaButton
            size="sm"
            magnetic={false}
            onOpenDialog={() =>
              openLeadDialog({
                sourceBlock: "Шапка",
                sourceButton: "Обсудить поездку",
              })
            }
          />
        </div>

        <button
          ref={btn}
          type="button"
          className="relative z-10 flex h-11 min-w-11 items-center gap-2.5 rounded-full bg-[var(--ink)] px-3.5 text-[14px] font-medium text-white md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Закрыть" : "Меню"}
          <span aria-hidden className="relative h-3 w-5">
            <span className={`absolute left-0 h-[1.5px] w-5 bg-current transition-transform duration-200 ${open ? "top-1.5 rotate-45" : "top-0.5"}`} />
            <span className={`absolute left-0 h-[1.5px] w-5 bg-current transition-transform duration-200 ${open ? "top-1.5 -rotate-45" : "top-2"}`} />
          </span>
        </button>
      </div>

      <div
        ref={panel}
        id="mobile-menu"
        hidden={!open}
        data-lenis-prevent
        data-scrolled="true"
        onClick={onMenuClick}
        className="liquid-glass pointer-events-auto fixed inset-x-3 top-[calc(var(--header-h)+8px)] max-h-[calc(100dvh-var(--header-h)-20px-env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain rounded-[26px] px-5 pt-4 pb-5 md:hidden"
      >
        <ul>
          {NAV.map((n) => (
            <li key={n.id} className="border-b border-[var(--ink)]/10">
              <a href={`#${n.id}`} aria-current={active === n.id ? "location" : undefined} className="flex min-h-14 items-center rounded-md py-3 text-[22px] font-medium text-[var(--ink)]">
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[var(--ink)]/14 bg-white/85 px-4 text-[14px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white"
          >
            <TelegramLogo className="size-4 text-[var(--aegean)]" />
            <span>Telegram</span>
          </a>
          <a
            href={MAX_URL}
            target="_blank"
            rel="noopener"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[var(--ink)]/14 bg-white/85 px-4 text-[14px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white"
          >
            <MaxLogo className="size-4 text-[var(--ink)]" />
            <span>MAX</span>
          </a>
        </div>
        <div className="mt-3">
          <CtaButton
            className="w-full"
            magnetic={false}
            onOpenDialog={() => {
              setOpen(false);
              requestAnimationFrame(() =>
                openLeadDialog({
                  sourceBlock: "Мобильное меню",
                  sourceButton: "Обсудить поездку",
                }),
              );
            }}
          />
        </div>
      </div>
    </header>
  );
}
