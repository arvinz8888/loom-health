# P0 · 仓库就绪操作清单

- 状态：**仓库侧已提交本地；外部步骤待执行（建仓库 / bot / VM）**
- 目标：一个空 PR 走完「开 PR → 3 个 required checks → 人审 → squash 合并」

## 已完成（仓库内，已提交本地）

- [x] `.github/ISSUE_TEMPLATE/bug.yml`、`feature.yml`、`config.yml`
- [x] `.github/pull_request_template.md`
- [x] `.github/CODEOWNERS`（占位 handle，需替换）
- [x] `AGENTS.md` 追加 `## Code Review Rules`
- [x] `.github/workflows/ci.yml` 增加 `secret-scan`、并发取消、超时；公开仓库时启用 `dependency-review`
- [x] `.github/dependabot.yml`（npm + Actions）
- [x] `docs/agents/github-autopilot-plan.md`
- [x] `docs/agents/runbook.md`
- [x] `docs/agents/metrics.md`
- [x] `docs/specs/TEMPLATE.md`、`docs/adr/TEMPLATE.md`

## 待执行（需要 GitHub 权限或机器）

### 1. 收尾当前 UI 重构（人）

当前工作区还有未提交的 UI 改动。**先由人确认重构完成**，再提交；不要让 Agent 在未提交的重构上开工。

```sh
npm run verify
git add src
git commit -m "refactor(ui): 收尾界面重构"
```

> 不要用 `git add -A` 把 P0 文件混进这次提交；P0 单独一个 commit。

### 2. 安装 `gh`

本机没有 Homebrew。打开 <https://github.com/cli/cli/releases/latest>，下载 macOS universal `.pkg` 安装；或下载 `darwin_arm64.tar.gz` 解压到 `~/.local/bin`。

```sh
gh --version
gh auth login
gh auth status
```

### 3. 建私有仓库并 push

```sh
gh repo create loom-health --private --source=. --remote=origin --push
git remote -v
```

> 仓库名可改；如果先建了空仓库，也可以用 `git remote add origin <url>` 再 push。

建好后，仓库 → Settings → Code security and analysis：

- 开启 **Dependency graph**
- 开启 **Dependabot alerts**
- 开启 **Dependabot security updates**

> 私有个人仓库不支持 `dependency-review`（需要 GitHub Code Security）；Dependabot 是免费的替代。

### 4. 建 Agent 机器账号

1. 用独立邮箱注册一个 GitHub 账号（例如 `loom-agent`）。
2. 仓库 → Settings → Collaborators → Add people → 角色 **Write**。
3. **不要**在主力 Mac 上登录这个账号；只在 P1 的专用 VM 上登录。
4. P1 时在 VM 上创建 `gh-agent` wrapper：

```sh
mkdir -p ~/.local/bin
cat > ~/.local/bin/gh-agent <<'EOF'
#!/bin/sh
GH_CONFIG_DIR="$HOME/.config/gh-agent" exec gh "$@"
EOF
chmod +x ~/.local/bin/gh-agent

gh-agent auth login
gh-agent api user --jq .login
```

### 5. 替换 CODEOWNERS 占位

```sh
# 把 @your-github-handle 换成你的 GitHub handle（不要 @）
sed -i '' 's/@your-github-handle/@yourhandle/g' .github/CODEOWNERS
git add .github/CODEOWNERS
git commit -m "chore: 配置 CODEOWNERS"
```

> 只列敏感路径，不写 `*`，否则 docs 自动合并会被“等 owner review”卡住。

### 6. 配 Ruleset

Settings → Rules → Rulesets → **New branch ruleset**：

| 项 | 值 |
|---|---|
| Target branches | `main` |
| Enforcement | Active |
| Require a pull request before merging | 开 |
| Required approvals | **0**（单维护者；靠 checks + CODEOWNERS） |
| Dismiss stale approvals | 开 |
| Require status checks | `verify (ubuntu-latest, 22)`、`硬约束检查`、`e2e (chromium)` |
| Require branches to be up to date | 开 |
| Require review from Code Owners | 开（CODEOWNERS 替换后） |
| Block force pushes | 开 |
| Require linear history | 开 |
| Bypass list | **Repository admin**（你自己）；**不要加 Agent** |

> `secret-scan` 先观察 3 次全绿，再加入 required；避免第三方 Action 首跑就把门禁卡死。
> 私有仓库的 `dependency-review` 会自动跳过（仓库转公开后才会跑），不要把它设为 required。

### 7. 建标签

```sh
gh label create "type:bug"      --color "d73a4a" --description "缺陷" --force
gh label create "type:feat"     --color "a2eeef" --description "功能" --force
gh label create "type:docs"     --color "0075ca" --description "文档" --force
gh label create "needs-triage"  --color "fbca04" --description "等待分诊" --force
gh label create "agent:go"      --color "0e8a16" --description "允许 Agent 动代码" --force
gh label create "agent:queued"  --color "c2e0c6" --description "已接单，排队" --force
gh label create "agent:running" --color "1d76db" --description "Agent 正在执行" --force
gh label create "agent:pr"      --color "5319e7" --description "已开 PR" --force
gh label create "agent:blocked" --color "b60205" --description "卡住，需要人回答" --force
gh label create "needs-human"   --color "e99695" --description "必须人处理" --force
gh label create "risk:high"     --color "d93f0b" --description "高风险路径" --force
gh label create "automerge"     --color "0e8a16" --description "允许自动合并（仅白名单）" --force
gh label create "agent:pause"   --color "6a737d" --description "暂停该 Issue 的 Agent" --force
```

### 8. 空 PR 验证

```sh
git switch -c chore/ci-smoke
git commit --allow-empty -m "chore: CI smoke"
git push -u origin chore/ci-smoke
gh pr create --draft --title "chore: CI smoke" --body "验证 required checks"
gh pr ready
```

等 checks 全绿，然后：

```sh
gh pr merge --squash --delete-branch
```

**P0 完成标准**：这个 PR 能合并；main 上能看到 required checks 生效；直推 main 被拒绝。

### 9. 进入 P1（另开）

- 专用 Linux VM：Node 24、pnpm、git、python3、tmux、gh。
- 装 DSH + `dsh-superagent`，独立 `superagent` profile。
- allowlist 只放你自己；先只开 `/agent triage`，跑 1 周影子模式。
- 具体步骤见 [github-autopilot-plan.md](github-autopilot-plan.md) 第 9 节与第 13 节。

## 已知问题（不要混进 P0）

`npm audit` 当前报告 6 个漏洞（3 moderate、1 high、2 critical），主要在 `vitest` / `vite` 的 dev 依赖链；修复需要 breaking upgrade。单开 Issue 处理，不要为了让 P0 的 audit 变绿而强升。

## 回滚

P0 只改仓库文件，不碰数据。要撤销：

```sh
git revert <p0-commit>
```

Ruleset / collaborator 在 GitHub 设置里手动恢复。
