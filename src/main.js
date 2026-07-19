import { modules } from "./modules/registry.js";

// 把注册表中的模块渲染为页面卡片。每个模块：{ id, team, title, html() }
export function renderModules(list) {
  return list
    .map(
      (m) =>
        `<article class="card" data-module="${m.id}">
  <h2>${m.title}<span class="team">${m.team}</span></h2>
  <div class="body">${m.html()}</div>
</article>`
    )
    .join("\n");
}

// 测试环境（Node）没有 DOM，仅浏览器中执行渲染
if (typeof document !== "undefined") {
  const app = document.getElementById("app");
  if (app) app.innerHTML = renderModules(modules);
}
