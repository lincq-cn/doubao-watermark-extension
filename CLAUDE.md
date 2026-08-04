# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

豆包（doubao.com）/ 即梦海外版 Dola（dola.com）无水印 Chrome 扩展（Manifest V3）。通过 MAIN world 页面 Hook（patch `fetch` / `XMLHttpRequest`）拦截目标站点的接口响应，提取/解密无水印图片与视频地址，在页面右下角注入悬浮面板提供下载。早期版本用 `chrome.debugger` + CDP `Fetch` 域实现，因 debugger 权限会常驻「正在调试此浏览器」提示条，已切换为页面 Hook 方案（2.2.0 起）。

## 常用命令

包管理器为 pnpm（全项目无 lock 冲突，统一用 pnpm）。

```bash
pnpm install        # 安装依赖
pnpm dev            # 构建 + esbuild 监听模式，改源码自动重建 dist/
pnpm build          # 一次性构建到 dist/（浏览器加载此目录）
pnpm release        # 重新构建并打包 release/doubao-watermark-v<version>.zip（Chrome 商店上传包）
pnpm lint           # ESLint（--max-warnings=0，警告也视为失败）
pnpm format         # Prettier 格式化
pnpm check          # format:check + lint + build，提交前必跑
```

调试：Chrome 扩展管理页「加载已解压的扩展程序」指向 `dist/`。无单元测试，验证方式 = `pnpm check` + 手动加载 dist 到浏览器实测。

## 架构

构建链：[scripts/build.mjs](scripts/build.mjs) 用 esbuild 把 `src/` 下三个入口分别打包成 IIFE 输出到 `dist/`，再把 `public/` 静态资源（manifest、图标）复制进 `dist/`，同时从 manifest 中剔除 `key` / `update_url`。`src` 与 `public` 是源码，`dist` 是纯产物，不要直接改 `dist/`。

三个运行入口，职责完全分离：

- **[src/content/page-hook.js](src/content/page-hook.js)** — 核心拦截引擎。以 `world: "MAIN"` + `document_start` 注入页面主世界，patch `window.fetch` 和 `XMLHttpRequest.prototype.open`，拦 3 类接口：
  1. `samantha/skill/pack`（请求阶段）：原生转发真实请求，以真实响应为基底、预置假数据（与 hook 同目录的两个 `*-skill-pack-response.json`，构建期内联）按技能 key 浅覆盖解锁 `deep_search` / `video_generation`，其余技能（如 `image_generation`）原样保留——否则生图入口的模板列表会因缺技能数据不渲染；转发/合并失败时回退纯假数据；
  2. `alice/slot/action_bar_v3/get_item_conf`（响应阶段）：改写响应 JSON，向「时长」选项注入 15s；
  3. `im/chain/single`（响应阶段）：解析会话消息，提取 `image_ori_raw` 图片地址（缩略图取同节点 `image_thumb` / `image_preview_resize` / `image_preview`）；Dola 视频的 base64 `main_url` 就地解码，豆包视频的 `fallback_api` 在跨域 CDN 上（页面里 fetch 会被 CORS 拦），交给 background 二次请求并解码 `main_url` token。

  解析结果通过 `window.postMessage`（`source: 'WM_PAGE_HOOK'`）递给同页的 content-panel。

- **[src/content/content-panel.js](src/content/content-panel.js)** — 注入 doubao/dola 页面的悬浮面板。所有 UI 挂在 Shadow DOM 内（避免页面样式污染），通过 `window` message 事件接收资源列表；豆包视频的 `fallbackApi` 经 `chrome.runtime.sendMessage` 中继给 background 解析；点击下载时发消息回 background。

- **[src/background/service-worker.js](src/background/service-worker.js)** — 只做两件事：监听下载请求用 `chrome.downloads` 落盘；代请求 `fallback_api` 并解码 `main_url` token —— 可能是明文 base64，也可能是 `qAAB` 前缀的 AES-CBC 加密（key/iv 由 `key_seed` + 硬编码 `QAAB_SALT_HEX` 经 SHA-512 派生，见 `decodeQaabToken`）。

### 消息契约（改动两端时必须保持同步）

页面 Hook → 面板走 `window.postMessage`，外层固定 `{ source: 'WM_PAGE_HOOK', payload }`，payload 即下表的 MEDIA_* 消息；面板 → 页面 Hook 走 `{ source: 'WM_PAGE_HOOK_CMD', payload }`；面板 ↔ background 走 `chrome.runtime` 消息。

| 方向                      | type                   | payload                                                                                                     |
| ------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------- |
| page-hook → content-panel | `MEDIA_FOUND`          | `{ sourceKey, items: [{ type: 'image'\|'video', url, thumb? }], fallbackApis: [] }`                         |
| page-hook → content-panel | `MEDIA_STATUS`         | `{ sourceKey, code }`（`code` 为状态码：`empty`），面板按当前语言译成文案                                   |
| content-panel → page-hook | `REPLAY_CHAIN_SINGLE`  | 无，重放最近一次 chain/single 请求（DOM 新增 img/video 或其 src 变化时触发；hook 侧退避重试直到拿到新资源） |
| content → background      | `DOWNLOAD_MEDIA`       | `{ url }`                                                                                                   |
| content → background      | `BATCH_DOWNLOAD`       | `{ urls: [] }`                                                                                              |
| content → background      | `RESOLVE_DOUBAO_VIDEO` | `{ fallbackApi }`，应答 `{ url }`                                                                           |

### 关键注意点

- 响应 JSON 中常嵌套「字符串化的 JSON」（如 `fallback_api` 藏在转义字符串里），解析走 `walkJsonAndStrings` / `decodeJsonEscapedFragment`，不要假设单层结构。
- fetch 改写响应后必须重建 Response 并剔除 `content-encoding` / `content-length` 头（`rebuildTextResponse`）；XHR 改写靠在 `open` 阶段抢注 load 监听 + `Object.defineProperty` 覆盖 `responseText` / `response`，必须比页面自己的 onload 先跑，否则页面读到的是原始响应。
- 页面 Hook 只能看到主世界 `fetch` / `XHR` 发出的请求；若豆包/Dola 把请求挪进 Web Worker 等其他通道，hook 会静默失效，需要换方案。
- `QAAB_SALT_HEX` 是解密豆包视频地址的必要盐值，属于逆向得出的固定常量，不是密钥泄露。

## 代码风格

- ESM（`"type": "module"`），scripts 用 `.mjs`，src 按浏览器 script 语境 lint。
- Prettier：单引号、分号、`trailingComma: "none"`。
- ESLint：`prefer-const` 为 error；未使用参数以 `_` 前缀豁免。
- 导出的公共函数带 JSDoc（`@brief` / `@param` / `@return`）；src 下现有代码采用轻松的中文注释风格，保持一致。
