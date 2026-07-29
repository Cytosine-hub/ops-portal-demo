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

2. **启动本地服务**：用任意静态文件服务器托管仓库根目录即可。
   请勿使用 `npm start`——`package.json` 中的 `start` 脚本指向静态化改造时
   已删除的 `src/server.js`，执行会直接报错。

   ```bash
   python3 -m http.server 8300
   # 或：npx serve . -l 8300
   ```

3. **访问页面**：浏览器打开 http://localhost:8300
