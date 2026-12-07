/* Elite waves.
 *
 * The third wave of every five comes as an elite with one twist, said on the
 * card before it, and pays half again its gold and a sure chest. These
 * checks clear the second wave on a phone and read the card's word on the
 * third, then fight the third, read its twist on the foe's bar, clear it
 * and count the gold and the chest. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'arenaelite',
  title: 'Elite waves · the third wave of every five comes as an elite with a twist, for half again and a chest',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const a = await t.ev(() => {
      Prefs.d.motion = false;
      window.__keep = [Bounty.bump, R.chance]; Bounty.bump = () => {};
      Arena.start(); Arena.wave = 2; Game.s.arenaBest = 20; Game.s.hp = Game.s.maxHp = 5000;
      R.chance = () => false; Arena.cleared(Battle.foe); R.chance = window.__keep[1];
      const e = document.getElementById('arenaEliteNext'), h = document.getElementById('arenaAhead'), f = Arena.ahead && Arena.ahead.f;
      return { text: e ? e.innerText.trim() : null, ahead: h ? h.innerText : '', w: Arena.ahead && Arena.ahead.w, elite: f && f.elite, nm: f && f.elite && Elite.KINDS[f.elite].nm,
        fits: !e || e.getBoundingClientRect().right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('the card before it says wave 3 comes as an elite, its twist and its pay, on a phone',
      a.w === 3 && !!a.elite && a.elite !== 'cunning' && a.text && a.text.startsWith(`⭐ Wave 3 comes as an elite. `) && a.text.includes(a.nm + ': ') && a.text.endsWith('It pays half again the gold and a sure chest.') && a.ahead.includes('⭐ ') && a.fits && a.wide, JSON.stringify(a));
    const b = await t.ev(() => {
      Arena.nextWave();
      Battle.lesson = null; Battle.rite = null;
      return { elite: Battle.foe.elite, bar: document.getElementById('foeName').textContent, w: Arena.wave };
    });
    t.ok('the wave fought is that elite, named on its bar', b.w === 3 && b.elite === a.elite && b.bar.includes('⭐ ' + a.nm), JSON.stringify(b));
    const c = await t.ev(() => {
      const foe = Battle.foe, g0 = Game.s.gold, purse = Math.round(foe.gold * Arena.mods.gold * 1.5);
      Battle.over = 'win'; Anim.stop();
      Arena.cleared(foe);
      const e = document.getElementById('arenaEliteWon');
      return { paid: Game.s.gold - g0, purse, text: e ? e.innerText.trim() : null, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('it pays half again its gold and says so', c.paid === c.purse && c.text === '⭐ An elite wave felled: half again the gold and a sure chest' && c.wide, JSON.stringify(c));
    await sleep(1100);
    const chest = await t.ev(() => !!Chest.pending || document.getElementById('chest').classList.contains('on'));
    t.ok('and a chest drops', chest, String(chest));
    await t.ev(() => {
      const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close();
      [Bounty.bump] = window.__keep; Arena.active = false; Game.s.arenaBest = 0; Game.s.hp = Game.s.maxHp = Game.maxHp(); UI.go('s-map');
    });
    await sleep(300);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
