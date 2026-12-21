// Google Play 用スクリーンショットの撮影（npm run build して www/ を http://localhost:8123 で配信してから）
// 使い方: NODE_PATH=$(npm root -g) node scripts/store/shots.js <出力先> ja,en,... （CLEAN=1 でフィーチャーグラフィック用の文字なし画面も撮る）
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2];
const LANGS = (process.argv[3] || 'ja').split(',');
const BASE = 'http://localhost:8123/index.html';
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  for (const lang of LANGS) {
    const dir = path.join(OUT, lang); fs.mkdirSync(dir, { recursive: true });
    const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2, hasTouch: true });
    const page = await ctx.newPage();
    page.on('pageerror', e => console.log(lang, 'pageerror', e.message));
    await page.goto(`${BASE}?lang=${lang}&r=${Date.now()}`);
    await page.waitForFunction(() => window.__game);
    await sleep(2500);
    const ev = (f, a) => page.evaluate(f, a);
    const shot = async name => { await page.screenshot({ path: path.join(dir, name + '.png') }); console.log(lang, name); };
    const waitFor = async (f, ms = 90000) => { const t0 = Date.now(); while (!(await ev(f))) { if (Date.now() - t0 > ms) return false; await sleep(100); } return true; };
    const gsleep = async sec => { const t0 = await ev(() => __game.G.t); await waitFor(new Function(`return __game.G.t >= ${t0 + sec}`)); };
    const hpFix = () => ev(() => { __game.player.hp = 100; });
    const godOn = () => ev(() => { const g = __game; g._god && clearInterval(g._god); g._god = setInterval(() => { g.player.hp = 1e5; g.player.fuel = Math.max(g.player.fuel, 80); }, 50); });
    const godOff = () => ev(() => { const g = __game; clearInterval(g._god); g._god = null; g.player.hp = 100; });

    // 1 タイトル
    await shot('1-title');
    // 2 カタパルト射出
    await page.tap('#startBtn');
    await waitFor(() => __game.G.state === 'deck');
    await waitFor(() => __game.G.ready);
    await page.tap('#tAct');
    await waitFor(() => __game.G.launchPhase === 'cat');
    await gsleep(0.4);
    await shot('2-launch');
    await waitFor(() => __game.G.state === 'flight');
    await godOn();
    await ev(() => { __game.G.guide.found = true; });
    await gsleep(3.2);
    // 3 空中戦：敵機の斜め後ろにつけて機銃で撃墜した瞬間
    const kills0 = await ev(() => __game.G.kills);
    for (let i = 0; i < 12; i++) {
      await ev(() => {
        const g = __game, p = g.player, e = g.enemies.find(x => x.alive), T = THREE;
        const side = new T.Vector3().crossVectors(e.dir, new T.Vector3(0, 1, 0)).normalize();
        p.pos.copy(e.pos).addScaledVector(e.dir, -200).addScaledVector(side, 14).add(new T.Vector3(0, -10, 0));
        p.quat.setFromRotationMatrix(new T.Matrix4().lookAt(p.pos, e.pos, new T.Vector3(0, 1, 0)));
        p.speed = e.speed + 15; p.vel.set(0, 0, -1).applyQuaternion(p.quat).multiplyScalar(p.speed);
        g.keys.Space = true;
      });
      await gsleep(0.3);
      if (await ev(k => __game.G.kills > k, kills0)) break;
    }
    await gsleep(0.45);
    await godOff(); await shot('3-dogfight'); await godOn();
    await ev(() => { __game.keys.Space = false; });
    // 4 敵空母にミサイル命中
    const aimCarrier = (dist, alt) => ev(([dist, alt]) => {
      const g = __game, p = g.player, c = g.enemyCarrier, T = THREE;
      const a = Math.random() * Math.PI * 2;
      p.pos.set(c.pos.x + Math.cos(a) * dist, alt, c.pos.z + Math.sin(a) * dist);
      const tgt = c.pos.clone().add(new T.Vector3(0, 18, 0));
      p.quat.setFromRotationMatrix(new T.Matrix4().lookAt(p.pos, tgt, new T.Vector3(0, 1, 0)));
      p.speed = 230; p.vel.set(0, 0, -1).applyQuaternion(p.quat).multiplyScalar(p.speed);
      p.msl = 4;
      for (const e of g.enemies) if (e.pos.distanceTo(p.pos) < 1500) e.pos.y += 3000;
    }, [dist, alt]);
    await aimCarrier(1600, 260);
    await waitFor(() => __game.player.locked && __game.player.lockTarget === __game.enemyCarrier, 5000);
    await ev(() => __game.fireMissile());
    await waitFor(() => __game.enemyCarrier.hp < __game.enemyCarrier.maxHp, 6000);
    await gsleep(0.12);
    await godOff(); await shot('4-missile-hit'); await godOn();
    // 5 敵空母撃沈
    for (let i = 0; i < 5; i++) {
      await ev(() => { __game.enemyCarrier.hp = Math.min(__game.enemyCarrier.hp, 4); });
      await aimCarrier(1300, 230);
      await waitFor(() => __game.player.locked && __game.player.lockTarget === __game.enemyCarrier, 5000);
      await ev(() => __game.fireMissile());
      if (await waitFor(() => !__game.enemyCarrier || !__game.enemyCarrier.alive, 6000)) break;
    }
    await gsleep(1.0);
    await godOff(); await shot('5-carrier-sunk'); await godOn();
    if (process.env.CLEAN) { // フィーチャーグラフィック用：画面の文字を消した同じ場面
      await ev(() => { ['hud', 'touch', 'overlay', 'vignette'].forEach(id => { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; }); });
      await page.screenshot({ path: path.join(dir, 'clean-sunk.png') });
      await ev(() => { ['hud', 'touch', 'overlay', 'vignette'].forEach(id => { const e = document.getElementById(id); if (e) e.style.visibility = ''; }); });
    }
    // 6 着艦・給油（沈む空母にぶつからないよう上昇してから）
    await ev(() => { const p = __game.player; p.pos.y += 800; p.quat.set(0, 0, 0, 1); p.vel.set(0, 0, -200); });
    await gsleep(2.5);
    await ev(() => {
      const g = __game, p = g.player, h = g.home, T = THREE;
      p.pos.set(h.pos.x + 400, 500, h.pos.z + 2000);
      p.quat.setFromRotationMatrix(new T.Matrix4().lookAt(p.pos, h.pos, new T.Vector3(0, 1, 0)));
      p.speed = 150; p.vel.set(0, 0, -1).applyQuaternion(p.quat).multiplyScalar(p.speed);
      g.tryLanding();
    });
    await waitFor(() => __game.G.state === 'deck', 180000);
    await gsleep(0.15);
    await godOff();
    await ev(() => { __game.player.fuel = 46; });
    await shot('6-landing');
    // 7 結果
    await waitFor(() => __game.G.ready, 180000);
    await ev(() => __game.tryLaunch());
    await waitFor(() => __game.G.state === 'flight');
    await gsleep(0.5);
    await ev(() => { const g = __game; g.G.lives = 1; g.player.pos.set(g.home.pos.x + 3000, -2, g.home.pos.z + 3000); });
    await waitFor(() => !document.getElementById('gameover').classList.contains('hidden'), 180000);
    await sleep(1200);
    await shot('7-result');
    await ctx.close();
  }
  await browser.close();
})();
