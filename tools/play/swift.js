/* Fight times.
 *
 * Each campaign fight is timed and the best per foe kept. These checks begin
 * a fight with the Meadow Slime on a new knight, see its clock start, time a
 * win against a best already kept, read the purse and the victory card's
 * word, and read the Bestiary's best time, on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'swift',
  title: 'Fight times · each foe\'s best time kept, and a new best paid',
  viewport: { width: 390, height: 844 },
  swift: true,
  async run(t) {
    await t.newKnight('Ada');
    const began = await t.ev(() => { Swift.t0 = 0; Battle.begin(0, 0); return Swift.t0 > 0; });
    t.ok('a campaign fight starts the clock', began);
    const won = await t.ev(() => {
      Game.s.foeTime = { '0:0': 90 }; const g0 = Game.s.gold;
      Swift.t0 = Date.now() - 40000;
      const r = Swift.win({ mode: 'campaign', foe: REALMS[0].foes[0] }, Game.s, '0:0');
      return { r, gained: Game.s.gold - g0, want: Math.max(1, Math.round(REALMS[0].foes[0].gold * 0.25)), kept: Game.s.foeTime['0:0'], line: Swift.line(REALMS[0].foes[0].nm, r) };
    });
    t.ok('a new best is kept and paid a quarter of the foe\'s gold', won.r.best && won.kept === won.r.secs && won.gained === won.want && won.r.secs <= 41, JSON.stringify(won));
    t.ok('the card says the new best', /⏱️ 4\ds: a new best against .*, past 1m 30s/.test(won.line), won.line);
    await t.ev(() => { Game.s.cleared['0:0'] = 'B'; Game.save(); UI.go('s-bestiary'); });
    await sleep(300);
    const row = await t.ev(() => ({ text: (document.querySelector('#best-0-0 .swiftBest') || {}).textContent || '', wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    t.ok('the Bestiary says the best time', /Best time 4\ds, inside a minute/.test(row.text), JSON.stringify(row));
    t.ok('it fits a phone', row.wide);
  },
};
