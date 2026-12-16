"use client";

/**
 * 全站语言转换器（2026-12-16）。
 * 渲染 null，副作用：
 *  1. 首屏按 cookie 恢复语言（繁体需等 OpenCC 加载完）
 *  2. 监听 <html data-locale-change> 自定义事件（切换器触发）→ 还原 / 转换
 *  3. MutationObserver 处理 React 后续渲染（路由跳转、Tab 切换、搜索结果）
 *
 * 为什么要还原再转换：DOM 文本被就地改写，若直接从繁体再换英文会在繁体基础上替换，
 * 词典匹配不到。先 restoreOriginals() 回到 SSR 简体原文，再按目标语言转换。
 */
import { useEffect, useRef } from "react";
import {
  applyLocale,
  ensureOpenCC,
  isLocale,
  observeDom,
  readLocale,
  restoreOriginals,
  writeLocale,
  type Locale
} from "@/lib/i18n-client";

declare global {
  interface Window {
    __toollyLocale?: Locale;
  }
}

export function requestLocaleChange(locale: Locale) {
  writeLocale(locale);
  window.__toollyLocale = locale;
  window.dispatchEvent(new CustomEvent<Locale>("toolly:locale-change", { detail: locale }));
}

export default function LocaleConverter() {
  const lock = useRef(false);

  useEffect(() => {
    let disposed = false;
    let observer: MutationObserver | null = null;

    const run = async (locale: Locale) => {
      if (lock.current) return;
      lock.current = true;
      try {
        if (locale === "zh-Hant") await ensureOpenCC();
        if (disposed) return;
        restoreOriginals(document.body);
        applyLocale(document.body, locale);
        window.__toollyLocale = locale;
        document.documentElement.lang = locale === "zh-CN" ? "zh-CN" : locale === "zh-Hant" ? "zh-Hant" : "en";
      } finally {
        lock.current = false;
      }
    };

    const onLocaleChange = (e: Event) => {
      const detail = (e as CustomEvent<Locale>).detail;
      if (isLocale(detail)) void run(detail);
    };
    window.addEventListener("toolly:locale-change", onLocaleChange);

    // 首屏恢复：等 DOM 稳定后再转换，避免与 React hydration 抢节点
    const initial = readLocale();
    const kickoff = window.setTimeout(() => void run(initial), 120);

    // React 后续渲染：新节点需按当前语言再转换（原文已在 WeakMap 中的节点会被跳过重复替换）
    observer = observeDom(() => {
      const locale = window.__toollyLocale || "zh-CN";
      if (locale === "zh-CN" || lock.current) return;
      applyLocale(document.body, locale);
    });

    return () => {
      disposed = true;
      window.clearTimeout(kickoff);
      window.removeEventListener("toolly:locale-change", onLocaleChange);
      observer?.disconnect();
    };
  }, []);

  return null;
}
