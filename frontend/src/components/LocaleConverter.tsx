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
import { usePathname } from "next/navigation";
import {
  applyAttributes,
  applyLocale,
  ensureOpenCC,
  isLocale,
  localizeText,
  observeDom,
  readLocale,
  restoreAttributes,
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

/**
 * 三语 hreflang（2026-12-16）：本站语言由客户端 ?lang= 切换，SSR 恒为简体，
 * 无法在 layout 静态 metadata 里写死路径（会让所有子页 hreflang 指向首页）。
 * 故按当前 pathname 动态注入 <link rel=alternate hreflang>，让 Google 把同一页的
 * 三语变体关联起来，避免判重复内容；x-default 指向无参数简体。
 */
function applyHreflangForPath() {
  if (typeof window === "undefined") return;
  const path = window.location.pathname;
  const origin = window.location.origin;
  const variants: Array<[string, string]> = [
    ["zh-CN", `${origin}${path}`],
    ["zh-Hant", `${origin}${path}?lang=zh-Hant`],
    ["en", `${origin}${path}?lang=en`],
    ["x-default", `${origin}${path}`]
  ];
  document.querySelectorAll<HTMLLinkElement>('link[data-toolly-hreflang]').forEach((el) => el.remove());
  const frag = document.createDocumentFragment();
  for (const [lang, href] of variants) {
    const link = document.createElement("link");
    link.rel = "alternate";
    link.hreflang = lang;
    link.href = href;
    link.setAttribute("data-toolly-hreflang", "1");
    frag.appendChild(link);
  }
  document.head.appendChild(frag);
}

export default function LocaleConverter() {
  const lock = useRef(false);
  const pathname = usePathname();

  // 路由变化后 pathname 更新：重新注入 hreflang（三语 URL 指向新页面）
  useEffect(() => {
    applyHreflangForPath();
  }, [pathname]);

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
      applyHreflangForPath();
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
        restoreAttributes(document.body);
        applyLocale(document.body, locale);
        applyAttributes(document.body, locale);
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

    // hreflang 与语言切换解耦：即使 hydration 慢/失败，也要尽早注入三语声明
    applyHreflangForPath();

    // 首屏恢复：URL ?lang= 优先于 cookie，让分享链接直接打开对应语言
    const initial = readLocale();
    const kickoff = window.setTimeout(() => void run(initial), 120);

    // React 后续渲染：新节点需按当前语言再转换（原文已在 WeakMap 中的节点会被跳过重复替换）
    observer = observeDom(() => {
      const locale = window.__toollyLocale || "zh-CN";
      if (locale === "zh-CN" || lock.current) return;
      // Next <Link> 跳转会丢掉 ?lang=（href 不含查询串），按当前语言补回，保证分享链接持续有效
      writeLocaleUrl(locale);
      applyLocale(document.body, locale);
      applyAttributes(document.body, locale);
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
      window.removeEventListener("toolly:locale-change", onLocaleChange);
      observer?.disconnect();
    };
  }, []);

  return null;
}
