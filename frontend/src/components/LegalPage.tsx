import Link from "next/link";

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

/**
 * 政策类页面统一版式（隐私政策 / 服务条款 / 联系我们）
 *
 * AdSense 审核要求站点具备可访问的隐私政策、服务条款与联系方式，
 * 且内容需与站点实际功能一致。这里用同一套排版保证可读性与一致性。
 */
export default function LegalPage({
  title,
  intro,
  updated,
  sections,
  contactEmail = "bd@toolly.cc"
}: {
  title: string;
  intro?: string;
  updated: string;
  sections: LegalSection[];
  contactEmail?: string;
}) {
  return (
    <article
      className="container-1200"
      style={{ maxWidth: 820, margin: "0 auto", padding: "48px 16px 64px", lineHeight: 1.9 }}
    >
      <h1 style={{ fontSize: 30, fontWeight: 800, marginBottom: 8, color: "#111827" }}>{title}</h1>
      <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 24 }}>最后更新：{updated}</p>
      {intro ? (
        <p style={{ fontSize: 15, color: "#374151", marginBottom: 8 }}>{intro}</p>
      ) : null}

      {sections.map((s) => (
        <section key={s.heading} style={{ marginTop: 28 }}>
          <h2 style={{ fontSize: 19, fontWeight: 700, marginBottom: 10, color: "#111827" }}>
            {s.heading}
          </h2>
          {s.paragraphs?.map((p, i) => (
            <p key={i} style={{ fontSize: 15, color: "#374151", marginBottom: 8 }}>
              {p}
            </p>
          ))}
          {s.bullets?.length ? (
            <ul style={{ margin: "4px 0 8px", paddingLeft: 22, color: "#374151", fontSize: 15 }}>
              {s.bullets.map((b, i) => (
                <li key={i} style={{ marginBottom: 4 }}>
                  {b}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}

      <section style={{ marginTop: 28 }}>
        <h2 style={{ fontSize: 19, fontWeight: 700, marginBottom: 10, color: "#111827" }}>联系我们</h2>
        <p style={{ fontSize: 15, color: "#374151" }}>
          如对本页面内容有任何疑问，可发送邮件至{" "}
          <a href={`mailto:${contactEmail}`} style={{ color: "#3874F7" }}>
            {contactEmail}
          </a>
          ，我们会在 3 个工作日内回复。也可查看{" "}
          <Link href="/contact" style={{ color: "#3874F7" }}>
            联系方式
          </Link>{" "}
          与{" "}
          <Link href="/about" style={{ color: "#3874F7" }}>
            关于本站
          </Link>
          。
        </p>
      </section>
    </article>
  );
}
