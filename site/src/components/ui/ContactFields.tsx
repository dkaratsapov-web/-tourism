"use client";

import { useId, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { CONTACT_LABELS, maskPhone, phoneDigits, telegramUsername, type ContactMethod } from "@/lib/contact";
import { useReducedMotion } from "@/lib/useReducedMotion";

const METHODS = ["telegram", "max", "phone"] as const;
const INPUTS = {
  telegram: { label: "Telegram (@username или телефон)", type: "text", inputMode: "text", autoComplete: "off", placeholder: "@username или +7..." },
  max: { label: "Номер в MAX", type: "tel", inputMode: "numeric", autoComplete: "tel", placeholder: "+7 (___) ___-__-__" },
  phone: { label: "Номер телефона", type: "tel", inputMode: "numeric", autoComplete: "tel", placeholder: "+7 (___) ___-__-__" },
} as const;

export function ContactFields({
  id,
  inputClass,
  labelClass,
  error,
  onEdit,
  onValueChange,
  leadingField,
  dark = false,
  compact = false,
}: {
  id?: string;
  inputClass: string;
  labelClass: string;
  error?: string;
  onEdit?: () => void;
  onValueChange?: (state: { method: ContactMethod; value: string }) => void;
  leadingField?: ReactNode;
  dark?: boolean;
  compact?: boolean;
}) {
  const uid = useId();
  const reduced = useReducedMotion();
  const inputId = id ?? uid;
  const [method, setMethod] = useState<ContactMethod>("telegram");
  const [drafts, setDrafts] = useState({ telegram: "", max: "", phone: "" });
  const { label, ...inputProps } = INPUTS[method];

  return (
    <fieldset className="min-w-0">
      <legend className={labelClass}>Удобный способ связи</legend>
      <div
        className={`mt-1.5 inline-flex max-w-full flex-wrap gap-1 rounded-full p-1 ${
          dark ? "border border-white/20 bg-white/10" : "bg-[var(--surface)]"
        }`}
      >
        {METHODS.map((option) => {
          const isSelected = method === option;
          return (
            <label key={option} className="relative cursor-pointer select-none">
              <input
                type="radio"
                name="contactMethod"
                value={option}
                checked={isSelected}
                onChange={() => {
                  setMethod(option);
                  onEdit?.();
                  onValueChange?.({ method: option, value: drafts[option] });
                }}
                className="peer sr-only"
              />
              {isSelected && (
                <motion.span
                  layoutId={`contact-pill-${uid}`}
                  aria-hidden
                  transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 32 }}
                  className={`absolute inset-0 rounded-full ${
                    dark ? "bg-white shadow-sm" : "bg-[var(--ink)] shadow-[0_6px_16px_-6px_rgba(15,30,54,0.45)]"
                  }`}
                />
              )}
              <span
                className={`relative z-10 inline-flex ${compact ? "min-h-7 px-3 text-[12px]" : "min-h-9 px-3.5 text-[13px]"} items-center rounded-full font-medium transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${
                  dark
                    ? `${isSelected ? "text-[var(--ink)]" : "text-white/90 hover:text-white"} peer-focus-visible:outline-[var(--sky)]`
                    : `${isSelected ? "text-white" : "text-[var(--ink-soft)] hover:text-[var(--ink)]"} peer-focus-visible:outline-[var(--aegean)]`
                }`}
              >
                {CONTACT_LABELS[option]}
              </span>
            </label>
          );
        })}
      </div>
      <div className={leadingField ? "mt-3 grid gap-3 sm:grid-cols-2" : "mt-2.5"}>
        {leadingField}
        <div className="min-w-0">
          <label htmlFor={inputId} className={leadingField ? labelClass : "sr-only"}>
            {label}
          </label>
          <input
            key={method}
            id={inputId}
            name="contact"
            {...inputProps}
            autoCapitalize="none"
            spellCheck={false}
            required
            value={drafts[method]}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${inputId}-err` : undefined}
            onChange={(event) => {
              const value = event.target.value;
              let formatted = value;
              if (method === "phone" || method === "max") {
                formatted = maskPhone(phoneDigits(value));
              } else if (method === "telegram") {
                if (/^[+\d\s()-]+$/.test(value.trim()) && value.replace(/\D/g, "").length > 0) {
                  formatted = maskPhone(phoneDigits(value));
                } else {
                  const username = telegramUsername(value);
                  formatted = username ? `@${username}` : "";
                }
              }
              setDrafts((previous) => ({ ...previous, [method]: formatted }));
              onEdit?.();
              onValueChange?.({ method, value: formatted });
            }}
            className={inputClass}
          />
          {error && (
            <p id={`${inputId}-err`} className={`mt-1.5 text-[14px] ${dark ? "text-[#fecaca]" : "text-[var(--brick)]"}`}>
              {error}
            </p>
          )}
        </div>
      </div>
    </fieldset>
  );
}
