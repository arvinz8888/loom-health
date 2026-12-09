# Agent Runbook（人工接管手册）

- 适用：GitHub 自动化流水线（P2 之后）
- 原则：**先暂停，再看现场，再回滚。** 故障时不要让 Agent“再试一次”。

## 1. 日常入口

| 入口 | 位置 |
|---|---|
| 面板 | `http://127.0.0.1:<port>`（只绑回环；远程用 SSH 隧道） |
| 待人工 | Issue/PR 标签 `needs-human`、`agent:blocked` |
| 审计 | PR 评论里的 `<!-- agent:ticket=... run=... -->` |
| 日志 | superagent 的 `stateDir`（数据库、Session、worktree 都在这里） |

## 2. 暂停

| 范围 | 操作 |
|---|---|
| 全部 | 面板 Stop；停掉 `superagent` profile 进程；或把 Agent 账号降为 Read |
| 单个 Issue | 加 `agent:pause`；Router 下一轮不再派发 |
| 单个 PR | 转 Draft；Agent 不应再推新 commit |

暂停后先确认：Agent 没有正在跑的 shell job / 子任务。有就等它结束或直接停进程。

## 3. 接管

1. 读 Issue 最后一条 Agent 评论。它应该只问**一个**具体问题。
2. 直接在 Issue 里回答，不要开新 Issue。
3. 如果 Agent 方向错了：加 `agent:pause`，人改代码/改 spec，再决定是否重新 `/agent fix`。
4. 不要用“你再试试”这类指令；给它具体输入（日志、版本、复现步骤）。

## 4. 回滚

- 优先用 GitHub PR 的 **Revert** 按钮，走正常 PR。
- 或本地 `git revert <sha>` 后开 PR；不要直接改 `main`。
- 数据/schema 变更：按迁移文档回滚；**不要手改用户数据**。
- 回滚后把原因写进 Issue，并加 `needs-human` 复盘。

## 5. 凭据轮换

| 凭据 | 操作 |
|---|---|
| Agent 的 gh token | `gh-agent auth logout` → 重新 `gh-agent auth login`；必要时 revoke 所有 session |
| GitHub 账号 | 改密码、开 2FA、检查 SSH keys / Authorized OAuth Apps |
| 仓库权限 | Settings → Collaborators → 移除或降为 Read |
| 模型 API key | 在 provider 控制台轮换；更新 profile 环境变量；重启 profile |

怀疑泄露时，先移除仓库权限，再排查；不要先“观察一下”。

## 6. 事故分级

| 级别 | 例子 | 动作 |
|---|---|---|
| P0 | 密钥泄露；Agent 推了 `main`；真实儿童数据进仓库 | 立即停 Agent、revoke、清理历史、写事故记录 |
| P1 | 错误合并；CI 被绕过；测试被削弱 | revert、修 Ruleset、补测试、复盘 |
| P2 | 卡住；重复评论；分诊错误 | 回答一个问题；改 prompt；加规则 |

## 7. 复盘问题

- 哪个门没拦住：测试、guard、Ruleset、CODEOWNERS，还是人？
- 是 prompt 的问题、工具权限的问题，还是规则缺失？
- 结论写回 `AGENTS.md` / prompt / CI，不要只留在聊天记录里。
- 同类问题第二次出现，就加一条自动化检查，而不是再提醒一次。
