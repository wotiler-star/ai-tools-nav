"use client";

import { useState } from "react";

/**
 * AI 绘图提示词生成器 —— 1:1 对齐目标站 ai.codefather.cn/painting/promptGenerator（2026-11-29 实测）。
 * 目标页：灰顶栏 + 白 hero(h1+副标题+模版生提示词/图转提示词两 tab) + 灰底主区
 * （① 8 个风格模板封面网格+搜索 ② 描述输入+试试示例 ③ 参数配置：模型/语言/比例/细节 + 生成按钮）
 * + 底部「如何使用？只需三步」+ 生成原理示意。8 张封面已本地化到 public/prompt-templates/。
 */

const TEMPLATES = [
  { name: "吉伊卡哇风格科普插画", img: "/prompt-templates/chiikawa.webp" },
  { name: "蜡笔小新搞怪涂鸦风格科普插画", img: "/prompt-templates/crayon.webp" },
  { name: "简约手绘涂鸦风插画", img: "/prompt-templates/doodle.webp" },
  { name: "复古怀旧手绘插画", img: "/prompt-templates/retro.webp" },
  { name: "黏土定格动画风科普插图", img: "/prompt-templates/clay.webp" },
  { name: "关键角色人物关系图", img: "/prompt-templates/relation.webp" },
  { name: "抖音直播画面截图", img: "/prompt-templates/livestream.webp" },
  { name: "动漫人物手捧本尊手办", img: "/prompt-templates/figure.webp" }
];

const MODELS = ["通用", "Nano Banana", "Midjourney", "GPT-Image-2"];
const LANGS = ["英文提示词", "中文提示词"];
const RATIOS = ["1:1", "16:9", "9:16", "4:3", "3:4"];
const DETAILS = ["简单", "中等", "丰富"];
const BRAND = "#2563eb";

const SAMPLE = "一只穿着宇航服的橘猫，坐在月球表面，背景是地球升起";

