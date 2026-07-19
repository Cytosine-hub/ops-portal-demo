// 数据库组 · 需求 #4 的静态化版本：构建信息与运行状态展示
export function uptimeSeconds(startedAt, now = Date.now()) {
  return Math.max(0, Math.round((now - startedAt) / 1000));
}

const pageLoadedAt = Date.now();

export default {
  id: "health",
  team: "数据库组",
  title: "💚 系统状态",
  html() {
    return (
      `<div class="metric">正常</div>` +
      `<p>页面加载时长：<span data-uptime>${uptimeSeconds(pageLoadedAt)}</span> 秒</p>` +
      `<p>版本：v1.0.0 · 交付需求：<a href="https://github.com/Cytosine-hub/ops-portal-demo/issues/1">Issue #1</a></p>`
    );
  },
};
