"use client";

/**
 * 全站语言转换器（2026-12-16）。
 * 渲染 null，副作用：
 *  1. 首屏按 URL ?lang= / cookie 恢复语言（繁体需等 OpenCC 加载完）
 *  2. 监听 toolly:locale-change 自定义事件（切换器触发）→ 还原 / 转换 + 同步 URL + 翻译标题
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
  localizeText,
  observeDom,
  readLocale,
  restoreOriginals,
  writeLocale,
  writeLocaleUrl,
  type Locale
} from "@/lib/i18n-client";

declare global {
  interface Window {
    __toollyLocale?: Locale;
  }
}

/** 供切换器调用：写 cookie + URL，然后发包触发 DOM/标题转换 */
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
    // 首屏 SSR 的原始简体标题（只记一次），切换语言时从原文翻译，避免累积漂移
    const ssrTitle = document.title;
    let originalTitle = document.title;
    let originalDescription = document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content || "";

    const applyHead = (locale: Locale) => {
      // 原文若被上一次译文污染（不含中文且非简体态），退回首屏 SSR 标题缓存
      if (locale !== "zh-CN" && !/[\u4e00-\u9fff]/.test(originalTitle) && ssrTitle) {
        originalTitle = ssrTitle;
      }
      document.title = localizeText(originalTitle, locale);
      if (originalDescription) {
        const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
        if (meta) meta.content = localizeText(originalDescription, locale);
      }
      // Open Graph / Twitter 标题同步（若存在）
      document.querySelectorAll<HTMLMetaElement>('meta[property="og:title"], meta[name="twitter:title"]').forEach((m) => {
        if (m.content === originalTitle) m.content = localizeText(originalTitle, locale);
      });
    };

    const generation = { current: 0 };
    const run = async (locale: Locale) => {
      const gen = ++generation.current;
      // OpenCC 加载放在锁外：1.1MB 字典跨境加载可能要数秒，不能占着锁挡住后续切换
      if (locale === "zh-Hant") await ensureOpenCC();
      if (disposed || gen !== generation.current) return;
      if (lock.current) return;
      lock.current = true;
      try {
        restoreOriginals(document.body);
        applyLocale(document.body, locale);
        applyHead(locale);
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

    // 首屏恢复：URL ?lang= 优先于 cookie，让分享链接直接打开对应语言
    const initial = readLocale();
    const kickoff = window.setTimeout(() => void run(initial), 120);

    // React 后续渲染：新节点需按当前语言再转换（原文已在 WeakMap 中的节点会被跳过重复替换）
    let retryTimer = 0;
    observer = observeDom(() => {
      const locale = window.__toollyLocale || "zh-CN";
      if (locale === "zh-CN") return;
      // 首屏 run() 仍在执行（lock 忙）时，本次 DOM 变化直接丢弃会漏掉新节点
      // （tool 页 650 卡渐进渲染时实测漏 8 处 UI 词）。延迟重试一次，不丢失变更。
      if (lock.current) {
        window.clearTimeout(retryTimer);
        retryTimer = window.setTimeout(() => {
          if (!lock.current && !disposed) applyLocale(document.body, locale);
        }, 200);
        return;
      }
      // Next <Link> 跳转会丢掉 ?lang=（href 不含查询串），按当前语言补回，保证分享链接持续有效
      writeLocaleUrl(locale);
      applyLocale(document.body, locale);
      // 路由跳转后 Next 会把 <title> 重设为新页面的 SSR 简体标题：识别并更新原文后重翻
      const currentTitle = document.title;
      const expectedTranslated = localizeText(originalTitle, locale);
      // 仅当标题含中文（Next 重设的简体 SSR 标题）时才认作新页面原文；
      // 已是英文译文时不动，否则切换语言会把上一语种的译文误存为原文。
      if (currentTitle !== expectedTranslated && /[\u4e00-\u9fff]/.test(currentTitle)) {
        originalTitle = currentTitle;
        document.title = localizeText(currentTitle, locale);
      } else if (currentTitle !== expectedTranslated) {
        document.title = expectedTranslated;
      }
    });

    return () => {
      disposed = true;
      window.clearTimeout(kickoff);
      window.clearTimeout(retryTimer);
      window.removeEventListener("toolly:locale-change", onLocaleChange);
      observer?.disconnect();
    };
  }, []);

  return null;
}
