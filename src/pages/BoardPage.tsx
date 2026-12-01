import { useState, type DragEvent } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ApplicationWithJob, Stage } from "@/types/domain";
import { applicationKeys, fetchApplications, moveApplication } from "@/api/applications";
import { STAGES } from "@/lib/status";
import { Badge } from "@/components/ui/badge";
import { ErrorState, EmptyState } from "@/components/states";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatSalary } from "@/lib/utils";

/**
 * 投递看板（拖拽 + 乐观更新）
 * ------------------------------------------------------------------
 * 「乐观更新」是什么：
 *   正常的顺序是「发请求 -> 等服务器 -> 成功了再改界面」，
 *   但拖拽这种操作如果等 300ms 才动，手感会很差。
 *   所以先改界面（假装成功），同时发请求；失败了再回滚 + 提示。
 *
 * 实现靠 TanStack Query 的三个回调：
 *   onMutate  -> 先把缓存里的数据改掉，并保存一份快照
 *   onError   -> 用快照还原（回滚）
 *   onSettled -> 请求结束（无论成败）都重新拉一次，保证和服务端一致
 */
export function BoardPage() {
  const queryClient = useQueryClient();
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<Stage | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: applicationKeys.list(),
    queryFn: fetchApplications,
  });

  const mutation = useMutation({
    mutationFn: (variables: { jobId: string; stage: Stage }) =>
      moveApplication(variables.jobId, variables.stage),

    onMutate: async (variables) => {
      setMessage(null);
      // 1. 取消正在飞的请求，避免它们把乐观结果覆盖掉
      await queryClient.cancelQueries({ queryKey: applicationKeys.list() });

      // 2. 拍快照
      const previous = queryClient.getQueryData<{ items: ApplicationWithJob[] }>(
        applicationKeys.list(),
      );

      // 3. 乐观地改
      queryClient.setQueryData<{ items: ApplicationWithJob[] }>(
        applicationKeys.list(),
        (old) =>
          old
            ? {
                items: old.items.map((item) =>
                  item.jobId === variables.jobId ? { ...item, stage: variables.stage } : item,
                ),
              }
            : old,
      );

      return { previous };
    },

    onError: (mutationError, _variables, context) => {
      // 回滚
      if (context?.previous) {
        queryClient.setQueryData(applicationKeys.list(), context.previous);
      }
      setMessage(
        mutationError instanceof Error ? mutationError.message : "状态变更失败，已回滚",
      );
    },

    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: applicationKeys.list() });
      void queryClient.invalidateQueries({ queryKey: applicationKeys.stats() });
    },
  });

  function handleDrop(stage: Stage, event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragOver(null);
    const jobId = event.dataTransfer.getData("text/plain") || draggingId;
    setDraggingId(null);
    if (!jobId) return;
    mutation.mutate({ jobId, stage });
  }

  if (isPending) {
    return (
      <div className="grid gap-3 md:grid-cols-4">
        {STAGES.map((stage) => (
          <div key={stage.id} className="space-y-2">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : "未知错误"}
        onRetry={() => void refetch()}
      />
    );
  }

  const items = data?.items ?? [];

  return (
    <section>
      <div className="mb-3">
        <h1 className="text-lg font-semibold tracking-tight">投递看板</h1>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          把卡片拖到右边的列推进进度。只能一格一格往前，也可以往回拖撤回 —— 试试把「已投递」直接拖到「Offer」。
        </p>
      </div>

      {message ? (
        <div className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
          {message}
          <button
            className="ml-2 underline"
            onClick={() => setMessage(null)}
            aria-label="关闭提示"
          >
            知道了
          </button>
        </div>
      ) : null}

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage) => {
          const columnItems = items.filter((item) => item.stage === stage.id);
          return (
            <div
              key={stage.id}
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                setDragOver(stage.id);
              }}
              onDragLeave={() => setDragOver((current) => (current === stage.id ? null : current))}
              onDrop={(event) => handleDrop(stage.id, event)}
              className={cn(
                "min-h-[200px] rounded-xl border bg-zinc-50/60 p-2 transition-colors dark:bg-zinc-900/40",
                dragOver === stage.id
                  ? "border-emerald-400 bg-emerald-50/60 dark:border-emerald-500/40 dark:bg-emerald-500/5"
                  : "border-zinc-200 dark:border-zinc-800",
              )}
            >
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                  {stage.label}
                </span>
                <span className="tabular text-[11px] text-zinc-400">{columnItems.length}</span>
              </div>
              <p className="mb-2 px-1 text-[10px] text-zinc-400 dark:text-zinc-500">{stage.hint}</p>

              <div className="space-y-2">
                {columnItems.map((item) => (
                  <article
                    key={item.jobId}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData("text/plain", item.jobId);
                      event.dataTransfer.effectAllowed = "move";
                      setDraggingId(item.jobId);
                    }}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setDragOver(null);
                    }}
                    className={cn(
                      "cursor-grab rounded-lg border border-zinc-200 bg-white p-2.5 shadow-sm active:cursor-grabbing dark:border-zinc-800 dark:bg-zinc-900",
                      draggingId === item.jobId && "dragging",
                    )}
                  >
                    <Link
                      to={`/jobs/${item.jobId}`}
                      className="block truncate text-xs font-medium text-zinc-900 hover:text-emerald-600 dark:text-zinc-100"
                    >
                      {item.job.title}
                    </Link>
                    <p className="mt-0.5 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                      {item.job.companyName}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <Badge tone="zinc">{item.job.city}</Badge>
                      <span className="tabular text-[11px] text-zinc-500 dark:text-zinc-400">
                        {formatSalary(item.job.salaryMin, item.job.salaryMax)}
                      </span>
                    </div>
                  </article>
                ))}

                {columnItems.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-zinc-300 px-2 py-6 text-center text-[11px] text-zinc-400 dark:border-zinc-700">
                    拖到这里
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {items.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="还没有投递记录"
            description="去岗位库点开一个岗位，点「我已投递」，它就会出现在这里。"
          />
        </div>
      ) : null}
    </section>
  );
}
