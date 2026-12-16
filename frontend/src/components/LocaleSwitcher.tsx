"use client";

/** 三语切换器：简体 / 繁體 / English。点击发包到 LocaleConverter；自身文案不参与 DOM 转换。 */
import { useEffect, useState } from "react";
import { LOCALES, isLocale, readLocale, type Locale } from "@/lib/i18n-client";
import { requestLocaleChange } from "./LocaleConverter";

export default function LocaleSwitcher({ compact = false }: { compact?: boolean }) {
  const [locale, setLocale] = useState<Locale>("zh-CN");

  useEffect(() => {
    setLocale(readLocale());
    const onLocaleChange = (e: Event) => {
      const detail = (e as CustomEvent<Locale>).detail;
      if (isLocale(detail)) setLocale(detail);
    };
    window.addEventListener("toolly:locale-change", onLocaleChange);
    return () => window.removeEventListener("toolly:locale-change", onLocaleChange);
  }, []);

  const change = (next: Locale) => {
    setLocale(next);
    requestLocaleChange(next);
  };

  return (
    <div
      data-no-i18n
      role="group"
      aria-label="Language / 语言"
      title="Language / 语言"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 2,
        padding: 2,
        borderRadius: 8,
        background: "var(--surface-2, #f3f4f6)",
        flexShrink: 0
      }}
    >
      {LOCALES.map((l) => {
        const active = l.value === locale;
        return (
          <button
            key={l.value}
            type="button"
            onClick={() => change(l.value)}
            aria-pressed={active}
            title={l.label}
            style={{
              cursor: "pointer",
              border: "none",
              background: active ? "#fff" : "transparent",
              color: active ? "#1777ff" : "#6b7280",
              fontWeight: active ? 700 : 500,
              fontSize: compact ? 11 : 12,
              lineHeight: 1,
              padding: compact ? "5px 6px" : "6px 8px",
              borderRadius: 6,
              boxShadow: active ? "0 1px 3px rgba(0,0,0,.12)" : "none",
              whiteSpace: "nowrap"
            }}
          >
            {compact ? l.short : l.label}
          </button>
        );
      })}
    </div>
  );
}
