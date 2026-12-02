import { describe, expect, it } from "vitest";
import { SCHEMA_VERSION, VERSION } from "./index.js";

describe("工程基线", () => {
  it("版本号符合 semver 形状", () => {
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("数据格式版本是正整数（与 App 版本解耦）", () => {
    expect(Number.isInteger(SCHEMA_VERSION)).toBe(true);
    expect(SCHEMA_VERSION).toBeGreaterThanOrEqual(1);
  });
});
