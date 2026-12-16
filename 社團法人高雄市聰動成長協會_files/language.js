(() => {
  'use strict';
  const root = document.documentElement;
  const bar = document.querySelector('.sa-language-bar');
  // 有整份翻譯網頁（en/ fr/ ja/ es/ zh-CN/）的語言
  const physical = ['zh-TW', 'zh-CN', 'en', 'fr', 'ja', 'es'];
  // 2026/12/17：韓語與東南亞語言，在原本的中文網頁上直接換字（language-more.js）；沒翻到的字先用英文
  const extra = ['ko', 'vi', 'th', 'id', 'ms', 'fil'];
  const extraNames = {ko:'한국어', vi:'Tiếng Việt', th:'ภาษาไทย', id:'Bahasa Indonesia', ms:'Bahasa Melayu', fil:'Filipino'};
  const supported = physical.concat(extra);
  const storageKey = 'smartaction-language';
  const config = window.SmartActionI18n || {};
  const base = new URL(root.dataset.siteRoot || './', location.href);
  const page = root.dataset.pagePath || 'index.html';
  const isVariant = root.dataset.localeVariant === 'true';
  const script = document.currentScript;
  const matchLanguage = tag => {
    const value = String(tag || '').toLowerCase();
    if (/^zh(-|$)/.test(value)) return /hans|cn|sg/.test(value) ? 'zh-CN' : 'zh-TW';
    if (/^(tl|fil)(-|$)/.test(value)) return 'fil';
    if (/^(in|id)(-|$)/.test(value)) return 'id';
    return supported.find(code => value === code || value.startsWith(code + '-')) || null;
  };
  function browserLanguage() {
    const tags = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    for (const tag of tags) {
      const lang = matchLanguage(tag);
      if (lang) return lang;
    }
    // 其他語言的瀏覽器（德、俄…）先給英文；中文瀏覽器維持繁體中文
    return /^zh/i.test(String(tags[0] || '')) || !tags[0] ? 'zh-TW' : 'en';
  }
  function remember(choice) {
    try { localStorage.setItem(storageKey, choice); } catch (_) {}
  }
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch (_) {}
  const query = new URLSearchParams(location.search).get('lang');
  // 2026/12/17：沒選過語言的人，依瀏覽器語言自動切換（以前一律繁體中文）
  const choice = query || saved || 'auto';
  const selected = (isVariant && matchLanguage(root.dataset.pageLocale)) ||
    (choice === 'auto' ? browserLanguage() : matchLanguage(choice)) || 'zh-TW';
  const isExtra = extra.includes(selected);
  const bot = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse|headless/i.test(navigator.userAgent);
  // 第一次來、瀏覽器是英、法、日、西、簡中：直接到那個語言的整份網頁（搜尋引擎不跳）
  if (!isVariant && !query && !saved && !bot && selected !== 'zh-TW' && physical.includes(selected)) {
    const destination = new URL(selected + '/' + page, base);
    destination.hash = location.hash;
    location.replace(destination.href);
    return;
  }
  const english = config.translations?.en || {};
  let dictionary = isExtra ? {} : (config.translations?.[selected] || {});
  const tr = text => Object.prototype.hasOwnProperty.call(dictionary, text) ? dictionary[text]
    : isExtra && Object.prototype.hasOwnProperty.call(english, text) ? english[text] : text;
  window.SmartActionLanguage = {locale:selected, tr, matchLanguage};
  // Match complete, approved text nodes only. Editorial originals and form values stay intact.
  function translatePage() {
    if (selected === 'zh-TW') return;
    const skip = 'script,style,noscript,textarea,input,[contenteditable],[translate="no"],[data-no-translate]';
    const walker = document.createTreeWalker(document, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.nodeValue.trim();
      if (!text || !/[㐀-鿿]/.test(text) || node.parentElement?.closest(skip)) continue;
      const localized = tr(text);
      if (localized !== text) node.nodeValue = node.nodeValue.replace(text, () => localized);
    }
    document.querySelectorAll('[alt],[title],[placeholder],[aria-label]').forEach(el => {
      if (el.closest('[data-no-translate],[translate="no"]')) return;
      for (const attribute of ['alt','title','placeholder','aria-label']) {
        const value = el.getAttribute(attribute);
        if (value && tr(value.trim()) !== value.trim()) el.setAttribute(attribute, tr(value.trim()));
      }
    });
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = tr(meta.content);
  }
  root.lang = selected;
  root.dataset.activeLocale = selected;
  const note = document.querySelector('.sa-locale-note');
  if (note) note.hidden = selected === 'zh-TW';

  // 2026/12/17 郭南宏：上排拿掉橫的語言連結、太極拳模擬、無人機模擬飛行；改放聰動 YouTube 各系列，跟著網站語言換成該語言的播放清單
  const CHANNEL = 'UC864taNLKkkpV4EZQa4KjeA';
  const list = id => 'https://www.youtube.com/playlist?list=' + id;
  const P = {
    taichi: 'PLSFQlDsijCrs',
    edu: {'zh-TW':'PLPtsiDVXRrsU', 'zh-CN':'PLA7i33X7msKs', en:'PLJGiwG3or3fo', th:'PLR4ZzPAxnjgg', vi:'PLWgoXj8YpNz4', fil:'PLWwWVK_8qyEs', id:'PLCtvtS7KyzYA'},
    book: {'zh-TW':'PLQ0VrJEOIXHI', en:'PLFYvxCVngczc', fr:'PLLkd1EAogIMA'},
    film: 'PLON9yAf4tLvM',
    members: 'PLlviprd6kPJWdrQHmKo67J-nlw-XWlrwC'
  };
  const LABELS = {
    'zh-TW': {label:'聰動 YouTube', yt:['聰動太極拳','聰動衛教','聰動說書','聰動電影賞析','會員活動','訂閱頻道'], badge:'英文'},
    'zh-CN': {label:'聪动 YouTube', yt:['聪动太极拳','聪动卫教','聪动说书','聪动电影赏析','会员活动','订阅频道'], badge:'英文'},
    en: {label:'SmartAction YouTube', yt:['Tai Chi','Health Talk','Book Talk','Film Talk','Members','Subscribe'], badge:'Chinese'},
    fr: {label:'SmartAction YouTube', yt:['Tai-chi','Conseils santé','Lectures','Cinéma','Membres','S’abonner'], badge:'anglais'},
    ja: {label:'聰動 YouTube', yt:['太極拳','健康教育','ブックトーク','映画トーク','会員活動','チャンネル登録'], badge:'英語'},
    es: {label:'SmartAction YouTube', yt:['Taichí','Charlas de salud','Charlas de libros','Cine','Socios','Suscribirse'], badge:'inglés'}
  };
  const hl = {'zh-TW':'zh-TW','zh-CN':'zh-CN',en:'en',fr:'fr',ja:'ja',es:'es',ko:'ko',vi:'vi',th:'th',id:'id',ms:'ms',fil:'fil'}[selected] || 'en';
  const zh = selected === 'zh-TW' || selected === 'zh-CN';
  function seriesLinks(names) {
    // 有該語言的清單就用該語言；沒有就用英文版（中文網站用國語版），旁邊標「英文」
    const pick = (map) => {
      if (map[selected]) return [map[selected], ''];
      if (zh) return [map['zh-TW'], ''];
      return [map.en, selected === 'en' ? '' : names.badge];
    };
    const edu = pick(P.edu), book = pick(P.book);
    const items = [
      ['taichi', list(P.taichi), names.yt[0], ''],
      ['edu', list(edu[0]), names.yt[1], edu[1]],
      ['book', list(book[0]), names.yt[2], book[1]]
    ];
    if (zh) items.push(['film', list(P.film), names.yt[3], ''], ['members', list(P.members), names.yt[4], '']);
    items.push(['subscribe', 'https://www.youtube.com/channel/' + CHANNEL + '?sub_confirmation=1', names.yt[5], '']);
    return items;
  }
  function buildYouTubeRow(names) {
    if (!bar) return;
    bar.querySelectorAll('.sa-portal-shortcut,.sa-yt-row').forEach(el => el.remove());
    const nav = document.createElement('nav');
    nav.className = 'sa-yt-row';
    nav.setAttribute('aria-label', names.label);
    nav.dataset.noTranslate = '';
    nav.lang = selected;
    const head = document.createElement('span');
    head.className = 'sa-yt-head';
    head.innerHTML = '<svg viewBox="0 0 28 20" width="22" height="16" aria-hidden="true" focusable="false"><rect width="28" height="20" rx="5" fill="#e62117"/><path d="M11 5.5v9l8-4.5z" fill="#fff"/></svg>';
    head.append(document.createTextNode(names.label));
    nav.append(head);
    for (const [id, href, text, badge] of seriesLinks(names)) {
      const a = document.createElement('a');
      a.className = 'sa-yt-link' + (id === 'subscribe' ? ' sa-yt-sub' : id === 'taichi' ? ' sa-yt-main' : '');
      const url = new URL(href);
      url.searchParams.set('hl', hl);
      a.href = url.href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.dataset.saYt = id;
      a.textContent = text;
      if (badge) {
        const b = document.createElement('small');
        b.textContent = badge;
        a.append(' ', b);
      }
      nav.append(a);
    }
    const links = bar.querySelector('.sa-language-links');
    bar.insertBefore(nav, links || null);
    bar.classList.add('sa-has-yt-row');
  }
  if (bar && !document.getElementById('sa-yt-row-style')) {
    const style = document.createElement('style');
    style.id = 'sa-yt-row-style';
    style.textContent = [
      '.sa-language-bar .sa-language-links{display:none!important}',
      '.sa-language-bar.sa-has-yt-row{flex-wrap:wrap;gap:6px 14px;padding:6px 2.5vw;box-sizing:border-box;min-height:56px}',
      '.sa-yt-row{display:flex;align-items:center;gap:6px 8px;flex-wrap:wrap;min-width:0}',
      '.sa-yt-head{display:inline-flex;align-items:center;gap:6px;font-weight:700;color:#203944;white-space:nowrap}',
      '.sa-language-bar .sa-yt-link{display:inline-flex;align-items:center;gap:4px;min-height:34px;padding:2px 12px;border:1px solid #c9d9e1;border-radius:18px;background:#fff;color:#073f3a;text-decoration:none;font-weight:600;white-space:nowrap;box-sizing:border-box}',
      '.sa-language-bar .sa-yt-link:hover{border-color:#07574f;background:#eef7f5}',
      '.sa-language-bar .sa-yt-main{background:#07574f;border-color:#07574f;color:#fff}',
      '.sa-language-bar .sa-yt-main:hover{background:#033c36;color:#fff}',
      '.sa-language-bar .sa-yt-sub{background:#e62117;border-color:#e62117;color:#fff}',
      '.sa-language-bar .sa-yt-sub:hover{background:#b9130b;color:#fff}',
      '.sa-yt-link small{font-size:11px;font-weight:600;padding:0 5px;border-radius:8px;background:#eef2f4;color:#516772}',
      '.sa-language-bar a:focus-visible,.sa-language-bar select:focus-visible{outline:3px solid #135e98;outline-offset:2px}',
      '@media(max-width:980px){.sa-language-bar.sa-has-yt-row{display:flex;flex-wrap:wrap;padding:6px 12px;gap:6px 8px;font-size:14px}',
      '.sa-language-bar.sa-has-yt-row label{display:none}',
      '.sa-language-bar.sa-has-yt-row select{flex:1 1 140px;max-width:none;min-height:40px;font-size:16px}',
      '.sa-language-bar.sa-has-yt-row .sa-resource-shortcut{flex:0 0 auto;min-height:40px;display:inline-flex;align-items:center}',
      '.sa-yt-row{flex:1 1 100%;flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding-bottom:2px}',
      '.sa-yt-row::-webkit-scrollbar{display:none}',
      '.sa-yt-head{font-size:13px}.sa-language-bar .sa-yt-link{min-height:36px;padding:2px 10px}}',
      '@media(max-height:520px){.sa-language-bar.sa-has-yt-row,.sa-locale-note,.sa-demo-notice{position:relative;top:auto}}'
    ].join('\n');
    document.head.appendChild(style);
  }
  const selector = document.getElementById('sa-language-select');
  function finishSelector(names) {
    if (!selector) return;
    for (const code of extra) {
      if (selector.querySelector('option[value="' + code + '"]')) continue;
      const option = document.createElement('option');
      option.value = code;
      option.textContent = extraNames[code];
      option.lang = code;
      option.dataset.noTranslate = '';
      selector.append(option);
    }
    selector.value = selected;
  }
  if (selector) {
    selector.addEventListener('change', () => {
      const value = selector.value;
      if (value !== 'auto' && !supported.includes(value)) return;
      remember(value);
      const target = value === 'auto' ? browserLanguage() : value;
      const prefix = physical.includes(target) && target !== 'zh-TW' && value !== 'auto' ? target + '/' : '';
      const destination = new URL(prefix + page, base);
      destination.hash = location.hash;
      // Keep the explicit language even when storage is disabled or the link is shared.
      if (!prefix) destination.searchParams.set('lang', value);
      location.assign(destination.href);
    });
  }
  document.querySelectorAll('.sa-language-links a[hreflang]').forEach(link => {
    const value = matchLanguage(link.hreflang);
    if (!value) return;
    if (value === selected) link.setAttribute('aria-current', 'page');
    const destination = new URL(link.href);
    if (value === 'zh-TW') destination.searchParams.set('lang', value);
    link.href = destination.href;
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      remember(value);
      const url = new URL(link.href);
      url.hash = location.hash;
      link.href = url.href;
    });
  });
  if (!isVariant && selected !== 'zh-TW') {
    document.querySelectorAll('a[data-page-target]').forEach(link => {
      if (link.closest('[data-no-translate]')) return;
      const original = new URL(link.href, location.href);
      if (isExtra) {
        // 新語言沒有整份網頁：留在中文網頁，帶上語言
        original.searchParams.set('lang', selected);
        link.href = original.href;
        return;
      }
      const destination = new URL(selected + '/' + link.dataset.pageTarget, base);
      destination.hash = original.hash;
      link.href = destination.href;
    });
  }
  const notice = document.querySelector('.sa-demo-notice');
  const smallHeight = window.matchMedia('(max-height:520px)');
  function positionNavigation() {
    const height = el => !el ? 0 : smallHeight.matches ? Math.max(0, el.getBoundingClientRect().bottom) : el.offsetHeight;
    const barHeight = height(bar);
    const top = smallHeight.matches ? Math.max(barHeight, height(note)) : barHeight + height(note);
    const navTop = smallHeight.matches ? Math.max(top, height(notice)) : top + height(notice);
    root.style.setProperty('--sa-language-height', barHeight + 'px');
    root.style.setProperty('--sa-notice-top', top + 'px');
    root.style.setProperty('--sa-navigation-top', navTop + 'px');
  }
  function start(names) {
    translatePage();
    buildYouTubeRow(names);
    finishSelector(names);
    positionNavigation();
    document.dispatchEvent(new CustomEvent('smartactionlanguage', {detail:{locale:selected}}));
  }
  window.addEventListener('resize', positionNavigation);
  window.addEventListener('scroll', () => { if (smallHeight.matches) positionNavigation(); }, {passive:true});
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(positionNavigation);
    [bar, note, notice].filter(Boolean).forEach(el => observer.observe(el));
  }
  if (isExtra) {
    // 只有選了韓語、東南亞語言才載入這份翻譯
    const fallback = {label:'SmartAction YouTube', yt:LABELS.en.yt, badge:'English'};
    const load = document.createElement('script');
    load.src = new URL('language-more.js?v=20261217', script ? script.src : new URL('社團法人高雄市聰動成長協會_files/', base)).href;
    load.onload = () => {
      const data = (window.SmartActionI18nMore || {})[selected] || {};
      dictionary = data.t || {};
      const ui = data.ui || {};
      start({label: ui.yt_label || fallback.label, yt: ui.yt || fallback.yt, badge: ui.en_badge || fallback.badge});
    };
    load.onerror = () => start(fallback);
    document.head.appendChild(load);
  } else {
    start(LABELS[selected] || LABELS.en);
  }
})();
