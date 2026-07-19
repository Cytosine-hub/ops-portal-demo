// 网络组 · 需求 #5（Issue #3）：核心网络设备在线状态总览
// 静态设备清单：name/type/online 字段完整，不含管理地址等敏感信息
export const devices = [
  { name: "CORE-SW-01", type: "核心交换机", online: true },
  { name: "AGG-SW-01", type: "汇聚交换机", online: true },
  { name: "AGG-SW-02", type: "汇聚交换机", online: false },
  { name: "EDGE-RT-01", type: "出口路由器", online: true },
  { name: "FW-01", type: "防火墙", online: true },
];

// 在线率（百分比，四舍五入取整）；空清单或非法输入返回 0，保证不抛错
export function onlineRate(list) {
  if (!Array.isArray(list) || list.length === 0) return 0;
  const online = list.filter((d) => d && d.online === true).length;
  return Math.round((online / list.length) * 100);
}

function statusDot(online) {
  return online
    ? `<span style="color:#16a34a">●</span> 在线`
    : `<span style="color:#dc2626">●</span> 离线`;
}

export default {
  id: "network-status",
  team: "网络组",
  title: "📡 网络设备在线状态",
  html() {
    const rows = devices
      .map(
        (d) =>
          `<tr><td>${d.name}</td><td>${d.type}</td><td>${statusDot(d.online)}</td></tr>`
      )
      .join("");
    return (
      `<div class="metric">${onlineRate(devices)}%</div>` +
      `<p>设备在线率（${devices.filter((d) => d.online).length}/${devices.length} 在线）</p>` +
      `<table>` +
      `<tr><th>名称</th><th>类型</th><th>状态</th></tr>` +
      rows +
      `</table>`
    );
  },
};
