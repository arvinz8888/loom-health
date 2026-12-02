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

### Changed

- 产品方向从"通用个人记忆"收窄为"儿童健康账本"（见 `docs/00-product-thesis-v1.0.md` §15）

### Fixed

- `vitest` 默认扫描到工作区内的外部仓库克隆导致挂起，改为显式 `include: src/**/*.test.ts`

## [0.0.0] - 2026-12-02

### Added

- 仓库初始化。尚无可用功能。
