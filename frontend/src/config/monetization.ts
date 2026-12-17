/**
 * 变现配置（1:1 对齐目标站 ai.codefather.cn 的盈利模型）
 *
 * 目标站的变现不是广告联盟，而是四层结构：
 *   1) 内容页聚流量 → 2) 私域承接（公众号 / 小助手）→ 3) 平台矩阵多触点 → 4) 商务合作 + 自有产品交叉推广
 *
 * 这里把四层都做成配置项，代码只负责渲染。要换真实账号时，只改本文件 + 替换 public/qr 下的图片，
 * 不需要动组件。
 *
 * ⚠️ 当前二维码是占位：扫出来会打开本站联系页（可正常扫码，不会失效）。
 *    拿到真实的公众号/小助手二维码后，覆盖 public/qr/wechat-official.png 与 public/qr/assistant.png 即可。
 */

export interface GrowthPlatform {
  label: string;
  /** 留空则不渲染为链接，只显示名称 */
  href: string;
  /** 图标底色（对齐目标站四色矩阵） */
  color: string;
  /** 图标内文字，1 个字最稳 */
  mark: string;
}

export interface GrowthProduct {
  name: string;
  desc: string;
  href: string;
  /** 角标文案，如「本站出品」 */
  badge?: string;
}

export const MONETIZATION = {
  /** 公众号承接位 */
  officialAccount: {
    title: "扫码关注公众号",
    desc: "回复「AI工具」领取高价值 AI 工具清单与选型指南",
    qr: "/qr/wechat-official.png",
    /** 二维码下方补充说明，留空不显示 */
    note: ""
  },

  /** 小助手（个人号/企微）承接位 */
  assistant: {
    title: "扫码添加小助手",
    desc: "免费领 AI 工具上手路线、选型清单与更新提醒",
    qr: "/qr/assistant.png",
    note: ""
  },

  /** 平台矩阵：对齐目标站「公众号 / 官方抖音 / 知乎主页 / B站主页」 */
  platforms: [
    { label: "公众号", href: "", color: "#07C160", mark: "微" },
    { label: "官方抖音", href: "", color: "#161823", mark: "抖" },
    { label: "知乎主页", href: "", color: "#0084FF", mark: "知" },
    { label: "B站主页", href: "", color: "#FB7299", mark: "B" }
  ] as GrowthPlatform[],

  /** 商务合作：广告位与推广承接 */
  business: {
    email: "bd@toolly.cc",
    wechat: "",
    page: "/business",
    /** 页脚与侧栏的一句话钩子 */
    hook: "广告位 / 内容合作 / 工具收录"
  },

  /** 自有产品交叉推广位；留空数组则不渲染整块 */
  products: [] as GrowthProduct[]
};

/** 是否配置了至少一个真实平台链接（决定矩阵区要不要渲染成可点） */
export const HAS_PLATFORM_LINKS = MONETIZATION.platforms.some((p) => !!p.href);
