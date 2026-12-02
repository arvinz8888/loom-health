import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // 只跑本项目源码里的测试。
    // 注意 exclude：工作区里有 _research/（外部仓库克隆，含上万测试文件），
    // 不排除会让 vitest 扫描整个目录并卡死。
    include: ["src/**/*.test.ts"],
    exclude: ["node_modules/**", "_research/**", "dist/**", "coverage/**"],
    environment: "node",
  },
});
