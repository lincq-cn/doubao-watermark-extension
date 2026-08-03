/* eslint-env browser */
/* 多语言注入：读取 ?lang=xx，替换 [data-i18n] 文案并处理 RTL */
(function () {
  const params = new URLSearchParams(window.location.search);
  const wanted = params.get('lang') || 'zh_CN';
  const locale = window.I18N_STRINGS[wanted] ? wanted : 'zh_CN';
  const dict = Object.assign(
    {},
    window.I18N_STRINGS.zh_CN,
    window.I18N_STRINGS[locale]
  );

  const root = document.documentElement;
  root.lang = locale;
  root.dir = locale === 'ar' ? 'rtl' : 'ltr';

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const text = dict[el.dataset.i18n];
    if (text) el.textContent = text;
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const html = dict[el.dataset.i18nHtml];
    if (html) el.innerHTML = html;
  });
})();
