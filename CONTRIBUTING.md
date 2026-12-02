# 贡献指南

## 先读这个

1. [AGENTS.md](AGENTS.md) —— 项目宪法，包含硬约束
2. [docs/00-product-thesis-v1.0.md](docs/00-product-thesis-v1.0.md) —— 产品定义
3. [docs/08-delivery-plan.md](docs/08-delivery-plan.md) —— 交付流程

## 环境

- Node ≥ 22
- npm ≥ 10

```bash
npm install
npm run verify
```

如果 `npm install` 因为缓存权限报错，用本地缓存：

```bash
npm install --cache "$PWD/.npm-cache"
```

> 本仓库禁止 `sudo npm install`。

## 提交前

`npm run verify` 必须全绿。它依次运行：

1. `biome check .`（lint + format）
2. `tsc --noEmit`（类型）
3. `vitest run`（测试）
4. `tsc`（构建）

## 分支与提交

- 主干开发，分支存活 < 1 天
- 提交信息：`<type>: <summary>`
  - `feat` / `fix` / `docs` / `test` / `refactor` / `chore`
- 一个 PR 只做一件事

## 硬约束（违反即拒绝）

以下任一违反会被 CI 或 review 直接拒绝：

1. **任何网络出站**（v1.0 不接模型、不埋点）
2. **任何"评价孩子"的文案或逻辑**（排名、同龄对比、评分、诊断结论）
3. **明文落盘**（除用户显式导出）
4. **覆盖原始证据**（图片与转录必须分开存）
5. **OCR 阶段自动纠错**（只允许候选 + 人工确认）

## 新增功能

1. 先写 `docs/specs/<feature>.md`（Given/When/Then）
2. 先写失败的测试
3. 再写实现
4. 更新 `CHANGELOG.md`

## 新增依赖

运行时依赖需要先在 `docs/adr/` 写一份 ADR，说明"为什么不能用标准库/已有依赖"。
开发依赖不受此限，但请保持精简。

## 报告问题

安全问题请走 [SECURITY.md](SECURITY.md)，**不要开公开 issue**。
