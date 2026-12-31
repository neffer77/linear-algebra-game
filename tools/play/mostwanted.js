/* Most wanted.
 *
 * Once the week's bounty is taken, a second poster goes up for a beaten boss,
 * paid at S. These checks give a new knight the first realm beaten and the
 * week's bounty taken, read the second poster on the map, open its fight,
 * and take its bounty, on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'mostwanted',
  title: 'Most wanted · a beaten boss posted once the week\'s bounty is taken, paid at S',
  viewport: { width: 360, height: 780 },
  wanted: true,
  async run(t) {
    await t.newKnight('Ada');
    const bi = await t.ev(() => {
      REALMS[0].foes.forEach((f, i) => { Game.s.cleared['0:' + i] = 'B'; });
      Game.s.wanted = { wk: Wanted.week(new Date()), run: 1 }; Game.save();
      UI.go('s-map');
      return REALMS[0].foes.findIndex(f => f.boss);
    });
    await sleep(300);
    const poster = await t.ev(() => ({ node: ((document.getElementById('mostNode') || {}).textContent || '').replace(/\s+/g, ' '), taken: (document.getElementById('wantedTaken') || {}).textContent || '', wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    t.ok('the second poster goes up under the taken one', /Most wanted: .* beat it at S for a bounty of 🪙 \d+/.test(poster.node) && /is taken/.test(poster.taken), JSON.stringify(poster));
    t.ok('it fits a phone', poster.wide);
    await t.ev(() => { const n = document.getElementById('mostNode'); if (n) n.click(); });
    await sleep(400);
    const fight = await t.ev(() => ({ on: document.getElementById('s-battle').classList.contains('on'), fi: Battle.fi, boss: !!(Battle.foe && Battle.foe.boss) }));
    t.ok('the poster opens the boss fight', fight.on && fight.boss, JSON.stringify(fight));
    const won = await t.ev(i => {
      const f = REALMS[0].foes[i], g0 = Game.s.gold;
      const r = Wanted.mostWin({ mode: 'campaign', ri: 0, fi: i, foe: f }, Game.s, 'S');
      return { r, gained: Game.s.gold - g0, want: Math.round(f.gold * 2), line: Wanted.mostLine(r, f.nm) };
    }, bi);
    t.ok('beaten at S it pays twice its gold', won.r && won.gained === won.want && /Most wanted, and taken/.test(won.line), JSON.stringify(won));
    await t.ev(() => { Battle.over = 'flee'; UI.go('s-map'); });
    await sleep(300);
    t.ok('then the second poster comes down', await t.ev(() => !document.getElementById('mostNode')));
  },
};
