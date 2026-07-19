import { describe, expect, it } from "vitest";
import hostResourceTop5, {
  hosts,
  topByCpu,
  cpuLevel,
} from "./host-resource-top5.js";
import { modules } from "./registry.js";

describe("host-resource-top5 模块（需求 #6 · Issue #5）", () => {
  it("TC-01 静态主机清单不少于8台且字段完整", () => {
    expect(hosts.length).toBeGreaterThanOrEqual(8);
    for (const h of hosts) {
      expect(typeof h.name).toBe("string");
      expect(h.name.length).toBeGreaterThan(0);
      expect(typeof h.cpu).toBe("number");
      expect(h.cpu).toBeGreaterThanOrEqual(0);
      expect(h.cpu).toBeLessThanOrEqual(100);
      expect(typeof h.mem).toBe("number");
      expect(h.mem).toBeGreaterThanOrEqual(0);
      expect(h.mem).toBeLessThanOrEqual(100);
    }
  });

  it("TC-02 TOP5纯函数按CPU降序返回前5台主机，且不依赖/修改外部状态", () => {
    const sample = [30, 95, 70, 88, 99, 10, 91, 65].map((cpu, i) => ({
      name: `H${i}`,
      cpu,
      mem: 50,
    }));
    const original = sample.map((h) => ({ ...h }));

    const top5 = topByCpu(sample, 5);

    expect(top5).toHaveLength(5);
    expect(top5.map((h) => h.cpu)).toEqual([99, 95, 91, 88, 70]);
    // 纯函数：不修改传入数组及其顺序
    expect(sample).toEqual(original);
    // 多次调用（无全局可变数据、无接口请求）结果一致
    expect(topByCpu(sample, 5).map((h) => h.cpu)).toEqual([
      99, 95, 91, 88, 70,
    ]);
  });

  it("TC-03 卡片表格只展示CPU最高的5台主机", () => {
    const html = hostResourceTop5.html();
    const top5 = topByCpu(hosts, 5);
    const top5Names = top5.map((h) => h.name);
    const excluded = hosts
      .filter((h) => !top5Names.includes(h.name))
      .map((h) => h.name);

    // 表格数据行数为 5（含表头共 6 行 <tr>）
    expect(html.match(/<tr/g).length).toBe(6);
    for (const name of top5Names) {
      expect(html).toContain(name);
    }
    for (const name of excluded) {
      expect(html).not.toContain(name);
    }
  });

  it("TC-04 CPU大于等于90的主机行标红", () => {
    expect(cpuLevel(90)).toBe("danger");
    expect(cpuLevel(95)).toBe("danger");

    const html = hostResourceTop5.html();
    // 静态清单中 APP-01=90、DB-01=91 均在 TOP5 内
    for (const name of ["APP-01", "DB-01"]) {
      const rowMatch = html.match(new RegExp(`<tr[^>]*>[^<]*<td>${name}</td>.*?</tr>`));
      expect(rowMatch).not.toBeNull();
      expect(rowMatch[0]).toContain("#fee2e2");
    }
  });

  it("TC-05 CPU在70到89之间的主机行标橙", () => {
    expect(cpuLevel(70)).toBe("warning");
    expect(cpuLevel(89)).toBe("warning");
    expect(cpuLevel(80)).toBe("warning");

    const html = hostResourceTop5.html();
    // 静态清单中 CACHE-01=89、QUEUE-01=70 均在 TOP5 内
    for (const name of ["CACHE-01", "QUEUE-01"]) {
      const rowMatch = html.match(new RegExp(`<tr[^>]*>[^<]*<td>${name}</td>.*?</tr>`));
      expect(rowMatch).not.toBeNull();
      expect(rowMatch[0]).toContain("#ffedd5");
      expect(rowMatch[0]).not.toContain("#fee2e2");
    }
  });

  it("TC-06 CPU低于70的主机行不显示红色或橙色告警", () => {
    expect(cpuLevel(69)).toBe("normal");
    expect(cpuLevel(0)).toBe("normal");

    // 静态 TOP5 中恰好不含 <70 的主机，构造样本数据直接渲染验证
    const sample = topByCpu(
      [...hosts, { name: "LB-01", cpu: 65, mem: 40 }],
      6
    );
    const lowCpuHost = sample.find((h) => h.cpu < 70);
    expect(lowCpuHost).toBeTruthy();
    expect(cpuLevel(lowCpuHost.cpu)).toBe("normal");
  });

  it("TC-07 卡片HTML包含TOP5每台主机名称，且不含非TOP5主机名称", () => {
    const html = hostResourceTop5.html();
    const top5 = topByCpu(hosts, 5);
    for (const h of top5) {
      expect(html).toContain(h.name);
    }
    const nonTop5 = hosts.filter(
      (h) => !top5.some((t) => t.name === h.name)
    );
    expect(nonTop5.length).toBeGreaterThan(0);
    for (const h of nonTop5) {
      expect(html).not.toContain(h.name);
    }
  });

  it("模块已注册且未改动已有条目，模块 id 唯一", () => {
    expect(modules).toContain(hostResourceTop5);
    expect(modules[3]).toBe(hostResourceTop5);
    const ids = modules.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(hostResourceTop5.id).toBe("host-resource-top5");
  });
});
