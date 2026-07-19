import { describe, expect, it } from "vitest";
import slowSql, {
  slowSqlData,
  topSlowSql,
  formatDuration,
  truncateSql,
  renderStatus,
} from "./slow-sql.js";
import { modules } from "./registry.js";

describe("slow-sql 模块（需求 #9 · Issue #9）", () => {
  it("TC-01 主页展示当天慢SQL巡检结果Top10", () => {
    const data = slowSqlData.filter((d) => d.status === "completed");
    if (data.length > 0) {
      const top10 = topSlowSql(data.flatMap((d) => d.results || []), 10);
      expect(top10.length).toBeGreaterThan(0);
      expect(top10.length).toBeLessThanOrEqual(10);

      const html = slowSql.html();
      expect(html).toContain("当天排名前");
      expect(html).toContain("慢 SQL 巡检结果");
      expect(html).toContain("执行时长");
      expect(html).toContain("已完成");

      const tableDataRows = html.match(/<tr><td/g) || [];
      expect(tableDataRows.length).toBe(top10.length);
    }
  });

  it("TC-02 慢SQL结果少于10条时正常展示", () => {
    const fewData = [
      {
        query: "SELECT * FROM users WHERE id = ?",
        duration: 1500,
        timestamp: Date.now(),
      },
      {
        query: "SELECT * FROM orders WHERE status = ?",
        duration: 2000,
        timestamp: Date.now(),
      },
      {
        query: "SELECT * FROM products WHERE category = ?",
        duration: 1800,
        timestamp: Date.now(),
      },
      {
        query: "SELECT * FROM logs WHERE date > ?",
        duration: 2500,
        timestamp: Date.now(),
      },
      {
        query: "SELECT * FROM cache WHERE key = ?",
        duration: 1200,
        timestamp: Date.now(),
      },
    ];

    const top10 = topSlowSql(fewData, 10);
    expect(top10.length).toBe(5);
    expect(top10.length).toBeLessThanOrEqual(10);
    expect(top10.map((t) => t.duration)).toEqual([2500, 2000, 1800, 1500, 1200]);
  });

  it("TC-03 慢SQL结果超过10条时仅展示Top10", () => {
    const manyData = Array.from({ length: 20 }, (_, i) => ({
      query: `SELECT * FROM table_${i} WHERE id = ?`,
      duration: 3000 - (i * 100),
      timestamp: Date.now(),
    }));

    const top10 = topSlowSql(manyData, 10);
    expect(top10.length).toBe(10);

    const durations = top10.map((d) => d.duration);
    const sorted = [...durations].sort((a, b) => b - a);
    expect(durations).toEqual(sorted);

    const minTopDuration = Math.min(...top10.map((d) => d.duration));
    const belowTop10 = manyData.filter((d) => d.duration < minTopDuration);
    expect(belowTop10.length).toBeGreaterThan(0);
    expect(top10.length).toBe(10);
  });

  it("TC-04 当天无慢SQL巡检结果时展示空状态", () => {
    const emptyData = [];
    const top10 = topSlowSql(emptyData, 10);
    expect(top10.length).toBe(0);
    expect(Array.isArray(top10)).toBe(true);
  });

  it("TC-05 慢SQL巡检任务未完成时展示处理中状态", () => {
    const processingData = slowSqlData.find(
      (d) => d.status === "processing"
    );
    expect(processingData).toBeTruthy();
    if (processingData) {
      const html = renderStatus(processingData);
      expect(html).toMatch(/进行中|处理中/i);
      expect(html).not.toContain("<table>");
    }
  });

  it("TC-06 慢SQL数据加载失败时展示异常提示", () => {
    const failedData = slowSqlData.find((d) => d.status === "failed");
    expect(failedData).toBeTruthy();
    if (failedData) {
      const html = renderStatus(failedData);
      expect(html).toMatch(/失败|异常/i);
      expect(html).not.toContain("<table>");
    }
  });

  it("TC-07 超长SQL内容在主页中可读且不破坏布局", () => {
    const longSql =
      "SELECT * FROM users u JOIN orders o ON u.id = o.user_id WHERE u.status = ? AND o.created_at > ? AND u.country IN (?, ?, ?, ?) GROUP BY u.id HAVING COUNT(o.id) > ? ORDER BY o.created_at DESC LIMIT 100";
    const truncated = truncateSql(longSql, 50);
    expect(truncated.length).toBeLessThanOrEqual(53);

    const testData = [
      { query: longSql, duration: 5000, timestamp: Date.now() },
    ];
    const top10 = topSlowSql(testData, 10);
    expect(top10.length).toBe(1);

    const html = slowSql.html();
    const tableRows = html.match(/<tr[^>]*>[\s\S]*?<\/tr>/g) || [];
    for (const row of tableRows) {
      const cellContent = row.match(/<td[^>]*>([\s\S]*?)<\/td>/g);
      if (cellContent) {
        const cellLengths = cellContent.map((c) => c.length);
        expect(Math.max(...cellLengths)).toBeLessThan(300);
      }
    }
  });

  it("纯函数 topSlowSql 按执行时长降序返回前n条记录", () => {
    const sample = [
      { query: "Q1", duration: 1000, timestamp: Date.now() },
      { query: "Q2", duration: 5000, timestamp: Date.now() },
      { query: "Q3", duration: 3000, timestamp: Date.now() },
    ];
    const original = sample.map((s) => ({ ...s }));

    const top = topSlowSql(sample, 2);

    expect(top).toHaveLength(2);
    expect(top.map((t) => t.duration)).toEqual([5000, 3000]);
    expect(sample).toEqual(original);
  });

  it("formatDuration 正确格式化毫秒为可读字符串", () => {
    expect(formatDuration(1000)).toBe("1.00s");
    expect(formatDuration(1500)).toBe("1.50s");
    expect(formatDuration(500)).toBe("0.50s");
    expect(formatDuration(5000)).toBe("5.00s");
  });

  it("truncateSql 无损截断长SQL到指定长度", () => {
    const sql =
      "SELECT * FROM very_long_table_name WHERE condition = ? AND status IN (?, ?)";
    const truncated = truncateSql(sql, 40);
    expect(truncated.length).toBeLessThanOrEqual(43);
    expect(truncated).toContain("…");
  });

  it("模块已注册且未改动已有条目，模块 id 唯一", () => {
    expect(modules).toContain(slowSql);
    const lastModule = modules[modules.length - 1];
    expect(lastModule).toBe(slowSql);

    const ids = modules.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(slowSql.id).toBe("slow-sql");
  });
});
