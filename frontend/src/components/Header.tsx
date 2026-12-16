"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
// 抽屉仅在移动端点汉堡后弹出，动态导入将其拆出首屏 JS（antd Drawer 体积较大）
const Drawer = dynamic(() => import("antd").then((m) => m.Drawer), {
  ssr: false
});
import SearchBox from "@/components/SearchBox";
import {
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  IdcardOutlined,
  GithubOutlined,
  MoonOutlined,
  BulbOutlined,
  MenuOutlined
} from "@ant-design/icons";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";
import { ToollyLogo } from "@/components/Logo";
import { useTheme } from "@/app/theme-context";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import LocaleSwitcher from "@/components/LocaleSwitcher";

/** 顶部主导航：主导航顺序与子菜单 */
const NAV: {
  label: string;
  href: string;
  external?: boolean;
  children?: { label: string; href: string }[];
}[] = [
  { label: "主页", href: "/" },
  { label: "社区", href: "/essay" },
  { label: "AI工具", href: "/tool" },
  { label: "AI知识库", href: "/library/21" },  // 对齐目标站：导航直达具体知识库专栏（后端列 id=21）
  { label: "AI提示词", href: "/painting" },
  { label: "MCP", href: "/mcp" },
  { label: "Skills", href: "/skills" },
  {
    label: "AI学习资源",
    href: "/resource/learn",
    children: [
      { label: "AI学习教程", href: "/resource/learn" },
      { label: "AI项目课程", href: "/resource/course" },
      { label: "AI知识百科", href: "/resource/encyclopedia" }
    ]
  },
  { label: "AI资讯", href: "/news" },
  {
    label: "GitHub开源",
    href: "https://github.com/liyupi/ai-guide",
    external: true
  }
];

