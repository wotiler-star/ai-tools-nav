import { SITE } from "@/config/site";

/**
 * /sitemap_index.xml —— 标准 sitemap 索引（2026-12-01）
 *
 * 背景：用户访问 https://toolly.cc/sitemap_index.xml 返回 404。
 * 不少 SEO 教程/工具默认提交 sitemap_index.xml，缺这个路径会被判「站点地图不存在」。
 *
 * 这里按 sitemaps.org 规范输出 <sitemapindex>，只引用主 sitemap.xml
 * （其内部已是 1113 条完整 URL）。不重复引用 sitemap2.xml，避免同一批 URL
 * 被 Google 抓两遍、浪费抓取配额。
 *
 * 必须运行时动态：lastmod 取当天，且与主 sitemap 保持同一发布口径。
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const base = `https://${SITE.domain}`;
  const lastmod = new Date().toISOString().slice(0, 10);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${base}/sitemap.xml</loc>
    <lastmod>${lastmod}</lastmod>
  </sitemap>
</sitemapindex>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      // 显式长度，避免跨境慢链路下抓取器无法判断响应完整性（同 sitemap.xml 的处理）
      "Content-Length": String(Buffer.byteLength(xml, "utf8")),
      "Cache-Control": "public, max-age=0, s-maxage=3600"
    }
  });
}
