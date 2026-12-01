import { http, HttpResponse, delay } from "msw";
import type {
  ApplicationWithJob,
  JobListResult,
  JobQuery,
  Stage,
  Stats,
} from "@/types/domain";
import { buildFacets, filterJobs, sortJobs } from "@/lib/filter";
import { canTransition, transitionError, STAGES } from "@/lib/status";
import { db } from "./db";

/**
 * 假后端的「接口层」
 * ------------------------------------------------------------------
 * 这里定义的就是真实世界里后端该给你的东西：
 *   GET  /api/jobs                 岗位列表（支持筛选/排序，返回分面选项）
 *   GET  /api/jobs/:id             岗位详情（岗位 + 单位档案）
 *   GET  /api/applications         投递记录（已 join 岗位信息）
 *   POST /api/applications/:jobId  改投递状态（带状态机校验）
 *   GET  /api/stats                统计数据（给图表用）
 *
 * 路径写成 "*&#47;api/..." 是故意的：
 *   浏览器里相对路径没问题，但在 Node（跑测试时）没有 document.baseURI，
 *   相对路径匹配不上。加通配前缀，浏览器和 Node 都能命中。
 *
 * 另外故意加了 180ms 延迟 —— 让「加载中」这个状态真的会出现，
 * 你才能看见骨架屏。真实网络永远比你想象的慢。
 */

const LATENCY = 180;

function readQuery(url: URL): JobQuery {
  const sort = url.searchParams.get("sort");
  return {
    q: url.searchParams.get("q") ?? "",
    city: url.searchParams.get("city") ?? "",
    track: url.searchParams.get("track") ?? "",
    owner: url.searchParams.get("owner") ?? "",
    rate: url.searchParams.get("rate") ?? "",
    sort: sort === "salary" || sort === "rate" ? sort : "latest",
  };
}

function buildStats(): Stats {
  const monthMap = new Map<string, number>();
  const trackMap = new Map<string, number>();
  const rateMap = new Map<string, number>();
  const companies = new Set<string>();

  for (const job of db.jobs) {
    companies.add(job.companyId);
    const month = job.publishedAt.slice(0, 7);
    monthMap.set(month, (monthMap.get(month) ?? 0) + 1);
    trackMap.set(job.track, (trackMap.get(job.track) ?? 0) + 1);
    rateMap.set(job.rate, (rateMap.get(job.rate) ?? 0) + 1);
  }

  const byMonth = [...monthMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, jobs]) => ({ month, jobs }));

  const byTrack = [...trackMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, value]) => ({ name, value }));

  const rates = ["高", "中高", "中", "低"];
  const byRate = rates
    .map((rate) => ({ rate, value: rateMap.get(rate) ?? 0 }))
    .filter((item) => item.value > 0);

  const funnel = STAGES.map((stage) => ({
    stage: stage.label,
    count: db.applications.filter((application) => application.stage === stage.id).length,
  }));

  return {
    totalJobs: db.jobs.length,
    totalCompanies: companies.size,
    byMonth,
    byTrack,
    byRate,
    funnel,
  };
}

export const handlers = [
  http.get("*/api/jobs", async ({ request }) => {
    await delay(LATENCY);
    const query = readQuery(new URL(request.url));
    const items = sortJobs(filterJobs(db.jobs, query), query.sort);
    const body: JobListResult = {
      items,
      total: items.length,
      facets: buildFacets(db.jobs),
    };
    return HttpResponse.json(body);
  }),

  http.get("*/api/jobs/:id", async ({ params }) => {
    await delay(LATENCY);
    const job = db.jobs.find((item) => item.id === params.id);
    if (!job) {
      return HttpResponse.json({ message: "岗位不存在或已下线" }, { status: 404 });
    }
    // 详情页要展示单位的完整档案（门槛 / 点评 / 招聘窗口），所以在这里 join 好再返回。
    // 返回结构是 { job, company }，与前端的 JobDetail 类型一一对应。
    const company = db.findCompany(job.companyId);
    if (!company) {
      return HttpResponse.json({ message: "单位信息缺失" }, { status: 404 });
    }
    return HttpResponse.json({ job, company });
  }),

  http.get("*/api/applications", async () => {
    await delay(LATENCY);
    const items: ApplicationWithJob[] = db.applications
      .map((application) => {
        const job = db.jobs.find((item) => item.id === application.jobId);
        return job ? { ...application, job } : null;
      })
      .filter((item): item is ApplicationWithJob => item !== null);
    return HttpResponse.json({ items });
  }),

  http.post("*/api/applications/:jobId", async ({ params, request }) => {
    await delay(LATENCY / 2);
    const jobId = String(params.jobId);
    const body = (await request.json()) as { stage?: Stage };

    if (!body.stage) {
      return HttpResponse.json({ message: "缺少 stage 参数" }, { status: 400 });
    }

    const current = db.findApplication(jobId);
    // 关键：状态合法性由「后端」判定，前端只是先乐观地改了 UI。
    // 真实项目里这条校验必须放在服务端，否则用户能改前端代码绕过。
    if (current && !canTransition(current.stage, body.stage)) {
      return HttpResponse.json(
        { message: transitionError(current.stage, body.stage) },
        { status: 409 },
      );
    }

    db.setStage(jobId, body.stage);
    return HttpResponse.json(db.findApplication(jobId));
  }),

  http.get("*/api/stats", async () => {
    await delay(LATENCY);
    return HttpResponse.json(buildStats());
  }),
];
