// 自动生成：craft-anything Study 采集 目标站/essay 官方资讯文章
// cover 真实封面落地第一方 /covers-real/{id}.webp；详情全文在 data/post-details.json
export interface EssayArticle {
  id: string; title: string; description: string; category: string; tags: string[]; cover: string;
  viewCount: number; likeNum: number; commentNum: number; createTime: number;
  author: { id: string; name: string; avatar: string };
  bestComment?: { user: string; text: string };
}

// 2026-11-30：原文库采集自目标站，已按用户原创要求清空。
// /essay 内容全部走 data/essay-feed.json（920 条原创帖）与 data/essay-community-posts.json。
export const ESSAY_ARTICLES: EssayArticle[] = [];
