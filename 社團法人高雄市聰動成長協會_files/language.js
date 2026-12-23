(() => {
  'use strict';
  const root = document.documentElement;
  const bar = document.querySelector('.sa-language-bar');
  // 有整份翻譯網頁（en/ fr/ ja/ es/ zh-CN/；12/17 起台語 nan/、客語 hak/）的語言
  const physical = ['zh-TW', 'zh-CN', 'en', 'fr', 'ja', 'es', 'nan', 'hak'];
  // 2026/12/17：韓語與東南亞語言，在原本的中文網頁上直接換字（language-more.js）；沒翻到的字先用英文
  const extra = ['ko', 'vi', 'th', 'id', 'ms', 'fil'];
  const extraNames = {ko:'한국어', vi:'Tiếng Việt', th:'ภาษาไทย', id:'Bahasa Indonesia', ms:'Bahasa Melayu', fil:'Filipino'};
  // 2026/12/17 03:10 郭南宏：台灣地區可選國語、台語、客語 → YouTube 那排換成台語版／客語版播放清單；
  // 03:20「全站完整翻譯…先做臺語、客語」→ 台語 nan/、客語 hak/ 整份網頁（台語漢字、客語漢字，AI 初稿）
  const local = ['nan', 'hak'];
  const localNames = {nan:'台語', hak:'客語'};
  const supported = physical.concat(extra, local);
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
    if (/^nan(-|$)/.test(value)) return 'nan';
    if (/^hak(-|$)/.test(value)) return 'hak';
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
  const isLocal = local.includes(selected);
  const bot = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse|headless/i.test(navigator.userAgent);
  // 第一次來、瀏覽器是英、法、日、西、簡中：直接到那個語言的整份網頁（搜尋引擎不跳）
  if (!isVariant && !query && !saved && !bot && selected !== 'zh-TW' && physical.includes(selected)) {
    const destination = new URL(selected + '/' + page, base);
    destination.hash = location.hash;
    location.replace(destination.href);
    return;
  }
  // 2026/12/22 郭南宏「官網開得慢、語言選單要 10 種以上」：翻譯拆成每個語言一個檔（language-data-<語言>.js），
  // 只載入要用的那一份；繁體中文、台語、客語不用載入，韓語與東南亞語言載入英文那份當備用
  const DATA_V = /*SA_DATA_V*/{"en":"9ac2801751","es":"eb75073736","fr":"10552fdb99","ja":"720fd34890","zh-CN":"eeef6e367a"}/*SA_DATA_V_END*/;
  const dicts = () => (window.SmartActionI18n && window.SmartActionI18n.translations) || config.translations || {};
  const dataLang = isExtra ? 'en' : (selected !== 'zh-TW' && !isLocal && physical.includes(selected) ? selected : '');
  let english = dicts().en || {};
  let dictionary = isExtra ? {} : (dicts()[selected] || {});
  const tr = text => Object.prototype.hasOwnProperty.call(dictionary, text) ? dictionary[text]
    : isExtra && Object.prototype.hasOwnProperty.call(english, text) ? english[text] : text;
  window.SmartActionLanguage = {locale:selected, tr, matchLanguage};
  // Match complete, approved text nodes only. Editorial originals and form values stay intact.
  function translatePage() {
    if (selected === 'zh-TW' || isLocal) return;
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
  if (!isVariant) root.lang = isLocal ? 'zh-TW' : selected;
  root.dataset.activeLocale = selected;
  const note = document.querySelector('.sa-locale-note');
  if (note) {
    note.hidden = selected === 'zh-TW';
    if (isLocal && !isVariant) note.textContent = selected === 'nan' ? '網頁文字是國語；上面「聰動 YouTube」的衛教、說書、電影賞析換成台語版。' : '網頁文字是國語；上面「聰動 YouTube」的衛教、說書、電影賞析換成客語版。';
  }

  // 2026/12/17 郭南宏：上排拿掉橫的語言連結、太極拳模擬、無人機模擬飛行；改放聰動 YouTube 各系列，跟著網站語言換成該語言的播放清單
  const CHANNEL = 'UC864taNLKkkpV4EZQa4KjeA';
  const list = id => 'https://www.youtube.com/playlist?list=' + id;
  // 2026/12/21 郭南宏：多國語系的聰動太極、衛教、說書、電影賞析都放進上排，跟著網站語言換成該語言的播放清單；
  // 下面這段清單由 Mac〈聰動官網搬到GitHub/官網YouTube上排_每日更新/更新官網YouTube上排.command〉自動更新（掃 YouTube 上傳紀錄裡的播放清單），每次 YouTube 排隊上傳跑完會自動執行。
  // 格式：系列 → {語言代碼: 播放清單ID}；沒有該語言的清單時：中文網頁用國語版，其他語言先用英語版（標「英文」），沒有英語版再用國語版（標「中文」）。
  const P = /*SA_YT_LISTS_BEGIN*/{"taichi":{"zh-TW":"PLSFQlDsijCrs"},"edu":{"zh-TW":"PLPtsiDVXRrsU","nan":"PLCLdHccq6p2M","hak":"PLHP5wbUS3MU8","zh-CN":"PLA7i33X7msKs","en":"PLJGiwG3or3fo","th":"PLR4ZzPAxnjgg","vi":"PLWgoXj8YpNz4","fil":"PLWwWVK_8qyEs","id":"PLCtvtS7KyzYA"},"book":{"zh-TW":"PLQ0VrJEOIXHI","nan":"PLKxAlap7cJ54","hak":"PLK5lTb1pkVNY","en":"PLFYvxCVngczc","fr":"PLLkd1EAogIMA"},"film":{"zh-TW":"PLON9yAf4tLvM","nan":"PLBvSrkT1ZEww","hak":"PLaZR8dUSPxJI","en":"PLEDaqsDPtaMk","zh-CN":"PLJGuQwZmnEzs","ja":"PLTyMvaMZWd9M","ko":"PLItdwEIA9FfU","fr":"PLSWm778_NQKA","es":"PLXJfYB9bse-s","vi":"PLGw8FX2Fe8M4","th":"PLfvSFgukPN_I","id":"PLcInplKBSeNM","ms":"PLBqAtGfkEWOw","fil":"PLEAsKAWv0Txw"},"members":"PLlviprd6kPJWdrQHmKo67J-nlw-XWlrwC","updated":"2026-12-21"}/*SA_YT_LISTS_END*/;
  const LABELS = {
    'zh-TW': {label:'聰動 YouTube', yt:['聰動太極拳','聰動衛教','聰動說書','聰動電影賞析','會員活動','訂閱頻道'], badge:'英文'},
    nan: {label:'聰動 YouTube（台語）', yt:['聰動太極拳','聰動衛教 台語','聰動說書 台語','聰動電影賞析 台語','會員活動','訂閱頻道'], badge:'英文'},
    hak: {label:'聰動 YouTube（客語）', yt:['聰動太極拳','聰動衛教 客語','聰動說書 客語','聰動電影賞析 客語','會員活動','訂閱頻道'], badge:'英文'},
    'zh-CN': {label:'聪动 YouTube', yt:['聪动太极拳','聪动卫教','聪动说书','聪动电影赏析','会员活动','订阅频道'], badge:'英文'},
    en: {label:'SmartAction YouTube', yt:['Tai Chi','Health Talk','Book Talk','Film Talk','Members','Subscribe'], badge:'Chinese'},
    fr: {label:'SmartAction YouTube', yt:['Tai-chi','Conseils santé','Lectures','Cinéma','Membres','S’abonner'], badge:'anglais'},
    ja: {label:'聰動 YouTube', yt:['太極拳','健康教育','ブックトーク','映画トーク','会員活動','チャンネル登録'], badge:'英語'},
    es: {label:'SmartAction YouTube', yt:['Taichí','Charlas de salud','Charlas de libros','Cine','Socios','Suscribirse'], badge:'inglés'}
  };
  // 沒有該語言、也沒有英語版時，改用國語版，旁邊標「中文」
  const ZH_BADGE = {en:'Chinese', fr:'chinois', ja:'中国語', es:'chino', ko:'중국어', vi:'tiếng Trung', th:'จีน', id:'Mandarin', ms:'Cina', fil:'Chinese'};
  const FOLLOW = {
    'zh-TW': ['加入 LINE 小聰', '聰動 Facebook'], nan: ['加入 LINE 小聰', '聰動 Facebook'], hak: ['加入 LINE 小聰', '聰動 Facebook'],
    'zh-CN': ['加入 LINE 小聪', '聪动 Facebook'], en: ['Add us on LINE', 'Facebook'], fr: ['Nous ajouter sur LINE', 'Facebook'],
    ja: ['LINE で友だち追加', 'Facebook'], es: ['Agréganos en LINE', 'Facebook'], ko: ['LINE 친구 추가', 'Facebook'],
    vi: ['Kết bạn LINE', 'Facebook'], th: ['เพิ่มเพื่อน LINE', 'Facebook'], id: ['Tambah teman LINE', 'Facebook'],
    ms: ['Tambah rakan LINE', 'Facebook'], fil: ['I-add kami sa LINE', 'Facebook']
  };
  const hl = {'zh-TW':'zh-TW',nan:'zh-TW',hak:'zh-TW','zh-CN':'zh-CN',en:'en',fr:'fr',ja:'ja',es:'es',ko:'ko',vi:'vi',th:'th',id:'id',ms:'ms',fil:'fil'}[selected] || 'en';
  const zh = selected === 'zh-TW' || selected === 'zh-CN' || isLocal;
  function seriesLinks(names) {
    // 有該語言的清單就用該語言；沒有：中文網頁用國語版，其他語言用英語版（標「英文」），再沒有就用國語版（標「中文」）
    const pick = (map) => {
      if (typeof map === 'string') return [map, ''];
      if (map[selected]) return [map[selected], ''];
      if (zh && map['zh-TW']) return [map['zh-TW'], ''];
      if (map.en) return [map.en, selected === 'en' ? '' : names.badge];
      return [map['zh-TW'], ZH_BADGE[selected] || 'Chinese'];
    };
    const taichi = pick(P.taichi), edu = pick(P.edu), book = pick(P.book), film = pick(P.film);
    if (taichi[0] === P.taichi['zh-TW']) taichi[1] = ''; // 太極拳以動作為主，國語版不另標「中文」
    const items = [
      ['taichi', list(taichi[0]), names.yt[0], taichi[1]],
      ['edu', list(edu[0]), names.yt[1], edu[1]],
      ['book', list(book[0]), names.yt[2], book[1]],
      ['film', list(film[0]), names.yt[3], film[1]]
    ];
    if (zh) items.push(['members', list(P.members), names.yt[4], '']);
    items.push(['subscribe', 'https://www.youtube.com/channel/' + CHANNEL + '?sub_confirmation=1', names.yt[5], '']);
    // 2026/12/17 04:03 郭南宏：除了訂閱 YouTube，也加「加入 LINE 官方帳號（小聰）」「看聰動 Facebook」
    const f = FOLLOW[selected] || FOLLOW.en;
    items.push(['line', 'https://line.me/R/ti/p/%40smartaction', f[0], ''], ['facebook', 'https://www.facebook.com/smartaction.KS/', f[1], '']);
    return items;
  }
  function buildYouTubeRow(names) {
    if (!bar) return;
    bar.querySelectorAll('.sa-portal-shortcut,.sa-yt-row').forEach(el => el.remove());
    const nav = document.createElement('nav');
    nav.className = 'sa-yt-row';
    nav.setAttribute('aria-label', names.label);
    nav.dataset.noTranslate = '';
    nav.setAttribute('translate', 'no');
    nav.classList.add('notranslate');
    nav.lang = selected;
    const head = document.createElement('span');
    head.className = 'sa-yt-head';
    head.innerHTML = '<svg viewBox="0 0 28 20" width="22" height="16" aria-hidden="true" focusable="false"><rect width="28" height="20" rx="5" fill="#e62117"/><path d="M11 5.5v9l8-4.5z" fill="#fff"/></svg>';
    head.append(document.createTextNode(names.label));
    nav.append(head);
    for (const [id, href, text, badge] of seriesLinks(names)) {
      const a = document.createElement('a');
      a.className = 'sa-yt-link' + (id === 'subscribe' ? ' sa-yt-sub' : id === 'taichi' ? ' sa-yt-main' : id === 'line' ? ' sa-yt-line' : id === 'facebook' ? ' sa-yt-fb' : '');
      const url = new URL(href);
      if (url.hostname.endsWith('youtube.com')) url.searchParams.set('hl', hl);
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
      '.sa-language-bar .sa-yt-line{background:#06c755;border-color:#06c755;color:#fff}',
      '.sa-language-bar .sa-yt-line:hover{background:#05a647;color:#fff}',
      '.sa-language-bar .sa-yt-fb{background:#1877f2;border-color:#1877f2;color:#fff}',
      '.sa-language-bar .sa-yt-fb:hover{background:#0f5fc7;color:#fff}',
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
  // 2026/12/17 04:06 郭南宏：捐款區的綠界捐款教學影片，跟著網站語言換（國語／台語／客語；其他語言用英語版）
  const ECPAY = {'zh-TW':'9cs-1VsEzRE', 'zh-CN':'9cs-1VsEzRE', nan:'23ZwZdzzwSQ', hak:'z8wsIwd-_zs', en:'x6x2kk8S0Zs'};
  const ECPAY_TEXT = {
    nan: ['綠界線上捐款教學影片（台語）', '用台語教你手機捐款', '其他語言：'],
    hak: ['綠界線上捐款教學影片（客語）', '用客語教你手機捐款', '其他語言：'],
    ko: ['동영상: ECPay 온라인 기부 방법', '휴대폰으로 차근차근 (영어)', '다른 언어:'],
    vi: ['Video: cách quyên góp trực tuyến (ECPay)', 'Từng bước trên điện thoại (tiếng Anh)', 'Ngôn ngữ khác:'],
    th: ['วิดีโอ: วิธีบริจาคออนไลน์ (ECPay)', 'ทีละขั้นตอนบนมือถือ (ภาษาอังกฤษ)', 'ภาษาอื่น:'],
    id: ['Video: cara berdonasi online (ECPay)', 'Langkah demi langkah di ponsel (bahasa Inggris)', 'Bahasa lain:'],
    ms: ['Video: cara menderma dalam talian (ECPay)', 'Langkah demi langkah di telefon (bahasa Inggeris)', 'Bahasa lain:'],
    fil: ['Video: paano mag-donate online (ECPay)', 'Hakbang-hakbang sa telepono (Ingles)', 'Ibang wika:']
  };
  document.querySelectorAll('.sa-ecpay-video').forEach(box => {
    const id = ECPAY[selected] || ECPAY.en;
    const main = box.querySelector('[data-sa-ecpay="main"]');
    if (main) main.href = 'https://youtu.be/' + id;
    const t = ECPAY_TEXT[selected];
    if (t) {
      const set = (k, v) => { const el = box.querySelector('[data-sa-ecpay="' + k + '"]'); if (el) el.textContent = v; };
      set('title', t[0]); set('sub', t[1]); set('others', t[2]);
    }
  });
  const selector = document.getElementById('sa-language-select');
  function finishSelector(names) {
    if (!selector) return;
    // 語言名稱不讓 Chrome 的「翻譯這個網頁」改掉（12/17 郭南宏的 Chrome 把「한국어」翻成「家」）
    selector.setAttribute('translate', 'no');
    selector.classList.add('notranslate');
    const zhOption = selector.querySelector('option[value="zh-TW"]');
    if (zhOption) zhOption.textContent = '繁體中文（國語）';
    for (const code of local.slice().reverse()) {
      if (selector.querySelector('option[value="' + code + '"]') || !zhOption) continue;
      const option = document.createElement('option');
      option.value = code;
      option.textContent = localNames[code];
      option.lang = 'zh-TW';
      option.dataset.noTranslate = '';
      zhOption.after(option);
    }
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
      const prefix = physical.includes(target) && target !== 'zh-TW' && value !== 'auto' ? target + '/' : '';  // 韓語、東南亞語言在中文網頁上換字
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
        // 韓語、東南亞語言還沒有整份網頁：留在中文網頁，帶上語言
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
  const scriptBase = script ? script.src : new URL('社團法人高雄市聰動成長協會_files/', base).href;
  const loadScript = name => new Promise(resolve => {
    const el = document.createElement('script');
    el.src = new URL(name, scriptBase).href;
    el.onload = () => resolve(true);
    el.onerror = () => resolve(false);
    document.head.appendChild(el);
  });
  const waits = [];
  if (dataLang && !dicts()[dataLang]) waits.push(loadScript('language-data-' + dataLang + '.js?v=' + (DATA_V[dataLang] || '1')));
  // 只有選了韓語、東南亞語言才載入這份翻譯
  if (isExtra) waits.push(loadScript('language-more.js?v=20261217'));
  if (!waits.length) {
    start(LABELS[selected] || LABELS.en);
  } else {
    Promise.all(waits).then(() => {
      english = dicts().en || {};
      if (isExtra) {
        const fallback = {label:'SmartAction YouTube', yt:LABELS.en.yt, badge:'English'};
        const data = (window.SmartActionI18nMore || {})[selected] || {};
        dictionary = data.t || {};
        const ui = data.ui || {};
        start(data.t ? {label: ui.yt_label || fallback.label, yt: ui.yt || fallback.yt, badge: ui.en_badge || fallback.badge} : fallback);
      } else {
        dictionary = dicts()[selected] || {};
        start(LABELS[selected] || LABELS.en);
      }
    });
  }
})();
