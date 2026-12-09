# 新项目 Agent 化启动手册（v0.1）

- 状态：草案（2026-12-09）
- 前提：Loom 的 P0 已跑通；本文把可复用资产抽成“新项目启动流程”。
- 一句话：**新项目不从“配 CI”开始，而从“复制一条已经验证的流水线”开始。**

---

## 1. 现在做到哪了

### 1.1 已完成（Loom P0）

| 项 | 状态 |
|---|---|
| 仓库 | `arvinz8888/loom-health`，public，main `c38f3e9` |
| Ruleset | `main-protection`：3 个 required checks、linear history、禁 force push、CODEOWNERS |
| CI | 10 个 checks：verify 矩阵（3 OS × Node 22/24）、guard、e2e、secret-scan、dependency-review |
| PR | #1、#14、#15 已走完门禁并 squash 合并 |
| 标签 | 13 个（type / agent / risk / automerge / needs-human） |
| 依赖 | Dependabot alerts + security updates |
| VM | `loom-agent`：Ubuntu 24.04，2C/4G/40G，无 host mount，Node 24、pnpm、gh、tmux |
| 仓库副本 | `/home/loom/loom-health`，`npm run verify` 绿（62 tests） |
| 文档 | 方案、P0 清单、Runbook、指标、Agent OS v1、本手册 |

### 1.2 未完成（P1 之前）

| 项 | 状态 |
|---|---|
| bot 账号 `loom-agent` | 未创建（需要你建） |
| DeepSeek API key | 未提供 |
| `dsh-superagent` | 未安装 |
| supervisor / 2 workers | 未启用 |
| #12 导出/备份 UI 入口 | 待产品决策 |
| #13 依赖漏洞（3 critical） | 待单独升级 |

> 一句话：**路和门禁修好了，车还没上。**

### 1.3 上游 DSH 测试结论

- `deepseek-ai/deepseek-harness` **Issues 关闭、0 open PR**；
- `CONTRIBUTING.md` 明确 **暂不接受外部 PR**；
- 真实入口是 **Discussions**；最新 release `v0.2.3-alpha.4`；
- 我们能做的是：复现/最小化、源码定位、答疑、插件、文档，不是给上游提 PR；
- 已做一个源码级定位：#15207 `workspace-changes` 的 `git add --all` + 无 cleanup，导致 partial pack 累积。

---

## 2. 可复用资产（100x 的真正来源）

| 资产 | 现在的位置 | 复用方式 |
|---|---|---|
| 仓库契约 | `.github/`（Issue Forms、PR 模板、CODEOWNERS、dependabot、ci.yml） | 复制到新项目 |
| 项目宪法 | `AGENTS.md` | 改产品名/硬约束 |
| 规格/ADR 模板 | `docs/specs/TEMPLATE.md`、`docs/adr/TEMPLATE.md` | 直接复制 |
| Ruleset | `main-protection`（JSON 需抽成 `templates/ruleset.json`） | `gh api` 导入 |
| VM | `loom-agent` | `limactl clone` 成 golden image |
| 操作手册 | `operating-model-v1.md` | 改编制/指标 |
| Runbook / 指标 | `runbook.md`、`metrics.md` | 直接复制 |
| P0 清单 | `p0-checklist.md` | 当 bootstrap checklist |

> 这些资产现在的价值是“一个项目”；抽成模板后，价值是“每个新项目 10 分钟”。

---

## 3. 新项目启动：需要哪些命令

### 3.1 一次性准备：把 Loom 变成模板

```sh
# 1) 模板仓库（GitHub Template Repository）
gh repo create agent-repo-template --public --clone
# 复制 .github/、AGENTS.md、docs/specs/TEMPLATE.md、docs/adr/TEMPLATE.md
# 在 GitHub Settings 勾选 "Template repository"

# 2) golden VM：克隆当前 VM，清掉项目仓库，只留工具
limactl clone loom-agent loom-agent-base
# 在 guest 里：rm -rf /home/loom/loom-health
limactl stop loom-agent-base

# 3) bot 账号（人工）
# 独立邮箱、2FA、每个项目邀请为 Write，不给 Admin/bypass

# 4) bootstrap 脚本（待建）
# scripts/bootstrap.sh：labels + ruleset + CODEOWNERS + Dependabot
```

### 3.2 新项目：4 条命令（目标形态）

```sh
# 1) 从模板建仓库
gh repo create my-project --template arvinz8888/agent-repo-template --public --clone
cd my-project

# 2) 仓库契约（labels / ruleset / CODEOWNERS）
./scripts/bootstrap.sh --owner arvinz8888 --repo my-project --handle myhandle

# 3) Agent VM
limactl clone loom-agent-base my-project-agent
limactl start my-project-agent

# 4) bot 登录（在 VM 里）
gh auth login
```

