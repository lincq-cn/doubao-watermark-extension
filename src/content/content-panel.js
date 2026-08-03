// 🌸 图片视频无水印下载 - 面板 UI
// 缩略图网格 + Lightbox 预览，把干干净净的图片视频还给用户~
// made with 💜 by hope0719
import * as basicLightbox from 'basiclightbox';
import basicLightboxCss from 'basiclightbox/dist/basicLightbox.min.css';
import {
  initI18n,
  t,
  setLang,
  getLangPref,
  onLanguageChange,
  isRtl,
  LANGUAGES
} from './i18n.js';

(async function () {
  const PANEL_ID = 'watermark-free-media-panel';
  const items = new Map();

  if (document.getElementById(PANEL_ID)) {
    return;
  }

  // 先确定语言再渲染 UI，避免启动时先显示默认语言再闪切成用户语言
  await initI18n();

  /* ── 悬浮球常量 + 站点级状态存储 ── */
  const BALL_SIZE = 48; // 球直径
  const BALL_STRIP = 7; // 半隐藏时露出的边宽
  const BALL_MARGIN = 16; // 完全滑出时距屏幕边缘的间距
  // 状态按站点分开记忆：doubao.com / dola.com 各自记住折叠/展开，位置不持久化
  const SITE_KEY = location.hostname
    .split('.')
    .slice(-2)
    .join('.')
    .toLowerCase();
  const STATE_KEY = `wm_panel_state_${SITE_KEY}`;

  // 面板/球各自记住自己的位置：ballEdge+ballPos 是球贴边位置，panelX/Y 是展开面板位置
  const state = {
    collapsed: false,
    ballEdge: isRtl() ? 'left' : 'right',
    ballPos: 0.72, // 球在贴边上的位置（0..1 归一化）
    panelX: null,
    panelY: null
  };
  let dragMode = 'none'; // none | panel | ball
  let dragMoved = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let hostStartX = 0;
  let hostStartY = 0;
  let ballHover = false;
  let saveTimer = 0;
  let stateDirty = false;
  try {
    const data = await chrome.storage.local.get(STATE_KEY);
    const saved = data[STATE_KEY] || {};
    state.collapsed = !!saved.collapsed;
    // 悬浮球只支持左右贴边
    if (saved.ballEdge === 'left' || saved.ballEdge === 'right') {
      state.ballEdge = saved.ballEdge;
    }
    if (typeof saved.ballPos === 'number') state.ballPos = saved.ballPos;
    if (typeof saved.panelX === 'number' && typeof saved.panelY === 'number') {
      state.panelX = saved.panelX;
      state.panelY = saved.panelY;
    }
  } catch {
    // 读取失败就用默认状态
  }

  const host = document.createElement('div');
  host.id = PANEL_ID;
  document.documentElement.appendChild(host);

  /* ── Startup toast ── 跟用户打个招呼~ */
  const toastHost = document.createElement('div');
  toastHost.style.cssText =
    'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;pointer-events:none;';
  document.documentElement.appendChild(toastHost);
  const toastShadow = toastHost.attachShadow({ mode: 'open' });
  toastShadow.innerHTML = `
    <style>
      .toast {
        padding: 12px 28px;
        border-radius: 12px;
        background: rgba(0, 0, 0, 0.55);
        backdrop-filter: blur(8px);
        color: #fff;
        font-size: 14px;
        font-weight: 500;
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
        letter-spacing: 0.5px;
        opacity: 1;
        transition: opacity 0.5s ease;
      }
      .toast.fade-out {
        opacity: 0;
      }
    </style>
    <div class="toast">${t('toastStarted')}</div>
  `;
  setTimeout(() => {
    toastShadow.querySelector('.toast').classList.add('fade-out');
    setTimeout(() => toastHost.remove(), 500);
  }, 2000);

  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = `
    <style>
      :host {
        all: initial;
        position: fixed;
        z-index: 2147483647;
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
        transition: left 0.25s ease, top 0.25s ease;
      }

      :host(.no-transition) {
        transition: none;
      }

      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }

      .panel {
        width: 336px;
        display: flex;
        flex-direction: column;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 6px 24px rgba(31, 35, 41, 0.1), 0 2px 8px rgba(31, 35, 41, 0.06);
        border: 1px solid #e5e6eb;
        background: #ffffff;
        animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }

      @keyframes slideUp {
        from {
          opacity: 0;
          transform: translateY(16px) scale(0.96);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      /* ── Header ── */
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
        background: #ffffff;
        border-bottom: 1px solid #f0f0f0;
        color: #1f2329;
        cursor: grab;
        user-select: none;
      }

      .header.dragging {
        cursor: grabbing;
      }

      .header-main {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
        flex: 1;
      }

      .title-group {
        display: flex;
        min-width: 0;
      }

      .logo {
        width: 22px;
        height: 22px;
        border-radius: 6px;
        display: block;
      }

      .title {
        font-size: 14px;
        font-weight: 600;
        line-height: 1.2;
        letter-spacing: 0.2px;
        color: #1f2329;
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .header-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }

      .count-badge {
        height: 26px;
        padding: 0 6px 0 10px;
        border-radius: 999px;
        background: #f8faff;
        border: 1px solid #dbe4ff;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85);
        display: inline-flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
        white-space: nowrap;
      }

      .count-badge-label {
        font-size: 11px;
        line-height: 1;
        color: #5b6b8c;
      }

      .count-badge-value {
        min-width: 18px;
        height: 18px;
        padding: 0 6px;
        border-radius: 999px;
        background: #4e6ef2;
        font-size: 12px;
        font-weight: 600;
        line-height: 18px;
        color: #ffffff;
        text-align: center;
      }

      /* ── List ── */
      .list {
        min-height: 72px;
        max-height: 320px;
        overflow-y: auto;
        padding: 10px;
        scrollbar-width: thin;
        scrollbar-color: rgba(78, 110, 242, 0.25) transparent;
      }

      .list.has-items {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
      }

      .list::-webkit-scrollbar {
        width: 4px;
      }

      .list::-webkit-scrollbar-thumb {
        background: rgba(78, 110, 242, 0.25);
        border-radius: 4px;
      }

      .empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 24px 16px;
        color: #94a3b8;
        font-size: 13px;
        text-align: center;
      }

      .empty-icon {
        width: 40px;
        height: 40px;
        border-radius: 12px;
        background: #f2f3f5;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
      }

      /* ── Card ── */
      .card {
        position: relative;
        aspect-ratio: 1 / 1;
        border-radius: 10px;
        overflow: hidden;
        background: #f2f3f5;
        border: 1px solid #e5e6eb;
        cursor: pointer;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }

      .card:hover {
        border-color: #c9d4f6;
        box-shadow: 0 2px 10px rgba(78, 110, 242, 0.16);
      }

      .card-media {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        pointer-events: none;
      }

      .card-tag {
        position: absolute;
        top: 6px;
        left: 6px;
        padding: 1px 7px;
        border-radius: 6px;
        background: rgba(0, 0, 0, 0.45);
        backdrop-filter: blur(4px);
        color: #fff;
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 0.5px;
        pointer-events: none;
      }

      .card-play {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
      }

      .card-play::before {
        content: "▶";
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.45);
        backdrop-filter: blur(4px);
        color: #fff;
        font-size: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding-left: 2px;
      }

      .card-download {
        position: absolute;
        right: 6px;
        bottom: 6px;
        width: 26px;
        height: 26px;
        border: none;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.92);
        color: #4e6ef2;
        font-size: 13px;
        cursor: pointer;
        opacity: 0;
        transition: opacity 0.15s ease, transform 0.15s ease;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
      }

      .card:hover .card-download {
        opacity: 1;
      }

      .card-download:hover {
        transform: translateY(-1px);
      }

      .selecting .card-download {
        display: none;
      }

      .card-check {
        display: none;
        position: absolute;
        top: 6px;
        right: 6px;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.9);
        background: rgba(0, 0, 0, 0.25);
      }

      .selecting .card-check {
        display: block;
      }

      .card-check.checked {
        background: #4e6ef2;
        border-color: #4e6ef2;
      }

      .card-check.checked::after {
        content: "";
        position: absolute;
        left: 5px;
        top: 2px;
        width: 4px;
        height: 8px;
        border: solid #fff;
        border-width: 0 2px 2px 0;
        transform: rotate(45deg);
      }

      .selecting .card.selected {
        border-color: #4e6ef2;
        box-shadow: 0 0 0 1px #4e6ef2;
      }

      .card-fallback {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        color: #86909c;
        font-size: 11px;
        background: #f2f3f5;
        pointer-events: none;
      }

      .card-fallback-icon {
        font-size: 20px;
      }

      /* ── Footer ── */
      .footer {
        padding: 10px;
        border-top: 1px solid #f0f0f0;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .batch-bar {
        display: none;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }

      .selecting .batch-bar {
        display: flex;
      }

      .batch-info {
        font-size: 12px;
        color: #4e5969;
        flex-shrink: 0;
        white-space: nowrap;
      }

      .batch-actions {
        display: flex;
        gap: 6px;
      }

      .btn-confirm {
        height: 30px;
        padding: 0 14px;
        border: none;
        border-radius: 8px;
        background: #4e6ef2;
        color: #fff;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.15s ease;
        white-space: nowrap;
      }

      .btn-confirm:hover {
        background: #3f5de0;
      }

      .btn-cancel {
        height: 30px;
        padding: 0 12px;
        border: 1px solid #e5e6eb;
        border-radius: 8px;
        background: #fff;
        color: #4e5969;
        font-size: 12px;
        cursor: pointer;
        transition: all 0.15s ease;
        white-space: nowrap;
      }

      .btn-cancel:hover {
        background: #f7f8fa;
        border-color: #c9cdd4;
      }

      .action-row {
        display: flex;
        gap: 8px;
      }

      .selecting .action-row {
        display: none;
      }

      .btn-icon {
        width: 14px;
        height: 14px;
        flex-shrink: 0;
      }

      .btn-batch {
        flex: 1 1 0%;
        min-width: 0;
        height: 34px;
        border: none;
        border-radius: 8px;
        background: #4e6ef2;
        color: #fff;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.15s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
      }

      .btn-batch:hover {
        background: #3f5de0;
      }

      .btn-batch:disabled {
        background: #c9d4f6;
        cursor: not-allowed;
      }

      .btn-select-mode {
        flex: 1 1 0%;
        min-width: 0;
        height: 34px;
        border: 1px solid #4e6ef2;
        border-radius: 8px;
        background: #fff;
        color: #4e6ef2;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
      }

      .btn-select-mode:hover {
        background: #eef3ff;
      }

      .btn-select-mode:disabled {
        border-color: #e5e6eb;
        color: #c9cdd4;
        cursor: not-allowed;
        background: #fff;
      }

      /* 底部主按钮：图标固定不缩，文字过长时单行省略，避免挤压图标/按钮变形 */
      .btn-batch > span,
      .btn-select-mode > span {
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .btn-select-all {
        height: 30px;
        padding: 0 12px;
        border: 1px solid #e5e6eb;
        border-radius: 8px;
        background: #fff;
        color: #4e5969;
        font-size: 12px;
        cursor: pointer;
        transition: all 0.15s ease;
        white-space: nowrap;
      }

      .btn-select-all:hover {
        background: #f7f8fa;
        border-color: #c9cdd4;
      }

      /* ── Collapse toggle ── */
      .collapse-btn {
        width: 22px;
        height: 22px;
        border: none;
        border-radius: 6px;
        background: #f2f3f5;
        color: #86909c;
        font-size: 13px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.15s;
        flex-shrink: 0;
      }

      .collapse-btn:hover {
        background: #e5e6eb;
        color: #4e5969;
      }

      .panel.hidden {
        display: none;
      }

      /* ── Floating ball ── 折叠后的半隐藏悬浮球：悬停滑出、点击展开、拖拽贴边 */
      .ball {
        display: flex;
        position: relative;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: #ffffff;
        border: 1px solid #e5e6eb;
        box-shadow: 0 6px 20px rgba(31, 35, 41, 0.18), 0 2px 8px rgba(31, 35, 41, 0.08);
        align-items: center;
        justify-content: center;
        cursor: grab;
        user-select: none;
        animation: ballPop 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }

      .ball.hidden {
        display: none;
      }

      .ball:hover {
        border-color: #c9d4f6;
      }

      .ball-icon {
        width: 26px;
        height: 26px;
        border-radius: 7px;
        pointer-events: none;
      }

      .ball-badge {
        position: absolute;
        top: -2px;
        right: -2px;
        min-width: 18px;
        height: 18px;
        padding: 0 4px;
        border-radius: 999px;
        background: #f53f3f;
        border: 2px solid #ffffff;
        color: #fff;
        font-size: 10px;
        font-weight: 600;
        line-height: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
      }

      .ball-badge.hidden {
        display: none;
      }

      @keyframes ballPop {
        from {
          opacity: 0;
          transform: scale(0.4);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }

      /* ── Settings ── */
      .settings-btn {
        width: 22px;
        height: 22px;
        border: none;
        border-radius: 6px;
        background: #f2f3f5;
        color: #86909c;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.15s, transform 0.2s;
        flex-shrink: 0;
        padding: 0;
      }

      .settings-btn:hover {
        background: #e5e6eb;
        color: #4e5969;
      }

      .settings-btn.active {
        background: #eef3ff;
        color: #4e6ef2;
      }

      .settings-btn .gear-icon {
        width: 14px;
        height: 14px;
      }

      .settings-popup {
        position: absolute;
        right: 14px;
        width: 252px;
        border-radius: 12px;
        border: 1px solid #e5e6eb;
        background: #ffffff;
        box-shadow: 0 8px 28px rgba(31, 35, 41, 0.16), 0 2px 8px rgba(31, 35, 41, 0.06);
        overflow: hidden;
        z-index: 20;
        display: none;
        animation: settingsIn 0.18s cubic-bezier(0.16, 1, 0.3, 1);
      }

      .settings-popup.open {
        display: block;
      }

      @keyframes settingsIn {
        from {
          opacity: 0;
          transform: translateY(-6px) scale(0.98);
        }
        to {
          opacity: 1;
          transform: none;
        }
      }

      .settings-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 14px;
        border-bottom: 1px solid #f0f0f0;
      }

      .settings-title {
        font-size: 13px;
        font-weight: 600;
        color: #1f2329;
      }

      .settings-close {
        width: 20px;
        height: 20px;
        border: none;
        border-radius: 6px;
        background: transparent;
        color: #86909c;
        font-size: 12px;
        line-height: 1;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.15s, color 0.15s;
      }

      .settings-close:hover {
        background: #f2f3f5;
        color: #4e5969;
      }

      .settings-label {
        padding: 10px 14px 6px;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.4px;
        color: #86909c;
      }

      .settings-list {
        max-height: 280px;
        overflow-y: auto;
        padding: 4px 6px 10px;
        scrollbar-width: thin;
        scrollbar-color: rgba(78, 110, 242, 0.25) transparent;
      }

      .lang-option {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        width: 100%;
        padding: 7px 10px;
        border: none;
        border-radius: 8px;
        background: transparent;
        color: #1f2329;
        font-size: 13px;
        text-align: start;
        cursor: pointer;
        transition: background 0.15s;
      }

      .lang-option:hover {
        background: #f2f3f5;
      }

      .lang-option.selected {
        background: #eef3ff;
        color: #3f5de0;
        font-weight: 600;
      }

      .lang-names {
        display: flex;
        flex-direction: column;
        gap: 1px;
        min-width: 0;
      }

      .lang-native {
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .lang-hint {
        font-size: 11px;
        font-weight: 400;
        color: #86909c;
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .lang-option.selected .lang-hint {
        color: #7c96f5;
      }

      .lang-check {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: #4e6ef2;
        color: #ffffff;
        font-size: 10px;
        display: none;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .lang-option.selected .lang-check {
        display: flex;
      }
    </style>

    <section class="panel" aria-label="无水印资源面板">
      <div class="header">
        <div class="header-main">
          <img class="logo" alt="" />
          <div class="title-group">
            <span class="title" data-i18n="panelTitle">无水印素材</span>
          </div>
        </div>
        <div class="header-actions">
          <div class="count-badge">
            <span class="count-badge-label" data-i18n="countLabel">素材数</span>
            <span class="count-badge-value">0</span>
          </div>
          <button class="settings-btn" type="button" title="设置" data-i18n-title="settingsOpen" aria-haspopup="dialog" aria-expanded="false">
            <svg class="gear-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          </button>
          <button class="collapse-btn" title="收起面板" data-i18n-title="collapseTitle">✕</button>
        </div>
      </div>

      <div class="list">
        <div class="empty">
          <div class="empty-icon">📡</div>
          <span></span>
        </div>
      </div>

      <div class="footer">
        <div class="batch-bar">
          <span class="batch-info"></span>
          <div class="batch-actions">
            <button class="btn-select-all" data-i18n="selectAll">全选</button>
            <button class="btn-cancel" data-i18n="cancel">取消</button>
            <button class="btn-confirm" data-i18n="confirm">下载</button>
          </div>
        </div>
        <div class="action-row">
          <button class="btn-batch" disabled>
            <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span data-i18n="downloadAll">全部下载</span>
          </button>
          <button class="btn-select-mode" disabled>
            <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            <span data-i18n="selectMode">勾选下载</span>
          </button>
        </div>
      </div>
    </section>

    <div class="ball" role="button" tabindex="0" data-i18n-title="collapseTitle" aria-label="">
      <img class="ball-icon" alt="" />
      <span class="ball-badge hidden">0</span>
    </div>

    <div class="settings-popup" role="dialog" aria-label="设置">
      <div class="settings-head">
        <span class="settings-title" data-i18n="settingsTitle">设置</span>
        <button class="settings-close" type="button" title="关闭" data-i18n-title="close">✕</button>
      </div>
      <div class="settings-label" data-i18n="settingsLanguage">语言</div>
      <div class="settings-list"></div>
    </div>
  `;

  /* ── DOM refs ── */
  shadow.querySelector('.logo').src = chrome.runtime.getURL('icon48.png');
  const panel = shadow.querySelector('.panel');
  const list = shadow.querySelector('.list');
  const countBadgeValue = shadow.querySelector('.count-badge-value');
  const collapseBtn = shadow.querySelector('.collapse-btn');
  const ball = shadow.querySelector('.ball');
  const ballIcon = shadow.querySelector('.ball-icon');
  const ballBadge = shadow.querySelector('.ball-badge');
  ballIcon.src = chrome.runtime.getURL('icon48.png');
  const settingsBtn = shadow.querySelector('.settings-btn');
  const settingsPopup = shadow.querySelector('.settings-popup');
  const settingsList = shadow.querySelector('.settings-list');
  const settingsClose = shadow.querySelector('.settings-close');
  const batchInfo = shadow.querySelector('.batch-info');
  const btnBatch = shadow.querySelector('.btn-batch');
  const btnSelectMode = shadow.querySelector('.btn-select-mode');
  const btnSelectAll = shadow.querySelector('.btn-select-all');
  const btnCancel = shadow.querySelector('.btn-cancel');
  const btnConfirm = shadow.querySelector('.btn-confirm');

  let currentSourceKey = '';
  let statusCode = 'waiting';
  const checkedUrls = new Set();

  /* ── 静态文案 + 版面方向：语言变化时整体重刷 ── */
  function applyStaticTexts() {
    host.setAttribute('dir', isRtl() ? 'rtl' : 'ltr');
    shadow.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    shadow.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
    panel.setAttribute('aria-label', t('panelAria'));
    ball.setAttribute('aria-label', t('collapseTitle'));
    settingsPopup.setAttribute('aria-label', t('settingsTitle'));
    updateSelectedCount();
  }

  onLanguageChange(() => {
    applyStaticTexts();
    buildSettingsList();
    render();
  });

  applyStaticTexts();
  render();

  /* ── Drag to move ── 面板拖 header 自由移动；悬浮球拖拽后贴边吸附 */
  const header = shadow.querySelector('.header');

  function clampNum(value, min, max) {
    return Math.max(min, Math.min(value, max));
  }

  header.addEventListener('mousedown', (e) => {
    if (
      e.target.closest('.collapse-btn') ||
      e.target.closest('.settings-btn')
    ) {
      return;
    }
    if (e.button !== 0) return;
    dragMode = 'panel';
    dragMoved = false;
    header.classList.add('dragging');
    host.classList.add('no-transition');

    const rect = host.getBoundingClientRect();
    hostStartX = rect.left;
    hostStartY = rect.top;
    dragStartX = e.clientX;
    dragStartY = e.clientY;

    e.preventDefault();
  });

  document.addEventListener('mousemove', (e) => {
    if (dragMode === 'none') return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (Math.abs(dx) + Math.abs(dy) > 4) dragMoved = true;

    if (dragMode === 'panel') {
      const rect = host.getBoundingClientRect();
      const maxX = Math.max(0, window.innerWidth - rect.width);
      const maxY = Math.max(0, window.innerHeight - rect.height);
      host.style.left = clampNum(hostStartX + dx, 0, maxX) + 'px';
      host.style.top = clampNum(hostStartY + dy, 0, maxY) + 'px';
    } else if (dragMode === 'ball') {
      const maxX = Math.max(0, window.innerWidth - BALL_SIZE);
      const maxY = Math.max(0, window.innerHeight - BALL_SIZE);
      host.style.left = clampNum(hostStartX + dx, 0, maxX) + 'px';
      host.style.top = clampNum(hostStartY + dy, 0, maxY) + 'px';
    }
  });

  document.addEventListener('mouseup', (e) => {
    if (dragMode === 'none') return;
    const mode = dragMode;
    dragMode = 'none';
    host.classList.remove('no-transition');

    if (mode === 'panel') {
      header.classList.remove('dragging');
      // 面板位置各自记住，下次展开回到这里
      const rect = host.getBoundingClientRect();
      state.panelX = rect.left;
      state.panelY = rect.top;
      saveState();
    } else if (mode === 'ball') {
      if (!dragMoved) {
        setCollapsed(false);
      } else {
        // 松手处若落在贴边热区，立即让球滑出，便于确认落点
        ballHover = ballHoverZoneActive(e.clientX, e.clientY);
        snapBallToEdge();
      }
    }
  });

  /* ── Collapse: 收起变成贴边隐藏的悬浮球，点击球展开回面板 ── */
  collapseBtn.addEventListener('click', () => {
    setCollapsed(true);
  });

  // 半隐藏球用屏幕边缘固定热区判定悬停，而不是球自身的 mouseenter/mouseleave。
  // 否则鼠标停在边上时球「滑出→鼠标被球甩开→收回→鼠标又回到球上」会不停抖动，球也抓不住
  function ballHoverZoneActive(clientX, clientY) {
    if (!state.collapsed) return false;
    const spanY = Math.max(1, window.innerHeight - BALL_SIZE);
    const top = clampNum(state.ballPos * spanY, 0, spanY);
    const padY = 10;
    if (clientY < top - padY || clientY > top + BALL_SIZE + padY) return false;
    const zoneX = BALL_MARGIN + BALL_SIZE;
    if (state.ballEdge === 'left') {
      return clientX <= zoneX;
    }
    return clientX >= window.innerWidth - zoneX;
  }

  document.addEventListener('mousemove', (e) => {
    ballHover = ballHoverZoneActive(e.clientX, e.clientY);
    applyBallVisibility();
  });
  ball.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    dragMode = 'ball';
    dragMoved = false;
    host.classList.add('no-transition');
    const rect = host.getBoundingClientRect();
    hostStartX = rect.left;
    hostStartY = rect.top;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
  });
  ball.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setCollapsed(false);
    }
  });

  /* ── 状态切换与定位 ── */
  function setCollapsed(collapsed) {
    state.collapsed = collapsed;
    toggleSettings(false);
    panel.classList.toggle('hidden', collapsed);
    ball.classList.toggle('hidden', !collapsed);
    updateBallBadge();
    host.classList.add('no-transition');
    positionHost();
    // 等位置先落定再恢复过渡，避免展开/折叠时整块横跨屏幕
    requestAnimationFrame(() =>
      requestAnimationFrame(() => host.classList.remove('no-transition'))
    );
    saveState();
  }

  function ballPeeking() {
    return ballHover || items.size > 0;
  }

  function applyBallVisibility() {
    if (!state.collapsed) return;
    if (dragMode !== 'ball') positionBall();
  }

  function updateBallBadge() {
    ballBadge.textContent = items.size > 99 ? '99+' : String(items.size);
    ballBadge.classList.toggle('hidden', items.size === 0);
    applyBallVisibility();
  }

  function ballDockXY(edge, pos, peek) {
    const spanY = Math.max(0, window.innerHeight - BALL_SIZE);
    const posY = clampNum(pos * spanY, 0, spanY);
    // 悬浮球只支持左右贴边
    if (edge === 'left') {
      return [peek ? BALL_MARGIN : BALL_STRIP - BALL_SIZE, posY];
    }
    return [
      peek
        ? window.innerWidth - BALL_SIZE - BALL_MARGIN
        : window.innerWidth - BALL_STRIP,
      posY
    ];
  }

  function positionBall() {
    const [x, y] = ballDockXY(state.ballEdge, state.ballPos, ballPeeking());
    host.style.left = x + 'px';
    host.style.top = y + 'px';
  }

  function positionPanelDefault() {
    const w = panel.offsetWidth || 336;
    const h = panel.offsetHeight;
    host.style.left = window.innerWidth - w - 16 + 'px';
    host.style.top = window.innerHeight - h - 16 + 'px';
  }

  function placePanelAt(x, y) {
    const w = panel.offsetWidth || 336;
    const h = panel.offsetHeight;
    host.style.left = clampNum(x, 0, Math.max(0, window.innerWidth - w)) + 'px';
    host.style.top = clampNum(y, 0, Math.max(0, window.innerHeight - h)) + 'px';
  }

  function positionHost() {
    if (state.collapsed) {
      positionBall();
    } else if (state.panelX !== null && state.panelY !== null) {
      placePanelAt(state.panelX, state.panelY);
    } else {
      positionPanelDefault();
    }
  }

  function snapBallToEdge() {
    const rect = host.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    // 只贴左右边：球心离哪条竖边近就贴哪边
    state.ballEdge = cx <= window.innerWidth - cx ? 'left' : 'right';
    const spanY = Math.max(1, window.innerHeight - BALL_SIZE);
    state.ballPos = clampNum((cy - BALL_SIZE / 2) / spanY, 0, 1);

    // 松手后用力点的 left/top 过渡到贴边位置，球平滑滑出吸附
    positionBall();
    saveState();
  }

  function saveState() {
    stateDirty = true;
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(async () => {
      stateDirty = false;
      try {
        await chrome.storage.local.set({ [STATE_KEY]: state });
      } catch {
        // 存储不可用时本次状态仍生效，只是不持久化
      }
    }, 300);
  }

  window.addEventListener('resize', () => positionHost());
  // 刷新/关闭前立即落盘，避免 300ms 防抖还没到就跳页导致位置丢失
  window.addEventListener('pagehide', () => {
    if (!stateDirty) return;
    window.clearTimeout(saveTimer);
    chrome.storage.local.set({ [STATE_KEY]: state }).catch(() => {});
  });

  // 初始化定位：按记忆的折叠态与位置显示面板或悬浮球
  if (state.collapsed) {
    panel.classList.add('hidden');
    ball.classList.remove('hidden');
    positionHost();
  } else {
    panel.classList.remove('hidden');
    ball.classList.add('hidden');
    positionHost();
  }

  /* ── Settings popup ── 齿轮打开设置弹窗，语言选择即时生效 */
  let settingsOpen = false;

  function toggleSettings(open) {
    settingsOpen = open;
    settingsPopup.classList.toggle('open', open);
    settingsBtn.classList.toggle('active', open);
    settingsBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      // 面板贴视口底部，弹窗向下展开会被裁掉，改成从表头向上展开
      settingsPopup.style.bottom =
        panel.offsetHeight - header.offsetHeight + 8 + 'px';
      buildSettingsList();
    }
  }

  function buildSettingsList() {
    settingsList.textContent = '';
    for (const lang of LANGUAGES) {
      const isAuto = lang.code === 'auto';
      const selected = (isAuto ? 'auto' : lang.code) === getLangPref();
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'lang-option' + (selected ? ' selected' : '');

      const names = document.createElement('span');
      names.className = 'lang-names';
      const native = document.createElement('span');
      native.className = 'lang-native';
      native.textContent = isAuto ? t('followBrowser') : lang.native;
      names.appendChild(native);
      if (!isAuto && lang.hint) {
        const hint = document.createElement('span');
        hint.className = 'lang-hint';
        hint.textContent = lang.hint;
        names.appendChild(hint);
      }

      const check = document.createElement('span');
      check.className = 'lang-check';
      check.textContent = '✓';

      option.append(names, check);
      option.addEventListener('click', () => {
        setLang(isAuto ? 'auto' : lang.code);
      });
      settingsList.appendChild(option);
    }
  }

  settingsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleSettings(!settingsOpen);
  });

  settingsClose.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleSettings(false);
  });

  // 点击弹窗外部任意处收起；Shadow DOM 内的点击会重定向到 host，
  // 所以 host.contains(target) 能区分「点里面」还是「点外面」
  document.addEventListener('mousedown', (e) => {
    if (!settingsOpen) return;
    if (host.contains(e.target)) return;
    toggleSettings(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && settingsOpen) {
      toggleSettings(false);
    }
  });

  /* ── Lightbox ── 大图/视频预览，交给 basicLightbox 啦 */
  let lightboxStyleInjected = false;

  // basicLightbox 的遮罩挂在 document.body（Shadow DOM 外），样式只需注入一次
  function ensureLightboxStyle() {
    if (lightboxStyleInjected) return;
    lightboxStyleInjected = true;

    const style = document.createElement('style');
    style.textContent =
      basicLightboxCss +
      `
      .basicLightbox {
        z-index: 2147483647 !important;
        background: rgba(0, 0, 0, 0.82) !important;
      }
      .wm-lightbox-box {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .wm-lightbox-box img,
      .wm-lightbox-box video {
        max-width: 88vw;
        max-height: 82vh;
        border-radius: 10px;
        background: #000;
        box-shadow: 0 12px 48px rgba(0, 0, 0, 0.5);
        transition: opacity 0.25s ease;
      }
      .wm-lightbox-media {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 220px;
        min-height: 220px;
      }
      /* 加载占位：媒体未就绪时展示，加载成功/失败后移除 */
      .wm-lightbox-loading {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        color: rgba(255, 255, 255, 0.75);
        font-size: 13px;
        letter-spacing: 0.5px;
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
        pointer-events: none;
      }
      .wm-lightbox-spinner {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 3px solid rgba(255, 255, 255, 0.2);
        border-top-color: #4e6ef2;
        animation: wm-lightbox-spin 0.8s linear infinite;
      }
      @keyframes wm-lightbox-spin {
        to {
          transform: rotate(360deg);
        }
      }
      .wm-lightbox-loading.failed .wm-lightbox-spinner {
        display: none;
      }
      .wm-lightbox-toolbar {
        position: fixed;
        top: 20px;
        right: 24px;
        display: flex;
        gap: 10px;
        /* 缩放后的图片带 transform 会形成层叠上下文，按钮必须显式压在上面 */
        z-index: 10;
        transition: opacity 0.2s ease;
      }
      /* 媒体加载中不展示下载/关闭，加载结束（含失败）再亮出来 */
      .wm-lightbox-toolbar.is-hidden {
        opacity: 0;
        pointer-events: none;
      }
      .wm-lightbox-download,
      .wm-lightbox-close {
        height: 34px;
        border: none;
        border-radius: 8px;
        font-size: 13px;
        font-weight: 600;
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
        cursor: pointer;
      }
      .wm-lightbox-download {
        padding: 0 14px;
        background: #4e6ef2;
        color: #fff;
      }
      .wm-lightbox-download:hover {
        background: #3f5de0;
      }
      .wm-lightbox-close {
        width: 34px;
        background: rgba(0, 0, 0, 0.55);
        border: 1px solid rgba(255, 255, 255, 0.45);
        backdrop-filter: blur(6px);
        color: #fff;
        font-size: 14px;
      }
      .wm-lightbox-close:hover {
        background: rgba(0, 0, 0, 0.75);
      }
    `;
    document.head.appendChild(style);
  }

  /* 同一时刻只允许一个预览弹窗，避免连点卡片叠出多层 */
  let activeLightbox = null;
  /* 预览打开期间，面板卡片点击通过它切换预览目标 */
  let activeLightboxSync = null;

  function openLightbox(startItem) {
    if (activeLightbox) return;
    ensureLightboxStyle();

    const mediaItems = Array.from(items.values());
    let currentIndex = mediaItems.findIndex(
      (entry) => entry.url === startItem.url
    );
    if (currentIndex < 0) currentIndex = 0;

    // 用 DOM API 拼装再取 outerHTML，避免把 URL 拼进模板字符串导致属性注入
    const box = document.createElement('div');
    box.className = 'wm-lightbox-box';

    const toolbar = document.createElement('div');
    toolbar.className = 'wm-lightbox-toolbar';
    const downloadBtn = document.createElement('button');
    downloadBtn.className = 'wm-lightbox-download';
    downloadBtn.type = 'button';
    downloadBtn.textContent = `⬇ ${t('lightboxDownload')}`;
    const closeBtn = document.createElement('button');
    closeBtn.className = 'wm-lightbox-close';
    closeBtn.type = 'button';
    closeBtn.textContent = '✕';
    toolbar.append(downloadBtn, closeBtn);

    const mediaHolder = document.createElement('div');
    mediaHolder.className = 'wm-lightbox-media';

    box.append(toolbar, mediaHolder);

    // 注意：basicLightbox 5.x 只认 onShow/onClose，没有 afterClose，
    // 用错名字会导致 activeLightbox 永不复位、预览只能打开一次
    const instance = basicLightbox.create(box.outerHTML, {
      className: 'wm-lightbox',
      onClose() {
        document.removeEventListener('keydown', onKeydown, true);
        activeLightbox = null;
        activeLightboxSync = null;
      }
    });
    activeLightbox = instance;

    const root = instance.element();
    const holderEl = root.querySelector('.wm-lightbox-media');
    const toolbarEl = root.querySelector('.wm-lightbox-toolbar');

    function renderMedia() {
      const item = mediaItems[currentIndex];
      holderEl.textContent = '';
      // 加载期间藏起下载/关闭按钮，加载结束（含失败）再亮出来
      toolbarEl.classList.add('is-hidden');

      // 加载占位先上屏，媒体就绪后淡入并撤掉占位
      const loading = document.createElement('div');
      loading.className = 'wm-lightbox-loading';
      const spinner = document.createElement('div');
      spinner.className = 'wm-lightbox-spinner';
      const tip = document.createElement('span');
      tip.textContent =
        item.type === 'image'
          ? t('lightboxLoadingImage')
          : t('lightboxLoadingVideo');
      loading.append(spinner, tip);
      holderEl.appendChild(loading);

      const media = document.createElement(
        item.type === 'image' ? 'img' : 'video'
      );
      media.style.opacity = '0';
      media.addEventListener(
        item.type === 'image' ? 'load' : 'loadeddata',
        () => {
          loading.remove();
          media.style.opacity = '1';
          toolbarEl.classList.remove('is-hidden');
        },
        { once: true }
      );
      media.addEventListener(
        'error',
        () => {
          loading.classList.add('failed');
          tip.textContent = t('lightboxLoadFailed');
          toolbarEl.classList.remove('is-hidden');
        },
        { once: true }
      );
      media.src = item.url;
      if (item.type === 'video') {
        media.controls = true;
        media.autoplay = true;
        media.playsInline = true;
      } else {
        enableImageZoom(media);
      }
      holderEl.appendChild(media);
    }

    // 图片缩放：单击在 适应/2.5x 之间切换、滚轮缩放、放大后拖拽平移
    function enableImageZoom(img) {
      let scale = 1;
      let tx = 0;
      let ty = 0;
      // 拖拽平移结束后会紧跟一个 click，用它把这次 click 吞掉
      let panMoved = false;

      // transform 过渡要内联（拖拽时需临时关掉），opacity 淡入过渡一并保留
      img.style.transition = 'transform 0.12s ease-out, opacity 0.25s ease';
      img.style.cursor = 'zoom-in';
      img.draggable = false;

      const apply = () => {
        img.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
        img.style.cursor = scale > 1 ? 'zoom-out' : 'zoom-in';
      };

      img.addEventListener('click', (e) => {
        e.preventDefault();
        if (panMoved) {
          panMoved = false;
          return;
        }
        if (scale > 1) {
          scale = 1;
          tx = 0;
          ty = 0;
        } else {
          scale = 2.5;
        }
        apply();
      });

      img.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          scale = Math.min(
            8,
            Math.max(1, scale * (e.deltaY < 0 ? 1.2 : 1 / 1.2))
          );
          if (scale === 1) {
            tx = 0;
            ty = 0;
          }
          apply();
        },
        { passive: false }
      );

      img.addEventListener('mousedown', (e) => {
        if (scale <= 1) return;
        e.preventDefault();
        panMoved = false;
        const originX = e.clientX - tx;
        const originY = e.clientY - ty;
        const startX = e.clientX;
        const startY = e.clientY;
        img.style.cursor = 'grabbing';
        img.style.transition = 'none';

        const onMove = (ev) => {
          if (
            Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) >
            4
          ) {
            panMoved = true;
          }
          tx = ev.clientX - originX;
          ty = ev.clientY - originY;
          apply();
        };
        const onUp = () => {
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
          // transform 过渡要内联（拖拽时需临时关掉），opacity 淡入过渡一并保留
          img.style.transition = 'transform 0.12s ease-out, opacity 0.25s ease';
          apply();
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
      });
    }

    // 点击媒体不冒泡，避免缩放操作时误触 basicLightbox 的遮罩关闭
    // （遮罩只在 e.target === 遮罩本身时关闭，按钮点击无需拦截）
    holderEl.addEventListener('click', (e) => e.stopPropagation());

    // 首尾循环切换
    function step(offset) {
      currentIndex =
        (currentIndex + offset + mediaItems.length) % mediaItems.length;
      renderMedia();
    }

    // 预览打开期间点面板卡片，直接跳转到对应资源
    activeLightboxSync = (url) => {
      const idx = mediaItems.findIndex((entry) => entry.url === url);
      if (idx < 0 || idx === currentIndex) return;
      currentIndex = idx;
      renderMedia();
    };

    function onKeydown(e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        instance.close();
      }
    }

    root
      .querySelector('.wm-lightbox-close')
      .addEventListener('click', () => instance.close());
    root
      .querySelector('.wm-lightbox-download')
      .addEventListener('click', () => {
        chrome.runtime
          .sendMessage({
            type: 'DOWNLOAD_MEDIA',
            url: mediaItems[currentIndex].url
          })
          .catch(() => {});
      });
    document.addEventListener('keydown', onKeydown, true);

    renderMedia();
    instance.show();
  }

  /* ── Download actions ── 全部直接下；勾选进入选择模式按需下 */
  btnBatch.addEventListener('click', () => {
    const urls = Array.from(items.keys());
    if (!urls.length) return;
    chrome.runtime
      .sendMessage({ type: 'BATCH_DOWNLOAD', urls })
      .catch(() => {});
  });

  btnSelectMode.addEventListener('click', () => {
    if (!items.size) return;
    enterSelectMode();
  });

  btnSelectAll.addEventListener('click', () => {
    if (checkedUrls.size === items.size) {
      checkedUrls.clear();
    } else {
      items.forEach((_, url) => checkedUrls.add(url));
    }
    syncCheckboxes();
    updateSelectedCount();
  });

  btnCancel.addEventListener('click', exitSelectMode);

  btnConfirm.addEventListener('click', () => {
    const urls = Array.from(checkedUrls);
    if (urls.length) {
      chrome.runtime
        .sendMessage({ type: 'BATCH_DOWNLOAD', urls })
        .catch(() => {});
    }
    exitSelectMode();
  });

  function enterSelectMode() {
    checkedUrls.clear();
    panel.classList.add('selecting');
    syncCheckboxes();
    updateSelectedCount();
  }

  function exitSelectMode() {
    checkedUrls.clear();
    panel.classList.remove('selecting');
    syncCheckboxes();
  }

  function syncCheckboxes() {
    shadow.querySelectorAll('.card').forEach((card) => {
      const url = card.dataset.url;
      const checked = checkedUrls.has(url);
      card.classList.toggle('selected', checked);
      const checkbox = card.querySelector('.card-check');
      if (checkbox) {
        checkbox.classList.toggle('checked', checked);
      }
    });
  }

  function updateSelectedCount() {
    batchInfo.textContent = t('selected', { count: checkedUrls.size });
  }

  /* ── 页面 Hook 通过 window.postMessage 把抓到的资源递过来 ── */
  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    const data = event.data;
    if (!data || data.source !== 'WM_PAGE_HOOK' || !data.payload) return;
    const message = data.payload;

    if (message.type === 'MEDIA_STATUS' && message.code) {
      resetForSource(message.sourceKey);
      items.clear();
      exitSelectMode();
      statusCode = message.code;
      render();
      return;
    }

    if (message.type === 'MEDIA_FOUND' && Array.isArray(message.items)) {
      resetForSource(message.sourceKey);
      items.clear();
      exitSelectMode();
      addItems(message.items);
      statusCode = items.size ? 'waiting' : 'empty';
      render();

      // 豆包视频地址要 background 跨域二次请求才能拿到，图片先上墙，视频随后补
      if (Array.isArray(message.fallbackApis) && message.fallbackApis.length) {
        resolveFallbackVideos(message.sourceKey, message.fallbackApis);
      }
    }
  });

  /* ── 生成完成自动刷新：生成结果走流式接口不会再调 chain/single，
     占位图在生成开始时就插入、完成后页面常只换已有 img/video 的 src，
     所以 childList 和 src 属性变化都要盯，有动静就让 hook 重放最近一次会话请求 ── */
  let replayTimer = 0;

  function scheduleChainReplay() {
    window.clearTimeout(replayTimer);
    replayTimer = window.setTimeout(() => {
      window.postMessage(
        {
          source: 'WM_PAGE_HOOK_CMD',
          payload: { type: 'REPLAY_CHAIN_SINGLE' }
        },
        window.location.origin
      );
    }, 1500);
  }

  const mediaNodeObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      // 生成完成常表现为已有 img/video 的 src 被换成成品地址
      if (mutation.type === 'attributes') {
        if (mutation.target?.matches?.('img, video')) {
          scheduleChainReplay();
          return;
        }
        continue;
      }
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (
          node.matches?.('img, video') ||
          node.querySelector?.('img, video')
        ) {
          scheduleChainReplay();
          return;
        }
      }
    }
  });
  mediaNodeObserver.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['src', 'srcset', 'poster']
  });

  async function resolveFallbackVideos(sourceKey, fallbackApis) {
    const uniqueApis = Array.from(new Set(fallbackApis.filter(isHttpUrl)));
    if (!uniqueApis.length) return;

    if (!items.size) {
      statusCode = 'resolving';
      render();
    }

    const foundItems = [];
    for (const api of uniqueApis) {
      const url = await resolveDoubaoVideoUrl(api);
      if (isHttpUrl(url)) {
        foundItems.push({ type: 'video', url });
      }
    }

    if (sourceKey !== currentSourceKey) return;

    addItems(foundItems);
    statusCode = items.size ? 'waiting' : 'empty';
    render();
  }

  async function resolveDoubaoVideoUrl(fallbackApi) {
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'RESOLVE_DOUBAO_VIDEO',
        fallbackApi
      });
      return response && isHttpUrl(response.url) ? response.url : '';
    } catch (error) {
      // 扩展被重新加载后，旧页面残留的 content script 上下文失效，
      // 此时 chrome.runtime 调用必然抛 "Extension context invalidated"，
      // 属正常生命周期现象，静默处理，不当作错误上报
      const message = String((error && error.message) || '');
      if (/extension context invalidated/i.test(message)) {
        return '';
      }
      console.warn('resolve doubao video failed:', error);
      return '';
    }
  }

  function resetForSource(sourceKey) {
    if (typeof sourceKey !== 'string' || !sourceKey) return;
    if (sourceKey !== currentSourceKey) {
      currentSourceKey = sourceKey;
      items.clear();
      exitSelectMode();
      statusCode = 'waiting';
    }
  }

  /**
   * @Author: lcq
   * @Date: 2026-07-30 12:49:51
   * @brief 生成面板空状态使用的统一文案，避免不同空状态提示语不一致。
   * @param {string} currentStatusCode 当前面板状态码（waiting / empty / resolving）。
   * @return {{ emptyText: string, emptyIcon: string }} 返回空状态文案和图标。
   */
  function getPanelStatusCopy(currentStatusCode) {
    if (currentStatusCode === 'resolving') {
      return {
        emptyText: t('emptyResolving'),
        emptyIcon: '⌛'
      };
    }

    if (currentStatusCode === 'empty') {
      return {
        emptyText: t('emptyEmpty'),
        emptyIcon: '🗂'
      };
    }

    return {
      emptyText: t('emptyWelcome'),
      emptyIcon: '📡'
    };
  }

  /* ── Render ── */
  function render() {
    countBadgeValue.textContent = String(items.size);
    btnBatch.disabled = items.size === 0;
    btnSelectMode.disabled = items.size === 0;
    list.textContent = '';
    list.classList.toggle('has-items', items.size > 0);
    updateBallBadge();

    if (!items.size) {
      const panelStatus = getPanelStatusCopy(statusCode);
      const empty = document.createElement('div');
      empty.className = 'empty';
      const icon = document.createElement('div');
      icon.className = 'empty-icon';
      icon.textContent = panelStatus.emptyIcon;
      const text = document.createElement('span');
      text.textContent = panelStatus.emptyText;
      empty.append(icon, text);
      list.appendChild(empty);
      reanchorPanel();
      return;
    }

    for (const [url, item] of items) {
      list.appendChild(buildCard(url, item));
    }
    reanchorPanel();
  }

  // 用户没拖过面板（没有记忆位置）时，列表内容增减都锚在右下角，避免超出视口
  function reanchorPanel() {
    if (state.collapsed || state.panelX !== null || state.panelY !== null) {
      return;
    }
    positionPanelDefault();
  }

  function buildCard(url, item) {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.url = url;

    // 缩略图：列表优先用小图地址（thumb），大图只留给预览/下载
    // 图片直接 <img>，视频用 preload=metadata 抓首帧
    const media = document.createElement(
      item.type === 'image' ? 'img' : 'video'
    );
    media.className = 'card-media';
    media.src = item.thumb || url;
    if (item.type === 'image') {
      media.loading = 'lazy';
      media.alt = '';
    } else {
      media.preload = 'metadata';
      media.muted = true;
      media.playsInline = true;
    }
    let retried = false;
    media.addEventListener('error', () => {
      // 缩略图挂了先回退原图再试一次，原图也挂才显示占位
      if (!retried && media.src !== url) {
        retried = true;
        media.src = url;
        return;
      }
      media.replaceWith(buildFallback());
    });
    card.appendChild(media);

    const tag = document.createElement('span');
    tag.className = 'card-tag';
    tag.textContent = item.type === 'image' ? t('tagImage') : t('tagVideo');
    card.appendChild(tag);

    if (item.type === 'video') {
      const play = document.createElement('span');
      play.className = 'card-play';
      card.appendChild(play);
    }

    const downloadBtn = document.createElement('button');
    downloadBtn.className = 'card-download';
    downloadBtn.type = 'button';
    downloadBtn.title = t('downloadTitle');
    downloadBtn.textContent = '⬇';
    downloadBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      chrome.runtime
        .sendMessage({ type: 'DOWNLOAD_MEDIA', url })
        .catch(() => {});
    });
    card.appendChild(downloadBtn);

    const check = document.createElement('div');
    check.className = 'card-check' + (checkedUrls.has(url) ? ' checked' : '');
    card.appendChild(check);

    // 选择模式下点卡片 = 切换勾选；
    // 预览打开期间点卡片 = 切换预览目标；否则打开大图/视频预览
    card.addEventListener('click', () => {
      if (panel.classList.contains('selecting')) {
        if (checkedUrls.has(url)) {
          checkedUrls.delete(url);
        } else {
          checkedUrls.add(url);
        }
        const checked = checkedUrls.has(url);
        check.classList.toggle('checked', checked);
        card.classList.toggle('selected', checked);
        updateSelectedCount();
        return;
      }
      if (activeLightbox) {
        if (activeLightboxSync) activeLightboxSync(url);
        return;
      }
      openLightbox(item);
    });

    return card;
  }

  function buildFallback() {
    const fallback = document.createElement('div');
    fallback.className = 'card-fallback';
    const icon = document.createElement('span');
    icon.className = 'card-fallback-icon';
    icon.textContent = '🖼';
    const text = document.createElement('span');
    text.textContent = t('loadFailed');
    fallback.append(icon, text);
    return fallback;
  }

  function addItems(nextItems) {
    for (const item of nextItems) {
      if (!item || typeof item.url !== 'string' || !isHttpUrl(item.url))
        continue;
      items.set(item.url, {
        type: item.type === 'image' ? 'image' : 'video',
        url: item.url,
        thumb: isHttpUrl(item.thumb) ? item.thumb : ''
      });
    }
  }

  function isHttpUrl(url) {
    return /^https?:\/\//i.test(url);
  }
})();
