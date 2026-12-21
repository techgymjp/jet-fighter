// 撮った画面に見出し（docs/store/play/text/<言語>.json の headlines）を入れ、docs/store/play/<言語コード>/ に書き出す
// 使い方: NODE_PATH=$(npm root -g) node scripts/store/compose.js <撮影の出力先> docs/store/play/text . ja,en,...
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const [SHOTS, STORE, REPO] = process.argv.slice(2, 5); const LANGS = process.argv[5].split(',');
const LOC = { ja: 'ja-JP', en: 'en-US', es: 'es-419', pt: 'pt-BR', de: 'de-DE', fr: 'fr-FR', it: 'it-IT', ko: 'ko-KR', 'zh-TW': 'zh-TW', id: 'id', ru: 'ru-RU', vi: 'vi', tr: 'tr-TR', th: 'th', ar: 'ar' };
const ORDER = ['5-carrier-sunk', '3-dogfight', '2-launch', '4-missile-hit', '6-landing', '7-result'];
const FONT = `'Noto Sans', 'Noto Sans CJK JP', 'Noto Sans Thai', 'Noto Sans Arabic', sans-serif`;
const uri = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const lang of LANGS) {
    const st = JSON.parse(fs.readFileSync(path.join(STORE, lang + '.json'), 'utf8'));
    const out = path.join(REPO, 'docs/store/play', LOC[lang], 'screenshots'); fs.mkdirSync(out, { recursive: true });
    for (const f of fs.readdirSync(out)) fs.rmSync(path.join(out, f));
    const rtl = lang === 'ar';
    for (let i = 0; i < ORDER.length; i++) {
      const head = st.headlines[i];
      await page.setContent(`<html lang="${lang}" dir="${rtl ? 'rtl' : 'ltr'}"><body style="margin:0;width:1920px;height:1080px;overflow:hidden;background:#000">
        ${ORDER[i] === '7-result'
          ? `<img src="${uri(path.join(SHOTS, lang, ORDER[i] + '.png'))}" style="position:absolute;inset:0;width:1920px;height:1080px;filter:blur(14px) brightness(.6)">
             <img src="${uri(path.join(SHOTS, lang, ORDER[i] + '.png'))}" style="position:absolute;left:384px;top:212px;width:1152px;height:648px;border-radius:18px;box-shadow:0 10px 40px rgba(0,0,0,.7)">`
          : `<img src="${uri(path.join(SHOTS, lang, ORDER[i] + '.png'))}" style="position:absolute;inset:0;width:1920px;height:1080px">`}
        <div style="position:absolute;left:0;right:0;top:0;height:300px;background:linear-gradient(rgba(0,10,30,.92),rgba(0,10,30,.75) 55%,rgba(0,10,30,0))"></div>
        <div id="h" style="position:absolute;left:120px;right:120px;top:34px;text-align:center;font-family:${FONT};font-weight:900;font-size:112px;line-height:1.15;color:#fff;white-space:nowrap;
          text-shadow:0 0 18px rgba(255,120,0,.75),0 6px 0 #c84a00,0 8px 22px rgba(0,0,0,.8)">${head}</div></body></html>`);
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => { const h = document.getElementById('h'); let s = 112; while (h.scrollWidth > h.clientWidth && s > 50) { s -= 4; h.style.fontSize = s + 'px'; } });
      await page.screenshot({ path: path.join(out, `${i + 1}.jpg`), type: 'jpeg', quality: 90 });
    }
    // フィーチャーグラフィック 1024×500：タイトルは Google Play の登録名（storeTitle）
    const title = st.storeTitle; const m = title.match(/^JET STRIKE\s*[:：]?\s*(.*)$/); const sub = m ? m[1] : '';
    const fp = await browser.newPage({ viewport: { width: 1024, height: 500 } });
    await fp.setContent(`<html lang="${lang}" dir="${rtl ? 'rtl' : 'ltr'}"><body style="margin:0;width:1024px;height:500px;overflow:hidden;background:#0a1830;font-family:${FONT}">
      <img src="${uri(path.join(SHOTS, 'ja', 'clean-sunk.png'))}" style="position:absolute;left:0;top:-12px;width:1024px;height:576px;object-fit:cover">
      <div style="position:absolute;inset:0;background:linear-gradient(${rtl ? '270deg' : '90deg'},rgba(0,12,35,.92) 0,rgba(0,12,35,.8) 55%,rgba(0,12,35,0) 85%)"></div>
      <div style="position:absolute;top:0;bottom:0;${rtl ? 'right' : 'left'}:64px;width:560px;display:flex;flex-direction:column;justify-content:center;gap:10px">
        <div style="display:flex;align-items:center;gap:22px">
          <img src="${uri(path.join(REPO, 'docs/store/icon-512.png'))}" style="width:118px;height:118px;border-radius:26px;box-shadow:0 6px 18px rgba(0,0,0,.6)">
          <div dir="ltr" style="font-weight:900;font-size:74px;line-height:1;color:#fff;letter-spacing:2px;font-style:italic;text-shadow:0 0 16px rgba(255,120,0,.8),0 5px 0 #c84a00">JET STRIKE</div>
        </div>
        <div id="sub" style="font-weight:800;font-size:44px;color:#ffd27a;white-space:nowrap;text-shadow:0 3px 10px rgba(0,0,0,.8)">${sub}</div>
        <div id="tag" style="font-weight:700;font-size:30px;color:#fff;line-height:1.3;text-shadow:0 2px 8px rgba(0,0,0,.9)">${st.tagline}</div>
      </div></body></html>`);
    await fp.evaluate(() => document.fonts.ready);
    await fp.evaluate(() => { for (const id of ['sub', 'tag']) { const e = document.getElementById(id); let s = parseFloat(getComputedStyle(e).fontSize); e.style.whiteSpace = 'nowrap'; while (e.scrollWidth > 560 && s > 16) { s -= 2; e.style.fontSize = s + 'px'; } } });
    const fg = path.join(REPO, 'docs/store/play', LOC[lang], 'feature-graphic.png');
    await fp.screenshot({ path: fg, omitBackground: false });
    await fp.close();
    console.log(lang, 'composed');
  }
  await browser.close();
})();
