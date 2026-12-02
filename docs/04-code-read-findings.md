# 代码实读报告 v1

| 项 | 内容 |
|---|---|
| 日期 | 2026-12-02 |
| 方法 | `git clone --depth 1` 实读三仓库源码，非 README |
| 对象 | Life Index（587 个 py 文件）、ChainlessChain PDH（42,962 文件 / 2.2GB）、Graphiti（0.32.1） |
| 目的 | 验证「事件建模层无人占据」这一判断是否成立 |
| 结论 | **判断不成立。建模层已经有人做，而且做得比我想的更细。** |

---

## 0. 结论先行

上一版我说「事件建模层是空位」。**读完代码，这个判断被推翻了。**

| 我以为没人做的 | 实际状态 |
|---|---|
| 从照片冷启动重建 | **Life Index 已有**：`media.photo_timeline` 导入流水线（plan/validate/stage/confirm/review/run/rollback） |
| 覆盖率/不确定性披露 | **Life Index 已有**：`claim_envelope`，含 exactness / limitations / coverage / min-max 边界 |
| 事件 + 实体统一 | **PDH 已有**：Person/Event/Place/Item/Topic 五实体 |
| 实体消解 | **PDH 已有**：三段式 pipeline（规则→embedding→LLM 仲裁）+ 评估门 |
| 矛盾使旧结论失效 | **Graphiti 已有**：双时态、invalidate 而非 overwrite |
| 本地加密 + 可导出 | **PDH 已有**：SQLCipher + JSON/SQLite 导出 |

**你对了：这不是没人想到，是有人做过、并且做了明确取舍。**

所以真正的问题不是"有没有人做"，而是：**为什么他们都没赢？**

---

## 1. Life Index 实读

### 1.1 它比我以为的完整得多

- 587 个 Python 文件，AGPL-3.0，`tools/` 下 37 个子模块
- `CHARTER.md` 59KB（宪章）、`SKILL.md` 47KB（agent 接口）
- 已有模块：`evidence/`、`aggregate/`、`entity/`、`index_tree/`、`import`（照片）、`verify/`

**它不是在"做笔记"，它是在做一套有宪法的小型系统。**

### 1.2 它的核心制度选择（三句底线）

CHARTER §1.7 原话：

```
宁可功能简单，不可系统复杂
宁可人工维护，不可自动化陷阱
宁可牺牲性能，不可牺牲可靠性
```

**第二句是针对我们的直接反驳。**

它在制度层面拒绝了我主张的"自动重建"路线——不是做不到，是**判断"自动化陷阱"比"人工维护"更糟**。

### 1.3 它怎么处理 2TB 硬盘：不是自动重建，是人工确认

`references/PHOTO_IMPORT_REVIEW_PLAYBOOK.md` 里的真实流水线：

```
import plan      → 递归扫描，按日期分组，生成 proposals
import validate  → 证明目录可读、root identity 一致
import stage     → 建待审队列（不复制字节），拒绝重复 root
import confirm   → 原子持久化 review plan
import review    → 分页暴露给用户确认
import run       → TOCTOU-safe 复制
import rollback  → 子批次可回滚
```

设计要点（都很硬）：
- **源文件不可变**：content SHA-256、size、相对路径、capture-time authority、GPS、provenance
- **用户只能编辑 journal 的 title/date/topic/tags/content**，不能改源事实
- **日期只信 EXIF 或用户确认**，绝不用文件 mtime，绝不用 `1970-01-01` 哨兵
- **缺失/冲突日期保持 pending**，不猜

> **它把"重建"做成了"提案 + 人工确认"，而不是"自动生成"。**
> 这就是「宁可人工维护，不可自动化陷阱」的具体实现。

**但它的粒度是"日期"，不是"事件"。** 它把照片按天分组，不会把"挂号单 + 处方 + 缴费 + 医院门口照片"合并成"一次就诊"。

### 1.4 它的 claim_envelope：比我设计的更严谨

`tools/aggregate/claim_envelope.py` 开头一行注释：

> `"""Pure deterministic builder for aggregate claim envelope and evidence pack. No LLM, no filesystem writes, no search calls."""`

它定义了：

```python
claim_type_from_exactness(exactness):
    exact        → measurable_exact
    approximate  → measurable_approximate
    partial      → measurable_partial
    _            → not_measurable

envelope = {
    "claim_type", "query", "metric", "unit", "time_range",
    "value", "denominator",
    "exactness", "confidence",
    "limitations": [...],
    "min_count", "max_count", "unknown_count",
    "unknown_bucket_count", "count_semantics",
    "evidence_pack_ref",
}
```

**这几乎就是我提出的"覆盖率是一等公民"，但比我的更完整：**

| 我的设计 | Life Index 的实现 |
|---|---|
| 给一个覆盖率百分比 | **exactness 四态 + min/max 边界 + unknown_count + count_semantics** |
| "可能还有遗漏" | **结构化 limitations 数组** |
| 一条结论 | **claim envelope + evidence pack 分离** |
| 我说要"敢说不知道" | 它把"不知道"做成了**类型系统** |

