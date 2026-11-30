import fs from "fs";
import path from "path";
import type { Metadata } from "next";
import { SITE } from "@/config/site";
import { ESSAY_ARTICLES, type EssayArticle } from "@/lib/essayArticles";
import EssayArticleDetail, { type PostDetail } from "./EssayArticleDetail";

// 详情全文在服务端 JSON（不进客户端 bundle）
type DetailMap = Record<string, PostDetail>;
let detailCache: DetailMap | null = null;
function getDetail(id: string): PostDetail {
  if (!detailCache) {
    try {
      const file = path.join(process.cwd(), "data", "post-details.json");
      detailCache = JSON.parse(fs.readFileSync(file, "utf-8")) as DetailMap;
    } catch { detailCache = {}; }
  }
  return detailCache[id] || {};
}

// 社区帖详情：/essay 信息流卡片指向帖子 id，全文在服务端 JSON
// essay-community-posts.json（920 条）。2026-11-30 起内容全部为原创生成。
let communityCache: Record<string, EssayArticle> | null = null;
function getCommunityPost(id: string): EssayArticle | undefined {
  if (!communityCache) {
    try {
      const file = path.join(process.cwd(), "data", "essay-community-posts.json");
      communityCache = JSON.parse(fs.readFileSync(file, "utf-8")) as Record<string, EssayArticle>;
    } catch { communityCache = {}; }
  }
  return communityCache[id];
}

// /essay 详情页：先查文章库（现为空），再查 920 条原创社区帖（EssayArticle 兼容形状）。
// 2026-11-30：文章内容全部原创，id 与原采集数据不同，详情统一走社区帖数据。
function findArticle(id: string) {
  return ESSAY_ARTICLES.find((a) => String(a.id) === String(id)) || getCommunityPost(id);
}

export async function generateMetadata({
  params
}: {
  params: { id: string };
}): Promise<Metadata> {
  const article = findArticle(params.id);
  if (!article) {
    return {
      title: `文章未找到｜${SITE.name}`,
      description: `该 AI 文章不存在或已下线——${SITE.name}。`
    };
  }
  const summary = article.description.replace(/\s+/g, " ").slice(0, 120);
  return {
    title: `${article.title}｜${SITE.name}`,
    description: summary,
    alternates: { canonical: `/essay/${params.id}` },
    openGraph: {
      title: `${article.title}｜${SITE.name}`,
      description: summary,
      url: `/essay/${params.id}`,
      type: "article"
    }
  };
}

export default async function Page({ params }: { params: { id: string } }) {
  const article = findArticle(params.id);

  if (!article) {
    return (
      <div style={{ maxWidth: 820, margin: "0 auto", padding: 60, textAlign: "center", color: "#9ca3af" }}>
        文章不存在或已下线
        <div style={{ marginTop: 16 }}>
          <a href="/essay" style={{ color: "#3874F7" }}>返回文章列表</a>
        </div>
      </div>
    );
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首页", item: `https://${SITE.domain}/` },
          { "@type": "ListItem", position: 2, name: "AI社区", item: `https://${SITE.domain}/essay` },
          { "@type": "ListItem", position: 3, name: article.title, item: `https://${SITE.domain}/essay/${params.id}` }
        ]
      },
      {
        "@type": "Article",
        headline: article.title,
        description: article.description.replace(/\s+/g, " ").slice(0, 160),
        url: `https://${SITE.domain}/essay/${params.id}`,
        datePublished: article.createTime ? new Date(article.createTime).toISOString() : undefined,
        keywords: article.tags.join(", ")
      }
    ]
  };

  return (
    <>
      <EssayArticleDetail article={article} detail={getDetail(params.id)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
