// 🌸 视频去水印 - 面板 UI
// 把干干净净的图片视频还给用户，水印什么的才不要呢！
// made with 💜 by hope0719
(function () {
  const PANEL_ID = 'watermark-free-media-panel';
  const DOUBAO_PLAY_INFO_URL =
    'https://www.doubao.com/samantha/media/get_play_info?version_code=20800&language=zh-CN&device_platform=web&aid=497858&real_aid=497858&pkg_type=release_version&device_id=&pc_version=2.51.7&region=&sys_region=&samantha_web=1&use-olympus-account=1&web_tab_id=';
  const SPONSOR_URL = 'https://ifdian.net/a/hope0719';
  const items = new Map();

  if (document.getElementById(PANEL_ID)) {
    return;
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
    <div class="toast">豆包无水印拦截已启动</div>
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
        right: 16px;
        bottom: 16px;
        z-index: 2147483647;
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
      }

      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }

      .panel {
        width: 320px;
        display: flex;
        flex-direction: column;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 8px 40px rgba(79, 70, 229, 0.18), 0 2px 12px rgba(0, 0, 0, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.6);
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
        position: relative;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 16px;
        background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a78bfa 100%);
        color: #fff;
        cursor: grab;
        user-select: none;
      }

      .header.dragging {
        cursor: grabbing;
      }

      .header::after {
        content: "";
        position: absolute;
        inset: 0;
        background: radial-gradient(circle at 80% 20%, rgba(255,255,255,0.15) 0%, transparent 50%);
        pointer-events: none;
      }

      .header-left {
        display: flex;
        align-items: center;
        gap: 8px;
        z-index: 1;
      }

      .logo {
        width: 22px;
        height: 22px;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        backdrop-filter: blur(4px);
      }

      .title {
        font-size: 14px;
        font-weight: 600;
        letter-spacing: 0.3px;
      }

      .count-badge {
        z-index: 1;
        min-width: 24px;
        height: 24px;
        padding: 0 7px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.22);
        backdrop-filter: blur(4px);
        color: #fff;
        font-size: 12px;
        font-weight: 700;
        line-height: 24px;
        text-align: center;
      }

      /* ── List ── */
      .list {
        min-height: 72px;
        max-height: 300px;
        overflow-y: auto;
        padding: 10px;
        scrollbar-width: thin;
        scrollbar-color: rgba(99, 102, 241, 0.25) transparent;
      }

      .list::-webkit-scrollbar {
        width: 4px;
      }

      .list::-webkit-scrollbar-thumb {
        background: rgba(99, 102, 241, 0.25);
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
        background: linear-gradient(135deg, #eef2ff, #f5f3ff);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
      }

      /* ── Item ── */
      .item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 10px;
        background: #f8fafc;
        border: 1px solid #f1f5f9;
        transition: all 0.15s ease;
      }

      .item:hover {
        background: #eef2ff;
        border-color: #e0e7ff;
      }

      .item + .item {
        margin-top: 6px;
      }

      .item-check {
        display: none;
        width: 18px;
        height: 18px;
        border-radius: 5px;
        border: 2px solid #c7d2fe;
        background: #fff;
        cursor: pointer;
        flex-shrink: 0;
        position: relative;
        transition: all 0.15s ease;
      }

      .selecting .item-check {
        display: block;
      }

      .item-check.checked {
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        border-color: #6366f1;
      }

      .item-check.checked::after {
        content: "";
        position: absolute;
        left: 5px;
        top: 2px;
        width: 5px;
        height: 9px;
        border: solid #fff;
        border-width: 0 2px 2px 0;
        transform: rotate(45deg);
      }

      .item-info {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .tag {
        flex-shrink: 0;
        padding: 2px 8px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.5px;
      }

      .tag.video {
        background: linear-gradient(135deg, #ede9fe, #e0e7ff);
        color: #6d28d9;
      }

      .tag.image {
        background: linear-gradient(135deg, #ccfbf1, #d1fae5);
        color: #0f766e;
      }

      .item-name {
        font-size: 13px;
        font-weight: 500;
        color: #334155;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .item-btn {
        flex-shrink: 0;
        height: 28px;
        padding: 0 12px;
        border: none;
        border-radius: 8px;
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        color: #fff;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.15s ease;
      }

      .item-btn:hover {
        filter: brightness(1.1);
        transform: translateY(-1px);
        box-shadow: 0 3px 12px rgba(99, 102, 241, 0.35);
      }

      .item-btn:active {
        transform: translateY(0);
      }

      .selecting .item-btn {
        display: none;
      }

      /* ── Footer ── */
      .footer {
        padding: 10px;
        border-top: 1px solid #f1f5f9;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .batch-bar {
        display: none;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .selecting .batch-bar {
        display: flex;
      }

      .batch-info {
        font-size: 12px;
        color: #64748b;
      }

      .batch-info strong {
        color: #6366f1;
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
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        color: #fff;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s ease;
      }

      .btn-confirm:hover {
        filter: brightness(1.1);
        box-shadow: 0 3px 12px rgba(99, 102, 241, 0.35);
      }

      .btn-cancel {
        height: 30px;
        padding: 0 12px;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        background: #fff;
        color: #64748b;
        font-size: 12px;
        cursor: pointer;
        transition: all 0.15s ease;
      }

      .btn-cancel:hover {
        background: #f8fafc;
        border-color: #cbd5e1;
      }

      .action-row {
        display: flex;
        gap: 8px;
      }

      .selecting .action-row {
        display: none;
      }

      .btn-batch {
        flex: 1;
        height: 34px;
        border: none;
        border-radius: 10px;
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        color: #fff;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
      }

      .btn-batch:hover {
        filter: brightness(1.08);
        box-shadow: 0 4px 16px rgba(99, 102, 241, 0.35);
        transform: translateY(-1px);
      }

      .btn-batch:active {
        transform: translateY(0);
      }

      .btn-batch:disabled {
        opacity: 0.45;
        cursor: not-allowed;
        filter: none;
        box-shadow: none;
        transform: none;
      }

      .btn-sponsor {
        flex-shrink: 0;
        height: 34px;
        padding: 0 14px;
        border: 1px solid #fde68a;
        border-radius: 10px;
        background: linear-gradient(135deg, #fffbeb, #fef3c7);
        color: #b45309;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s ease;
        display: flex;
        align-items: center;
        gap: 4px;
      }

      .btn-sponsor:hover {
        background: linear-gradient(135deg, #fef3c7, #fde68a);
        box-shadow: 0 3px 12px rgba(245, 158, 11, 0.2);
        transform: translateY(-1px);
      }

      .btn-sponsor:active {
        transform: translateY(0);
      }

      /* ── Collapse toggle ── */
      .collapse-btn {
        z-index: 2;
        width: 20px;
        height: 20px;
        border: none;
        border-radius: 5px;
        background: rgba(255, 255, 255, 0.15);
        color: rgba(255, 255, 255, 0.8);
        font-size: 11px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.15s;
        flex-shrink: 0;
      }

      .collapse-btn:hover {
        background: rgba(255, 255, 255, 0.3);
      }

      .panel.collapsed .list,
      .panel.collapsed .footer {
        display: none;
      }
    </style>

    <section class="panel" aria-label="无水印资源面板">
      <div class="header">
        <div class="header-left">
          <button class="collapse-btn" title="收起/展开">▾</button>
          <div class="logo">✦</div>
          <span class="title">无水印资源</span>
        </div>
        <div class="count-badge">0</div>
      </div>

      <div class="list">
        <div class="empty">
          <div class="empty-icon">📡</div>
          <span>等待捕获资源…</span>
        </div>
      </div>

      <div class="footer">
        <div class="batch-bar">
          <span class="batch-info">已选 <strong class="selected-count">0</strong> 项</span>
          <div class="batch-actions">
            <button class="btn-cancel">取消</button>
            <button class="btn-confirm">确认下载</button>
          </div>
        </div>
        <div class="action-row">
          <button class="btn-batch" disabled>
            <span>⬇</span> 全部下载
          </button>
        </div>
      </div>
    </section>
  `;

  /* ── DOM refs ── */
  const panel = shadow.querySelector('.panel');
  const list = shadow.querySelector('.list');
  const countBadge = shadow.querySelector('.count-badge');
  const collapseBtn = shadow.querySelector('.collapse-btn');
  const btnBatch = shadow.querySelector('.btn-batch');
  const btnSponsor = shadow.querySelector('.btn-sponsor');
  const btnCancel = shadow.querySelector('.btn-cancel');
  const btnConfirm = shadow.querySelector('.btn-confirm');
  const selectedCountEl = shadow.querySelector('.selected-count');

  let currentSourceKey = '';
  let statusText = '等待捕获资源…';
  const checkedUrls = new Set();

  /* ── Drag to move ── 想把我拖到哪都行，我很乖的 */
  const header = shadow.querySelector('.header');
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let hostStartX = 0;
  let hostStartY = 0;

  header.addEventListener('mousedown', (e) => {
    if (e.target.closest('.collapse-btn')) return;
    if (e.button !== 0) return;
    dragging = true;
    header.classList.add('dragging');

    const rect = host.getBoundingClientRect();
    hostStartX = rect.left;
    hostStartY = rect.top;
    dragStartX = e.clientX;
    dragStartY = e.clientY;

    host.style.right = 'auto';
    host.style.bottom = 'auto';
    host.style.left = hostStartX + 'px';
    host.style.top = hostStartY + 'px';

    e.preventDefault();
  });

  document.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;

    let newX = hostStartX + dx;
    let newY = hostStartY + dy;

    const rect = host.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width;
    const maxY = window.innerHeight - rect.height;
    newX = Math.max(0, Math.min(newX, maxX));
    newY = Math.max(0, Math.min(newY, maxY));

    host.style.left = newX + 'px';
    host.style.top = newY + 'px';
  });

  document.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    header.classList.remove('dragging');
  });

  /* ── Collapse ── */
  collapseBtn.addEventListener('click', () => {
    panel.classList.toggle('collapsed');
    collapseBtn.textContent = panel.classList.contains('collapsed') ? '▸' : '▾';
  });

  /* ── Sponsor ── 投喂作者一杯咖啡 ☕ */
  btnSponsor.addEventListener('click', () => {
    window.open(SPONSOR_URL, '_blank', 'noopener');
  });

  /* ── Batch select mode ── */
  btnBatch.addEventListener('click', () => {
    if (!items.size) return;
    enterSelectMode();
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
    items.forEach((_, url) => checkedUrls.add(url));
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
    shadow.querySelectorAll('.item').forEach((row) => {
      const url = row.dataset.url;
      const checkbox = row.querySelector('.item-check');
      if (checkbox) {
        checkbox.classList.toggle('checked', checkedUrls.has(url));
      }
    });
  }

  function updateSelectedCount() {
    selectedCountEl.textContent = String(checkedUrls.size);
  }

  /* ── Messages from service worker ── */
  chrome.runtime.onMessage.addListener((message) => {
    if (!message) return;

    if (message.type === 'MEDIA_STATUS' && typeof message.text === 'string') {
      resetForSource(message.sourceKey);
      items.clear();
      exitSelectMode();
      statusText = message.text;
      render();
      return;
    }

    if (message.type === 'MEDIA_FOUND' && Array.isArray(message.items)) {
      resetForSource(message.sourceKey);
      items.clear();
      exitSelectMode();
      addItems(message.items);
      statusText = items.size ? '' : '未提取到资源';
      render();
      return;
    }

    if (message.type === 'DOUBAO_VIDS_FOUND' && Array.isArray(message.vids)) {
      resetForSource(message.sourceKey);
      fetchDoubaoVideos(message.sourceKey, message.vids);
    }
  });

  async function fetchDoubaoVideos(sourceKey, vids) {
    const uniqueVids = Array.from(
      new Set(vids.filter((vid) => typeof vid === 'string' && vid))
    );
    if (!uniqueVids.length) return;

    statusText = items.size ? '' : '正在获取豆包无水印视频…';
    render();

    const foundItems = [];
    for (const vid of uniqueVids) {
      const url = await getDoubaoOriginalVideoUrl(vid);
      if (isHttpUrl(url)) {
        foundItems.push({ type: 'video', url });
      }
    }

    if (sourceKey !== currentSourceKey) return;

    addItems(foundItems);
    statusText = items.size ? '' : '未提取到资源';
    render();
  }

  async function getDoubaoOriginalVideoUrl(vid) {
    try {
      const response = await fetch(DOUBAO_PLAY_INFO_URL, {
        method: 'POST',
        credentials: 'omit',
        headers: {
          accept: 'application/json, text/plain, */*',
          'content-type': 'application/json'
        },
        body: JSON.stringify({ key: vid })
      });
      const json = await response.json();
      const url = json?.data?.original_media_info?.main_url;
      return isHttpUrl(url) ? url : '';
    } catch (error) {
      console.warn('doubao play info failed:', error);
      return '';
    }
  }

  function resetForSource(sourceKey) {
    if (typeof sourceKey !== 'string' || !sourceKey) return;
    if (sourceKey !== currentSourceKey) {
      currentSourceKey = sourceKey;
      items.clear();
      exitSelectMode();
      statusText = '';
    }
  }

  /* ── Render ── */
  function render() {
    countBadge.textContent = String(items.size);
    btnBatch.disabled = items.size === 0;
    list.textContent = '';

    if (!items.size) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      const icon = document.createElement('div');
      icon.className = 'empty-icon';
      icon.textContent = '📡';
      const text = document.createElement('span');
      text.textContent = statusText || '等待捕获资源…';
      empty.append(icon, text);
      list.appendChild(empty);
      return;
    }

    let index = 0;
    for (const [url, item] of items) {
      index += 1;
      const row = document.createElement('div');
      row.className = 'item';
      row.dataset.url = url;

      const checkbox = document.createElement('div');
      checkbox.className =
        'item-check' + (checkedUrls.has(url) ? ' checked' : '');
      checkbox.addEventListener('click', () => {
        if (checkedUrls.has(url)) {
          checkedUrls.delete(url);
        } else {
          checkedUrls.add(url);
        }
        checkbox.classList.toggle('checked', checkedUrls.has(url));
        updateSelectedCount();
      });

      const info = document.createElement('div');
      info.className = 'item-info';

      const tag = document.createElement('span');
      tag.className = `tag ${item.type}`;
      tag.textContent = item.type === 'image' ? '图片' : '视频';

      const name = document.createElement('span');
      name.className = 'item-name';
      name.title = url;
      name.textContent = `${item.type === 'image' ? '图片' : '视频'} ${index}`;

      info.append(tag, name);

      const btn = document.createElement('button');
      btn.className = 'item-btn';
      btn.type = 'button';
      btn.textContent = '下载';
      btn.addEventListener('click', () => {
        chrome.runtime
          .sendMessage({ type: 'DOWNLOAD_MEDIA', url })
          .catch(() => {});
      });

      row.append(checkbox, info, btn);
      list.appendChild(row);
    }
  }

  function addItems(nextItems) {
    for (const item of nextItems) {
      if (!item || typeof item.url !== 'string' || !isHttpUrl(item.url))
        continue;
      items.set(item.url, {
        type: item.type === 'image' ? 'image' : 'video',
        url: item.url
      });
    }
  }

  function isHttpUrl(url) {
    return /^https?:\/\//i.test(url);
  }
})();
