# RARE Air 网站 1.2.0 归档与回退

2026-12-16 · 本次仅交付 GitHub 分支与附注标签。用户已暂缓上线。未合并 main、未执行远端迁移、未部署 Worker、未上传商店。

| 标识 | 用途 |
| --- | --- |
| web-v1.0.0 | 已有历史标签，保留原指向 |
| web-v1.1.0 | 本轮优化前的源码基线，提交 9581b6728bf9b147c224ea48274af6db6bb216d6 |
| web-v1.2.0 | 正式版源码，基于已验收的 0540609，发布分支 web/v1.2.0 |

[设计取舍](../docs/plans/2026-12-15-homepage-decisions.md) · [原始路线图](../docs/plans/2026-12-15-web-v1.2.0-roadmap.md) · [第一轮验收](../docs/plans/2026-12-15-web-acceptance.md) · [后续各轮验收](../docs/plans/2026-12-16-web-acceptance.md) · [题库维护](../content/question-maintenance.md)

## 验收范围

网站 11 语首页版本标识改为 1.2.0。普通题库 3331 题，独立英语飞行 40 题，每日与历史排题保持原样。包括新版美术、移动布局、多人接力、英语飞行、好友挑战、游客积分和经同意才启动的统计。新增 D1 迁移 0007_challenges.sql。未更改 Android、iOS、微信的发行版本。

- 重新生成题库和 121 个页面，类型检查、123 项自动测试、9 组本地 D1/DO 集成、移动资源构建、Wrangler 离线打包均通过。新增题的难度及语言自然度仍需持续试玩。
- 对照历史上线提交 8927f3c 和基线 9581b67，public、src、scripts、migrations、wrangler.jsonc 及 package.json 一致。内存 SQLite 按顺序应用迁移，0007 后旧会话和分数不变，旧格式仍可写入，完整性及外键检查通过。未做生产恢复演练。
- 归档前官网 API 返回 607 题，首页保留 Android 1.0.13、Apple 入口及 GA4 配置。Wrangler 未取得指定 Worker 和 D1 的读取权限，当前生产版本 ID、迁移状态与恢复点尚未核实。历史部署编号只作线索。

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

## 后续发布与线上回退

1. 获得上线指令后，重新核对 main 差异、实际账号、rare-daily 的当前活动版本与路由、rare-daily-db 的迁移列表。记录部署前 Worker 版本 ID、D1 Time Travel 恢复点并验证可恢复性。资料保存在受限位置。
2. 确认迁移列表只含预期变更，再应用 0007 和部署已核实的版本。检查官网多语首页、题库、开局、分享挑战、多人接力、下载链接、统计同意机制与广告关闭状态。记录部署编号和结果。
3. 需要回退时先处理进行中的接力、英语飞行和好友挑战。确认旧版兼容当前绑定与数据，再通过 Cloudflare 的 Worker 部署历史恢复经确认的发布前版本，并复验官网、排行与积分。旧版无法处理部分新模式的进行中会话。
4. 0007 只增加挑战表及部分唯一索引。代码回退保留新结构和成绩，不删表、不用旧快照覆盖新增数据。遇到数据异常先在隔离副本核对，再单独决定恢复方案。
