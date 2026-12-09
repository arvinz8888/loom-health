# AGENTS.md — 项目宪法

> 本文件是给 AI agent（以及未来的自己）的唯一入口。
> **任何约定变更必须改这里；口头约定不算数。**

## 一句话

本地优先的儿童健康账本：急诊卡 + 就医记录 + 用药史 + 一键导出。

## 命令

| 命令 | 作用 |
|---|---|
| `npm run verify` | **唯一验收命令**（lint + typecheck + test + build） |
| `npm run lint` | Biome 检查 |
| `npm run lint:fix` | 自动修复 |
| `npm run typecheck` | tsc --noEmit |
| `npm test` | Vitest |
| `npm run build` | 编译到 dist/ |

## 硬约束（违反即失败，不接受"下次修"）

1. **零网络出站。** v1.0 不接任何 LLM / 不上报遥测。CI 断言：`src/` 中不得出现 `fetch(` / `XMLHttpRequest` / `http.request`。
2. **不评价孩子。** 代码与文案中禁止出现：排名、同龄、落后、评分、诊断结论。
3. **默认加密。** 任何落盘数据必须加密；明文只允许出现在"用户显式导出"。
4. **不覆盖原始证据。** 图片与转录文本分开存储，永不互相覆盖。
5. **不自动纠错。** OCR 结果只做"候选"，必须用户确认；禁止在转录阶段修正内容。
6. **可删除。** 删除必须级联，且留下墓碑记录（证明删过）。
7. **导出必可读。** 任何版本都必须能导出为人类可读的 Markdown + JSON。

## Code Review Rules（Agent 与人都适用）

- **P0（阻断，必须修）**：网络出站；明文落盘；覆盖原始证据；评价孩子（排名/同龄/落后/评分/诊断结论）；
  schema 变更无迁移；删除或弱化安全断言。
- **P1（必须修）**：测试被删除/跳过/改成恒真；错误被吞掉；加密路径改动无测试；
  导出格式变得不可读；新增运行时依赖无 ADR；改动超出 Issue 范围。
- **P2（建议）**：命名、重复、注释、可读性。
- **敏感路径（必须人审）**：`src/storage/**`、`src/domain/schema.ts`、`src/domain/export.ts`、
  `docs/adr/**`、`.github/**`、`package.json`、`SECURITY.md`、`LICENSE`。
- 测试改动必须在 PR 里说明“为什么旧断言不再成立”；禁止为了让 CI 变绿而删除断言。
- 所有测试数据必须是合成数据；禁止真实儿童健康数据进入 Issue、测试、截图。
- 自动化只发生在开发流程；`src/` 仍然零网络，v1.0 不接任何 LLM、不上报遥测。

## 目录

```
src/            业务代码（纯 TS，无 UI 依赖）
src/index.ts    包入口
docs/adr/       架构决策（只增不改）
docs/specs/     功能规格（Given/When/Then）
docs/           产品与流程文档
```

## 编码约定

- TypeScript strict + `noUncheckedIndexedAccess` + `verbatimModuleSyntax`
- ESM only（`.js` 后缀导入）
- 不引入运行时依赖，除非在 ADR 中论证
- 纯函数优先；副作用集中在 `src/io/`（未来）
- 错误处理：不抛裸字符串；用 `Result` 风格的显式返回值或 typed error

## Definition of Done

- [ ] 对应的 `docs/specs/*.md` 已存在
- [ ] 先写失败的测试，再写实现
- [ ] `npm run verify` 全绿
- [ ] 无新增 lint / 类型告警
- [ ] 数据格式变更 → 迁移 + 迁移测试
- [ ] 架构决策 → 新增 ADR
- [ ] 用户可见 → CHANGELOG 条目

## 给 agent 的上下文规则

- 一次只做一个切片；不要一次改多个模块
- 只读 AGENTS.md + 当前 spec + 相关文件，不要全仓库扫描
- 不确定的需求先列问题，不要猜
- 不改测试来让代码通过
- 不要为了让 CI 绿而删除断言

## 数据格式版本

`SCHEMA_VERSION` 与 `VERSION` 解耦。
**App 可以换，数据不能碎。** 任何 schema 变更必须提供迁移函数与迁移测试。
