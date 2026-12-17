/**
 * /sitemap_index.xml —— GSC 已提交的旧路径，保持可抓取（2026-12-03）
 *
 * 与 /sitemap.xml 输出同一份标准 sitemapindex，列出全部小分片。
 * 三条已提交路径（sitemap.xml / sitemap_index.xml / sitemap2.xml）
 * 现在都返回同样的轻量索引，重试即可正常解析。
 */
export { GET } from "../sitemap.xml/route";
export const dynamic = "force-dynamic";
