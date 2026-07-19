// 数据库组 · 需求 #9（Issue #9）：慢 SQL 巡检结果 Top10
// 演示不同场景的数据：completed/processing/failed/empty
export const slowSqlData = [
  {
    status: "completed",
    results: [
      {
        query:
          "SELECT u.id, u.name, COUNT(o.id) as order_count FROM users u LEFT JOIN orders o ON u.id = o.user_id WHERE u.status = ? GROUP BY u.id HAVING COUNT(o.id) > ? ORDER BY order_count DESC",
        duration: 5234,
        timestamp: Date.now() - 3600000,
      },
      {
        query:
          "SELECT * FROM product_inventory WHERE warehouse_id = ? AND last_updated < ? AND quantity < reorder_level",
        duration: 4856,
        timestamp: Date.now() - 3600000,
      },
      {
        query:
          "SELECT l.id, l.user_id, l.action, l.created_at FROM access_logs l WHERE l.created_at BETWEEN ? AND ? ORDER BY l.created_at DESC LIMIT 10000",
        duration: 4523,
        timestamp: Date.now() - 3600000,
      },
      {
        query:
          "SELECT t1.*, t2.balance FROM transaction_history t1 JOIN wallet t2 ON t1.wallet_id = t2.id WHERE t1.user_id = ? ORDER BY t1.created_at DESC",
        duration: 4120,
        timestamp: Date.now() - 3600000,
      },
      {
        query:
          "SELECT department, COUNT(*) as employee_count, AVG(salary) as avg_salary FROM employees WHERE hire_date > ? GROUP BY department",
        duration: 3987,
        timestamp: Date.now() - 3600000,
      },
      {
        query:
          "SELECT * FROM cache_data WHERE expires_at < ? AND status = 'active'",
        duration: 3654,
        timestamp: Date.now() - 3600000,
      },
      {
        query:
          "SELECT customer_id, SUM(amount) as total_spent FROM orders WHERE created_at BETWEEN ? AND ? GROUP BY customer_id HAVING SUM(amount) > ?",
        duration: 3421,
        timestamp: Date.now() - 3600000,
      },
      {
        query:
          "SELECT id, name, status FROM resource_pool WHERE region = ? AND capacity_used >= capacity_limit * 0.8",
        duration: 3256,
        timestamp: Date.now() - 3600000,
      },
      {
        query:
          "SELECT * FROM session_data WHERE last_activity < ? AND user_agent LIKE ?",
        duration: 3123,
        timestamp: Date.now() - 3600000,
      },
      {
        query:
          "SELECT tag, COUNT(*) as usage_count FROM document_tags WHERE category = ? GROUP BY tag ORDER BY usage_count DESC LIMIT 50",
        duration: 2987,
        timestamp: Date.now() - 3600000,
      },
      {
        query:
          "SELECT schema_name FROM information_schema.schemata WHERE schema_name NOT IN (?, ?, ?)",
        duration: 2845,
        timestamp: Date.now() - 3600000,
      },
      {
        query:
          "SELECT e.id, e.name, d.department_name FROM employees e LEFT JOIN departments d ON e.dept_id = d.id WHERE e.salary > ?",
        duration: 2712,
        timestamp: Date.now() - 3600000,
      },
    ],
  },
  {
    status: "processing",
    results: null,
  },
  {
    status: "failed",
    results: null,
  },
  {
    status: "completed",
    results: [],
  },
];

export function topSlowSql(list, n = 10) {
  if (!Array.isArray(list)) return [];
  return [...list].sort((a, b) => b.duration - a.duration).slice(0, n);
}

export function formatDuration(milliseconds) {
  return (milliseconds / 1000).toFixed(2) + "s";
}

export function truncateSql(sql, maxLength = 50) {
  if (sql.length <= maxLength) return sql;
  return sql.substring(0, maxLength - 1) + "…";
}

const STATUS_STYLE = {
  completed: ' style="color:#059669;"',
  processing: ' style="color:#f59e0b;"',
  failed: ' style="color:#dc2626;"',
};

const STATUS_TEXT = {
  completed: "✓ 已完成",
  processing: "⏳ 进行中",
  failed: "✗ 失败",
};

function sqlRow(sql) {
  return `<tr><td style="max-width:300px;word-break:break-word;">${truncateSql(
    sql.query,
    60
  )}</td><td>${formatDuration(sql.duration)}</td></tr>`;
}

export function renderStatus(statusData) {
  if (!statusData) {
    return `<p style="color:#6b7280;">暂无巡检数据</p>`;
  }

  if (statusData.status === "processing") {
    return `<p style="color:#f59e0b;">⏳ 当天巡检进行中，请稍候...</p>`;
  }

  if (statusData.status === "failed") {
    return `<p style="color:#dc2626;">✗ 巡检数据加载失败，请重试</p>`;
  }

  const results = statusData.results || [];
  if (results.length === 0) {
    return `<p style="color:#6b7280;">当天暂无慢 SQL 记录</p>`;
  }

  const top10 = topSlowSql(results, 10);
  const rows = top10.map(sqlRow).join("");

  return (
    `<p>当天排名前 ${top10.length} 的慢 SQL 巡检结果（总计 ${results.length} 条）</p>` +
    `<p${STATUS_STYLE[statusData.status]}>状态：${STATUS_TEXT[statusData.status]}</p>` +
    `<table>` +
    `<tr><th>SQL 语句</th><th>执行时长</th></tr>` +
    rows +
    `</table>` +
    `<p style="font-size:0.9em;color:#9ca3af;">执行时长按降序排列</p>`
  );
}

export default {
  id: "slow-sql",
  team: "数据库组",
  title: "🐢 慢 SQL Top10",
  html() {
    return renderStatus(slowSqlData[0]);
  },
};
