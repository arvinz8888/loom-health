# 证据附录 · Evidence Log v0.1

> 配套文档：`docs/00-product-thesis-v0.1.md`
> 用途：本文档中每一条判断的出处。**凡无出处者，标注为"假设"或"待核实"，不当作事实使用。**

| 项 | 内容 |
|---|---|
| 版本 | v0.1 |
| 日期 | 2026-12-02 |
| 收录范围 | 2024-11 → 2026-12，个人 AI / 记忆 / 上下文 / 标准协议 / 失败案例 |
| 条目数 | 56（含 2026-12-02 补充核实的 4 条） |

---

## 0. 使用说明

### 0.1 证据分级

| 级别 | 定义 | 使用方式 |
|---|---|---|
| **A 一手** | 官方公告、论文原文、规范文档、GitHub 仓库 | 可直接引用为事实 |
| **B 二手** | 媒体报道、第三方分析、评测 | 引用时注明"据…报道"，数字按量级使用 |
| **C 单源** | 仅一个来源、无交叉验证 | 只作为线索，**不得进入对外结论** |
| **D 存疑** | 与本项目无直接关系、或我未能核实 | 记录在案，明确标注 |

### 0.2 三条纪律

1. **数字按量级使用**：下载量、融资额、星数会变，引用时必须带日期。
2. **区分"产品事实"与"我的推断"**：本附录只记录前者；后者在主文档中。
3. **反面证据必须收录**：凡不利于本产品论点的证据（如 R1 痛感不足），同样记录，不得省略。

### 0.3 一处技术说明

本轮调研期间，`web_fetch` 抓取端点返回 404，**未能直接抓取原文**。因此：
- A 级条目中，标注「摘要级」者，表示我只读到搜索摘要而非全文；
- 所有条目均保留链接，评审时可逐条复核。

---

## 1. 关键时间线（2024-11 → 2026-12）

| 日期 | 事件 | 意义 | 级别 |
|---|---|---|---|
| 2024-04 | ChatGPT 推出"已保存记忆" | 记忆功能起点：需显式说"记住" | B |
| 2024-11 | Anthropic 开源 MCP | **管道标准化的起点** | A |
| 2025-04 | ChatGPT 第一代 Dreaming | 后台自动整理记忆，不再依赖显式指令 | A |
| 2025-12 | MCP 捐入 Linux 基金会 AAIF | 从公司项目变为中立基础设施 | A |
| 2025-12 | Meta 收购 Limitless（原 Rewind） | **个人记忆硬件被巨头收编，Rewind 下线** | B |
| 2026-01 | Claude Cowork 发布 | 从"写代码"扩展到"处理文件" | B |
| 2026-01 | 《AI & Society》质疑"数字分身"隐喻 | **学术上否定"分身"作为产品承诺** | A |
| 2026-04 | Khoj 关停云服务 | 开源"第二大脑"路线的一次失败 | A |
| 2026-05 | Claude Memory Files / Dreams | 结构化"个人 Wiki"，最接近正确形态 | B |
| 2026-06 | ChatGPT 新记忆系统（Dreaming 升级） | 后台合成 + 过时治理 | A |
| 2026-07 | MCP 规范无状态化 + 弃用政策 | 企业级采用的前提 | B |
| 2026-07 | MacPaw 提出 Portable Memory（`.mem`） | **记忆可携带的第一个开放格式提案** | A |
| 2026-09-08 | Meta Muse 发布（美国） | 每人一台云 VM；22 天 500 万下载 | B |
| 2026-09-28 | Manus 2.0 + Cue | agent 拥有邮箱/电话/钱包 | B |
| 2026-10-02 | OpenAI dots 发布 | 常驻 agent，接 4000+ 应用 | B |
| 2026-11-16 | Mem 宣布关停 | **7 年、2910 万美元，最近一次死亡** | A |

---

## 2. 市场与资本

### 2.1 市场规模

