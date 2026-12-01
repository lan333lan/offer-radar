import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * 合并 className 的小工具（shadcn/ui 的惯例写法）。
 * clsx 负责「按条件拼字符串」，tailwind-merge 负责「后写的覆盖先写的」，
 * 例如 cn("p-2", "p-4") 会得到 "p-4"，而不是两个类打架。
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** 薪资格式化：12 → "12K" */
export function formatSalary(min: number, max: number) {
  return `${min}–${max}K`;
}

/** 日期格式化：ISO → "11-28" */
export function formatDate(iso: string) {
  const d = new Date(iso);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${mm}-${dd}`;
}

/** 百分比：3 / 10 → 30 */
export function pct(part: number, total: number) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}
