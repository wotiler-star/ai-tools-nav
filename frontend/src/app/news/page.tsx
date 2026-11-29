import NewsFeed from "@/components/NewsFeed";
import { AI_TOOLS, AI_POSTS } from "@/lib/mockData";
import { ORIGINAL_NEWS } from "@/lib/originalNews";
import type { NewsItem, AiTool, AiPost } from "@/types";

// 动态渲染：展示层用原创资讯数据（src/lib/originalNews.ts），SSR 首屏即含完整时间线。
export const dynamic = "force-dynamic";

/**
 * AI 资讯列表 —— 1:1 对齐目标站 ai.codefather.cn/news 形态。
 * 用现成的 NewsFeed 组件（按日期分组的时间线 + 蓝色 banner + 右侧日历/热门工具），
 * 之前本页误用了自绘排名列表，与目标站形态不符；本次改为引用 NewsFeed。
 */
export default async function NewsPage() {
  const news: NewsItem[] = ORIGINAL_NEWS;
  const tools: AiTool[] = AI_TOOLS;
  const posts: AiPost[] = AI_POSTS;

  return <NewsFeed news={news} tools={tools} posts={posts} />;
}
