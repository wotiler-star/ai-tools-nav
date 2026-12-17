"use client";

/** 三语切换器：简体 / 繁體 / English。点击发包到 LocaleConverter；自身文案不参与 DOM 转换。 */
import { useEffect, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { LOCALES, isLocale, readLocale, type Locale } from "@/lib/i18n-client";
import { requestLocaleChange } from "./LocaleConverter";

export default function LocaleSwitcher({ compact = false }: { compact?: boolean }) {
  const [locale, setLocale] = useState<Locale>("zh-CN");
  const pathname = usePathname() || "/";

  useEffect(() => {
    setLocale(readLocale());
    const onLocaleChange = (e: Event) => {
      const detail = (e as CustomEvent<Locale>).detail;
      if (isLocale(detail)) setLocale(detail);
    };
    window.addEventListener("toolly:locale-change", onLocaleChange);
    return () => window.removeEventListener("toolly:locale-change", onLocaleChange);
  }, []);

  const change = (e: MouseEvent<HTMLAnchorElement>, next: Locale) => {
    // 允许中键 / Ctrl / Meta / Shift 新标签打开（此时走真实 href 导航，爬虫也能发现语言变体）
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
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
        // 简体为规范 URL（无 ?lang=）；繁/英用相对查询串，自动保留当前 pathname
        const href = l.value === "zh-CN" ? pathname : `${pathname}?lang=${l.value}`;
        return (
          <a
            key={l.value}
            href={href}
            onClick={(e) => change(e, l.value)}
            aria-current={active ? "true" : undefined}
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
              whiteSpace: "nowrap",
              textDecoration: "none"
            }}
          >
            {compact ? l.short : l.label}
          </a>
        );
      })}
    </div>
  );
}
