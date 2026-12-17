/**
 * /sitemap2.xml —— GSC 中已提交的旧路径，保持可抓取（2026-12-03）
 *
 * 与原 /sitemap.xml 完全同构：现在同样是轻量 sitemapindex，
 * 指向同一批 /sitemap/*.xml 小分片。保留该路径是为了让 GSC 里
 * 已提交但状态异常的记录重试时能拿到完整、可解析的 XML。
 */
export { GET } from "../sitemap.xml/route";
export const dynamic = "force-dynamic";
