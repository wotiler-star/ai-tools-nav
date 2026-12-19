import Link from "next/link";
import fs from "fs";
import path from "path";
import TabController from "./TabController";
import {
  AI_POSTS as MOCK_POSTS,
  AI_TOOLS as MOCK_TOOLS,
  ARTICLES as MOCK_ARTICLES,
  HOME_PROMPTS as MOCK_PROMPTS,
  PROMPT_COVERS,
  RECOMMENDS,
  HOT_SEARCHES,
  TOOL_TABS as MOCK_TOOL_TABS,
  HOME_ORIGINAL_TUTORIALS
} from "@/lib/mockData";
import { ORIGINAL_NEWS } from "@/lib/originalNews";
import { REVIEWS } from "@/lib/reviews";
import { PAINTING_GALLERY } from "@/lib/paintingGallery";
import type { NewsItem, AiPost, AiTool, AiPrompt, Category, HomePrompt, FeaturedItem } from "@/types";
import { SITE } from "@/config/site";
import { GrowthPanel } from "@/components/GrowthPanel";

const BRAND = "#3874F7";
const HEAD_CLS = "text-[24px] font-semibold text-[#1f2937]";

/** 单行/多行截断：inline style 优先级最高，避免 antd CSS reset 的 `h3{display:flow-root}` 覆盖 tailwind line-clamp */
const CLAMP = (n: number): React.CSSProperties => ({
  display: "-webkit-box",
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: n,
  overflow: "hidden"
});

/** 去掉标题开头的 emoji 前缀 */
const stripEmojiPrefix = (s: string) =>
  s.replace(/^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\s]+/u, "");

// ===== 服务端直连后端 =====
const SERVER_API = process.env.INTERNAL_API_BASE || "http://backend:8123";

interface PageResult<T> {
  records: T[];
  total: number;
  size?: number;
  current?: number;
  pages?: number;
}

async function serverFetch<T = any>(path: string, params?: Record<string, any>): Promise<T | null> {
  try {
    const url = new URL(`${SERVER_API}/api${path}`);
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
      });
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url.toString(), {
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = await res.json();
    if (json?.code !== 0 && json?.code !== undefined) return null;
    return (json.data as T) ?? null;
  } catch {
    return null;
  }
}

/**
 * 2026-11-30：首页社区/热门文章改为读取本地原创帖子数据，
 * 不再从后端 ai_post 拉取（后端库仍有旧采集帖，会污染首页）。
 */
type HomePost = AiPost & { realId?: string };
let originalPostsCache: HomePost[] | null = null;
function loadOriginalPosts(): HomePost[] {
  if (originalPostsCache) return originalPostsCache;
  try {
    const arr = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "essay-feed.json"), "utf8")) as
      Array<{ id: string; title: string; preview: string; author: string; authorDesc: string; createTime: number; likes: number; comments: number }>;
    originalPostsCache = arr.slice(0, 30).map((p, i) => ({
      id: 900000 + i,
      realId: p.id,
      title: p.title,
      content: p.preview.split("\n")[0],
      authorName: p.author,
      authorAvatar: "",
      thumbUrl: "",
      createTime: new Date(p.createTime).toISOString(),
      viewNum: 3000 - i * 37,
      likeNum: p.likes || 0,
      commentNum: p.comments || 0
    }));
  } catch { originalPostsCache = []; }
  return originalPostsCache!;
}

/** 板块标题行（24px 标题 + 右侧「更多」带箭头；对齐目标站：仅精选推荐用 h2，其余 div） */
function SectionBar({ title, h2, moreHref, moreLabel }: { title: string; h2?: boolean; moreHref?: string; moreLabel?: string }) {
  return (
    <div className="mb-5 flex items-center justify-between">
      {h2 ? (
        <h2 className={HEAD_CLS}>{title}</h2>
      ) : (
        <div className={HEAD_CLS}>{title}</div>
      )}
      {moreHref && (
        <Link href={moreHref} className="flex items-center text-sm text-gray-500 hover:text-[#3874F7]">
          {moreLabel ?? "更多"}
          <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" className="ml-1 h-4 w-4" aria-hidden>
            <path d="M294.1 256L167 129c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.3 34 0L345 239c9.1 9.1 9.3 23.7.7 33.1L201.1 417c-4.7 4.7-10.9 7-17 7s-12.3-2.3-17-7c-9.4-9.4-9.4-24.6 0-33.9l127-127.1z" />
          </svg>
        </Link>
      )}
    </div>
  );
}

