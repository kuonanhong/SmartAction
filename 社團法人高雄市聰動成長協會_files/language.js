(() => {
  'use strict';
  const root = document.documentElement;
  const bar = document.querySelector('.sa-language-bar');
  // 有整份翻譯網頁（en/ fr/ ja/ es/ zh-CN/；12/17 起台語 nan/、客語 hak/）的語言
  const physical = ['zh-TW', 'zh-CN', 'en', 'fr', 'ja', 'es', 'nan', 'hak'];
  // 2026/12/17：韓語與東南亞語言，在原本的中文網頁上直接換字（language-more.js）；沒翻到的字先用英文
  const extra = ['ko', 'vi', 'th', 'id', 'ms', 'fil', 'de', 'pt', 'it', 'ru', 'hi', 'tr', 'ar', 'bn', 'ur', 'fa', 'sw', 'pl', 'uk', 'nl', 'ta', 'te', 'mr', 'gu', 'pa', 'my', 'ha'];
  const extraNames = {ko:'한국어', vi:'Tiếng Việt', th:'ภาษาไทย', id:'Bahasa Indonesia', ms:'Bahasa Melayu', fil:'Filipino', de:'Deutsch', pt:'Português', it:'Italiano', ru:'Русский', hi:'हिन्दी', tr:'Türkçe', ar:'العربية', bn:'বাংলা', ur:'اردو', fa:'فارسی', sw:'Kiswahili', pl:'Polski', uk:'Українська', nl:'Nederlands', ta:'தமிழ்', te:'తెలుగు', mr:'मराठी', gu:'ગુજરાતી', pa:'ਪੰਜਾਬੀ', my:'မြန်မာ', ha:'Hausa'};
  // 2026/12/27 郭南宏「繼續翻譯 更多外國語系 聰動官網 到 ~35種」→ 第二批加泰米爾、泰盧固、馬拉地、古吉拉特、旁遮普、緬甸、豪薩語（language-more-<語言>.js）
  // 2026/12/27 郭南宏「繼續翻譯 更多外國語系 聰動官網 到 ~35種」→ 加波斯、史瓦希里、波蘭、烏克蘭、荷蘭語（language-more-<語言>.js；波斯文由右往左）
  // 2026/12/24 郭南宏「先加第一批「阿拉伯文、孟加拉文、烏爾都文」」→ 加阿拉伯、孟加拉、烏爾都語（language-more-<語言>.js；阿拉伯、烏爾都文由右往左）
  // 2026/12/23 郭南宏「官網外國語言數目還這麼少？請再增加5個以上」→ 加德、葡、義、俄、印地、土耳其語（language-more-<語言>.js，只在選了那個語言時才載入；沒翻到的字先用英文）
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
    // 其他語言的瀏覽器（荷蘭、波蘭…）先給英文；中文瀏覽器維持繁體中文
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
  const DATA_V = /*SA_DATA_V*/{"en":"30be1c2e48","es":"eb75073736","fr":"10552fdb99","ja":"720fd34890","zh-CN":"eeef6e367a"}/*SA_DATA_V_END*/;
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
      if (localized !== text) { node.nodeValue = node.nodeValue.replace(text, () => localized); rtlMark(node.parentElement); }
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
  // 2026/12/24：阿拉伯文、烏爾都文由右往左寫 → 翻好的段落設 dir="auto"（文字自動靠右）；整體版面不翻轉，避免排版跑掉
  const RTL = ['ar', 'ur', 'fa'];
  const isRtl = RTL.includes(selected);
  function rtlMark(el) {
    if (!isRtl || !el) return;
    const block = el.closest('p,h1,h2,h3,h4,h5,h6,li,td,th,blockquote,figcaption,dt,dd') || el;
    if (!block.hasAttribute('dir')) block.setAttribute('dir', 'auto');
  }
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
  const P = /*SA_YT_LISTS_BEGIN*/{"taichi":{"zh-TW":"PLSFQlDsijCrs"},"edu":{"zh-TW":"PLPtsiDVXRrsU","nan":"PLCLdHccq6p2M","hak":"PLHP5wbUS3MU8","zh-CN":"PLA7i33X7msKs","en":"PLJGiwG3or3fo","th":"PLR4ZzPAxnjgg","vi":"PLWgoXj8YpNz4","fil":"PLWwWVK_8qyEs","id":"PLCtvtS7KyzYA","ja":"PLEiuuCP79ohg","ko":"PLVHaGIuTM8vA"},"book":{"zh-TW":"PLQ0VrJEOIXHI","nan":"PLKxAlap7cJ54","hak":"PLK5lTb1pkVNY","en":"PLFYvxCVngczc","fr":"PLLkd1EAogIMA","ja":"PLMe75K4DtkF8","ko":"PLXyeTtr6ouog","zh-CN":"PLOR8siaHgx4w"},"film":{"zh-TW":"PLON9yAf4tLvM","nan":"PLBvSrkT1ZEww","hak":"PLaZR8dUSPxJI","en":"PLEDaqsDPtaMk","zh-CN":"PLJGuQwZmnEzs","ja":"PLTyMvaMZWd9M","ko":"PLItdwEIA9FfU","fr":"PLSWm778_NQKA","es":"PLXJfYB9bse-s","vi":"PLGw8FX2Fe8M4","th":"PLfvSFgukPN_I","id":"PLcInplKBSeNM","ms":"PLBqAtGfkEWOw","fil":"PLEAsKAWv0Txw"},"members":"PLlviprd6kPJWdrQHmKo67J-nlw-XWlrwC","updated":"2026-12-23"}/*SA_YT_LISTS_END*/;
  // 2026/12/23 郭南宏：「聰動太極拳」不只 11 月的上課情形：按下去列出聰動 YouTube 上所有太極拳的播放清單，第一個是「全部影片」。
  // 這一段是 [播放清單 ID, 名稱]（第三格可以放部數，不放就不顯示）；第一筆固定是「全部影片」。
  // Mac〈聰動官網搬到GitHub/官網YouTube上排_每日更新/sync_taichi_menu.py〉會自動把 YouTube 上新的太極拳播放清單加進兩個記號之間。
  const TAICHI = /*SA_YT_TAICHI_BEGIN*/[["PLJ4wHqnjc0Xo","聰動太極拳｜全部影片（柯明輝老師）"],["PLJNezJuXYTlA","2026年12月"],["PLSFQlDsijCrs","聰動太極拳班 2026/11 柯明輝老師"],["PLWr7pyH7G6Ug","2026/12/14(ㄧ)第十二堂課"],["PLM3JADBWmh6o","熱身與伸展"],["PLPv_mRyYXqcU","太極步｜貓步前進與倒退"],["PLLqacXJffwDI","太極步進階-太極爬行"],["PLR8wwB5sZCiM","太極第一式｜開步預備"],["PLOjqJlFYMtv4","太極第二式｜攬鵲尾"],["PLGJV7kgFPbzQ","課堂複習｜太極步與第一、第二式"],["PLP5tXDZwDPgM","哼、哈二將丹田氣功"],["PLIkg6s1UQtdQ","太極拳｜復健與健康觀念"],["PLSOGzczLqiq0","聰動太極｜太極拳與健康"],["PLe9c2d4McDmw","衛武營太極演練"],["PLP4S-hWiZFXg","柯明輝教練太極拳表演｜Coach Ko Ming-hui Tai Chi Performances"]]/*SA_YT_TAICHI_END*/;
  // [選單標題, 第一筆在非中文網頁上的名稱, 部數的單位]
  const TAICHI_TEXT = {
    'zh-TW': ['聰動太極拳的全部播放清單', '全部影片', '部'],
    'zh-CN': ['聪动太极拳的全部播放清单', '全部影片', '部'],
    en: ['All tai chi playlists', 'All tai chi videos (Coach Ko Ming-hui)', 'videos'],
    fr: ['Toutes les playlists de tai-chi', 'Toutes les vidéos de tai-chi (coach Ko Ming-hui)', 'vidéos'],
    ja: ['太極拳の再生リスト一覧', '太極拳のすべての動画（柯明輝コーチ）', '本'],
    es: ['Todas las listas de taichí', 'Todos los vídeos de taichí (entrenador Ko Ming-hui)', 'vídeos'],
    ko: ['태극권 재생목록 전체', '태극권 전체 영상 (Ko Ming-hui 코치)', '개'],
    vi: ['Tất cả danh sách phát thái cực quyền', 'Tất cả video thái cực quyền (HLV Ko Ming-hui)', 'video'],
    th: ['เพลย์ลิสต์ไทเก๊กทั้งหมด', 'วิดีโอไทเก๊กทั้งหมด (โค้ช Ko Ming-hui)', 'วิดีโอ'],
    id: ['Semua playlist taichi', 'Semua video taichi (Pelatih Ko Ming-hui)', 'video'],
    ms: ['Semua senarai main tai chi', 'Semua video tai chi (Jurulatih Ko Ming-hui)', 'video'],
    fil: ['Lahat ng tai chi playlist', 'Lahat ng tai chi video (Coach Ko Ming-hui)', 'video'],
    de: ['Alle Tai-Chi-Playlists', 'Alle Tai-Chi-Videos (Trainer Ko Ming-hui)', 'Videos'],
    pt: ['Todas as playlists de tai chi', 'Todos os vídeos de tai chi (treinador Ko Ming-hui)', 'vídeos'],
    it: ['Tutte le playlist di tai chi', 'Tutti i video di tai chi (maestro Ko Ming-hui)', 'video'],
    ru: ['Все плейлисты тайцзи', 'Все видео тайцзи (тренер Ко Мин-хуэй)', 'видео'],
    hi: ['ताई ची की सभी प्लेलिस्ट', 'ताई ची के सभी वीडियो (कोच Ko Ming-hui)', 'वीडियो'],
    tr: ['Tüm tai chi oynatma listeleri', 'Tüm tai chi videoları (Antrenör Ko Ming-hui)', 'video'],
    ar: ['جميع قوائم تشغيل تاي تشي', 'جميع فيديوهات تاي تشي (المدرب Ko Ming-hui)', 'فيديو'],
    bn: ['তাই চি-র সব প্লেলিস্ট', 'তাই চি-র সব ভিডিও (কোচ Ko Ming-hui)', 'টি ভিডিও'],
    ur: ['تائی چی کی تمام پلے لسٹس', 'تائی چی کی تمام ویڈیوز (کوچ Ko Ming-hui)', 'ویڈیوز'],
    fa: ['همه فهرست‌های پخش تای‌چی', 'همه ویدیوهای تای‌چی (مربی Ko Ming-hui)', 'ویدیو'],
    sw: ['Orodha zote za Tai Chi', 'Video zote za Tai Chi (Kocha Ko Ming-hui)', 'video'],
    pl: ['Wszystkie playlisty tai chi', 'Wszystkie filmy tai chi (trener Ko Ming-hui)', 'filmów'],
    uk: ['Усі плейлисти тайцзи', 'Усі відео тайцзи (тренер Ко Мін-хуей)', 'відео'],
    nl: ['Alle tai-chi-afspeellijsten', 'Alle tai-chi-video’s (coach Ko Ming-hui)', 'video’s'],
    ta: ['அனைத்து தை சி பட்டியல்கள்', 'அனைத்து தை சி வீடியோக்கள் (பயிற்சியாளர் Ko Ming-hui)', 'வீடியோ'],
    te: ['అన్ని తాయ్ చి ప్లేలిస్టులు', 'అన్ని తాయ్ చి వీడియోలు (కోచ్ Ko Ming-hui)', 'వీడియోలు'],
    mr: ['ताई चीच्या सर्व प्लेलिस्ट', 'ताई चीचे सर्व व्हिडिओ (प्रशिक्षक Ko Ming-hui)', 'व्हिडिओ'],
    gu: ['તાઇ ચીની બધી પ્લેલિસ્ટ', 'તાઇ ચીના બધા વીડિયો (કોચ Ko Ming-hui)', 'વીડિયો'],
    pa: ['ਤਾਈ ਚੀ ਦੀਆਂ ਸਾਰੀਆਂ ਪਲੇਲਿਸਟਾਂ', 'ਤਾਈ ਚੀ ਦੇ ਸਾਰੇ ਵੀਡੀਓ (ਕੋਚ Ko Ming-hui)', 'ਵੀਡੀਓ'],
    my: ['တိုက်ချီ ပလေးလစ် အားလုံး', 'တိုက်ချီ ဗီဒီယို အားလုံး (နည်းပြ Ko Ming-hui)', 'ဗီဒီယို'],
    ha: ['Dukkan jerin bidiyon Tai Chi', 'Dukkan bidiyon Tai Chi (Koci Ko Ming-hui)', 'bidiyo']
  };
  // 2026/12/27 郭南宏「官網上排加一個「聰動精選」按鈕，按下去展開選單」：
  // 收錄別人的巴金森好影片（只連結原影片，版權屬原作者，聰動未做任何修改）。[播放清單 ID, 類別, 部數]；第一筆是全部。
  const PICKS = /*SA_YT_PICKS_BEGIN*/[["PLFN4LDS0Lmr8","all",1203],["PLMsAmMOYbSZk","intro",474],["PLWwpCXiAjbAY","med",198],["PLV3VMoHLyc5c","mood",108],["PLORGn_poZ88c","move",223],["PLLQJt-rnJTto","food",57],["PLYErpGpXN-D0","care",50],["PLEZZZLVx3UFA","story",111]]/*SA_YT_PICKS_END*/;
  const PICK_TEXT = /*SA_YT_PICK_TEXT*/{"zh-TW":{"btn":"聰動精選","head":"聰動精選｜巴金森好影片","note":"只收錄、連結原影片，版權屬原作者，聰動未做任何修改。","unit":"部","names":{"all":"全部好影片","intro":"認識巴金森","med":"用藥與手術","mood":"睡眠・便祕・心情","move":"運動復健","food":"飲食營養","care":"照顧者","story":"病友故事"}},"zh-CN":{"btn":"聪动精选","head":"聪动精选｜巴金森好影片","note":"只收录、链接原影片，版权属原作者，聪动未做任何修改。","unit":"部","names":{"all":"全部好影片","intro":"认识巴金森","med":"用药与手术","mood":"睡眠・便秘・心情","move":"运动复健","food":"饮食营养","care":"照顾者","story":"病友故事"}},"en":{"btn":"Parkinson’s picks","head":"SmartAction picks: good Parkinson’s videos","note":"Links to the original videos only. Copyright belongs to their creators; SmartAction has not changed them. Most are in Mandarin or Taiwanese.","unit":"videos","names":{"all":"All picks","intro":"About Parkinson’s","med":"Medicines & surgery","mood":"Sleep, constipation & mood","move":"Exercise & rehab","food":"Diet & nutrition","care":"For caregivers","story":"Patient stories"}},"fr":{"btn":"Sélection Parkinson","head":"Sélection SmartAction : bonnes vidéos sur Parkinson","note":"Liens vers les vidéos d’origine uniquement. Les droits appartiennent à leurs auteurs ; SmartAction ne les a pas modifiées. La plupart sont en mandarin ou en taïwanais.","unit":"vidéos","names":{"all":"Toute la sélection","intro":"Comprendre Parkinson","med":"Médicaments et chirurgie","mood":"Sommeil, constipation et humeur","move":"Exercice et rééducation","food":"Alimentation","care":"Pour les aidants","story":"Témoignages de patients"}},"ja":{"btn":"おすすめ動画","head":"聰動セレクト｜パーキンソン病のおすすめ動画","note":"元の動画へのリンクのみです。著作権は各制作者にあり、聰動は一切改変していません。多くは中国語（台湾華語・台湾語）です。","unit":"本","names":{"all":"すべて","intro":"パーキンソン病を知る","med":"薬と手術","mood":"睡眠・便秘・気分","move":"運動とリハビリ","food":"食事と栄養","care":"介護する家族へ","story":"患者さんの体験談"}},"es":{"btn":"Selección Parkinson","head":"Selección SmartAction: buenos vídeos sobre Parkinson","note":"Solo enlazamos los vídeos originales. Los derechos pertenecen a sus autores; SmartAction no los ha modificado. La mayoría están en mandarín o taiwanés.","unit":"vídeos","names":{"all":"Toda la selección","intro":"Conocer el Parkinson","med":"Medicamentos y cirugía","mood":"Sueño, estreñimiento y ánimo","move":"Ejercicio y rehabilitación","food":"Alimentación","care":"Para cuidadores","story":"Historias de pacientes"}},"ko":{"btn":"추천 영상","head":"스마트액션 추천｜파킨슨병 좋은 영상","note":"원본 영상 링크만 모았습니다. 저작권은 원작자에게 있으며 스마트액션은 수정하지 않았습니다. 대부분 중국어(대만 화어·대만어) 영상입니다.","unit":"개","names":{"all":"전체 추천","intro":"파킨슨병 알기","med":"약물과 수술","mood":"수면·변비·기분","move":"운동과 재활","food":"식사와 영양","care":"보호자를 위해","story":"환자 이야기"}},"vi":{"btn":"Video chọn lọc","head":"SmartAction chọn lọc: video hay về Parkinson","note":"Chỉ liên kết đến video gốc. Bản quyền thuộc về tác giả; SmartAction không chỉnh sửa. Phần lớn bằng tiếng Hoa hoặc tiếng Đài.","unit":"video","names":{"all":"Tất cả","intro":"Hiểu về Parkinson","med":"Thuốc và phẫu thuật","mood":"Giấc ngủ, táo bón, tâm trạng","move":"Vận động và phục hồi","food":"Ăn uống, dinh dưỡng","care":"Cho người chăm sóc","story":"Câu chuyện người bệnh"}},"th":{"btn":"วิดีโอคัดสรร","head":"SmartAction คัดสรร: วิดีโอดีเรื่องพาร์กินสัน","note":"ลิงก์ไปยังวิดีโอต้นฉบับเท่านั้น ลิขสิทธิ์เป็นของผู้สร้าง SmartAction ไม่ได้ดัดแปลงใด ๆ ส่วนใหญ่เป็นภาษาจีนกลางหรือภาษาไต้หวัน","unit":"วิดีโอ","names":{"all":"ทั้งหมด","intro":"รู้จักพาร์กินสัน","med":"ยาและการผ่าตัด","mood":"การนอน ท้องผูก อารมณ์","move":"ออกกำลังกายและฟื้นฟู","food":"อาหารและโภชนาการ","care":"สำหรับผู้ดูแล","story":"เรื่องเล่าผู้ป่วย"}},"id":{"btn":"Video pilihan","head":"Pilihan SmartAction: video Parkinson yang bagus","note":"Hanya tautan ke video asli. Hak cipta milik pembuatnya; SmartAction tidak mengubahnya. Sebagian besar berbahasa Mandarin atau Taiwan.","unit":"video","names":{"all":"Semua pilihan","intro":"Mengenal Parkinson","med":"Obat dan operasi","mood":"Tidur, sembelit, suasana hati","move":"Olahraga dan rehabilitasi","food":"Makanan dan gizi","care":"Untuk pendamping","story":"Kisah pasien"}},"ms":{"btn":"Video pilihan","head":"Pilihan SmartAction: video Parkinson yang baik","note":"Hanya pautan ke video asal. Hak cipta milik pencipta; SmartAction tidak mengubahnya. Kebanyakannya dalam bahasa Mandarin atau Taiwan.","unit":"video","names":{"all":"Semua pilihan","intro":"Mengenali Parkinson","med":"Ubat dan pembedahan","mood":"Tidur, sembelit, emosi","move":"Senaman dan pemulihan","food":"Makanan dan pemakanan","care":"Untuk penjaga","story":"Kisah pesakit"}},"fil":{"btn":"Piling video","head":"Pinili ng SmartAction: magagandang video tungkol sa Parkinson’s","note":"Mga link lang sa orihinal na video. Ang copyright ay sa mga gumawa; walang binago ang SmartAction. Karamihan ay nasa Mandarin o Taiwanese.","unit":"video","names":{"all":"Lahat ng pinili","intro":"Pag-unawa sa Parkinson’s","med":"Gamot at operasyon","mood":"Tulog, tibi at damdamin","move":"Ehersisyo at rehab","food":"Pagkain at nutrisyon","care":"Para sa tagapag-alaga","story":"Kuwento ng pasyente"}},"de":{"btn":"Parkinson-Auswahl","head":"SmartAction-Auswahl: gute Videos zu Parkinson","note":"Nur Links zu den Originalvideos. Die Rechte liegen bei den Urhebern; SmartAction hat nichts verändert. Die meisten sind auf Mandarin oder Taiwanisch.","unit":"Videos","names":{"all":"Ganze Auswahl","intro":"Parkinson verstehen","med":"Medikamente und Operationen","mood":"Schlaf, Verstopfung, Stimmung","move":"Bewegung und Reha","food":"Ernährung","care":"Für Angehörige","story":"Erfahrungen von Betroffenen"}},"pt":{"btn":"Seleção Parkinson","head":"Seleção SmartAction: bons vídeos sobre Parkinson","note":"Apenas links para os vídeos originais. Os direitos pertencem aos autores; a SmartAction não os alterou. A maioria está em mandarim ou taiwanês.","unit":"vídeos","names":{"all":"Toda a seleção","intro":"Entender o Parkinson","med":"Medicamentos e cirurgia","mood":"Sono, prisão de ventre e humor","move":"Exercício e reabilitação","food":"Alimentação","care":"Para cuidadores","story":"Histórias de pacientes"}},"it":{"btn":"Selezione Parkinson","head":"Selezione SmartAction: buoni video sul Parkinson","note":"Solo link ai video originali. I diritti appartengono agli autori; SmartAction non li ha modificati. La maggior parte è in mandarino o taiwanese.","unit":"video","names":{"all":"Tutta la selezione","intro":"Capire il Parkinson","med":"Farmaci e chirurgia","mood":"Sonno, stitichezza e umore","move":"Esercizio e riabilitazione","food":"Alimentazione","care":"Per chi assiste","story":"Storie di pazienti"}},"ru":{"btn":"Подборка о Паркинсоне","head":"Подборка SmartAction: хорошие видео о болезни Паркинсона","note":"Только ссылки на оригинальные видео. Права принадлежат авторам; SmartAction ничего не изменяла. Большинство видео на китайском (мандаринском или тайваньском).","unit":"видео","names":{"all":"Вся подборка","intro":"О болезни Паркинсона","med":"Лекарства и операции","mood":"Сон, запоры, настроение","move":"Движение и реабилитация","food":"Питание","care":"Для ухаживающих","story":"Истории пациентов"}},"hi":{"btn":"चुनिंदा वीडियो","head":"स्मार्टएक्शन चयन: पार्किंसंस पर अच्छे वीडियो","note":"केवल मूल वीडियो के लिंक। कॉपीराइट उनके निर्माताओं का है; स्मार्टएक्शन ने कोई बदलाव नहीं किया है। अधिकतर वीडियो मंदारिन या ताइवानी में हैं।","unit":"वीडियो","names":{"all":"सभी चयन","intro":"पार्किंसंस को समझें","med":"दवाएँ और सर्जरी","mood":"नींद, कब्ज़ और मनोदशा","move":"व्यायाम और पुनर्वास","food":"आहार और पोषण","care":"देखभाल करने वालों के लिए","story":"मरीज़ों की कहानियाँ"}},"tr":{"btn":"Parkinson seçkisi","head":"SmartAction seçkisi: Parkinson hakkında iyi videolar","note":"Yalnızca orijinal videolara bağlantı verilir. Telif hakları sahiplerine aittir; SmartAction hiçbir değişiklik yapmamıştır. Çoğu Mandarin veya Tayvanca.","unit":"video","names":{"all":"Tüm seçki","intro":"Parkinson’u tanıyın","med":"İlaçlar ve ameliyat","mood":"Uyku, kabızlık ve ruh hali","move":"Egzersiz ve rehabilitasyon","food":"Beslenme","care":"Bakım verenler için","story":"Hasta hikâyeleri"}},"ar":{"btn":"مختارات باركنسون","head":"مختارات سمارت أكشن: فيديوهات مفيدة عن باركنسون","note":"روابط إلى الفيديوهات الأصلية فقط. حقوق النشر لأصحابها، ولم تُجرِ سمارت أكشن أي تعديل. معظمها باللغة الصينية (الماندرين أو التايوانية).","unit":"فيديو","names":{"all":"كل المختارات","intro":"التعرّف على باركنسون","med":"الأدوية والجراحة","mood":"النوم والإمساك والمزاج","move":"الرياضة وإعادة التأهيل","food":"الغذاء والتغذية","care":"لمقدّمي الرعاية","story":"قصص المرضى"}},"bn":{"btn":"বাছাই করা ভিডিও","head":"স্মার্টঅ্যাকশনের বাছাই: পারকিনসন্স নিয়ে ভালো ভিডিও","note":"শুধু মূল ভিডিওর লিংক। কপিরাইট নির্মাতাদের; স্মার্টঅ্যাকশন কিছুই বদলায়নি। বেশিরভাগ ভিডিও ম্যান্ডারিন বা তাইওয়ানিজ ভাষায়।","unit":"টি ভিডিও","names":{"all":"সব বাছাই","intro":"পারকিনসন্স সম্পর্কে জানুন","med":"ওষুধ ও অস্ত্রোপচার","mood":"ঘুম, কোষ্ঠকাঠিন্য ও মন","move":"ব্যায়াম ও পুনর্বাসন","food":"খাদ্য ও পুষ্টি","care":"পরিচর্যাকারীদের জন্য","story":"রোগীদের গল্প"}},"ur":{"btn":"منتخب ویڈیوز","head":"اسمارٹ ایکشن کا انتخاب: پارکنسنز پر اچھی ویڈیوز","note":"صرف اصل ویڈیوز کے لنکس۔ کاپی رائٹ ان کے تخلیق کاروں کا ہے؛ اسمارٹ ایکشن نے کوئی تبدیلی نہیں کی۔ زیادہ تر ویڈیوز منڈارن یا تائیوانی زبان میں ہیں۔","unit":"ویڈیوز","names":{"all":"تمام انتخاب","intro":"پارکنسنز کو سمجھیں","med":"ادویات اور سرجری","mood":"نیند، قبض اور مزاج","move":"ورزش اور بحالی","food":"غذا اور غذائیت","care":"نگہداشت کرنے والوں کے لیے","story":"مریضوں کی کہانیاں"}},"fa":{"btn":"منتخب پارکینسون","head":"منتخب اسمارت‌اکشن: ویدیوهای خوب درباره پارکینسون","note":"فقط پیوند به ویدیوهای اصلی. حق نشر از آنِ سازندگان است و اسمارت‌اکشن هیچ تغییری نداده است. بیشتر ویدیوها به زبان چینی (ماندارین یا تایوانی) هستند.","unit":"ویدیو","names":{"all":"همه منتخب‌ها","intro":"شناخت پارکینسون","med":"دارو و جراحی","mood":"خواب، یبوست و خلق","move":"ورزش و توان‌بخشی","food":"تغذیه","care":"برای مراقبان","story":"داستان بیماران"}},"sw":{"btn":"Video teule","head":"Uteuzi wa SmartAction: video nzuri kuhusu Parkinson","note":"Ni viungo vya video asili tu. Hakimiliki ni ya waundaji wake; SmartAction haijabadilisha chochote. Nyingi ziko kwa Kichina (Mandarin au Kitaiwani).","unit":"video","names":{"all":"Zote","intro":"Kuifahamu Parkinson","med":"Dawa na upasuaji","mood":"Usingizi, kufunga choo na hisia","move":"Mazoezi na urekebishaji","food":"Chakula na lishe","care":"Kwa walezi","story":"Hadithi za wagonjwa"}},"pl":{"btn":"Wybór o Parkinsonie","head":"Wybór SmartAction: dobre filmy o chorobie Parkinsona","note":"Tylko linki do oryginalnych filmów. Prawa autorskie należą do twórców; SmartAction niczego nie zmieniło. Większość jest po chińsku (mandaryński lub tajwański).","unit":"filmów","names":{"all":"Cały wybór","intro":"O chorobie Parkinsona","med":"Leki i operacje","mood":"Sen, zaparcia i nastrój","move":"Ruch i rehabilitacja","food":"Odżywianie","care":"Dla opiekunów","story":"Historie pacjentów"}},"uk":{"btn":"Добірка про Паркінсона","head":"Добірка SmartAction: корисні відео про хворобу Паркінсона","note":"Лише посилання на оригінальні відео. Авторські права належать їхнім творцям; SmartAction нічого не змінювала. Більшість відео китайською (мандаринською або тайванською).","unit":"відео","names":{"all":"Уся добірка","intro":"Про хворобу Паркінсона","med":"Ліки та операції","mood":"Сон, закрепи, настрій","move":"Рух і реабілітація","food":"Харчування","care":"Для доглядальників","story":"Історії пацієнтів"}},"nl":{"btn":"Parkinson-selectie","head":"SmartAction-selectie: goede video’s over parkinson","note":"Alleen links naar de oorspronkelijke video’s. Het auteursrecht ligt bij de makers; SmartAction heeft niets veranderd. De meeste zijn in het Mandarijn of Taiwanees.","unit":"video’s","names":{"all":"Hele selectie","intro":"Over parkinson","med":"Medicijnen en operaties","mood":"Slaap, verstopping en stemming","move":"Bewegen en revalidatie","food":"Voeding","care":"Voor mantelzorgers","story":"Verhalen van patiënten"}},"ta":{"btn":"தேர்ந்த வீடியோக்கள்","head":"ஸ்மார்ட்ஆக்ஷன் தேர்வு: பார்கின்சன் பற்றிய நல்ல வீடியோக்கள்","note":"மூல வீடியோக்களுக்கான இணைப்புகள் மட்டுமே. பதிப்புரிமை படைப்பாளர்களுக்கே; ஸ்மார்ட்ஆக்ஷன் எதையும் மாற்றவில்லை. பெரும்பாலானவை சீன மொழியில் (மாண்டரின் அல்லது தைவானிய).","unit":"வீடியோ","names":{"all":"அனைத்தும்","intro":"பார்கின்சனை அறிய","med":"மருந்தும் அறுவை சிகிச்சையும்","mood":"தூக்கம், மலச்சிக்கல், மனநிலை","move":"உடற்பயிற்சி, மறுவாழ்வு","food":"உணவு, ஊட்டச்சத்து","care":"பராமரிப்பாளர்களுக்கு","story":"நோயாளர் கதைகள்"}},"te":{"btn":"ఎంపిక చేసిన వీడియోలు","head":"స్మార్ట్‌యాక్షన్ ఎంపిక: పార్కిన్సన్స్‌పై మంచి వీడియోలు","note":"అసలు వీడియోల లింకులు మాత్రమే. కాపీరైట్ సృష్టికర్తలదే; స్మార్ట్‌యాక్షన్ ఏమీ మార్చలేదు. చాలా వరకు చైనీస్‌లో (మాండరిన్ లేదా తైవానీస్) ఉన్నాయి.","unit":"వీడియోలు","names":{"all":"అన్నీ","intro":"పార్కిన్సన్స్ గురించి","med":"మందులు, శస్త్రచికిత్స","mood":"నిద్ర, మలబద్ధకం, మనోభావం","move":"వ్యాయామం, పునరావాసం","food":"ఆహారం, పోషణ","care":"సంరక్షకుల కోసం","story":"రోగుల కథలు"}},"mr":{"btn":"निवडक व्हिडिओ","head":"स्मार्टॲक्शन निवड: पार्किन्सन्सवरील चांगले व्हिडिओ","note":"फक्त मूळ व्हिडिओंचे दुवे. प्रताधिकार निर्मात्यांचे; स्मार्टॲक्शनने काहीही बदल केलेला नाही. बहुतेक व्हिडिओ चिनी (मँडरिन किंवा तैवानी) भाषेत आहेत.","unit":"व्हिडिओ","names":{"all":"सर्व","intro":"पार्किन्सन्स जाणून घ्या","med":"औषधे आणि शस्त्रक्रिया","mood":"झोप, बद्धकोष्ठता आणि मनःस्थिती","move":"व्यायाम आणि पुनर्वसन","food":"आहार आणि पोषण","care":"काळजीवाहकांसाठी","story":"रुग्णांच्या कथा"}},"gu":{"btn":"પસંદગીના વીડિયો","head":"સ્માર્ટએક્શન પસંદગી: પાર્કિન્સન્સ વિશે સારા વીડિયો","note":"ફક્ત મૂળ વીડિયોની કડીઓ. કૉપિરાઇટ સર્જકોનો છે; સ્માર્ટએક્શને કંઈ બદલ્યું નથી. મોટાભાગના વીડિયો ચીની (મેન્ડરિન કે તાઇવાની) ભાષામાં છે.","unit":"વીડિયો","names":{"all":"બધા","intro":"પાર્કિન્સન્સ વિશે જાણો","med":"દવા અને શસ્ત્રક્રિયા","mood":"ઊંઘ, કબજિયાત અને મનોદશા","move":"કસરત અને પુનર્વસન","food":"આહાર અને પોષણ","care":"સંભાળ રાખનારાઓ માટે","story":"દર્દીઓની વાતો"}},"pa":{"btn":"ਚੋਣਵੇਂ ਵੀਡੀਓ","head":"ਸਮਾਰਟਐਕਸ਼ਨ ਚੋਣ: ਪਾਰਕਿੰਸਨ ਬਾਰੇ ਵਧੀਆ ਵੀਡੀਓ","note":"ਸਿਰਫ਼ ਮੂਲ ਵੀਡੀਓਆਂ ਦੇ ਲਿੰਕ। ਕਾਪੀਰਾਈਟ ਬਣਾਉਣ ਵਾਲਿਆਂ ਦਾ ਹੈ; ਸਮਾਰਟਐਕਸ਼ਨ ਨੇ ਕੁਝ ਨਹੀਂ ਬਦਲਿਆ। ਜ਼ਿਆਦਾਤਰ ਵੀਡੀਓ ਚੀਨੀ (ਮੈਂਡਰਿਨ ਜਾਂ ਤਾਈਵਾਨੀ) ਵਿੱਚ ਹਨ।","unit":"ਵੀਡੀਓ","names":{"all":"ਸਾਰੇ","intro":"ਪਾਰਕਿੰਸਨ ਬਾਰੇ ਜਾਣੋ","med":"ਦਵਾਈ ਅਤੇ ਸਰਜਰੀ","mood":"ਨੀਂਦ, ਕਬਜ਼ ਅਤੇ ਮਨੋਦਸ਼ਾ","move":"ਕਸਰਤ ਅਤੇ ਮੁੜ-ਵਸੇਬਾ","food":"ਖ਼ੁਰਾਕ ਅਤੇ ਪੋਸ਼ਣ","care":"ਦੇਖਭਾਲ ਕਰਨ ਵਾਲਿਆਂ ਲਈ","story":"ਮਰੀਜ਼ਾਂ ਦੀਆਂ ਕਹਾਣੀਆਂ"}},"my":{"btn":"ရွေးချယ်ထားသော ဗီဒီယို","head":"စမတ်အက်ရှင် ရွေးချယ်မှု: ပါကင်ဆန်အကြောင်း ဗီဒီယိုကောင်းများ","note":"မူရင်း ဗီဒီယိုများသို့ လင့်ခ်သာ ဖြစ်သည်။ မူပိုင်ခွင့်မှာ ဖန်တီးသူများ၏ ဖြစ်ပြီး စမတ်အက်ရှင်က ဘာမျှ မပြင်ဆင်ပါ။ အများစုမှာ တရုတ် (မန်ဒရင် သို့မဟုတ် ထိုင်ဝမ်) ဘာသာ ဖြစ်သည်။","unit":"ဗီဒီယို","names":{"all":"အားလုံး","intro":"ပါကင်ဆန်ကို သိရန်","med":"ဆေးဝါးနှင့် ခွဲစိတ်ကုသမှု","mood":"အိပ်စက်မှု၊ ဝမ်းချုပ်ခြင်း၊ စိတ်ခံစားမှု","move":"လေ့ကျင့်ခန်းနှင့် ပြန်လည်ထူထောင်ရေး","food":"အစားအသောက်နှင့် အာဟာရ","care":"ပြုစုစောင့်ရှောက်သူများအတွက်","story":"လူနာ ဇာတ်လမ်းများ"}},"ha":{"btn":"Zaɓaɓɓun bidiyo","head":"Zaɓin SmartAction: bidiyo masu kyau game da Parkinson","note":"Mahaɗai ne kawai zuwa bidiyon asali. Haƙƙin mallaka na masu yin su ne; SmartAction ba ta canza komai ba. Yawancinsu da Sinanci ne (Mandarin ko Taiwanese).","unit":"bidiyo","names":{"all":"Duka","intro":"Sanin cutar Parkinson","med":"Magani da tiyata","mood":"Barci, maƙarƙashiya da yanayi","move":"Motsa jiki da gyaran jiki","food":"Abinci da gina jiki","care":"Ga masu kulawa","story":"Labaran marasa lafiya"}}}/*SA_YT_PICK_TEXT_END*/;
  const PM = {a: null, panel: null, bound: false};
  const pickText = () => PICK_TEXT[selected] || (zhPick() ? PICK_TEXT['zh-TW'] : PICK_TEXT.en);
  function zhPick() { return selected === 'zh-TW' || selected === 'zh-CN' || selected === 'nan' || selected === 'hak'; }
  function picksPlace() {
    const a = PM.a, panel = PM.panel;
    if (!a || !panel || panel.hidden) return;
    const r = a.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight;
    if (!a.isConnected || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return picksClose();
    const w = Math.min(420, vw - 16);
    panel.style.width = w + 'px';
    panel.style.left = Math.max(8, Math.min(r.left, vw - w - 8)) + 'px';
    panel.style.top = (r.bottom + 6) + 'px';
    panel.style.maxHeight = Math.max(140, vh - r.bottom - 16) + 'px';
  }
  function picksClose() { if (PM.panel && !PM.panel.hidden) { PM.panel.hidden = true; if (PM.a) PM.a.setAttribute('aria-expanded', 'false'); } }
  function picksOpen() { if (PM.panel) { if (typeof taichiClose === 'function') taichiClose(); PM.panel.hidden = false; PM.a.setAttribute('aria-expanded', 'true'); picksPlace(); } }
  function picksMenu(a) {
    const old = document.getElementById('sa-yt-picks-panel');
    if (old) old.remove();
    const t = pickText();
    const panel = document.createElement('div');
    panel.id = 'sa-yt-picks-panel';
    panel.className = 'sa-yt-panel sa-yt-picks notranslate';
    panel.hidden = true;
    panel.dataset.noTranslate = '';
    panel.setAttribute('translate', 'no');
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', t.head);
    panel.lang = selected;
    if (typeof isRtl !== 'undefined' && isRtl) panel.dir = 'rtl';
    const head = document.createElement('p');
    head.className = 'sa-yt-panel-head';
    head.textContent = t.head;
    const note = document.createElement('p');
    note.className = 'sa-yt-panel-note';
    note.textContent = t.note;
    panel.append(head, note);
    PICKS.forEach((row, i) => {
      const link = document.createElement('a');
      const url = new URL(list(row[0]));
      url.searchParams.set('hl', hl);
      link.href = url.href;
      link.target = '_blank';
      link.rel = 'noopener';
      link.className = 'sa-yt-item' + (i === 0 ? ' sa-yt-item-all' : '');
      link.dataset.saYt = 'picks-' + row[1];
      const name = document.createElement('span');
      name.textContent = (t.names && t.names[row[1]]) || PICK_TEXT['zh-TW'].names[row[1]] || row[1];
      link.append(name);
      if (row[2]) {
        const count = document.createElement('small');
        count.textContent = row[2] + ' ' + t.unit;
        link.append(count);
      }
      link.addEventListener('click', () => picksClose());
      panel.append(link);
    });
    document.body.append(panel);
    PM.a = a;
    PM.panel = panel;
    a.classList.add('sa-yt-has-menu');
    a.setAttribute('role', 'button');
    a.setAttribute('aria-haspopup', 'true');
    a.setAttribute('aria-expanded', 'false');
    a.setAttribute('aria-controls', panel.id);
    a.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      if (panel.hidden) picksOpen(); else picksClose();
    });
    a.addEventListener('keydown', event => {
      if (event.key === ' ' || event.key === 'ArrowDown') {
        event.preventDefault();
        picksOpen();
        const first = panel.querySelector('a');
        if (first) first.focus();
      }
    });
    if (PM.bound) return;
    PM.bound = true;
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !PM.panel || PM.panel.hidden) return;
      const inside = PM.panel.contains(document.activeElement);
      picksClose();
      if (inside && PM.a) PM.a.focus();
    });
    document.addEventListener('click', event => {
      if (PM.panel && !PM.panel.hidden && !PM.panel.contains(event.target) && !(PM.a && PM.a.contains(event.target))) picksClose();
    });
    window.addEventListener('resize', picksPlace);
    window.addEventListener('scroll', picksPlace, {passive: true, capture: true});
  }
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
  const ZH_BADGE = {en:'Chinese', fr:'chinois', ja:'中国語', es:'chino', ko:'중국어', vi:'tiếng Trung', th:'จีน', id:'Mandarin', ms:'Cina', fil:'Chinese', de:'Chinesisch', pt:'chinês', it:'cinese', ru:'кит.', hi:'चीनी', tr:'Çince', ar:'صيني', bn:'চীনা', ur:'چینی', fa:'چینی', sw:'Kichina', pl:'chiń.', uk:'кит.', nl:'Chinees', ta:'சீனம்', te:'చైనీస్', mr:'चिनी', gu:'ચીની', pa:'ਚੀਨੀ', my:'တရုတ်', ha:'Sinanci'};
  const FOLLOW = {
    'zh-TW': ['加入 LINE 小聰', '聰動 Facebook'], nan: ['加入 LINE 小聰', '聰動 Facebook'], hak: ['加入 LINE 小聰', '聰動 Facebook'],
    'zh-CN': ['加入 LINE 小聪', '聪动 Facebook'], en: ['Add us on LINE', 'Facebook'], fr: ['Nous ajouter sur LINE', 'Facebook'],
    ja: ['LINE で友だち追加', 'Facebook'], es: ['Agréganos en LINE', 'Facebook'], ko: ['LINE 친구 추가', 'Facebook'],
    vi: ['Kết bạn LINE', 'Facebook'], th: ['เพิ่มเพื่อน LINE', 'Facebook'], id: ['Tambah teman LINE', 'Facebook'],
    ms: ['Tambah rakan LINE', 'Facebook'], fil: ['I-add kami sa LINE', 'Facebook'],
    de: ['Bei LINE hinzufügen', 'Facebook'], pt: ['Adicione-nos no LINE', 'Facebook'], it: ['Aggiungici su LINE', 'Facebook'],
    ru: ['Добавить в LINE', 'Facebook'], hi: ['LINE पर जोड़ें', 'Facebook'], tr: ['LINE’da ekleyin', 'Facebook'],
    ar: ['أضفنا على LINE', 'Facebook'], bn: ['LINE-এ যুক্ত করুন', 'Facebook'], ur: ['LINE پر شامل کریں', 'Facebook'],
    fa: ['ما را در LINE اضافه کنید', 'Facebook'], sw: ['Tuongeze kwenye LINE', 'Facebook'], pl: ['Dodaj nas w LINE', 'Facebook'], uk: ['Додайте нас у LINE', 'Facebook'], nl: ['Voeg ons toe op LINE', 'Facebook'],
    ta: ['LINE-இல் சேர்க்கவும்', 'Facebook'], te: ['LINEలో జోడించండి', 'Facebook'], mr: ['LINE वर जोडा', 'Facebook'], gu: ['LINE પર ઉમેરો', 'Facebook'], pa: ['LINE ਤੇ ਜੋੜੋ', 'Facebook'], my: ['LINE တွင် ထည့်ပါ', 'Facebook'], ha: ['Ƙara mu a LINE', 'Facebook']
  };
  const hl = {'zh-TW':'zh-TW',nan:'zh-TW',hak:'zh-TW','zh-CN':'zh-CN',en:'en',fr:'fr',ja:'ja',es:'es',ko:'ko',vi:'vi',th:'th',id:'id',ms:'ms',fil:'fil',de:'de',pt:'pt',it:'it',ru:'ru',hi:'hi',tr:'tr',ar:'ar',bn:'bn',ur:'ur',fa:'fa',sw:'sw',pl:'pl',uk:'uk',nl:'nl',ta:'ta',te:'te',mr:'mr',gu:'gu',pa:'pa',my:'my',ha:'ha'}[selected] || 'en';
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
    if (TAICHI.length) { taichi[0] = TAICHI[0][0]; taichi[1] = ''; } // 2026/12/23：按鈕本身連到「全部影片」；其他清單在按下去的選單裡
    const items = [
      ['taichi', list(taichi[0]), names.yt[0], taichi[1]],
      ['edu', list(edu[0]), names.yt[1], edu[1]],
      ['book', list(book[0]), names.yt[2], book[1]],
      ['film', list(film[0]), names.yt[3], film[1]]
    ];
    // 2026/12/27：聰動精選（別人的巴金森好影片，只連結原影片）；不是中文網頁時旁邊標「中文」
    if (PICKS.length) items.push(['picks', list(PICKS[0][0]), pickText().btn, zhPick() ? '' : (ZH_BADGE[selected] || 'Chinese')]);
    if (zh) items.push(['members', list(P.members), names.yt[4], '']);
    items.push(['subscribe', 'https://www.youtube.com/channel/' + CHANNEL + '?sub_confirmation=1', names.yt[5], '']);
    // 2026/12/17 04:03 郭南宏：除了訂閱 YouTube，也加「加入 LINE 官方帳號（小聰）」「看聰動 Facebook」
    const f = FOLLOW[selected] || FOLLOW.en;
    items.push(['line', 'https://line.me/R/ti/p/%40smartaction', f[0], ''], ['facebook', 'https://www.facebook.com/smartaction.KS/', f[1], '']);
    return items;
  }
  // 2026/12/23 郭南宏：太極拳按鈕按下去的選單，列出 TAICHI 裡全部的播放清單
  const TM = {a: null, panel: null, bound: false};
  function taichiPlace() {
    const a = TM.a, panel = TM.panel;
    if (!a || !panel || panel.hidden) return;
    const r = a.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight;
    if (!a.isConnected || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return taichiClose();
    const w = Math.min(400, vw - 16);
    panel.style.width = w + 'px';
    panel.style.left = Math.max(8, Math.min(r.left, vw - w - 8)) + 'px';
    const below = vh - r.bottom - 14, above = r.top - 14;
    const up = below < 280 && above > below;
    panel.style.maxHeight = Math.max(0, up ? above : below) + 'px';
    panel.style.top = up ? 'auto' : (r.bottom + 6) + 'px';
    panel.style.bottom = up ? (vh - r.top + 6) + 'px' : 'auto';
  }
  function taichiClose() { if (TM.panel && !TM.panel.hidden) { TM.panel.hidden = true; if (TM.a) TM.a.setAttribute('aria-expanded', 'false'); } }
  function taichiOpen() { if (TM.panel) { picksClose(); TM.panel.hidden = false; TM.a.setAttribute('aria-expanded', 'true'); taichiPlace(); } }
  function taichiMenu(a) {
    const old = document.getElementById('sa-yt-taichi-panel');
    if (old) old.remove();
    const t = TAICHI_TEXT[selected] || (zh ? TAICHI_TEXT['zh-TW'] : TAICHI_TEXT.en);
    const panel = document.createElement('div');
    panel.id = 'sa-yt-taichi-panel';
    panel.className = 'sa-yt-panel notranslate';
    panel.hidden = true;
    panel.dataset.noTranslate = '';
    panel.setAttribute('translate', 'no');
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', t[0]);
    const head = document.createElement('p');
    head.className = 'sa-yt-panel-head';
    head.textContent = t[0] + (zh ? '（' + TAICHI.length + ' 個）' : ' (' + TAICHI.length + ')');
    panel.append(head);
    TAICHI.forEach((row, i) => {
      const link = document.createElement('a');
      const url = new URL(list(row[0]));
      url.searchParams.set('hl', hl);
      link.href = url.href;
      link.target = '_blank';
      link.rel = 'noopener';
      link.className = 'sa-yt-item' + (i === 0 ? ' sa-yt-item-all' : '');
      link.dataset.saYt = 'taichi-' + (i + 1);
      const name = document.createElement('span');
      name.textContent = i === 0 && !zh ? t[1] : row[1];
      link.append(name);
      if (row[2]) {
        const count = document.createElement('small');
        count.textContent = row[2] + ' ' + t[2];
        link.append(count);
      }
      link.addEventListener('click', () => taichiClose());
      panel.append(link);
      // Keep the video list and its count separate from this local game.
      if (i === 0) {
        const titles = {
          'zh-TW':'春秋大刀・空手觀摩', 'zh-CN':'春秋大刀・空手观摩',
          en:'Guandao · Interactive demo', fr:'Guandao · Démonstration interactive',
          ja:'春秋大刀・動きの実演', es:'Guandao · Demostración interactiva',
          ko:'춘추대도 동작 시범', vi:'Xuân Thu đại đao · Xem mẫu',
          th:'ง้าวกวนอู · ชมการสาธิต', id:'Guandao · Demo interaktif',
          ms:'Guandao · Demo interaktif', fil:'Guandao · Panoorin ang galaw',
          de:'Guandao · Interaktive Demo', pt:'Guandao · Demonstração interativa',
          it:'Guandao · Dimostrazione interattiva', ru:'Гуаньдао · Показ движений',
          hi:'गुआनदाओ · प्रदर्शन', tr:'Guandao · Etkileşimli gösterim', ar:'غوان داو · عرض تفاعلي',
          bn:'গুয়ানদাও · প্রদর্শনী', ur:'گوان داؤ · مظاہرہ', fa:'گوان‌دائو · نمایش حرکات',
          sw:'Guandao · Onyesho', pl:'Guandao · Pokaz ruchów', uk:'Ґуаньдао · Показ рухів',
          nl:'Guandao · Interactieve demo', ta:'குவான்டாவ் · செயல்விளக்கம்',
          te:'గ్వాన్‌దావో · ప్రదర్శన', mr:'ग्वानदाओ · प्रात्यक्षिक',
          gu:'ગુઆનદાઓ · નિદર્શન', pa:'ਗੁਆਨਦਾਓ · ਪ੍ਰਦਰਸ਼ਨ',
          my:'ကွမ်းတောက် · သရုပ်ပြမှု', ha:'Guandao · Nunin motsi'
        };
        const game = document.createElement('a');
        game.href = new URL(location.protocol === 'file:' ? 'taichi/index.html?course=guandao' : 'taichi/?course=guandao', base).href;
        game.className = 'sa-yt-item sa-guandao';
        const title = document.createElement('span'), badge = document.createElement('small');
        title.textContent = titles[selected] || (zh ? titles['zh-TW'] : titles.en);
        badge.textContent = zh ? '3D 互動 ↗' : '3D ↗';
        if (selected === 'zh-CN') badge.textContent = '3D 互动 ↗';
        game.append(title, badge);
        game.addEventListener('click', taichiClose);
        panel.append(game);
      }
    });
    panel.addEventListener('keydown', event => {
      if (!['ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const items = Array.from(panel.querySelectorAll('a'));
      const i = items.indexOf(document.activeElement);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 :
        (i + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items[next].focus();
    });
    document.body.append(panel);
    TM.a = a;
    TM.panel = panel;
    a.classList.add('sa-yt-has-menu');
    a.setAttribute('role', 'button');
    a.setAttribute('aria-haspopup', 'true');
    a.setAttribute('aria-expanded', 'false');
    a.setAttribute('aria-controls', panel.id);
    // 一般點按：打開選單；Ctrl／⌘／Shift／中鍵點按：照連結直接開「全部影片」
    a.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      if (panel.hidden) taichiOpen(); else taichiClose();
    });
    a.addEventListener('keydown', event => {
      if (event.key === ' ' || event.key === 'ArrowDown') {
        event.preventDefault();
        taichiOpen();
        const first = panel.querySelector('a');
        if (first) first.focus();
      }
    });
    if (TM.bound) return;
    TM.bound = true;
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !TM.panel || TM.panel.hidden) return;
      const inside = TM.panel.contains(document.activeElement);
      taichiClose();
      if (inside && TM.a) TM.a.focus();
    });
    document.addEventListener('click', event => {
      if (TM.panel && !TM.panel.hidden && !TM.panel.contains(event.target) && !(TM.a && TM.a.contains(event.target))) taichiClose();
    });
    window.addEventListener('resize', taichiPlace);
    window.addEventListener('scroll', taichiPlace, {passive: true, capture: true});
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
      a.className = 'sa-yt-link' + (id === 'subscribe' ? ' sa-yt-sub' : id === 'taichi' ? ' sa-yt-main' : id === 'picks' ? ' sa-yt-pick' : id === 'line' ? ' sa-yt-line' : id === 'facebook' ? ' sa-yt-fb' : '');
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
      if (id === 'taichi' && TAICHI.length > 1) taichiMenu(a);
      if (id === 'picks' && PICKS.length > 1) picksMenu(a);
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
      '.sa-language-bar .sa-yt-has-menu::after{content:"\\25BE";font-size:12px;line-height:1;margin-left:1px}',
      '.sa-language-bar .sa-yt-pick{background:#fff6e5;border-color:#e2a23b;color:#6d4300}',
      '.sa-language-bar .sa-yt-pick:hover{background:#ffe9bf;border-color:#b97a12;color:#4d2f00}',
      '.sa-yt-panel .sa-yt-panel-note{margin:0 6px 8px;padding:6px 8px;font-size:12.5px;line-height:1.5;color:#6d4300;background:#fff6e5;border-radius:8px}',
      '.sa-yt-panel[dir=rtl]{text-align:right}',
      '.sa-yt-panel{position:fixed;z-index:1900;box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;padding:8px;border:1px solid #c9d9e1;border-radius:12px;background:#fff;box-shadow:0 10px 28px rgba(16,42,51,.22);font:15px/1.4 system-ui,sans-serif;color:#203944;text-align:left}',
      '.sa-yt-panel[hidden]{display:none}',
      '.sa-yt-panel .sa-yt-panel-head{margin:2px 6px 6px;padding:0;font-size:13px;font-weight:700;color:#516772}',
      '.sa-yt-panel .sa-yt-item{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:40px;padding:6px 10px;border-radius:8px;box-sizing:border-box;color:#073f3a;text-decoration:none;font-weight:600}',
      '.sa-yt-panel .sa-yt-item:hover,.sa-yt-panel .sa-yt-item:focus-visible{background:#eef7f5}',
      '.sa-yt-panel .sa-yt-item:focus-visible{outline:3px solid #135e98;outline-offset:-3px}',
      '.sa-yt-panel .sa-guandao{background:#fff4dc;color:#543b14;border:1px solid #ead5a7;margin:4px 0;min-height:44px}',
      '.sa-yt-panel .sa-guandao small{background:#165649;color:#fff}',
      '.sa-yt-panel .sa-yt-item-all{background:#07574f;color:#fff;margin-bottom:4px}',
      '.sa-yt-panel .sa-yt-item-all:hover,.sa-yt-panel .sa-yt-item-all:focus-visible{background:#033c36;color:#fff}',
      '.sa-yt-panel .sa-yt-item small{flex:0 0 auto;font-size:12px;font-weight:600;padding:1px 7px;border-radius:9px;background:#eef2f4;color:#516772;white-space:nowrap}',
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
    fil: ['Video: paano mag-donate online (ECPay)', 'Hakbang-hakbang sa telepono (Ingles)', 'Ibang wika:'],
    de: ['Video: online spenden (ECPay)', 'Schritt für Schritt am Handy (Englisch)', 'Andere Sprachen:'],
    pt: ['Vídeo: como doar online (ECPay)', 'Passo a passo no celular (em inglês)', 'Outros idiomas:'],
    it: ['Video: come donare online (ECPay)', 'Passo dopo passo sul telefono (in inglese)', 'Altre lingue:'],
    ru: ['Видео: как сделать пожертвование онлайн (ECPay)', 'Пошагово на телефоне (на английском)', 'Другие языки:'],
    hi: ['वीडियो: ऑनलाइन दान कैसे करें (ECPay)', 'फ़ोन पर चरण-दर-चरण (अंग्रेज़ी में)', 'अन्य भाषाएँ:'],
    tr: ['Video: çevrimiçi bağış nasıl yapılır (ECPay)', 'Telefonda adım adım (İngilizce)', 'Diğer diller:'],
    ar: ['فيديو: كيف تتبرع عبر الإنترنت (ECPay)', 'خطوة بخطوة على الهاتف (بالإنجليزية)', 'لغات أخرى:'],
    bn: ['ভিডিও: অনলাইনে কীভাবে অনুদান দেবেন (ECPay)', 'ফোনে ধাপে ধাপে (ইংরেজিতে)', 'অন্যান্য ভাষা:'],
    ur: ['ویڈیو: آن لائن عطیہ کیسے دیں (ECPay)', 'فون پر قدم بہ قدم (انگریزی میں)', 'دیگر زبانیں:'],
    fa: ['ویدیو: چگونه آنلاین کمک مالی کنیم (ECPay)', 'گام‌به‌گام روی تلفن (به انگلیسی)', 'زبان‌های دیگر:'],
    sw: ['Video: jinsi ya kuchangia mtandaoni (ECPay)', 'Hatua kwa hatua kwenye simu (kwa Kiingereza)', 'Lugha nyingine:'],
    pl: ['Film: jak przekazać darowiznę online (ECPay)', 'Krok po kroku w telefonie (po angielsku)', 'Inne języki:'],
    uk: ['Відео: як зробити пожертву онлайн (ECPay)', 'Крок за кроком на телефоні (англійською)', 'Інші мови:'],
    nl: ['Video: zo doneert u online (ECPay)', 'Stap voor stap op uw telefoon (in het Engels)', 'Andere talen:'],
    ta: ['வீடியோ: இணையத்தில் நன்கொடை அளிப்பது எப்படி (ECPay)', 'கைபேசியில் படிப்படியாக (ஆங்கிலத்தில்)', 'பிற மொழிகள்:'],
    te: ['వీడియో: ఆన్‌లైన్‌లో విరాళం ఎలా ఇవ్వాలి (ECPay)', 'ఫోన్‌లో దశలవారీగా (ఇంగ్లీష్‌లో)', 'ఇతర భాషలు:'],
    mr: ['व्हिडिओ: ऑनलाइन देणगी कशी द्यावी (ECPay)', 'फोनवर टप्प्याटप्प्याने (इंग्रजीत)', 'इतर भाषा:'],
    gu: ['વીડિયો: ઑનલાઇન દાન કેવી રીતે આપવું (ECPay)', 'ફોન પર પગલું-દર-પગલું (અંગ્રેજીમાં)', 'અન્ય ભાષાઓ:'],
    pa: ['ਵੀਡੀਓ: ਔਨਲਾਈਨ ਦਾਨ ਕਿਵੇਂ ਦੇਣਾ ਹੈ (ECPay)', 'ਫ਼ੋਨ ਤੇ ਕਦਮ-ਦਰ-ਕਦਮ (ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ)', 'ਹੋਰ ਭਾਸ਼ਾਵਾਂ:'],
    my: ['ဗီဒီယို: အွန်လိုင်း လှူဒါန်းနည်း (ECPay)', 'ဖုန်းပေါ်တွင် အဆင့်ဆင့် (အင်္ဂလိပ်လို)', 'အခြား ဘာသာများ:'],
    ha: ['Bidiyo: yadda ake bayar da gudummawa ta intanet (ECPay)', 'Mataki-mataki a waya (da Turanci)', 'Wasu harsuna:']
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
  /*SA_FUND_VIDEOS*/
  // 2026/12/24 郭南宏：綠界教學旁再加「聰動二十年」「募款影片《一起走的路》」兩顆按鈕（國台客英；其他外語先連英語版，還沒有英語版就連國語版）
  // 台語、客語、英語版上傳後，在下面補上影片編號（zh 國語、nan 台語、hak 客語、en 英語），「其他語言」那一行會自動出現。
  const SA_FUND_VIDEOS = {
    twenty: {zh: 'neBDbz3oaAY', nan: 'i5aPYQwq7ds', hak: 'zcF689vBbVI', en: 'EDfBjPG3Zyw'},
    walk: {zh: 'nVRcPuwUt9I', nan: 'I3-_aybEbig', hak: 'FzBpxagG2Ug', en: 'IEXEqtzfjio'}
  };
  const SA_FUND_TEXT = {"zh-TW": ["聰動二十年｜這條路，一起走", "33 分鐘紀錄影片・中英字幕", "募款影片《一起走的路》", "巴金森病友與家屬的真實故事・中英字幕"], "nan": ["聰動二十年｜這條路，一起走", "33 分鐘紀錄影片・中英字幕", "募款影片《一起走的路》", "巴金森病友與家屬的真實故事・中英字幕"], "hak": ["聰動二十年｜這條路，一起走", "33 分鐘紀錄影片・中英字幕", "募款影片《一起走的路》", "巴金森病友與家屬的真實故事・中英字幕"], "zh-CN": ["聪动二十年｜这条路，一起走", "33 分钟纪录影片・中英字幕", "募款影片《一起走的路》", "帕金森病友与家属的真实故事・中英字幕"], "en": ["SmartAction at 20 | Walking This Road Together", "33-min documentary · English subtitles", "Fundraising film: Walking Together", "Real stories of people with Parkinson's and their families · English subtitles"], "ja": ["スマートアクション20年｜この道を、ともに", "33分のドキュメンタリー・英語字幕", "募金ムービー『ともに歩む道』", "パーキンソン病の患者と家族の実話・英語字幕"], "ko": ["스마트액션 20년 | 이 길을 함께", "33분 다큐멘터리 · 영어 자막", "모금 영상 〈함께 걷는 길〉", "파킨슨병 환우와 가족의 실제 이야기 · 영어 자막"], "fr": ["SmartAction, 20 ans | Faire ce chemin ensemble", "Documentaire de 33 min · sous-titres anglais", "Film de collecte : Marcher ensemble", "Témoignages de malades de Parkinson et de leurs familles · sous-titres anglais"], "es": ["SmartAction, 20 años | Recorrer este camino juntos", "Documental de 33 min · subtítulos en inglés", "Video solidario: Caminar juntos", "Historias reales de personas con Parkinson y sus familias · subtítulos en inglés"], "vi": ["SmartAction 20 năm | Cùng nhau đi con đường này", "Phim tài liệu 33 phút · phụ đề tiếng Anh", "Phim gây quỹ: Cùng nhau bước đi", "Câu chuyện thật của người bệnh Parkinson và gia đình · phụ đề tiếng Anh"], "th": ["20 ปีสมาร์ทแอคชัน | เดินเส้นทางนี้ไปด้วยกัน", "สารคดี 33 นาที · คำบรรยายภาษาอังกฤษ", "วิดีโอระดมทุน: เดินไปด้วยกัน", "เรื่องจริงของผู้ป่วยพาร์กินสันและครอบครัว · คำบรรยายภาษาอังกฤษ"], "id": ["20 Tahun SmartAction | Menempuh jalan ini bersama", "Film dokumenter 33 menit · teks bahasa Inggris", "Video penggalangan dana: Berjalan Bersama", "Kisah nyata penderita Parkinson dan keluarganya · teks bahasa Inggris"], "ms": ["20 Tahun SmartAction | Menempuh jalan ini bersama", "Dokumentari 33 minit · sari kata bahasa Inggeris", "Video kutipan derma: Berjalan Bersama", "Kisah benar pesakit Parkinson dan keluarga · sari kata bahasa Inggeris"], "fil": ["20 Taon ng SmartAction | Sama-samang tahakin ang landas", "33-minutong dokumentaryo · English subtitles", "Fundraising video: Sama-samang Lumakad", "Totoong kuwento ng may Parkinson's at ng kanilang pamilya · English subtitles"], "de": ["20 Jahre SmartAction | Diesen Weg gemeinsam gehen", "Dokumentarfilm, 33 Min. · englische Untertitel", "Spendenfilm: Gemeinsam gehen", "Wahre Geschichten von Menschen mit Parkinson und ihren Familien · englische Untertitel"], "pt": ["20 anos de SmartAction | Percorrer este caminho juntos", "Documentário de 33 min · legendas em inglês", "Vídeo de arrecadação: Caminhar juntos", "Histórias reais de pessoas com Parkinson e suas famílias · legendas em inglês"], "it": ["20 anni di SmartAction | Percorrere questa strada insieme", "Documentario di 33 min · sottotitoli in inglese", "Video di raccolta fondi: Camminare insieme", "Storie vere di persone con il Parkinson e delle loro famiglie · sottotitoli in inglese"], "ru": ["SmartAction — 20 лет | Пройти этот путь вместе", "Документальный фильм, 33 мин · английские субтитры", "Фильм для сбора средств: «Идти вместе»", "Реальные истории людей с болезнью Паркинсона и их семей · английские субтитры"], "hi": ["स्मार्टऐक्शन के 20 वर्ष | यह राह, साथ मिलकर", "33 मिनट का वृत्तचित्र · अंग्रेज़ी उपशीर्षक", "धन-संग्रह फ़िल्म: साथ चलें", "पार्किंसन से पीड़ित लोगों और उनके परिवारों की सच्ची कहानियाँ · अंग्रेज़ी उपशीर्षक"], "tr": ["SmartAction 20 yaşında | Bu yolu birlikte yürümek", "33 dakikalık belgesel · İngilizce altyazı", "Bağış filmi: Birlikte Yürümek", "Parkinson hastalarının ve ailelerinin gerçek hikâyeleri · İngilizce altyazı"], "ar": ["سمارت أكشن في عامها العشرين: نمضي في هذا الطريق معًا", "فيلم وثائقي مدته 33 دقيقة · ترجمة إنجليزية", "فيلم جمع التبرعات: نسير معًا", "قصص حقيقية لمرضى باركنسون وعائلاتهم · ترجمة إنجليزية"], "bn": ["স্মার্টঅ্যাকশনের ২০ বছর | এই পথ, একসাথে", "৩৩ মিনিটের প্রামাণ্যচিত্র · ইংরেজি সাবটাইটেল", "তহবিল সংগ্রহের ভিডিও: একসাথে পথচলা", "পারকিনসন্স রোগী ও তাঁদের পরিবারের সত্যিকারের গল্প · ইংরেজি সাবটাইটেল"], "ur": ["اسمارٹ ایکشن کے 20 سال: یہ راستہ، مل کر", "33 منٹ کی دستاویزی فلم · انگریزی سب ٹائٹلز", "فنڈ ریزنگ فلم: مل کر چلنا", "پارکنسنز کے مریضوں اور ان کے اہلِ خانہ کی سچی کہانیاں · انگریزی سب ٹائٹلز"], "fa": ["بیست سال اسمارت‌اکشن | این راه را با هم می‌رویم", "مستند ۳۳ دقیقه‌ای · زیرنویس انگلیسی", "فیلم جذب کمک مالی: با هم قدم برمی‌داریم", "داستان‌های واقعی افراد مبتلا به پارکینسون و خانواده‌هایشان · زیرنویس انگلیسی"], "sw": ["SmartAction miaka 20 | Tukitembea njia hii pamoja", "Filamu ya hali halisi ya dakika 33 · manukuu ya Kiingereza", "Filamu ya kuchangisha fedha: Tukitembea pamoja", "Hadithi halisi za watu wenye Parkinson na familia zao · manukuu ya Kiingereza"], "pl": ["20 lat SmartAction | Idziemy tą drogą razem", "Film dokumentalny, 33 min · napisy angielskie", "Film zbiórki: Idziemy razem", "Prawdziwe historie osób z chorobą Parkinsona i ich rodzin · napisy angielskie"], "uk": ["SmartAction — 20 років | Ідемо цим шляхом разом", "Документальний фільм, 33 хв · англійські субтитри", "Фільм для збору коштів: Ідемо разом", "Справжні історії людей із хворобою Паркінсона та їхніх родин · англійські субтитри"], "nl": ["20 jaar SmartAction | Samen deze weg gaan", "Documentaire van 33 min · Engelse ondertitels", "Inzamelingsfilm: Samen op weg", "Echte verhalen van mensen met parkinson en hun families · Engelse ondertitels"], "ta": ["ஸ்மார்ட்ஆக்ஷன் 20 ஆண்டுகள் | இந்தப் பாதையில் இணைந்து", "33 நிமிட ஆவணப்படம் · ஆங்கில வசனம்", "நிதி திரட்டும் படம்: இணைந்து நடப்போம்", "பார்கின்சன் நோயாளிகள், குடும்பங்களின் உண்மைக் கதைகள் · ஆங்கில வசனம்"], "te": ["స్మార్ట్‌యాక్షన్ 20 ఏళ్లు | ఈ దారిలో కలిసి", "33 నిమిషాల డాక్యుమెంటరీ · ఇంగ్లీష్ ఉపశీర్షికలు", "నిధుల సేకరణ చిత్రం: కలిసి నడుద్దాం", "పార్కిన్సన్స్ బాధితులు, వారి కుటుంబాల నిజ కథలు · ఇంగ్లీష్ ఉపశీర్షికలు"], "mr": ["स्मार्टॲक्शनची २० वर्षे | ही वाट, एकत्र", "३३ मिनिटांचा माहितीपट · इंग्रजी उपशीर्षके", "निधी संकलन चित्रफीत: एकत्र चालूया", "पार्किन्सन्स रुग्ण आणि कुटुंबांच्या खऱ्या कथा · इंग्रजी उपशीर्षके"], "gu": ["સ્માર્ટએક્શનનાં 20 વર્ષ | આ માર્ગ, સાથે મળીને", "33 મિનિટની દસ્તાવેજી ફિલ્મ · અંગ્રેજી સબટાઇટલ", "ભંડોળ એકત્રીકરણ ફિલ્મ: સાથે ચાલીએ", "પાર્કિન્સન્સ દર્દીઓ અને પરિવારોની સાચી વાતો · અંગ્રેજી સબટાઇટલ"], "pa": ["ਸਮਾਰਟਐਕਸ਼ਨ ਦੇ 20 ਸਾਲ | ਇਹ ਰਾਹ, ਮਿਲ ਕੇ", "33 ਮਿੰਟ ਦੀ ਦਸਤਾਵੇਜ਼ੀ · ਅੰਗਰੇਜ਼ੀ ਉਪਸਿਰਲੇਖ", "ਫ਼ੰਡ ਇਕੱਠਾ ਕਰਨ ਦੀ ਫ਼ਿਲਮ: ਮਿਲ ਕੇ ਤੁਰੀਏ", "ਪਾਰਕਿੰਸਨ ਮਰੀਜ਼ਾਂ ਅਤੇ ਪਰਿਵਾਰਾਂ ਦੀਆਂ ਸੱਚੀਆਂ ਕਹਾਣੀਆਂ · ਅੰਗਰੇਜ਼ੀ ਉਪਸਿਰਲੇਖ"], "my": ["စမတ်အက်ရှင် နှစ် ၂၀ | ဤလမ်းကို အတူ", "၃၃ မိနစ် မှတ်တမ်းရုပ်ရှင် · အင်္ဂလိပ် စာတန်းထိုး", "ရန်ပုံငွေ ရုပ်ရှင်: အတူ လျှောက်လှမ်းကြစို့", "ပါကင်ဆန်လူနာများနှင့် မိသားစုများ၏ တကယ့်ဇာတ်လမ်းများ · အင်္ဂလိပ် စာတန်းထိုး"], "ha": ["SmartAction shekara 20 | Muna tafiya wannan hanya tare", "Fim ɗin gaskiya na minti 33 · rubutun Turanci", "Fim ɗin tara kuɗi: Muna tafiya tare", "Labaran gaskiya na masu cutar Parkinson da iyalansu · rubutun Turanci"]};
  (function () {
    const want = {'zh-TW': 'zh', 'zh-CN': 'zh', nan: 'nan', hak: 'hak'}[selected] || 'en';
    const t = SA_FUND_TEXT[selected] || SA_FUND_TEXT.en;
    const ecpay = document.querySelector('.sa-ecpay-video');
    const label = code => { const a = ecpay && ecpay.querySelector('[data-sa-ecpay-lang="' + code + '"]'); return a ? a.textContent : ({zh: '國語', nan: '台語', hak: '客語', en: 'English'})[code]; };
    const othersLabel = () => { const s = ecpay && ecpay.querySelector('[data-sa-ecpay="others"]'); return s ? s.textContent : 'Other languages:'; };
    document.querySelectorAll('.sa-fund-video').forEach(box => {
      const key = box.dataset.saFund, ids = SA_FUND_VIDEOS[key];
      if (!ids) return;
      const part = p => box.querySelector('[data-sa-fund-part="' + p + '"]');
      const id = ids[want] || ids.en || ids.zh;
      if (part('main')) part('main').href = 'https://youtu.be/' + id;
      if (t) {
        const k = key === 'twenty' ? 0 : 2;
        if (part('title')) part('title').textContent = t[k];
        if (part('sub')) part('sub').textContent = t[k + 1];
      }
      const have = ['zh', 'nan', 'hak', 'en'].filter(c => ids[c]);
      const o = part('others');
      if (o && have.length > 1) {
        o.textContent = '';
        const head = document.createElement('span'); head.textContent = othersLabel() + ' '; o.append(head);
        have.forEach((c, i) => {
          if (i) o.append('・');
          const a = document.createElement('a');
          a.href = 'https://youtu.be/' + ids[c]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = label(c);
          o.append(a);
        });
        o.hidden = false;
      }
    });
  })();
  /*SA_FUND_VIDEOS_END*/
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
  // 2026/12/23：德、葡、義、俄、印地、土耳其語各一個檔（language-more-<語言>.js），只載入選到的那一份；數字是版本
  const MORE_FILES = /*SA_MORE_FILES*/{"de":"1724db88f4","pt":"0a8b750475","it":"ff8abaac86","ru":"9b96ea7990","hi":"b81b9776bd","tr":"71714f72d3","ar":"ebe888e0e4","bn":"849623cfaf","ur":"8f7210b70a","fa":"5f825e0f94","sw":"ededcfbcdc","pl":"5b4ade6ed6","uk":"08f637310a","nl":"e8b48e4fb9","ta":"5492b9ffba","te":"56ae49e2db","mr":"eaa0119586","gu":"9c9d5e2fb4","pa":"f008b25599","my":"4e16a18ec6","ha":"ddcdf27521"}/*SA_MORE_FILES_END*/;
  if (isExtra) waits.push(loadScript(MORE_FILES[selected] ? 'language-more-' + selected + '.js?v=' + MORE_FILES[selected] : 'language-more.js?v=d01a14034d'));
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
