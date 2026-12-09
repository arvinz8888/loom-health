# 文档索引

> 一个产品的思考过程，从"想做个人记忆"到"做一张儿童健康卡"。
> 建议阅读顺序：**v1.0 → 07 → 06 → 其余按需**。

## 必读（决策层）

| 文件 | 内容 | 状态 |
|---|---|---|
| **[00-product-thesis-v1.0.md](00-product-thesis-v1.0.md)** | **产品定义书 · 终版**：方向、形态、指标、路线图、风险 | ✅ **当前唯一有效版本** |
| [QUICKSTART.md](QUICKSTART.md) | 3 分钟上手 | ✅ |
| [RELEASE.md](RELEASE.md) | 发布检查清单 | ✅ |
| [08-delivery-plan.md](08-delivery-plan.md) | 交付流程（9 阶段 / 6 门） | ✅ |
| [specs/](specs/) | 功能规格与追踪矩阵 | ✅ |
| [adr/](adr/) | 架构决策记录（0001 技术栈 / 0002 存储加密） | ✅ |
| [agents/](agents/) | GitHub 自动化方案、P0 清单、Runbook、指标 | ✅ 方案待落地 |
| [07-review-synthesis.md](07-review-synthesis.md) | 五人对抗评审合并结论 | ✅ |
| [06-adversarial-review-log.md](06-adversarial-review-log.md) | 五人评审原文（投资人/大厂/合规/技术/用户） | ✅ |

## 参考（证据层）

| 文件 | 内容 | 状态 |
|---|---|---|
| [01-evidence-log-v0.1.md](01-evidence-log-v0.1.md) | 56 条证据 + 分级 + 待核实清单 | ✅ 仍有效 |
| [03-oss-landscape.md](03-oss-landscape.md) | 开源竞品六层地图（已修正"空位论"） | ✅ |
| [04-code-read-findings.md](04-code-read-findings.md) | Life Index / PDH / Graphiti 源码实读 | ✅ |
| [05-fork-or-build.md](05-fork-or-build.md) | 买 / 抄 / 写三分决策 | ✅ |

## 历史（过程层，不必读）

| 文件 | 说明 |
|---|---|
| [00-product-thesis-v0.1.md](00-product-thesis-v0.1.md) | 初版，被两人评审推翻 |
| [00-product-thesis-v0.2.md](00-product-thesis-v0.2.md) | 加入数仓视角 |
| [00-product-thesis-v0.3.md](00-product-thesis-v0.3.md) | 加入"模型吃掉这一层"，被五人评审 |
| [02-review-report-v1.md](02-review-report-v1.md) | 第一轮两人评审 |

## 一句话结论

> **v1.0 之前，这是一个"想解决所有人记忆问题"的产品。**
> **v1.0 之后，它是一个"在急诊走廊里能递出去的一张卡"。**
> **前者被五位评审杀死，后者活了下来。**

## 变更纪律

1. 任何决策变更，写进 v1.0 的 §15（决策变更记录），**只增不改**。
2. 新版本号覆盖旧版本，旧版本保留但标记"历史"。
3. 红线（v1.0 §8.1）任何一条变更，需要重新做合规评审。
