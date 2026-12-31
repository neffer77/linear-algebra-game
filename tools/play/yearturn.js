/* The turn of the year, in fights.
 *
 * On the old year's last evening the map card says the year's last win
 * waits, and the first campaign victory pays it; on the new year's first day
 * the first win pays more and names the foe the old year ended on. These
 * checks set the clock to both, read the map card and the lines, on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'yearturn',
  title: 'The turn of the year · the year\'s last win and its first',
  viewport: { width: 360, height: 780 },
  yearturn: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { Game.s.cleared['0:0'] = 'B'; Game.save(); YearTurn.now = () => new Date(2026, 11, 31, 20); UI.go('s-map'); });
    await sleep(300);
    const eve = await t.ev(() => ({ line: (document.getElementById('heroYearLast') || {}).textContent || '', wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    t.ok('on the last evening the map card says the last win waits', /The year's last win waits: 🪙 20/.test(eve.line), JSON.stringify(eve));
    t.ok('it fits a phone', eve.wide);
    const last = await t.ev(() => { const g0 = Game.s.gold, r = YearTurn.win({ mode: 'campaign', foe: REALMS[0].foes[0] }, Game.s); return { r, gained: Game.s.gold - g0, line: YearTurn.line(r, REALMS[0].foes[0].nm) }; });
    t.ok('the first victory that evening is the year\'s last win', last.r && last.r.kind === 'last' && last.gained === 20 && /The year's last win/.test(last.line), JSON.stringify(last));
    const first = await t.ev(() => { YearTurn.now = () => new Date(2027, 0, 1, 9); const g0 = Game.s.gold, f = REALMS[0].foes[1] || REALMS[0].foes[0], r = YearTurn.win({ mode: 'campaign', foe: f }, Game.s); return { r, gained: Game.s.gold - g0, line: YearTurn.line(r, f.nm) }; });
    t.ok('the new year\'s first win pays more and names where the old year ended', first.r && first.r.kind === 'first' && first.gained === 30 && /The old year ended on/.test(first.line), JSON.stringify(first));
  },
};
