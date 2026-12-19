import fs from "fs";
import path from "path";
import { SITE } from "@/config/site";
import { AI_NEWS } from "@/lib/mockData";
import { REVIEWS } from "@/lib/reviews";
import { ORIGINAL_NEWS, loadOriginalNewsJson } from "@/lib/originalNews";
import { TOOL_REAL_IDS } from "@/lib/toolRealIds";
import type { AiArticle, AiColumn, AiTool, BaseResponsePage, Category } from "@/types";

/**
 * sitemap 统一取数 / 渲染层（2026-12-03）
 *
 * 背景：原 sitemap.xml 把所有 1113 条 URL 塞进单个 183KB 文件。Google 的
 * sitemap 抓取器不带 Accept-Encoding，nginx gzip 帮不上忙；实测 Googlebot
 * 拿到的 body 只有 97~152KB（完整 183KB），XML 被截断 → GSC 判定「无法抓取」。
 *
 * 方案：改为标准 sitemapindex + 多个小分片，每片 <= 200 条、约 20KB，
 * 即使跨境链路丢包也不会被超时截断。所有分片共用一份内存缓存，避免
 * 每个分片请求都重打后端接口。
 */

/** 容器内网直连后端（同属 ainav-net），不经 nginx 回环 */
const INTERNAL_API = process.env.SITEMAP_API_BASE || "http://backend:8123/api";

/** 单个数据源最多翻多少页，防止异常分页把 sitemap 拖垮 */
const MAX_PAGES = 20;
/** 单个分片最多多少条 URL（约 20KB 未压缩，远低于抓取截断阈值） */
const CHUNK_SIZE = 200;
/** 内存缓存时长：30 分钟内所有分片复用同一份数据 */
const CACHE_TTL_MS = 30 * 60 * 1000;

export interface SitemapEntry {
  loc: string;
  lastmod?: string;
}

export interface SitemapData {
  /** 分片顺序，索引按此顺序输出 */
  order: string[];
  groups: Record<string, SitemapEntry[]>;
  today: string;
}

/**
 * 2026-12-19：/essay 详情页数据源是本地原创社区帖 data/essay-community-posts.json
 * （19 位 id，920 条）；此前 essay 分片却拿后端 /ai_post/list/page 的数字 id
 * 拼 /essay/17 这类 URL，与详情页数据源不一致——那些 URL 全是空壳软 404
 * （现改真 404），等于 sitemap 里 25 条失效链接、真实 920 篇原创帖全没进 sitemap。
 * 改为直接读取本地社区帖（与详情页同一数据源），lastmod 用 createTime。
 */
interface EssayLocalPost {
  id?: string;
  createTime?: number | string;
}

function loadEssayPosts(): Array<{ id: string; lastmod: string | null }> {
  try {
    const file = path.join(process.cwd(), "data", "essay-community-posts.json");
    const map = JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, EssayLocalPost>;
    const out: Array<{ id: string; lastmod: string | null }> = [];
    for (const [key, p] of Object.entries(map)) {
      const id = String(p.id || key);
      if (!id) continue;
      let lastmod: string | null = null;
      if (p.createTime !== undefined && p.createTime !== null) {
        const d = new Date(p.createTime);
        if (!Number.isNaN(d.getTime())) lastmod = d.toISOString().slice(0, 10);
      }
      out.push({ id, lastmod });
    }
    return out;
  } catch {
    return [];
  }
}

/** AiTool 的 sitemap 轻量视图：只用真实更新时间，避免全站每天伪刷新 lastmod */
interface AiToolLite extends AiTool {
  updateTime?: string;
}

const XML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;"
};

function esc(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) => XML_ESCAPES[c]);
}

/** 只接受 http(s) 绝对地址，且必须是本站域名，避免把脏数据写进 sitemap */
function safeUrl(base: string, path: string): string | null {
  try {
    const u = new URL(path, base);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (u.host !== new URL(base).host) return null;
    return u.toString();
  } catch {
    return null;
  }
}

function toEntry(base: string, path: string, lastmod?: string): SitemapEntry | null {
  const loc = safeUrl(base, path);
  if (!loc) return null;
  return lastmod ? { loc, lastmod } : { loc };
}

async function getJSON<T>(path: string, params: Record<string, unknown>): Promise<T | null> {
  const usp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") usp.append(k, String(v));
  });
  const url = `${INTERNAL_API}${path}?${usp.toString()}`;
  try {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(8000)
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { code?: number };
    if (json?.code !== undefined && json.code !== 0) return null;
    return json as T;
  } catch {
    return null;
  }
}

