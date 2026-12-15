# Web V1.2.0 首批实施计划
> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox syntax.

**Goal**　修复 Windows 基线并完善搜索到首局的体验。
**Architecture**　沿用静态页生成、现有单人会话、独立同意统计及 Canvas。
**Tech Stack**　JS、Node test、esbuild、Workers。
**Spec**　[需求](../specs/2026-12-15-rare-air-web-v1.2.0-design.md) · [总计划](../../plans/2026-12-15-web-v1.2.0-roadmap.md)

## Global Constraints
只在本地测试，保留 11 语、3 秒准备、30 秒时钟、服务器判分。禁止采集答案、标识、查询参数。

## Review Focus
盘符、CRLF、本地化跳转、重复初始化、撤回同意、退出计时状态。

### 1 基线
- [x] npm test 复现失败。test/flight-identity.test.js 用 fileURLToPath 转换 resolveDir，test/site.test.js 统一换行。npm run check、npm test 要求全绿。
### 2 直达
- [x] test/site.test.js 验证各语言无限练习页链接，test/flight-identity.test.js 验证直达只开始一次。scripts/build-site.mjs 和 scripts/build-localized-site.mjs 生成 #practice 路径。public/app.js 在 initialize 成功后消费。
### 3 统计
- [x] test/analytics.test.js 验证同意、撤回与字段过滤，public/analytics.js 只收枚举。public/app.js 按首次可答、首题和完赛状态去重。检查隐私说明与语言覆盖。
### 4 倒计时
- [x] 测试 6、5、0 秒与退出状态。public/app.js、public/relay.js 和样式实现红色边光及低动态降级。运行站点构建、类型检查、测试、浏览器检查，记录结果。
## 本批核验

- 基线 9581b67。补齐依赖后 74 项通过、2 项失败。修复测试路径和换行后 80 项通过。新增行为验证后 86 项通过。
- 本地站点覆盖 11 语。练习落地页使用对应语言首页 #practice，消费后移除片段；房间、好友、护照和挑战参数优先。
- 新版同意后才收集游戏事件。首答为第一次有效期内主动提交，不记录内容；第一题超时单独统计。多标签重复请求用 D1 已有写入结果区分。事件量受统计同意、拦截和网络丢包影响。
- 独立复查后修复短屏返回入口、好友邀请优先、重复计数、首答与授权范围问题。真实时钟验证 5 秒触发、超时退出。布局测试覆盖 320×740、390×844、768×900、1360×860、390×380，使用 Chromium 模拟，未执行真机输入法测试。
- 下一批按总计划继续 A 首页与角色对照，保留现有功能直至新模块可用。未修改题库内容、积分或正式发布版本号。
