# Agent 指标

## 1. 定义

| 指标 | 定义 | 数据源 |
|---|---|---|
| 首次响应 | Issue 打开 → 第一条 Agent 评论 | Issue 时间线 |
| 分诊准确率 | 人工未纠正的分诊 / 总分诊 | 抽样 |
| 可自动化率 | 进入 `/agent fix` 的 Issue / 新 Issue | 标签 |
| PR 产出率 | 开出 PR 的 Issue / 进入 `/agent fix` 的 Issue | Issue/PR 关联 |
| 首次 CI 通过率 | 第一次 PR 就全绿的 PR / 总 PR | Actions |
| 人工介入率 | 有 `needs-human` 的 Issue / 总 Issue | 标签 |
| cycle time | Issue 打开 → PR 合并 | 时间戳 |
| 回滚率 | 被 revert 的 Agent PR / 合并的 Agent PR | git |
| 逃逸缺陷 | 合并后 7 天内被新 Issue 指出的 Agent 改动 | 人工标记 |
| 成本 | 单 Issue token / 墙钟 | provider + Session 日志 |

## 2. 查询

```sh
# 待人工
gh issue list --state open --label needs-human --json number,title,createdAt

# Agent 开出的 PR
gh pr list --state all --author "loom-agent" --json number,title,createdAt,mergedAt,labels

# 最近合并的 PR（人工抽查）
gh pr list --state merged --limit 20 --json number,title,mergedAt,author
```

> `--author` 换成实际的 Agent 账号 login。

## 3. 周报模板

```text
本周：新 Issue N；分诊 N；/agent fix N；开 PR N；合并 N；阻塞 N
质量：首次 CI 通过 N/N；回滚 N；人工介入 N/N
成本：总 tokens；单 Issue 中位数；最高的一单
下周：要改的 1 条规则 / 1 个 prompt / 1 个门
```

只写结论和下一步，不贴过程日志。

## 4. 复盘节奏

- **每周**：看一次回滚与 `needs-human`，只改 1–2 条规则。
- **每两周**：检查自动合并白名单是否仍然安全；有 1 次错误就收紧。
- **每月**：检查 Agent 账号权限、凭据、成本上限。
