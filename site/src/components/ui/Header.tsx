"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import { NAV, LEAD_ID, asset, openLeadDialog } from "@/lib/site";
import { scroller, scrollToId } from "@/lib/scroll";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { CtaButton } from "./CtaButton";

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
            src={asset("/media/fashion-tours-logo.webp")}
            alt="Fashion Tours"
            width={420}
            height={286}
            unoptimized
            loading="eager"
            className="h-8 w-auto mix-blend-multiply md:h-9"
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

        <div className="relative z-10 hidden justify-self-end md:block">
          <CtaButton size="sm" magnetic={false} onOpenDialog={() => openLeadDialog()} />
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
        <div className="mt-5">
          <CtaButton
            className="w-full"
            magnetic={false}
            onOpenDialog={() => {
              setOpen(false);
              requestAnimationFrame(() => openLeadDialog());
            }}
          />
        </div>
      </div>
    </header>
  );
}
