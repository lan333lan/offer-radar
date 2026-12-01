import { describe, expect, it } from "vitest";
import companiesJson from "@/data/companies.json";
import { buildJobs } from "./jobs";

/**
 * 数据完整性测试
 * ------------------------------------------------------------------
 * 这类测试最容易被忽略，但性价比极高：
 *   以后你往 companies.json 里加一家单位，如果名字/岗位文本写错了，
 *   测试会立刻告诉你，而不是等页面白屏才发现。
 */
describe("岗位数据生成", () => {
  it("公司表是 100 家", () => {
    expect(companiesJson).toHaveLength(100);
  });

  it("每家公司都至少能展开出一个岗位（没有漏掉任何一家）", () => {
    const jobs = buildJobs();
    const covered = new Set(jobs.map((job) => job.companyId));
    expect(covered.size).toBe(companiesJson.length);
  });

  it("总岗位数在合理区间（用于虚拟滚动演示）", () => {
    const jobs = buildJobs();
    expect(jobs.length).toBeGreaterThan(800);
    expect(jobs.length).toBeLessThan(2000);
  });

  it("同样是种子，两次生成结果完全一致（可复现）", () => {
    const a = buildJobs().map((job) => job.id);
    const b = buildJobs().map((job) => job.id);
    expect(a).toEqual(b);
  });

  it("关键字段都不为空、薪资区间合法", () => {
    for (const job of buildJobs()) {
      expect(job.title.length).toBeGreaterThan(0);
      expect(job.companyName.length).toBeGreaterThan(0);
      expect(job.city.length).toBeGreaterThan(0);
      expect(job.salaryMax).toBeGreaterThanOrEqual(job.salaryMin);
      expect(job.headcount).toBeGreaterThan(0);
      expect(job.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("岗位 id 唯一（React 列表 key 的前提）", () => {
    const ids = buildJobs().map((job) => job.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
