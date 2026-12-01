import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

/**
 * 启动「假后端」。
 * MSW 的工作原理：注册一个 Service Worker（public/mockServiceWorker.js），
 * 由它拦截浏览器发出的真实 fetch 请求，把请求转交给 handlers 处理，
 * 再把处理结果当成普通响应返回给页面。
 *
 * 所以网络面板里你会看到真实的 /api/jobs 请求 —— 只不过它没有真的上互联网。
 */
export const worker = setupWorker(...handlers);
