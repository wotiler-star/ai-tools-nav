/**
 * 客户端语言引擎（2026-12-16）。
 *
 * 本站 400+ 页面文案硬编码简体中文，逐页做 i18n 字典不现实。
 * 方案：SSR 仍输出简体（SEO / 1:1 复刻不受影响），客户端按用户选择转换 DOM 文本：
 *   - zh-Hant：OpenCC cn→tw（精准简繁 + 词汇转换，如「软件」→「軟體」）
 *   - en：UI 词典替换（导航 / 按钮 / 板块标题 / 分类），动态正文保留中文
 *
 * 无损切换：每个处理过的 Text 节点用 Map 保存原文，切回简体直接还原，避免漂移。
 */

export type Locale = "zh-CN" | "zh-Hant" | "en";

export const LOCALES: { value: Locale; label: string; short: string }[] = [
  { value: "zh-CN", label: "简体中文", short: "简" },
  { value: "zh-Hant", label: "繁體中文", short: "繁" },
  { value: "en", label: "English", short: "EN" }
];

export const LOCALE_COOKIE = "toolly_locale";

export function isLocale(v: string | undefined | null): v is Locale {
  return v === "zh-CN" || v === "zh-Hant" || v === "en";
}

export function readLocale(): Locale {
  if (typeof document === "undefined") return "zh-CN";
  const m = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`));
  if (m) {
    try {
      const v = decodeURIComponent(m[1]);
      if (isLocale(v)) return v;
    } catch {}
  }
  try {
    const v = localStorage.getItem(LOCALE_COOKIE);
    if (isLocale(v)) return v as Locale;
  } catch {}
  return "zh-CN";
}

export function writeLocale(locale: Locale) {
  if (typeof document === "undefined") return;
  document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(locale)}; path=/; max-age=31536000; samesite=lax`;
  try {
    localStorage.setItem(LOCALE_COOKIE, locale);
  } catch {}
  document.documentElement.lang = locale === "zh-CN" ? "zh-CN" : locale === "zh-Hant" ? "zh-Hant" : "en";
}

// ===== 英文 UI 词典（长条目在前，避免短词先命中拆坏长词） =====
const EN_DICT: [string, string][] = [
  ["分享最新最有趣的 AI 工具、资源、信息，打造最强 AI 社区", "Discover the latest AI tools, resources and insights. Build the strongest AI community with us."],
  ["AI 大模型应用开发学习路线，零基础到精通一条龙", "AI App Development Learning Path: Zero to Mastery"],
  ["AI 应用开发自学路线：从零基础到独立做出产品", "Self-Taught AI Development: From Zero to Shipping a Product"],
  ["开源 AI 工具全景：主流框架与适用场景速查", "Open-Source AI Tools: Frameworks and Use Cases"],
  ["智能体项目实战：从任务规划到落地交付的完整路径", "AI Agent Projects: From Planning to Delivery"],
  ["提示词库精选：按场景分类的高质量提示词合集", "Curated Prompt Library by Use Case"],
  ["AI 编程入门：用自然语言写出第一个可用应用", "AI Programming 101: Build Your First App with Natural Language"],
  ["AI 绘图风格指南：常见插画风格与提示词写法", "AI Art Style Guide: Illustration Styles and Prompt Tips"],
  ["探索 AI，", "Explore AI, "],
  ["从这里开始", "Start Here"],
  ["全站搜索 AI 相关工具、资源、信息", "Search AI tools, resources and insights"],
  ["热门搜索：", "Trending searches: "],
  ["零基础AI编程课", "AI Coding for Beginners"],
  ["AI学习路线", "AI Learning Path"],
  ["OpencClaw 中文网", "OpenClaw"],
  ["全部绘图提示词", "All Image Prompts"],
  ["扫码添加小助手", "Scan to add our assistant"],
  ["免费领AI大模型应用学习路线，保姆级写简历指南", "Free AI learning path and step-by-step resume guide"],
  ["更多干货和福利，可从以下平台获取！", "More guides and perks on these platforms"],
  ["官方抖音", "Douyin"],
  ["知乎主页", "Zhihu"],
  ["B站主页", "Bilibili"],
  ["AI 大模型", "AI Models"],
  ["AI 学习平台", "AI Learning"],
  ["AI 搜索引擎", "AI Search"],
  ["AI 内容检测", "AI Detection"],
  ["AI 视频创作", "AI Video"],
  ["AI 开发平台", "AI Dev Platforms"],
  ["AI 聊天对话", "AI Chatbots"],
  ["AI 音频音乐", "AI Audio & Music"],
  ["AI 商业设计", "AI Design"],
  ["AI 智能体", "AI Agents"],
  ["AI 交流社区", "AI Community"],
  ["AI 学习教程", "AI Tutorials"],
  ["AI 项目课程", "AI Courses"],
  ["AI 知识百科", "AI Encyclopedia"],
  ["AI 绘图提示词", "AI Image Prompts"],
  ["AI 文字提示词", "AI Text Prompts"],
  ["AI 工具大全", "AI Tool Directory"],
  ["AI 提示词", "AI Prompts"],
  ["AI 学习资源", "AI Learning Resources"],
  ["AI 知识库", "AI Knowledge Base"],
  ["AI 资讯", "AI News"],
  ["热门文章", "Trending Articles"],
  ["精选推荐", "Featured Picks"],
  ["推荐内容", "Recommended For You"],
  ["加载更多", "Load More"],
  ["查看更多工具", "View All Tools"],
  ["查看更多", "View More"],
  ["个人中心", "My Profile"],
  ["后台管理", "Admin"],
  ["退出登录", "Log Out"],
  ["登录/注册", "Log In / Sign Up"],
  ["永久会员", "Lifetime Member"],
  ["年度会员", "Annual Member"],
  ["月度会员", "Monthly Member"],
  ["已退出登录", "Logged out"],
  ["打开导航菜单", "Open navigation menu"],
  ["全站搜索", "Site search"],
  ["搜索", "Search"],
  ["主页", "Home"],
  ["社区", "Community"],
  ["AI工具", "AI Tools"],
  ["AI知识库", "AI Knowledge Base"],
  ["AI学习资源", "AI Learning Resources"],
  ["AI资讯", "AI News"],
  ["AI提示词", "AI Prompts"],
  ["MCP", "MCP"],
  ["Skills", "Skills"],
  ["GitHub开源", "GitHub"],
  ["AI写作", "AI Writing"],
  ["AI图像", "AI Image"],
  ["AI办公", "AI Office"],
  ["AI应用", "AI Apps"],
  ["工具", "Tools"],
  ["资讯", "News"],
  ["教程", "Tutorials"],
  ["课程", "Courses"],
  ["百科", "Wiki"],
  ["专栏", "Collections"],
  ["文章", "Articles"],
  ["评论", "Comments"],
  ["点赞", "Like"],
  ["收藏", "Save"],
  ["分享", "Share"],
  ["复制", "Copy"],
  ["已复制", "Copied"],
  ["阅读", "reads"],
  ["浏览", "views"],
  ["作者", "Author"],
  ["分类", "Category"],
  ["标签", "Tags"],
  ["全部", "All"],
  ["最新", "Latest"],
  ["最热", "Hot"],
  ["更多", "More"],
  ["首页", "Home"],
  ["上一页", "Previous"],
  ["下一页", "Next"],
  ["暂无数据", "No data yet"],
  ["加载中", "Loading"],
  ["确定", "OK"],
  ["取消", "Cancel"],
  ["关闭", "Close"],
  ["提交", "Submit"],
  ["语言", "Language"]
];

