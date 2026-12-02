/* The elite twists, in the Bestiary.
 *
 * Once a foe is beaten, the Bestiary folds a list under its count: every
 * twist an elite can come back with, its sign and what it does. These checks
 * open the Bestiary on a phone with nothing beaten and with one foe beaten,
 * unfold the list and read it. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'bestelite',
  title: 'The elite twists, in the Bestiary · once a foe is beaten, every twist with its sign and what it does',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const look = async () => {
      await t.ev(() => { UI.go('s-map'); UI.go('s-bestiary'); });
      await sleep(150);
      return t.ev(() => {
        const d = document.getElementById('bestEliteList');
        if (d) d.open = true;
        const rows = d ? [...d.querySelectorAll('.bestElite')] : [];
        const b = d && d.getBoundingClientRect();
        return { has: !!d, summary: d ? d.querySelector('summary').textContent : '', ks: rows.map(r => r.dataset.k).join(), texts: rows.map(r => r.textContent),
          want: Elite.ORDER.map(k => `${Elite.KINDS[k].ic} ${Elite.KINDS[k].nm}: ${Elite.KINDS[k].say}`), order: Elite.ORDER.join(),
          fits: !!d && b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      });
    };
    let p = await look();
    t.ok('with nothing beaten, the Bestiary lists no twists', !p.has, JSON.stringify(p));
    await t.ev(() => { Game.s.cleared['0:0'] = 'B'; });
    p = await look();
    t.ok('one foe beaten, it folds every twist in order', p.has && p.summary === `⭐ The ${p.want.length} elite twists a beaten foe can come back with` && p.ks === p.order, JSON.stringify(p));
    t.ok('each with its sign, name and what it does', p.texts.length === p.want.length && p.want.length >= 6 && p.texts.every((x, i) => x === p.want[i]), JSON.stringify(p.texts));
    t.ok('and it fits the phone', p.fits && p.wide, JSON.stringify(p));
    await t.ev(() => { delete Game.s.cleared['0:0']; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
