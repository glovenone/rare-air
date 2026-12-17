# RARE Air 网站 1.2.0 归档与回退

2026-12-17 北京时间 09:59 · [正式网站](https://krillionunlimited.top/) 已上线，Cloudflare 确认 100% 流量使用新版。生产源码为 main 上的 c51c0a6，和正式标签相比仅增加文档与截图。

| 标识 | 用途 |
| --- | --- |
| web-v1.0.0 | 已有历史标签，保留原指向 |
| web-v1.1.0 | 本轮优化前的源码基线，提交 9581b6728bf9b147c224ea48274af6db6bb216d6 |
| web-v1.2.0 | 正式版标签对应 d9716ecfd0b96d446519bebed89b4f385b7f8bb2 |

[设计取舍](../docs/plans/2026-12-15-homepage-decisions.md) · [原始路线图](../docs/plans/2026-12-15-web-v1.2.0-roadmap.md) · [第一轮验收](../docs/plans/2026-12-15-web-acceptance.md) · [后续各轮验收](../docs/plans/2026-12-16-web-acceptance.md) · [题库维护](../content/question-maintenance.md)

## 验收范围

网站 11 语首页版本标识改为 1.2.0。普通题库 3331 题，独立英语飞行 40 题，每日与历史排题保持原样。包括新版美术、移动布局、多人接力、英语飞行、好友挑战、游客积分和经同意才启动的统计。新增 D1 迁移 0007_challenges.sql。未更改 Android、iOS、微信的发行版本。

- 重新生成题库和 121 个页面，类型检查、123 项自动测试、9 组本地 D1/DO 集成、移动资源构建、Wrangler 离线打包均通过。新增题的难度及语言自然度仍需持续试玩。
- 对照历史上线提交 8927f3c 和基线 9581b67，public、src、scripts、migrations、wrangler.jsonc 及 package.json 一致。内存 SQLite 按顺序应用迁移，0007 后旧会话和分数不变，旧格式仍可写入，完整性及外键检查通过。未做生产恢复演练。
- 上线前部署为 5672af4a-369a-459e-b352-6e0141bc863a，已记录 D1 Time Travel 恢复点。生产库已执行 0007_challenges.sql，无待执行迁移。当前部署为 73c10d41-da63-4f31-8ac8-a1bee3c24b93。
- 正式站 121 个页面、11 语首页、22 组下载入口、站点地图、robots、GA4 配置和无广告检查通过。Android APK 分段请求返回 206，Apple 商店页返回 200。每日开题、自由练习、主题与章节练习、英语飞行、挑战创建与撤销、普通和英语私人 AI 接力均已核验。未测试公开匹配与生产排行榜写入。
- 中英阿界面通过浏览器检查。拒绝统计时不请求分析脚本。同意后记录页面浏览、模式选择、开局、首答和首题未得分事件。测试拦截第三方请求，GA4 后台实际接收待观察。

## 从 Git 恢复独立副本

在空目录执行，选择目标标签。不要覆盖现有工作区。

```powershell
git clone --branch web-v1.1.0 --single-branch https://github.com/glovenone/rare-air.git rare-air-rollback
Set-Location rare-air-rollback
git rev-parse HEAD
npm ci
npm run check
npm test
```

核对旧版 HEAD 与上表相同。恢复新版则将标签换成 web-v1.2.0，并使用不同的空目录。标签固定保留，后续修复用新提交与新标签。源码归档不含生产数据、密钥或账号。

## 线上回退

1. 需要回退时先处理进行中的接力、英语飞行和好友挑战。确认旧版兼容当前绑定与数据，再通过 Cloudflare 的 Worker 部署历史恢复经确认的发布前版本，并复验官网、排行与积分。旧版无法处理部分新模式的进行中会话。
2. 0007 只增加挑战表及部分唯一索引。代码回退保留新结构和成绩，不删表、不用旧快照覆盖新增数据。遇到数据异常先在隔离副本核对，再单独决定恢复方案。
