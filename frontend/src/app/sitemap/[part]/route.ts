import {
  getSitemapData,
  renderUrlset,
  xmlResponse
} from "@/lib/sitemap-data";

/**
 * /sitemap/{pages|tools-N|library-N|essay}.xml —— sitemap 子分片（2026-12-03）
 *
 * 每片最多 200 条 URL、未压缩约 15~25KB。这样即使 Google 抓取器
 * 不接受 gzip，也能在跨境链路上完整传完，不会出现 XML 被截断的
 * 「无法抓取」。
 */
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: { part: string } }
) {
  const raw = context.params.part || "";
  const name = decodeURIComponent(raw).replace(/\.xml$/i, "");

  const data = await getSitemapData();
  const entries = data.groups[name];
  if (!entries) {
    return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain" } });
  }

  return xmlResponse(renderUrlset(entries));
}
