# agent.md — ops-portal-demo 开发规范

本文件是本仓库的开发规范，所有 AI Agent（Claude Code / Codex 等）和人工开发者都必须遵循。

## 开发流程

- 每个需求对应一个 Issue、一个分支（分支名见 Issue 评论）、一个 PR。
- 测试先行：先把 Issue 中的验收测试用例转成自动化测试（vitest），再写实现，直到全部测试通过。
- 禁止直接向 main 提交；PR 正文必须包含 `Closes #<issue>`。
- 提交信息使用中文，格式：`feat(<模块>): <说明> (#<issue>)`。

## 技术栈与结构

- 纯 Node.js（>=22，ESM），不引入 Express 等框架；HTTP 逻辑集中在 `src/server.js`。
- 路由采用 `routes` Map 注册制：新功能只往 `routes` 里 `set` 新路径，不改动已有 handler。
- 测试框架 vitest，测试文件与被测文件同目录，命名 `*.test.js`。

## 代码规范

- 函数命名小驼峰；保持零依赖（devDependencies 仅 vitest）。
- 每条 Issue 验收用例必须对应至少一个测试，测试名中注明用例编号（如 `TC-01`）。
- 运行 `npm test` 全部通过后才允许提交。
