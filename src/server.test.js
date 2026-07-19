import { describe, expect, it } from "vitest";
import { handleRequest } from "./server.js";

describe("health", () => {
  it("GET /health 返回 ok", () => {
    const res = handleRequest("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("未知路径返回 404", () => {
    expect(handleRequest("/nope").status).toBe(404);
  });
});
