import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchJob, jobKeys } from "@/api/jobs";
import { applicationKeys, fetchApplications, moveApplication } from "@/api/applications";
import { useUiStore } from "@/store/ui";
import { useProfileStore } from "@/store/profile";
import { matchLevel, scoreJob } from "@/lib/match";
import { Badge, rateTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/states";
import { Skeleton } from "@/components/ui/skeleton";
import { formatSalary } from "@/lib/utils";
import { stageLabel } from "@/lib/status";

export function JobDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const favorites = useUiStore((state) => state.favorites);
  const toggleFavorite = useUiStore((state) => state.toggleFavorite);
  const isFavorite = favorites.includes(id);

  const major = useProfileStore((state) => state.major);
  const cities = useProfileStore((state) => state.cities);

  const detailQuery = useQuery({
    queryKey: jobKeys.detail(id),
    queryFn: () => fetchJob(id),
    enabled: Boolean(id),
  });

  const applicationsQuery = useQuery({
    queryKey: applicationKeys.list(),
    queryFn: fetchApplications,
  });

  const applyMutation = useMutation({
    mutationFn: () => moveApplication(id, "applied"),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: applicationKeys.list() });
      void queryClient.invalidateQueries({ queryKey: applicationKeys.stats() });
    },
  });

  if (detailQuery.isPending) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (detailQuery.isError) {
    return (
      <ErrorState
        message={detailQuery.error instanceof Error ? detailQuery.error.message : "未知错误"}
        onRetry={() => void detailQuery.refetch()}
      />
    );
  }

  const { job, company } = detailQuery.data;
  const current = applicationsQuery.data?.items.find((item) => item.jobId === job.id);
  const match = scoreJob(job, { major, cities });
  const level = match ? matchLevel(match.score) : null;

  return (
    <section className="mx-auto max-w-3xl">
      <Link
        to="/jobs"
        className="mb-3 inline-block text-xs text-zinc-500 hover:text-emerald-600 dark:text-zinc-400"
      >
        ← 返回岗位库
      </Link>

      <Card>
        <CardHeader className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="text-base">{job.title}</CardTitle>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {company.name} · {job.city} · {job.batch}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={isFavorite ? "secondary" : "outline"}
              size="sm"
              onClick={() => toggleFavorite(job.id)}
            >
              {isFavorite ? "★ 已收藏" : "☆ 收藏"}
            </Button>
            <Button
              size="sm"
              disabled={Boolean(current) || applyMutation.isPending}
              onClick={() => applyMutation.mutate()}
            >
              {current ? `已在「${stageLabel(current.stage)}」` : "我已投递"}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge tone={rateTone(job.rate)}>成功率 {job.rate}</Badge>
            <Badge tone="zinc">{job.owner}</Badge>
            <Badge tone="violet">{job.track}</Badge>
            <Badge tone="sky">{job.education}</Badge>
            <Badge tone="amber">招 {job.headcount} 人</Badge>
            {company.verified === false ? (
              <Badge tone="rose" title="该单位来自公开行业资料，成功率与招聘窗口为估算值">
                字段待核实
              </Badge>
            ) : null}
          </div>

          {/* 匹配度拆解：不只给分，还说清为什么 */}
          {match && level ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-500/20 dark:bg-emerald-500/5">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                  与你画像的匹配度
                </p>
                <span className="tabular text-lg font-bold text-emerald-700 dark:text-emerald-300">
                  {match.score}
                  <span className="ml-1 text-[11px] font-normal">/ 100 · {level.label}</span>
                </span>
              </div>
              <ul className="space-y-1">
                {match.reasons.length > 0 ? (
                  match.reasons.map((reason) => (
                    <li
                      key={reason.label}
                      className="flex items-center justify-between text-[11px] text-emerald-900/80 dark:text-emerald-200/80"
                    >
                      <span>· {reason.label}</span>
                      <span className="tabular">+{reason.points}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-[11px] text-emerald-900/70 dark:text-emerald-200/70">
                    这条岗位和你的画像没有命中项，可以点右上角「我的画像」调整专业或城市。
                  </li>
                )}
              </ul>
            </div>
          ) : (
            <p className="rounded-lg bg-zinc-50 p-3 text-[11px] text-zinc-500 dark:bg-zinc-900/60 dark:text-zinc-400">
              点右上角「🎯 我的画像」填专业和意向城市，这里会显示匹配度拆解。
            </p>
          )}

          <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-zinc-500 dark:text-zinc-400">月薪</dt>
              <dd className="tabular mt-0.5 font-medium">
                {formatSalary(job.salaryMin, job.salaryMax)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-zinc-500 dark:text-zinc-400">招聘窗口</dt>
              <dd className="mt-0.5 font-medium">{company.window || "以官网为准"}</dd>
            </div>
            <div>
              <dt className="text-xs text-zinc-500 dark:text-zinc-400">单位规模</dt>
              <dd className="mt-0.5 font-medium">{company.scale || company.segment}</dd>
            </div>
          </dl>

          <div className="rounded-lg bg-zinc-50 p-3 text-sm dark:bg-zinc-900/60">
            <p className="mb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">门槛与偏好</p>
            <p className="leading-relaxed text-zinc-700 dark:text-zinc-300">
              {company.threshold}
            </p>
          </div>

          {company.note ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm dark:border-amber-500/20 dark:bg-amber-500/10">
              <p className="mb-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                {company.segment === "小而美" ? "一句话点评 / 风险提示" : "一句话点评"}
              </p>
              <p className="leading-relaxed text-amber-900 dark:text-amber-100">{company.note}</p>
            </div>
          ) : null}

          <div>
            <p className="mb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">赛道标签</p>
            <div className="flex flex-wrap gap-1.5">
              {job.tags.map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>
          </div>

          {applyMutation.isError ? (
            <p className="text-xs text-rose-500">
              {applyMutation.error instanceof Error ? applyMutation.error.message : "投递失败"}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </section>
  );
}
