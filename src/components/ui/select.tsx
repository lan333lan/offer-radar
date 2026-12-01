import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * 用原生 <select> 而不是自己撸下拉框。
 * 理由：手机端原生选择器体验最好、键盘操作天然可访问、代码少 80%。
 * 「能用原生就别自己造」——这也是面试里能被认可的回答。
 */
export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-9 cursor-pointer rounded-md border border-zinc-300 bg-white px-2 text-sm text-zinc-700",
        "focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none",
        "dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200",
        className,
      )}
      {...props}
    />
  );
}
