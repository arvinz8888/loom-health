# Changelog

本文件格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

**数据格式版本（`SCHEMA_VERSION`）与 App 版本独立演进。**

## [0.1.0] - 2026-12-02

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
- **存储层（S3）**：`src/storage/`
  - ADR-0002：加密 JSON 文档存储（否决 SQLite/Tauri/服务端，含理由）
  - `crypto.ts`：AES-256-GCM + PBKDF2-SHA256（210,000 次迭代）
  - `store.ts`：`saveDocument` / `loadDocument` / `changePassphrase` / `destroyAll`
  - `document.ts`：`schemaVersion` 逐级迁移，**拒绝打开更高版本**
  - `backend.ts`：`KeyValueBackend` 端口 + 内存实现
  - 11 个测试：往返、错口令、**篡改检测**、**落盘无明文**、改口令、迁移
- 测试增至 **56 个**
- **界面（S4）**：Vite + React，四个屏幕
  - 口令门（新建 / 打开）、建档、急救卡、记录编辑
  - `src/ui/`：`useLoom` 状态钩子、`LockScreen` / `OnboardingScreen` / `CardScreen` / `EditScreen`
  - 深色模式、移动优先布局
- **持久化竞态修复**：状态只在**保存成功后**更新，界面显示 = 已落盘
- **密钥缓存**：PBKDF2 只派生一次，避免每次按键重算（210k 次迭代 → 单次 ~2ms）
- 写入串行化队列，连续编辑不会互相覆盖
- **Playwright E2E**：3 条真实浏览器用例（建档→补过敏→导出 / 刷新后仍在 / 错误口令打不开）
- 产品截图脚本 `scripts/screenshot.mjs`
- **加密备份与恢复**：`src/storage/backup.ts`
  - 备份是密文（用于原样恢复），导出是明文（用于给人看），两条路分清
  - 支持**锁定状态下**的灾难恢复：用备份口令建立新会话
  - 6 个测试：往返、无明文、错口令、非备份文件、与导出的区别
- **设置页**：下载备份 / 从备份恢复 / 清空数据（二次确认）
- 解锁或恢复后总是回到急救卡，而不是停留在设置页
- CI 增加 e2e job（Playwright + chromium）

### Changed

- 产品方向从"通用个人记忆"收窄为"儿童健康账本"（见 `docs/00-product-thesis-v1.0.md` §15）

### Fixed

- `vitest` 默认扫描到工作区内的外部仓库克隆导致挂起，改为显式 `include: src/**/*.test.ts`

### 说明

首个可用版本。目标很窄：**急诊时十秒内把关键信息递给医生**，并且数据只在本机。

- 四个屏幕：口令门 / 建档 / 急救卡 / 记录 + 设置
- 本地加密（AES-256-GCM + PBKDF2-SHA256），零网络出站
- 导出（明文）与备份（密文）分离
- 可安装为 PWA，断网可用

## [0.0.0] - 2026-12-02

### Added

- 仓库初始化。尚无可用功能。
