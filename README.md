# 图片视频无水印下载 - 豆包/Dola

中文 | [English](README.en.md)

一个基于 Manifest V3 的 Chrome 扩展，用于在 [豆包](https://www.doubao.com)（doubao.com）与即梦海外版 [Dola](https://www.dola.com)（dola.com）页面中提取**无水印图片与视频**，并在页面右下角提供悬浮面板，支持预览、单选与批量下载。

扩展通过页面 Hook（在页面主世界 patch `fetch` / `XMLHttpRequest`）拦截目标站点的接口响应，不依赖 `chrome.debugger`，不会出现「正在调试此浏览器」提示条。

## 功能特性

- **无水印提取**：从会话消息接口中解析原图地址（`image_ori_raw`）与无水印视频地址，自动过滤官方缩略图与带水印资源。
- **视频地址解密**：支持豆包视频的 `qAAB` 加密 token（AES-CBC）与明文 base64 两种形式，自动还原真实视频地址。
- **悬浮球面板**：面板挂在 Shadow DOM 中，不污染页面样式；悬浮球可拖动、可半隐藏收纳，折叠状态本地持久化。
- **缩略图网格与 Lightbox 预览**：图片、视频以缩略图网格展示，点击可大图预览或直接播放。
- **批量下载**：支持多选、全选、一键下载全部资源，由浏览器原生下载能力落盘。
- **多语言界面**：面板内置 20 种界面语言，默认跟随浏览器语言，也可手动固定；商店描述覆盖 18 种语言。
- **隐私友好**：不创建账号、不上传任何页面数据或媒体链接，所有请求仅发往目标站点及其关联接口域名。

## 功能截图

| 图片提取                                              | 视频提取                                             | 批量下载                                             |
| ----------------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------------- |
| ![图片提取界面](store-assets/screenshot-1-images.png) | ![视频提取界面](store-assets/screenshot-2-video.png) | ![批量下载界面](store-assets/screenshot-3-batch.png) |

## 安装使用

### 从源码加载（开发版）

1. 安装依赖并构建：

   ```bash
   pnpm install
   pnpm build
   ```

2. 打开 Chrome 扩展管理页 `chrome://extensions/`，开启右上角「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择项目下的 `dist/` 目录。

> 需要 Chrome 120 及以上版本。

### 使用步骤

1. 打开并登录 `doubao.com` 或 `dola.com`，正常浏览图片或播放视频。
2. 页面右下角会出现悬浮球，点击展开媒体面板；已识别到的图片/视频会实时出现在列表中。
3. 点击缩略图可预览，点击下载按钮可保存单个资源；进入选择模式后可多选并批量下载。
4. 面板「设置」中可切换界面语言。

## 开发

### 环境要求

- Node.js（建议 20+）
- pnpm

### 常用命令

| 命令                                     | 说明                                                               |
| ---------------------------------------- | ------------------------------------------------------------------ |
| `pnpm dev`                               | 构建并进入 esbuild 监听模式，改源码自动重建 `dist/`                |
| `pnpm build`                             | 一次性构建到 `dist/`，浏览器加载此目录                             |
| `pnpm check`                             | `format:check` + `lint` + `build`，提交前必跑                      |
| `pnpm lint` / `pnpm lint:fix`            | ESLint 检查（警告也视为失败）/ 自动修复                            |
| `pnpm format` / `pnpm format:check`      | Prettier 格式化 / 检查                                             |
| `pnpm icons`                             | 从 SVG 底稿导出扩展图标                                            |
| `pnpm icons:store` / `pnpm icons:doubao` | 切换图标方案（商店版 / 豆包头像风格）                              |
| `pnpm store-assets`                      | 渲染多语言商店截图素材                                             |
| `pnpm check:store`                       | 校验商店上架素材完整性                                             |
| `pnpm release`                           | 校验素材、重新构建并打包 `release/doubao-watermark-v<version>.zip` |

项目无单元测试，验证方式为 `pnpm check` + 将 `dist/` 加载到浏览器实测。

### 项目结构

```text
src/
  background/service-worker.js   # 下载落盘 + 豆包视频地址解析
  content/
    page-hook.js                 # MAIN world 页面 Hook，拦截接口响应
    content-panel.js             # 悬浮球 / 媒体面板 UI
    i18n.js                      # 多语言文案与语言偏好
    *-skill-pack-response.json   # 技能包接口预置假数据
public/
  manifest.json                  # 扩展清单
  _locales/                      # 商店信息多语言文案（18 种）
  *.svg / *.png                  # 图标底稿与产物
scripts/
  build.mjs                      # esbuild 构建 / 监听
  release.mjs                    # 生成商店上传 zip
  generate-icons.mjs             # 图标导出
  validate-store.mjs             # 商店素材校验
store-assets/                    # 商店截图、宣传图与渲染脚本
docs/                            # 隐私政策、上架检查清单
dist/                            # 构建产物（浏览器加载此目录，勿直接修改）
release/                         # 商店发布包输出
```

## 工作原理

扩展由三个职责分离的入口组成：

1. **页面 Hook**（`page-hook.js`，MAIN world，`document_start`）
   patch 页面的 `fetch` 与 `XMLHttpRequest`，拦截三类接口：
   - `samantha/skill/pack`（请求阶段）：以真实响应为基底合并预置假数据，解锁 `deep_search` / `video_generation` 技能，保证生图模板正常渲染；
   - `alice/slot/action_bar_v3/get_item_conf`（响应阶段）：向「时长」选项注入 15s；
   - `im/chain/single`（响应阶段）：解析会话消息，提取原图地址与无水印视频地址。

   解析结果通过 `window.postMessage` 递给同页的内容面板。

2. **内容面板**（`content-panel.js`，Shadow DOM）
   渲染悬浮球与媒体面板，接收资源列表并支持预览、选择、下载；豆包视频的 `fallback_api` 经 `chrome.runtime` 中继给后台解析。

3. **后台 Service Worker**（`service-worker.js`）
   监听下载请求，调用 `chrome.downloads` 落盘；代请求跨域 `fallback_api` 并解码 `main_url` token（`qAAB` 前缀为 AES-CBC 加密，key/iv 由 `key_seed` 经 SHA-512 派生）。

> 早期版本使用 `chrome.debugger` + CDP `Fetch` 域实现，因 debugger 权限会常驻调试提示条，现已切换为页面 Hook 方案。

## 权限说明

| 权限               | 用途                                                                                      |
| ------------------ | ----------------------------------------------------------------------------------------- |
| `downloads`        | 将用户选择的图片/视频保存到本地                                                           |
| `storage`          | 仅在本机保存面板折叠状态与语言偏好，不上传                                                |
| `host_permissions` | 仅在 `doubao.com`、`dola.com` 及其关联接口域名（`*.byteintlapi.com`）内识别与解析媒体资源 |

完整数据处理说明见 [隐私政策](docs/privacy-policy.md)。

## 常见问题

**面板没有出现或列表为空？**

- 确认当前页面是 `doubao.com` / `dola.com`，且扩展已启用；
- 先在页面中打开图片或播放视频，资源是随接口响应实时捕获的；
- 若目标站点改版把请求移入 Web Worker 等其他通道，页面 Hook 可能失效，需要更新适配。

**视频一直显示解析中？**

豆包视频需要后台二次请求 `fallback_api` 并解密地址，网络较慢或接口异常时会停留在解析状态，可稍后重试。

**下载失败怎么办？**

下载由浏览器原生能力完成，请检查下载目录权限与磁盘空间；资源链接有时效性，建议识别后尽快下载。

**为什么不再使用 `chrome.debugger`？**

debugger 权限会常驻「正在调试此浏览器」提示条并影响正常调试，页面 Hook 方案对用户干扰更小。

## 发布

```bash
pnpm release
```

该命令会先校验商店素材，再重新构建并生成 `release/doubao-watermark-v<version>.zip`，可直接上传 Chrome Web Store。构建过程会自动剔除商店上架不需要的内容（`manifest.json` 中的 `key` / `update_url`、`_metadata/`、`.DS_Store` 等）。

## 免责声明

本扩展仅供个人学习、研究与备份已获得授权的内容使用。请遵守目标站点的服务条款与相关法律法规，尊重内容版权，勿将下载内容用于商业用途或二次传播。
