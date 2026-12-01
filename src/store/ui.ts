import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * 全局 UI 状态（Zustand）
 * ------------------------------------------------------------------
 * 这里只放「纯前端、跟服务器无关、又要跨页面共享」的东西：
 *   - 主题（明/暗）
 *   - 收藏了哪些岗位
 *
 * 为什么不放筛选条件？因为筛选条件要能分享、能刷新不丢，所以放 URL 里。
 * 为什么不放岗位列表？因为那是「服务端数据」，归 TanStack Query 管。
 *
 * 三层分工，是这个项目最值得在面试里讲的设计：
 *   URL      -> 可分享、可回退的「页面状态」
 *   Query    -> 服务端数据的「副本与缓存」
 *   Zustand  -> 本地偏好的「记忆」
 * 混着放，项目一大就会互相打架。
 */

export type Theme = "light" | "dark";

interface UiState {
  theme: Theme;
  favorites: string[];
  toggleTheme: () => void;
  toggleFavorite: (jobId: string) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      theme: "dark",
      favorites: [],
      toggleTheme: () => {
        set({ theme: get().theme === "dark" ? "light" : "dark" });
      },
      toggleFavorite: (jobId) => {
        const { favorites } = get();
        set({
          favorites: favorites.includes(jobId)
            ? favorites.filter((id) => id !== jobId)
            : [...favorites, jobId],
        });
      },
    }),
    {
      name: "offer-radar.ui.v1",
      // 只持久化这两个字段，别把函数也存进去
      partialize: (state) => ({ theme: state.theme, favorites: state.favorites }),
    },
  ),
);
