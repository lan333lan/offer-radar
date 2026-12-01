import { describe, expect, it } from "vitest";
import { canTransition, stageIndex, transitionError } from "./status";

describe("投递状态机", () => {
  it("允许一格一格往前走", () => {
    expect(canTransition("applied", "written")).toBe(true);
    expect(canTransition("written", "interview")).toBe(true);
    expect(canTransition("interview", "offer")).toBe(true);
  });

  it("禁止跳级：已投递不能直接到 Offer", () => {
    expect(canTransition("applied", "offer")).toBe(false);
    expect(canTransition("applied", "interview")).toBe(false);
    expect(canTransition("written", "offer")).toBe(false);
  });

  it("允许往回退任意格（投错了要能撤回）", () => {
    expect(canTransition("offer", "applied")).toBe(true);
    expect(canTransition("interview", "applied")).toBe(true);
  });

  it("状态没变化时不算一次合法变更", () => {
    expect(canTransition("applied", "applied")).toBe(false);
  });

  it("被拒绝时给出能读懂的中文原因", () => {
    const message = transitionError("applied", "offer");
    expect(message).toContain("不能从");
    expect(message).toContain("一步一步");
  });

  it("阶段顺序是正确的", () => {
    expect(stageIndex("applied")).toBe(0);
    expect(stageIndex("offer")).toBe(3);
  });
});
