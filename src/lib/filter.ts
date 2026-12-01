import type { Job, JobQuery, SortKey, SuccessRate } from "@/types/domain";

/**
 * 筛选与排序：纯函数，不碰 DOM、不发请求。
 * 正因为它是纯的，所以可以：
 *   1. 被「假后端」直接复用（服务端过滤）
 *   2. 被单元测试直接调用（不用浏览器）
 */

const RATE_WEIGHT: Record<SuccessRate, number> = { 高: 4, 中高: 3, 中: 2, 低: 1 };

/** 单条岗位是否命中筛选条件 */
export function matchJob(job: Job, query: JobQuery): boolean {
  if (query.city && !job.city.includes(query.city)) return false;
  if (query.track && job.track !== query.track) return false;
  if (query.owner && job.owner !== query.owner) return false;
  if (query.rate && job.rate !== query.rate) return false;

  const keyword = query.q.trim().toLowerCase();
  if (keyword) {
    const haystack = [
      job.title,
      job.companyName,
      job.track,
      job.city,
      job.batch,
      job.tags.join(" "),
    ]
      .join(" ")
      .toLowerCase();
    // 支持空格分隔的多个关键词，必须全部命中（AND 语义）
    const words = keyword.split(/\s+/).filter(Boolean);
    if (!words.every((w) => haystack.includes(w))) return false;
  }

  return true;
}

export function filterJobs(jobs: Job[], query: JobQuery): Job[] {
  return jobs.filter((job) => matchJob(job, query));
}

/** 排序：返回新数组，不改原数组（避免副作用） */
export function sortJobs(jobs: Job[], sort: SortKey): Job[] {
  const next = [...jobs];
  switch (sort) {
    case "salary":
      return next.sort((a, b) => b.salaryMax - a.salaryMax);
    case "rate":
      return next.sort(
        (a, b) =>
          RATE_WEIGHT[b.rate] - RATE_WEIGHT[a.rate] ||
          b.publishedAt.localeCompare(a.publishedAt),
      );
    case "latest":
    default:
      return next.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }
}

/**
 * 汇总筛选下拉框的选项。
 * 放在「后端」算，好处是前端不用为了生成下拉项再遍历一遍全量数据。
 */
export function buildFacets(jobs: Job[]) {
  const cities = new Set<string>();
  const tracks = new Set<string>();
  const owners = new Set<string>();
  for (const job of jobs) {
    if (job.city) cities.add(job.city);
    if (job.track) tracks.add(job.track);
    if (job.owner) owners.add(job.owner);
  }
  const byPinyin = (a: string, b: string) => a.localeCompare(b, "zh-Hans-CN");
  return {
    cities: [...cities].sort(byPinyin),
    tracks: [...tracks].sort(byPinyin),
    owners: [...owners].sort(byPinyin),
  };
}
