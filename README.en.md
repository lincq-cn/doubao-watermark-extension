# Watermark-Free Media Download - Doubao/Dola

[中文](README.md) | English

A Manifest V3 Chrome extension that extracts **watermark-free images and videos** from [Doubao](https://www.doubao.com) (doubao.com) and [Dola](https://www.dola.com) (dola.com, the international version of Jimeng), and provides a floating panel in the bottom-right corner of the page for previewing, selecting, and batch-downloading media.

The extension works by hooking the page itself (patching `fetch` / `XMLHttpRequest` in the page's MAIN world) to intercept API responses from the target sites. It does not rely on `chrome.debugger`, so there is no persistent "Chrome is being debugged" banner.

## Features

- **Watermark-free extraction**: Parses original image URLs (`image_ori_raw`) and watermark-free video URLs from conversation message APIs, filtering out official thumbnails and watermarked resources.
- **Video URL decryption**: Supports both Doubao's `qAAB` encrypted tokens (AES-CBC) and plain base64, restoring the real video URL automatically.
- **Floating-ball panel**: The panel lives in a Shadow DOM and never pollutes page styles. The ball can be dragged, tucked half off-screen, and its collapsed state is persisted locally.
- **Thumbnail grid and Lightbox preview**: Images and videos are shown in a thumbnail grid; click to view full-size or play directly.
- **Batch download**: Multi-select, select-all, and one-click download of all resources via the browser's native download capability.
- **Multilingual UI**: The panel ships with 20 interface languages and follows the browser language by default; the store listing covers 18 languages.
- **Privacy-friendly**: No account system, no upload of page data or media links. All requests go only to the target sites and their associated API domains.

## Screenshots

| Image extraction                                             | Video extraction                                            | Batch download                                            |
| ------------------------------------------------------------ | ----------------------------------------------------------- | --------------------------------------------------------- |
| ![Image extraction UI](store-assets/screenshot-1-images.png) | ![Video extraction UI](store-assets/screenshot-2-video.png) | ![Batch download UI](store-assets/screenshot-3-batch.png) |

## Installation

### Load from source (development build)

1. Install dependencies and build:

   ```bash
   pnpm install
   pnpm build
   ```

2. Open `chrome://extensions/` and enable "Developer mode" in the top-right corner.
3. Click "Load unpacked" and select the `dist/` directory of this project.

> Requires Chrome 120 or later.

### Usage

1. Open and sign in to `doubao.com` or `dola.com`, then browse images or play videos as usual.
2. A floating ball appears in the bottom-right corner. Click it to open the media panel; recognized images/videos appear in the list in real time.
3. Click a thumbnail to preview it, or click the download button to save a single item. Switch to selection mode to pick multiple items and download them in a batch.
4. Switch the interface language under "Settings" in the panel.

## Development

### Requirements

- Node.js (20+ recommended)
- pnpm

### Commands

| Command                                  | Description                                                                     |
| ---------------------------------------- | ------------------------------------------------------------------------------- |
| `pnpm dev`                               | Build and watch with esbuild; rebuilds `dist/` on source changes                |
| `pnpm build`                             | One-off build into `dist/` (the directory loaded in the browser)                |
| `pnpm check`                             | `format:check` + `lint` + `build`; run before committing                        |
| `pnpm lint` / `pnpm lint:fix`            | ESLint check (warnings fail too) / auto-fix                                     |
| `pnpm format` / `pnpm format:check`      | Prettier format / check                                                         |
| `pnpm icons`                             | Export extension icons from the SVG sources                                     |
| `pnpm icons:store` / `pnpm icons:doubao` | Switch icon variants (store style / Doubao-avatar style)                        |
| `pnpm store-assets`                      | Render multilingual store screenshot assets                                     |
| `pnpm check:store`                       | Validate store listing assets                                                   |
| `pnpm release`                           | Validate assets, rebuild, and package `release/doubao-watermark-v<version>.zip` |

There are no unit tests; verification means `pnpm check` plus loading `dist/` into a browser and testing manually.

### Project structure

```text
src/
  background/service-worker.js   # Download saving + Doubao video URL resolution
  content/
    page-hook.js                 # MAIN-world page hook intercepting API responses
    content-panel.js             # Floating ball / media panel UI
    i18n.js                      # UI strings and language preference
    *-skill-pack-response.json   # Preset mock data for the skill-pack API
public/
  manifest.json                  # Extension manifest
  _locales/                      # Store listing translations (18 languages)
  *.svg / *.png                  # Icon sources and outputs
scripts/
  build.mjs                      # esbuild build / watch
  release.mjs                    # Generate the store upload zip
  generate-icons.mjs             # Icon export
  validate-store.mjs             # Store asset validation
store-assets/                    # Store screenshots, promo tiles, render scripts
docs/                            # Privacy policy, store checklist
dist/                            # Build output (load this in the browser; do not edit)
release/                         # Store release packages
```

## How it works

The extension consists of three entries with separate responsibilities:

1. **Page hook** (`page-hook.js`, MAIN world, `document_start`)
   Patches the page's `fetch` and `XMLHttpRequest` to intercept three APIs:
   - `samantha/skill/pack` (request phase): merges preset mock data over the real response to unlock the `deep_search` / `video_generation` skills, keeping image-generation templates rendering correctly;
   - `alice/slot/action_bar_v3/get_item_conf` (response phase): injects a 15s option into the "duration" choices;
   - `im/chain/single` (response phase): parses conversation messages and extracts original image URLs and watermark-free video URLs.

   Results are handed to the content panel on the same page via `window.postMessage`.

2. **Content panel** (`content-panel.js`, Shadow DOM)
   Renders the floating ball and media panel, receives the media list, and supports preview, selection, and download. Doubao video `fallback_api` values are relayed to the background via `chrome.runtime`.

3. **Background service worker** (`service-worker.js`)
   Listens for download requests and saves files with `chrome.downloads`; proxies cross-origin `fallback_api` requests and decodes the `main_url` token (`qAAB`-prefixed tokens are AES-CBC encrypted, with key/iv derived from `key_seed` via SHA-512).

> Earlier versions used `chrome.debugger` with the CDP `Fetch` domain. Because the debugger permission shows a persistent debugging banner, the extension has switched to the page-hook approach.

## Permissions

| Permission         | Purpose                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `downloads`        | Save user-selected images/videos to local storage                                                                  |
| `storage`          | Store only the panel collapsed state and language preference locally; never uploaded                               |
| `host_permissions` | Identify and resolve media only on `doubao.com`, `dola.com`, and their associated API domain (`*.byteintlapi.com`) |

See the [privacy policy](docs/privacy-policy.md) for full data handling details.

## FAQ

**The panel doesn't appear, or the list is empty?**

- Make sure the current page is `doubao.com` / `dola.com` and the extension is enabled;
- Open an image or play a video first — resources are captured in real time from API responses;
- If the target site moves requests into a Web Worker or another channel after a redesign, the page hook may stop working and needs an update.

**A video stays in "resolving" state?**

Doubao videos require a second background request to `fallback_api` and URL decryption. A slow network or API error can leave it resolving; try again later.

**Downloads fail?**

Downloads use the browser's native capability; check the download folder permissions and disk space. Media URLs can expire, so download soon after they are detected.

**Why not use `chrome.debugger` anymore?**

The debugger permission shows a persistent "Chrome is being debugged" banner and interferes with normal debugging. The page-hook approach is far less intrusive.

## Release

```bash
pnpm release
```

This validates store assets, rebuilds the extension, and generates `release/doubao-watermark-v<version>.zip`, ready to upload to the Chrome Web Store. The build automatically strips content not needed for store submission (`key` / `update_url` in `manifest.json`, `_metadata/`, `.DS_Store`, etc.).

## Disclaimer

This extension is intended for personal study, research, and backing up content you are authorized to access. Please comply with the target sites' terms of service and applicable laws, respect copyright, and do not use downloaded content for commercial purposes or redistribution.
