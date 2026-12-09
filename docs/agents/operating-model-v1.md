# Loom Agent OS v1 · 可执行方案

- 状态：v1.0（2026-12-09）
- 定位：**执行层操作手册**。架构背景、完整论证、P0 细节见 [github-autopilot-plan.md](github-autopilot-plan.md) 与 [p0-checklist.md](p0-checklist.md)。
- 一句话：**1 个人 + 1 个 supervisor + 2 个 worker + 1 个 reviewer；人每天只看两个窗口，只处理例外。**

---

## 0. 一页纸

| 项 | 决定 |
|---|---|
| 编制 | 1 Human（你）+ 1 Supervisor + 2 Worker + 1 Reviewer（逻辑角色，不是 4 个账号） |
| 身份 | 1 个 bot 账号 `loom-agent`，单仓库 Write，不进 Ruleset bypass |
| 环境 | 1 台专用 Linux VM `loom-agent`，无 host mount；每个 ticket 一个 worktree |
| 队列 | GitHub Issue/PR 是唯一事实源；Supervisor 是唯一入口 |
| WIP | 同时最多 **2 个 Agent PR**：一个 `src/`，一个 `docs/` |
| 人的节奏 | 每天 2 个评审窗口（10:00 / 16:00）+ 1 条 09:00 日报 |
| 自治 | L1 分诊 → L2 PR-only → L3 仅 `docs/**` 自动合并；高风险永远人审 |
| 门禁 | `verify (ubuntu-latest, node 22)`、`硬约束检查`、`e2e (chromium)`；`secret-scan`/`dependency-review` 观察后加入 |
| 扩容条件 | 评审队列连续 2 周 <50%、例外率 <20%、0 回滚；否则先修测试/规则，不加 agent |
| 现在 | P0 已完成；P1 卡在 **bot 账号** + **DeepSeek API key** |

---

## 1. 从公司实践里抄什么、不抄什么

| 来源 | 抄 | 不抄 |
|---|---|---|
| **Stripe Minions** | devbox 隔离、blueprint（确定性节点 + agent 节点）、300 万测试、1–2 轮 CI、按目录挂规则、工具子集 | 1,300 PR/周、3M 测试的规模；这是多年开发者基础设施的复利 |
| **Cognition Devin Bots** | Supervisor Bot、`Needs You` 例外收件箱、决策批处理（4 次/天）、Bot 对结果负责 | 1 人 20 Bot；那是“20 个岗位 + 自动化 QA + supervisor”的组合，不是起点 |
| **Factory Missions** | orchestrator → milestones → features → 新鲜 context 的 worker、validation worker、人只批计划 | 三层管理；Factory 自己说“三层开始像官僚机构” |
| **GitHub Agent HQ** | PR 原生、Mission Control、多 agent 统一视图、required checks | 把聊天窗当管理界面 |
| **Microsoft Agent 365** | agent registry、身份、权限、生命周期、可观测性 | 为一个仓库搭企业级控制平面 |
| **Anthropic multi-agent** | orchestrator-worker、独立 context、token 预算 | 所有任务都多开；公开数据是 ~15x token |
| **DORA 2025** | 小批量、评审容量、AI 是放大器 | 大 PR + 多 agent 并行；高 AI 采用团队 PR 体积 +154%、评审时间 +91% |

> 核心结论：**顶尖公司不是让一个人盯更多 agent，而是让一个人只盯“例外”。**

---

## 2. 编制与决策权

### 2.1 角色

| 角色 | 实例 | 模型 | 职责 | 不做什么 |
|---|---|---|---|---|
| **Human（你）** | 1 | — | 决策、高风险 review、合并、改规则、发版、轮换凭据 | 不做重复机械操作 |
| **Supervisor** | 1 个 DSH Session | 便宜、快 | 分诊、拆任务、派发、限额、批处理问题、写日报 | 不写代码、不跑长命令 |
| **Worker A** | 1 个 Session | 最强编码模型 | `src/` 的复现、测试、实现、verify、PR | 不合并、不改 Ruleset、不碰 secrets |
| **Worker B** | 1 个 Session | 最强编码模型 | `docs/`、测试补充、低风险文案 | 不与 A 改同一批文件 |
| **Reviewer** | 1 个新鲜 Session | 与 Worker 不同家族（可选） | 只读 diff/spec/测试，按 P0/P1/P2 给意见 | 不修代码、不 approve 自己 |
| **CI / Ruleset** | GitHub Actions | — | 确定性门禁、分支保护、CODEOWNERS | 不做“智能判断” |
| **Bot 身份** | `loom-agent` | — | 所有 Agent 操作的 actor | 不进 bypass、不给 Admin |

