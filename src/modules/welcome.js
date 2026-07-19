// 平台示例模块：说明这个页面如何运作
export default {
  id: "welcome",
  team: "平台",
  title: "👋 这是什么",
  html() {
    return (
      `<p>这里的每张卡片都是一条真实需求的交付产物：` +
      `团队成员在<strong>需求门户</strong>提交需求 → 组长审核 → AI 生成测试用例并双审 → ` +
      `本地 Agent（Claude Code）按 agent.md 规范测试先行开发 → PR + CI → 合并后自动发布到本页。</p>` +
      `<p style="margin-top:8px">想新增卡片？去门户提需求就行，不用写一行代码。</p>`
    );
  },
};