> `scripts/bootstrap.sh` 目前还没写；这是把 P0 清单变成“一条命令”的关键资产。先把 Loom 的 P0 命令抽成脚本，再谈 100x。

### 3.3 Agent 接入（P1 之后）

```sh
# 在 VM 里
dsh plugin --profile superagent add <superagent-package>
# 配 allowlist / repo / concurrency / stateDir
# 先只开 /agent triage，跑 1 周影子模式
```

具体安装命令以 `dsh-superagent` 的 `SETUP.md` 和 `engines.dsh` 为准。

---

## 4. 100x 的数学：三种 100x，不要混为一谈

### 4.1 先看 Amdahl 定律

如果一项工作有 `p` 比例能完全自动化，剩下 `1-p` 必须人做，最大加速比是：

> **speedup = 1 / ((1 - p) + p / s)**

| 人工占比 | 理论上限 |
|---|---|
| 50% | 2x |
| 20% | 5x |
| 10% | 10x |
| 5% | 20x |
| 1% | **100x** |

所以：**100x 不是“agent 更快”，而是“99% 的工作不需要人”。** 对通用代码，review 就是那个人工占比；只靠加 agent，永远到不了 100x。

### 4.2 三种 100x

| 类型 | 是否现实 | 怎么做 |
|---|---|---|
| **单任务 100x** | 只在窄域 | 文档、typo、测试补充、依赖 patch；全自动合并 + 抽样 |
| **单项目 setup 100x** | 现实 | 模板仓库 + golden VM + bootstrap 脚本：几天 → 几分钟 |
| **组合 100x** | 现实 | 100 个项目复用同一条流水线；边际成本趋近 0 |

> 你要的“上百倍”，最现实的路径是 **setup 100x + 组合 100x**；单项目功能开发先追 3–5x。

### 4.3 任务类别与现实倍率

| 任务 | 现实倍率 | 条件 |
|---|---|---|
| 文档 / typo | 20–100x | 自动合并、模板、无 review |
| 测试补充 | 10–20x | 硬门禁、覆盖率、无生产代码 |
| 小 bug | 5–10x | 可复现、有失败测试、diff 小 |
| 功能 | 2–3x | spec、review、集成 |
| 架构 | 1x | 人做 |

### 4.4 外部证据

- **Stripe**：1,300+ 合并 PR/周，约占每周 8,000+ PR 的 1/6；不是“每个工程师 100x”。
- **Cognition**：1 人 + 20 Bots 的游戏工作室，1,900 PR/周（从 50 涨上来，约 38x）；但那是“20 个岗位 + 自动化 QA + supervisor”的窄域组合，不是通用开发。
- **DORA 2025**：高 AI 采用团队 PR 体积 +154%、评审时间 +91%；**review 是上限**。

---

## 5. 效率杠杆（按 ROI 排序）

| # | 杠杆 | 效果 | 现在做吗 |
|---|---|---|---|
| 1 | 模板仓库 | setup 从几天到几分钟 | 下一步 |
| 2 | golden VM | 环境从几小时到几分钟 | 下一步 |
| 3 | 硬测试/门禁 | 返工 -50%，one-shot + | 现在（#12/#13 后） |
| 4 | 小切片 | review 时间 -50% | 现在 |
| 5 | supervisor + 队列 | 人的注意力 -50% | P3 |
| 6 | 低风险自动合并 | review 量 -30% | P3 |
| 7 | 模型路由（便宜模型分诊/强模型实现） | 成本 -30% | P2 |
| 8 | 指标 | 避免“盲目加 agent” | 现在 |

---

## 6. 90 天计划

| 阶段 | 时间 | 目标 | 退出标准 |
|---|---|---|---|
| P1 影子 | 第 1 周 | 只开 `/agent triage` | 分诊 80% 不用纠正；0 写操作 |
| P2 PR-only | 第 2–3 周 | 10 个 Issue，人审合并 | ≥6/10 无需大改；无测试削弱 |
| P3 Supervisor | 第 4 周 | 2 workers + docs 自动合并 | 队列 <50%；例外 <20%；0 回滚 |
| 模板化 | 第 2 个月 | 模板仓库 + golden VM + bootstrap | 新项目 10 分钟起 |
| 第二项目 | 第 3 个月 | 用模板起一个新项目 | 单项目 3–5x；文档 20x+ |

---

## 7. 反模式

- 先上 agent，再补测试。
- 复制“20 bots / 1 人”，但没有 supervisor 和自动化 QA。
- 模板仓库没有 ruleset，等于没有门。
- golden VM 挂载 host home，等于没有隔离。
- 把“100x”当整个项目的目标，而不是窄域/组合目标。
- 加 agent 解决 review 积压。
- 没有指标、没有暂停、没有回滚。

---

## 8. 一句话

> **100x 不是让一个 agent 快 100 倍，而是让 100 个项目复用同一条已经验证的流水线；对单个项目，先把 3–5x 做稳。**