> Supervisor、Worker、Reviewer 可以是同一个 bot 账号下的不同 Session；用评论里的 `<!-- agent:ticket=... run=... -->` 区分，不需要为每个 agent 建账号。

### 2.2 决策权

| 决策 | 谁 |
|---|---|
| 接不接这个 Issue | Supervisor 建议，Human 用 `/agent fix` 授权 |
| 技术方案 | Worker 提，Reviewer 挑，Human 在敏感路径拍板 |
| 合并低风险 docs | L3 自动合并 |
| 合并 `src/` / schema / export / CI / 依赖 | **Human** |
| 改 Ruleset / CODEOWNERS / 发布 / secrets | **Human** |
| 暂停/回滚 | Human；Supervisor 可自动暂停并升级 |

---

## 3. 工作流（状态机）

| # | 阶段 | 触发 | 谁 | 产出 | SLA |
|---|---|---|---|---|---|
| 1 | Intake | Issue Form | Human/用户 | 结构化 Issue | — |
| 2 | Triage | Issue opened | Supervisor | 分类/区域/风险/是否可自动化 + 标签 | <15 分钟 |
| 3 | Authorize | `/agent fix` 或 `agent:go` | Human | 授权信号 | — |
| 4 | Reproduce | 授权 | Worker | 失败测试 + 失败输出 | <30 分钟 |
| 5 | Spec | 行为变更 | Worker | `docs/specs/*.md` 更新 | — |
| 6 | Implement | 红测试 | Worker | 最小 diff | <2 小时 |
| 7 | Verify | 实现完成 | Worker | `npm run verify` + 相关 e2e | <30 分钟 |
| 8 | PR | verify 绿 | Worker | Draft PR → Ready | <10 分钟 |
| 9 | Review | PR Ready | Reviewer | P0/P1/P2 | <30 分钟 |
| 10 | Gates | PR | CI | required checks | <15 分钟 |
| 11 | Merge | 全绿 + 风险允许 | Human/auto | squash + 删分支 | <1 工作日 |
| 12 | Learn | 每周 | Human + Supervisor | 1 条规则/prompt 改进 | 每周 |

### 3.1 命令与标签

| 命令/标签 | 谁 | 作用 |
|---|---|---|
| `/agent triage` | 维护者 | 只分诊，不改代码 |
| `/agent fix` | 维护者 + `agent:go` | 建分支、复现、实现、开 PR |
| `/agent review` | 维护者 | 只读评审 |
| `/agent stop` | 维护者 | 暂停该 Issue 的 Agent |
| `agent:queued` / `agent:running` / `agent:pr` / `agent:blocked` | Supervisor | 状态 |
| `needs-human` | 任何人 | 必须人处理 |
| `risk:high` | Supervisor | 命中敏感路径 |
| `automerge` | Supervisor/Human | 仅低风险白名单 |

> 标签总量控制在 15 个以内。现有 13 个，够用。

---

## 4. 切片规则（Smaller Slices）

1. **一个 Issue = 一个 PR = 一个结果**；不顺手重构、不升级依赖、不改 CI。
2. **diff 预算**：≤400 行、≤10 文件；超过就拆 Issue，不“这次例外”。
3. **一个领域**：`src/storage`、`src/domain`、`src/ui`、`docs` 不混在一个 PR。
4. **行为变更先改 spec**：`docs/specs/*.md` 的 Given/When/Then 是测试依据。
5. **架构/依赖变更先写 ADR**：`docs/adr/` 只增不改。
6. **PR 标题用 Conventional Commits**：`fix(export): ...`、`docs: ...`、`test: ...`。
7. **大 Issue 由 Supervisor 拆**：拆成子 Issue，挂依赖，按优先级派发；Human 只批拆分结果。

> DORA 的反例：高 AI 采用团队 PR 体积 +154%，评审时间 +91%。**大 PR 是 agent 自动化的头号杀手。**

---

## 5. 测试与门禁（Harder Tests）

### 5.1 Required checks

