import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "关于本站",
  description: `${SITE.name} 是什么、内容如何生产、编辑方针与纠错渠道。`,
  alternates: { canonical: "/about" }
};

const H2 = { fontSize: 20, fontWeight: 700, marginTop: 32, marginBottom: 12, color: "#111827" } as const;
const P = { color: "#374151", marginBottom: 10, fontSize: 15 } as const;
const LI = { color: "#374151", marginBottom: 6, fontSize: 15 } as const;

export default function AboutPage() {
  return (
    <article
      className="container-1200"
      style={{ maxWidth: 820, margin: "0 auto", padding: "48px 16px 64px", lineHeight: 1.9 }}
    >
      <h1 style={{ fontSize: 30, fontWeight: 800, marginBottom: 12, color: "#111827" }}>
        关于 {SITE.name}
      </h1>
      <p style={P}>{SITE.slogan}</p>
      <p style={P}>
        {SITE.name} 是一个面向中文用户的 AI 工具与学习资源目录。我们把分散在各处的 AI
        产品、提示词案例、教程与社区讨论整理成可检索的结构，帮助你更快判断一个工具「能做什么、适合谁、值不值得试」。
      </p>

      <h2 style={H2}>我们提供什么</h2>
      <ul style={{ paddingLeft: 22, margin: "0 0 8px" }}>
        <li style={LI}>AI 工具目录：按场景与类型分类，收录官网地址、功能简介与适用人群。</li>
        <li style={LI}>AI 提示词与案例：整理可直接复用的绘图、写作与办公提示词。</li>
        <li style={LI}>知识库与学习资源：从入门概念到实战流程的系统化内容。</li>
        <li style={LI}>原创评测：本站编辑实际使用后撰写的实测记录与对比，见 <Link href="/review" style={{ color: "#3874F7" }}>原创评测</Link>。</li>
        <li style={LI}>社区交流：用户分享使用经验、提问与反馈。</li>
      </ul>

      <h2 style={H2}>内容是怎么来的</h2>
      <p style={P}>
        站内内容分为三类，来源与处理方式不同：
      </p>
      <ul style={{ paddingLeft: 22, margin: "0 0 8px" }}>
        <li style={LI}>
          <b>工具基础信息</b>：名称、官网地址、分类与一句话简介，来自产品官网、官方文档等公开渠道，由编辑核对后录入。这类信息属于事实性描述，会随产品更新而调整。
        </li>
        <li style={LI}>
          <b>编辑整理内容</b>：分类说明、使用场景归纳、提示词结构与参数解释，由本站编辑根据实际使用整理撰写。
        </li>
        <li style={LI}>
          <b>原创评测</b>：由编辑实际使用后撰写，包含测试方法、可复现的步骤、遇到的问题与结论。我们不会为厂商撰写软文，也不接受以付费排名换取收录位置。
        </li>
      </ul>

      <h2 style={H2}>编辑方针</h2>
      <ul style={{ paddingLeft: 22, margin: "0 0 8px" }}>
        <li style={LI}>不编造跑分、价格、配额等可核验的数据；涉及价格与额度时以官网为准，并提示可能变动。</li>
        <li style={LI}>评测结论必须来自实际使用，注明测试条件与局限，不用「最强」「第一」等无法验证的绝对化表述。</li>
        <li style={LI}>商业合作内容会明确标注，且与合作方无关的评价不受影响。</li>
        <li style={LI}>发现错误及时更正，并在页面标注更新时间。</li>
      </ul>

      <h2 style={H2}>纠错与内容下架</h2>
      <p style={P}>
        如果你发现工具信息有误、链接失效，或认为站内内容侵犯了你的权益，请发送邮件至{" "}
        <a href="mailto:bd@toolly.cc" style={{ color: "#3874F7" }}>
          bd@toolly.cc
        </a>
        ，并附上页面链接与具体说明。我们会在核实后更正或删除，处理时限见{" "}
        <Link href="/contact" style={{ color: "#3874F7" }}>
          联系我们
        </Link>
        。
      </p>

      <h2 style={H2}>广告与独立性</h2>
      <p style={P}>
        本站通过展示广告维持服务器与内容制作成本。广告由广告平台投放，与编辑内容相互独立；我们不出售编辑推荐位，也不会因为广告合作而修改评测结论。个人信息与 Cookie 的使用方式见{" "}
        <Link href="/privacy" style={{ color: "#3874F7" }}>
          隐私政策
        </Link>
        ，使用本站服务需遵守{" "}
        <Link href="/terms" style={{ color: "#3874F7" }}>
          服务条款
        </Link>
        。
      </p>

      <h2 style={H2}>商务合作</h2>
      <p style={P}>
        资源互换、工具收录与内容合作请联系：
        <a href="mailto:bd@toolly.cc" style={{ color: "#3874F7" }}>
          bd@toolly.cc
        </a>
      </p>

      <h2 style={H2}>资质与备案</h2>
      <p style={P}>
        增值电信业务经营许可证查询：
        <a
          href="https://beian.miit.gov.cn/"
          target="_blank"
          rel="noreferrer"
          style={{ color: "#3874F7" }}
        >
          beian.miit.gov.cn
        </a>
      </p>
    </article>
  );
}
