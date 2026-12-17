import Link from "next/link";
import Image from "next/image";
import { MONETIZATION } from "@/config/monetization";

/**
 * 私域承接卡（1:1 对齐目标站右侧栏的公众号 / 小助手模块）。
 *
 * 目标站的做法是：内容页把人留住 → 侧栏二维码把人导进公众号和个人号 →
 * 后续用课程、训练营、自有产品变现。这里复刻的是这条链路，不是广告位。
 */
export function GrowthCard({
  variant,
  compact = false
}: {
  variant: "official" | "assistant";
  compact?: boolean;
}) {
  const cfg =
    variant === "official" ? MONETIZATION.officialAccount : MONETIZATION.assistant;
  return (
    <div className={`growth-card${compact ? " growth-card-compact" : ""}`}>
      <div className="growth-card-qr">
        <Image
          src={cfg.qr}
          alt={`${cfg.title}二维码`}
          width={compact ? 104 : 132}
          height={compact ? 104 : 132}
          sizes="140px"
        />
      </div>
      <h3 className="growth-card-title">{cfg.title}</h3>
      <p className="growth-card-desc">{cfg.desc}</p>
      {cfg.note ? <p className="growth-card-note">{cfg.note}</p> : null}
    </div>
  );
}

/** 平台矩阵：对齐目标站「公众号 / 官方抖音 / 知乎主页 / B站主页」四格 */
export function PlatformMatrix() {
  return (
    <div className="growth-platforms">
      <div className="growth-platforms-title">更多干货和福利，可从以下平台获取</div>
      <ul className="growth-platforms-list">
        {MONETIZATION.platforms.map((p) => {
          const inner = (
            <>
              <span className="growth-platform-icon" style={{ background: p.color }}>
                {p.mark}
              </span>
              <span className="growth-platform-label">{p.label}</span>
            </>
          );
          return (
            <li key={p.label}>
              {p.href ? (
                <a href={p.href} target="_blank" rel="noreferrer noopener">
                  {inner}
                </a>
              ) : (
                <span className="growth-platform-static">{inner}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** 侧栏整块：公众号 + 小助手 + 平台矩阵 + 商务合作入口 */
export function GrowthPanel() {
  return (
    <div className="growth-panel">
      <GrowthCard variant="official" />
      <GrowthCard variant="assistant" />
      <div className="growth-card growth-platform-card">
        <PlatformMatrix />
        <Link href={MONETIZATION.business.page} className="growth-business-link">
          商务合作 · {MONETIZATION.business.hook}
        </Link>
      </div>
    </div>
  );
}

/** 内容页底部横条：文章读完后的转化位（目标站在长文末尾做同样的事） */
export function GrowthBar({ title = "想要更多这类内容？" }: { title?: string }) {
  return (
    <div className="growth-bar">
      <div className="growth-bar-text">
        <strong>{title}</strong>
        <span>
          关注公众号领取工具清单，或加小助手获取上手路线；商务合作走
          <Link href={MONETIZATION.business.page}> 合作页</Link>。
        </span>
      </div>
      <div className="growth-bar-qrs">
        <div className="growth-bar-qr">
          <Image src={MONETIZATION.officialAccount.qr} alt="公众号二维码" width={84} height={84} sizes="84px" />
          <span>公众号</span>
        </div>
        <div className="growth-bar-qr">
          <Image src={MONETIZATION.assistant.qr} alt="小助手二维码" width={84} height={84} sizes="84px" />
          <span>小助手</span>
        </div>
      </div>
    </div>
  );
}
