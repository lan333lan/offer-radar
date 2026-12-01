import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useUiStore } from "@/store/ui";
import { useProfileStore } from "@/store/profile";
import { MAJORS } from "@/lib/match";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { ProfileDialog } from "./ProfileDialog";
import { ErrorBoundary } from "./ErrorBoundary";

const NAV = [
  { to: "/jobs", label: "岗位库", hint: "筛选与检索" },
  { to: "/board", label: "投递看板", hint: "拖拽推进度" },
  { to: "/insights", label: "数据洞察", hint: "趋势与漏斗" },
];

export function Layout() {
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const favorites = useUiStore((state) => state.favorites);
  const major = useProfileStore((state) => state.major);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();

  const majorLabel = MAJORS.find((item) => item.id === major)?.label;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/85 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/85">
        <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center gap-6 px-4">
          {/* 品牌 */}
          <NavLink to="/jobs" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-base font-bold text-zinc-950">
              ◎
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight">OfferRadar</span>
              <span className="block text-[10px] text-zinc-500 dark:text-zinc-400">
                校招投递作战台
              </span>
            </span>
          </NavLink>

          {/* 导航 */}
          <nav className="flex items-center gap-1">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-3 py-1.5 text-sm transition-colors",
                    isActive
                      ? "bg-emerald-50 font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                      : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-xs text-zinc-500 sm:inline dark:text-zinc-400">
              ★ {favorites.length}
            </span>
            <Button variant="outline" size="sm" onClick={() => setProfileOpen(true)}>
              {majorLabel ? `🎯 ${majorLabel.slice(0, 6)}…` : "🎯 我的画像"}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              title={theme === "dark" ? "切换到浅色" : "切换到深色"}
              aria-label="切换主题"
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5">
        {/* key 跟着路由变，切页面时自动清掉上一个页面的错误状态 */}
        <ErrorBoundary key={location.pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>

      <footer className="border-t border-zinc-200 py-4 text-center text-xs text-zinc-400 dark:border-zinc-800 dark:text-zinc-600">
        100 家地信 / 遥感 / 测绘单位 · 数据来自《地球信息科学与技术 2027 届投递清单》与公开行业资料
      </footer>

      <ProfileDialog open={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  );
}