> **我以为是创新，其实是别人已经做完的工程。**

### 1.5 它缺什么

| 缺 | 说明 |
|---|---|
| 事件语义 | 只有"碎片 + 日期 + 实体图"，没有"一次就诊"这个事实 |
| 领域粒度 | 没有"一题一记录"，没有学科 |
| 诊断 | 没有 A/B/C 三级推断 |
| 交接 | 没有"给新老师的一页纸" |
| 自动化 | 制度性拒绝（见 §1.2） |

---

## 2. ChainlessChain PDH 实读

### 2.1 五实体

```js
Person | self / contact / merchant / ai-agent
Event  | message / order / payment / visit / post / ai-message / ai-image-generation
Place  | home / restaurant / mom's place
Item   | product / link / media / document
Topic  | "mom's health" / "Python learning"
```

所有实体共享：

```js
BaseEntity {
  id,           // UUID v7，时间有序
  source: { adapter, adapterVersion, capturedAt, capturedBy, originalId },
  ingestedAt,
  confidence,   // 0..1，可选
  extra,        // schemaless bag
}
```

### 2.2 关键判断：**它的 Event 是 ETL 信封，不是领域模型**

`Event` 的类型是扁平的（message/order/payment/visit/...），字段是 `extra` 这个 **schemaless bag**。

这意味着：

| 它有的 | 它没有的 |
|---|---|
| 一个统一的**摄入形状** | 事件的**结构**（时间区间、主体、结果、证据） |
| 实体之间的**外键关系** | 事件的**粒度定义** |
| 跨源**对齐** | 跨源**合并**（把 4 个碎片合成 1 次就诊） |

> **PDH 统一的是"实体"，不是"事件"。**
> 它的 Event 更像"一条规范化后的原始记录"，而不是"事实表里的一行"。

这**部分**救回了我的判断——但表述必须改成：

> ❌ 不是"没人做事件建模"
> ✅ 而是"**有人做了实体统一，没人做事件的语义合并与粒度定义**"

### 2.3 EntityResolver：三段式，而且是设计出来的

`docs/design/Personal_Data_Hub_EntityResolver.md`（Phase 8）：

| 段 | 方法 | 延迟 |
|---|---|---|
| 1 | 规则剪枝（同步） | < 5ms / 实体 |
| 2 | embedding 召回（异步） | 50–300ms / pair |
| 3 | LLM 仲裁（异步） | 2–15s / pair |

配套：`merge_groups` / `resolve_decisions` / `resolve_queue` 三张表、Review Queue Drawer、手动合并/拆分、撤销窗口、G7 评估 CI 门。

**这正是我所说的"实体消解是真正的技术护城河"。**
它已经被人设计成可评估、可回滚、有撤销窗口的流水线。

### 2.4 它为什么不是消费品

- 仓库 2.2GB / 42,962 个文件
- 92 个采集契约、2040 个测试、adapter readiness、root 设备取证
- 目标是"能力面完整"，不是"第一分钟有用"

> **它是给愿意折腾的人的，不是给一个孩子妈妈的。**

---

## 3. Graphiti 实读

### 3.1 依赖清单（关键）

```toml
dependencies = [
  "pydantic", "neo4j>=5.26", "openai>=1.91", "httpx",
  "tenacity", "numpy", "python-dotenv", "posthog", "certifi",
]
```

### 3.2 接入成本判断

| 项 | 事实 | 含义 |
|---|---|---|
| 图数据库 | 默认 **Neo4j**，可选 FalkorDB / Neptune / Relate | **不是可嵌入的库，是服务** |
| LLM | 摄入时调 `openai` 做实体/关系抽取 | 每次写入都有网络调用 |
| 语言 | Python | 与 TS 主栈不一致 |
| 体积 | 31MB | 可接受 |

**结论：不要把 Graphiti 嵌进本地单机产品。**
它是"带图数据库的后端服务"，不是"sqlite 一样的库"。

**但它的模型值得抄：**
- 边带 `valid_at` / `invalid_at`（双时态）
- 新事实**失效旧边**，而不是覆盖
- 查询时不做 LLM 调用

→ **借它的数据模型，不借它的实现。**

---

## 4. 三方对比：建模层到底有没有人做

| 能力 | Life Index | PDH | Graphiti | 结论 |
|---|---|---|---|---|
| 照片冷启动导入 | ✅ 有（人工确认） | 🟡 采集 | ❌ | **已有人做** |
| 按事件分组 | ❌ 只按日期 | ❌ 只按类型 | ❌ | **空** |
| 多碎片合并成一个事件 | ❌ | ❌ | ❌ | **空** |
| 实体消解 | 🟡 人工 review | ✅ 三段式 | ✅ LLM | **已有人做** |
| 覆盖率/不确定性 | ✅ **最强** | 🟡 confidence | ❌ | **已有人做** |
| 矛盾失效 | ❌ | ❌ | ✅ 双时态 | **已有人做** |
| 领域粒度 | ❌ | ❌ | ❌ | **空** |
| 诊断（为什么） | ❌ | ❌ | ❌ | **空** |
| 交接包 | ❌ | ❌ | ❌ | **空** |