| # | 结论 | 数据 | 来源 | 级别 |
|---|---|---|---|---|
| M1 | 个人助理市场 2026 年约 179.5 亿美元 | 2025 年 142.6 亿 → 2026 年 179.5 亿，CAGR 25.9%；2030 年 444.4 亿 | [ResearchAndMarkets](https://www.researchandmarkets.com/reports/6226442/intelligent-personal-assistant-market-report) | B |
| M2 | 2025–2030 增量 123.6 亿美元 | CAGR 34.8% | [TechNavio / GII](https://www.giiresearch.com/report/infi2030941-global-personal-ai-assistant-market.html) | B |
| M3 | 2030 年中国 Personal Agent 市场或超 5100 亿元 | 订阅 838 亿 + 抽佣 3918 亿 + 广告 386 亿 | [中金研究（华尔街见闻转载）](https://wallstreetcn.com/articles/3785156) | B |

> **注意**：M1/M2/M3 口径不同（"个人助理" vs "Personal Agent"），不可相加。主文档只引用量级。

### 2.2 资本事件（说明"个人 AI"是 2026 年最热赛道之一）

| # | 事件 | 数据 | 来源 | 级别 |
|---|---|---|---|---|
| C1 | Instinct 完成 B 轮 | 2.5 亿美元，估值 25 亿美元；4 个月前估值仅 5000 万；2026-04 成立 | [Dutch Startup](https://www.dutchstartup.ai/en/news/instinct-raises-250-million-for-personal-ai-assistant-now-valued-at-2-5-billion) | B |
| C2 | River AI 融资 | 11 亿美元（种子+A）；创始人 Igor Babuschkin（xAI 联创）；主张"AI 应归使用者所有"，计划开源 | [NYT](https://www.nytimes.com/2026/08/11/technology/igor-babuschkin-xai-river-ai.html) | B |
| C3 | Manus 母公司融资 | 超 5 亿美元，目标估值约 40 亿美元 | [36氪](https://m.36kr.com/p/4032555073771393) | B |
| C4 | 此间无限（Today AI）天使轮 | 1000 万美元，IDG + 阶跃星辰 | [36氪](https://m.36kr.com/p/3958891568495753) | B |

> **C2 是本项目最重要的外部验证**：一个融了 11 亿美元的团队，公开主张"AI 不该被少数公司控制"。这说明"归属权"不是伪需求——但同时也说明，这个方向会有重资本玩家。

---

## 3. 竞品 · L1 模型厂商原生

### 3.1 OpenAI

| # | 结论 | 细节 | 来源 | 级别 |
|---|---|---|---|---|
| O1 | ChatGPT 新记忆系统基于 Dreaming | 后台合成记忆状态，解决过时/正确性/扩展性；2026-06 起向美国 Plus/Pro 推送 | [OpenAI 官方](https://openai.com/zh-Hant/index/chatgpt-memory-dreaming/) | A |
| O2 | Dreaming 是"自动整理"，不需显式指令 | 与 2024 年"已保存记忆"的本质区别 | [36氪](https://36kr.com/p/3843752341309696) | B |
| O3 | dots：常驻 agent | 2026-10 发布；各有一台云电脑；接 4000+ 应用；GPT-6 Astra；可经 ChatGPT/Slack/Teams 触达 | [IT Brief](https://itbrief.com.au/story/openai-launches-dots-ai-assistants-for-chatgpt-users) / [Wired](https://www.wired.com/story/openai-dots-always-on-ai-agents-that-proactively-help/) | B |
| O4 | 记忆不可完整带走 | 无任何官方导出/迁移通道（截至 2026-12 未见公告） | — | **推断** |

### 3.2 Anthropic

| # | 结论 | 细节 | 来源 | 级别 |
|---|---|---|---|---|
| A1 | Claude 双模记忆：经典 + Memory Files | 旧版是单条滚动摘要（会溢出）；新版按主题写成结构化文档，按需检索 | [C114 转载](https://www.c114.net.cn/industry/84128.html) | B |
| A2 | "Dreams" 预览版 | 记忆整理/去重 | 同上 | B |
| A3 | Anthropic 官方研究：agent memory 的组件与"dreaming" | 反思日志→修正错误→产生新表示 | [Anthropic Research](https://www.anthropic.com/research/components-of-agent-memory) | A |
| A4 | Claude Cowork：2026-01-13 发布 | 把 Claude Code 的 agent 能力迁到文件处理；不追求系统级接管 | [36氪](https://m.36kr.com/p/3637895940223494) | B |
| A5 | 社区质疑 Dreams 是"Markdown 重写器 + 锁定" | 五层原语全部封装在厂商 API 内 | [研究笔记](https://raw.githubusercontent.com/LH8PPL/core-memory-kit/refs/heads/main/docs/research/2026-07-21-anthropic-dreaming-markdown-rewriter-lockin.md) | C |

### 3.3 Google / Apple / Meta

| # | 结论 | 细节 | 来源 | 级别 |
|---|---|---|---|---|
| G1 | Gemini Personal Intelligence | 2026 年初美国上线，4 月扩至印尼/乌克兰；打通 Gmail、Photos、YouTube、Search；逐项开关 | [Antara](https://m.antaranews.com/berita/5534101/) / [Google 乌克兰博客](https://ukraine.googleblog.com/2026/04/google-gemini.html) | B |
| G2 | 新版 Siri 部分由 Gemini 驱动 | WWDC 2026 宣布；可跨 Apple 设备取个人上下文；此前多次跳票并引发集体诉讼 | [Wired](https://www.wired.com/video/watch/siri-is-finally-ready-to-get-personal) | B |
| G3 | Meta Muse：2026-09-08 美国发布 | 每人一台隔离云 VM；可代购物/发邮件/订行程；敏感操作强制确认；不用于广告定向 | [网易/环球网](https://www.163.com/dy/article/L6CNE3620514R9OJ.html) / [C114](https://www.c114.net.cn/industry/121195.html) | B |
| G4 | Muse 上线 22 天美国下载超 500 万 | Sensor Tower 数据 | [中金/华尔街见闻](https://wallstreetcn.com/articles/3785156) | B |
| G5 | Muse 上线即被安全研究者发现严重漏洞 | 内部多团队曾预警 | [Digital Today](https://www.digitaltoday.co.kr/en/view/112327/ipod-creator-tony-fadell-on-why-apple-ai-fell-short) | B |

### 3.4 Microsoft

| # | 结论 | 细节 | 来源 | 级别 |
|---|---|---|---|---|
| MS1 | Recall 本地加密存储截图 | Windows Hello 保护；可暂停/删除/过滤应用 | [Microsoft Learn](https://learn.microsoft.com/zh-hk/windows/ai/cards/recall-application-card) | A |
| MS2 | TotalRecall 攻击证明可被提取 | 认证后可通过 AIXHost.exe 注入提取快照；微软称"不构成安全绕过" | [IT之家](https://m.ithome.com/html/939732.htm) | B |

> **MS2 是本项目"本地 ≠ 安全"论断的直接证据。**

---

## 4. 竞品 · L2 独立 Agent

| # | 结论 | 细节 | 来源 | 级别 |
|---|---|---|---|---|
| I1 | Manus 2.0 + Cue：2026-09-28 | 每个 agent 有独立邮箱、电话、数字钱包、专属电脑；退出登录仍工作 | [36氪](https://m.36kr.com/p/4032555073771393) | B |
| I2 | Genspark Super Agent | 50 个角色预设；私有云沙箱；强调"可干预、可续跑" | [Genspark](https://www.genspark.ai/ko/business/products/super-agent) | A |
| I3 | Perplexity Comet | Chromium 浏览器；侧边栏上下文；企业版支持 MDM、500+ 策略 | [Perplexity Help](https://www.perplexity.ai/help-center/zh-CN/articles/12781449) / [App Store](https://apps.apple.com/co/app/comet-ai-browser-assistant/id6748622471) | A |
| I4 | Manus 评测：邮件处理最顺，电话/支付被国际账号挡住 | 产品构想走到"替你办事"，体验被环境限制 | [36氪](https://m.36kr.com/p/4032555073771393) | B |

---

## 5. 竞品 · L3 记忆基础设施

| # | 结论 | 细节 | 来源 | 级别 |
|---|---|---|---|---|
| N1 | Mem0 约 52K star，Apache 2.0 | vector + graph + relational；Qdrant/Neo4j/SQLite 默认栈；支持 30+ 向量库、24 个 LLM | [竞品研究笔记](https://raw.githubusercontent.com/mindfold-ai/trellis/f089cb3286071199e84118dee86b6d76aab032f1/.trellis/tasks/archive/2026-06/04-20-plugin-system-design/research/memory-systems-landscape.md) | B |
| N2 | Supermemory：10 万+ 组织、数千万终端用户、月处理超万亿 token | 图结构记忆；事实更新/推导/遗忘；提供 MCP server 与 Claude Code/Cursor/Codex 插件 | [Supermemory](https://supermemory.ai/about/) | A（自述） |
| N3 | Letta（原 MemGPT） | 有状态 agent 运行时；解决上下文溢出与会话失忆 | [GitHub](https://github.com/letta-ai/letta) | A |
| N4 | 记忆基础设施的共同局限 | 面向开发者；记忆"给 agent 用"，不是"给用户拥有" | — | **推断** |

---

## 6. 竞品 · L4 本地与开源

| # | 结论 | 细节 | 来源 | 级别 |
|---|---|---|---|---|
| K1 | Khoj 云服务 2026-04-15 关停 | 官方理由：手工搭集成是长尾；大厂做类似产品导致可防御性存疑 | [Khoj Sunset](https://app.khoj.dev/) | A |
| K2 | Khoj 主仓库 2026-08-02 后停止提交 | 37K star，YC S23；2.0 从未出稳定版 | [腾讯云社区分析](https://cloud.tencent.cn/developer/article/2759365) | B |
| K3 | Open WebUI 159,730 star（2026-11-28） | 开源聊天应用最高；但"记忆"仅一小串事实，不是记忆服务器 | [AI Chat App Memory Statistics](https://aiagentmemory.org/articles/ai-chat-app-memory-statistics/) | B |
| K4 | 自托管 ≠ 隐私 | 若仍调用云模型/云 embedding，数据仍会出网 | [自托管工具对比](https://shop.zimaspace.com/it/blogs/tech-ai-hub/top-10-open-source-ai-assistants-you-can-self-host) | B |

---

## 7. 死亡 / 被收购案例（尸检）

| # | 案例 | 事实 | 死因 | 来源 | 级别 |
|---|---|---|---|---|---|
| D1 | **Mem**（2019-08 → 2026-11-16） | 融资约 2910 万美元；2026-12-18 转只读，2027-01-15 停服 | F1 输入债 + F2 目的地化 + F6 被吸收；主动式助手持续烧算力，定价始终不成立 | [讣告](https://ai-industry-reviews.com/deadpool/mem/) / [分析](https://lumiagent.cn/article/mem-ai) | A/B |
| D2 | **Khoj**（2021 → 2026） | 云服务关停；主仓库停止提交 | F5 无强制函数 + F6 被吸收 | 同 K1/K2 | A/B |
| D3 | **Limitless / Rewind**（2020 → 2025-12） | 被 Meta 收购；Rewind 两周内下线 | F1 + 被收编 | [百度百科](https://baike.baidu.com/item/Limitless/67454258) | B |
| D4 | **Humane AI Pin / Rabbit R1**（2023–2025） | 法戴尔：失败原因"没真正满足任何需求" | F3 信任崩塌 | [IT之家](https://m.ithome.com/html/1010299.htm) / [Digital Today](https://www.digitaltoday.co.kr/en/view/112327/ipod-creator-tony-fadell-on-why-apple-ai-fell-short) | B |
| D5 | **Solid**（2015 → ） | 图灵奖得主主导，未获主流采用 | F4 所有权税 + F5 无强制函数 | 见 S1 | A/B |
| D6 | **General Magic / Magic Cap**（1990–1998） | 1994 年产品已具备 iPhone 多项能力；团队含 Hertzfeld、Atkinson、Fadell | 太早：无网络、无生态、硬件不足 | [MIT Press](https://direct.mit.edu/books/book-pdf/2464613/book_9780262379205.pdf) / [CHM 访谈](https://www.computerhistory.org/collections/catalog/300000221/) | A/B |
| D7 | **Evernote / Roam / Mem.ai** | 均经历"越存越多 → 变成尸体" | F1 + F2 | [实践复盘](https://worktile.com/kb/p/3977580) | B |
| D8 | **MyLifeBits**（2000s） | 微软研究院"记录一生"实验 | F1；瓶颈在标注与检索，不在存储 | [IEEE 2005](https://ieeexplore.ieee.org/document/1377096/) | A/B |

### 7.1 最关键的引文

**S1 · Solid 的致命批评**（对"本地优先"最直接的一击）

> "Solid 掉进了所有第一代'以人为本'技术的同一个陷阱：把'存储你的数据'等同于'控制你的数据'。是的，你存了才更容易控制，但问题在于——几乎没人在乎你存着的那份数据，因为他们早就有了自己的副本，并且有自己变现它的方式，不管你有没有 Pod。"

来源：[W3C 公开邮件列表，2021-01-14](https://lists.w3.org/Archives/Public/public-credentials/2021Jan/0034.html)｜级别 A（公开存档）

**S2 · 用户对 Mem 关停的真实反应（HN 讨论）**

> 用户最关心的不是"功能没了"，而是："我整理的知识怎么办？能导出吗？摘要能追溯来源吗？"

来源：[LumiAgent 分析](https://lumiagent.cn/article/mem-ai)｜级别 B

---

## 8. 标准与协议

| # | 结论 | 细节 | 来源 | 级别 |
|---|---|---|---|---|
| P1 | MCP 公开服务器 2 万+ | mcp.so 目录收录 21,000+ | [Nordic APIs](https://nordicapis.com/10-interesting-mcp-statistics/) | B |
| P2 | MCP 归 Linux 基金会 AAIF | 2025-12 捐赠；AWS/Google/Microsoft/Salesforce/Snowflake 支持 | [CData](https://www.cdata.com/blog/2026-year-enterprise-ready-mcp-adoption) | B |
| P3 | 2026-07 规范：无状态 server + 12 个月弃用窗口 | 企业级采用的前提 | 同上 | B |
| P4 | 另一口径：MCP 约 1 万服务器 | 与 P1 口径不同（是否含私有/镜像） | [Cortex](https://cortex-ide.app/blog/mcp-servers-guide-2026/) | C |
| P5 | Portable Memory（`.mem`）开放格式提案 | JSONL + manifest + 校验和 + `audit/tombstones.jsonl`；2026-07 论文 + 开源实现 | [MacPaw 论文](https://research.macpaw.com/publications/portable-memory/portable-memory.pdf) / [GitHub](https://github.com/MacPaw/portable-memory) / [PyPI](https://pypi.org/project/portable-memory/) | A |
| P6 | Portable Memory 的核心论断 | "记忆是人委托给软件的最私密数据集，今天被锁在各家私有存储里，形状互不兼容，既拿不走，也无法证明被删掉了。" | 同上 | A |
| P7 | Human Context Protocol（HCP） | ICML 2026 position paper：个性化目前由厂商托管，缺乏可移植性与用户控制 | [PMLR v306](https://proceedings.mlr.press/v306/shah26f.html) | A |

> **P5–P7 三条独立出现于 2026 年，且都指向同一个缺口。这是本项目"时机成立"的最强证据。**

---

## 9. 学术与理论

| # | 结论 | 细节 | 来源 | 级别 |
|---|---|---|---|---|
| T1 | "数字分身"隐喻具有误导性 | 该词借自工业工程（对物理系统的精确镜像），用于人不成立；承诺忠实复制身份/人格/价值观 | [AI & Society, 2026-01](https://dl.acm.org/doi/abs/10.1007/s00146-026-02875-4)｜[OA 版](https://ora.ox.ac.uk/objects/uuid:58c3573a-0bc5-431a-862c-834c4e8c6eac) | A |
| T2 | 记忆的瓶颈在标注/检索，不在存储 | MyLifeBits 实验结论 | [IEEE 2005](https://ieeexplore.ieee.org/document/1377096/) | A/B |
| T3 | PKM 失败的上游是行为，不是软件 | Collector's Fallacy、productivity porn、under-processing、over-engineering | [研究笔记](https://github.com/agenticnotetaking/arscontexta/blob/2acfd5cc4473c4d06c46be63df748e77e00e2746/methodology/behavioral%20anti-patterns%20matter%20more%20than%20tool%20selection.md) | B |
| T4 | 企业知识管理"换了工具也没用" | 调研 47 家百人企业：31 家至少换过两代工具，仅 6 家认为知识被真正复用；12 家同时维护 3 个平台 | [实践调研](https://worktile.com/kb/p/3977580) | C |
| T5 | 数据可携带性在"网络效应不显著"时才最有效 | OECD 报告 | [OECD 2021-10](https://www.oecd.org/content/dam/oecd/en/publications/reports/2021/10/data-portability-interoperability-and-competition_f09a402e/73a083a9-en.pdf) | A |
| T6 | 本地优先（local-first）的工程边界 | Kleppmann：本地优先结合协作与数据所有权，但同步引擎是难点 | [IEEE Software 2026](https://www.computer.org/csdl/magazine/so/2026/05/11679553/2jvK70Dd4ty) | A |

---

## 10. 工程实践（用于附录 A 的流程方案）

| # | 结论 | 来源 | 级别 |
|---|---|---|---|
| E1 | AI 是"放大器"：放大高绩效，也放大混乱 | [DORA 2025](https://research.google/pubs/dora-2025-state-of-ai-assisted-software-development-report/) | A |
| E2 | 90% 从业者已用 AI；80%+ 认为提升了个体生产力 | [DORA Insights](https://dora.dev/insights/balancing-ai-tensions/) | A |
| E3 | SDD 四方案对比（Spec Kit / BMAD / Kiro / AIUP） | [LLM-Coding](https://github.com/LLM-Coding/Spec-Driven) | B |
| E4 | Shape Up 不适合 <5 人团队；应只借"固定预算 + 砍范围" | [框架笔记](https://github.com/marcos-sponton/frameworks-as-skills/blob/main/skills/shape-up/references/applications.md) | C |
| E5 | 主干开发 + 特性开关解耦"部署"与"发布" | [Unleash](https://www.getunleash.io/blog/progressive-delivery-workflows-trunk-based-deployments) | B |

---

## 11. 用户声音与行为调研（**含反面证据**）

| # | 结论 | 细节 | 来源 | 级别 |
|---|---|---|---|---|
| U1 | **痛点真实，但"已认命"，不是病毒式传播** | r/ClaudeAI 近一年最热帖是定价/配额/模型质量，记忆类抱怨"steady but ambient"；有人自建记忆层 | [市场痛点调研](https://github.com/almanaccode/codealmanac/blob/0f153501f40a6596fe7c47dc6198eda149363135/docs/research/2026-05-07-market-pain-research.md) | B |
| U2 | 用户最爱的概念是"跨工具可携带"和"第二大脑" | 约 1200 条社交语料分析；"一份记忆跟随所有工具"是全品类最病毒的想法 | [OpenMemory 情绪研究](https://github.com/Bilal140202/openmemory/blob/main/docs/research/03-social-sentiment.md) | B |
| U3 | Agent 产品"Demo 惊艳、上线翻车"的五个矛盾 | 用户信任是"最脆弱的均衡"；85 分意味着每十次有一两次完全不可用 | [36氪](https://www.36kr.com/p/3805534313111041) | B |
| U4 | 初代 AI 硬件失败：没解决真实需求 + 信任不足 | 法戴尔："极客觉得酷，普通用户觉得和我没关系" | [IT之家](https://m.ithome.com/html/1010299.htm) | B |
| U5 | 三大模型记忆对比（含欧洲用户限制） | 2026 年三家都具备跨会话记忆；存储内容与可访问性差异大 | [NotebookCheck](https://www.notebookcheck.net/AI-that-remembers-ChatGPT-Gemini-and-Claude-compared.1336513.0.html) | B |

> **U1 是本项目最大的反面证据，必须原样保留在主文档 R1 中。**
> 它意味着：**痛感存在，但不足以驱动行为改变。** 产品必须做到"零行为改变也能用"。

---

## 12. 待核实 / 存疑清单

以下条目我**未能确认**，不得作为结论使用：

| # | 待核实项 | 状态 | 影响 |
|---|---|---|---|
| V1 | ChatGPT / Claude / Gemini 记忆的完整导出能力（2026-12 现状） | 🟡 **部分证实**：对话可导出，记忆状态是否随包导出未确认 | 若对话可导出，护城河削弱一层 |
| V2 | 微信聊天记录导出的可行路径（合规、技术） | 🟡 **技术上可行，但非大众可用** | 决定"生活账本"能否做 |
| V3 | iOS 相册 EXIF/GPS 的批量读取权限现状 | 未核实 | 决定"考古"路线成本 |
| V4 | 儿童手写体（含竖式、涂改）OCR 的 2026 年真实准确率 | 🔴 **发现致命失败模式：VLM 会"自动纠错"** | 可能直接摧毁"成长账本" |
| V5 | 儿童语音 ASR 的 2026 年真实准确率 | 🟡 **确认仍是开放问题，需专门适配** | 决定语音能否作为一等公民 |
| V6 | "模型审计证词与证据矛盾"的能力是否存在 | **待实验** | 决定整个产品成立与否 |
| V7 | 医院电子病历的个人获取权（中国） | 未核实 | 决定就医账本深度 |
| V8 | 个保法 + 儿童个人信息规定对"本地存储"的具体要求 | 未核实 | 决定合规章节 |

### 12.2 补充核实（2026-12-02）

#### V1 · ChatGPT 数据导出

OpenAI 官方帮助中心：ChatGPT Free/Go/Plus/Pro/Business/Enterprise/Edu 等账户均可通过设置或隐私门户申请数据副本，导出可能需要最长 7 天。
来源：[OpenAI Help Center](https://help.openai.com/ur-in/articles/7260999-exporting-your-chatgpt-history-and-data)｜级别 A

**关键区分：这是"对话历史导出"，不等于"记忆导出"。**
Dreaming 合成的记忆状态是否包含在导出包内，官方文档未明确说明。→ 护城河判断需修正为：**"对话可导出，记忆不可导出"**，而非"完全不可导出"。

#### V2 · 微信聊天记录导出

2026 年已有多个活跃开源方案：[WechatDump202601](https://github.com/Zst0NE/WechatDump202601)（2026-01）、[chatlog](https://pkg.go.dev/github.com/DanielMao1/chatlog)（2026-02）、PyWxDump、CipherTalk、WeFlow。
技术路径：读取本地数据库 → 取密钥 → 解密。macOS 取密钥需**临时关闭 SIP**；支持微信 3.x/4.x，但强依赖具体版本号。
来源：同上｜级别 B

**结论：技术可行，但"关闭 SIP + 版本绑定 + 非官方工具"这三件事叠加，决定了它只适合极少数技术用户。**
→ 主文档 MVP 把"微信同步"列为不做，判断正确，且有证据支撑。

#### V4 · 儿童手写数学 OCR（**本轮最重要的发现**）

两篇 2026 年论文：

**① OmniHandwritingOCR**（ACM，2026-11）
> "现有多模态模型的 OCR 基准主要针对印刷体或干净的单行输入，对多语言手写、**书写者错误**、结构复杂的数学表达式覆盖不足。"

来源：[ACM DL](https://dl.acm.org/doi/10.1145/3799682.3840823)｜级别 A

**② EMNLP 2026：VLMs 会"过度纠错"**
> "当前基准无法正确评估多行手写数学 OCR。我们发现 VLM 的一个关键失败模式：**过度纠错（over-correction）——它不忠实转录学生的工作，而是去'修正'错误，从而恰好隐藏了教育评估要检测的那些错误。**"

来源：[ACL Anthology](https://aclanthology.org/2026.emnlp-main.476/)｜级别 A

**这两条对产品的直接影响（必须写进架构约束）：**

| 影响 | 说明 |
|---|---|
| 🔴 **产品级风险** | 如果 OCR 把 `7×8=54` 自动"修正"成 `7×8=56`，产品就记录了一个从未发生的事实——**这是 F3（不可问责推断）的最恶劣形态：不是推断错，是伪造证据。** |
| ✅ **架构要求** | 原始图像与转录文本**分开存储**，永不覆盖 |
| ✅ **架构要求** | 转录必须"忠实优先"：禁止模型在转录阶段做任何修正 |
| ✅ **架构要求** | 当"图像内容"与"转录结果"不一致时，标记为 `disputed`，交人工/二次模型确认 |
| ✅ **验证项** | 实验 A 必须增加一项：**测模型"不改错"的能力**，而不只是"读得准" |

> 这一条如果没有被提前发现，产品会在真实数据上"看起来很好"，但账本里全是错的——**而且用户永远不会发现，因为错误被"修正"得很合理。**

#### V5 · 儿童语音识别

- ArabicNLP 2026：跨四种 ASR 架构评估儿童语音，结论是"**儿童适配在所有架构上都是必要的**"，语言特定适配会造成跨语言退化，直接微调虽提升儿童表现但会损害成人 ASR。
  来源：[ACL Anthology](https://aclanthology.org/2026.arabicnlp-main.pdf)｜级别 A
- Computer Speech & Language（2026-01）：对儿童 ASR 错误做因果分析，量化生理、认知、外部因素的影响。
  来源：[ACM DL](https://doi.org/10.1016/j.csl.2025.101859)｜级别 A

**结论：儿童 ASR 在 2026 年仍是活跃研究问题，不存在"开箱即用"的高准确率方案。**
→ 语音作为一等公民可以，但必须：① 允许"识别不确定 → 回听确认"；② 证词审计对 ASR 置信度做加权；③ 不把语音作为唯一证据来源。

---

## 13. 引用规范

1. **对外材料**引用时，只使用 A/B 级；C 级必须标注"单一来源"。
2. **数字必须带日期**，例如"159,730 star（2026-11-28）"。
3. **推断与事实分栏**：主文档中凡标「推断」者，本文档不提供出处。
4. **新增条目**必须写清：日期 / 结论 / 链接 / 级别 / 支撑哪条论断。
5. **反面证据不得删除**，只能标注"已被后续证据推翻"。

---

**附录结束。**
**维护方式：每次新增外部证据，追加到对应章节，并在主文档相应位置加脚注编号。**
