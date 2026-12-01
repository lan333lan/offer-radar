import { useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { Job } from "@/types/domain";
import { useProfileStore } from "@/store/profile";
import { scoreJob, matchLevel } from "@/lib/match";
import { Badge, rateTone } from "./ui/badge";
import { formatDate, formatSalary } from "@/lib/utils";

const ROW_HEIGHT = 64;

/**
 * 虚拟滚动表格
 * ------------------------------------------------------------------
 * 问题：1200 行 DOM 一次性渲染，浏览器要算 1200 次布局，卡。
 * 解法：只渲染「视口里看得见的」那十几行，其余用空白占位撑起总高度。
 *
 * 原理三句话：
 *   1. 容器固定高度，能滚
 *   2. 内部用一个 div 撑到「行数 × 行高」的总高度，制造出滚动条
 *   3. 监听滚动位置，算出当前该显示第几行到第几行，只渲染这一段，
 *      并用 transform: translateY 把这段定位到正确位置
 */
export function JobTable({ jobs }: { jobs: Job[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const major = useProfileStore((state) => state.major);
  const cities = useProfileStore((state) => state.cities);
  const profile = useMemo(() => ({ major, cities }), [major, cities]);

  const virtualizer = useVirtualizer({
    count: jobs.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  });

  const items = virtualizer.getVirtualItems();

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
      {/* 表头：不参与滚动 */}
      <div className="hidden grid-cols-[minmax(0,2.6fr)_0.8fr_0.9fr_1fr_0.7fr] gap-3 border-b border-zinc-200 bg-zinc-50 px-4 py-2 text-[11px] font-medium tracking-wide text-zinc-500 uppercase md:grid dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
        <span>岗位 / 单位</span>
        <span>城市</span>
        <span className="text-right">月薪</span>
        <span className="pl-2">批次</span>
        <span className="text-right">成功率</span>
      </div>

      <div
        ref={scrollRef}
        className="h-[calc(100vh-330px)] min-h-[420px] overflow-auto bg-white dark:bg-zinc-950/40"
      >
        <div
          className="relative w-full"
          style={{ height: `${virtualizer.getTotalSize()}px` }}
        >
          {items.map((virtualRow) => {
            const job = jobs[virtualRow.index];
            const match = scoreJob(job, profile);
            const level = match ? matchLevel(match.score) : null;

            return (
              <div
                key={job.id}
                className="absolute top-0 left-0 w-full border-b border-zinc-100 dark:border-zinc-900"
                style={{
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <Link
                  to={`/jobs/${job.id}`}
                  className="grid h-full grid-cols-1 items-center gap-3 px-4 transition-colors hover:bg-zinc-50 md:grid-cols-[minmax(0,2.6fr)_0.8fr_0.9fr_1fr_0.7fr] dark:hover:bg-zinc-900/60"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {job.title}
                    </span>
                    <span className="mt-0.5 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="truncate">{job.companyName}</span>
                      <Badge tone="zinc">{job.owner}</Badge>
                      {match && level ? (
                        <Badge tone={level.tone} title={`${level.label}：${match.score} 分`}>
                          匹配 {match.score}
                        </Badge>
                      ) : null}
                    </span>
                  </span>

                  <span className="hidden text-xs text-zinc-600 md:block dark:text-zinc-300">
                    {job.city}
                  </span>

                  <span className="tabular hidden text-right text-xs font-medium text-zinc-700 md:block dark:text-zinc-200">
                    {formatSalary(job.salaryMin, job.salaryMax)}
                  </span>

                  <span className="hidden text-xs text-zinc-500 md:block dark:text-zinc-400">
                    {job.batch}
                    <span className="ml-2 text-zinc-400 dark:text-zinc-600">
                      {formatDate(job.publishedAt)}
                    </span>
                  </span>

                  <span className="hidden justify-end md:flex">
                    <Badge tone={rateTone(job.rate)}>{job.rate}</Badge>
                  </span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
