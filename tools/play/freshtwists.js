/* Fresh twists first.
 *
 * With all but one of the twists felled this sitting, every elite rolled
 * comes with the last one. These checks roll a beaten foe's rematch as an elite
 * five times on a phone and read its twist each time, then open the Bestiary
 * and read the line saying one is left. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'freshtwists',
  title: 'Fresh twists first · an elite comes with a twist not yet felled this sitting',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const got = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = 'B';
      Sitting.twists = Elite.ORDER.filter(k => k !== 'scholarly');
      const odds = Elite.CHANCE; Elite.CHANCE = 1; Elite.force = null;
      const out = [];
      for (let i = 0; i < 5; i++) { Battle.begin(0, 0); out.push(Battle.foe.elite || '-'); Battle.flee(); }
      Elite.CHANCE = odds;
      return out.join();
    });
    t.ok('every elite comes with the one twist left', got === 'scholarly,scholarly,scholarly,scholarly,scholarly', got);
    await t.ev(() => { UI.go('s-map'); UI.go('s-bestiary'); });
    await sleep(150);
    const p = await t.ev(() => {
      const d = document.getElementById('bestEliteList'); if (d) d.open = true;
      const e = document.getElementById('twistNext'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !!e && b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('the Bestiary says one is left, on a phone', p.text === '⭐ An elite comes with a twist you have not felled this sitting while any are left: 1 to go.' && p.fits && p.wide, JSON.stringify(p));
    await t.ev(() => { Sitting.twists = []; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
