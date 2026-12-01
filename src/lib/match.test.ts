import { describe, expect, it } from "vitest";
import type { Job } from "@/types/domain";
import { matchLevel, scoreJob } from "./match";

function makeJob(patch: Partial<Job> = {}): Job {
  return {
    id: "job-x",
    companyId: "c001",
    companyName: "超图软件",
    title: "GIS开发工程师（2027届秋招）",
    city: "北京",
    owner: "上市公司",
    track: "GIS平台",
    rate: "高",
    education: "本科",
    batch: "2027届秋招",
    headcount: 2,
    salaryMin: 12,
    salaryMax: 20,
    publishedAt: "2026-09-01",
    tags: ["GIS", "上市公司"],
    ...patch,
  };
}

describe("匹配度打分", () => {
  it("没设置专业时不返回分数（避免显示 0 分误导用户）", () => {
    expect(scoreJob(makeJob(), { major: "", cities: [] })).toBeNull();
  });

  it("四项全中时接近满分", () => {
    const result = scoreJob(makeJob(), { major: "gis", cities: ["北京"] });
    expect(result).not.toBeNull();
    expect(result!.score).toBe(100);
    expect(result!.reasons).toHaveLength(4);
  });

  it("赛道不对口就没有那 40 分", () => {
    const result = scoreJob(makeJob({ track: "银行", tags: ["金融"] }), {
      major: "gis",
      cities: ["北京"],
    });
    expect(result!.score).toBeLessThan(100);
    expect(result!.reasons.some((reason) => reason.label === "赛道对口")).toBe(false);
  });

  it("分数上限不会超过 100", () => {
    const result = scoreJob(makeJob(), { major: "other", cities: ["北京"] });
    expect(result!.score).toBeLessThanOrEqual(100);
  });

  it("等级划分符合约定", () => {
    expect(matchLevel(90).label).toBe("高度匹配");
    expect(matchLevel(60).label).toBe("较匹配");
    expect(matchLevel(45).label).toBe("一般");
    expect(matchLevel(10).label).toBe("不太相关");
  });
});