**修正后的空位定义：**

> **不是"事件建模层"，是"事件合并 + 领域粒度 + 诊断 + 交接"。**
> 前两层（实体统一、覆盖率披露）已经有人做得很好了。

---

## 5. 真正的修正：空位不在"建模层"，在"用途"

这才是这轮读代码最有价值的发现。

Life Index 有严谨的 claim envelope、有照片导入、有宪法——**但它没有赢。**
PDH 有五实体、92 个 adapter、2040 个测试——**但它没有赢。**

为什么？

> **因为它们都是"基础设施"，没有"具体用途"。**
> 基础设施的价值只有在被一个具体场景点燃时才显现。

这正是我们自己总结过的 F2（目的地化）和 F6（被吸收）的第二次上演：

| 项目 | 做到了 | 缺的那一步 |
|---|---|---|
| Life Index | 一个能存 50 年的档案系统 | **为什么要存？存了给谁看？** |
| PDH | 一个能采集 92 个源的中台 | **采完之后呢？** |
| Graphiti | 一个正确的时间图 | **谁来问它问题？** |

> **"建模层"不是产品，是产品的底座。**
> 底座已经有人免费给你了。**你要做的是底座之上那件具体的事。**

---

## 6. 必须回答的挑战：Life Index 的"自动化陷阱"

这是这轮最尖锐的一击，必须正面回应。

Life Index 说：**宁可人工维护，不可自动化陷阱。**

翻译成我们的语境：
> "你那个'自动把 2TB 照片重建为事件'的方案，会产出一堆看起来对、其实错的东西，用户还不知道，最后整个档案不可信。"

**这个警告，和我自己查到的 over-correction 论文是同一件事的两个版本：**
- 技术版本：VLM 会把 `7×8=54` 转录成 `56`，伪造证据
- 制度版本：自动化产生的错误会**静默污染**整个档案

**我们怎么回答？三条，缺一不可：**

| 回答 | 具体做法 |
|---|---|
| **1. 自动化的边界划在"抽取"，不划在"判定"** | 自动抽取候选事件；判定（这是不是一次就诊）交给人或高置信规则 |
| **2. 永不覆盖，只追加** | 原始素材 + 候选事件 + 用户确认，三层分离，任何一层都可回溯 |
| **3. 错得起** | 每条结论可被一键驳回，驳回记录本身入库（这就是我们的 claim 模型存在的意义） |

> **我们的答案不是"自动化不会错"，是"自动化错了能立刻看见、能立刻改、改完还留下痕迹"。**
> Life Index 用"不自动化"避开这个问题；我们用"可反驳"解决它。
> **两条路都成立，但我们的更快，也更危险。**

这句话应该写进产品宪法。

---

## 7. 对产品的三条修正

| # | 修正 | 依据 |
|---|---|---|
| 1 | **删掉"建模层是空位"的说法** | 代码实读推翻 |
| 2 | **不做基础设施，只做"儿童健康 + 学习"这一个用途** | Life Index 和 PDH 证明了：底座不缺，用途才缺 |
| 3 | **把 Life Index 的三句底线借过来**，尤其"不可自动化陷阱" | 它是我们最需要的对立面 |

**第三条要具体落地为三条硬约束：**

```
① 自动抽取候选，不自动判定事实
② 永不覆盖原始素材与历史结论
③ 每条结论可一键驳回，驳回记录入库
```

---

## 8. 新的定位（一句话）

> **不做"个人的数据中台"，做"一个孩子的账"。**
> 底座用别人做好的（照片管理、实体消解、claim 信封），
> 我们只做底座之上那件没人做的事：**把碎片合成事件、按领域定粒度、给出带证据的诊断、并交给下一个人。**

---

## 9. 待办

| # | 事项 | 状态 |
|---|---|---|
| 1 | 读 Life Index / PDH / Graphiti 代码 | ✅ 完成 |
| 2 | 评估 Graphiti 接入成本 | ✅ 完成：不嵌入，借模型 |
| 3 | 找有没有"事件合并"实现 | ✅ 未发现；PDH 的 Event 是 ETL 信封 |
| 4 | 读 PDH 的 Analysis_Skills（是否有诊断层） | ⬜ 待读 |
| 5 | 读 Life Index 的 `index_tree/materialize.py`（是否已做按需物化） | ⬜ 待读 |
| 6 | 决定是否 fork Life Index 还是自建 | ⬜ 待决 |

---

**报告结束。**

> 一句话：**你的质疑救了这个判断。**
> 如果不读代码，我们会花三个月去做一个已经被做过两次、而且都没赢的东西。
