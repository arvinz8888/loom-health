# Changelog

本文件格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

**数据格式版本（`SCHEMA_VERSION`）与 App 版本独立演进。**

## [Unreleased]

### Added

- 工程基线：TypeScript strict + Biome + Vitest + GitHub Actions（三平台 × Node 22/24）
- 项目宪法 `AGENTS.md`，含 7 条硬约束
- CI 硬约束检查：零网络出站、禁用词（仅 `src/`）
- ADR-0001：技术栈选型
- 产品定义 v1.0、交付流程 v1.0
- **规格（S2）**：`docs/specs/` —— 数据模型、急救卡、就诊与用药、导出
- **领域层纵向切片**：`src/domain/`
  - `types.ts`：Subject / Allergy / Condition / Medication / Visit / SourceRef
  - `date.ts`：严格 `YYYY-MM-DD` 解析、分阶段年龄格式化
  - `card.ts`：急救卡构建器，**"未记录"与"无过敏"三态分离**
- 19 个单元测试，覆盖 CARD-01 ~ CARD-10、DM 日期规则
- **导出切片**：`src/domain/export.ts`
  - `buildExportBundle`：按 id 排序、剔除 `storedPath`
  - `toExportJSON`：键排序，**同一份数据导出字节一致**
  - `toExportMarkdown`：前 15 行内含六项关键信息，过敏口径与急救卡一致
- **就诊与用药切片**：`src/domain/visit.ts`、`src/domain/medication.ts`
  - 删除就诊保留用药并解除关联（VISIT-04）
  - 归一化药名必须显式确认（MED-02）
  - 状态与日期一致性校验（MED-03）
- `Result<T, E>` 显式错误类型，领域层不抛异常
- 测试增至 **45 个**

### Changed

- 产品方向从"通用个人记忆"收窄为"儿童健康账本"（见 `docs/00-product-thesis-v1.0.md` §15）

### Fixed

- `vitest` 默认扫描到工作区内的外部仓库克隆导致挂起，改为显式 `include: src/**/*.test.ts`

## [0.0.0] - 2026-12-02

### Added

- 仓库初始化。尚无可用功能。
