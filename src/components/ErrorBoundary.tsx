import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "./ui/button";

/**
 * 错误边界（Error Boundary）
 * ------------------------------------------------------------------
 * 平时页面里某个组件抛错，React 18 会把整棵组件树卸载 —— 用户看到的就是白屏/黑屏，
 * 没有任何提示，也不知道该干什么。这个 bug 就是这么暴露出来的。
 *
 * Error Boundary 是 React 里唯一还需要「类组件」的场景（hooks 做不到），
 * 因为它依赖 componentDidCatch 这个生命周期。
 *
 * 加上它之后：某个页面崩了，只有内容区显示错误，顶部导航还在，用户能换一页继续用。
 */

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // 真实项目里这里应该上报到 Sentry / 自建日志
    console.error("[ErrorBoundary] 页面渲染出错：", error, info.componentStack);
  }

  render() {
    const { error } = this.state;

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center gap-2 px-6 py-20 text-center">
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-2xl dark:bg-rose-500/15">
            💥
          </div>
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100">这个页面出错了</p>
          <p className="max-w-lg text-xs break-all text-zinc-500 dark:text-zinc-400">
            {error.message}
          </p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={() => this.setState({ error: null })}>
              重试一次
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                // 用的是 HashRouter，所以改 hash 而不是 pathname
                window.location.hash = "#/jobs";
                this.setState({ error: null });
              }}
            >
              回到岗位库
            </Button>
          </div>
          <p className="mt-3 text-[11px] text-zinc-400">
            详细堆栈看浏览器控制台（F12 → Console）
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
