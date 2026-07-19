import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { handleRequest } from "./server.js";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

describe("health", () => {
  it("TC-01 GET /health 返回 status、uptimeSeconds、version 三个字段", () => {
    const res = handleRequest("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body).toHaveProperty("uptimeSeconds");
    expect(res.body).toHaveProperty("version");
  });

  it("TC-02 uptimeSeconds 为非负数字且随时间递增", async () => {
    const first = handleRequest("/health").body.uptimeSeconds;
    expect(typeof first).toBe("number");
    expect(Number.isFinite(first)).toBe(true);
    expect(first).toBeGreaterThanOrEqual(0);

    await sleep(50);
    const second = handleRequest("/health").body.uptimeSeconds;
    expect(second).toBeGreaterThan(first);
  });

  it("TC-03 version 与 package.json 中的 version 一致", () => {
    expect(handleRequest("/health").body.version).toBe(pkg.version);
  });

  it("TC-04 未知路径仍返回 404", () => {
    const res = handleRequest("/nope");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "not found" });
  });

  it("TC-05 健康检查接口正常路径验证：字段类型与内容完整正确", () => {
    const res = handleRequest("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(typeof res.body.uptimeSeconds).toBe("number");
    expect(res.body.uptimeSeconds).toBeGreaterThanOrEqual(0);
    expect(typeof res.body.version).toBe("string");
    expect(res.body.version.length).toBeGreaterThan(0);
  });

  it("TC-06 非法输入与边界条件：畸形/超长/带查询串路径不产生 5xx", () => {
    // /health 为只读接口，无请求体；边界输入体现为各种异常路径
    expect(handleRequest("/health?verbose=1&x=".padEnd(5000, "a")).status).toBe(200);
    for (const url of ["", "/", "/health/extra", "/HEALTH", "/" + "a".repeat(10000)]) {
      const res = handleRequest(url);
      expect(res.status).toBe(404);
      expect(res.status).toBeLessThan(500);
    }
  });

  it("TC-07 权限校验：健康检查为公开只读接口，仅暴露约定字段，无越权数据泄露", () => {
    const res = handleRequest("/health");
    expect(res.status).toBe(200);
    expect(Object.keys(res.body).sort()).toEqual(["status", "uptimeSeconds", "version"]);
  });
});