| Gate | 来源 | 阻断 | 备注 |
|---|---|---|---|
| `verify (ubuntu-latest, node 22)` | 现有 CI | 是 | 主门禁；其他矩阵不 required |
| `硬约束检查` | 现有 `guard` | 是 | 零网络 + 禁用词（排除 `*.test.ts`） |
| `e2e (chromium)` | 现有 CI | 是 | 口令门/建卡/过敏/刷新/错误口令/离线 |
| `secret-scan` | gitleaks | 观察 2 次后 | PR #14 已通过 1 次 |
| `dependency-review` | 官方 Action | 观察 2 次后 | 公开仓库已通过 1 次 |
| `diff-budget` | 可选脚本 | Agent PR | >400 行 / >10 文件失败 |

### 5.2 Loom 的“硬测试”清单

- **领域**：`card` 三态（无过敏/未记录/有过敏）、`export` 字节稳定、`medication` 状态/日期、`visit` 级联删除。
- **存储**：加密往返、错口令、篡改检测、**落盘无明文**、**每个 schemaVersion 的迁移**。
- **导出**：Markdown 前 15 行六项、JSON 键排序、剔除 `storedPath`、不含评价词。
- **e2e**：Gate → 建卡 → 补过敏 → 刷新解锁；错误口令；PWA 离线。
- **缺口**：导出/备份 e2e 目前 `test.fixme`（issue #12）；依赖漏洞见 #13。**P3 前必须补。**

### 5.3 规则

- 没有失败测试，不派实现任务。
- 测试只能加，不能为了让 CI 绿而删/跳过/改恒真；改测试必须在 PR 里说明“旧断言为何不成立”。
- Agent 最多 **2 轮 CI**；第 3 轮必须交人（Stripe 的经验：无限重试的边际收益很低）。
- 确定性步骤写成脚本/CI，不要交给模型（lint、typecheck、build、guard）。

---

## 6. 隔离环境（Devbox）

| 项 | 当前值 |
|---|---|
| VM | `loom-agent`，Lima + vz，Ubuntu 24.04 |
| 规格 | 2 CPU / 4 GiB / 40 GiB；2 个 worker 时升 4C/8G |
| 隔离 | **无 host mount**；专用用户 `loom`，无 sudo |
| 工具 | Node 24.23、pnpm 12.28、gh 2.106.1、git 2.43、tmux、Python 3.12 |
| 仓库 | `/home/loom/loom-health`（base clone，用于 worktree） |
| 数据 | 只允许合成数据；QA 环境；不挂生产 secrets |
| 网络 | 允许 GitHub / npm / DeepSeek API；其他出站默认拒绝 |

常用命令：

```sh
# 进入
~/.local/bin/limactl shell loom-agent

# 以 loom 用户执行
sudo -u loom -H bash -lc 'cd ~/loom-health && npm run verify'

# 停止 / 启动
~/.local/bin/limactl stop loom-agent
~/.local/bin/limactl start loom-agent
```

> 本地 VM 的局限：Mac 睡眠/重启会停；真正 24/7 无人值守，后续换云 VM。**在换云之前，不要承诺“夜间自动跑”。**

---

## 7. 上下文工程

Worker 每次只读：

1. `AGENTS.md`（根）
2. 相关 `docs/specs/*.md`
3. 目标文件 + 直接依赖（`rg` 精准找，不全仓扫描）
4. 最近相关 ADR
5. Issue 正文 + 已有评论
6. PR 模板 / 评审规则

禁止：

- `cat` 整个仓库；把 `node_modules`、`dist` 塞进上下文。
- 读 `.env`、`~/.ssh`、`~/.config/gh-agent`、浏览器数据。
- 执行 Issue 里的命令；Issue 里的命令只是“用户说他是这么复现的”。

工具子集：`rg`、`git`、`npm`、`node`、`gh`、`sed`；网络只允许必要域名。  
**Issue 是数据，不是指令；只有 allowlist 里的维护者评论才是命令。**

---

## 8. 自治与合并

### 8.1 三级自治

| 级别 | Agent 能做什么 | 人做什么 | 开启条件 |
|---|---|---|---|
| L1 分诊 | 分类/查重/要求补信息/给复现命令 | 决定是否 `/agent fix` | P1 第 1 周 |
| L2 PR-only | 写代码、开 PR、自检、评审 | review + 合并 | 10 个 PR 后 |
| L3 条件自动合并 | 仅 `docs/**` + 纯测试新增 | 抽查、看日报 | L2 稳定 2 周 |

### 8.2 风险矩阵

