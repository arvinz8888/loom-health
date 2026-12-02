# Fork or Build · 决策报告

| 项 | 内容 |
|---|---|
| 日期 | 2026-12-02 |
| 输入 | 实读 Life Index / ChainlessChain PDH / Graphiti 源码 |
| 问题 | 用第三方开源做底座，还是自建？ |
| 结论 | **不 fork 任何项目；核心自建；其余按"买 / 抄 / 写"三分** |

---

## 0. 结论先行

| 判断 | 说明 |
|---|---|
| **不 fork Life Index** | 不是代码不兼容，是**宪法不兼容** |
| **不 fork PDH** | 42,962 文件 / 2.2GB，fork 等于接手一个平台，不是接一个库 |
| **但要深度借鉴两者** | PDH 是 **MIT**，可以合法抄代码；Life Index 的 claim 模型可以抄设计 |
| **真正要自己写的只有两块** | 事件合并、诊断 |
| **先做 3 天 spike 再定** | 验证 PDH 能否作为依赖，而不是 fork |

---

## 1. 两项待办的结果

### 1.1 PDH 的 Analysis Skills：有分析层，但只到"描述"

**5 个 skill：**

| Skill | 做什么 |
|---|---|
| `analysis.spending` | 消费聚合 |
| `analysis.relations` | 人物关系（跨源合并后统计互动） |
| `analysis.footprint` | 地理足迹 |
| `analysis.interests` | 兴趣画像 |
| `analysis.timeline` | 跨源叙事时间线 |

**它的设计原则，和我们完全同源：**

> "通用 Q&A 把所有聚合都丢给 LLM，**算账靠 token 概率**不安全。
> 每个聚合维度应该有一个确定性的'分析骨架'，LLM 只做最后一步语言化，**数字必须落到 vault 查询结果上**。"

**统一输出：**

```ts
type SkillResult = {
  skill: string;
  summary: TSummary;
  breakdown?: TBreakdown[];
  trend?: { monthKey, ... }[];
  citations: string[];        // eventId 列表，必填非空
  llm_commentary?: string;    // 1-2 句，无 LLM → null
};
```

**它列了 10 个 forward-looking traps，其中三个正是我们担心的问题：**

| Trap | 它怎么防 |
|---|---|
| T1 数值由 LLM 生成 | 永远在代码里求和，prompt 只接收算好的数字 |
| T5 narrative 编新事件 | prompt 写 "ONLY summarize the events listed"，再做 post-validate 子串匹配 |
| T6 聚类编出例子 | example 必须是输入 title 之一的子串 |

**结论：**
> **它把"描述性聚合"做到了工业级（防幻觉、强制 citation、后置校验）。**
> **但它只回答"多少 / 哪些 / 什么时候"，不回答"为什么 / 该怎么办"。**

→ **诊断层仍然空缺。** 我们的空位再缩一截，但还在。

### 1.2 Life Index 的 materialize：有物化模式，但用在了导航上

`tools/index_tree/materialize.py`，715 行，注释第一句：

> `"""Deterministic materialized Index B navigation documents."""`

它做的事：
- 按 facet（weather / location / topic / project / tag / people）物化导航文档
- 有 `manifest.json`，含 `schema_version`、`doc_hash`（sha256）、`scopes{date_from, date_to}`
- **增量**：比对 scope 与 `doc_hash`，只重建变化的
- 明确声明：**"It is not a summary and does not..."**

**结论：**
> **"manifest + 内容哈希 + scope 失效"这套物化模式，它是打通的、生产级的。**
> **但它物化的是"导航目录"，不是"查询驱动的数据表"。**

→ **物化模式可直接抄；物化的对象要自己定义。**

---

## 2. 新事实：PDH 是 MIT

```
MIT License
Copyright (c) 2025 ChainlessChain Team
```

这改变了判断。

| 协议 | 能做什么 | 不能做什么 |
|---|---|---|
| **MIT（PDH）** | 抄代码、改、闭源、商用，只需保留版权声明 | 几乎无限制 |
| **AGPL-3.0（Life Index）** | 抄，但衍生作品也要 AGPL；网络服务也算 | 做成闭源商业产品有风险 |
| **Apache-2.0（Graphiti）** | 抄、改、商用，含专利授权 | 需保留 NOTICE |
| **AGPL-3.0（Immich）** | 同上 | 同上 |

