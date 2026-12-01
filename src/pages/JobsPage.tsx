import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { JobQuery, SortKey } from "@/types/domain";
import { fetchJobs, jobKeys } from "@/api/jobs";
import { JobFilters } from "@/components/JobFilters";
import { JobTable } from "@/components/JobTable";
import { EmptyState, ErrorState } from "@/components/states";
import { Skeleton } from "@/components/ui/skeleton";

const SORT_KEYS: SortKey[] = ["latest", "salary", "rate"];

/**
 * 岗位库页面
 * ------------------------------------------------------------------
 * 这个页面负责一件关键的事：把筛选条件放进 URL。
 * 好处：
 *   - 刷新页面条件还在
 *   - 把链接发给同学，对方看到的是同一份筛选结果
 *   - 浏览器「后退」能回到上一步的筛选（如果用 useState 就做不到了）
 */
export function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query: JobQuery = useMemo(() => {
    const sortParam = searchParams.get("sort") as SortKey | null;
    return {
      q: searchParams.get("q") ?? "",
      city: searchParams.get("city") ?? "",
      track: searchParams.get("track") ?? "",
      owner: searchParams.get("owner") ?? "",
      rate: searchParams.get("rate") ?? "",
      sort: sortParam && SORT_KEYS.includes(sortParam) ? sortParam : "latest",
    };
  }, [searchParams]);

  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: jobKeys.list(query),
    queryFn: () => fetchJobs(query),
    // 切换筛选时保留上一份数据，避免列表整块闪白
    placeholderData: keepPreviousData,
  });

  function updateQuery(patch: Partial<JobQuery>) {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(patch)) {
      if (!value || (key === "sort" && value === "latest")) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    }
    setSearchParams(next, { replace: true });
  }

  function resetFilters() {
    setSearchParams(new URLSearchParams(), { replace: true });
  }

  return (
    <section>
      <div className="mb-3">
        <h1 className="text-lg font-semibold tracking-tight">岗位库</h1>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          73 家地信 / 遥感 / 军工单位的 2027 届岗位。筛选条件会写进地址栏，可分享、可回退。
        </p>
      </div>

      <JobFilters
        value={query}
        facets={data?.facets}
        total={data?.total ?? 0}
        isFetching={isFetching}
        onChange={updateQuery}
        onReset={resetFilters}
      />

      {isPending ? (
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message={error instanceof Error ? error.message : "未知错误"} onRetry={() => void refetch()} />
      ) : data && data.items.length > 0 ? (
        <JobTable jobs={data.items} />
      ) : (
        <EmptyState
          title="没有匹配的岗位"
          description="试试把城市或赛道放宽一点，或者清空关键词重新搜索。"
          actionLabel="清空全部筛选"
          onAction={resetFilters}
        />
      )}
    </section>
  );
}