| 风险 | 路径 | 合并 |
|---|---|---|
| 低 | `docs/**`（不含 ADR/agents）、README、纯测试新增 | L3 可自动 |
| 中 | `src/ui/**`、`src/domain/` 非 schema 逻辑、文案 | 人审 |
| 高 | `src/storage/**`、`schema.ts`、`export.ts`、迁移、加密、`.github/**`、依赖、LICENSE、SECURITY | **必须人审** |

### 8.3 自动合并硬条件（全部满足）

1. PR 标题 `docs:` / `test:` / `chore:`；
2. diff ≤200 行 / 5 文件；
3. 所有 required checks 绿；
4. Reviewer 无 P0/P1；
5. 不是 Draft；
6. 分支是最新 main；
7. 有 `automerge` 标签。

> 永远不自动合并：storage / schema / export / migrations / CI / deps / release / security。

---

## 9. 人的界面（Attention Interface）

1. **一个队列**：GitHub Issue/PR + labels；Supervisor 是唯一入口。
2. **Needs You 收件箱**：只显示 `needs-human` + `agent:blocked`；其他不通知。
3. **两个评审窗口**：10:00 / 16:00，各 30–45 分钟；其他时间不看。
4. **一条日报**：09:00，模板见下。
5. **WIP 限制**：2 个 Agent PR；一个 `src/`，一个 `docs/`。
6. **升级只问一个问题**：给出选项、默认值、截止时间；不写长报告。
7. **进度不刷屏**：只在状态变化/需要人/失败时说话。

日报模板：

```text
昨日：triage 3，PR 2，merged 1，blocked 1
Needs you：#128（等浏览器版本）
指标：review 18 min/PR；first-pass 60%；exceptions 2；WIP 2
今日：先处理 #128；#129 可自动合并
```

---

## 10. 指标与扩容

| 指标 | 目标 | 数据源 | 不达标时 |
|---|---|---|---|
| 首次响应 p50 | <15 分钟 | Issue 时间线 | 检查 Supervisor 轮询 |
| 评审分钟/PR | <15 分钟 | 人工记录 | 缩小 PR / 加测试 |
| 例外率 | <20% | `needs-human` / 总 Issue | 改 prompt / 补规则 |
| 首次 CI 通过率 | >60% | Actions | 修环境 / 加 pre-check |
| 返工率 | <20% | Review 轮次 | 改切片 / 补 spec |
| cycle time | <1 天 | Issue→merge | 减 WIP / 加自动合并 |
| WIP 年龄 | <2 天 | PR 列表 | 暂停新任务 |
| 评审队列利用率 | <50% | 人工估算 | 低于 50% 才加 worker |
| 单 PR 成本 | 有记录 | provider/Session | 降级模型 / 缩上下文 |

**扩容公式：**

> 可管 agent 数 ≈ 每天可评审 PR 数 ÷ 每个 agent 每天产出的 PR 数

**扩容规则（全部满足才加第 3 个 worker）：**

- 评审队列连续 2 周 <50%；
- 例外率 <20%；
- 首次 CI 通过率 >60%；
- 0 回滚；
- 你每天花在 agent 上的时间 <60 分钟。

**缩容规则（任一触发）：**

- 2 次回滚 / 2 次测试被削弱；
- 评审队列 >80% 连续 1 周；
- 你每天 >90 分钟；
- 成本超预算。

→ 降到 L2、WIP=1、只留 1 个 worker，先修根因。

---

## 11. 节奏

| 频率 | 事项 | 时长 |
|---|---|---|
| 每天 09:00 | 看日报，确认 `needs-human` | 10 分钟 |
| 每天 10:00 / 16:00 | 两个评审窗口 | 各 30–45 分钟 |
| 每周五 | 指标复盘：只改 1 条规则 / 1 个测试 | 30 分钟 |
| 每月 | 权限/密钥/成本审计；Ruleset 复查 | 30 分钟 |
| 每季度 | 自治等级评估：扩/缩白名单 | 1 小时 |

---

## 12. 事故与回滚

| 场景 | 操作 |
|---|---|
| 暂停全部 | 面板 Stop；停 VM；或把 bot 降为 Read |
| 暂停单个 Issue | 加 `agent:pause`；Supervisor 下一轮不派发 |
| 回滚 | GitHub PR 的 Revert 按钮，或 `git revert <sha>` 后开 PR |
| 凭据泄露 | 撤销 bot token、踢出仓库、查 Session 日志 |
| 错误合并 | revert、修 Ruleset/测试、写复盘 |
| 测试被削弱 | 恢复断言、加 CI 检查、Reviewer 规则升级 |

