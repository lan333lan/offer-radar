import { Suspense, lazy, useEffect } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useUiStore } from "@/store/ui";
import { Layout } from "@/components/Layout";
import { JobsPage } from "@/pages/JobsPage";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * 路由级代码分割（懒加载）
 * ------------------------------------------------------------------
 * 首屏只需要「岗位库」，图表库（recharts）和看板不该拖慢首屏。
 * 用 React.lazy + 动态 import()，Vite 会自动把这两个页面拆成独立 chunk，
 * 用户点进去时才下载。
 *
 * 效果：主包从 807 kB 降到 ~300 kB，首屏明显更快。
 */
const JobDetailPage = lazy(() =>
  import("@/pages/JobDetailPage").then((module) => ({ default: module.JobDetailPage })),
);
const BoardPage = lazy(() =>
  import("@/pages/BoardPage").then((module) => ({ default: module.BoardPage })),
);
const InsightsPage = lazy(() =>
  import("@/pages/InsightsPage").then((module) => ({ default: module.InsightsPage })),
);
const NotFoundPage = lazy(() =>
  import("@/pages/NotFoundPage").then((module) => ({ default: module.NotFoundPage })),
);

function PageFallback() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}

export default function App() {
  const theme = useUiStore((state) => state.theme);

  // 主题是「全局副作用」：状态在 Zustand，但真正生效要操作 <html> 的 class
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <QueryClientProvider client={queryClient}>
      {/*
        HashRouter 而不是 BrowserRouter —— 为了能在 GitHub Pages 这种
        「纯静态、不支持服务端重写」的托管上正常刷新。
        URL 会变成 https://xxx.github.io/offer-radar/#/jobs
        代价是地址里有个 #，换来的是：任何静态托管、任何子路径都不会 404。
      */}
      <HashRouter>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Navigate to="/jobs" replace />} />
              <Route path="jobs" element={<JobsPage />} />
              <Route path="jobs/:id" element={<JobDetailPage />} />
              <Route path="board" element={<BoardPage />} />
              <Route path="insights" element={<InsightsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </HashRouter>
    </QueryClientProvider>
  );
}
