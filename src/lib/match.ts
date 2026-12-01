import type { Job } from "@/types/domain";

/**
 * 岗位匹配度算法（纯函数）
 * ------------------------------------------------------------------
 * 为什么要做这个？
 *   岗位库有上千条，用户真正的问题是「哪些值得我投」。
 *   给每条岗位打一个 0-100 的分，并说清「为什么是这个分」，
 *   比单纯堆筛选器有用得多。
 *
 * 评分规则（四个维度，权重可解释）：
 *   赛道对口   40 分 —— 你学的专业，正好是这个岗位所属行业
 *   岗位对口   25 分 —— 岗位名/标签里出现你专业的典型岗位词
 *   城市对口   20 分 —— 在你的意向城市里
 *   成功率     15 分 —— 单位本身的历史成功率（高15 / 中高10 / 中5 / 低0）
 *
 * 注意：这不叫「AI」，就是一个加权打分。面试时如实说，
 * 反而比吹成「智能推荐」更让人信服。
 */

export type MajorId = "gis" | "rs" | "survey" | "cs" | "other";

export interface Major {
  id: MajorId;
  label: string;
  /** 对口的赛道关键词（会拿去和 job.track 做包含匹配） */
  tracks: string[];
  /** 对口的岗位关键词（会拿去和岗位标题/标签做包含匹配） */
  keywords: string[];
  note: string;
}

export const MAJORS: Major[] = [
  {
    id: "gis",
    label: "地理信息科学 / 地球信息科学与技术",
    tracks: ["GIS", "地理信息", "国土空间", "自然资源", "数字地球", "智慧城市"],
    keywords: ["GIS", "地理信息", "空间数据", "地图", "数据处理", "前端"],
    note: "最对口 GIS 平台与应用、自然资源信息化、智慧城市",
  },
  {
    id: "rs",
    label: "遥感科学与技术",
    tracks: ["遥感", "数字地球", "卫星"],
    keywords: ["遥感", "影像", "SAR", "算法", "数据处理"],
    note: "对口遥感应用、卫星数据处理与算法岗",
  },
  {
    id: "survey",
    label: "测绘工程",
    tracks: ["测绘", "勘测", "勘察", "北斗", "定位"],
    keywords: ["测绘", "勘测", "测量", "定位", "技术支持"],
    note: "对口测绘院、勘察院、测绘装备厂商",
  },
  {
    id: "cs",
    label: "计算机 / 软件工程",
    tracks: [],
    keywords: ["软件", "前端", "后端", "Java", "C++", "算法", "测试", "开发"],
    note: "不限行业，按岗位类型匹配",
  },
  {
    id: "other",
    label: "其他专业（按城市和成功率推荐）",
    tracks: [],
    keywords: [],
    note: "跳过赛道与岗位匹配，只看城市和成功率",
  },
];

export interface Profile {
  major: MajorId | "";
  /** 意向城市 */
  cities: string[];
}

export interface MatchReason {
  label: string;
  points: number;
}

export interface MatchResult {
  score: number;
  reasons: MatchReason[];
}

const RATE_POINTS: Record<string, number> = { 高: 15, 中高: 10, 中: 5, 低: 0 };

/** 判断一组关键词里有没有任意一个出现在文本中 */
function hits(text: string, keywords: string[]): boolean {
  return keywords.some((keyword) => text.includes(keyword));
}

/**
 * 给单个岗位打分。
 * 没设置专业时返回 null —— 调用方据此决定「不显示分数」，
 * 而不是显示一个 0 分误导用户。
 */
export function scoreJob(job: Job, profile: Profile): MatchResult | null {
  if (!profile.major) return null;

  const major = MAJORS.find((item) => item.id === profile.major);
  if (!major) return null;

  const reasons: MatchReason[] = [];
  let score = 0;

  if (major.id === "other") {
    reasons.push({ label: "不限专业", points: 40 });
    score += 40;
  } else {
    if (major.tracks.length > 0 && hits(job.track, major.tracks)) {
      reasons.push({ label: "赛道对口", points: 40 });
      score += 40;
    }

    const text = `${job.title} ${job.tags.join(" ")}`;
    if (major.keywords.length > 0 && hits(text, major.keywords)) {
      reasons.push({ label: "岗位类型对口", points: 25 });
      score += 25;
    }
  }

  if (profile.cities.length > 0 && profile.cities.some((city) => job.city.includes(city))) {
    reasons.push({ label: `意向城市（${job.city}）`, points: 20 });
    score += 20;
  }

  const ratePoints = RATE_POINTS[job.rate] ?? 0;
  if (ratePoints > 0) {
    reasons.push({ label: `历史成功率 ${job.rate}`, points: ratePoints });
    score += ratePoints;
  }

  return { score: Math.min(100, score), reasons };
}

export interface MatchLevel {
  label: string;
  tone: "emerald" | "sky" | "amber" | "zinc";
}

export function matchLevel(score: number): MatchLevel {
  if (score >= 80) return { label: "高度匹配", tone: "emerald" };
  if (score >= 60) return { label: "较匹配", tone: "sky" };
  if (score >= 40) return { label: "一般", tone: "amber" };
  return { label: "不太相关", tone: "zinc" };
}
