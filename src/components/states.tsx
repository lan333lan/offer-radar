import { Button } from "./ui/button";

/** 空状态：搜不到东西时，别给一个白板，告诉用户「为什么空」和「下一步做什么」 */
export function EmptyState({
  title = "没有匹配的岗位",
  description = "试试减少筛选条件，或者换个关键词。",
  actionLabel,
  onAction,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
      <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-2xl dark:bg-zinc-800">
        🔍
      </div>
      <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100">{title}</p>
      <p className="max-w-sm text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
      {actionLabel && onAction ? (
        <Button variant="outline" size="sm" className="mt-3" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

/** 错误状态：报错不可怕，可怕的是用户不知道能干什么 */
export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
      <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-2xl dark:bg-rose-500/15">
        ⚠️
      </div>
      <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100">加载失败了</p>
      <p className="max-w-md text-xs break-all text-zinc-500 dark:text-zinc-400">{message}</p>
      {onRetry ? (
        <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
          重试一次
        </Button>
      ) : null}
    </div>
  );
}
