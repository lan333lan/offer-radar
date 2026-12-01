/**
 * 领域模型（Domain Model）
 * ------------------------------------------------------------------
 * 这是整个项目的「地基」。写代码之前，先把现实世界里的东西翻译成类型：
 *   一家单位是什么     -> Company
 *   一个在招岗位是什么 -> Job
 *   一次投递是什么     -> Application
 * 想清楚字段，后面的页面、接口、图表全都照着它来长。
 */

/** 成功率档位（来自你的 Excel，不是随便编的） */
export type SuccessRate = "高" | "中高" | "中" | "低";

/** 一家单位 */
export interface Company {
  id: string;
  /** 单位名称 */
  name: string;
  /** 性质：央企 / 国企 / 民企上市公司 ... */
  owner: string;
  /** 赛道：军工电子 / GIS平台 / 卫星遥感 ... */
  track: string;
  /** 工作地，可能是多个，用 / 分隔 */
  city: string;
  /** 可投岗位（原始文本） */
  roles: string;
  /** 门槛与偏好 */
  threshold: string;
  /** 2027 届招聘窗口 */
  window: string;
  /** 成功率 */
  rate: SuccessRate;
  /** 一句话点评 / 风险提示 */
  note: string;
  /** 归属表：国企体制内 / 小而美 */
  segment: string;
  /** 规模档（仅小而美表有） */
  scale: string;
  /**
   * 字段是否已核实。
   * 原始 73 家来自你的 Excel（视为已核实）；后补的 27 家来自公开行业资料，
   * 成功率/招聘窗口是估算，标 false，界面上会提示「待核实」。
   */
  verified?: boolean;
}

/**
 * 岗位状态机。
 * 限定为 4 个值而不是 string —— 这样写错一个字母，TypeScript 立刻报错，
 * 不用等到运行时才发现。
 */
export type Stage = "applied" | "written" | "interview" | "offer";

/** 一个在招岗位 */
export interface Job {
  id: string;
  companyId: string;
  companyName: string;
  /** 岗位名，例如「软件工程师（2027届秋招）」 */
  title: string;
  city: string;
  owner: string;
  track: string;
  rate: SuccessRate;
  /** 学历要求 */
  education: string;
  /** 招聘批次 */
  batch: string;
  /** 招聘人数 */
  headcount: number;
  /** 月薪下限（单位：千元） */
  salaryMin: number;
  /** 月薪上限（单位：千元） */
  salaryMax: number;
  /** 发布日 ISO 字符串 */
  publishedAt: string;
  tags: string[];
}

/** 岗位列表的筛选条件（会同步到 URL） */
export interface JobQuery {
  q: string;
  city: string;
  track: string;
  owner: string;
  rate: string;
  sort: SortKey;
}

export type SortKey = "latest" | "salary" | "rate";

/** 岗位详情接口的返回体：岗位 + 它所属单位的完整档案 */
export interface JobDetail {
  job: Job;
  company: Company;
}

/** 岗位列表接口的返回体 */
export interface JobListResult {
  items: Job[];
  total: number;
  /** 供筛选下拉框使用的全部选项（后端算好，前端不用自己遍历） */
  facets: {
    cities: string[];
    tracks: string[];
    owners: string[];
  };
}

/** 一次投递记录 */
export interface Application {
  jobId: string;
  stage: Stage;
  /** 最后一次变更时间 */
  updatedAt: string;
}

/** 看板要用的数据：投递记录 + 岗位详情（后端 join 好再返回） */
export interface ApplicationWithJob extends Application {
  job: Job;
}

/** 洞察页的统计数据 */
export interface Stats {
  totalJobs: number;
  totalCompanies: number;
  byMonth: { month: string; jobs: number }[];
  byTrack: { name: string; value: number }[];
  byRate: { rate: string; value: number }[];
  funnel: { stage: string; count: number }[];
}
