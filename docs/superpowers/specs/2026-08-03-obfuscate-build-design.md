# 构建产物混淆（全保守档）设计

日期：2026-08-03

## 背景与目标

当前构建产物为可读源码，`pnpm build` / `pnpm release` 输出的三个脚本几乎不设防，反编译成本极低。目标是在不影响扩展功能与注入性能的前提下，对构建产物做混淆，降低反编译难度。

约束：

- `page-hook.js` 以 `world: MAIN` + `document_start` 注入，patch `fetch`/XHR 需抢在页面脚本前执行并解析流式 JSON，混淆不能显著拖慢注入或增加误判风险。
- 不能破坏跨文件消息契约（`WM_PAGE_HOOK` / `MEDIA_FOUND` 等字面量）、`chrome.*` API 调用与 `downloads` 权限用法。
- `pnpm dev`（watch）要保持可读，便于调试看堆栈。

范围：仅改动构建链，不改任何 src 运行时代码。

## 决策

### 工具与时机

- 新增 devDependency `javascript-obfuscator`（标准混淆库，`target: 'browser'`）。
- 混淆仅在 `runBuild()`（即 `pnpm build` 与 `pnpm release` 内的 `node scripts/build.mjs`）尾部执行；`runWatchMode()`（`pnpm dev`）不混淆。
- esbuild 构建配置在 build 模式下开启 `minify: true`（先快速压缩，缩小输入体积，混淆器产物更紧凑）；watch 模式保持不压缩。通过 `createBuildOptions(entryConfig, { minify })` 传参与区分。

### 统一全保守配置

三个入口 `service-worker.js` / `content-panel.js` / `page-hook.js` 使用同一保守档，不区分强度。核心保留 esbuild `minify` 的压缩与 `identifierNamesGenerator` 的标识符替换，其余强语义开关全部关闭：

```js
const CONSERVATIVE = {
  compact: true,
  controlFlowFlattening: false,
  deadCodeInjection: false,
  identifierNamesGenerator: 'hexadecimal',
  numbersToExpressions: false,
  renameGlobals: false,
  renameProperties: false,
  selfDefending: false,
  debugProtection: false,
  disableConsoleOutput: false,
  simplify: true,
  splitStrings: false,
  stringArray: true,
  stringArrayEncoding: ['base64'],
  stringArrayThreshold: 0.75,
  stringArrayRotate: true,
  stringArrayShuffle: true,
  target: 'browser',
  unicodeEscapeSequence: false
};
```

保留项作用：

- `stringArray` + `stringArrayEncoding: ['base64']`：字符串字面量抽入数组并 base64，突破主逻辑阅读。
- `identifierNamesGenerator: 'hexadecimal'`：变量/函数标识符替换为十六进制短名。
- `renameProperties` 关闭：避免改写对象属性名，防止破坏 `chrome.*`、消息类型、`window.postMessage` payload 字段。

关闭项作用（防反调试/美化逻辑，扩展场景易误触发）：

- `selfDefending`：美化/`eval` 触发会抛异常甚至卡死，关闭。
- `debugProtection`：防 DevTools，可能干扰控制台调试，关闭。
- `disableConsoleOutput`：关闭（保留 console）。
- `controlFlowFlattening` / `deadCodeInjection`：控制流平坦化与死代码注入拖慢注入、膨胀产物，关闭。

### 产物形态

- 不改变输出文件路径与文件名，manifest 引用不变。
- 混淆只改写字面量值与标识符，不触碰跨文件消息契约的字面量内容（字符串数组编码后解码仍是原值）。
- 混淆时按浏览器脚本语境处理，不使用 Node 特有补偿选项。

## 架构

- 新增 `scripts/obfuscate.mjs`：
  - 导出 `obfuscateDist(outFiles)`：接收三个产物 outFile 绝对路径，读取源文本，用统一保守配置经 `javascript-obfuscator.obfuscate` 处理后写回；`Promise.all` 并行。
  - `scripts/build.mjs` 导出 `ENTRY_FILES` 与 `DIST_DIR` 常量，`obfuscateDist` 由 `runBuild()` 传入 `ENTRY_FILES.map((e) => e.outFile)`。
- `scripts/build.mjs` 调整：
  - `runBuild()`：`build(...)` 并行打包（`minify: true`）→ `copyPublicAssets()` → `obfuscateDist(...)`。
  - `runWatchMode()`：保持现状，不混淆不压缩。
  - 提取 `isRelease` 判断（build 模式即 `!args.includes('--watch')`），据此切换是否开启 `minify`。

## 验证

- `pnpm check`（format:check + lint + build）通过；build 阶段产物混淆后明显变大（约为压缩前字节数的数倍）且不可直接阅读。
- 字符串文案、console、跨文件消息字面量仍能在产物中检索到（值不变）。
- 浏览器实测（用户执行）：加载 `dist/` 下载图片/视频、豆包视频 fallback 解码、面板交互三条路径正常。

## 非目标（YAGNI）

- 不做双档混淆（全量 vs 保守），统一保守档。
- 不加密产物（Chrome 扩展最终要明文执行，加密无意义）。
- 不改运行时源码以适配混淆。