export default function PromptGeneratorPage() {
  const [mode, setMode] = useState<"template" | "image">("template");
  const [selected, setSelected] = useState(0);
  const [search, setSearch] = useState("");
  const [desc, setDesc] = useState("");
  const [model, setModel] = useState(MODELS[0]);
  const [lang, setLang] = useState(LANGS[0]);
  const [ratio, setRatio] = useState(RATIOS[0]);
  const [detail, setDetail] = useState("丰富");
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);

  const filtered = TEMPLATES.map((t, i) => ({ ...t, i })).filter((t) => t.name.includes(search.trim()));

  const generate = () => {
    const subject = desc.trim() || SAMPLE;
    const style = TEMPLATES[selected]?.name || TEMPLATES[0].name;
    const en = lang === "英文提示词";
    const out = en
      ? `${subject}, ${style}, ${ratio} aspect ratio, ${detail} details, highly detailed, professional composition, masterpiece --ar ${ratio}`
      : `${subject}，${style}，画面比例 ${ratio}，${detail}细节，高质量，超精细，构图考究`;
    setResult(out);
  };

  const copy = async () => {
    if (!result) return;
    try { await navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  };

  const cardStyle: React.CSSProperties = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 16 };
  const chipOn = (on: boolean): React.CSSProperties => ({
    display: "inline-flex", alignItems: "center", justifyContent: "center", height: 28, padding: "0 12px",
    borderRadius: 6, border: `1px solid ${on ? BRAND : "#e2e8f0"}`, background: on ? "#eff6ff" : "#fff",
    color: on ? BRAND : "#475569", fontSize: 13, cursor: "pointer"
  });

  return (
    <div style={{ minHeight: "100vh", background: "#f5f6f8" }}>
      {/* Hero */}
      <div style={{ background: "#fff", textAlign: "center", padding: "20px 16px 24px" }}>
        <h1 style={{ fontSize: 34, fontWeight: 800, color: "#0f172a", margin: "8px 0" }}>AI 绘图提示词生成器</h1>
        <p style={{ fontSize: 14, color: "#64748b", margin: "0 0 16px" }}>选模板或上传图片，快速生成可直接使用的 Prompt</p>
        <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
          <button onClick={() => setMode("template")} style={chipOn(mode === "template")}>▦ 模版生提示词</button>
          <button onClick={() => setMode("image")} style={chipOn(mode === "image")}>▧ 图转提示词</button>
        </div>
      </div>

      {/* 主区 */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 16px", display: "grid", gridTemplateColumns: "minmax(0, 1fr) 300px", gap: 16 }}>
        {/* 左列 */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* 1 选择风格模板 */}
          <section style={cardStyle}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ display: "inline-flex", width: 22, height: 22, alignItems: "center", justifyContent: "center", borderRadius: 6, background: BRAND, color: "#fff", fontSize: 12 }}>1</span>
              选择风格模板
            </h2>
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 10 }}>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="搜索模板..."
                style={{ height: 32, width: 200, padding: "0 10px", border: "1px solid #e2e8f0", borderRadius: 6, fontSize: 13, outline: "none" }} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 10 }}>
              {filtered.map((t) => (
                <button key={t.i} onClick={() => setSelected(t.i)} style={{ textAlign: "left", padding: 0, border: selected === t.i ? `2px solid ${BRAND}` : "1px solid #e2e8f0", borderRadius: 8, background: "#fff", cursor: "pointer", overflow: "hidden" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={t.img} alt={t.name} style={{ width: "100%", height: 84, objectFit: "cover", display: "block", background: "#f1f5f9" }} />
                  <h3 style={{ fontSize: 12, fontWeight: 600, color: "#1e293b", margin: 0, padding: "6px 8px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.name}</h3>
                </button>
              ))}
            </div>
          </section>

          {/* 2 描述你的画面 */}
          <section style={cardStyle}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", margin: "0 0 14px", display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ display: "inline-flex", width: 22, height: 22, alignItems: "center", justifyContent: "center", borderRadius: 6, background: BRAND, color: "#fff", fontSize: 12 }}>2</span>
              描述你的画面
              <button onClick={() => setDesc(SAMPLE)} style={{ marginLeft: "auto", fontSize: 12, color: BRAND, background: "#eff6ff", border: "none", borderRadius: 9999, padding: "4px 10px", cursor: "pointer" }}>试试示例</button>
            </h2>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="例如：一只穿着宇航服的橘猫，坐在月球表面，背景是地球升起..."
              style={{ width: "100%", minHeight: 160, padding: 12, border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, lineHeight: 1.6, resize: "vertical", outline: "none", boxSizing: "border-box" }} />
            <p style={{ fontSize: 12, color: "#94a3b8", margin: "6px 0 0" }}>AI 将根据你的描述和选择的模板风格生成专业的绘画提示词。</p>
          </section>
        </div>

        {/* 右列：参数配置 */}
        <aside style={cardStyle}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", margin: "0 0 14px" }}>参数配置</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6 }}>模型 MODEL</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{MODELS.map((m) => <button key={m} onClick={() => setModel(m)} style={chipOn(model === m)}>{m}</button>)}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6 }}>语言 LANGUAGE</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{LANGS.map((l) => <button key={l} onClick={() => setLang(l)} style={chipOn(lang === l)}>{l}</button>)}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6 }}>比例 ASPECT RATIO</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{RATIOS.map((r) => <button key={r} onClick={() => setRatio(r)} style={chipOn(ratio === r)}>{r}</button>)}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6 }}>细节 DETAILS</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{DETAILS.map((d) => <button key={d} onClick={() => setDetail(d)} style={chipOn(detail === d)}>{d}</button>)}</div>
            </div>
            <button onClick={generate} style={{ marginTop: 4, height: 40, borderRadius: 8, border: "none", background: BRAND, color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>✦ 生成提示词</button>
          </div>
        </aside>
      </div>

      {/* 生成结果 */}
      {result && (
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 16px 24px" }}>
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <strong style={{ fontSize: 14, color: "#1e293b" }}>生成结果</strong>
              <button onClick={copy} style={{ fontSize: 12, color: BRAND, background: "#eff6ff", border: "none", borderRadius: 6, padding: "4px 12px", cursor: "pointer" }}>{copied ? "已复制" : "复制"}</button>
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: "#475569", margin: 0, wordBreak: "break-word" }}>{result}</p>
          </div>
        </div>
      )}

      {/* 三步说明 + 生成原理 */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "8px 16px 40px" }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: BRAND, textAlign: "center", margin: "16px 0 20px" }}>✦ 如何使用？只需三步</h2>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { t: "1. 选择模版", d: "从左侧风格库中选择一个基础风格，如“皮克斯”、“赛博朋克”等。" },
              { t: "2. 描述需求", d: "用自然语言描述你想画什么，配置一下画面比例和复杂度。" },
              { t: "3. 复制生成", d: "AI 会自动翻译并添加魔法词汇，一键复制到 Midjourney 即可。" }
            ].map((s) => (
              <div key={s.t} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 16, display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span style={{ fontSize: 22, color: BRAND }}>✦</span>
                <div><h4 style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", margin: "0 0 6px" }}>{s.t}</h4><p style={{ fontSize: 13, color: "#64748b", margin: 0, lineHeight: 1.6 }}>{s.d}</p></div>
              </div>
            ))}
          </div>
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 12 }}>生成原理 LOGIC</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, alignItems: "center" }}>
              <div style={{ background: "#f8fafc", borderRadius: 8, padding: 10 }}>
                <div style={{ fontSize: 11, color: "#64748b", marginBottom: 6 }}>TEMPLATE</div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={TEMPLATES[selected].img} alt="模板" style={{ width: "100%", height: 70, objectFit: "cover", borderRadius: 6 }} />
              </div>
              <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.6 }}>
                <div style={{ fontSize: 11, color: "#64748b", marginBottom: 6 }}>INPUT</div>
                {(desc.trim() || SAMPLE).slice(0, 80)}…
              </div>
            </div>
            <div style={{ textAlign: "center", color: "#94a3b8", margin: "8px 0" }}>↓</div>
            <div style={{ background: "#eff6ff", borderRadius: 8, padding: 10 }}>
              <div style={{ fontSize: 11, color: BRAND, marginBottom: 6 }}>PROMPT OUTPUT</div>
              <p style={{ fontSize: 12, color: "#475569", margin: 0, lineHeight: 1.6, wordBreak: "break-word" }}>
                {(result || `${desc.trim() || SAMPLE}, ${TEMPLATES[selected].name}...`).slice(0, 200)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
