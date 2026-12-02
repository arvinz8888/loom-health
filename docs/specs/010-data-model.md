# 010 · 数据模型

- 状态：accepted
- 依赖：ADR-0001

## 设计原则

1. **原文优先**：所有用户输入与 OCR 结果按原文存储，不做归一化、不做推断。
2. **证据可追溯**：任何记录都可关联到原始证据（图片/PDF）。
3. **"未记录"是一等状态**：缺失不等于否定。
4. **只增不删**：删除保留墓碑，不物理抹除（除非用户显式清空全部）。
5. **Schema 版本独立**：`SCHEMA_VERSION` 与 App 版本解耦。

## 实体

### Subject（孩子）

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `id` | string | ✅ | UUID v7 |
| `name` | string | ✅ | 显示名 |
| `birthDate` | string | ✅ | `YYYY-MM-DD` |
| `bloodType` | `'A' \| 'B' \| 'AB' \| 'O'` | ❌ | 缺失 = 未记录 |
| `allergiesReviewedAt` | string | ❌ | 用户**确认过**过敏情况的时间；缺失 = 从未确认 |
| `emergencyContacts` | Contact[] | ❌ | |
| `createdAt` / `updatedAt` | string | ✅ | ISO 8601 |

### Contact（紧急联系人）

| 字段 | 类型 | 必填 |
|---|---|---|
| `id` | string | ✅ |
| `name` | string | ✅ |
| `relation` | string | ❌ |
| `phone` | string | ✅ |

### Allergy（过敏）

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `id` | string | ✅ | |
| `subjectId` | string | ✅ | |
| `substance` | string | ✅ | **原文**，如"青霉素" |
| `reaction` | string | ❌ | 原文 |
| `severity` | `'mild' \| 'moderate' \| 'severe' \| 'unknown'` | ✅ | 默认 `unknown` |
| `status` | `'active' \| 'resolved'` | ✅ | |
| `sources` | SourceRef[] | ✅ | 至少一条 |
| `retractedAt` | string | ❌ | 软删除 |

### Condition（慢病/长期状况）

| 字段 | 类型 | 必填 |
|---|---|---|
| `id` / `subjectId` | string | ✅ |
| `name` | string | ✅ |
| `note` | string | ❌ |
| `status` | `'active' \| 'resolved'` | ✅ |
| `sources` | SourceRef[] | ✅ |

### Visit（一次就诊）

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `id` / `subjectId` | string | ✅ | |
| `occurredAt` | string | ✅ | `YYYY-MM-DD`，不得晚于今天 |
| `organization` | string | ✅ | 原文 |
| `department` | string | ❌ | 原文 |
| `reason` | string | ❌ | 主诉，原文 |
| `diagnosis` | string | ❌ | **原文，不做归一化** |
| `notes` | string | ❌ | |
| `sources` | SourceRef[] | ✅ | |

### Medication（用药）

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `id` / `subjectId` | string | ✅ | |
| `visitId` | string | ❌ | 关联就诊 |
| `name` | string | ✅ | **原文** |
| `dose` | string | ❌ | 原文，如"0.5 袋" |
| `frequency` | string | ❌ | 原文 |
| `startedAt` | string | ✅ | |
| `endedAt` | string | ❌ | |
| `status` | `'active' \| 'stopped' \| 'unknown'` | ✅ | |
| `sources` | SourceRef[] | ✅ | |

### SourceRef（谁说的）

| 字段 | 类型 | 说明 |
|---|---|---|
| `speaker` | `'parent' \| 'child' \| 'clinician'` | `clinician` **仅指家长转述**，不是直接采集 |
| `recordedAt` | string | |
| `evidenceIds` | string[] | 可为空数组（= 无证据，但必须显式） |
| `note` | string | |

> **禁止**：直接采集医生/老师的语音或原话。`clinician` 只表示"家长转述医生的说法"。

### Evidence（原始证据）

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | string | |
| `kind` | `'image' \| 'pdf' \| 'text'` | |
| `sha256` | string | 内容哈希，用于去重与完整性 |
| `byteSize` | number | |
| `mimeType` | string | |
| `capturedAt` | string | 拍摄/生成时间，可缺失 |
| `storedPath` | string | **内部路径，导出时剔除** |

## 约束

### DM-01 · 每条记录至少有一个来源

**Given** 创建任意 Allergy / Condition / Visit / Medication
**When** `sources` 为空
**Then** 拒绝创建

### DM-02 · 证据不可覆盖

**Given** 已有 Evidence
**When** 任何操作试图修改其 `sha256` 或内容
**Then** 拒绝；只能新增一条 Evidence

### DM-03 · 删除即墓碑

**Given** 删除一条 Allergy
**When** 执行删除
**Then** 设置 `retractedAt`，记录保留，且不再出现在急救卡上

### DM-04 · 未来日期禁止

**Given** `occurredAt` 晚于今天
**When** 创建 Visit
**Then** 拒绝并提示

### DM-05 · 日期格式

**Given** 任意日期字段
**When** 解析
**Then** 只接受 `YYYY-MM-DD`（Visit/Medication/Allergy 的业务日期）
或 ISO 8601（`createdAt` 等审计时间戳）

## 追踪

| 需求 | 测试 |
|---|---|
| DM-01 | 待实现 |
| DM-02 | 待实现 |
| DM-03 | 待实现 |
| DM-04 | 待实现 |
| DM-05 | 待实现 |
