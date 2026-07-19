# agent.md —— ops-portal-demo 给 Agent 的项目说明书

> 动手前必须先完整读一遍。根目录的 `CLAUDE.md` / `AGENTS.md` 均指向本文件。
>
> 元规则：① 保持精简高信号，每行都应改变你的行为；② 目录/约定/命令变了，在同一个 PR 里更新本文件。

## 1. 这是什么

运维门户 demo，**纯静态站点，无构建步骤**，部署于 GitHub Pages（合并到 main 由
`.github/workflows/deploy.yml` 自动发布）。页面是一个模块卡片仪表盘：
**一条需求 = `src/modules/` 下一个独立模块文件 = 页面上一张卡片。**

## 2. 代码地图

```
index.html                 页面骨架，加载 src/main.js（勿加构建工具）
src/style.css              全局样式，卡片复用这里的 class（.card .metric 表格等）
src/main.js                渲染入口：renderModules() 把 registry 里的模块渲染成卡片
src/modules/registry.js    模块注册表——唯一的公共装配点（只追加，见 §10）
src/modules/<name>.js      各功能模块（新功能进这里，一条需求一个文件）
src/modules/<name>.test.js 各模块的测试（vitest）
.github/workflows/         ci.yml（PR 跑测试）+ deploy.yml（合并后发布 Pages）
```

## 3. 必须模仿的核心模式

**模块 = 一个默认导出的对象**，照抄这个骨架（参见 `src/modules/health.js`）:

```js
// src/modules/slow-sql.js
export function computeTop(list) {        // ← 可计算逻辑抽成具名导出的纯函数，便于单测
  return [...list].sort((a, b) => b.v - a.v).slice(0, 10);
}

export default {
  id: "slow-sql",          // 唯一，与文件名一致
  team: "数据库组",         // 需求所属小组
  title: "🐢 慢 SQL Top10",
  html() { return `<div class="metric">…</div>`; },  // 返回卡片 HTML 字符串
};
```

在 `src/modules/registry.js` 里 import 并**追加到 `modules` 数组末尾**：

```js
import slowSql from "./slow-sql.js";
export const modules = [welcome, health, /* … */ slowSql];  // 只在末尾加，勿改已有项
```

## 4. 新增一个功能的配方

1. `src/modules/<name>.js` 新建自包含模块（可算逻辑抽成具名导出纯函数）。
2. `src/modules/registry.js` 末尾追加注册（唯一允许改的公共文件）。
3. 先写 `src/modules/<name>.test.js`（每条验收用例一个测试，测试名带 `TC-01`），再补实现。
4. `npm test` 全绿。
5. 按 §7 提交建 PR。

## 5. 命名与约定

- 文件名 kebab-case，`id` 与文件名一致；函数/变量 camelCase。
- 样式优先复用 `style.css` 已有 class；确需特殊样式用行内 style，不新增全局 class。
- 零运行时依赖（devDependencies 只有 vitest），不要引入框架/打包器。

## 6. 命令速查

```bash
npm install     # 安装（仅 vitest）
npm test        # 跑测试
```

## 7. 分支与提交

- 一条需求 = 一个 Issue = 一个分支（`feature/req-<门户ID>-issue-<Issue号>`）= 一个 PR。
- 禁止直接向 main 提交；PR 正文含 `Closes #<issue>`。提交信息中文:`feat(<模块>): <说明> (#<issue>)`。

## 8. 禁区与反模式（会被评审直接打回）

- ❌ 修改其它模块文件、`main.js`、`index.html`、`style.css`（registry.js 只允许**末尾追加**）。
- ❌ 引入任何构建工具或运行时依赖。
- ❌ 只有 `html()` 输出、没有把可算逻辑抽成可单测的纯函数。

## 9. 踩坑与经验

- **测试环境没有 DOM**：`main.js` 里访问 `document` 必须包 `if (typeof document !== "undefined")`，
  否则 vitest 直接报 `document is not defined`（本仓库真实踩过）。
- **可测性**：`html()` 返回的字符串用断言校验；数值/排序/分级逻辑一定抽成纯函数单独测
  （参见 `host-resource-top5.js` 的 `cpuLevel`、`health.js` 的 `uptimeSeconds`）。
