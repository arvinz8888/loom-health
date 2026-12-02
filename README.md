# Loom

> **本地优先的儿童健康账本。**
> 录一次，以后一直有用。医生问"以前有没有过敏、吃过什么药"的时候，你能在十秒内把手机递过去。

**状态：pre-alpha（v0.0.0）。当前只有工程基线，还不能用。**

---

## 它是什么

| 是 | 不是 |
|---|---|
| 一张能递给医生的急救卡 | ❌ 第二个大脑 |
| 一份本地的就医与用药记录 | ❌ AI 记忆助手 |
| 一份可以随时导出、二十年后还能打开的数据 | ❌ 云相册 |
| 给孩子用的、父母代为保管的档案 | ❌ 学习管理 / 提分工具 |

## 为什么做

孩子发烧去急诊，医生问："以前有没有过敏？上次吃的是什么药？"
你想不起来。手机里翻四十秒，翻不到。医生已经在问下一个。

这个产品只解决这一件事。

![急救卡](docs/assets/card.png)

## 四个屏幕

```
急救卡    姓名 / 生日 / 血型 / 过敏 / 慢病 / 在用药物 / 紧急联系人
就医记录  日期 / 机构 / 科室 / 诊断 / 处方 / 单据照片
用药史    药名 / 剂量 / 起止 / 开方医生
导出      一页纸 + 全量数据（Markdown / JSON）
```

没有第五个。

## 三条原则

1. **不评价孩子。** 没有诊断、没有评分、没有排名、没有"同龄对比"。
2. **零维护。** 没有进度条、没有待办、没有"你已 X 天没记录"。
3. **数据是你的。** 默认加密，随时可导出为明文，不依赖任何服务器。

## 隐私

- 默认不出网（v1.0 不接任何大模型）
- 数据存本地，加密
- 可随时导出、可删除

## 安装

**给自己用：**

```bash
npm install
npm run dev        # → http://localhost:5173
```

或者构建成静态站点，丢到任意静态托管：

```bash
npm run build      # → dist-web/
npx serve dist-web
```

然后在浏览器里 **添加到主屏幕**（iPhone：分享 → 添加到主屏幕；Android：菜单 → 安装应用）。
装到主屏后，急诊时一秒打开。

详见 [docs/QUICKSTART.md](docs/QUICKSTART.md)。

## 开发

```bash
npm install
npm run dev        # 本地开发
npm run verify     # lint + typecheck + 单测 + 构建
npm run e2e        # Playwright 端到端（需先 npm run build:web）
npm run icons      # 重新生成 PWA 图标
```

要求 Node ≥ 22。

发布前请走一遍 [docs/RELEASE.md](docs/RELEASE.md) 的检查清单。

> 如果 `npm install` 报缓存权限错误，用本地缓存：
> `npm install --cache "$PWD/.npm-cache"`。**不要用 sudo。**

## 文档

| 文档 | 内容 |
|---|---|
| [docs/00-product-thesis-v1.0.md](docs/00-product-thesis-v1.0.md) | 产品定义（终版） |
| [docs/08-delivery-plan.md](docs/08-delivery-plan.md) | 交付流程（9 阶段 / 6 门） |
| [docs/adr/](docs/adr/) | 架构决策记录 |
| [docs/QUICKSTART.md](docs/QUICKSTART.md) | 3 分钟上手 |
| [docs/RELEASE.md](docs/RELEASE.md) | 发布检查清单 |
| [docs/README.md](docs/README.md) | 全部文档索引 |

## 路线图

| 版本 | 内容 |
|---|---|
| v0.1.0 | 建卡 + 就医记录 + 用药史 + 导出 |
| v0.2.0 | 备份/恢复 + 旧单据导入 |
| v1.0.0 | 数据格式稳定，承诺向后兼容 |
| v2.0.0 | 学习账本（需独立合规评估，不在 v1 范围） |

## 许可

[Apache-2.0](LICENSE)
