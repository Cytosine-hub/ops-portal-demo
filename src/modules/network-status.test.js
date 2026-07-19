import { describe, expect, it } from "vitest";
import networkStatus, { devices, onlineRate } from "./network-status.js";
import { modules } from "./registry.js";

describe("network-status 模块（需求 #5 · Issue #3）", () => {
  it("TC-01 设备清单不少于 4 台且字段完整", () => {
    expect(devices.length).toBeGreaterThanOrEqual(4);
    for (const d of devices) {
      expect(typeof d.name).toBe("string");
      expect(d.name.length).toBeGreaterThan(0);
      expect(typeof d.type).toBe("string");
      expect(d.type.length).toBeGreaterThan(0);
      expect(typeof d.online).toBe("boolean");
    }
    const types = devices.map((d) => d.type);
    for (const required of ["核心交换机", "汇聚交换机", "出口路由器", "防火墙"]) {
      expect(types).toContain(required);
    }
  });

  it("TC-02 在线率 = 在线数/总数 百分比四舍五入取整，全离线为 0，全在线为 100", () => {
    const dev = (online) => ({ name: "d", type: "t", online });
    expect(onlineRate([dev(true), dev(true), dev(true)])).toBe(100);
    expect(onlineRate([dev(false), dev(false)])).toBe(0);
    expect(onlineRate([dev(true), dev(false)])).toBe(50);
    // 2/3 = 66.67% → 67；1/3 = 33.33% → 33
    expect(onlineRate([dev(true), dev(true), dev(false)])).toBe(67);
    expect(onlineRate([dev(true), dev(false), dev(false)])).toBe(33);
    // 内置清单的在线率也应是 0-100 的整数
    const rate = onlineRate(devices);
    expect(Number.isInteger(rate)).toBe(true);
    expect(rate).toBeGreaterThanOrEqual(0);
    expect(rate).toBeLessThanOrEqual(100);
  });

  it("TC-03 卡片 HTML 包含在线率数字和每台设备的名称", () => {
    const html = networkStatus.html();
    expect(html).toContain(`${onlineRate(devices)}%`);
    for (const d of devices) {
      expect(html).toContain(d.name);
    }
    // 在线绿色●/离线红色●
    expect(html).toContain("●");
    expect(html).toContain("#16a34a");
    expect(html).toContain("#dc2626");
  });

  it("TC-04 不修改其他模块，模块 id 唯一", () => {
    // 模块已注册且未被后续追加的模块改动或移除（registry.js 只能追加，不修改已有条目）
    expect(modules).toContain(networkStatus);
    expect(modules[modules.indexOf(networkStatus)]).toBe(networkStatus);
    expect(modules[0].id).toBe("welcome");
    expect(modules[1].id).toBe("health");
    const ids = modules.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(networkStatus.id).toBe("network-status");
  });

  it("TC-05 正常路径：模块结构完整，卡片可正常渲染", () => {
    expect(networkStatus.team).toBe("网络组");
    expect(networkStatus.title).toBeTruthy();
    const html = networkStatus.html();
    expect(typeof html).toBe("string");
    expect(html).toContain("<table");
    // 每台设备一行数据
    expect(html.match(/<tr>/g).length).toBe(devices.length + 1); // 含表头行
  });

  it("TC-06 非法输入与边界条件：onlineRate 对空/非法输入返回 0 不抛错", () => {
    expect(onlineRate([])).toBe(0);
    expect(onlineRate(null)).toBe(0);
    expect(onlineRate(undefined)).toBe(0);
    expect(onlineRate("not-an-array")).toBe(0);
    expect(onlineRate(123)).toBe(0);
  });

  it("TC-07 权限校验：卡片为静态自包含展示，不暴露敏感配置信息", () => {
    const html = networkStatus.html();
    // 静态站点由部署层（GitHub Pages）控制访问；卡片本身不得泄露管理地址/凭据等敏感信息
    for (const sensitive of ["password", "secret", "token", "192.168.", "10.0."]) {
      expect(html.toLowerCase()).not.toContain(sensitive);
    }
    // 不发起任何外部请求，避免越权数据获取
    expect(html).not.toContain("fetch(");
    expect(html).not.toContain("<script");
  });
});
