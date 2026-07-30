# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

豆包（doubao.com）/ 即梦海外版 Dola（dola.com）无水印 Chrome 扩展（Manifest V3）。通过 `chrome.debugger` + CDP `Fetch` 域拦截目标站点的接口响应，提取/解密无水印图片与视频地址，在页面右下角注入悬浮面板提供下载。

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

构建链：[scripts/build.mjs](scripts/build.mjs) 用 esbuild 把 `src/` 下两个入口分别打包成 IIFE 输出到 `dist/`，再把 `public/` 静态资源（manifest、图标、两个伪造响应 JSON）复制进 `dist/`，同时从 manifest 中剔除 `key` / `update_url`。`src` 与 `public` 是源码，`dist` 是纯产物，不要直接改 `dist/`。

两个运行入口，职责完全分离：

- **[src/background/service-worker.js](src/background/service-worker.js)** — 核心拦截引擎。对 doubao/dola 标签页附加 `chrome.debugger`，用 `Fetch.enable` 挂 5 个 URL 拦截点：
  1. `samantha/skill/pack`（请求阶段）：直接用 `public/` 下预置 JSON 响应替包，解锁技能入口；
  2. `alice/slot/action_bar_v3/get_item_conf`（响应阶段）：改写响应 JSON，向「时长」选项注入 15s；
  3. `im/chain/single`（响应阶段）：解析会话消息，提取 `image_ori_raw` 图片地址；视频地址需二次请求 `fallback_api` 并解码 `main_url` token —— 可能是明文 base64，也可能是 `qAAB` 前缀的 AES-CBC 加密（key/iv 由 `key_seed` + 硬编码 `QAAB_SALT_HEX` 经 SHA-512 派生，见 `decodeQaabToken`）。

  解析结果通过 `chrome.tabs.sendMessage` 推给 content script；同时监听 content script 的下载请求，用 `chrome.downloads` 落盘。

- **[src/content/content-panel.js](src/content/content-panel.js)** — 注入 doubao/dola 页面的悬浮面板。所有 UI 挂在 Shadow DOM 内（避免页面样式污染），通过 `chrome.runtime.onMessage` 接收资源列表，点击下载时发消息回 background。

### 消息契约（改动两端时必须保持同步）

| 方向                 | type             | payload                                                   |
| -------------------- | ---------------- | --------------------------------------------------------- |
| content → background | `DOWNLOAD_MEDIA` | `{ url }`                                                 |
| content → background | `BATCH_DOWNLOAD` | `{ urls: [] }`                                            |
| background → content | `MEDIA_FOUND`    | `{ sourceKey, items: [{ type: 'image'\|'video', url }] }` |
| background → content | `MEDIA_STATUS`   | `{ sourceKey, text }`                                     |

### 关键注意点

- 响应 JSON 中常嵌套「字符串化的 JSON」（如 `fallback_api` 藏在转义字符串里），解析走 `walkJsonAndStrings` / `decodeJsonEscapedFragment`，不要假设单层结构。
- 改写响应后必须重建 `content-length` / `content-type` 头并剔除 `content-encoding`（`responseHeadersForTextBody`），否则页面解析会炸。
- `QAAB_SALT_HEX` 是解密豆包视频地址的必要盐值，属于逆向得出的固定常量，不是密钥泄露。

## 代码风格

- ESM（`"type": "module"`），scripts 用 `.mjs`，src 按浏览器 script 语境 lint。
- Prettier：单引号、分号、`trailingComma: "none"`。
- ESLint：`prefer-const` 为 error；未使用参数以 `_` 前缀豁免。
- 导出的公共函数带 JSDoc（`@brief` / `@param` / `@return`）；src 下现有代码采用轻松的中文注释风格，保持一致。
