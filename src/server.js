import { readFileSync } from "node:fs";
import http from "node:http";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const startedAt = Date.now();

// 运维门户 demo 服务：模块化路由，每个岗位小组的功能注册到 routes
export const routes = new Map();

routes.set("/health", () => ({
  status: 200,
  body: {
    status: "ok",
    uptimeSeconds: (Date.now() - startedAt) / 1000,
    version: pkg.version,
  },
}));

export function handleRequest(url) {
  const handler = routes.get(url.split("?")[0]);
  if (!handler) return { status: 404, body: { error: "not found" } };
  return handler();
}

export function createServer() {
  return http.createServer((req, res) => {
    const { status, body } = handleRequest(req.url.split("?")[0]);
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(body));
  });
}

if (process.argv[1] && process.argv[1].endsWith("server.js")) {
  const port = process.env.PORT ?? 8300;
  createServer().listen(port, () => console.log(`ops-portal-demo listening on :${port}`));
}
