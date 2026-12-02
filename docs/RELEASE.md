# 发布检查清单

发布前逐项打勾。**任何一项没过就不发。**

## 1. 代码

- [ ] `npm run verify` 全绿（lint + typecheck + 单测 + 构建）
- [ ] `npm run e2e` 全绿（6 条链路）
- [ ] `git status` 干净，无未提交改动
- [ ] `CHANGELOG.md` 有对应版本条目
- [ ] 版本号一致：`package.json` == `src/version.ts`
- [ ] `SCHEMA_VERSION` 是否需要 +1？（数据格式有无破坏性变更）
- [ ] 若 schema 变更：有迁移函数 + 迁移测试

## 2. 硬约束（发布阻断项）

- [ ] `src/` 无任何网络出站（CI `guard` job 通过）
- [ ] 无禁用词（排名 / 同龄 / 评分 / 落后）
- [ ] 落盘为密文（`store.test.ts` · 落盘内容不含任何明文）
- [ ] 备份可用（E2E · 加密备份可以恢复被清空的数据）
- [ ] 导出含全部实体且不含 `storedPath`

## 3. 构建产物

- [ ] `npm run build` 成功，`dist-web/` 可静态托管
- [ ] `dist-web/manifest.webmanifest` 存在
- [ ] `dist-web/sw.js` 存在
- [ ] `dist-web/icons/icon-192.png`、`icon-512.png` 存在
- [ ] 首页 HTML 含 `manifest`、`theme-color`、`apple-touch-icon`
- [ ] `npm pack --dry-run` 内容符合预期（只含 `dist`，不含源码与测试）

## 4. 文档

- [ ] `README.md`：一句话、截图、快速开始、隐私、许可
- [ ] `docs/QUICKSTART.md`：3 步上手 + 装主屏 + 换设备
- [ ] `CONTRIBUTING.md`：怎么跑、怎么提 PR、硬约束
- [ ] `SECURITY.md`：漏洞报告渠道、已知边界
- [ ] `AGENTS.md`：硬约束与 DoD 与代码一致
- [ ] `CHANGELOG.md`：Added / Changed / Fixed 分节

## 5. 合规与隐私

- [ ] UI 明确写"口令丢失不可恢复"
- [ ] UI 明确写"数据在本机、不上传"
- [ ] 没有任何"数据属于你"的绝对化承诺（未实现前不说）
- [ ] 不收集遥测、不引第三方分析脚本

## 6. 发布动作

- [ ] 打 tag：`git tag -a v0.1.0 -m "v0.1.0"`
- [ ] 推送：`git push origin main --tags`
- [ ] GitHub Release：附 `CHANGELOG` 对应段落 + 截图
- [ ] 上传构建产物（`dist-web` 的 zip）
- [ ] 发布后验证：用无痕窗口打开线上地址，走一遍 QUICKSTART

## 7. 发布后 24 小时

- [ ] 用真实设备装到主屏，确认能离线打开
- [ ] 走一遍"建档案 → 导出 → 清空 → 恢复"
- [ ] 记录第一个真实用户反馈

## 回滚

如果发布后发现阻断性问题：

1. GitHub Release 标记为 pre-release 并写清问题
2. 若已部署静态站，回滚到上一个 `dist-web`
3. 修复后按本清单重发，版本号 +1（不重用）
