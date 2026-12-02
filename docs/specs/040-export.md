# 040 · 导出

- 状态：accepted
- 原则：**导出是唯一的明文出口**

## 两种格式

| 格式 | 用途 | 可读性 |
|---|---|---|
| `loom-export.json` | 机器读、备份、迁移 | 结构化 |
| `loom-export.md` | 人读、打印、发给医生 | 人类可读 |

## 需求

### EXP-01 · JSON 必须自带版本与时间

**Given** 任意数据
**When** 导出 JSON
**Then** 顶层包含 `schemaVersion`（整数）与 `exportedAt`（ISO 8601）

### EXP-02 · JSON 覆盖全部实体

**Given** 有 Subject / Allergy / Condition / Visit / Medication / Evidence
**When** 导出
**Then** 六类实体全部存在（空数组也要有键）

### EXP-03 · 导出必须剔除内部路径

**Given** Evidence 有 `storedPath = "/home/x/.loom/ev/ab12"`
**When** 导出
**Then** 输出中**不得**出现该路径；只保留 `sha256` / `mimeType` / `byteSize` / `capturedAt`

### EXP-04 · 导出可复现

**Given** 同一份数据，`exportedAt` 固定
**When** 导出两次
**Then** 两次字节完全一致（键排序稳定）

### EXP-05 · Markdown 必须首屏可读

**Given** 任意数据
**When** 导出 Markdown
**Then** 前 15 行内包含：姓名、年龄、血型、过敏、慢病、在用药物

### EXP-06 · 过敏栏与急救卡规则一致

**Given** 从未确认过敏
**When** 导出 Markdown
**Then** 显示 `未记录 —— 不代表无过敏`（与 CARD-03 一致）

### EXP-07 · 导出不包含评价性内容

**Given** 任意数据
**When** 导出
**Then** 输出中不得出现评分、排名、同龄对比

### EXP-08 · 明文只出现在导出物

**Given** 存储层
**When** 检查落盘数据
**Then** 必须是加密的；只有导出动作产生明文

## 追踪

| 需求 | 测试 |
|---|---|
| EXP-01 | `src/domain/export.test.ts` · 包含版本与导出时间 |
| EXP-02 | 同上 · 六类实体全部存在 |
| EXP-03 | 同上 · 剔除内部路径 |
| EXP-04 | 同上 · 导出两次字节一致 |
| EXP-05 | 同上 · 前 15 行包含六项 |
| EXP-06 | 同上 · 过敏口径与急救卡一致 |
| EXP-07 | 同上 · 不含评价性内容 |
| EXP-08 | `src/storage/store.test.ts` · 落盘内容不含任何明文 |
