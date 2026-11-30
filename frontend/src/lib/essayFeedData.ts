// /essay 板块的 UI 配置与侧栏内容。
// 2026-11-30：所有社区帖子数据已改为原创（data/essay-feed.json），
// 本文件不再保留任何采集自目标站的帖子/新闻/教程文案。
export type FeedPost = {
  id: string; title: string; preview: string; bestCommentUser: string; bestComment: string;
  tags: string[]; likes: number; comments: number; favorites: number;
  author: string; authorDesc: string; avatar: string; level: string; vip: boolean; featured: boolean; cover: string;
};

/** 兼容旧引用：社区帖已全部走服务端 JSON，此处为空数组 */
export const FEED_POSTS: FeedPost[] = [];

/** 侧栏推荐教程（原创文案） */
export const SIDE_TUTORIALS = [
  "从零搭建个人知识库：我的方法与实践",
  "全栈学习路线整理：前端、后端与 AI 如何循序渐进",
  "把想法做成产品：一个独立开发者的实践笔记",
];

/** 侧栏 AI 资讯（原创文案） */
export const SIDE_NEWS = [
  "开源社区本周动态：多个 AI 编程工具发布新版本",
  "实践分享：小团队如何把 AI 助手接入日常开发流程",
  "技术观察：提示词工程正在从技巧走向工程化",
  "工具盘点：提升开发效率的几个轻量小工具",
  "学习笔记：从零理解 Agent 的工作方式",
  "经验之谈：代码审查中容易被忽略的几个细节",
  "社区讨论：AI 时代程序员的核心竞争力是什么",
  "效率提升：我用自动化脚本省下的那些时间",
  "安全提醒：使用 AI 工具时要注意的数据问题",
  "项目复盘：一次性能优化的完整过程记录",
];

export const FEED_TABS = ["推荐", "精选", "AI编程", "AI智能体", "资源教程", "创意玩法", "AI工具"];
