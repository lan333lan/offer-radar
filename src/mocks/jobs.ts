import companiesJson from "@/data/companies.json";
import type { Company, Job } from "@/types/domain";

/**
 * 把 73 家真实单位「展开」成上千个在招岗位。
 *
 * 为什么要造数据？
 *   真实的校园招聘网站没有公开、稳定、允许跨域的接口。
 *   所以我们保留 73 家单位的真实字段（性质、赛道、城市、成功率、点评），
 *   再按每家单位的「可投岗位」文本展开成多个岗位，并补上薪资、批次、发布日期。
 *
 * 为什么要「确定性随机」？
 *   用固定种子（seed）的伪随机数，保证每次刷新、每台电脑生成的数据完全一样。
 *   否则截图对不上、测试也不稳定。
 */

const companies = companiesJson as unknown as Company[];

/** mulberry32：一个 10 行的确定性伪随机数生成器 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BATCHES = ["2027届秋招", "2027届春招", "2027届提前批", "暑期实习"];
const SEPARATOR = /[、,，/]/;

function splitText(text: string, fallback: string): string[] {
  const parts = text
    .split(SEPARATOR)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length ? parts : [fallback];
}

export function buildJobs(): Job[] {
  const rand = mulberry32(20271201);
  const jobs: Job[] = [];

  for (const company of companies) {
    const roles = splitText(company.roles, "技术岗");
    const cities = splitText(company.city, "全国");
    // 每家单位 8~17 个在招岗位
    const count = 8 + Math.floor(rand() * 10);
    const isSmall = company.segment === "小而美";
    const base = isSmall ? 13 : 9;
    const spread = isSmall ? 14 : 9;

    for (let i = 0; i < count; i += 1) {
      const role = roles[i % roles.length];
      const city = cities[Math.floor(rand() * cities.length)];
      const batch = BATCHES[Math.floor(rand() * BATCHES.length)];
      const salaryMin = base + Math.floor(rand() * 5);
      const salaryMax = salaryMin + 4 + Math.floor((rand() * spread) / 2);
      const dayOffset = Math.floor(rand() * 108); // 2026-08-15 起 108 天内
      const publishedAt = new Date(Date.UTC(2026, 7, 15) + dayOffset * 86_400_000)
        .toISOString()
        .slice(0, 10);

      jobs.push({
        id: `job-${company.id}-${i}`,
        companyId: company.id,
        companyName: company.name,
        title: `${role}（${batch}）`,
        city,
        owner: company.owner,
        track: company.track,
        rate: company.rate,
        education: company.threshold.includes("硕士") ? "本科及以上" : "本科",
        batch,
        headcount: 1 + Math.floor(rand() * 4),
        salaryMin,
        salaryMax,
        publishedAt,
        tags: [...splitText(company.track, company.track).slice(0, 2), company.owner],
      });
    }
  }

  return jobs;
}

/** 所有岗位（模块加载时生成一次，之后复用） */
export const allJobs = buildJobs();
