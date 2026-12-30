/* Wanted.
 *
 * Each week one beaten plain foe is posted wanted; beaten at A or better it
 * pays three times its gold, once a week. These checks give a new knight its
 * first three foes beaten, read the poster heading the map, follow it into
 * the fight, take the bounty at A, read the purse and the card's word, see
 * the poster taken, and read the Bestiary's count, on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'wanted',
  title: 'Wanted · a foe a week, three times its gold at A or better',
  viewport: { width: 390, height: 844 },
  wanted: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { ['0:0', '0:1', '0:2'].forEach(k => { Game.s.cleared[k] = 'B'; }); Game.save(); UI.go('s-map'); });
    await sleep(300);
    const poster = await t.ev(() => {
      const n = document.getElementById('wantedNode'), k = Wanted.of(Game.s.cleared, Wanted.week(new Date()));
      return { text: n ? n.textContent.replace(/\s+/g, ' ').trim() : '', k, nm: k ? REALMS[0].foes[+k.split(':')[1]].nm : '', wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('the map heads the campaign with the week\'s poster', poster.k && poster.text.includes('Wanted: ' + poster.nm) && /days? left/.test(poster.text) && /A or better for a bounty of 🪙 \d+/.test(poster.text), JSON.stringify(poster));
    t.ok('it fits a phone', poster.wide);
    await t.ev(() => document.getElementById('wantedNode').click());
    await sleep(300);
    const fight = await t.ev(() => ({ on: document.getElementById('s-battle').classList.contains('on'), key: Battle.ri + ':' + Battle.fi }));
    t.ok('the poster opens the fight', fight.on && fight.key === poster.k, JSON.stringify(fight));
    const won = await t.ev(() => {
      const f = REALMS[0].foes[Battle.fi], g0 = Game.s.gold;
      const r = Wanted.win({ mode: 'campaign', ri: 0, fi: Battle.fi, foe: f }, Game.s, true, 'A');
      return { r, gained: Game.s.gold - g0, want: f.gold * 3, line: Wanted.line(r, f.nm) };
    });
    t.ok('beaten at A it pays three times its gold', won.r && won.gained === won.want && won.r.pay === won.want, JSON.stringify(won));
    t.ok('the card says the bounty taken', /📜 Wanted, and taken: .*'s bounty of 🪙 \d+/.test(won.line), won.line);
    await t.ev(() => { Battle.over = 'flee'; UI.go('s-map'); });
    await sleep(300);
    const taken = await t.ev(() => (document.getElementById('wantedTaken') || {}).textContent || '');
    t.ok('the poster says the week\'s bounty is taken', /bounty, on .*, is taken/.test(taken), taken);
    await t.ev(() => UI.go('s-bestiary'));
    await sleep(300);
    const best = await t.ev(k => (document.querySelector('#best-0-' + k.split(':')[1] + ' .wantedBest') || {}).textContent || '', poster.k);
    t.ok('the Bestiary counts the bounty taken', /Bounty taken once/.test(best), best);
  },
};
