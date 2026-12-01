import { describe, expect, it } from "vitest";
import type { Job, JobQuery } from "@/types/domain";
import { buildFacets, filterJobs, matchJob, sortJobs } from "./filter";

function makeJob(patch: Partial<Job> = {}): Job {
  return {
    id: "job-x",
    companyId: "c001",
    companyName: "中国电科 第十研究所",
    title: "软件工程师（2027届秋招）",
    city: "成都",
    owner: "央企",
    track: "军工电子/航天测控",
    rate: "中",
    education: "本科",
    batch: "2027届秋招",
    headcount: 2,
    salaryMin: 10,
    salaryMax: 18,
    publishedAt: "2026-09-01",
    tags: ["军工电子", "央企"],
    ...patch,
  };
}

const baseQuery: JobQuery = {
  q: "",
  city: "",
  track: "",
  owner: "",
  rate: "",
  sort: "latest",
};

describe("岗位筛选", () => {
  it("空条件全部命中", () => {
    expect(matchJob(makeJob(), baseQuery)).toBe(true);
  });

  it("按城市过滤", () => {
    expect(matchJob(makeJob(), { ...baseQuery, city: "成都" })).toBe(true);
    expect(matchJob(makeJob(), { ...baseQuery, city: "北京" })).toBe(false);
  });

  it("关键字大小写不敏感", () => {
    expect(matchJob(makeJob({ title: "GIS开发（2027届）" }), { ...baseQuery, q: "gis" })).toBe(true);
  });

  it("多个关键字之间是 AND 关系", () => {
    const job = makeJob();
    expect(matchJob(job, { ...baseQuery, q: "成都 软件" })).toBe(true);
    expect(matchJob(job, { ...baseQuery, q: "成都 遥感" })).toBe(false);
  });

  it("成功率是精确匹配而不是包含匹配", () => {
    const job = makeJob({ rate: "中高" });
    expect(matchJob(job, { ...baseQuery, rate: "中" })).toBe(false);
    expect(matchJob(job, { ...baseQuery, rate: "中高" })).toBe(true);
  });

  it("filterJobs 不修改原数组", () => {
    const jobs = [makeJob({ id: "a" }), makeJob({ id: "b", city: "北京" })];
    const result = filterJobs(jobs, { ...baseQuery, city: "成都" });
    expect(result).toHaveLength(1);
    expect(jobs).toHaveLength(2);
  });
});

describe("岗位排序", () => {
  it("按薪资从高到低", () => {
    const jobs = [makeJob({ id: "a", salaryMax: 20 }), makeJob({ id: "b", salaryMax: 30 })];
    expect(sortJobs(jobs, "salary").map((job) => job.id)).toEqual(["b", "a"]);
  });

  it("按成功率：高 > 中高 > 中 > 低", () => {
    const jobs = [
      makeJob({ id: "low", rate: "低" }),
      makeJob({ id: "high", rate: "高" }),
      makeJob({ id: "mid", rate: "中" }),
    ];
    expect(sortJobs(jobs, "rate").map((job) => job.id)).toEqual(["high", "mid", "low"]);
  });
});

describe("筛选选项汇总", () => {
  it("去重并按中文排序", () => {
    const facets = buildFacets([
      makeJob({ city: "成都", track: "GIS", owner: "央企" }),
      makeJob({ city: "成都", track: "遥感", owner: "央企" }),
      makeJob({ city: "北京", track: "GIS", owner: "民企" }),
    ]);
    expect(facets.cities).toHaveLength(2);
    expect(facets.tracks).toHaveLength(2);
    expect(facets.owners).toEqual(["央企", "民企"].sort((a, b) => a.localeCompare(b, "zh-Hans-CN")));
  });
});