export default function Header() {
  const pathname = usePathname();
  const { loginUser, setLoginUser, openLoginModal } = useAppStore();
  const { theme, toggle } = useTheme();
  const isMobile = useMediaQuery("(max-width: 767px)");
  // 中等宽度下隐藏桌面「全站搜索」框，给右上角登录/注册让位
  // （对齐目标站：中等宽度下导航+登录同屏可见，无全站搜索框）
  const isNarrow = useMediaQuery("(max-width: 1199px)");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [navHover, setNavHover] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // 用户菜单点击外部关闭
  useEffect(() => {
    function onDocMouseDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, []);

  // 挂载时尝试恢复登录态（读取 satoken 会话）
  useEffect(() => {
    api
      .getLoginUser()
      .then((res) => {
        if (res.code === 0 && res.data) setLoginUser(res.data);
      })
      .catch(() => {});
  }, [setLoginUser]);

  const onLogout = async () => {
    try {
      await api.logout();
    } catch {}
    setLoginUser(null);
    setToast("已退出登录");
    window.setTimeout(() => setToast(null), 2000);
  };

  /** 会员类型文案（0 普通用户不展示） */
  const userVipLabel =
    loginUser?.vipType === 3
      ? "永久会员"
      : loginUser?.vipType === 2
      ? "年度会员"
      : loginUser?.vipType === 1
      ? "月度会员"
      : "";

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // 原生头像（替代 antd Avatar，去掉 antd 依赖）
  const userAvatar = (size = 32, bg = "#3874F7", iconColor = "#fff") =>
    loginUser?.userAvatar ? (
      <img
        src={loginUser.userAvatar}
        alt={loginUser.userName ? `${loginUser.userName}的头像` : "用户头像"}
        style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover" }}
      />
    ) : (
      <span
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: bg,
          color: iconColor,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: size * 0.5
        }}
      >
        <UserOutlined />
      </span>
    );

  // 右侧：主题切换 + 登录/用户（桌面与移动共用，纯原生实现，无 antd）
  const rightCluster = (
    <>
      <LocaleSwitcher compact />
      <button
        type="button"
        className="icon-btn"
        aria-label="切换明暗主题"
        onClick={toggle}
        style={{ flexShrink: 0 }}
      >
        {theme === "dark" ? <BulbOutlined /> : <MoonOutlined />}
      </button>
      {loginUser ? (
        <div ref={menuRef} style={{ position: "relative" }}>
          <div
            onClick={() => setMenuOpen((v) => !v)}
            style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", flexShrink: 0 }}
          >
            {userAvatar(32)}
            <span style={{ fontSize: 14, whiteSpace: "nowrap" }}>{loginUser.userName}</span>
          </div>
          {menuOpen && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 8px)",
                right: 0,
                minWidth: 168,
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 10,
                boxShadow: "0 12px 32px rgba(0,0,0,0.12)",
                padding: 6,
                zIndex: 200
              }}
            >
              {/* 会员信息：等级 / 积分 / 会员类型 */}
              <div
                style={{
                  padding: "10px 12px",
                  borderBottom: "1px solid var(--border)",
                  marginBottom: 4
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-1)" }}>
                  {loginUser.userName}
                </div>
                <div style={{ fontSize: 12, color: "var(--text-3)", marginTop: 3 }}>
                  Lv{loginUser.level ?? 1} · 积分 {loginUser.points ?? 0}
                  {userVipLabel ? ` · ${userVipLabel}` : ""}
                </div>
              </div>
              {loginUser.userRole === "admin" && (
                <Link
                  href="/admin"
                  onClick={() => setMenuOpen(false)}
                  style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderRadius: 8, fontSize: 14, color: "var(--text-1)" }}
                >
                  <SettingOutlined /> 后台管理
                </Link>
              )}
              <Link
                href="/user/center"
                onClick={() => setMenuOpen(false)}
                style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderRadius: 8, fontSize: 14, color: "var(--text-1)" }}
              >
                <IdcardOutlined /> 个人中心
              </Link>
              <div
                onClick={() => {
                  setMenuOpen(false);
                  onLogout();
                }}
                style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderRadius: 8, fontSize: 14, color: "var(--text-1)", cursor: "pointer" }}
              >
                <LogoutOutlined /> 退出登录
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          onClick={openLoginModal}
          style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", flexShrink: 0 }}
        >
          {userAvatar(32, "var(--surface-2)", "var(--text-3)")}
          <span style={{ fontSize: 14, color: "#1f2329", whiteSpace: "nowrap" }}>登录/注册</span>
        </div>
      )}
    </>
  );

  const logo = (
    <Link href="/" aria-label="toolly 首页" style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
      <ToollyLogo size={30} />
    </Link>
  );

  const drawerNav = (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {NAV.map((n) => (
        <div key={n.href}>
          {n.external ? (
            <a
              href={n.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setDrawerOpen(false)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "12px 10px",
                borderRadius: 8,
                fontSize: 15,
                color: "#4e5969",
                fontWeight: 500
              }}
            >
              <GithubOutlined />
              {n.label}
            </a>
          ) : (
            <Link
              href={n.href}
              onClick={() => setDrawerOpen(false)}
              style={{
                display: "block",
                padding: "12px 10px",
                borderRadius: 8,
                fontSize: 15,
                color: isActive(n.href) ? "#1777ff" : "#1f2329",
                fontWeight: isActive(n.href) ? 700 : 500,
                background: "transparent"
              }}
            >
              {n.label}
            </Link>
          )}
          {n.children && (
            <div style={{ display: "flex", flexDirection: "column", paddingLeft: 16 }}>
              {n.children.map((c) => (
                <Link
                  key={c.href}
                  href={c.href}
                  onClick={() => setDrawerOpen(false)}
                  style={{
                    padding: "9px 10px",
                    borderRadius: 8,
                    fontSize: 14,
                    color: isActive(c.href) ? "#3874F7" : "#86909c"
                  }}
                >
                  {c.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "#fff",
        borderBottom: "1px solid #eaecef"
      }}
    >
      {isMobile ? (
        /* 移动端：两行 —— 上行 Logo + 汉堡 + 右侧操作；下行全宽搜索 */
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              height: 56,
              padding: "0 14px"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <button
                type="button"
                className="icon-btn"
                aria-label="打开导航菜单"
                onClick={() => setDrawerOpen(true)}
                style={{ flexShrink: 0 }}
              >
                <MenuOutlined />
              </button>
              {logo}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {rightCluster}
            </div>
          </div>
          <div style={{ padding: "0 12px 10px" }}>
            <SearchBox />
          </div>
        </div>
      ) : (
        /* 桌面端：单行 Logo + 导航 + 搜索 + 右侧操作 */
        <div
          style={{
            maxWidth: 1400,
            margin: "0 auto",
            height: 64,
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            gap: 20
          }}
        >
          {logo}

          <nav
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              flexShrink: 0
            }}
          >
            {NAV.map((n) =>
              n.external ? (
                <a
                  key={n.href}
                  href={n.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: 14,
                    color: "#4e5969",
                    fontWeight: 500,
                    padding: "6px 10px",
                    borderRadius: 8,
                    whiteSpace: "nowrap"
                  }}
                >
                  <GithubOutlined />
                  {n.label}
                </a>
              ) : n.children ? (
                <div
                  key={n.href}
                  style={{ position: "relative" }}
                  onMouseEnter={() => setNavHover(n.label)}
                  onMouseLeave={() => setNavHover(null)}
                >
                  <Link
                    href={n.href}
                    style={{
                      fontSize: 14,
                      color: isActive(n.href) ? "#1777ff" : "#4e5969",
                      fontWeight: isActive(n.href) ? 700 : 500,
                      padding: "6px 10px",
                      borderRadius: 8,
                      background: "transparent",
                      whiteSpace: "nowrap",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 2
                    }}
                  >
                    {n.label}
                    <span style={{ fontSize: 10, lineHeight: 1 }}>▾</span>
                  </Link>
                  {navHover === n.label && (
                    <div
                      style={{
                        position: "absolute",
                        top: "100%",
                        left: 0,
                        minWidth: 160,
                        background: "#fff",
                        border: "1px solid #eaecef",
                        borderRadius: 10,
                        boxShadow: "0 12px 32px rgba(0,0,0,0.12)",
                        padding: 6,
                        zIndex: 200
                      }}
                    >
                      {n.children!.map((c) => (
                        <Link
                          key={c.href}
                          href={c.href}
                          style={{
                            display: "block",
                            padding: "8px 12px",
                            borderRadius: 8,
                            fontSize: 14,
                            color: "#1f2329",
                            whiteSpace: "nowrap"
                          }}
                        >
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={n.href}
                  href={n.href}
                  style={{
                    fontSize: 14,
                    color: isActive(n.href) ? "#1777ff" : "#4e5969",
                    fontWeight: isActive(n.href) ? 700 : 500,
                    padding: "6px 10px",
                    borderRadius: 8,
                    background: "transparent",
                    whiteSpace: "nowrap"
                  }}
                >
                  {n.label}
                </Link>
              )
            )}
          </nav>

          {!isNarrow && (
            <div className="header-search" style={{ flex: 1, display: "flex", justifyContent: "flex-end" }}>
              <SearchBox />
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {rightCluster}
          </div>
        </div>
      )}

      <Drawer
        title="导航"
        placement="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={280}
        styles={{ body: { padding: 12 } }}
      >
        <div style={{ marginBottom: 12, padding: "0 4px" }}>
          <LocaleSwitcher />
        </div>
        {drawerNav}
      </Drawer>

      {toast && (
        <div
          style={{
            position: "fixed",
            top: 20,
            left: "50%",
            transform: "translateX(-50%)",
            background: "#1f2937",
            color: "#fff",
            padding: "10px 18px",
            borderRadius: 10,
            fontSize: 14,
            zIndex: 2000,
            boxShadow: "0 8px 24px rgba(0,0,0,0.2)"
          }}
        >
          {toast}
        </div>
      )}
    </header>
  );
}
