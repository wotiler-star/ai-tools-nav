import type { Metadata } from "next";
import fs from "fs";
import path from "path";
import ToolCatalog from "@/components/ToolCatalog";
import ToolGrid from "@/components/ToolGrid";
import type { AiTool, Category } from "@/types";

export const metadata: Metadata = {
  title: "AI 工具大全",
  description:
    "汇集 AI 写作、AI 图像、AI 视频、AI 编程、AI 办公等 14 大类数百款优质 AI 工具，一站式发现好用的人工智能工具。",
  alternates: { canonical: "/tool" }
};

// 读取 searchParams 自动让本页动态渲染；保留 force-dynamic 确保每次实时取数。
export const dynamic = "force-dynamic";

const SERVER_API = process.env.INTERNAL_API_BASE || "http://backend:8123";

interface PageResult<T> {
  records: T[];
  total: number;
  size?: number;
  current?: number;
  pages?: number;
}

/**
 * 服务端取数：统一拼装后端地址、8s 超时、异常兜底返回 null。
 * 任一接口异常均返回空数组，由服务端网格渲染空态，绝不让整页崩溃。
 */
async function serverFetch<T = any>(
  path: string,
  params?: Record<string, any>
): Promise<T | null> {
  try {
    const url = new URL(`${SERVER_API}/api${path}`);
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
      });
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url.toString(), {
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = await res.json();
    if (json?.code !== 0 && json?.code !== undefined) return null;
    return (json.data as T) ?? null;
  } catch {
    return null;
  }
}

export default async function ToolListPage({
  searchParams
}: {
  searchParams: { keyword?: string; cat?: string; tag?: string };
}) {
  const sp = searchParams || {};
  const keyword = typeof sp.keyword === "string" ? sp.keyword : "";
  const activeCat = Number(sp.cat) || 0;
  const activeTag = typeof sp.tag === "string" ? sp.tag : "";

  const [toolRes, catRes] = await Promise.all([
    serverFetch<PageResult<AiTool>>("/ai_tool/list/page", {
      categoryId: 0,
      current: 1,
      pageSize: 1000
    }),
    serverFetch<Category[]>("/category/list")
  ]);

  // 2026-11-30：合并目标站 API 全量目录数据（4784 条），按 14 分类补齐本站后端库的不足。
  // 服务端读取本地 JSON，不进客户端 bundle；以 name 去重，本地数据优先。
  let fullTools: AiTool[] = [];
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), "data", "tools-full.json"), "utf8");
    fullTools = JSON.parse(raw) as AiTool[];
  } catch { /* 数据缺失则用后端数据 */ }
  const backendTools = toolRes?.records ?? [];
  const seen = new Set(backendTools.map((t) => t.name.trim()));
  const initialTools: AiTool[] = [
    ...backendTools,
    ...fullTools.filter((t) => !seen.has((t.name || "").trim()))
  ];
  const initialCategories: Category[] = catRes ?? [];

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <ToolCatalog
        categories={initialCategories}
        activeCat={activeCat}
        activeTag={activeTag}
        keyword={keyword}
      />
      {/* ToolGrid 必须是 server 直出元素，不能作为 client 组件 ToolCatalog 的 children，
          否则整棵卡片子树进 RSC flight，Googlebot/SSR 看不到正文（实测 650 卡 DOM=0） */}
      <div style={{ padding: "16px 0 60px" }}>
        <div style={{ maxWidth: 1400, width: "100%", margin: "0 auto" }}>
          <ToolGrid
            tools={initialTools}
            categories={initialCategories}
            keyword={keyword}
            activeCat={activeCat}
            activeTag={activeTag}
          />
        </div>
      </div>
    </div>
  );
}