> **如果要做开源产品，AGPL 不是问题；如果将来要做商业版，AGPL 是。**
> **PDH 的 MIT 是这份报告里最有价值的发现之一。**

---

## 3. 决策框架：不是"fork 或自建"，是四种关系

大多数团队把选择简化为二元，这是错的。实际有四种：

| 关系 | 含义 | 代价 | 什么时候用 |
|---|---|---|---|
| **Fork** | 分叉代码，**继承其架构与治理** | 长期维护分叉；上游合并冲突 | 上游宪法与你一致，且你要改内核 |
| **Depend** | 作为依赖/服务接入 | 跟随上游版本；受其 API 约束 | 能力通用且成熟 |
| **Borrow** | 抄设计，不抄代码 | 自己实现一遍 | 设计好但实现耦合/协议不合 |
| **Build** | 完全自建 | 最贵 | **它定义了你的产品** |

**判据只有一条：**

> **这项能力是否"定义了产品"？**
> 是 → Build（哪怕有现成的）
> 否 → 按成熟度选 Depend / Borrow

---

## 4. 逐项评分：谁满足"定义性能力"

先定义产品的八项定义性能力（缺一项就不是这个产品）：

| # | 能力 |
|---|---|
| 1 | 从原始素材**自动重建**（不是让人整理） |
| 2 | **多碎片合并成一个事件** |
| 3 | **领域粒度**（一题一记录） |
| 4 | 证据链（图 + 区域级） |
| 5 | **诊断**（A/B/C 三级） |
| 6 | **交接包** |
| 7 | 儿童主体 + 保管人模型 |
| 8 | 本地优先 + 明文 + 2046 可读 |

评分：

| 能力 | Life Index | PDH（MIT） | Immich | Graphiti |
|---|---|---|---|---|
| 1 自动重建 | 🟡 有导入，但**人工确认**、只按日期 | 🟡 采集，不重建 | ❌ | ❌ |
| 2 事件合并 | ❌ | ❌ | ❌ | 🟡 实体合并，非事件 |
| 3 领域粒度 | ❌ | ❌ | ❌ | ❌ |
| 4 证据链 | 🟡 evidence pack | 🟡 citations | ❌ | 🟡 边级 |
| 5 诊断 | ❌ | ❌ 只有描述 | ❌ | ❌ |
| 6 交接包 | ❌ | ❌ | ❌ | ❌ |
| 7 儿童主体 | ❌ | ❌ | ❌ | ❌ |
| 8 本地明文 | ✅ **最强** | 🟡 SQLCipher | ❌ | ❌ |

**结论：**

> **第 2、3、5、6、7 项，四个候选全部为 ❌。**
> **这五项恰好就是产品的定义性能力。**
> **所以：没有任何一个可以 fork 成产品。**

---

## 5. 为什么不能 fork Life Index

**不是因为代码，是因为宪法。**

它的 CHARTER §1.7 写着：

```
宁可功能简单，不可系统复杂
宁可人工维护，不可自动化陷阱
宁可牺牲性能，不可牺牲可靠性
```

而我们的第一性原理是：

> **重建优先（reconstruction-first）** —— 用户不录入，系统自动重建。

**这两条不能共存。**

fork 一个项目，继承的不只是代码，是它的**治理结构、不变量、审查标准**。具体后果：

| 后果 | 说明 |
|---|---|
| 每一次 PR 都会撞宪章 | 我们的核心功能在它的宪章里是"违宪"的 |
| 无法跟随上游 | 上游合并会把我们的改动冲掉 |
| 社区不会接受 | 我们做的事在它的价值观里是错的 |
| §1.5 还禁止 L2 调 LLM | 我们的重建必然要 LLM |

> **fork 一个"反自动化"的项目去做"自动化"产品，等于在别人的地基上盖一间它不允许存在的房子。**

**但可以做的事：**
- **抄它的 claim envelope 设计**（exactness / limitations / coverage / min-max）
- **抄它的物化 manifest 模式**（hash + scope 失效）
- **兼容它的文件格式**（Markdown + YAML，让用户可以拿 Life Index 读我们的输出）

> **第三种最优雅：我们做"ETL"，它做"档案库"。**
> 我们是生产方，它是消费方，格式兼容，互不 fork。

---

## 6. 为什么不能 fork PDH

**不是因为协议（MIT 很友好），是因为体量。**

