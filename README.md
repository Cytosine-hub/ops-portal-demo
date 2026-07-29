# ops-portal-demo

运维门户网站 demo——「需求交付门户」全链路演示的目标仓库。

- 🌐 线上页面：https://cytosine-hub.github.io/ops-portal-demo/（合并到 main 自动发布）
- 每张页面卡片 = 一条经门户审批、AI Agent 开发、CI 验证的需求
- 测试:`npm test` · 开发规范：见 [agent.md](agent.md)

## 快速开始

本项目是纯静态站点，无构建步骤，本地运行只需三步：

1. **安装依赖**（只有 vitest，用于 `npm test`）

   ```bash
   npm install
   ```

2. **启动本地服务**（任意静态文件服务器均可）

   ```bash
   npx serve . -l 8300
   # 或：python3 -m http.server 8300
   ```

3. **访问页面**：浏览器打开 http://localhost:8300

> 注：`package.json` 里的 `npm start` 是静态化改造前的遗留脚本（其入口 `src/server.js` 已随静态化删除），本地启动请用上面的静态服务器命令。
