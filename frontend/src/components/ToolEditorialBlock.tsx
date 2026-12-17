import Link from "next/link";
import type { ToolEditorial } from "@/lib/toolEditorial";

/**
 * 工具页「本站原创解读」区块。
 *
 * 放在工具基本信息卡之后、相关推荐之前：
 * 先给答案（一句话定位 + 摘要），再给能力拆解与使用边界，最后给替代方案与常见问题。
 * 这段内容同时服务于读者、搜索引擎摘要和生成式引擎的引用。
 */
export default function ToolEditorialBlock({ data }: { data: ToolEditorial }) {
  return (
    <section className="tool-editorial" aria-labelledby="editorial-title">
      <div className="tool-editorial-head">
        <h2 id="editorial-title">深度解读</h2>
        <span className="tool-editorial-badge">本站原创</span>
      </div>

      <p className="tool-editorial-role">{data.role}</p>
      <p className="tool-editorial-summary">{data.summary}</p>

      {data.sections.map((s) => (
        <div key={s.h} className="tool-editorial-section">
          <h3>{s.h}</h3>
          {s.p.map((para) => (
            <p key={para.slice(0, 24)}>{para}</p>
          ))}
        </div>
      ))}

      <dl className="tool-editorial-facts">
        <div>
          <dt>适合谁用</dt>
          <dd>{data.audience}</dd>
        </div>
        <div>
          <dt>上手成本</dt>
          <dd>{data.cost}</dd>
        </div>
        <div>
          <dt>价格量级</dt>
          <dd>{data.pricing}</dd>
        </div>
      </dl>

      {data.alternatives.length > 0 && (
        <div className="tool-editorial-section">
          <h3>可以考虑的替代方案</h3>
          <ul className="tool-editorial-alts">
            {data.alternatives.map((a) => (
              <li key={a.name}>
                {a.id ? (
                  <Link href={`/tool/${a.id}`}>{a.name}</Link>
                ) : (
                  <strong>{a.name}</strong>
                )}
                <span>{a.note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {data.faq.length > 0 && (
        <div className="tool-editorial-section">
          <h3>常见问题</h3>
          {data.faq.map((f) => (
            <div key={f.q} className="tool-editorial-faq">
              <h4>{f.q}</h4>
              <p>{f.a}</p>
            </div>
          ))}
        </div>
      )}

      <p className="tool-editorial-foot">
        最后更新：{data.updated} · 内容由 <Link href="/about">本站编辑</Link> 撰写，如有事实错误可通过{" "}
        <Link href="/contact">联系页</Link> 反馈 ·{" "}
        <Link href="/tool/picks">更多工具深度评测</Link>
      </p>
    </section>
  );
}
