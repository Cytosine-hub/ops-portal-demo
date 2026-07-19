import { describe, expect, it } from "vitest";
import systemStatus, {
  formatSystemStatusMetrics,
  mockSystemStatus,
  renderSystemStatus,
} from "./system-status.js";
import { modules } from "./registry.js";

describe("system-status 模块（门户需求 #7 · Issue #7）", () => {
  it("TC-01 首页系统状态模块完整展示模拟数据", () => {
    const html = systemStatus.html();

    for (const label of [
      "当前系统负载",
      "QPS",
      "CPU load",
      "内存使用率",
      "CPU温度",
    ]) {
      expect(html).toContain(label);
    }

    expect(html).toContain(String(mockSystemStatus.qps));
    expect(html).toContain("data-system-status");
    expect(modules).toContain(systemStatus);
  });

  it("TC-02 系统状态指标数值格式展示正确", () => {
    const formatted = formatSystemStatusMetrics({
      currentLoad: 72.345,
      qps: 1280,
      cpuLoad: 2.678,
      memoryUsage: 83.456,
      cpuTemperature: 67.891,
    });

    expect(formatted.currentLoad.value).toBe("72.3%");
    expect(formatted.qps.value).toBe("1280");
    expect(formatted.cpuLoad.value).toBe("2.68");
    expect(formatted.memoryUsage.value).toBe("83.5%");
    expect(formatted.cpuTemperature.value).toBe("67.9°C");
  });

  it("TC-03 系统状态模块在边界模拟数据下正常展示", () => {
    const html = renderSystemStatus({
      currentLoad: 0,
      qps: 0,
      cpuLoad: 0,
      memoryUsage: 100,
      cpuTemperature: 0,
    });

    expect(html).toContain("0.0%");
    expect(html).toContain(">0<");
    expect(html).toContain("0.00");
    expect(html).toContain("100.0%");
    expect(html).toContain("0.0°C");
    for (const forbidden of ["NaN", "undefined", "null"]) {
      expect(html).not.toContain(forbidden);
    }
  });

  it("TC-04 系统状态模块在高负载模拟数据下展示正常", () => {
    const html = renderSystemStatus({
      currentLoad: 96.2,
      qps: 99999,
      cpuLoad: 12.34,
      memoryUsage: 98.8,
      cpuTemperature: 92.4,
    });

    expect(html).toContain("99999");
    expect(html).toContain("12.34");
    expect(html).toContain("98.8%");
    expect(html).toContain("92.4°C");
    expect(html).toContain("高负载");
    expect(html).toContain("#dc2626");
  });

  it("TC-05 模拟数据为空时系统状态模块异常处理正确", () => {
    const html = renderSystemStatus(null);

    expect(html).toContain("暂无系统状态数据");
    for (const forbidden of ["NaN", "undefined", "null"]) {
      expect(html).not.toContain(forbidden);
    }
  });

  it("TC-06 模拟数据字段缺失时提示或降级展示正确", () => {
    const html = renderSystemStatus({
      currentLoad: 34.2,
      qps: 480,
      cpuLoad: 1.25,
    });

    expect(html).toContain("34.2%");
    expect(html).toContain(">480<");
    expect(html).toContain("1.25");
    expect(html).toContain("内存使用率");
    expect(html).toContain("CPU温度");
    expect(html).toContain("暂无数据");
    for (const forbidden of ["NaN", "undefined", "null"]) {
      expect(html).not.toContain(forbidden);
    }
  });

  it("TC-07 系统状态模块刷新后展示最新模拟数据", () => {
    const first = renderSystemStatus({
      currentLoad: 45,
      qps: 320,
      cpuLoad: 1.2,
      memoryUsage: 50,
      cpuTemperature: 40,
    });
    const updated = renderSystemStatus({
      currentLoad: 65,
      qps: 860,
      cpuLoad: 2.4,
      memoryUsage: 72,
      cpuTemperature: 58,
    });

    expect(first).toContain(">320<");
    expect(updated).toContain(">860<");
    expect(updated).not.toContain(">320<");
    expect(updated).toContain("72.0%");
    expect(updated).toContain("58.0°C");
  });
});
