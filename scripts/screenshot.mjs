/**
 * 生成文档用的产品截图。
 *
 * 用法：
 *   npm run build:web
 *   npx vite preview --port 4173 --strictPort --host 127.0.0.1 &
 *   node scripts/screenshot.mjs
 */
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL ?? "http://127.0.0.1:4173";
const out = process.env.OUT ?? "docs/assets/card.png";

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 430, height: 932 },
  deviceScaleFactor: 2,
});

await page.goto(base);

await page.getByLabel("口令").fill("demo-passphrase");
await page.getByLabel("再输一次").fill("demo-passphrase");
await page.getByRole("button", { name: "新建档案" }).click();

await page.getByLabel("名字").fill("王小满");
await page.getByLabel("生日").fill("2020-01-15");
await page.getByLabel("血型").selectOption("O");
await page.getByRole("button", { name: "生成急救卡" }).click();

await page.getByRole("button", { name: "记录" }).click();
await page.getByPlaceholder("过敏原，如 青霉素").fill("青霉素");
await page.getByLabel("严重程度").selectOption("severe");
await page.getByRole("button", { name: "添加" }).first().click();
await page.getByPlaceholder("如 哮喘").fill("哮喘");
await page.getByRole("button", { name: "添加" }).nth(1).click();
await page.getByPlaceholder("药名").fill("沙丁胺醇吸入剂");
await page.getByPlaceholder("剂量（可空）").fill("0.1mg");
await page.getByRole("button", { name: "添加" }).nth(2).click();
await page.getByPlaceholder("姓名").fill("王女士");
await page.getByPlaceholder("关系（可空）").fill("母亲");
await page.getByPlaceholder("电话").fill("13812345678");
await page.getByRole("button", { name: "添加" }).nth(4).click();

await page.getByRole("button", { name: "急救卡" }).click();
await page.screenshot({ path: out, fullPage: true });

await browser.close();
console.log(`screenshot → ${out}`);
