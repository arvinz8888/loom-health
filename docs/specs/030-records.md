# 030 · 就诊与用药

- 状态：accepted

## 就诊（Visit）

### VISIT-01 · 必填字段

**Given** 未填机构
**When** 创建就诊
**Then** 拒绝，提示"机构不能为空"

### VISIT-02 · 日期不得晚于今天

**Given** 今天是 `2026-12-02`
**When** 创建 `occurredAt = 2026-12-03` 的就诊
**Then** 拒绝

### VISIT-03 · 诊断按原文保存

**Given** 用户输入 `上呼吸道感染`
**When** 保存
**Then** 存储值必须与输入完全一致，**不得**替换为编码（ICD）或标准化名称

### VISIT-04 · 删除就诊不删除用药

**Given** 一次就诊下有两条用药记录
**When** 删除该就诊
**Then** 就诊被标记墓碑；两条用药**保留**，`visitId` 置空

**理由**：用药是独立的生命攸关信息，不能因为删一条就诊而丢失。

### VISIT-05 · 一次就诊可挂多张证据

**Given** 一次就诊
**When** 关联 3 张单据照片
**Then** 3 条 Evidence 都可通过 `sources[].evidenceIds` 追溯到

## 用药（Medication）

### MED-01 · 药名按原文保存

**Given** 输入 `阿莫西林干混悬剂`
**When** 保存
**Then** 存储值与输入一致

### MED-02 · 归一化只作建议，不自动应用

**Given** 输入 `阿莫西林`
**When** 系统给出候选标准名
**Then** 候选项必须由用户显式确认后才写入；未确认时 `normalizedName` 为空

### MED-03 · 状态与日期一致

**Given** `status = active`
**Then** `endedAt` 必须为空

**Given** `status = stopped`
**Then** `endedAt` 必须存在且 `>= startedAt`

### MED-04 · 在用药物 = active

**Given** 三条用药：A(active)、B(stopped)、C(unknown)
**When** 计算"在用药物"
**Then** 只有 A

### MED-05 · 禁止推断剂量

**Given** 单据上只写了药名，没有剂量
**When** 保存
**Then** `dose` 为空，**不得**填入"常用剂量"

## 追踪

| 需求 | 测试 |
|---|---|
| VISIT-01 | `src/domain/visit.test.ts` · 机构为空时拒绝 |
| VISIT-02 | 同上 · 日期晚于今天时拒绝 |
| VISIT-03 | 同上 · 诊断按原文保留 |
| VISIT-04 | 同上 · 删除就诊保留用药 |
| VISIT-05 | 同上 · 证据 id 完整保留 |
| MED-01 | `src/domain/medication.test.ts` · 药名按原文保留 |
| MED-02 | 同上 · 归一化需确认 |
| MED-03 | 同上 · 状态与日期一致 |
| MED-04 | 同上 · 在用药物只含 active |
| MED-05 | 同上 · 缺失剂量不推断 |