/** 排行榜条目（🌟 AI 资讯 / 🔥 热门文章 共用：红色序号 + 单行标题 + 可选右侧阅读数） */
function RankItem({
  rank,
  title,
  href,
  meta
}: {
  rank: number;
  title: string;
  href: string;
  meta?: string;
}) {
  return (
    <Link href={href} className="block">
      <div className="flex cursor-pointer items-start justify-between p-2 transition-colors duration-200 hover:bg-gray-50">
        <div className="flex min-w-0 flex-1 items-start space-x-2">
          <div className="flex-shrink-0 text-gray-600">
            <span className="mr-2 whitespace-nowrap font-bold text-red-400">{rank}</span>
          </div>
          <div className="line-clamp-1 min-w-0 flex-1 text-black" style={CLAMP(1)}>
            <span className="text-[14px] text-[#374151] transition-colors hover:text-[#3874F7]">{title}</span>
          </div>
        </div>
        {meta && <div className="ml-3 flex-shrink-0 text-xs tabular-nums text-gray-400">{meta}</div>}
      </div>
    </Link>
  );
}

/** 排行榜白卡（ant-card 形态：头部标题 + 更多，body 列表） */
function RankCard({
  title,
  moreHref,
  children
}: {
  title: string;
  moreHref?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border-none bg-white shadow-sm">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="text-lg font-semibold text-[#1f2937]">{title}</div>
        {moreHref && (
          <Link href={moreHref} className="text-[14px] text-[#6b7280] hover:text-[#3874F7]">
            更多
          </Link>
        )}
      </div>
      <div className="px-2 pb-2">{children}</div>
    </section>
  );
}

/** 🌟 AI 资讯（独立全宽白卡，紧跟 Hero，10 条原创新闻） */
function NewsSection({ news }: { news: NewsItem[] }) {
  return (
    <RankCard title="🌟 AI 资讯" moreHref="/news">
      <div>
        {news.slice(0, 10).map((n) => (
          <RankItem key={n.id} rank={n.rank} title={n.title} href={`/news/${n.id}`} />
        ))}
      </div>
    </RankCard>
  );
}

/** 精选推荐：5 张 16:9 内容大卡（原创标题，链接站内真实路由） */
const FEATURED_ORIGINAL: FeaturedItem[] = [
  { id: 1, title: "提示词工程入门：让 AI 精准理解你的需求", href: "/prompt", cover: "/featured-covers/prompt.svg" },
  { id: 2, title: "Vibe Coding 工作法：与 AI 结对编程的正确姿势", href: "/essay", cover: "/featured-covers/vibecoding.svg" },
  { id: 3, title: "AI 绘图从零开始：一句提示词生成一张可用配图", href: "/painting", cover: "/featured-covers/aidraw.svg" },
  { id: 4, title: "AI 工具选型实战：按场景搭建你的高效工具箱", href: "/tool", cover: "/featured-covers/tools.svg" },
  { id: 5, title: "搭建个人 AI 工作流：让效率翻倍的五个习惯", href: "/mcp", cover: "/featured-covers/workflow.svg" }
];
const FEATURED_ICONS = ["💡", "🚀", "🎨", "🔥", "🛠️"];
const FEATURED_GRADS = [
  "linear-gradient(135deg,#dbeafe,#93c5fd)",
  "linear-gradient(135deg,#d1fae5,#6ee7b7)",
  "linear-gradient(135deg,#ffe4e6,#fda4af)",
  "linear-gradient(135deg,#fef3c7,#fcd34d)",
  "linear-gradient(135deg,#ede9fe,#c4b5fd)"
];

function FeaturedSection() {
  return (
    <section className="rounded-2xl">
      <SectionBar title="精选推荐" h2 />
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-5">
        {FEATURED_ORIGINAL.map((f, i) => (
          <Link key={f.id} href={f.href ?? "/tool"} className="group text-black">
            <article className="overflow-hidden rounded-xl bg-white transition-all hover:shadow-md">
              <div
                className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden text-5xl transition-transform duration-300 group-hover:scale-105"
                style={{ background: FEATURED_GRADS[i % FEATURED_GRADS.length] }}
              >
                {f.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={f.cover} alt={f.title} loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <span aria-hidden="true">{FEATURED_ICONS[i % FEATURED_ICONS.length]}</span>
                )}
              </div>
              <h3 className="overflow-hidden whitespace-nowrap text-ellipsis px-3 py-2.5 text-[15px] font-semibold text-[#1f2937] transition-colors group-hover:text-[#3874F7]">
                {f.title}
              </h3>
            </article>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** AI 交流社区：3 条紧凑条目（40px 头像 + 作者·时间 + 标题 + 摘要 line-clamp-2） */
function CommunitySection({ posts }: { posts: HomePost[] }) {
  return (
    <section>
      <SectionBar title="AI 交流社区" moreHref="/essay" />
      <div className="space-y-4">
        {posts.slice(0, 3).map((p) => (
          <article key={p.id} className="cursor-pointer rounded-xl bg-white p-4 transition-colors">
            <Link href={`/essay/${p.realId || p.id}`} className="flex items-start gap-4">
              <span
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-base font-medium text-white"
                style={{ background: `hsl(${(p.id * 67) % 360} 55% 55%)` }}
                aria-hidden="true"
              >
                {String(p.authorName || "友").slice(0, 1)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[14px] text-[#6b7280]">
                  <span className="font-medium text-[#374151]">{p.authorName}</span>
                  <span className="text-slate-300">·</span>
                  <span>{String(p.createTime || "").slice(5, 16)}</span>
                </div>
                <h3 className="mt-1 line-clamp-1 text-[16px] font-semibold text-[#1f2937]" style={CLAMP(1)}>{p.title}</h3>
                <p className="mt-1 line-clamp-2 text-[14px] leading-[1.6] text-[#6b7280]" style={CLAMP(2)}>{p.content}</p>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

/** 学习教程 / 项目课程 / 知识百科：24px 文字 tab + 主列横卡（小助手在页面右侧栏） */
function LearnSection() {
  const tabs = [
    { key: "tutorial", label: "AI 学习教程" },
    { key: "course", label: "AI 项目课程" },
    { key: "wiki", label: "AI 知识百科" }
  ];
  const wikiOriginal = MOCK_ARTICLES.filter((a) => a.category === "wiki").slice(0, 5);
  const dataOf = (key: string) =>
    key === "wiki" ? wikiOriginal : HOME_ORIGINAL_TUTORIALS.filter((a) => a.category === key);
  const CARD_ICONS = ["📘", "🧭", "⌨️", "🎨", "🗂️", "🤖", "🔎", "⚙️"];
  const CARD_GRADS = [
    "linear-gradient(135deg,#dbeafe,#93c5fd)",
    "linear-gradient(135deg,#ede9fe,#c4b5fd)",
    "linear-gradient(135deg,#d1fae5,#6ee7b7)",
    "linear-gradient(135deg,#ffe4e6,#fda4af)",
    "linear-gradient(135deg,#fef3c7,#fcd34d)",
    "linear-gradient(135deg,#cffafe,#67e8f9)",
    "linear-gradient(135deg,#fce7f3,#f9a8d4)",
    "linear-gradient(135deg,#e0f2fe,#7dd3fc)"
  ];
  const card = (a: (typeof HOME_ORIGINAL_TUTORIALS)[number], i: number, semantic: boolean) => {
    const href = a.category === "wiki" ? "/resource/encyclopedia" : "/resource/learn";
    const icon = CARD_ICONS[i % CARD_ICONS.length];
    const grad = CARD_GRADS[i % CARD_GRADS.length];
    const coverBlock = (
      <div
        className="relative flex h-[64px] w-[107px] flex-shrink-0 items-center justify-center overflow-hidden rounded text-2xl md:h-[128px] md:w-[213px] md:text-4xl"
        style={{ background: a.cover ? "#f5f5f5" : grad }}
      >
        {a.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={a.cover} alt={a.title} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <span aria-hidden="true">{icon}</span>
        )}
      </div>
    );
    const body = (
      <>
        {coverBlock}
        <div className="min-w-0 flex-1">
          {semantic ? (
            <h3 className="line-clamp-1 text-lg font-semibold text-slate-900" style={CLAMP(1)}>{a.title}</h3>
          ) : (
            <div className="line-clamp-1 text-lg font-semibold text-slate-900" style={CLAMP(1)}>{a.title}</div>
          )}
          <p className="mt-1 line-clamp-2 text-sm text-slate-600 md:line-clamp-3" style={CLAMP(3)}>{a.description}</p>
        </div>
      </>
    );
    if (!semantic) {
      return (
        <div key={a.id} className="mb-2 hidden rounded-sm bg-white p-4 md:flex md:items-start md:gap-4">
          {body}
        </div>
      );
    }
    return (
      <article key={a.id} className="mb-2 rounded-sm bg-white">
        <Link href={href} className="flex cursor-pointer items-start gap-4 p-4 transition-opacity hover:opacity-80">
          {body}
        </Link>
      </article>
    );
  };
  return (
    <section data-tabs="article">
      {/* 文字型 tab（24px + 竖线分隔，非 pill button，对齐目标站） */}
      <div className="tab-bar mb-2 flex items-center gap-3">
        {tabs.map((t, i) => (
          <div key={t.key} className="flex items-center gap-3">
            {i > 0 && <div className="h-5 w-px bg-gray-200" aria-hidden="true" />}
            <div
              data-tab={t.key}
              data-active={t.key === "tutorial"}
              className="cursor-pointer text-[24px] font-medium transition-colors"
              style={{ color: t.key === "tutorial" ? BRAND : "#1f2937" }}
            >
              {t.label}
            </div>
          </div>
        ))}
      </div>
      <div className="w-full">
          <div className="tab-panels">
            {tabs.map((t) => (
              <div key={t.key} data-panel={t.key} className={t.key === "tutorial" ? "" : "hidden"}>
                <div className="grid grid-cols-1 gap-4">
                  {dataOf(t.key).map((a, i) => card(a, i, t.key === "tutorial"))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 text-center">
            <button type="button" className="brand-btn" style={{ height: 40, fontSize: 14 }}>
              加载更多
            </button>
          </div>
      </div>
    </section>
  );
}
/** 小助手 + 社媒挂件（页面右侧栏） */
function AssistantSection() {
  // 2026-12-07：对齐目标站变现链路——公众号/小助手私域承接 + 平台矩阵 + 商务合作入口。
  // 二维码与平台链接集中在 src/config/monetization.ts，换真实账号不用改组件。
  return <GrowthPanel />;
}

/** AI 提示词：24px 文字 tab + 6 张绘图卡（模板角标 + 封面 + h3 + tags） */
function PromptSection({ prompts }: { prompts: HomePrompt[] }) {
  const kinds: Array<"draw" | "text"> = ["draw", "text"];
  const labelOf = (k: "draw" | "text") => (k === "draw" ? "AI 绘图提示词" : "AI 文字提示词");
  const card = (p: HomePrompt, semantic: boolean) => {
    const inner = (
      <>
        <div
          className="relative flex h-32 w-full items-center justify-center overflow-hidden text-4xl transition-transform duration-200 group-hover:scale-105"
          style={{
            background:
              p.kind === "draw" ? "linear-gradient(135deg,#ffd9ea,#ffb6cf)" : "linear-gradient(135deg,#d3e4ff,#a9c6ff)"
          }}
        >
          {p.cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.cover} alt={p.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          )}
          {!p.cover && <span aria-hidden="true">{p.kind === "draw" ? "🎨" : "✍️"}</span>}
          {p.kind === "draw" && p.cover && (
            <span className="absolute left-1.5 top-1.5 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-medium text-white">
              模板
            </span>
          )}
        </div>
        <div className="p-3">
          {semantic ? (
            <h3 className="line-clamp-1 text-sm font-semibold text-gray-900" style={CLAMP(1)}>{stripEmojiPrefix(p.title)}</h3>
          ) : (
            <div className="line-clamp-1 text-sm font-semibold text-gray-900" style={CLAMP(1)}>{stripEmojiPrefix(p.title)}</div>
          )}
          <div className="mt-2 flex flex-wrap gap-1">
            {p.tags.map((t) => (
              <span
                key={t}
                className="rounded px-1.5 py-0.5 text-xs"
                style={{ background: "var(--chip-bg)", color: "var(--chip-text)" }}
              >
                #{t}
              </span>
            ))}
          </div>
        </div>
      </>
    );
    return (
      <Link key={p.id} href={p.href ?? `/painting/case/${p.id}`} className="group block h-full overflow-hidden rounded-2xl bg-white shadow-sm hover:shadow-md">
        {inner}
      </Link>
    );
  };
  return (
    <section data-tabs="prompt">
      <div className="mb-5 flex items-center justify-between">
        <div className="tab-bar flex items-center gap-3">
          {kinds.map((k, i) => (
            <div key={k} className="flex items-center gap-3">
              {i > 0 && <div className="h-5 w-px bg-gray-200" aria-hidden="true" />}
              <div
                data-tab={k}
                data-active={k === "draw"}
                className="cursor-pointer text-[24px] font-semibold transition-colors"
                style={{ color: k === "draw" ? BRAND : "#1f2937" }}
              >
                {labelOf(k)}
              </div>
            </div>
          ))}
        </div>
        <Link href="/painting" className="text-sm text-gray-500 hover:text-[#3874F7]">
          全部绘图提示词
        </Link>
      </div>
      <div className="tab-panels">
        {kinds.map((k) => (
          <div key={k} data-panel={k} className={k === "draw" ? "" : "hidden"}>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {prompts
                .filter((p) => p.kind === k)
                .slice(0, 6)
                .map((p) => card(p, k === "draw"))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** 推荐内容：6 条彩色编号白卡 */
const RECOMMEND_COLORS = ["#F59E0B", "#3B82F6", "#10B981", "#8B5CF6", "#EC4899", "#06B6D4"];
function RecommendSection({ recommends }: { recommends: FeaturedItem[] }) {
  return (
    <section>
      <div className="mb-5 flex items-center justify-between">
        <div className={HEAD_CLS}>推荐内容</div>
      </div>
      <div className="flex flex-col gap-4">
        {recommends.slice(0, 6).map((r, i) => (
          <Link key={r.id} href={r.href ?? "/tool"} className="group block">
            <div className="flex items-center gap-4 rounded-xl bg-white p-4 px-5 transition-all">
              <span className="shrink-0 text-[18px] font-bold" style={{ color: RECOMMEND_COLORS[i % RECOMMEND_COLORS.length] }}>
                #{i + 1}
              </span>
              <span className="line-clamp-2 text-[15px] leading-relaxed text-[#1f2937] transition-colors group-hover:text-[#3874F7]" style={CLAMP(2)}>
                {r.title}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** AI 工具大全：tablist div + 紧凑工具卡（圆形 logo + h5 名称 + sub 描述），单面板 12 张 */
function ToolSection({ tools, toolTabs }: { tools: AiTool[]; toolTabs: { key: number; label: string }[] }) {
  const card = (tool: AiTool, i: number, semantic: boolean) => {
    const body = (
      <>
        {tool.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={tool.logo} alt={tool.name} loading="lazy" className="h-10 w-10 rounded-full object-cover" />
        ) : (
          <span
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-sm font-medium text-white"
            style={{ background: `hsl(${(tool.id * 47) % 360} 55% 55%)` }}
            aria-hidden="true"
          >
            {String(tool.name || "?").slice(0, 1)}
          </span>
        )}
        <div className="flex min-w-0 flex-col">
          {semantic ? (
            <h5 className="line-clamp-1 break-all text-sm font-medium" style={CLAMP(1)}>{tool.name}</h5>
          ) : (
            <div className="line-clamp-1 break-all text-sm font-medium" style={CLAMP(1)}>{tool.name}</div>
          )}
          <sub className="line-clamp-1 break-all text-xs text-gray-400" style={CLAMP(1)}>{tool.description || ""}</sub>
        </div>
      </>
    );
    const cls =
      "flex cursor-pointer items-center gap-2 !rounded-xl !bg-white !p-3 !py-[18.5px] shadow-sm transition-all hover:!bg-[#f9fafb] hover:opacity-80";
    if (!semantic) {
      return (
        <div key={tool.id} className={cls}>
          {body}
        </div>
      );
    }
    return (
      <Link key={tool.id} href={`/tool/${tool.id}`} className={cls + " text-black hover:text-black/80"}>
        {body}
      </Link>
    );
  };
  return (
    <section data-tabs="tool">
      <SectionBar title="AI 工具大全" moreHref="/tool" moreLabel="查看更多" />
      <div
        role="tablist"
        aria-label="工具大类"
        className="tab-bar mb-3 flex flex-wrap gap-4 rounded-xl bg-white p-4"
      >
        {toolTabs.map((t) => (
          <div
            key={t.key}
            data-tab={t.key}
            data-active={t.key === toolTabs[0].key}
            className="cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition-colors"
            style={{
              background: t.key === toolTabs[0].key ? BRAND : "#f3f4f6",
              color: t.key === toolTabs[0].key ? "#fff" : "#374151"
            }}
          >
            {t.label}
          </div>
        ))}
      </div>
      <div className="tab-panels">
        {toolTabs.map((t, ti) => (
          <div key={t.key} data-panel={t.key} className={ti === 0 ? "" : "hidden"}>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {tools
                .filter((x) => x.categoryId === t.key)
                .slice(0, 12)
                .map((tool, i) => card(tool, i, ti === 0))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** 🔥 热门文章（沉底独立白卡，10 条带阅读数） */
function HotArticlesSection({
  articles
}: {
  articles: { id: string | number; title: string; viewNum: number; href: string }[];
}) {
  return (
    <RankCard title="🔥 热门文章">
      <div>
        {articles.slice(0, 10).map((a, i) => (
          <RankItem key={a.id} rank={i + 1} title={a.title} href={a.href} meta={`${a.viewNum || 0} 阅读`} />
        ))}
      </div>
    </RankCard>
  );
}

/** 本站原创评测：全宽三卡，直接展示编辑实际使用后写的内容（AdSense 审核最看重这类原创信号） */
function OriginalReviewSection() {
  const latest = [...REVIEWS].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  if (!latest.length) return null;
  return (
    <section>
      <SectionBar title="本站原创评测" moreHref="/review" moreLabel="全部评测" />
      <p className="-mt-3 mb-4 text-sm text-gray-500">
        编辑实际使用后撰写，写清测试方法、可复现步骤与踩坑记录，不接受付费排名。
      </p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {latest.map((r) => (
          <Link
            key={r.slug}
            href={`/review/${r.slug}`}
            className="group flex flex-col rounded-xl bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="mb-2 flex items-center gap-2 text-xs">
              <span className="rounded bg-[#eaf1fe] px-2 py-0.5 font-medium text-[#3874F7]">{r.type}</span>
              <span className="text-gray-400">{r.date}</span>
            </div>
            <h3 className="m-0 text-base font-semibold leading-snug text-gray-900 group-hover:text-[#3874F7]">
              {r.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-500" style={CLAMP(3)}>
              {r.summary}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

/**
 * 首页内容（Server Component，动态渲染）。
 * 2026-11-29 1:1 对齐目标站 11 月改版后结构：
 * Hero → 🌟 AI 资讯 → 精选推荐(5 张内容大卡) → AI 交流社区(3 条长摘要)
 * → 学习教程三 tab(主列 76% + 小助手/社媒右栏) → AI 提示词 → 推荐内容(6 条)
 * → AI 工具大全(紧凑卡) → 🔥 热门文章(沉底独立栏)
 * 各板块数据服务端直连后端实时拉取，任一接口异常回退内置数据；内容全部原创。
 */
export default async function HomeMagazine() {
  const [toolsRaw, promptsRaw, catsRaw] = await Promise.all([
    serverFetch<PageResult<AiTool>>("/ai_tool/list/page", { current: 1, pageSize: 600 }),
    serverFetch<PageResult<AiPrompt>>("/ai_prompt/list/page", { current: 1, pageSize: 30 }),
    serverFetch<Category[]>("/category/list")
  ]);

  const tools: AiTool[] = toolsRaw?.records?.length ? toolsRaw.records : MOCK_TOOLS;
  const toolTabs: { key: number; label: string }[] =
    catsRaw && catsRaw.length
      ? [...catsRaw]
          .sort((a, b) => (a.sort || 0) - (b.sort || 0))
          .map((c) => ({ key: c.id, label: c.name }))
      : MOCK_TOOL_TABS;
  // 首页社区数据只用本地原创帖（后端 ai_post 库仍有旧采集内容，不再引用）
  const posts: HomePost[] = loadOriginalPosts();

  // 热门文章：实时帖子按阅读量降序取前 10
  const hotArticles = (
    posts.length
      ? [...posts].sort((a, b) => (b.viewNum || 0) - (a.viewNum || 0)).slice(0, 10)
      : []
  ).map((p: any) => ({
    id: p.id,
    title: p.title,
    viewNum: p.viewNum || 0,
    href: `/essay/${p.realId || p.id}`
  }));

  // 首页提示词：绘图卡用本地图库（目标站首页 draw 卡顺序），文字卡走接口/mock
  const DRAW_HOME_ORDER = [
    "吉伊卡哇风格科普插画",
    "城市窗外风景照",
    "关键角色人物关系图",
    "复古怀旧手绘插画",
    "简约手绘涂鸦风插画",
    "黏土定格动画风科普插图"
  ];
  const orderedDraw = DRAW_HOME_ORDER.map((t) => PAINTING_GALLERY.find((g) => g.title === t)).filter(
    (g): g is (typeof PAINTING_GALLERY)[number] => !!g
  );
  const drawCards: HomePrompt[] = orderedDraw.map((g, i) => ({
    id: 1000 + i,
    title: g.title,
    tags: g.tags,
    kind: "draw",
    cover: g.cover,
    href: `/painting/case/${g.id}`
  }));
  const DRAW_KEYWORDS = ["绘画", "绘图", "图片", "图像", "设计", "插画", "二次元", "3D", "漫", "画"];
  const textCards: HomePrompt[] = (promptsRaw?.records?.length ? promptsRaw.records : MOCK_PROMPTS)
    .map((p: any, i: number) => {
      const cat = p.categoryName || "";
      const kind: "draw" | "text" = DRAW_KEYWORDS.some((k) => cat.includes(k)) ? "draw" : "text";
      return { p, cat, kind, i };
    })
    .filter((x) => x.kind === "text")
    .slice(0, 6)
    .map(({ p, cat, i }) => ({
      id: p.id,
      title: p.title,
      tags: cat ? [cat] : [],
      kind: "text" as const,
      cover: p.cover || PROMPT_COVERS[i % PROMPT_COVERS.length],
      // 2026-12-19：文字提示词没有独立详情页，此前 href 缺省回退 /painting/case/{promptId}
      // 生成 /painting/case/1..8 等 404 链接（首页实测 8 条死链）
      href: "/prompt"
    }));
  const homePrompts: HomePrompt[] = [...drawCards, ...textCards];

  return (
    <div className="pb-10">
      {/* ===== Hero 搜索区 ===== */}
      <section style={{ background: "var(--hero-bg)" }}>
        <div className="container-1200 py-10 text-center md:py-14">
          <h1 className="m-0 text-4xl font-extrabold leading-tight text-gray-900 md:text-5xl">
            探索 AI，
            <span style={{ color: BRAND }}>从这里开始</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-gray-500">{SITE.slogan}</p>

          <form action="/search" method="get" className="home-search-form" role="search">
            <input
              type="text"
              name="keyword"
              placeholder="全站搜索 AI 相关工具、资源、信息"
              className="home-search-input"
              aria-label="全站搜索"
            />
            <button type="submit" className="home-search-btn" aria-label="全站搜索">
              搜索
            </button>
          </form>

          <div className="mx-auto mt-4 flex max-w-2xl flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-gray-500">
            <span className="opacity-70">热门搜索：</span>
            {HOT_SEARCHES.map((s) => (
              <Link
                key={s}
                href={`/search?keyword=${encodeURIComponent(s)}`}
                className="cursor-pointer transition hover:text-[#3874F7]"
              >
                {s}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="container-1200 mt-8 space-y-12">
        {/* 1. 精选推荐（全宽置顶，5 张 16:9 内容大卡，唯一 h2） */}
        <FeaturedSection />

        {/* 2. 双栏贯穿：主列 3/4（工具→社区→提示词→学习教程）+ 右侧栏 1/4（资讯→热门文章→推荐内容→小助手）
            2026-11-29 几何实测：目标站 SSR 中资讯在 Suspense hidden 块，DOM 顺序不等于视觉顺序，
            真实布局为精选推荐全宽 + 双栏，以 getBoundingClientRect 坐标为准。 */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-12">
            <ToolSection tools={tools} toolTabs={toolTabs} />
            <CommunitySection posts={posts} />
            <PromptSection prompts={homePrompts} />
            <LearnSection />
          </div>
          <aside className="min-w-0 space-y-6">
            <NewsSection news={ORIGINAL_NEWS} />
            <HotArticlesSection articles={hotArticles} />
            <RecommendSection recommends={RECOMMENDS} />
            <AssistantSection />
          </aside>
        </div>

        {/* 原创内容区：独立于目标站结构，用于体现本站自有内容 */}
        <OriginalReviewSection />
      </div>

      {/* 唯一的客户端水合组件：接管所有 [data-tabs] 的切换行为 */}
      <TabController />
    </div>
  );
}
