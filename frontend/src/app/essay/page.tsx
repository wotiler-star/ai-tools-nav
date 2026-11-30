// /essay 社区交流板块 —— 页面结构/交互/样式 1:1 对齐，内容全部原创。
// 2026-11-30：按用户指令，移除所有采集自目标站的社区帖子数据，
//   改为 920 条原创中文讨论帖（Temp/gen_original_essay.py 生成，素材原创撰写）。
// 服务端真分页：920 条 = 92 页 × 10 条/页。
// 数据文件 frontend/data/essay-feed.json，Server Component 用 fs 读取。
import fs from "fs";
import path from "path";
import CommunityFeed from "./CommunityFeed";
import { FEED_TABS, type FeedPost } from "@/lib/essayFeedData";

export const metadata = {
  title: "AI学习交流社区 - toolly，AI工具提示词大全",
  description: "分享最新最有趣的 AI 工具、资源、信息"
};

type FeedPostEx = FeedPost & { createTime: number };

const PAGE_SIZE = 10;

function loadApiPosts(): FeedPostEx[] {
  const raw = fs.readFileSync(path.join(process.cwd(), "data", "essay-feed.json"), "utf-8");
  return JSON.parse(raw) as FeedPostEx[];
}

/** tab 过滤：与目标站各 tab 内容域对齐（启发式，11-25 抓取对齐口径） */
function filterByTab(list: FeedPostEx[], tab: string): FeedPostEx[] {
  if (tab === "精选") return list.filter(p => p.favorites >= 4);
  if (tab === "AI编程") return list.filter(p => p.tags.includes("AI编程"));
  if (tab === "AI智能体") return list.filter(p => p.title.includes("Agent") || p.tags.includes("AI智能体"));
  if (tab === "资源教程") return list.filter(p => p.tags.includes("编程") && p.tags.includes("程序员"));
  if (tab === "创意玩法") return list.filter(p => p.tags.includes("AI工具"));
  if (tab === "AI工具") return list.filter(p => p.title.includes("工具") || p.tags.includes("AI工具"));
  return list;
}

export default function EssayPage({
  searchParams
}: {
  searchParams?: { current?: string; tab?: string };
}) {
  const all: FeedPostEx[] = loadApiPosts();

  const tabParam = searchParams?.tab || "推荐";
  const activeTab = FEED_TABS.includes(tabParam) ? tabParam : "推荐";
  const filtered = filterByTab(all, activeTab);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const reqPage = parseInt(searchParams?.current || "1", 10) || 1;
  const page = Math.min(Math.max(1, reqPage), totalPages);
  const posts = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return <CommunityFeed posts={posts} page={page} totalPages={totalPages} activeTab={activeTab} />;
}
