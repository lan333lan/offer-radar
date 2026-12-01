import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

/**
 * 启动「假后端」后再渲染页面。
 *
 * 为什么这里要 await？
 *   如果页面先发请求、Service Worker 还没注册好，请求就会 404。
 *   所以顺序必须是：先装好拦截器，再渲染界面。
 *
 * 为什么生产环境也启动？
 *   这个项目没有真后端，部署到 GitHub Pages / Vercel 之后
 *   依然靠 MSW 提供数据。等以后接了真接口，删掉这个函数即可。
 */
async function enableMocking() {
  const { worker } = await import("./mocks/browser");
  await worker.start({
    onUnhandledRequest: "bypass",
    serviceWorker: {
      url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
    },
  });
}

enableMocking()
  .catch((error) => {
    console.error("[MSW] 假后端启动失败：", error);
  })
  .finally(() => {
    const container = document.getElementById("root");
    if (!container) throw new Error("找不到 #root 节点");
    createRoot(container).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  });
