import companiesJson from "@/data/companies.json";
import type { Application, Company, Stage } from "@/types/domain";
import { allJobs } from "./jobs";

/**
 * 「假后端」的内存数据库
 * ------------------------------------------------------------------
 * 没有真实服务器，那数据存在哪？
 *   岗位：由 73 家单位实时生成，只读，不存。
 *   投递记录：存在浏览器的 localStorage 里 —— 所以刷新页面、关掉浏览器，
 *             你拖过的看板状态都还在。这就是「持久化」。
 *
 * 等你有真后端了，把这个文件删掉，改成真实接口即可，其他代码一行不用动。
 */

const STORAGE_KEY = "offer-radar.applications.v1";

/** 首次访问时铺 9 条演示数据，免得看板空空如也没法演示 */
function createSeed(): Application[] {
  const stages: Stage[] = [
    "applied",
    "applied",
    "applied",
    "written",
    "written",
    "interview",
    "interview",
    "offer",
    "applied",
  ];
  return allJobs.slice(0, stages.length).map((job, index) => ({
    jobId: job.id,
    stage: stages[index],
    updatedAt: new Date(Date.UTC(2026, 10, 30) - index * 86_400_000).toISOString(),
  }));
}

function loadApplications(): Application[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeed();
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Application[]) : createSeed();
  } catch {
    // localStorage 被禁用（隐私模式）也不能崩，退回演示数据
    return createSeed();
  }
}

export const db = {
  companies: companiesJson as unknown as Company[],
  jobs: allJobs,
  applications: loadApplications(),

  /** 按 id 找单位（岗位详情页要用它的完整档案：门槛、点评、窗口） */
  findCompany(id: string) {
    return this.companies.find((company) => company.id === id);
  },

  /** 每次改动都落盘 */
  persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.applications));
    } catch {
      /* 存不进去就算了，不打断用户操作 */
    }
  },

  findApplication(jobId: string) {
    return this.applications.find((a) => a.jobId === jobId);
  },

  setStage(jobId: string, stage: Stage) {
    const existing = this.findApplication(jobId);
    if (existing) {
      existing.stage = stage;
      existing.updatedAt = new Date().toISOString();
    } else {
      this.applications.push({ jobId, stage, updatedAt: new Date().toISOString() });
    }
    this.persist();
  },
};