/** 翻页拉全量；任一页失败即停止，返回已拿到的数据 */
async function fetchAll<T>(
  path: string,
  extra: Record<string, unknown> = {},
  pageSize = 200
): Promise<T[]> {
  const out: T[] = [];
  for (let current = 1; current <= MAX_PAGES; current++) {
    const res = await getJSON<BaseResponsePage<T>>(path, { current, pageSize, ...extra });
    const records = res?.data?.records;
    const total = res?.data?.total;
    if (!Array.isArray(records) || records.length === 0) break;
    out.push(...records);
    if (typeof total === "number" && out.length >= total) break;
  }
  return out;
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

async function build(): Promise<SitemapData> {
  const base = `https://${SITE.domain}`;
  const today = new Date().toISOString().slice(0, 10);

  // 静态入口页
  const staticPaths: Array<[string, string]> = [
    ["/", "daily"],
    ["/tool", "daily"],
    ["/essay", "daily"],
    ["/painting", "weekly"],
    ["/painting/promptGenerator", "weekly"],
    ["/prompt", "weekly"],
    ["/news", "daily"],
    ["/mcp", "weekly"],
    ["/dsh-plugin", "weekly"],
    ["/skills", "weekly"],
    ["/resource/learn", "weekly"],
    ["/resource/course", "weekly"],
    ["/resource/encyclopedia", "weekly"],
    ["/library", "weekly"],
    // 2026-12-06：补原创内容与站点信任页，AdSense / E-E-A-T 都要求这些入口可发现
    ["/review", "weekly"],
    // 2026-12-07：工具深度评测聚合页，原创内容枢纽，链接到全部已补解读的工具页
    ["/tool/picks", "weekly"],
    ["/about", "monthly"],
    // 2026-12-07：商务合作承接页（变现链路：内容→私域→广告位）
    ["/business", "monthly"],
    ["/contact", "monthly"],
    ["/privacy", "yearly"],
    ["/terms", "yearly"]
  ];

  // 5 个数据源并行，总耗时 ≈ 最慢单源
  const [tools, columns, articles, catRes] = await Promise.all([
    fetchAll<AiToolLite>("/ai_tool/list/page"),
    fetchAll<AiColumn>("/ai_column/list"),
    fetchAll<AiArticle>("/ai_column/article/list"),
    getJSON<{ code: number; data: Category[] }>("/category/list", {})
  ]);

  const pages: SitemapEntry[] = [];
  for (const [path, freq] of staticPaths) {
    // freq 仅用于排序权重参考，输出只保留 loc/lastmod，压缩体积
    void freq;
    const e = toEntry(base, path, today);
    if (e) pages.push(e);
  }
  for (const c of catRes?.data ?? []) {
    const e = toEntry(base, `/category/${c.id}`, today);
    if (e) pages.push(e);
  }
  for (const n of AI_NEWS) {
    const e = toEntry(base, `/news/${n.id}`, today);
    if (e) pages.push(e);
  }
  // 原创评测：本站自有内容，优先级高于聚合页
  for (const r of REVIEWS) {
    const e = toEntry(base, `/review/${r.slug}`, r.date || today);
    if (e) pages.push(e);
  }

  const toolEntries: SitemapEntry[] = [];
  for (const t of tools) {
    // 这里只收录后端维护的 589 条工具；tools-full.json 里 4784 条对标站同批目录
    // 已在 tool/[id]/layout.tsx 标记 noindex，不写入 sitemap，避免抓取浪费。
    // lastmod 用真实 updateTime（缺失回退 today），避免每天伪刷新诱导 Google 无效重抓
    // 2026-12-19：canonical 规范 URL 用 19 位 id（与 ToolCard/NewsFeed 站内链接一致），
    // 无映射的工具保持数字 id，避免同一工具两套 URL 被判重复内容。
    const canonicalId = TOOL_REAL_IDS[String(t.id)] || t.id;
    const e = toEntry(base, `/tool/${canonicalId}`, t.updateTime ? String(t.updateTime).slice(0, 10) : today);
    if (e) toolEntries.push(e);
  }

  const libraryEntries: SitemapEntry[] = [];
  for (const c of columns) {
    if (c.status !== undefined && c.status !== 1) continue;
    const e = toEntry(
      base,
      `/library/${c.id}`,
      c.createTime ? String(c.createTime).slice(0, 10) : today
    );
    if (e) libraryEntries.push(e);
  }
  for (const a of articles) {
    if (a.status !== undefined && a.status !== 1) continue;
    if (!a.columnId) continue;
    const e = toEntry(
      base,
      `/library/${a.columnId}/${a.id}`,
      a.createTime ? String(a.createTime).slice(0, 10) : today
    );
    if (e) libraryEntries.push(e);
  }

  const essayEntries: SitemapEntry[] = [];
  for (const p of loadEssayPosts()) {
    const e = toEntry(base, `/essay/${p.id}`, p.lastmod || today);
    if (e) essayEntries.push(e);
  }

  // 2026-12-19：220 篇原创新闻（/news 列表 9001-9020 精选 + 9201-9400 行业观察）
  // 详情页已可解析，补入 sitemap（此前 sitemap 只有 AI_NEWS 20 条，原创 220 篇全缺席）
  const newsEntries: SitemapEntry[] = [];
  for (const n of [...ORIGINAL_NEWS, ...loadOriginalNewsJson()]) {
    const e = toEntry(base, `/news/${n.id}`, n.createTime ? String(n.createTime).slice(0, 10) : today);
    if (e) newsEntries.push(e);
  }

  const groups: Record<string, SitemapEntry[]> = { pages };
  const order: string[] = ["pages"];

  chunk(toolEntries, CHUNK_SIZE).forEach((part, i) => {
    const name = `tools-${i + 1}`;
    groups[name] = part;
    order.push(name);
  });
  chunk(libraryEntries, CHUNK_SIZE).forEach((part, i) => {
    const name = `library-${i + 1}`;
    groups[name] = part;
    order.push(name);
  });
  // 920 条原创帖按 200/片拆分（与 tools/library 同样每片 <20KB，防跨境截断）
  chunk(essayEntries, CHUNK_SIZE).forEach((part, i) => {
    const name = `essay-${i + 1}`;
    groups[name] = part;
    order.push(name);
  });
  chunk(newsEntries, CHUNK_SIZE).forEach((part, i) => {
    const name = `news-${i + 1}`;
    groups[name] = part;
    order.push(name);
  });

  return { order, groups, today };
}

let cached: { expires: number; data: SitemapData } | null = null;
let inflight: Promise<SitemapData> | null = null;

/** 取全部分片；失败时回退到上一份成功缓存，绝不返回空白 sitemap */
export async function getSitemapData(): Promise<SitemapData> {
  if (cached && Date.now() < cached.expires) return cached.data;
  if (!inflight) {
    inflight = build()
      .then((data) => {
        cached = { data, expires: Date.now() + CACHE_TTL_MS };
        return data;
      })
      .finally(() => {
        inflight = null;
      });
  }
  try {
    return await inflight;
  } catch {
    if (cached) return cached.data;
    // 后端完全不可用时至少输出静态入口，保证 sitemap 永远是可解析的 XML
    const fallback: SitemapData = {
      order: ["pages"],
      groups: { pages: [toEntry(`https://${SITE.domain}`, "/", new Date().toISOString().slice(0, 10))!] },
      today: new Date().toISOString().slice(0, 10)
    };
    return fallback;
  }
}

/** 输出单个 urlset 分片 */
export function renderUrlset(entries: SitemapEntry[]): string {
  const body = entries
    .map((e) => {
      let s = "  <url>\n";
      s += `    <loc>${esc(e.loc)}</loc>\n`;
      if (e.lastmod) s += `    <lastmod>${esc(e.lastmod)}</lastmod>\n`;
      s += "  </url>";
      return s;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`;
}

/** 输出 sitemapindex，列出所有子分片 */
export function renderIndex(data: SitemapData): string {
  const base = `https://${SITE.domain}`;
  const body = data.order
    .map(
      (name) =>
        `  <sitemap>\n    <loc>${esc(`${base}/sitemap/${name}.xml`)}</loc>\n` +
        `    <lastmod>${esc(data.today)}</lastmod>\n  </sitemap>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>`;
}

/** 统一 XML 响应头：显式 Content-Length，避免分块传输被判不完整 */
export function xmlResponse(xml: string): Response {
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Content-Length": String(Buffer.byteLength(xml, "utf8")),
      "Cache-Control": "public, max-age=0, s-maxage=3600"
    }
  });
}
