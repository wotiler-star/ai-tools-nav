import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { serverFetch, type PageResult } from "@/lib/serverApi";
import { SITE } from "@/config/site";
import type { NewsItem } from "@/types";
import { ORIGINAL_NEWS, loadOriginalNewsJson } from "@/lib/originalNews";
import NewsDetail from "./NewsDetail";

interface Props {
  params: { id: string };
}

// 单次请求内复用同一份后端列表，generateMetadata 与 Page 只取一次
const getNews = cache(async () => {
  const raw = await serverFetch<PageResult<any>>("/ai_news/list/page", {
    current: 1,
    pageSize: 50
  });
  return raw?.records || [];
});

function norm(raw: any, i: number): NewsItem {
  return {
    id: raw.id,
    rank: typeof raw.sort === "number" && raw.sort > 0 ? raw.sort : i + 1,
    title: raw.title,
    hot: !!raw.hot,
    content: raw.content,
    summary: raw.summary,
    createTime: raw.createTime,
    source: raw.source,
    viewNum: raw.viewNum
  };
}

/**
 * 2026-12-19：解析顺序 = 后端 /ai_news/list/page → ORIGINAL_NEWS(9001-9020)
 * → news-original.json(9201-9400)。/news 列表卡片链接的是原创 id，此前详情页
 * 只读后端 50 条，导致 220 张原创资讯卡片点开全部 404。
 */
async function findNews(id: number): Promise<{ item: NewsItem; related: NewsItem[] } | null> {
  const records = await getNews();
  const idx = records.findIndex((r) => r.id === id);
  if (idx >= 0) {
    const item = norm(records[idx], idx);
    const related: NewsItem[] = records
      .filter((_, i) => i !== idx)
      .slice(0, 5)
      .map((r, i) => norm(r, i));
    return { item, related };
  }
  const originals = [...ORIGINAL_NEWS, ...loadOriginalNewsJson()];
  const hit = originals.find((n) => n.id === id);
  if (!hit) return null;
  const related = originals.filter((n) => n.id !== id).slice(0, 5);
  return { item: hit, related };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findNews(Number(params.id));
  if (!found) notFound();
  const item = found.item;
  const source = item.source || SITE.name;
  const desc = `AI 行业动态：${item.title}。来源 ${source}，${SITE.name} 为你持续追踪最新 AI 资讯。`;
  return {
    title: item.title,
    description: desc,
    alternates: { canonical: `/news/${item.id}` },
    openGraph: {
      type: "article",
      title: item.title,
      description: desc,
      url: `https://${SITE.domain}/news/${item.id}`
    }
  };
}

export default async function Page({ params }: Props) {
  const found = await findNews(Number(params.id));
  if (!found) notFound();
  const { item, related } = found;

  const source = item.source || SITE.name;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: item.title,
    description: `AI 行业动态：${item.title}`,
    datePublished: String(item.createTime || "").slice(0, 10) || new Date().toISOString().slice(0, 10),
    author: { "@type": "Organization", name: source },
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      logo: { "@type": "ImageObject", url: `https://${SITE.domain}/icon.svg` }
    },
    mainEntityOfPage: `https://${SITE.domain}/news/${item.id}`
  };

  return (
    <>
      <NewsDetail item={item} related={related} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
