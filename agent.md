# agent.md — ops-portal-demo 开发规范

本文件是本仓库的开发规范，所有 AI Agent（Claude Code / Codex 等）和人工开发者都必须遵循。

## 项目形态

纯静态站点（无构建步骤），部署于 GitHub Pages：合并到 main 即自动发布。
页面是一个模块卡片仪表盘：**每条需求 = `src/modules/` 下一个独立模块文件 = 页面上一张卡片**。

## 如何实现一条新需求

1. 在 `src/modules/` 新建一个模块文件（kebab-case 命名，如 `slow-sql.js`），默认导出：
   ```js
   export default {
     id: "slow-sql",        // 唯一，与文件名一致
     team: "数据库组",       // 需求所属小组
     title: "🐢 慢 SQL Top10",
     html() { return `<p>卡片内容 HTML</p>`; },
   };
   ```
2. 在 `src/modules/registry.js` 中 import 并**追加到 `modules` 数组末尾**——这是唯一允许改动的公共文件，且只能追加，不得修改/删除已有条目。
3. 模块自包含：逻辑、数据、辅助函数都放在自己的模块文件里；**严禁修改其他模块文件**、`main.js`、`index.html`、`style.css`。
4. 样式复用 `style.css` 已有的 class（`.metric`、表格等）；确需特殊样式用行内 style。

## 测试（vitest，必须）

- 每条需求新建同名测试文件（如 `src/modules/slow-sql.test.js`）。
- 每条验收用例对应至少一个测试，测试名注明用例编号（如 `TC-01`）。
- 可测性：把可计算逻辑抽成具名导出的纯函数来测；`html()` 输出用字符串断言。
- 提交前 `npm test` 必须全部通过（含已有测试，不得破坏）。

## 提交

- 禁止直接向 main 提交；提交信息中文，格式 `feat(<模块>): <说明> (#<issue>)`。
