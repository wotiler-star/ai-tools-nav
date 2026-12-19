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
export const LOCALE_QUERY = "lang";

export function isLocale(v: string | undefined | null): v is Locale {
  return v === "zh-CN" || v === "zh-Hant" || v === "en";
}

/** URL ?lang=zh-Hant|en|zh-CN —— 优先级最高，让分享链接直接打开对应语言 */
export function localeFromUrl(): Locale | null {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get(LOCALE_QUERY);
  return isLocale(v) ? v : null;
}

export function readLocale(): Locale {
  if (typeof document === "undefined") return "zh-CN";
  const fromUrl = localeFromUrl();
  if (fromUrl) return fromUrl;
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

/** 同步 ?lang= 到地址栏（replaceState，不触发 Next 路由、不刷新） */
export function writeLocaleUrl(locale: Locale) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  // 简体为默认态，从 URL 移除参数保持链接干净
  if (locale === "zh-CN") url.searchParams.delete(LOCALE_QUERY);
  else url.searchParams.set(LOCALE_QUERY, locale);
  const next = url.pathname + url.search + url.hash;
  if (next !== window.location.pathname + window.location.search + window.location.hash) {
    window.history.replaceState(window.history.state, "", next);
  }
}

export function writeLocale(locale: Locale) {
  if (typeof document === "undefined") return;
  document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(locale)}; path=/; max-age=31536000; samesite=lax`;
  try {
    localStorage.setItem(LOCALE_COOKIE, locale);
  } catch {}
  document.documentElement.lang = locale === "zh-CN" ? "zh-CN" : locale === "zh-Hant" ? "zh-Hant" : "en";
  writeLocaleUrl(locale);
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

// 2026-12-16 二轮补齐：全站英文模式扫描出的高频 UI 残留
EN_DICT.push(
  ["更多干货和福利，可从以下平台获取！", "More guides and perks on these platforms"],
  ["更多干货和福利，可从以下平台获取", "More guides and perks on these platforms"],
  ["商务合作 ·", "Business Cooperation ·"],
  ["广告位 / 内容合作 / Tools收录", "Ad space / Content partnership / Tool listings"],
  ["增值电信业务经营许可证", "Value-Added Telecommunications License"],
  ["站长：", "Webmaster: "],
  ["相关链接", "Related Links"],
  ["关于本站", "About Us"],
  ["关注我们", "Follow Us"],
  ["隐私政策", "Privacy Policy"],
  ["服务条款", "Terms of Service"],
  ["联系我们", "Contact Us"],
  ["商务合作", "Business Cooperation"],
  ["公众号", "WeChat"],
  ["微", "WeChat"],
  ["抖", "Douyin"],
  ["知", "Zhihu"],
  ["模板", "Template"],
  ["精选", "Featured"],
  ["共", "Total "],
  ["条", " items"],
  ["第", "Page "],
  ["页", ""],
  ["案例", "Cases"],
  ["收录自 prompts.chat", "Curated from prompts.chat"],
  ["toolly 编辑部", "toolly Editorial"],
  ["原创评测", "Original Review"],
  ["开发Tools", "Developer Tools"],
  ["效率Tools", "Productivity Tools"],
  ["热门Tools", "Trending Tools"],
  ["Tools能力", "Tool Capabilities"],
  ["Tools收录", "Tool Listings"],
  ["AI智能体", "AI Agents"],
  ["AI音频音乐", "AI Audio & Music"],
  ["AI视频创作", "AI Video"],
  ["AI开发平台", "AI Dev Platforms"],
  ["AI聊天对话", "AI Chatbots"],
  ["AI商业设计", "AI Design"],
  ["AI大模型", "AI Models"],
  ["AI学习平台", "AI Learning"],
  ["AI搜索引擎", "AI Search"],
  ["AISearch引擎", "AI Search Engine"],
  ["AI内容检测", "AI Detection"],
  ["AILanguage翻译", "AI Language Translation"],
  ["人像写真", "Portrait"],
  ["人像", "Portrait"],
  ["技术", "Technology"],
  ["职场工作", "Work"],
  ["数据与分析", "Data & Analytics"],
  ["教育学习", "Education"],
  ["研究与数据", "Research & Data"],
  ["学习成长", "Learning"],
  ["项目管理", "Project Management"],
  ["知识科普", "Knowledge"],
  ["市场营销", "Marketing"],
  ["软件开发", "Development"],
  ["写作", "Writing"],
  ["角色设计", "Character Design"],
  ["时尚人像", "Fashion Portrait"],
  ["奇幻场景", "Fantasy Scene"],
  ["界面增强", "UI Enhancement"],
  ["交流", "Community"],
  ["推荐Tutorials", "Recommended Tutorials"],
  ["最近更新", "Recently Updated"],
  ["本周新增", "New This Week"],
  ["查看全文", "Read Full Article"],
  ["看看新内容", "See what's new"],
  ["我的Prompt", "My Prompts"],
  ["搞定AI", "master AI"],
  ["一句好提示，", "The right prompt, "],
  ["研究", "Research"],
  ["商业", "Business"],
  ["文化", "Culture"],
  ["健康与养生", "Health & Wellness"],
  ["个人生活", "Personal Life"],
  ["品牌建设", "Branding"],
  ["视频创作", "Video Creation"],
  ["设计", "Design"],
  ["摄影", "Photography"],
  ["探索", "Explore"],
  // 站点 title/description 的无空格写法（英文标题必须翻干净）
  ["AI工具导航与提示词大全", "AI Tools & Prompt Library"],
  ["AI 工具导航与提示词大全", "AI Tools & Prompt Library"],
  ["AI工具导航", "AI Tools Directory"],
  ["提示词大全", "Prompt Library"]
);

// 2026-12-16 三轮补齐：craft 实测 6 页英文模式残留的 UI 标签/混合词。
// 只补 UI 层（导航/分类/按钮/页脚/热词标签）；工具描述等动态正文按设计保留中文。
EN_DICT.push(
  // 页脚残留（「广告位 / 内容合作 / Tools收录」整句已翻，但拆开单独出现时残留）
  ["广告位", "Ad Space"],
  ["内容合作", "Content Partnership"],
  ["Tools深度评测", "In-Depth Tool Reviews"],
  ["深度评测", "In-Depth Review"],
  ["查看深度评测", "View In-Depth Review"],
  // skills 页分类标签
  ["效率Tools", "Productivity Tools"],
  ["开发运维", "DevOps"],
  ["Business与营销", "Business & Marketing"],
  ["测试与安全", "Testing & Security"],
  ["文档处理", "Document Processing"],
  ["内容与媒体", "Content & Media"],
  ["区块链", "Blockchain"],
  ["生活方式", "Lifestyle"],
  ["协作与管理", "Collaboration & Management"],
  ["Claude官方", "Official Claude"],
  // mcp 页分类标签
  ["云平台", "Cloud Platforms"],
  ["知识与内容管理", "Knowledge & Content"],
  ["自主智能体", "Autonomous Agents"],
  ["分析与数据", "Analytics & Data"],
  ["娱乐与媒体", "Entertainment & Media"],
  ["生活管理", "Lifestyle"],
  ["系统自动化", "System Automation"],
  ["云存储", "Cloud Storage"],
  ["版本控制", "Version Control"],
  ["命令行Tools", "CLI Tools"],
  ["views器自动化", "Browser Automation"],
  // tool 页热词标签（AI + 中文 + 英文后缀的混合词）
  ["AI小红书文案", "AI Xiaohongshu Copy"],
  ["AI小说", "AI Fiction"],
  ["AI论文Writing", "AI Paper Writing"],
  ["AI图片优化修复", "AI Image Enhancement"],
  ["AI图片背景移除", "AI Background Remover"],
  ["AI图片插画生成", "AI Illustration Generator"],
  ["AI编程Tools", "AI Coding Tools"],
  ["AI开源项目", "AI Open-Source Projects"],
  ["AI文档Tools", "AI Document Tools"],
  ["AI思维导图", "AI Mind Maps"],
  ["AI表格数据处理", "AI Spreadsheet Tools"],
  ["AI会议Tools", "AI Meeting Tools"],
  ["AI效率提升", "AI Productivity"],
  ["AI法律助手", "AI Legal Assistant"],
  ["AI总结摘要", "AI Summarizer"],
  ["AIGC检测", "AIGC Detection"],
  ["AI公文", "AI Government Docs"],
  ["AI标书Writing", "AI Proposal Writing"],
  ["AI论文查重", "AI Plagiarism Checker"],
  ["降AIGC率", "Reduce AIGC Detection"],
  ["编辑Featured", "Editor's Picks"],
  ["Creation平台", "Creation Platform"],
  ["Writing助手", "Writing Assistant"],
  // 通用 UI 短词（边界保护：单字不误伤正文）
  ["工作区", "Workspace"]
  // 注：助手/支持/免费/面向/基于 等通用词不补——它们在工具描述正文里高频出现，
  // 补进去会破坏「正文保留中文」的设计（用户明确要求 UI 翻译、正文不机翻）。
);

// 2026-12-17 四轮补全：修复「链式中间态 key」bug。
// 三轮里把「工具收录/开发工具」等写成了替换后的英文混合态（Tools收录/开发Tools），
// 但 EN_RE 是长词优先单次遍历：原文「工具收录」在「工具→Tools」替换前不匹配
// 「Tools收录」，替换后又不会再回头匹配，导致这些 key 永远命中不到（实测残留 15x/17x）。
// 正确做法是用原文中文作 key，长词优先天然排在「工具」之前，一次命中。
EN_DICT.push(
  // 页脚/导航高频 UI 词（原文中文）
  ["工具收录", "Tool Listings"],
  ["工具深度评测", "In-Depth Tool Reviews"],
  ["工具能力", "Tool Capabilities"],
  ["热门工具", "Trending Tools"],
  ["编程工具", "Coding Tools"],
  ["开发工具", "Developer Tools"],
  ["效率工具", "Productivity Tools"],
  ["命令行工具", "CLI Tools"],
  ["工具实测", "Hands-On Reviews"],
  // about / business / review 页 UI
  ["联系方式", "Contact Info"],
  ["联系页", "Contact Page"],
  ["对比评测", "Comparison Reviews"],
  ["项目实战", "Hands-On Projects"],
  ["编程学习资源", "Programming Learning"],
  ["编程学习", "Programming"],
  ["关于", "About"],
  ["资源", "Resources"],
  ["链接", "Links"],
  ["实测", "Review"],
  // dsh-plugin 分类标签
  ["界面增强", "UI Enhancement"],
  ["开发运行时", "Dev Runtime"],
  ["会话消息", "Chat Messages"],
  ["用量计费", "Usage & Billing"],
  ["记忆", "Memory"],
  ["通知集成", "Notifications"],
  ["技能包", "Skill Packs"],
  ["主题皮肤", "Themes"],
  ["娱乐", "Entertainment"],
  ["安全权限", "Security & Permissions"],
  ["视觉多模态", "Vision & Multimodal"],
  ["模型接入", "Model Access"],
  ["插件市场", "Plugin Market"],
  ["网页浏览", "Web Browsing"],
  ["远程移动端", "Remote & Mobile"],
  ["编程", "Coding"],
  ["办公", "Office"],
  ["文档", "Documents"],
  ["插件", "Plugins"],
  ["对比", "Compare"],
  ["全栈", "Full-Stack"],
  // 五轮：UI 属性（placeholder / aria-label / title）专用词条，2026-12-19
  ["搜索 prompt", "Search prompts"],
  ["切换明暗主题", "Toggle light/dark theme"],
  ["工具大类", "Tool categories"],
  ["工具分类导航", "Tool category navigation"],
  ["回到顶部", "Back to top"],
  ["toolly 首页", "toolly home"],
  ["在「AI工具」中搜索", "Search in AI Tools"]
);

const EN_SORTED = [...EN_DICT].sort((a, b) => b[0].length - a[0].length);
const EN_MAP = new Map(EN_SORTED);
const EN_RE = new RegExp(EN_SORTED.map(([zh]) => zh.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");

/** 英文转换：词典替换 + 数量短语兜底；纯数字/英文/标点不动 */
function toEnglish(text: string): string {
  if (!/[\u4e00-\u9fff]/.test(text)) return text;
  EN_RE.lastIndex = 0;
  let out = text.replace(EN_RE, (m) => {
    // 单字条目（如社媒图标「微/抖/知」）只在整节点恰好是该字时替换，避免误伤正文里的普通字
    if (m.length === 1 && text.trim() !== m) return m;
    return EN_MAP.get(m) ?? m;
  });
  out = out
    .replace(/共\s*(\d+)\s*条/g, "$1 items")
    .replace(/(\d+)\s*条/g, "$1 items")
    .replace(/(\d+)\s*篇/g, "$1 articles");
  // 边界保护下仍未翻的通用短词（如「More干货和福利」这种前词已替换、后段残留的场景）
  return out
    .replace(/干货和福利/g, "guides and perks")
    .replace(/可从以下平台获取！?/g, "on these platforms")
    .replace(/Search引擎/g, "Search Engine")
    .replace(/Language翻译/g, "Language Translation")
    .replace(/多Language/g, "Multilingual ");
}

// ===== OpenCC 简繁转换（静态 import） =====
// 2026-12-16：曾用动态 import 按需加载 1.1MB 字典，但线上切繁体时偶发 cn2t 未就绪
// （chunk 无新请求 / 转换不生效）。改为静态 import 保证可靠；gzip 后约 300KB，
// 且只在客户端组件 chunk 内，不影响 SSR 首屏 HTML。
import * as OpenCC from "opencc-js/cn2t";

const cn2t: ((s: string) => string) | null = (() => {
  try {
    const factory: any = (OpenCC as any).Converter || (OpenCC as any).default?.Converter;
    return typeof factory === "function" ? factory({ from: "cn", to: "tw" }) : null;
  } catch {
    return null;
  }
})();

export async function ensureOpenCC(): Promise<void> {
  // 保持异步接口兼容调用方；静态导入后无需等待
}

/** 站点标题词典（title 是独立字符串，不走 DOM 文本节点，需单独翻译） */
const TITLE_EN: Record<string, string> = {
  "AI工具导航与提示词大全": "AI Tools & Prompt Directory",
  "AI 工具导航与提示词大全": "AI Tools & Prompt Directory"
};

/** 把 document.title / meta description 按目标语言转换；繁体依赖 OpenCC 已就绪 */
export function localizeText(text: string, locale: Locale): string {
  if (!text) return text;
  if (locale === "zh-CN") return text;
  if (locale === "en") {
    let out = toEnglish(text);
    for (const [zh, en] of Object.entries(TITLE_EN)) out = out.split(zh).join(en);
    return out;
  }
  return cn2t ? cn2t(text) : text;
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

// ===== 元素属性转换（2026-12-19）=====
// 此前只转换 Text 节点，placeholder / aria-label / title / alt 仍是简体：
// 搜索框提示、悬浮提示、无障碍标签、图片说明在英文/繁体模式下全是中文，体验割裂。
// 规则：
//  - placeholder / aria-label / title：UI 文案，英文走完整词典、繁体走 OpenCC
//  - alt：多为工具名/文章标题（正文），英文保留中文；繁体仍转（与正文繁体口径一致）
//  - data-no-i18n 子树（切换器等）跳过；不含中文的属性不处理
const ATTR_NAMES = ["placeholder", "aria-label", "title", "alt"] as const;
type I18nAttr = (typeof ATTR_NAMES)[number];
const attrOriginals = new WeakMap<Element, Map<I18nAttr, string>>();

function attrAllowed(el: Element, attr: I18nAttr, value: string): boolean {
  if (!/[\u4e00-\u9fff]/.test(value)) return false;
  // 切换器自身（含「简体中文/繁體中文」选项文案）与显式豁免容器不翻译
  let p: Element | null = el;
  while (p) {
    if (p.hasAttribute("data-no-i18n")) return false;
    p = p.parentElement;
  }
  // 英文模式下 alt 是工具名/品牌名/文章标题，按「正文保留中文」不机翻
  return true;
}

export function applyAttributes(root: ParentNode, locale: Locale): void {
  if (locale === "zh-CN") return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, null);
  let n: Node | null;
  while ((n = walker.nextNode())) {
    const el = n as Element;
    for (const attr of ATTR_NAMES) {
      const value = el.getAttribute(attr);
      if (!value || !attrAllowed(el, attr, value)) continue;
      let origMap = attrOriginals.get(el);
      if (!origMap) {
        origMap = new Map();
        attrOriginals.set(el, origMap);
      }
      if (!origMap.has(attr)) origMap.set(attr, value);
      const original = origMap.get(attr)!;
      // 英文模式 alt 保留原文（正文），繁体模式全部转
      const next = locale === "en" && attr === "alt"
        ? original
        : localizeText(original, locale);
      if (el.getAttribute(attr) !== next) el.setAttribute(attr, next);
    }
  }
}

export function restoreAttributes(root: ParentNode): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, null);
  let n: Node | null;
  while ((n = walker.nextNode())) {
    const el = n as Element;
    const origMap = attrOriginals.get(el);
    if (!origMap) continue;
    for (const [attr, original] of origMap) {
      if (el.getAttribute(attr) !== original) el.setAttribute(attr, original);
    }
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
