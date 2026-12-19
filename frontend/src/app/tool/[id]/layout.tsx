import type { Metadata } from "next";
import { serverGet } from "@/lib/server-api";
import { TOOL_NUM_IDS } from "@/lib/toolRealIds";
import { SITE } from "@/config/site";
import { TOOL_REAL_IDS } from "@/lib/toolRealIds";
import { getEditorial } from "@/lib/toolEditorial";
import fs from "fs";
import path from "path";

/** 2026-11-30：新增 4784 条目录数据的 SEO 回退（后端库无这些 id） */
async function getToolSEO(routeId: string): Promise<ToolSEO | null> {
  const fromApi = await serverGet<ToolSEO>(`/ai_tool/get`, { id: resolveId(routeId) });
  if (fromApi?.name) return fromApi;
  if (/^\d{19}$/.test(routeId)) {
    try {
      const arr = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "tools-full.json"), "utf8")) as
        Array<{ realId?: string; name: string; description: string; tags: string[]; logo: string }>;
      const hit = arr.find((t) => t.realId === routeId);
      // 标记来源：这批 4784 条目录是对标站同批数据，只有一句话简介，属重复/薄内容，
      // 由 generateMetadata 统一 noindex；本站后端维护的 589 条不受影响。
      if (hit) return { name: hit.name, description: hit.description, tags: hit.tags, logo: hit.logo, cloned: true };
    } catch { /* 数据缺失则兜底 */ }
  }
  return null;
}

// 目标站真实 19 位 id → 本站数字 id 取数；对外 slug 仍用 URL 传入值（SEO 可对照目标站）
function resolveId(routeId: string): string {
  return /^\d{19}$/.test(routeId) ? (TOOL_NUM_IDS[routeId] || "0") : routeId;
}

interface ToolSEO {
  id?: string | number;
  name?: string;
  description?: string;
  tags?: string[];
  logo?: string;
  website?: string;
  /** true = 来自对标站同批目录（tools-full.json），非本站维护 */
  cloned?: boolean;
}

export async function generateMetadata({
  params
}: {
  params: { id: string };
}): Promise<Metadata> {
  const tool = await getToolSEO(params.id);
  if (!tool || !tool.name) {
    // 2026-12-19：不存在的工具页不再输出可索引的 200 通用页；配合 page 的 notFound()
    return {
      title: "工具不存在",
      description: `该工具不存在或已下线——${SITE.name}。`,
      robots: { index: false, follow: true }
    };
  }
  const rawDesc = (tool.description || "").trim().replace(/[。.\s]+$/, "");
  // 简介已自带工具名时不重复「名称——名称是…」
  const desc = rawDesc.includes(tool.name)
    ? `${rawDesc}，功能、特点与使用方式，尽在 ${SITE.name}。`
    : `${tool.name}——${rawDesc} 功能、特点与使用方式，尽在 ${SITE.name}。`;
  // 2026-12-19：同一工具存在 /tool/{数字id}（sitemap 收录）与 /tool/{19位id}（站内链接）
  // 两个可访问 URL，内容完全相同且各自 canonical 自指 → Google 判重复内容、权重分散。
  // 统一以 19 位 id 为规范 URL（站内链接已大量使用），数字 id 页 canonical 指向对应 19 位。
  const canonicalId = /^\d{19}$/.test(params.id) ? params.id : (TOOL_REAL_IDS[params.id] || params.id);
  const slug = params.id; // OG url 仍用实际访问 URL
  // 有本站原创解读时，用解读摘要做 description：信息量更大，也更适合被搜索摘要引用
  const editorial = getEditorial(resolveId(params.id));
  const finalDesc = editorial ? `${tool.name}：${editorial.summary}`.slice(0, 160) : desc;
  return {
    // 标题含「功能/使用指南」提升 SERP 点击（此前仅「名称｜toolly」过素）
    title: editorial ? `${tool.name}怎么用？功能、成本与替代方案` : `${tool.name} - AI工具功能、特点与使用指南`,
    description: finalDesc,
    keywords: [tool.name, ...(tool.tags || []), "AI工具", SITE.name],
    alternates: { canonical: `/tool/${canonicalId}` },
    // 2026-12-06：对标站同批克隆来的目录页先移出索引，避免「复制内容/低价值内容」；
    // 页面仍可正常访问与站内跳转，等补上本站原创简介后把 cloned 标记去掉即可恢复。
    // 2026-12-07：已补本站原创解读的页面即使来自克隆目录也恢复收录。
    ...(tool.cloned && !editorial ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: `${tool.name}｜${SITE.name}`,
      description: finalDesc,
      url: `/tool/${slug}`,
      type: "article"
    }
  };
}

export default async function ToolDetailLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const tool = await getToolSEO(params.id);
  const slug = params.id;
  const editorial = getEditorial(resolveId(params.id));
  const jsonLd =
    tool && tool.name
      ? {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "首页", item: `https://${SITE.domain}/` },
                { "@type": "ListItem", position: 2, name: "AI工具", item: `https://${SITE.domain}/tool` },
                { "@type": "ListItem", position: 3, name: tool.name, item: `https://${SITE.domain}/tool/${slug}` }
              ]
            },
            {
              "@type": "SoftwareApplication",
              name: tool.name,
              description: editorial?.summary || tool.description || "",
              applicationCategory: "AIApplication",
              url: `https://${SITE.domain}/tool/${slug}`,
              ...(tool.logo ? { image: tool.logo } : {}),
              ...(tool.website ? { sameAs: tool.website } : {})
            },
            // 有原创解读时补 Article + FAQPage：前者标注内容来源与更新时间，
            // 后者让问答有机会直接出现在搜索结果里。
            ...(editorial
              ? [
                  {
                    "@type": "Article",
                    headline: `${tool.name}深度解读`,
                    description: editorial.summary,
                    dateModified: editorial.updated,
                    datePublished: editorial.updated,
                    inLanguage: "zh-CN",
                    mainEntityOfPage: `https://${SITE.domain}/tool/${slug}`,
                    author: { "@type": "Organization", name: SITE.name },
                    publisher: {
                      "@type": "Organization",
                      name: SITE.name,
                      logo: { "@type": "ImageObject", url: `https://${SITE.domain}/icon.svg` }
                    }
                  },
                  {
                    "@type": "FAQPage",
                    mainEntity: editorial.faq.map((f) => ({
                      "@type": "Question",
                      name: f.q,
                      acceptedAnswer: { "@type": "Answer", text: f.a }
                    }))
                  }
                ]
              : [])
          ]
        }
      : null;
  return (
    <>
      {children}
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
    </>
  );
}
