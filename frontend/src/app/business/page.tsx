import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/config/site";
import { MONETIZATION } from "@/config/monetization";

export const metadata: Metadata = {
  title: "商务合作：广告位、工具收录与内容合作",
  description: `${SITE.name} 面向 AI 工具与开发者人群，提供首页推荐位、工具详情页展示位、内容合作与工具收录。按位置与周期报价，邮件索取刊例。`,
  keywords: ["AI工具导航广告", "工具收录", "商务合作", "广告投放", "内容合作"],
  alternates: { canonical: "/business" }
};

const PLACEMENTS = [
  {
    name: "首页侧栏推荐位",
    spot: "首页右栏，与资讯、热门文章同屏",
    desc: "固定卡片位，展示品牌名、一句话卖点与跳转链接。适合新品发布、活动引流。",
    fit: "品牌曝光 + 直接点击"
  },
  {
    name: "工具详情页展示位",
    spot: "工具信息卡下方，正文之前",
    desc: "出现在与你产品同类的工具页面上，用户正在做选型比较，转化意图最强。",
    fit: "同类替代、精准获客"
  },
  {
    name: "内容合作 / 深度评测",
    spot: "评测频道与工具深度解读区",
    desc: "按「功能拆解 + 适用人群 + 成本 + 替代方案」的结构写一篇独立评测，标注合作属性。",
    fit: "长尾搜索 + 可信背书"
  },
  {
    name: "工具收录与资料修正",
    spot: "工具库条目",
    desc: "提交新工具、认领已有条目、修正简介与截图。基础收录免费，加急与优先展示另行报价。",
    fit: "基础曝光"
  }
];

const STEPS = [
  "邮件说明产品、目标人群与预算区间",
  "我们回复可用位置、档期与刊例",
  "确认排期并支付，素材由你提供或我们代做",
  "上线后提供展示与点击数据，按周同步"
];

export default function BusinessPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "商务合作",
    url: `https://${SITE.domain}/business`,
    inLanguage: "zh-CN",
    about: {
      "@type": "Service",
      name: "AI 工具站广告与内容合作",
      provider: { "@type": "Organization", name: SITE.name, url: `https://${SITE.domain}/` },
      areaServed: "CN",
      serviceType: ["展示广告", "内容合作", "工具收录"]
    }
  };

  return (
    <main className="business-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="picks-crumb" aria-label="面包屑">
        <Link href="/">首页</Link>
        <span>/</span>
        <span>商务合作</span>
      </nav>

      <header className="business-head">
        <h1>商务合作</h1>
        <p>
          {SITE.name} 是一个 AI 工具导航与内容站，读者主要是正在选型 AI 工具的产品、运营、设计与开发者。
          我们只接与 AI 工具、效率软件、开发者服务相关的合作，不接受博彩、金融借贷、医疗夸大宣传类内容。
        </p>
      </header>

      <section className="business-block" aria-labelledby="placements">
        <h2 id="placements">可合作的位置</h2>
        <div className="business-grid">
          {PLACEMENTS.map((p) => (
            <article key={p.name} className="business-card">
              <h3>{p.name}</h3>
              <div className="business-spot">{p.spot}</div>
              <p>{p.desc}</p>
              <div className="business-fit">适合：{p.fit}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="business-block" aria-labelledby="process">
        <h2 id="process">合作流程</h2>
        <ol className="business-steps">
          {STEPS.map((s, i) => (
            <li key={s}>
              <span>{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
        <p className="business-note">
          刊例按位置、档期与展示周期报价，不公开统一价。所有展示位都会标注「推广 / 合作」字样，
          不做伪装成编辑内容的软文——这条比多接一单更重要。
        </p>
      </section>

      <section className="business-block business-contact" aria-labelledby="contact">
        <h2 id="contact">联系方式</h2>
        <p>
          商务邮箱：
          <a href={`mailto:${MONETIZATION.business.email}`}>{MONETIZATION.business.email}</a>
          {MONETIZATION.business.wechat ? (
            <>
              {" · "}微信：{MONETIZATION.business.wechat}
            </>
          ) : null}
        </p>
        <p className="business-note">
          一般 1 个工作日内回复。也可以在<Link href="/contact">联系页</Link>留言，
          或先看看我们的<Link href="/tool/picks">工具深度评测</Link>了解内容风格。
        </p>
      </section>
    </main>
  );
}
