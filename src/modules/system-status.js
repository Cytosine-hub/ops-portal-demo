// 运维组 · 门户需求 #7（Issue #7）：系统状态模拟数据展示
export const mockSystemStatus = {
  currentLoad: 62.4,
  qps: 1280,
  cpuLoad: 2.36,
  memoryUsage: 74.8,
  cpuTemperature: 58.6,
};

const metricDefinitions = [
  {
    key: "currentLoad",
    label: "当前系统负载",
    formatter: (value) => `${value.toFixed(1)}%`,
    high: (value) => value >= 90,
  },
  {
    key: "qps",
    label: "QPS",
    formatter: (value) => `${Math.round(value)}`,
    high: (value) => value >= 50000,
  },
  {
    key: "cpuLoad",
    label: "CPU load",
    formatter: (value) => value.toFixed(2),
    high: (value) => value >= 8,
  },
  {
    key: "memoryUsage",
    label: "内存使用率",
    formatter: (value) => `${value.toFixed(1)}%`,
    high: (value) => value >= 90,
  },
  {
    key: "cpuTemperature",
    label: "CPU温度",
    formatter: (value) => `${value.toFixed(1)}°C`,
    high: (value) => value >= 85,
  },
];

function hasMetricValue(data, key) {
  return (
    data &&
    Object.prototype.hasOwnProperty.call(data, key) &&
    typeof data[key] === "number" &&
    Number.isFinite(data[key])
  );
}

export function formatSystemStatusMetrics(data) {
  const source = data && typeof data === "object" ? data : {};
  return Object.fromEntries(
    metricDefinitions.map((metric) => {
      const hasValue = hasMetricValue(source, metric.key);
      const rawValue = hasValue ? source[metric.key] : null;

      return [
        metric.key,
        {
          label: metric.label,
          value: hasValue ? metric.formatter(rawValue) : "暂无数据",
          high: hasValue ? metric.high(rawValue) : false,
        },
      ];
    })
  );
}

export function systemStatusLevel(data) {
  const formatted = formatSystemStatusMetrics(data);
  return Object.values(formatted).some((metric) => metric.high)
    ? { text: "高负载", color: "#dc2626" }
    : { text: "正常", color: "#16a34a" };
}

export function renderSystemStatus(data) {
  if (!data || typeof data !== "object" || Object.keys(data).length === 0) {
    return `<p data-system-status>暂无系统状态数据</p>`;
  }

  const formatted = formatSystemStatusMetrics(data);
  const level = systemStatusLevel(data);
  const currentLoad = formatted.currentLoad.value;
  const rows = metricDefinitions
    .map((metric) => {
      const item = formatted[metric.key];
      const color = item.high ? ` style="color:#dc2626"` : "";
      return `<tr><td>${item.label}</td><td${color}>${item.value}</td></tr>`;
    })
    .join("");

  return (
    `<div data-system-status>` +
    `<div class="metric">${currentLoad}</div>` +
    `<p>运行状态：<span style="color:${level.color}">${level.text}</span></p>` +
    `<table>` +
    `<tr><th>指标</th><th>当前值</th></tr>` +
    rows +
    `</table>` +
    `</div>`
  );
}

export default {
  id: "system-status",
  team: "运维组",
  title: "🖥️ 系统运行状态",
  html(data = mockSystemStatus) {
    return renderSystemStatus(data);
  },
};