const EN_SORTED = [...EN_DICT].sort((a, b) => b[0].length - a[0].length);
const EN_MAP = new Map(EN_SORTED);
const EN_RE = new RegExp(EN_SORTED.map(([zh]) => zh.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");

/** 英文转换：词典替换 + 数量短语兜底；纯数字/英文/标点不动 */
function toEnglish(text: string): string {
  if (!/[\u4e00-\u9fff]/.test(text)) return text;
  EN_RE.lastIndex = 0;
  return text
    .replace(EN_RE, (m) => EN_MAP.get(m) ?? m)
    .replace(/共\s*(\d+)\s*条/g, "$1 items")
    .replace(/(\d+)\s*条/g, "$1 items");
}

// ===== OpenCC 按需加载 =====
let openccPromise: Promise<boolean> | null = null;
let cn2t: ((s: string) => string) | null = null;

function loadOpenCC(): Promise<boolean> {
  if (!openccPromise) {
    openccPromise = import("opencc-js/cn2t")
      .then((mod) => {
        const anyMod = mod as any;
        const factory: any = anyMod.Converter || anyMod.default?.Converter;
        if (typeof factory !== "function") return false;
        // cn2t 预设内置 cn→tw；显式声明以防默认方向不同
        cn2t = factory({ from: "cn", to: "tw" });
        return typeof cn2t === "function";
      })
      .catch(() => false);
  }
  return openccPromise;
}

export async function ensureOpenCC(): Promise<void> {
  await loadOpenCC();
}

// ===== DOM 转换 =====
const originals = new WeakMap<Text, string>();

function shouldSkip(node: Text): boolean {
  const el = node.parentElement;
  if (!el) return true;
  const tag = el.tagName;
  if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "TEXTAREA" ||
      tag === "INPUT" || tag === "SELECT" || tag === "OPTION" || tag === "CODE" || tag === "PRE") return true;
  if (el.isContentEditable) return true;
  let p: HTMLElement | null = el;
  while (p) {
    if (p.hasAttribute("data-no-i18n")) return true;
    p = p.parentElement;
  }
  return false;
}

function transform(node: Text, locale: Locale): void {
  if (shouldSkip(node)) return;
  let original = originals.get(node);
  if (original === undefined) {
    original = node.nodeValue || "";
    if (!original.trim()) return;
    originals.set(node, original);
  }
  const next = locale === "zh-CN" ? original : locale === "en" ? toEnglish(original) : cn2t ? cn2t(original) : original;
  if (node.nodeValue !== next) node.nodeValue = next;
}

export function applyLocale(root: ParentNode, locale: Locale): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      return shouldSkip(node as Text) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    }
  });
  let n: Node | null;
  while ((n = walker.nextNode())) transform(n as Text, locale);
}

export function restoreOriginals(root: ParentNode): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let n: Node | null;
  while ((n = walker.nextNode())) {
    const t = n as Text;
    const original = originals.get(t);
    if (original !== undefined && t.nodeValue !== original) t.nodeValue = original;
  }
}

/** React 后续渲染的新节点即时转换；微任务批处理避免风暴 */
export function observeDom(onMutated: () => void): MutationObserver | null {
  if (typeof MutationObserver === "undefined") return null;
  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    Promise.resolve().then(() => {
      scheduled = false;
      onMutated();
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
  return observer;
}
