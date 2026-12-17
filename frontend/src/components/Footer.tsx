import Link from "next/link";
import { SITE } from "@/config/site";
import { ToollyMark } from "@/components/Logo";
import { MONETIZATION } from "@/config/monetization";
import { PlatformMatrix } from "@/components/GrowthPanel";

/**
 * 页脚 1:1 对齐目标站结构：
 *   站长 / 自有产品 / 商务合作 / 增值电信业务经营许可证 + 版权与备案
 * 同时保留公众号、小助手的二维码承接位（目标站页脚同样在做私域沉淀）。
 */

const LINKS = [
  { label: "关于本站", href: "/about" },
  { label: "原创评测", href: "/review" },
  { label: "工具深度评测", href: "/tool/picks" },
  { label: "隐私政策", href: "/privacy" },
  { label: "服务条款", href: "/terms" },
  { label: "联系我们", href: "/contact" }
];

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-16 border-t border-gray-200 bg-white">
      <div className="container-1200 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* 品牌 */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <ToollyMark size={32} />
              <span className="text-lg font-bold text-gray-900">{SITE.name}</span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-gray-500">
              {SITE.slogan}
            </p>
            <div className="mt-4 text-sm text-gray-500">
              站长：<span className="text-gray-700">{SITE.owner}</span>
            </div>

            {/* 自有产品交叉推广：配置了才渲染，对齐目标站「老鱼简历」的位置 */}
            {MONETIZATION.products.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                {MONETIZATION.products.map((p) => (
                  <a
                    key={p.name}
                    href={p.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-sm text-gray-500 hover:text-[#3874F7]"
                    title={p.desc}
                  >
                    {p.name}
                    {p.badge ? (
                      <span className="ml-1 rounded bg-[#f1f5ff] px-1 text-[11px] text-[#3874F7]">
                        {p.badge}
                      </span>
                    ) : null}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* 相关链接 */}
          <div>
            <div className="mb-3 text-sm font-semibold text-gray-900">相关链接</div>
            <ul className="m-0 list-none space-y-2 p-0">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-sm text-gray-500 hover:text-[#3874F7]">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={MONETIZATION.business.page}
                  className="text-sm font-medium text-[#3874F7] hover:underline"
                >
                  商务合作
                </Link>
              </li>
            </ul>
          </div>

          {/* 关注我们：平台矩阵（二维码留在侧栏与正文末尾，页脚保持轻量，对齐目标站） */}
          <div>
            <div className="mb-3 text-sm font-semibold text-gray-900">关注我们</div>
            <PlatformMatrix />
            <Link
              href={MONETIZATION.business.page}
              className="mt-4 inline-block text-sm font-medium text-[#3874F7] hover:underline"
            >
              商务合作 · {MONETIZATION.business.hook}
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-100 pt-5 text-center text-xs text-gray-400">
          © {year} {SITE.name}
          {SITE.icp ? (
            <>
              {" · "}
              <a
                href="https://beian.miit.gov.cn"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#3874F7]"
              >
                {SITE.icp}
              </a>
            </>
          ) : null}
          {" · "}
          <a
            href="https://beian.miit.gov.cn/"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#3874F7]"
          >
            增值电信业务经营许可证
          </a>
        </div>
      </div>
    </footer>
  );
}
