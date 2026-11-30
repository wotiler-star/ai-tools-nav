import NewsFeed from "@/components/NewsFeed";
import Link from "next/link";
import { AI_TOOLS, AI_POSTS } from "@/lib/mockData";
import { ORIGINAL_NEWS } from "@/lib/originalNews";
import type { NewsItem, AiTool, AiPost } from "@/types";
import fs from "fs";
import path from "path";

// 动态渲染：内容全部原创（20 条精选 + 200 条行业观察），服务端分页。
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

/** 读取原创资讯 JSON（220 条，不进客户端 bundle） */
function loadOriginalNews(): NewsItem[] {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), "data", "news-original.json"), "utf8");
    const rows = JSON.parse(raw) as Array<[string, string, string, number]>;
    return rows.map(([title, summary, createTime, viewNum], i) => ({
      id: 9201 + i,
      rank: 9001 + i,
      title,
      summary,
      content: summary,
      createTime,
      source: "toolly 编辑部",
      viewNum,
      hot: false
    }));
  } catch { return []; }
}

/**
 * AI 资讯列表 —— 页面结构/交互/样式对齐目标站，内容 100% 原创。
 * 首屏 20 条精选（ORIGINAL_NEWS）+ 200 条原创行业观察，共 220 条 / 11 页。
 */
export default async function NewsPage({
  searchParams
}: {
  searchParams?: { current?: string };
}) {
  const current = Math.max(1, Number(searchParams?.current) || 1);
  const all: NewsItem[] = [...ORIGINAL_NEWS, ...loadOriginalNews()];
  const totalPages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  const safePage = Math.min(current, totalPages);
  const news = all.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const tools: AiTool[] = AI_TOOLS;
  const posts: AiPost[] = AI_POSTS;

  const pageHref = (p: number) => (p <= 1 ? "/news" : `/news?current=${p}`);

  return (
    <>
      <NewsFeed news={news} tools={tools} posts={posts} />
      {totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 6,
          flexWrap: "wrap", padding: "0 16px 48px" }}>
          <Link href={pageHref(Math.max(1, safePage - 1))} aria-disabled={safePage <= 1}
            style={{ minWidth: 32, height: 32, display: "inline-flex", alignItems: "center", justifyContent: "center",
              border: "1px solid #e2e8f0", borderRadius: 6, color: safePage <= 1 ? "#cbd5e1" : "#475569", textDecoration: "none",
              pointerEvents: safePage <= 1 ? "none" : "auto" }}>‹</Link>
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 2)
            .map((p, idx, arr) => (
              <span key={p} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                {idx > 0 && p - arr[idx - 1] > 1 && <span style={{ color: "#94a3b8" }}>…</span>}
                <Link href={pageHref(p)}
                  style={{ minWidth: 32, height: 32, display: "inline-flex", alignItems: "center", justifyContent: "center",
                    padding: "0 8px", border: `1px solid ${p === safePage ? "#1677ff" : "#e2e8f0"}`, borderRadius: 6,
                    background: p === safePage ? "#1677ff" : "#fff", color: p === safePage ? "#fff" : "#475569",
                    fontSize: 13, textDecoration: "none" }}>{p}</Link>
              </span>
            ))}
          <Link href={pageHref(Math.min(totalPages, safePage + 1))} aria-disabled={safePage >= totalPages}
            style={{ minWidth: 32, height: 32, display: "inline-flex", alignItems: "center", justifyContent: "center",
              border: "1px solid #e2e8f0", borderRadius: 6, color: safePage >= totalPages ? "#cbd5e1" : "#475569", textDecoration: "none",
              pointerEvents: safePage >= totalPages ? "none" : "auto" }}>›</Link>
          <span style={{ fontSize: 12, color: "#94a3b8", marginLeft: 8 }}>第 {safePage} / {totalPages} 页</span>
        </div>
      )}
    </>
  );
}
