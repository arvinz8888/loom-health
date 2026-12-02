import { type Page, expect, test } from "@playwright/test";

const PASSPHRASE = "correct-horse-battery";

/** 走完一次完整建档流程，让当前 context 拥有一个加密档案。 */
async function createProfile(page: Page, name = "王小满") {
  await page.goto("/");
  await page.getByLabel("口令").fill(PASSPHRASE);
  await page.getByLabel("再输一次").fill(PASSPHRASE);
  await page.getByRole("button", { name: "新建档案" }).click();

  await page.getByLabel("名字").fill(name);
  await page.getByLabel("生日").fill("2020-01-15");
  await page.getByRole("button", { name: "生成急救卡" }).click();

  await expect(page.getByTestId("emergency-card")).toBeVisible();
}

test("首次使用：建档案 → 生成急救卡 → 补过敏 → 导出", async ({ page }) => {
  await createProfile(page);

  const card = page.getByTestId("emergency-card");
  await expect(card.getByRole("heading", { name: "王小满" })).toBeVisible();

  // 最关键的安全规则：没有记录时不能显示成"无过敏"
  await expect(card).toContainText("未记录 —— 不代表无过敏");

  // 补一条严重过敏
  await page.getByRole("button", { name: "记录" }).click();
  await page.getByPlaceholder("过敏原，如 青霉素").fill("青霉素");
  await page.getByLabel("严重程度").selectOption("severe");
  await page.getByRole("button", { name: "添加" }).first().click();

  await page.getByRole("button", { name: "急救卡" }).click();
  await expect(card).toContainText("青霉素");
  await expect(card).toContainText("严重");
  await expect(card).not.toContainText("未记录 —— 不代表无过敏");

  // 导出 Markdown
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "导出 Markdown" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^loom-\d{4}-\d{2}-\d{2}\.md$/);
});

test("刷新后数据还在，且必须重新输入口令", async ({ page }) => {
  await createProfile(page);
  await page.getByRole("button", { name: "记录" }).click();
  await page.getByPlaceholder("过敏原，如 青霉素").fill("青霉素");
  await page.getByRole("button", { name: "添加" }).first().click();

  // 列表出现 = 已经落盘（状态只在保存成功后更新），所以此时刷新是安全的
  await expect(page.getByText("青霉素")).toBeVisible();
  await page.reload();

  // 刷新后回到口令门
  await expect(page.getByRole("heading", { name: "Loom" })).toBeVisible();
  await page.getByLabel("口令").fill(PASSPHRASE);
  await page.getByRole("button", { name: "打开" }).click();

  const card = page.getByTestId("emergency-card");
  await expect(card).toContainText("王小满");
  await expect(card).toContainText("青霉素");
});

test("错误口令打不开", async ({ page }) => {
  await createProfile(page);
  await page.reload();

  await page.getByLabel("口令").fill("wrong-passphrase");
  await page.getByRole("button", { name: "打开" }).click();
  await expect(page.getByRole("alert")).toContainText("解密失败");
});

test("加密备份可以恢复被清空的数据", async ({ page }) => {
  await createProfile(page);

  await page.getByRole("button", { name: "记录" }).click();
  await page.getByPlaceholder("过敏原，如 青霉素").fill("青霉素");
  await page.getByRole("button", { name: "添加" }).first().click();
  await expect(page.getByText("青霉素")).toBeVisible();

  // 下载加密备份
  await page.getByRole("button", { name: "更多" }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "下载加密备份" }).click();
  const download = await downloadPromise;
  const backupPath = await download.path();
  expect(backupPath).toBeTruthy();
  expect(download.suggestedFilename()).toMatch(/^loom-backup-\d{4}-\d{2}-\d{2}\.json$/);

  // 清空
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "清空全部数据" }).click();
  await expect(page.getByRole("heading", { name: "Loom" })).toBeVisible();

  // 从备份恢复
  await page.getByRole("button", { name: "从备份恢复" }).click();
  await page.locator('input[type="file"]').setInputFiles(backupPath as string);
  await page.getByLabel("备份口令").fill(PASSPHRASE);
  await page.getByRole("button", { name: "恢复并打开" }).click();

  const card = page.getByTestId("emergency-card");
  await expect(card).toContainText("王小满");
  await expect(card).toContainText("青霉素");
});

test("PWA：manifest 可用，service worker 已注册", async ({ page }) => {
  await page.goto("/");

  expect(await page.getAttribute('link[rel="manifest"]', "href")).toBe("/manifest.webmanifest");

  const response = await page.request.get("/manifest.webmanifest");
  expect(response.ok()).toBeTruthy();
  const manifest = (await response.json()) as { name: string; icons: unknown[] };
  expect(manifest.name).toContain("Loom");
  expect(manifest.icons.length).toBeGreaterThan(0);

  await expect
    .poll(async () =>
      page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length),
    )
    .toBeGreaterThan(0);
});

test("断网后仍能打开（离线外壳）", async ({ page, context }) => {
  await page.goto("/");

  // 等 SW 接管，并刷新一次让首页进入缓存
  await expect
    .poll(async () =>
      page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length),
    )
    .toBeGreaterThan(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Loom" })).toBeVisible();

  await context.setOffline(true);
  await page.reload();

  await expect(page.getByRole("heading", { name: "Loom" })).toBeVisible();
  await expect(page.getByLabel("口令")).toBeVisible();
});