| 指标 | 数值 |
|---|---|
| 文件数 | 42,962 |
| 仓库体积 | 2.2 GB |
| 采集契约 | 92 个 |
| 测试 | 2,040 个 |

**fork 它不叫 fork，叫接手一个平台。**

一个 2 人的产品团队，接手 4 万个文件的平台，等于把 80% 的精力花在理解它的历史决策上。

**但它有两样东西值得"依赖"或"抄"：**

| 资产 | 处理方式 | 理由 |
|---|---|---|
| 五实体 schema + 校验器 | **可 Depend**（`@chainlesschain/personal-data-hub`） | MIT，独立 npm 包 |
| LocalVault（SQLCipher） | **可 Depend** | 加密落盘已解决 |
| EntityResolver 三段式 | **Borrow 设计** | 实现绑在它的平台里 |
| Analysis Skill 架构 | **Borrow 设计** ⭐ | "确定性算骨架 + LLM 只做语言化 + citations 强制 + 后置校验" |
| 10 个 traps 清单 | **直接抄** | 这是别人踩过的坑 |

> **PDH 最有价值的不是代码，是那 10 条 trap。**
> 那是用 2,040 个测试换来的经验。

---

## 7. 最终架构：买什么、抄什么、写什么

| 层 | 决策 | 具体 |
|---|---|---|
| **照片/视频管理** | **Depend**（可选） | Immich（有 MCP/API），不自建相册 |
| **凭证加密存储** | **Depend** | SQLCipher（或 PDH 的 LocalVault） |
| **五实体 schema** | **Depend 或 Borrow** | PDH 的 `@chainlesschain/personal-data-hub`（MIT） |
| **实体消解** | **Borrow 设计** | 三段式：规则 → embedding → LLM 仲裁 |
| **分析骨架** | **Borrow 设计** ⭐ | 确定性算数 + LLM 只语言化 + citations 强制 |
| **Claim envelope** | **Borrow 设计** ⭐ | Life Index 的 exactness 四态 + limitations |
| **物化/增量** | **Borrow 模式** | manifest + doc_hash + scope 失效 |
| **双时态** | **Borrow 模型** | Graphiti 的 valid_at / invalid_at，不嵌 neo4j |
| **文件格式** | **兼容** | Markdown + YAML，可与 Life Index 互操作 |
| **事件合并** | **🔨 Build** | 碎片 → 一个事件（没人做） |
| **领域粒度** | **🔨 Build** | 一题一记录、学科词表 |
| **诊断层** | **🔨 Build** | A/B/C 三级 + 证词审计 |
| **交接包** | **🔨 Build** | 一页纸生成 |
| **儿童/保管人模型** | **🔨 Build** | 伦理与生命周期 |

**要自己写的只有 5 块，而且全在"定义性能力"那一栏。**

这就是正确的分工：**通用能力全部外购/借鉴，定义性能力全部自建。**

---

## 8. 一个必须做的 3 天 spike

在写第一行业务代码前，做一件事：

> **试用 `@chainlesschain/personal-data-hub` 作为 npm 依赖，跑通"写入一条 event + 读回 + 导出"。**

| 结果 | 决策 |
|---|---|
| 3 天内跑通，API 干净 | **Depend**，省 2–3 周 |
| 能跑通但耦合重（要配 adapter、要初始化一堆） | **Borrow**，抄 schema 自己写 |
| 跑不通（native 依赖 / 版本不稳） | **自己写**，schema 很简单 |

**判据：一个下午能不能写出 "insert event → query → export JSON" 的 hello world。**
能 → 用；不能 → 抄。

---

## 9. 对文档的修订（待并入 v0.3）

| # | 修订 |
|---|---|
| 1 | 删除"建模层是空位"的所有表述 |
| 2 | 空位精确化为：**事件合并 + 领域粒度 + 诊断 + 交接 + 儿童主体** |
| 3 | 架构改为"买 / 抄 / 写"三分，明确自建只有 5 块 |
| 4 | 新增"格式兼容 Life Index"作为互操作策略 |
| 5 | 新增 3 天 spike 作为 W0 任务 |
| 6 | 把 PDH 的 10 个 trap 并入我们的"反模式清单" |

---

**报告结束。**

> **一句话：**
> **不是"fork 还是自建"，是"哪 5 块必须自己写、其余全部买或抄"。**
> **而判断标准只有一个：它是不是产品的定义性能力。**
