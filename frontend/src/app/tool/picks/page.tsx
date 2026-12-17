import type { Metadata } from "next";
import Link from "next/link";
import { EDITORIAL_LIST } from "@/lib/toolEditorial";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "AI 工具深度评测：能力边界、上手成本与替代方案",
  description: `收录 ${EDITORIAL_LIST.length} 款主流 AI 工具的深度评测，逐条说明它擅长什么、不适合什么、上手成本与同类替代方案，帮助你按真实需求选型，而不是看榜单排名。`,
  keywords: ["AI工具评测", "AI工具对比", "AI工具选型", "AI工具推荐"],
  alternates: { canonical: "/tool/picks" },
  openGraph: {
    title: `AI 工具深度评测｜${SITE.name}`,
    description: "逐条说明每款工具擅长什么、不适合什么、成本多少、有哪些替代方案。",
    url: "/tool/picks",
    type: "website"
  }
};

export default function ToolPicksPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首页", item: `https://${SITE.domain}/` },
          { "@type": "ListItem", position: 2, name: "AI工具", item: `https://${SITE.domain}/tool` },
          { "@type": "ListItem", position: 3, name: "深度评测", item: `https://${SITE.domain}/tool/picks` }
        ]
      },
      {
        "@type": "CollectionPage",
        name: "AI 工具深度评测",
        description: `收录 ${EDITORIAL_LIST.length} 款主流 AI 工具的能力边界、上手成本与替代方案。`,
        url: `https://${SITE.domain}/tool/picks`,
        inLanguage: "zh-CN",
        isPartOf: { "@type": "WebSite", name: SITE.name, url: `https://${SITE.domain}/` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: EDITORIAL_LIST.length,
          itemListElement: EDITORIAL_LIST.map((t, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: t.name,
            url: `https://${SITE.domain}/tool/${t.id}`
          }))
        }
      }
    ]
  };

  return (
    <main className="picks-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="picks-crumb" aria-label="面包屑">
        <Link href="/">首页</Link>
        <span>/</span>
        <Link href="/tool">AI 工具</Link>
        <span>/</span>
        <span>深度评测</span>
      </nav>

      <header className="picks-head">
        <h1>AI 工具深度评测</h1>
        <p className="picks-lead">
          这里不排榜单，只回答四个问题：这款工具擅长什么、不适合什么、上手要花多少成本、有没有更合适的替代品。
          每条评测都对应一个可访问的工具详情页，读完能直接判断要不要用。
        </p>
        <p className="picks-meta">
          共 {EDITORIAL_LIST.length} 款 · 内容由本站编辑基于官方文档与实机试用撰写 · 最近更新 2026-12-07
        </p>
      </header>

      <section className="picks-method" aria-labelledby="method-title">
        <h2 id="method-title">我们怎么评测</h2>
        <ol>
          <li>
            <strong>先读官方文档</strong>，确认能力范围、计费方式和商用条款，避免把宣传语当结论。
          </li>
          <li>
            <strong>再实机跑真实任务</strong>，用具体场景验证，比如让它读一份完整合同、改一个跨文件的重构。
          </li>
          <li>
            <strong>横向对比同类</strong>，明确「什么情况下该换另一个」，而不是笼统地说谁更强。
          </li>
          <li>
            <strong>标注更新日期与纠错入口</strong>，工具迭代快，过时信息欢迎通过联系页反馈。
          </li>
        </ol>
      </section>

      <div className="picks-grid">
        {EDITORIAL_LIST.map((t) => (
          <article key={t.id} className="picks-card">
            <div className="picks-card-top">
              <h2>
                <Link href={`/tool/${t.id}`}>{t.name}</Link>
              </h2>
              <span>{t.role}</span>
            </div>
            <p>{t.summary}</p>
            <div className="picks-card-facts">
              <div>
                <span>适合</span>
                {t.audience}
              </div>
              <div>
                <span>成本</span>
                {t.pricing}
              </div>
            </div>
            <Link className="picks-card-link" href={`/tool/${t.id}`}>
              查看完整解读 →
            </Link>
          </article>
        ))}
      </div>

      <p className="picks-foot">
        想按分类浏览全部工具？<Link href="/tool">返回 AI 工具大全</Link>。如果你发现某条评测与实际情况不符，
        欢迎通过<Link href="/contact">联系页</Link>告诉我们，核实后会更新并标注修订日期。
      </p>
    </main>
  );
}
