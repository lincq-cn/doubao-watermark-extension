// 🪄 图片视频无水印下载 - 页面 Hook 引擎
// 直接挂在页面上下文拦 fetch / XHR，不用 debugger 权限，安静又干净~
// made with 💜 by hope0719
import doubaoSkillPackResponse from './doubao-skill-pack-response.json';
import dolaSkillPackResponse from './dola-skill-pack-response.json';

(function () {
  // MAIN world 下重复注入会重复打补丁，先立个旗子防重
  if (window.__wmPageHookLoaded) {
    return;
  }
  window.__wmPageHookLoaded = true;

  const HOOK_MESSAGE_SOURCE = 'WM_PAGE_HOOK';
  const SKILL_PACK_PATH_PART = '/samantha/skill/pack';
  const ACTION_BAR_CONF_PATH_PART = '/alice/slot/action_bar_v3/get_item_conf';
  const CHAIN_SINGLE_PATH_PART = '/im/chain/single';
  /* 原图节点的兄弟字段里藏着官方缩略图，字段名来自线上响应实证 */
  const THUMB_FIELD_KEYS = [
    'image_thumb',
    'image_preview_resize',
    'image_preview'
  ];
  let captureCounter = 0;

  const nativeFetch = window.fetch.bind(window);

  /* ── 拦截点判定 ──
     页面里的请求可能是相对路径（fetch('/im/chain/single')），
     直接 includes 完整域名会全部落空，必须先按站点 origin 归一化再看 pathname */

  function parseRequestUrl(url) {
    try {
      return new URL(url, window.location.origin);
    } catch {
      return null;
    }
  }

  function matchSourceHost(parsedUrl) {
    const host = parsedUrl.hostname;
    if (host === 'doubao.com' || host.endsWith('.doubao.com')) return 'doubao';
    if (host === 'dola.com' || host.endsWith('.dola.com')) return 'dola';
    return '';
  }

  function matchSkillPack(url) {
    const parsed = parseRequestUrl(url);
    if (!parsed || !parsed.pathname.includes(SKILL_PACK_PATH_PART)) return '';
    return matchSourceHost(parsed);
  }

  function matchChainSingle(url) {
    const parsed = parseRequestUrl(url);
    if (!parsed || !parsed.pathname.includes(CHAIN_SINGLE_PATH_PART)) return '';
    return matchSourceHost(parsed);
  }

  function isActionBarConf(url) {
    const parsed = parseRequestUrl(url);
    if (!parsed) return false;
    return (
      matchSourceHost(parsed) !== '' &&
      parsed.pathname.includes(ACTION_BAR_CONF_PATH_PART)
    );
  }

  function getRequestUrl(input) {
    if (typeof input === 'string') return input;
    if (input instanceof URL) return input.toString();
    if (input && typeof input === 'object' && 'url' in input) {
      return String(input.url || '');
    }
    return '';
  }

  /* ── 请求捕获：生成图片走的是流式生成接口，不会再调 chain/single，
     记下最近一次会话请求，面板观察到新图时重放它拿最新数据 ── */

  let latestChainRequest = null;

  function shouldKeepHeader(headerName) {
    const name = String(headerName || '').toLowerCase();
    if (!name) return false;
    // 这些头浏览器不允许脚本手动设置，重放时会由浏览器自动补
    const blocked = [
      'content-length',
      'host',
      'cookie',
      'origin',
      'referer',
      'connection',
      'accept-encoding'
    ];
    return !blocked.includes(name) && !name.startsWith('sec-');
  }

  function normalizeHeaders(headers) {
    try {
      return Array.from(new Headers(headers).entries()).filter(([name]) =>
        shouldKeepHeader(name)
      );
    } catch {
      return [];
    }
  }

  async function captureFetchChainRequest(args, source, absoluteUrl) {
    try {
      const request = new Request(args[0], args[1]);
      const method = String(request.method || 'GET').toUpperCase();
      latestChainRequest = {
        source,
        url: absoluteUrl,
        method,
        headers: normalizeHeaders(request.headers),
        bodyText:
          method === 'GET' || method === 'HEAD'
            ? ''
            : await request.clone().text(),
        credentials: request.credentials
      };
    } catch (error) {
      console.debug('wm hook capture chain request failed:', error);
    }
  }

  /* 重试节奏：生成耗时不确定（占位图先上屏、完成后才把 src 换成成品图），
     面板一观察到媒体节点变化就重启一轮退避重试，
     抓到新数据或次数用尽才停，中途绝不用旧数据/空结果打扰面板 */
  const REPLAY_RETRY_DELAYS = [0, 3000, 6000, 12000, 25000, 40000];
  let replayRetryTimer = 0;
  let replayRetryIndex = 0;
  let lastDeliveredSignature = '';

  async function replayLatestChainRequest() {
    if (!latestChainRequest?.url) return false;

    try {
      const { source, url, method, headers, bodyText, credentials } =
        latestChainRequest;
      const init = {
        method,
        headers,
        // 沿用原始请求的 credentials，别强制 include：
        // 跨域子域接口多用通配 ACAO，include 会被浏览器判跨域直接 Failed to fetch
        credentials: credentials || 'same-origin',
        cache: 'no-store'
      };
      if (method !== 'GET' && method !== 'HEAD' && bodyText) {
        init.body = bodyText;
      }
      // 用 nativeFetch 重放，绕开自己的补丁，响应手动走一遍解析
      const response = await nativeFetch(url, init);
      if (!response.ok) return false;
      const text = await response.text();
      console.debug('[wm-hook] replay chain/single ok');
      return handleChainSingle(text, source, true);
    } catch (error) {
      console.warn('wm hook replay chain failed:', error);
      return false;
    }
  }

  function scheduleReplayAttempts() {
    window.clearTimeout(replayRetryTimer);
    replayRetryIndex = 0;
    queueReplayAttempt();
  }

  function queueReplayAttempt() {
    const delay = REPLAY_RETRY_DELAYS[replayRetryIndex];
    replayRetryTimer = window.setTimeout(async () => {
      const foundNew = await replayLatestChainRequest();
      replayRetryIndex += 1;
      if (!foundNew && replayRetryIndex < REPLAY_RETRY_DELAYS.length) {
        queueReplayAttempt();
      }
    }, delay);
  }

  function bindPanelCommands() {
    window.addEventListener('message', (event) => {
      if (event.source !== window) return;
      const data = event.data;
      if (!data || data.source !== 'WM_PAGE_HOOK_CMD') return;
      if (data.payload?.type === 'REPLAY_CHAIN_SINGLE') {
        scheduleReplayAttempts();
      }
    });
  }

  /* ── fetch 补丁 ── */

  function patchFetch() {
    window.fetch = async function patchedFetch(...args) {
      const url = getRequestUrl(args[0]);
      const skillPack = matchSkillPack(url);

      // 技能包接口：转发真实请求拿真实响应，把假数据里的解锁技能
      // 覆盖上去，其余技能（含 image_generation 模板配置）原样保留；
      // 转发/合并失败时回退到纯假数据，保证入口始终可解锁
      if (skillPack) {
        try {
          const realResponse = await nativeFetch(...args);
          const realText = await realResponse.clone().text();
          const merged = mergeSkillPackResponse(
            realText,
            skillPack === 'dola'
              ? dolaSkillPackResponse
              : doubaoSkillPackResponse
          );
          if (merged) {
            return rebuildTextResponse(realResponse, merged);
          }
          console.warn(
            'wm hook skill pack merge failed, fallback to fake data'
          );
        } catch (error) {
          console.warn(
            'wm hook skill pack forward failed, fallback to fake data:',
            error.message || error
          );
        }
        return buildJsonResponse(
          skillPack === 'dola' ? dolaSkillPackResponse : doubaoSkillPackResponse
        );
      }

      const response = await nativeFetch(...args);

      try {
        if (isActionBarConf(url)) {
          const text = await response.clone().text();
          const patched = patchActionBarDuration(text);
          if (patched !== text) {
            return rebuildTextResponse(response, patched);
          }
          return response;
        }

        const source = matchChainSingle(url);
        if (source) {
          const absoluteUrl = parseRequestUrl(url).toString();
          await captureFetchChainRequest(args, source, absoluteUrl);
          const text = await response.clone().text();
          handleChainSingle(text, source);
        }
      } catch (error) {
        console.warn('wm hook fetch failed:', error);
      }

      return response;
    };
  }

  /* ── XHR 补丁 ── */

  function patchXhr() {
    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSetRequestHeader = XMLHttpRequest.prototype.setRequestHeader;
    const originalSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function patchedOpen(method, url, ...rest) {
      const requestUrl = typeof url === 'string' ? url : String(url || '');
      const skillPack = matchSkillPack(requestUrl);
      const isActionBar = isActionBarConf(requestUrl);
      const source = matchChainSingle(requestUrl);

      if (source) {
        // chain/single 请求顺带记下来，供生成完成后重放
        const parsed = parseRequestUrl(requestUrl);
        this.__wmChainSource = source;
        this.__wmChainUrl = parsed ? parsed.toString() : requestUrl;
        this.__wmChainMethod = String(method || 'GET').toUpperCase();
        this.__wmChainHeaders = [];
      }

      if (skillPack || isActionBar || source) {
        // 在 open 阶段抢注 load 监听，保证比页面自己的 onload 先跑，
        // 改写响应才能被页面读到
        this.addEventListener('load', function onLoad() {
          try {
            if (skillPack) {
              // 同样走合并：真实响应为基底覆盖假数据解锁技能，失败回退假数据
              const text = readXhrText(this);
              const merged =
                text == null
                  ? null
                  : mergeSkillPackResponse(
                      text,
                      skillPack === 'dola'
                        ? dolaSkillPackResponse
                        : doubaoSkillPackResponse
                    );
              overrideXhrResponse(
                this,
                merged ||
                  JSON.stringify(
                    skillPack === 'dola'
                      ? dolaSkillPackResponse
                      : doubaoSkillPackResponse
                  )
              );
              return;
            }

            const text = readXhrText(this);
            if (text == null) {
              return;
            }

            if (isActionBar) {
              const patched = patchActionBarDuration(text);
              if (patched !== text) {
                overrideXhrResponse(this, patched);
              }
              return;
            }

            handleChainSingle(text, source);
          } catch (error) {
            console.warn('wm hook xhr failed:', error);
          }
        });
      }

      return originalOpen.call(this, method, url, ...rest);
    };

    XMLHttpRequest.prototype.setRequestHeader = function patchedSetHeader(
      name,
      value
    ) {
      if (Array.isArray(this.__wmChainHeaders)) {
        this.__wmChainHeaders.push([String(name || ''), String(value || '')]);
      }
      return originalSetRequestHeader.call(this, name, value);
    };

    XMLHttpRequest.prototype.send = function patchedSend(body) {
      if (this.__wmChainSource) {
        let bodyText = '';
        if (typeof body === 'string') {
          bodyText = body;
        } else if (body instanceof URLSearchParams) {
          bodyText = body.toString();
        }
        latestChainRequest = {
          source: this.__wmChainSource,
          url: this.__wmChainUrl,
          method: this.__wmChainMethod,
          headers: (this.__wmChainHeaders || []).filter(([name]) =>
            shouldKeepHeader(name)
          ),
          bodyText,
          // XHR 默认不发跨域 cookie，等价 fetch 的 same-origin；
          // 显式开了 withCredentials 才需要 include
          credentials: this.withCredentials ? 'include' : 'same-origin'
        };
      }
      return originalSend.call(this, body);
    };
  }

  function readXhrText(xhr) {
    try {
      if (xhr.responseType === '' || xhr.responseType === 'text') {
        return typeof xhr.responseText === 'string' ? xhr.responseText : null;
      }
      if (xhr.responseType === 'json' && xhr.response) {
        return JSON.stringify(xhr.response);
      }
    } catch {
      return null;
    }
    return null;
  }

  function overrideXhrResponse(xhr, text) {
    let parsedJson = null;
    Object.defineProperty(xhr, 'responseText', {
      configurable: true,
      get: () => text
    });
    Object.defineProperty(xhr, 'response', {
      configurable: true,
      get: () => {
        if (xhr.responseType !== 'json') {
          return text;
        }
        if (parsedJson === null) {
          try {
            parsedJson = JSON.parse(text);
          } catch {
            parsedJson = undefined;
          }
        }
        return parsedJson;
      }
    });
  }

  /* ── 技能包响应合并 ──
     真实响应为基底，假数据 data 按技能 key 浅覆盖：
     deep_search / video_generation 用假数据解锁版，其余技能
     （image_generation 等）原样保留，避免生图入口/模板列表缺失 */

  function mergeSkillPackResponse(realText, fakePack) {
    try {
      const realJson = JSON.parse(realText);
      if (realJson == null || typeof realJson !== 'object') {
        return null;
      }
      const fakeData = fakePack && fakePack.data;
      if (fakeData != null && typeof fakeData === 'object') {
        const baseData = realJson.data;
        realJson.data =
          baseData != null && typeof baseData === 'object'
            ? { ...baseData, ...fakeData }
            : { ...fakeData };
      }
      return JSON.stringify(realJson);
    } catch {
      return null;
    }
  }

  /* ── 响应改写：时长选项注入 15s ── */

  function buildJsonResponse(data) {
    return new Response(JSON.stringify(data), {
      status: 200,
      statusText: 'OK',
      headers: { 'content-type': 'application/json; charset=utf-8' }
    });
  }

  function rebuildTextResponse(response, text) {
    const headers = new Headers(response.headers);
    // 改写完必须摘掉 content-encoding / content-length，
    // 否则页面拿着 gzip 头对着明文 JSON 解析会炸
    headers.delete('content-encoding');
    headers.delete('content-length');
    if (!headers.has('content-type')) {
      headers.set('content-type', 'application/json; charset=utf-8');
    }
    return new Response(text, {
      status: response.status,
      statusText: response.statusText,
      headers
    });
  }

  function patchActionBarDuration(body) {
    try {
      const json = JSON.parse(body);
      const changed = patchNestedJsonStrings(json);
      return changed ? JSON.stringify(json) : body;
    } catch (error) {
      console.warn('patch action bar duration failed:', error.message || error);
      return body;
    }
  }

  function patchNestedJsonStrings(value, seen = new Set()) {
    if (value == null || typeof value !== 'object' || seen.has(value)) {
      return false;
    }

    seen.add(value);
    let changed = false;

    if (Array.isArray(value)) {
      for (const item of value) {
        changed = patchNestedJsonStrings(item, seen) || changed;
      }
      return changed;
    }

    for (const key of Object.keys(value)) {
      const child = value[key];
      if (typeof child === 'string') {
        const patchedString = patchJsonStringDuration(child);
        if (patchedString !== child) {
          value[key] = patchedString;
          changed = true;
        }
      } else {
        changed = patchNestedJsonStrings(child, seen) || changed;
      }
    }

    return changed;
  }

  function patchJsonStringDuration(text) {
    if (!text || (!text.includes('时长') && !text.includes('鏃堕暱'))) {
      return text;
    }

    try {
      const json = JSON.parse(text);
      const changed = patchDurationSelector(json);
      return changed ? JSON.stringify(json) : text;
    } catch {
      return text;
    }
  }

  function patchDurationSelector(value, seen = new Set()) {
    if (value == null || typeof value !== 'object' || seen.has(value)) {
      return false;
    }

    seen.add(value);
    let changed = false;

    if (Array.isArray(value)) {
      for (const item of value) {
        changed = patchDurationSelector(item, seen) || changed;
      }
      return changed;
    }

    if (
      (value.label === '时长' || value.label === '鏃堕暱') &&
      Array.isArray(value.option_list)
    ) {
      const has15s = value.option_list.some(
        (option) => option && option.option_key === '15'
      );
      if (!has15s) {
        const tenSecondIndex = value.option_list.findIndex(
          (option) => option && option.option_key === '10'
        );
        const insertIndex =
          tenSecondIndex >= 0 ? tenSecondIndex + 1 : value.option_list.length;
        value.option_list.splice(
          insertIndex,
          0,
          createFifteenSecondOption(value.option_list)
        );
        changed = true;
      }
    }

    for (const key of Object.keys(value)) {
      const child = value[key];
      if (typeof child === 'string') {
        const patchedString = patchJsonStringDuration(child);
        if (patchedString !== child) {
          value[key] = patchedString;
          changed = true;
        }
      } else {
        changed = patchDurationSelector(child, seen) || changed;
      }
    }

    return changed;
  }

  function createFifteenSecondOption(optionList) {
    const maxId = optionList.reduce((maxValue, option) => {
      const id = Number(option?.id);
      return Number.isFinite(id) ? Math.max(maxValue, id) : maxValue;
    }, 0);

    return {
      id: maxId + 1,
      display_text: '15s',
      message_text: '',
      option_key: '15'
    };
  }

  /* ── 会话响应解析：图片就地提取，豆包视频交给 background 二次解析 ── */

  function handleChainSingle(text, source, isReplay = false) {
    captureCounter += 1;
    const sourceKey = `${source}:${captureCounter}`;
    const items = [];
    const seenUrls = new Set();
    let fallbackApis = [];

    try {
      const json = JSON.parse(text);

      for (const image of findImageOriRawUrls(json)) {
        addItem(items, seenUrls, 'image', image.url, image.thumb);
      }

      if (source === 'doubao') {
        // fallback_api 在跨域 CDN 上，页面里直接请求会被 CORS 拦，
        // 交给有 host_permissions 的 background 去取再解码
        fallbackApis = findDoubaoFallbackApis(json, text);
      } else {
        for (const encodedUrl of findDolaEncodedVideoUrls(json)) {
          addItem(items, seenUrls, 'video', decodeBase64Url(encodedUrl));
        }
      }
    } catch (error) {
      console.warn(`${source} chain parse failed:`, error.message || error);
    }

    // 资源指纹：同一批资源反复重放时用来识别「有没有新货」
    const signature = items
      .map((item) => item.url)
      .concat(fallbackApis)
      .sort()
      .join('|');

    if (isReplay) {
      // 重放没抓到新东西时保持面板原样，等下一次重试，
      // 不能用空结果把用户已有列表刷掉
      if (!items.length && !fallbackApis.length) return false;
      if (signature === lastDeliveredSignature) return false;
    }
    lastDeliveredSignature = signature;

    if (items.length || fallbackApis.length) {
      postToPanel({ type: 'MEDIA_FOUND', sourceKey, items, fallbackApis });
    } else {
      postToPanel({ type: 'MEDIA_STATUS', sourceKey, code: 'empty' });
    }

    console.debug(
      `[wm-hook] ${source} chain/single #${captureCounter}:`,
      `items=${items.length}`,
      `fallbackApis=${fallbackApis.length}`
    );
    return true;
  }

  function postToPanel(payload) {
    window.postMessage(
      { source: HOOK_MESSAGE_SOURCE, payload },
      window.location.origin
    );
  }

  function findImageOriRawUrls(value) {
    const images = [];
    walkJsonAndStrings(value, (node) => {
      if (node && typeof node === 'object' && !Array.isArray(node)) {
        const image = node.image_ori_raw;
        if (image && typeof image === 'object' && isHttpUrl(image.url)) {
          images.push({ url: image.url, thumb: findSiblingThumbUrl(node) });
        }
      }
    });
    return images;
  }

  function findSiblingThumbUrl(node) {
    for (const key of THUMB_FIELD_KEYS) {
      const candidate = node[key];
      if (
        candidate &&
        typeof candidate === 'object' &&
        isHttpUrl(candidate.url)
      ) {
        return candidate.url;
      }
      if (typeof candidate === 'string' && isHttpUrl(candidate)) {
        return candidate;
      }
    }
    return '';
  }

  function findDoubaoFallbackApis(json, rawBody) {
    const apis = new Set();

    for (const value of findValuesByKey(json, 'fallback_api')) {
      addFallbackApi(apis, value);
    }

    // fallback_api 常藏在转义的字符串化 JSON 里，正则兜底再捞一遍
    const patterns = [
      /fallback_api\\":\\"(.*?)\\"/g,
      /"fallback_api"\s*:\s*"([^"]+)"/g
    ];

    for (const pattern of patterns) {
      let match = pattern.exec(rawBody);
      while (match) {
        addFallbackApi(apis, decodeJsonEscapedFragment(match[1]));
        match = pattern.exec(rawBody);
      }
    }

    return Array.from(apis);
  }

  function addFallbackApi(apis, value) {
    if (typeof value !== 'string' || !value) {
      return;
    }

    const url = decodeJsonEscapedFragment(value);
    if (isHttpUrl(url)) {
      apis.add(url);
    }
  }

  function decodeJsonEscapedFragment(value) {
    let text = value;
    for (let index = 0; index < 3; index += 1) {
      try {
        const decoded = JSON.parse(`"${text.replace(/"/g, '\\"')}"`);
        if (decoded === text) {
          break;
        }
        text = decoded;
      } catch {
        break;
      }
    }
    return text.replace(/\\u0026/g, '&').replace(/\\\//g, '/');
  }

  function findDolaEncodedVideoUrls(json) {
    const values = [];
    for (const value of findValuesByKey(json, 'man_url')) {
      values.push(value);
    }
    for (const value of findValuesByKey(json, 'main_url')) {
      values.push(value);
    }
    return values;
  }

  function findValuesByKey(value, targetKey) {
    const values = [];
    walkJsonAndStrings(value, (node) => {
      if (!node || typeof node !== 'object' || Array.isArray(node)) {
        return;
      }
      if (Object.prototype.hasOwnProperty.call(node, targetKey)) {
        values.push(node[targetKey]);
      }
    });
    return values;
  }

  function walkJsonAndStrings(value, visitor, seen = new Set()) {
    if (value == null) {
      return;
    }

    if (typeof value === 'string') {
      const parsed = parseJsonString(value);
      if (parsed !== null) {
        walkJsonAndStrings(parsed, visitor, seen);
      }
      return;
    }

    if (typeof value !== 'object' || seen.has(value)) {
      return;
    }

    seen.add(value);
    visitor(value);

    if (Array.isArray(value)) {
      for (const item of value) {
        walkJsonAndStrings(item, visitor, seen);
      }
      return;
    }

    for (const key of Object.keys(value)) {
      walkJsonAndStrings(value[key], visitor, seen);
    }
  }

  function parseJsonString(text) {
    const trimmed = text.trim();
    if (!trimmed || (!trimmed.startsWith('{') && !trimmed.startsWith('['))) {
      return null;
    }

    try {
      return JSON.parse(trimmed);
    } catch {
      return null;
    }
  }

  function addItem(items, seenUrls, type, url, thumb) {
    if (!isHttpUrl(url) || seenUrls.has(url)) {
      return;
    }
    seenUrls.add(url);
    // thumb 是可选的官方缩略图地址，只给列表卡片用；预览/下载始终走原图
    items.push(thumb ? { type, url, thumb } : { type, url });
  }

  function decodeBase64Url(value) {
    if (typeof value !== 'string' || !value) {
      return '';
    }

    if (isHttpUrl(value)) {
      return value;
    }

    try {
      const padded = value
        .replace(/-/g, '+')
        .replace(/_/g, '/')
        .padEnd(Math.ceil(value.length / 4) * 4, '=');
      const binary = atob(padded);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
      }
      const decoded = new TextDecoder().decode(bytes);
      return isHttpUrl(decoded) ? decoded : '';
    } catch {
      return '';
    }
  }

  function isHttpUrl(url) {
    return typeof url === 'string' && /^https?:\/\//i.test(url);
  }

  patchFetch();
  patchXhr();
  bindPanelCommands();
  console.debug('[wm-hook] fetch/xhr patched on', window.location.hostname);
})();
