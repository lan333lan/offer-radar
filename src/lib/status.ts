import type { Stage } from "@/types/domain";

/**
 * 投递状态机
 * ------------------------------------------------------------------
 * 业务规则（不是 UI 规则，是业务规则）：
 *   1. 只能往前走一格：已投递 -> 笔试 -> 面试 -> Offer
 *   2. 允许往回退任意格（投错了、被放了鸽子，要能撤回）
 *   3. 不允许跳级：已投递 直接甩到 Offer 是非法的
 *
 * 把规则写成纯函数，好处有三个：
 *   - 界面（拖拽）和接口（假后端）共用同一套判断，永远不会不一致
 *   - 可以单独写单元测试，不用启动浏览器
 *   - 以后要加「挂了」「拒绝」等状态，只改这一个文件
 */

export const STAGES: { id: Stage; label: string; hint: string }[] = [
  { id: "applied", label: "已投递", hint: "简历已发出，等回音" },
  { id: "written", label: "笔试", hint: "测评 / 机试 / 笔试" },
  { id: "interview", label: "面试", hint: "技术面 / 综合面" },
  { id: "offer", label: "Offer", hint: "拿到意向书" },
];

const ORDER: Stage[] = ["applied", "written", "interview", "offer"];

/** 每个阶段「下一步」允许去哪 */
export const NEXT_STAGE: Record<Stage, Stage[]> = {
  applied: ["written"],
  written: ["interview"],
  interview: ["offer"],
  offer: [],
};

export function stageIndex(stage: Stage): number {
  return ORDER.indexOf(stage);
}

export function stageLabel(stage: Stage): string {
  return STAGES.find((s) => s.id === stage)?.label ?? stage;
}

/**
 * 能否从 from 变更到 to。
 * 回退（to 排在 from 前面）永远允许；前进只允许走一格。
 */
export function canTransition(from: Stage, to: Stage): boolean {
  if (from === to) return false;
  if (stageIndex(to) < stageIndex(from)) return true;
  return NEXT_STAGE[from].includes(to);
}

/** 给出中文的拒绝原因，供 UI 直接展示 */
export function transitionError(from: Stage, to: Stage): string | null {
  if (from === to) return "岗位已经在这个阶段了";
  if (canTransition(from, to)) return null;
  return `不能从「${stageLabel(from)}」直接跳到「${stageLabel(to)}」，请一步一步来`;
}
