/* A pack.
 *
 * After an ambush beaten off without a miss, one time in three another beaten
 * foe springs at once, its gold rising, up to three in a pack. These checks
 * spring the second of a pack after a clean ambush, read its offer, fight it,
 * read the fight's line, and beat a third for the whole pack's purse, on a
 * phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'ambushpack',
  title: 'A pack · a clean ambush may bring another, its gold rising, three at most',
  viewport: { width: 390, height: 844 },
  ambush: true,
  async run(t) {
    await t.newKnight('Ada');
    const sprung = await t.ev(() => {
      Game.s.cleared['0:0'] = 'B'; Game.s.cleared['0:1'] = 'B'; Game.s.cleared['0:2'] = 'B'; Game.save();
      const B = { mode: 'campaign', ri: 0, fi: 1, realm: REALMS[0], foe: Ambush.make(REALMS[0].foes[1], 0), missed: 0 };
      const p = Ambush.roll(B, 0.1);
      UI.go('s-result');
      document.getElementById('resultBody').innerHTML = Ambush.offer();
      return { p, text: (document.getElementById('ambush') || {}).textContent || '', wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('a clean ambush brings another of the pack', sprung.p && sprung.p.chain === 1 && /Another springs! .*The second of a pack of 3/.test(sprung.text), JSON.stringify(sprung));
    t.ok('it fits a phone', sprung.wide);
    await t.ev(() => document.getElementById('ambushGo').click());
    await sleep(400);
    const fight = await t.ev(p => {
      Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep(); Battle.updateBars();
      const f = REALMS[0].foes[p.fi];
      return { chain: Battle.foe.chain, gold: Battle.foe.gold, want: Math.round(f.gold * 3), line: document.getElementById('comboTxt').textContent };
    }, sprung.p);
    t.ok('its gold rises half again', fight.chain === 1 && fight.gold === fight.want, JSON.stringify(fight));
    t.ok('the fight says which of the pack it is', /second of the pack, no miss yet/.test(fight.line), fight.line);
    const won = await t.ev(() => {
      const f = REALMS[0].foes[0], g0 = Game.s.gold;
      const r = Ambush.win({ mode: 'campaign', ri: 0, fi: 0, foe: Ambush.make(f, 2), missed: 0 }, Game.s);
      return { r, gained: Game.s.gold - g0, line: Ambush.line(r), packs: Game.s.ambushPacks };
    });
    t.ok('a whole pack beaten off pays more, and is counted', won.r && won.r.pack === 15 && won.gained === 25 && won.packs === 1 && /A whole pack of 3 beaten off/.test(won.line), JSON.stringify(won));
  },
};
