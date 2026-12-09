# P0 · 仓库就绪（已完成）

- 状态：**P0 完成（2026-12-09）**
- 仓库：<https://github.com/arvinz8888/loom-health>（public）
- main：`d6167db`
- 验收：PR #1 走完 9 个 checks（3 个 required）+ squash 合并

## 已完成

- [x] UI 重构提交：`d786d8a`
- [x] `gh` 2.106.1 安装（校验和验证）+ 登录
- [x] 创建仓库并 push（先私有，后因 Ruleset 限制转公开）
- [x] CODEOWNERS 指向 `@arvinz8888`
- [x] 13 个标签（type/area/agent/risk/automerge）
- [x] Ruleset `main-protection`（required checks + linear history + 禁 force push + Code Owner review）
- [x] smoke PR #1 合并
- [x] CI 全绿：verify 矩阵（macOS/Linux/Windows × Node 22/24）、guard、e2e、secret-scan
- [x] Dependabot alerts / security updates
- [x] 回归 issue：#12（导出/备份/记录入口缺失）、#13（依赖漏洞）

## 关键设置

| 项 | 值 |
|---|---|
| Required checks | `verify (ubuntu-latest, node 22)`、`硬约束检查`、`e2e (chromium)` |
| 规则 | 禁直推 main；required checks 必须绿；分支必须最新；linear history；禁 force push / 删分支 |
| Code Owner review | 敏感路径（storage/schema/export/adr/.github/LICENSE/SECURITY） |
| Required approvals | 0（单维护者；靠 checks + CODEOWNERS） |
| Bypass | 只有 `@arvinz8888`；**不要加 Agent** |
| 观察项 | `secret-scan`、`dependency-review` 再跑 3 次全绿后加入 required |

> GitHub Free 的**私有**仓库不支持 Ruleset / 分支保护（API 返回 403）。
> 所以 2026-12-09 把仓库转为公开。如果必须私有：升级 GitHub Pro，或接受“无硬门禁 + 人工合并”。

## 已知例外

- e2e 有 2 个用例标了 `test.fixme`：导出 Markdown、加密备份。UI 重构后入口没了，见 issue #12。
- `npm audit` 6 项、Dependabot 15 项（3 critical），主要在 vitest/vite dev 链；修复要 breaking upgrade，见 issue #13。
- `dependency-review` 在公开仓库会跑；先观察，不急着设为 required。

## 安全

- P0 用的 PAT 已经在聊天里出现过。**收尾后去 <https://github.com/settings/tokens> 撤销它**，需要时再新建。
- 本地 `gh` 的登录凭据在 keychain；撤销 PAT 后需要重新登录。
- 仓库公开：禁止提交真实儿童数据、`.env`、密钥；测试只用合成数据。

## P1 待执行（需要你 / VM）

1. **建 Agent 机器账号**：独立邮箱注册（例如 `loom-agent`），仓库 → Settings → Collaborators → 角色 **Write**。不要在主力 Mac 登录。
2. **专用 Linux VM**：Node 24、pnpm、git 2.32+、Python 3.8+、tmux、gh 2.48+。
3. 按 [github-autopilot-plan.md](github-autopilot-plan.md) 第 9 节装 DSH + `dsh-superagent`，独立 `superagent` profile。
4. 影子模式 1 周：allowlist 只放你自己，只开 `/agent triage`，不写代码。

## 复现命令（从零）

```sh
# gh：从 releases 下载 macOS 包，校验 checksums.txt 后放到 ~/.local/bin
gh auth login

# 公开仓库（私有仓库在 Free 计划没有 Ruleset）
gh repo create loom-health --public --source=. --remote=origin --push

# 标签
gh label create "type:bug" --color "d73a4a" --description "缺陷" --force
# …其余标签见 git 历史 cc04afc 之前的脚本

# Ruleset：POST /repos/{owner}/{repo}/rulesets
# 见 docs/agents/github-autopilot-plan.md 第 10.3 节
```

## 回滚

- 代码：`git revert <sha>`，走 PR。
- Ruleset：GitHub → Settings → Rules → 删除 `main-protection`。
- 公开转私有：Settings → General → Danger Zone；注意私有后 Ruleset 会失效（Free 计划）。
