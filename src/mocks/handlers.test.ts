import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { setupServer } from "msw/node";
import { handlers } from "./handlers";

/**
 * 接口契约测试
 * ------------------------------------------------------------------
 * 这个文件是「踩坑之后补的」—— 起因：
 *   详情页需要 { job, company }，但假后端还按老结构返回裸 job，
 *   页面拿到 undefined 后崩溃，整站黑屏。
 *
 * 教训：前端和后端（哪怕是假后端）的「返回结构」必须有测试盯着，
 * 否则改一处、崩一片，而 TypeScript 管不到运行时的网络返回。
 */

const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const BASE = "http://localhost";

interface JobLike {
  id: string;
  companyId: string;
}

interface ListResponse {
  items: JobLike[];
  total: number;
  facets: { cities: string[]; tracks: string[]; owners: string[] };
}

interface DetailResponse {
  job: JobLike;
  company: { id: string; name: string; note: string; threshold: string };
}

describe("接口契约", () => {
  it("GET /api/jobs 返回列表、总数与筛选选项", async () => {
    const response = await fetch(`${BASE}/api/jobs`);
    expect(response.status).toBe(200);

    const data = (await response.json()) as ListResponse;
    expect(Array.isArray(data.items)).toBe(true);
    expect(data.total).toBe(data.items.length);
    expect(data.facets.cities.length).toBeGreaterThan(0);
  });

  it("GET /api/jobs/:id 必须返回 { job, company } 结构", async () => {
    const list = (await (await fetch(`${BASE}/api/jobs`)).json()) as ListResponse;
    const first = list.items[0];

    const response = await fetch(`${BASE}/api/jobs/${first.id}`);
    expect(response.status).toBe(200);

    const data = (await response.json()) as DetailResponse;
    expect(data.job.id).toBe(first.id);
    expect(data.company.id).toBe(first.companyId);
    expect(data.company.name.length).toBeGreaterThan(0);
    expect(typeof data.company.note).toBe("string");
  });

  it("查询不存在的岗位返回 404 并且带可读的 message", async () => {
    const response = await fetch(`${BASE}/api/jobs/job-not-exist`);
    expect(response.status).toBe(404);

    const data = (await response.json()) as { message?: string };
    expect(data.message).toBeTruthy();
  });

  it("投递接口拒绝跳级（409），并说明原因", async () => {
    const list = (await (await fetch(`${BASE}/api/jobs`)).json()) as ListResponse;
    const target = list.items[0];

    // 先投递，让它进入「已投递」
    await fetch(`${BASE}/api/applications/${target.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: "applied" }),
    });

    // 再直接跳到 Offer —— 非法
    const response = await fetch(`${BASE}/api/applications/${target.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: "offer" }),
    });

    expect(response.status).toBe(409);
    const data = (await response.json()) as { message?: string };
    expect(data.message).toContain("不能从");
  });

  it("GET /api/stats 的图表数据字段齐全", async () => {
    const response = await fetch(`${BASE}/api/stats`);
    expect(response.status).toBe(200);

    const data = (await response.json()) as {
      totalJobs: number;
      byMonth: unknown[];
      byTrack: unknown[];
      funnel: unknown[];
    };
    expect(data.totalJobs).toBeGreaterThan(0);
    expect(data.byMonth.length).toBeGreaterThan(0);
    expect(data.funnel).toHaveLength(4);
  });
});
