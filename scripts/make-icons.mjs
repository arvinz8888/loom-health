/**
 * 生成 PWA 图标（192 / 512）。
 * 用 Playwright 渲染再截图，避免引入图像处理依赖。
 */
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const sizes = [192, 512];

await mkdir("public/icons", { recursive: true });

const browser = await chromium.launch();

for (const size of sizes) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  const fontSize = Math.round(size * 0.5);
  await page.setContent(`
    <html>
      <body style="margin:0">
        <div style="
          width:${size}px;height:${size}px;
          background:linear-gradient(160deg,#0f6b52,#0a4d3b);
          display:flex;align-items:center;justify-content:center;
          font-family:-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif;
          color:#fff;font-size:${fontSize}px;font-weight:700;letter-spacing:-0.04em;
        ">L</div>
      </body>
    </html>
  `);
  await page.screenshot({ path: `public/icons/icon-${size}.png` });
  await page.close();
}

await browser.close();
console.log(`icons → public/icons (${sizes.join(", ")})`);
