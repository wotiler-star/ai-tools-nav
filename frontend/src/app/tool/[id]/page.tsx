import { notFound } from "next/navigation";
import { serverGet } from "@/lib/server-api";
import ToolDetailView from "./ToolDetailView";
import { TOOL_NUM_IDS } from "@/lib/toolRealIds";
import type { AiTool } from "@/types";
import fs from "fs";
import path from "path";

/** 2026-11-30：新增 4784 条目录数据的详情回退（后端库无这些 id） */
function fromFullCatalog(realId: string): ToolDetail | null {
  try {
    const arr = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "tools-full.json"), "utf8")) as
      Array<AiTool & { realId?: string }>;
    const hit = arr.find((t) => t.realId === realId);
    if (!hit) return null;
    return { ...hit, related: [], detail: hit.description || "" };
  } catch { return null; }
}

/**
 * /tool/{id} 服务端壳 —— 首屏取数直出 DOM（SEO/Googlebot）。
 * 原先 page.tsx 整个是 "use client" + useSWR，SSR 只有骨架（实测 DOM 正文 195 字），
 * 正文全靠客户端 hydrate；改为 server 取数注入 client 组件 fallbackData 后正文直出。
 * 19 位目标站 id 走映射表转本站数字 id，与 layout 的 resolveId 口径一致。
 */
export const dynamic = "force-dynamic";

interface ToolDetail extends AiTool {
  related: AiTool[];
  detail?: string;
}

export default async function ToolDetailPage({ params }: { params: { id: string } }) {
  const routeId = String(params.id);
  const isRealId = /^\d{19}$/.test(routeId);
  const numId = isRealId ? TOOL_NUM_IDS[routeId] || "0" : routeId;
  let tool = numId && numId !== "0"
    ? await serverGet<ToolDetail>("/ai_tool/get", { id: numId })
    : null;
  if (!tool && isRealId) tool = fromFullCatalog(routeId);
  // 2026-12-19：工具不存在时必须真 404（此前返回 200 空壳 + index,follow，
  // 被 Google 当有效页索引，GSC 展示高、点击 0 的主因）。
  if (!tool) notFound();
  return <ToolDetailView initialTool={tool} />;
}