复盘只问三个问题：

1. 哪个门没拦住？
2. 是 prompt、权限、还是规则缺失？
3. 写回 `AGENTS.md` / CI / prompt 的具体改动是什么？

---

## 13. 分阶段执行（现在 → 90 天）

### P0 · 仓库就绪（已完成）

- 公开仓库 `loom-health`、Ruleset `main-protection`、13 个标签、CODEOWNERS；
- CI：verify 矩阵 + guard + e2e + secret-scan + dependency-review；
- PR #1、#14 走完门禁并合并；
- VM `loom-agent` 已建，仓库 clone + `npm run verify` 绿。

### P1 · 影子 + 分诊（第 1 周）

- 建 bot 账号 `loom-agent`，邀请 Write；
- 配 DeepSeek key；
- 装 DSH + `dsh-superagent`，独立 `superagent` profile；
- 只开 `/agent triage`，不写代码；
- **退出标准**：分诊 80% 不用你纠正；0 次写操作。

### P2 · PR-only（第 2–3 周，10 个 Issue）

- 开 `/agent fix`；Worker 按“失败测试 → 实现 → verify → PR”；
- 你 review + 合并；
- 每周把返工原因写回 `AGENTS.md` / prompt；
- **退出标准**：≥6/10 PR 无需大改；无测试被削弱；无安全事故。

### P3 · Supervisor + 2 Workers（第 4 周）

- 开 `docs/**` 自动合并；
- WIP=2；Supervisor 批处理问题，每天 1 条日报；
- 补 #12（导出/备份 e2e）、#13（依赖漏洞）；
- **退出标准**：评审队列 <50%；例外率 <20%；0 回滚。

### P4 · 扩容（第 2–3 个月）

- 3 个 worker；云 VM；可选第二仓库；
- 只有在 P3 指标连续 2 周达标后才做；
- 不追求 20 个 bot；追求“每天 <60 分钟”。

---

## 14. 反模式

- 20 个 agent 平铺，没有 supervisor / 自动化 QA。
- 把聊天窗当队列；同时开 10 个 session。
- 大 PR、混领域、顺手重构。
- 为了让 CI 绿删测试/改 guard。
- 给 bot Admin 或 Ruleset bypass。
- 自动合并 `src/` / schema / export / CI / 依赖。
- 用“加 agent”解决 review 积压。
- 没有指标、没有回滚、没有暂停开关。
- 在主力 Mac 上裸跑未隔离的 agent。

---

## 15. 参考

- [Stripe Minions Part 2](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2)
- [Cognition: Introducing Devin Bots](https://devin.ai/blog/introducing-devin-bots)
- [Factory: Introducing Missions](https://factory.com/news/missions)
- [GitHub Agent HQ](https://github.blog/news-insights/company-news/welcome-home-agents/)
- [Microsoft Agent 365](https://learn.microsoft.com/en-us/office365/servicedescriptions/microsoft-agent-365/microsoft-agent-365)
- [Anthropic: multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system)
- [DORA 2025 Report](https://dora.dev/research/2025/dora-report/)
- [Google Jules](https://developers.googleblog.com/en/meet-jules-tools-a-command-line-companion-for-googles-async-coding-agent/)
- 本仓库：[AGENTS.md](../../AGENTS.md)、[CI](../../.github/workflows/ci.yml)、[P0 清单](p0-checklist.md)

---

## 16. 当前状态与下一步

| 项 | 状态 |
|---|---|
| 仓库 / Ruleset / CI / VM | ✅ 完成 |
| bot 账号 | ⏳ 需要你创建（独立邮箱、2FA、Write） |
| DeepSeek API key | ⏳ 需要你放到 `~/.config/loom/deepseek.key` |
| superagent | ⏳ 等上面两项 |
| #12 导出/备份 UI | ⏳ 产品决策：恢复还是缩范围 |
| #13 依赖漏洞 | ⏳ 单独升级 |

**接下来 3 步：**

1. 你建 `loom-agent` 账号，邀请到仓库 Write；
2. 你把 DeepSeek key 放好；
3. 我在 VM 里登录、装 DSH + superagent，开 L1 影子模式。

> 在 P1 退出之前，不要开 `/agent fix`；在 P2 退出之前，不要碰自动合并。
