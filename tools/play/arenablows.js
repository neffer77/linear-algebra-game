/* The next wave, in blows.
 *
 * Between waves the Arena named the next foe and its health. Now it says how
 * many right answers that foe takes, a clean streak from the first blow. These
 * checks run a real Arena on a phone, read the count, and strike it out blow
 * by blow as a fight does. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'arenablows',
  title: 'The next wave, in blows · the cleared card says how many right answers the next foe takes',
  viewport: { width: 360, height: 760 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const clear = (arg) => t.ev(([w, boost]) => {
      Prefs.d.motion = false;
      Arena.start(); Arena.wave = w; Arena.mods.dmg = boost;
      const odds = R.chance; R.chance = () => false;
      Arena.cleared(Battle.foe); R.chance = odds;
      const e = document.getElementById('arenaAhead'), f = Arena.ahead && Arena.ahead.f;
      const m = e && e.innerText.match(/🗡️ about (\d+) blows?/);
      const n = m ? +m[1] : 0, dmg = Game.weapon().dmg * Arena.mods.dmg;
      const at = k => { const per = Combat.strike(dmg, 1, k, false, false, 1, 1); return f.elite === 'armoured' && k < 3 ? Math.max(1, Math.round(per / 2)) : per; };
      let sum = 0; for (let k = 1; k < n; k++) sum += at(k);
      const d0 = Arena.mods.dmg; Arena.mods.dmg = 1; const base = Arena.blowsFor(f); Arena.mods.dmg = d0;
      return { text: e ? e.innerText.trim() : null, n, base, hp: f && f.hp, short: sum < f.hp, fells: sum + at(n) >= f.hp,
        fits: e ? e.getBoundingClientRect().right <= innerWidth : false, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, arg);
    let c = await clear([3, 1]);
    t.ok('the next foe says how many right answers it takes', c.n >= 1 && c.text.includes(`❤️ ${c.hp} · 🗡️ about ${c.n} `), JSON.stringify(c));
    t.ok('that many blows of a clean streak fell it, and one fewer does not', c.short && c.fells, JSON.stringify(c));
    t.ok('the line fits the phone', c.fits && c.wide, JSON.stringify(c));
    c = await clear([3, 3]);
    t.ok('a sharper blade from a boon takes fewer blows', c.n >= 1 && c.short && c.fells && (c.base === 1 ? c.n === 1 : c.n < c.base), JSON.stringify(c));
    c = await clear([19, 1]);
    t.ok('a deep wave counts too', c.n >= 1 && c.short && c.fells, JSON.stringify(c));
    await t.ev(() => { Arena.active = false; Arena.ahead = null; Game.s.arenaBest = 0; Game.s.gold = 0; Game.s.hp = Game.s.maxHp; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
