# 豆包无水印扩展工程版

这个目录已经补成了一个可构建、可格式化、可校验的 Chrome Extension 工程。

## 图片展示

### 功能截图

![图片提取界面](store-assets/screenshot-1-images.png)

![视频提取界面](store-assets/screenshot-2-video.png)

![批量下载界面](store-assets/screenshot-3-batch.png)

### 商店素材

![Chrome 商店大图](store-assets/tile-marquee.png)

![Chrome 商店小图](store-assets/tile-small.png)

## 目录说明

- `src/background/service-worker.js`：后台拦截逻辑源码
- `src/content/content-panel.js`：页面面板逻辑源码
- `public/`：`manifest.json`、图标、静态 JSON 等扩展资源
- `public/icon-source.svg`：图标设计底稿
- `public/icon-doubao-source.svg`：更贴近豆包头像风格的备选底稿
- `dist/`：构建产物目录，浏览器里加载这个目录
- `release/`：商店发布压缩包输出目录
- `scripts/build.mjs`：构建与监听脚本
- `scripts/generate-icons.mjs`：从 SVG 底稿导出扩展图标
- `scripts/release.mjs`：生成 Chrome 商店上传 zip

## 本地使用

```bash
pnpm install
pnpm build
```

构建完成后，在 Chrome 扩展管理页选择“加载已解压的扩展程序”，指向 `dist/`。

## 常用命令

```bash
pnpm dev
pnpm build
pnpm icons
pnpm icons:store
pnpm icons:doubao
pnpm release
pnpm lint
pnpm format
pnpm check
```

## 当前改造范围

1. 补齐了 `pnpm` 工程依赖和脚本命令
2. 增加了 `ESLint`、`Prettier`、`EditorConfig`
3. 把源码和静态资源拆到了 `src/` 与 `public/`
4. 增加 `dist/` 产物目录，方便后续发版和调试

## 发布说明

- `pnpm build`：生成本地调试使用的 `dist/`
- `pnpm release`：重新构建并生成可直接上传到 Chrome Web Store 的 zip

当前构建流程会自动去掉商店上架不需要的内容，比如：

- `manifest.json` 里的 `key`
- `manifest.json` 里的 `update_url`
- `_metadata/`
- `.DS_Store`

## 图标方案

- `pnpm icons:store`：当前默认方案，优先保证 Chrome 商店和工具栏里的小尺寸识别
- `pnpm icons:doubao`：更贴近豆包头像风格的方案
