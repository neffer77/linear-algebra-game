/* The nemesis grows.
 *
 * A nemesis's bounty grows with every fall past the third, its realm is
 * marked on the map, and once slain the Bestiary calls it avenged. These
 * checks give a new knight a nemesis felled-by three times, fall a fourth,
 * read the fall card, the map's node and the realm's mark, then slay it and
 * read the Bestiary, on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'nemesisgrow',
  title: 'The nemesis grows · its bounty rises with each fall, avenged once slain',
  viewport: { width: 360, height: 780 },
  nemesis: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { Game.s.foeFalls = { '0:0': 3 }; Game.s.cleared['0:0'] = 'B'; Game.save(); Battle.begin(0, 0); Battle.lesson = null; Battle.rite = null; Battle.lose(); });
    await sleep(1600);
    const fall = await t.ev(() => ({ fell: (document.getElementById('nemesisFell') || {}).textContent || '', want: Math.round(REALMS[0].foes[0].gold * 3.5), wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    t.ok('the fourth fall says the bounty grows', fall.fell.includes(`Its bounty grows to 🪙 ${fall.want}.`), JSON.stringify(fall));
    t.ok('it fits a phone', fall.wide);
    await t.ev(() => UI.go('s-map'));
    await sleep(300);
    const map = await t.ev(() => ({ node: ((document.getElementById('nemesisNode') || {}).textContent || '').replace(/\s+/g, ' '), marks: document.querySelectorAll('.rNem').length, want: Math.round(REALMS[0].foes[0].gold * 3.5) }));
    t.ok('the map offers the grown bounty', map.node.includes(`slay it for 🪙 ${map.want}`), JSON.stringify(map));
    t.ok('the realm holding the nemesis is marked', map.marks === 1, String(map.marks));
    await t.ev(() => { Nemesis.win({ mode: 'campaign', ri: 0, fi: 0, foe: REALMS[0].foes[0] }, Game.s); Game.save(); UI.go('s-bestiary'); });
    await sleep(300);
    const best = await t.ev(() => (document.querySelector('#best-0-0 .nemesisBest') || {}).textContent || '');
    t.ok('the Bestiary calls it avenged', /Avenged/.test(best), best);
  },
};
