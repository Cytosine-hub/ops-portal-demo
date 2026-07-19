// 主机组 · 需求 #6（Issue #5）：主机资源水位 TOP5 卡片
// 静态主机清单：name/cpu/mem 字段完整，cpu、mem 为 0-100 的百分比数值
export const hosts = [
  { name: "WEB-01", cpu: 95, mem: 80 },
  { name: "DB-01", cpu: 91, mem: 85 },
  { name: "APP-01", cpu: 90, mem: 70 },
  { name: "CACHE-01", cpu: 89, mem: 60 },
  { name: "QUEUE-01", cpu: 70, mem: 50 },
  { name: "LB-01", cpu: 65, mem: 40 },
  { name: "MON-01", cpu: 40, mem: 30 },
  { name: "LOG-01", cpu: 20, mem: 10 },
];

// 按 CPU 使用率降序取前 n 台主机（默认 5）；纯函数，不修改入参、不读写外部状态
export function topByCpu(list, n = 5) {
  if (!Array.isArray(list)) return [];
  return [...list].sort((a, b) => b.cpu - a.cpu).slice(0, n);
}

// CPU 告警等级：>=90 危险（红），70-89 警告（橙），其余正常
export function cpuLevel(cpu) {
  if (cpu >= 90) return "danger";
  if (cpu >= 70) return "warning";
  return "normal";
}

const LEVEL_STYLE = {
  danger: ' style="background:#fee2e2;color:#991b1b;"',
  warning: ' style="background:#ffedd5;color:#9a3412;"',
  normal: "",
};

function hostRow(h) {
  return `<tr${LEVEL_STYLE[cpuLevel(h.cpu)]}><td>${h.name}</td><td>${h.cpu}%</td><td>${h.mem}%</td></tr>`;
}

export default {
  id: "host-resource-top5",
  team: "主机组",
  title: "🖥️ 主机资源水位 TOP5",
  html() {
    const rows = topByCpu(hosts, 5).map(hostRow).join("");
    return (
      `<p>CPU 使用率最高的 5 台主机（共 ${hosts.length} 台）</p>` +
      `<table>` +
      `<tr><th>主机名</th><th>CPU%</th><th>内存%</th></tr>` +
      rows +
      `</table>`
    );
  },
};
