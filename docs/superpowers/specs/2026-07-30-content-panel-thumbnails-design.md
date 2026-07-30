# 悬浮面板 UI 重构：缩略图网格 + Lightbox 预览

日期：2026-07-30
状态：已确认，实施中

## 目标

「无水印资源」面板从纯文字列表升级为缩略图网格，支持点击查看大图/播放视频、单条下载、批量勾选下载。整体视觉向豆包原站靠拢（浅色、圆角、蓝色主色），不显突兀。

## 范围

仅 [src/content/content-panel.js](../../../src/content/content-panel.js) 单文件重写渲染层；消息契约（`MEDIA_FOUND` / `MEDIA_STATUS` / `DOUBAO_VIDS_FOUND` / `DOWNLOAD_MEDIA` / `BATCH_DOWNLOAD`）、items 数据流、拖拽、收起、赞助入口逻辑全部不变。

构建配套：

- `scripts/build.mjs`：esbuild 增加 `loader: { '.css': 'text' }`，把 basicLightbox 的 CSS 以字符串内联。
- `eslint.config.js`：`src/**/*.js` 的 `sourceType` 改为 `module`（esbuild 打包后仍是 IIFE）。
- 新增依赖 `basiclightbox@5`（~3KB，MIT）。

## 设计

### 1. 资源列表 → 2 列缩略图网格

- 面板宽度保持 320px；列表区 `grid-template-columns: repeat(2, 1fr)`，卡片正方形（`aspect-ratio: 1/1`）。
- 图片卡片：`<img loading="lazy">`，`object-fit: cover`。
- 视频卡片：`<video preload="metadata" muted>` 显示首帧，中央叠加半透明播放角标。
- 类型标签（图片/视频）缩小移至卡片左上角。
- 悬停时右下角浮出下载图标按钮，点击直接下载（不打开预览）。
- 加载失败（`onerror`）显示占位图标 + 「加载失败」。

### 2. Lightbox 预览（basicLightbox）

- 点击卡片（选择模式外）打开全屏遮罩预览；图片 `contain` 居中，视频 `<video controls autoplay>` 播放。
- 内容区顶部右侧放「下载」「✕」按钮；Esc / 点击遮罩关闭（库内置）。
- basicLightbox 遮罩挂载在 `document.body`，其 CSS 以字符串注入 `<style>`，并覆写 `z-index: 2147483647`。
- 不加左右切换（一期从简）。

### 3. 批量模式适配

- 选择模式下卡片右上角显示圆形勾选角标，选中加蓝色描边；此时卡片点击 = 切换勾选，不打开 Lightbox；footer 确认/取消逻辑不变。

### 4. 视觉风格（对齐豆包原站）

- 浅色底 `#fff`、文字 `#1f2329` / `#4e5969`、边框 `#e5e6eb`。
- 主色用豆包系蓝 `#4e6ef2`（原紫色渐变全部替换为纯色蓝）。
- 圆角 10–12px、柔和投影。

## 错误处理

- 缩略图 `onerror` → 卡片显示占位图标。
- Lightbox 内视频加载失败 → 保留下载按钮可用。
- basicLightbox import 失败不存在（构建期打包）。

## 验证

`pnpm check`（format + lint + build）+ Chrome 加载 dist 实测：图片缩略图、视频首帧、Lightbox 看图/播视频、单条/批量下载、拖拽收起不回归。
