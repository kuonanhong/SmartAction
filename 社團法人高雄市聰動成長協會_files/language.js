(() => {
  'use strict';
  const root = document.documentElement;
  const bar = document.querySelector('.sa-language-bar');
  const supported = ['zh-TW', 'zh-CN', 'en', 'fr', 'ja', 'es'];
  const storageKey = 'smartaction-language';
  const config = window.SmartActionI18n || {};
  const base = new URL(root.dataset.siteRoot || './', location.href);
  const page = root.dataset.pagePath || 'index.html';
  const isVariant = root.dataset.localeVariant === 'true';
  const matchLanguage = tag => {
    const value = String(tag || '').toLowerCase();
    if (/^zh(-|$)/.test(value)) return /hans|cn|sg/.test(value) ? 'zh-CN' : 'zh-TW';
    return supported.find(code => value === code || value.startsWith(code + '-')) || null;
  };
  function browserLanguage() {
    for (const tag of navigator.languages || [navigator.language]) {
      const lang = matchLanguage(tag);
      if (lang) return lang;
    }
    return 'zh-TW';
  }
  function remember(choice) {
    try { localStorage.setItem(storageKey, choice); } catch (_) {}
  }
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch (_) {}
  const query = new URLSearchParams(location.search).get('lang');
  const choice = query || saved;
  const selected = (isVariant && matchLanguage(root.dataset.pageLocale)) ||
    (choice === 'auto' ? browserLanguage() : matchLanguage(choice)) || 'zh-TW';
  const dictionary = config.translations?.[selected] || {};
  const tr = text => Object.prototype.hasOwnProperty.call(dictionary, text) ? dictionary[text] : text;
  window.SmartActionLanguage = {locale:selected, tr, matchLanguage};
  // Match complete, approved text nodes only. Editorial originals and form values stay intact.
  if (selected !== 'zh-TW') {
    const skip = 'script,style,noscript,textarea,input,[contenteditable],[translate="no"],[data-no-translate]';
    const walker = document.createTreeWalker(document, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.nodeValue.trim();
      if (!text || !/[\u3400-\u9fff]/.test(text) || node.parentElement?.closest(skip)) continue;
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

  // Preserve existing static links and place the real course next to the two simulators.
  if (bar && !bar.querySelector('[data-sa-shortcut="course"]')) {
    const labels = {
      'zh-TW': ['聰動太極拳', '第五堂課複習', '太極拳模擬', '無人機模擬飛行'],
      'zh-CN': ['聪动太极拳', '第五堂课复习', '太极拳模拟', '无人机模拟飞行'],
      en: ['SmartAction Tai Chi', 'Review lesson 5', 'Tai Chi simulator', 'Drone simulator'],
      fr: ['Tai-chi SmartAction', 'Revoir le cours 5', 'Simulateur de tai-chi', 'Simulateur de drone'],
      ja: ['聰動太極拳', '第5回の復習', '太極拳シミュレーター', 'ドローン飛行体験'],
      es: ['Taichí SmartAction', 'Repasar la quinta clase', 'Simulador de taichí', 'Simulador de dron']
    }[selected];
    const course = 'https://kuonanhong.github.io/taichi/community/taichi/lesson5/';
    const simulation = new URL(location.protocol === 'file:' ? 'taichi/index.html' : 'taichi/', base);
    const links = [
      ['course', course, labels[0]],
      ['taichi', simulation.href, labels[2]],
      ['aero', 'https://kuonanhong.github.io/AERO_Explorer/', labels[3]]
    ];
    const before = bar.querySelector('.sa-language-links');
    for (const [id, href, text] of links) {
      if (bar.querySelector('[data-sa-shortcut="' + id + '"]')) continue;
      const link = document.createElement('a');
      link.className = 'sa-resource-shortcut sa-portal-shortcut';
      link.href = href;
      link.textContent = text;
      link.lang = selected;
      link.dataset.saShortcut = id;
      link.dataset.noTranslate = '';
      if (id === 'course') {
        link.title = labels[1];
        link.setAttribute('aria-label', text + ' · ' + labels[1]);
        const icon = document.createElementNS('http://www.w3.org/2000/svg','svg');
        icon.setAttribute('viewBox', '0 0 32 32');
        icon.setAttribute('width', '24');
        icon.setAttribute('height', '24');
        icon.setAttribute('aria-hidden', 'true');
        icon.setAttribute('focusable', 'false');
        icon.innerHTML = '<circle cx="16" cy="16" r="15" fill="#fff"/>' +
          '<path d="M16 2a14 14 0 0 1 0 28a7 7 0 0 1 0-14a7 7 0 0 0 0-14Z" fill="#07574f"/>' +
          '<circle cx="16" cy="9" r="2.5" fill="#07574f"/><circle cx="16" cy="23" r="2.5" fill="#fff"/>';
        link.prepend(icon);
      }
      bar.insertBefore(link, before);
    }
    bar.classList.add('sa-has-portal-shortcuts');
    const style = document.createElement('style');
    style.id = 'sa-portal-shortcut-style';
    style.textContent = [
      '.sa-language-bar.sa-has-portal-shortcuts{min-height:56px;flex-wrap:wrap;gap:4px clamp(10px,1vw,16px);padding:6px 2.5vw;box-sizing:border-box}',
      '.sa-language-bar.sa-has-portal-shortcuts .sa-resource-shortcut{display:inline-flex;align-items:center;justify-content:center;min-width:0;min-height:36px;max-width:none;line-height:1.25;text-align:center;text-underline-offset:3px;word-break:normal;overflow-wrap:anywhere}',
      '.sa-language-bar.sa-has-portal-shortcuts a[data-sa-shortcut="course"]{gap:6px;padding:3px 12px;border-radius:24px;background:#07574f;color:white;text-decoration:none;font-weight:700;box-sizing:border-box}',
      '.sa-language-bar.sa-has-portal-shortcuts a[data-sa-shortcut="course"]:hover{background:#033c36}',
      '.sa-language-bar.sa-has-portal-shortcuts a[data-sa-shortcut="course"] svg{flex:0 0 24px;display:block}',
      '.sa-language-bar.sa-has-portal-shortcuts a:focus-visible,.sa-language-bar.sa-has-portal-shortcuts select:focus-visible{outline:3px solid #135e98;outline-offset:2px}',
      '.sa-language-links a[aria-current="page"]{font-weight:800;color:#073f3a;text-decoration-thickness:2px}',
      '@media(max-width:1200px){.sa-language-bar.sa-has-portal-shortcuts .sa-language-links,.sa-language-bar.sa-has-portal-shortcuts label{display:none}}',
      '@media(max-width:980px){.sa-language-bar.sa-has-portal-shortcuts{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px 6px;padding:6px 12px;font-size:14px}',
      '.sa-language-bar.sa-has-portal-shortcuts select{grid-area:1/1/2/4;width:100%;max-width:none;min-width:0;min-height:40px;font-size:16px;box-sizing:border-box}',
      '.sa-language-bar.sa-has-portal-shortcuts a[data-sa-shortcut="course"]{grid-area:1/4/2/7;min-height:40px;padding-inline:6px}',
      '.sa-language-bar.sa-has-portal-shortcuts .sa-resource-shortcut{grid-column:span 2;min-height:40px}}',
      '@media(max-height:520px){.sa-language-bar.sa-has-portal-shortcuts,.sa-locale-note,.sa-demo-notice{position:relative;top:auto}}'
    ].join('\n');
    document.head.appendChild(style);
  }
  const selector = document.getElementById('sa-language-select');
  if (selector) {
    selector.value = selected;
    selector.addEventListener('change', () => {
      const value = selector.value;
      if (value !== 'auto' && !supported.includes(value)) return;
      remember(value);
      const prefix = value === 'zh-TW' || value === 'auto' ? '' : value + '/';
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
  positionNavigation();
  window.addEventListener('resize', positionNavigation);
  window.addEventListener('scroll', () => { if (smallHeight.matches) positionNavigation(); }, {passive:true});
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(positionNavigation);
    [bar, note, notice].filter(Boolean).forEach(el => observer.observe(el));
  }
  document.dispatchEvent(new CustomEvent('smartactionlanguage', {detail:{locale:selected}}));
})();
