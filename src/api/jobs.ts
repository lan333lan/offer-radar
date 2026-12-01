import type { JobDetail, JobListResult, JobQuery } from "@/types/domain";
import { apiGet } from "./client";

/**
 * 岗位相关的接口封装。
 * Query Key 也定义在这里 —— 它是「缓存的名字」，
 * 所有 invalidate（让缓存失效）都靠它找到对应的缓存。
 */
export const jobKeys = {
  all: ["jobs"] as const,
  list: (query: JobQuery) => ["jobs", "list", query] as const,
  detail: (id: string) => ["jobs", "detail", id] as const,
};

export function fetchJobs(query: JobQuery): Promise<JobListResult> {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.city) params.set("city", query.city);
  if (query.track) params.set("track", query.track);
  if (query.owner) params.set("owner", query.owner);
  if (query.rate) params.set("rate", query.rate);
  params.set("sort", query.sort);

  // 注意：这里故意用相对路径（没有开头的 /）。
  // 部署到 GitHub Pages 的子路径 /offer-radar/ 时，
  // "/api/jobs" 会跑到 site 根目录（404），而 "api/jobs" 会正确指向 /offer-radar/api/jobs。
  return apiGet<JobListResult>(`api/jobs?${params.toString()}`);
}

export function fetchJob(id: string): Promise<JobDetail> {
  return apiGet<JobDetail>(`api/jobs/${id}`);
}
