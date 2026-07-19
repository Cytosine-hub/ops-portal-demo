import { describe, expect, it } from "vitest";
import { renderModules } from "./main.js";
import { modules } from "./modules/registry.js";
import { uptimeSeconds } from "./modules/health.js";

describe("模块注册表", () => {
  it("所有模块具备 id/team/title/html", () => {
    for (const m of modules) {
      expect(m.id).toBeTruthy();
      expect(m.team).toBeTruthy();
      expect(m.title).toBeTruthy();
      expect(typeof m.html()).toBe("string");
    }
  });

  it("模块 id 唯一", () => {
    const ids = modules.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("renderModules", () => {
  it("每个模块渲染为一张带 data-module 的卡片", () => {
    const html = renderModules(modules);
    for (const m of modules) {
      expect(html).toContain(`data-module="${m.id}"`);
      expect(html).toContain(m.title);
    }
  });
});

describe("health 模块", () => {
  it("uptimeSeconds 非负且按秒取整", () => {
    const t0 = 1_000_000;
    expect(uptimeSeconds(t0, t0 + 5500)).toBe(6);
    expect(uptimeSeconds(t0, t0 - 100)).toBe(0);
  });
});
