import { QueryClient } from "@tanstack/react-query";

/**
 * 全局的「缓存大脑」。
 *
 * staleTime：数据多久算「过期」。30 秒内来回切页面不会重复请求 —— 这就是缓存的价值。
 * retry：失败自动重试 1 次（网络抖动很常见）。
 * refetchOnWindowFocus：切回浏览器标签不自动刷新。默认是 true，
 *   但对这种「岗位列表」来说没必要，反而会让用户觉得页面在乱闪。
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
