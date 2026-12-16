# RARE Air 题库维护

从[审核清单](question-review.md)查找中文题干、题号、答案数量和未入选原因。修改请点清单中的来源文件，直接编辑对应表格行。清单和服务端文件会自动生成，改它们会在下次构建时被覆盖。

## 提交一道备选题

在[待审表](workshop/review.md)末尾加一行即可。初稿只写中文也可以，状态选“待审”。下面是格式示例。

```text
| desk-example | 待审 | EVERYDAY | 时钟上的哪根针走得最快？ | 秒针 | 单答案题，需改成至少有三个独立答案的题。 |
```

漏判也可以记在这里。填写原题号、界面语言、漏收的词和适用理由，不写玩家姓名或账号。先核查是否属于已有答案的别名，避免多人用同义词重复得分。

## 审核与修改

| 文件 | 内容 |
|---|---|
| [生活和游戏](workshop/extras.md) | 扑克牌、棋类、时钟、餐食、摄影等 |
| [日历](workshop/calendar.md) | 季度、月份和英文拼写 |
| [颜色](workshop/flags.md) | 旗面基本色，可参考 [Flagpedia 旗帜目录](https://flagpedia.net/sovereign-states) |
| [字母](workshop/language.md) | 重复、单次、共有字母 |
| [数字](workshop/numbers.md) | 骰子、时间、质数、公约数 |
| [多人题](workshop/relay.md) | 大答案集，包含日历、字母、台球等。八球可查 [WPA 比赛规则](https://wpapool.com/wp-content/uploads/2025/10/2025.09.15-WPA-Rules-NP.pdf) |
| [待审和退回](workshop/review.md) | 记录缺陷和调整建议，退回的题保留历史原因 |

- “合格”表示编辑判断题意明确、范围封闭、答案已列全并核对过译名。程序再检查格式、编号、题干重复、答案数、别名冲突。程序无法证明事实正确、语义无歧义或答案穷尽。
- “待审”用于未写完、缺少译文或尚未验证的题。“不合格”需要说明退回原因。两者均不会进入新构建的题库。要暂停已发布的新题，保留原行，把状态改为“不合格”并记录原因。
- 一题占一行，从左到右是编号、状态、类别、题干、答案、审核说明。编号用小写英文字母开头，可含数字和连字符，发布后不改号。可用的类别见 [校验脚本](../scripts/build-workshop.mjs)。
- 题干和每个答案按英语、简中、西班牙语、法语、葡萄牙语、德语、日语、韩语、俄语、阿拉伯语、印尼语排列，用 `~` 分隔。英语为内容源。每个答案中用 `/` 增补同语言别名。不同答案间用半角分号分隔。单个英文字母或 0 到 99 的整数可只填一次。单元格不要包含竖线。
- 每题 3 到 60 个独立答案，同义词不增加答案数。按常见到冷门排列，构建时按顺序分成 1 到 4 档，落入现有的 100、250、500、1000 米计分。修改已有题的答案顺序时复核分值。
- 题库文件只在构建时读取。运行 `npm run questions:build` 更新清单和服务端新题，再用 `npm run bank:build` 同步网站文案和各语言数量，运行 `npm run check` 与 `npm test`。若出现“校验失败”，构建终止并保留上次成功生成的题库。修复错误或明确退回问题题目，再重新构建。

## 扩展题库

[扩展审核清单](pool-index.md)按题号列出中文题干、标准答案、别名、独立答案数及未入选原因。清单由 [题库构建脚本](../scripts/build-pools.mjs)生成。原手编题继续使用上面的表格。

要临时停用一道扩展题，请在 [暂停记录](pool-review.json) 添加题号与原因，例如 `{"board-knight-e5":"复核坐标提示"}`。执行 `npm run bank:build` 后在清单的“未入选”区查找该题号。修订后移除对应键再构建。每条规则的参数决定题号，请勿把已有题号分配给其他题意。构建遇到题干或标准答案集合重复会跳过并记录，遇到译文缺失、答案别名冲突等问题会中止。构建后运行 `npm run check` 和 `npm test`。

扩展题每题有 3 至 100 个独立答案。相同答案可在多道题使用，别名与译名不单独计数。按答案顺序分档，档位未经玩家答题频率校准。题库仅在本地构建，不在答题时请求外部数据。

- [词汇与字谜](../src/pools/words.js)使用已有多语词表，答案来自展示的词或给定的字母范围。拼写线索以英语为准。
- [数字与生活推理](../src/pools/puzzles.js)按有限范围求解。[棋盘](../src/pools/board.js)按空棋盘的一步走法枚举落点。
- [日历](../src/pools/calendar.js)用 UTC 计算[公历](https://aa.usno.navy.mil/faq/calendars)日期。[音乐](../src/pools/music.js)根据[和弦](https://openmusictheory.github.io/triads.html)和[音阶](https://openmusictheory.github.io/scales.html)的半音间隔计算，支持同音异名。
- [地理和足球](../src/pools/atlas.js)使用[联合国会员国](https://www.un.org/en/about-us/member-states)、[联合国地理分区](https://unstats.un.org/unsd/methodology/m49/)、[World Factbook 历史资料](https://github.com/iancoleman/cia_world_factbook_api)及 [OpenFootball 世界杯数据](https://github.com/openfootball/worldcup.json)，赛果对照[国际比赛记录](https://github.com/martj42/international_results)。国名依赖 Node 的 ICU 数据，升级环境后需比对清单变动。

## 使用范围

这批新题进入自由练习和对应的主题练习。普通接力按容量筛选，双人最少 15 个答案，三人最少 25 个，六人最少 35 个，十人最少 50 个。已开局的题目快照不变。每日及历史日期仍使用原始调度，章节按固定题号出题。英语学习有独立的英文拼写和释义规则。

原有 607 题仍按[原题库规范](EDITORIAL.md)维护，译名和别名见[翻译规范](translations/README.md)。开放词汇表在 [flight-lexicon.js](../src/flight-lexicon.js)，封闭词汇集合在 [flight-sets.js](../src/flight-sets.js)。请勿把完整答案放入 public 目录。
