// 表示言語（15 言語）。?lang= → 前回選んだ言語 → 端末の言語 → 英語 の順に決める。タイトル画面で切り替えも可能
const I18N = (() => {
  // 文言は js/lang/<言語>.js にある（このファイルより先に読み込む）
  const dict = window.I18N_DICT || {};
  // タイトル画面の切り替えに並べる順
  const LANGS = ['ja', 'en', 'es', 'pt', 'de', 'fr', 'it', 'ko', 'zh-TW', 'id', 'ru', 'vi', 'tr', 'th', 'ar'].filter(l => dict[l]);
  const RTL = ['ar'];

  // 'pt-BR' → 'pt'、'zh-Hant-TW' / 'zh-HK' → 'zh-TW'、'in' → 'id' のように対応言語へ寄せる。対応していなければ null
  function pick(code) {
    if (!code) return null;
    const c = String(code).replace('_', '-').toLowerCase();
    if (c.startsWith('zh')) return /hant|tw|hk|mo/.test(c) && dict['zh-TW'] ? 'zh-TW' : null;
    const base = c.split('-')[0] === 'in' ? 'id' : c.split('-')[0];
    return dict[base] ? base : null;
  }

  const STORE_KEY = 'jetstrike_lang';
  let saved = null;
  try { saved = localStorage.getItem(STORE_KEY); } catch (e) { /* 保存不可 */ }
  let urlLang = null;
  try { urlLang = new URLSearchParams(location.search).get('lang'); } catch (e) { /* 取得不可 */ }
  const devices = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
  let lang = pick(urlLang) || (dict[saved] ? saved : null) || devices.map(pick).find(Boolean) || 'en';
  const listeners = [];

  // t('msg.startSub', { s: 2 }) → 'STAGE 2　敵空母を撃沈せよ！'
  function t(key, vars) {
    let s = dict[lang][key];
    if (s === undefined) s = dict.en[key];
    if (s === undefined) return key;
    return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m)) : s;
  }

  // data-i18n（文字）/ data-i18n-html（タグを含む）/ data-i18n-href（リンク先）の付いた要素を書き換える
  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr';
    document.title = t('doc.title');
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll('[data-i18n-href]').forEach(el => { el.href = t(el.dataset.i18nHref); });
    const sel = document.getElementById('langSel');
    if (sel) sel.value = lang;
  }

  function setLang(l) {
    if (!dict[l] || l === lang) return;
    lang = l;
    try { localStorage.setItem(STORE_KEY, l); } catch (e) { /* 保存不可 */ }
    apply();
    listeners.forEach(f => f(l));
  }

  return {
    t, apply, setLang, LANGS,
    get lang() { return lang; },
    onChange(f) { listeners.push(f); },
  };
})();
