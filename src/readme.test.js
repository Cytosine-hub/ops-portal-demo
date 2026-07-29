// 需求 #24 / Issue #11：README「快速开始」章节的验收测试（仅校验文档，不涉及业务模块）
//
// 本文件按代码审查【阻断】意见补充，为 TC-01~TC-05 提供自动化断言。
// 它是本需求唯一的非文档产物：不含业务逻辑、不被 index.html/main.js 加载，
// 只读取 README.md 做校验。TC-06 的白名单据此显式列出这两个文件（见文末）。
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

const HEADING = /^(#{1,6})\s*.*快速开始.*$/m;

// 取出「快速开始」标题行到下一个同级或更高级标题之间的正文
function quickStartSection(md) {
  const match = HEADING.exec(md);
  if (!match) return null;
  const level = match[1].length;
  const rest = md.slice(match.index + match[0].length);
  const next = new RegExp(`^#{1,${level}}\\s`, "m").exec(rest);
  return { heading: match[0], level, body: next ? rest.slice(0, next.index) : rest };
}

// 章节里的 ```bash ...``` 代码块内容
function codeBlocks(body) {
  return [...body.matchAll(/```(?:bash|sh|shell)?\n([\s\S]*?)```/g)].map((m) => m[1]);
}

const section = quickStartSection(readme);
const blocks = section ? codeBlocks(section.body) : [];
const commands = blocks.join("\n");

describe("README 快速开始章节", () => {
  it("TC-01 README.md 中存在 Markdown 格式的「快速开始」章节标题", () => {
    expect(section).not.toBeNull();
    expect(section.heading).toMatch(/^#{2,6}\s+.*快速开始/);
    expect(section.body.trim().length).toBeGreaterThan(0);
  });

  it("TC-02 章节包含安装依赖步骤，命令与项目包管理器（npm）一致", () => {
    expect(section.body).toMatch(/安装依赖/);
    expect(commands).toMatch(/^\s*npm (install|ci)\b/m);
    // 项目用 npm（存在 package-lock.json，无 yarn/pnpm lock），不应出现其它包管理器
    expect(existsSync(new URL("../package-lock.json", import.meta.url))).toBe(true);
    expect(commands).not.toMatch(/\b(yarn|pnpm)\b/);
  });

  it("TC-03 章节包含可执行的本地启动命令，且与仓库实际情况一致", () => {
    expect(section.body).toMatch(/启动/);
    // 启动命令必须真实存在于代码块中
    const startCommand = commands
      .split("\n")
      .find((line) => /serve|http\.server|npm (run )?start/.test(line));
    expect(startCommand).toBeTruthy();
    // 若文档以 npm script 作为启动命令，该 script 及其入口文件必须真实存在
    if (/npm (run )?start/.test(startCommand)) {
      const script = pkg.scripts?.start;
      expect(script).toBeTruthy();
      const entry = /node\s+(\S+)/.exec(script)?.[1];
      if (entry) expect(existsSync(new URL(entry, `file://${repoRoot}`))).toBe(true);
    }
  });

  it("TC-04 章节包含访问地址，且含协议/主机/端口", () => {
    const url = /https?:\/\/localhost:(\d{2,5})/.exec(section.body);
    expect(url).not.toBeNull();
    // 访问地址端口需与启动命令中的端口一致
    const portInCommand = /(?:-l|--listen|-p|--port|http\.server)\s+(\d{2,5})/.exec(commands);
    expect(portInCommand).not.toBeNull();
    expect(url[1]).toBe(portInCommand[1]);
  });

  it("TC-05 章节按安装依赖 → 启动项目 → 访问地址三步顺序描述", () => {
    const steps = [...section.body.matchAll(/^\s*(\d+)\.\s+(.*)$/gm)].map((m) => m[2]);
    expect(steps.length).toBe(3);
    expect(steps[0]).toMatch(/安装依赖/);
    expect(steps[1]).toMatch(/启动/);
    expect(steps[2]).toMatch(/访问/);
    // 正文中三步的出现顺序同样递增
    const iInstall = section.body.indexOf("安装依赖");
    const iStart = section.body.search(/启动/);
    const iVisit = section.body.search(/访问/);
    expect(iInstall).toBeLessThan(iStart);
    expect(iStart).toBeLessThan(iVisit);
  });

  it("TC-06 本次变更未改动 README.md 以外的源码/配置文件", (ctx) => {
    const base = ["origin/main", "main"].find((ref) => {
      try {
        execSync(`git rev-parse --verify ${ref}`, { cwd: repoRoot, stdio: "ignore" });
        return true;
      } catch {
        return false;
      }
    });
    if (!base) ctx.skip(); // 浅克隆环境拿不到基线分支时跳过

    const changed = execSync(`git diff --name-only ${base}...HEAD`, { cwd: repoRoot, encoding: "utf8" })
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean);
    // 白名单只有两项且逐字匹配：文档本身 + 本验收测试文件。
    // 不放行任意 `*.test.js`（上一轮审查判定那是给自己开后门），
    // 因此新增/改动任何其它测试或业务、配置文件都会让本用例变红。
    const ALLOWED = ["README.md", "src/readme.test.js"];
    const offenders = changed.filter((f) => !ALLOWED.includes(f));
    expect(offenders).toEqual([]);
    expect(changed).toContain("README.md");
  });
});
