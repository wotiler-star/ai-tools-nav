import { getSitemapData, renderIndex, xmlResponse } from "@/lib/sitemap-data";

/**
 * /sitemap.xml —— 标准 sitemap 索引（2026-12-03）
 *
 * 原先单文件塞入 1113 条 URL（183KB）。Google 抓取器不带 Accept-Encoding，
 * nginx gzip 无法生效，跨境链路下响应体被截断（实测只到 97~152KB），
 * GSC 因此三条 sitemap 全部报「无法抓取」。
 *
 * 现在只输出一个约 1KB 的索引，实际 URL 分散到 /sitemap/*.xml 小分片，
 * 每片 <= 200 条、约 20KB，抓取可稳定完成。
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getSitemapData();
  return xmlResponse(renderIndex(data));
}
