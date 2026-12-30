/* A nemesis.
 *
 * The foe that has felled the knight most, three times at the least, is its
 * nemesis. These checks give a new knight two falls to the Meadow Slime,
 * fell it a third time through the real fall card, read the card's word,
 * read the map's node and the Bestiary's count, then slay the nemesis and
 * read the purse and the card's word, on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'nemesis',
  title: 'A nemesis · the foe that felled you most pays three times its gold',
  viewport: { width: 390, height: 844 },
  nemesis: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { Game.s.foeFalls = { '0:0': 2 }; Game.s.cleared['0:0'] = 'B'; Game.save(); Battle.begin(0, 0); Battle.lesson = null; Battle.rite = null; Battle.lose(); });
    await sleep(1600);
    const fall = await t.ev(() => ({ born: (document.getElementById('nemesisBorn') || {}).textContent || '', n: (Game.s.foeFalls || {})['0:0'], wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    t.ok('the third fall names the foe a nemesis', fall.n === 3 && /it is your nemesis now/.test(fall.born), JSON.stringify(fall));
    t.ok('it fits a phone', fall.wide);
    await t.ev(() => UI.go('s-map'));
    await sleep(300);
    const node = await t.ev(() => (document.getElementById('nemesisNode') || {}).textContent.replace(/\s+/g, ' ') || '');
    t.ok('the map names the nemesis', /Your nemesis: .* felled you 3 times/.test(node) && /slay it for 🪙 \d+/.test(node), node);
    await t.ev(() => UI.go('s-bestiary'));
    await sleep(300);
    const best = await t.ev(() => (document.querySelector('#best-0-0 .nemesisBest') || {}).textContent || '');
    t.ok('the Bestiary counts the falls', /Felled you 3 times · 😈 your nemesis/.test(best), best);
    const won = await t.ev(() => {
      const f = REALMS[0].foes[0], g0 = Game.s.gold;
      const r = Nemesis.win({ mode: 'campaign', ri: 0, fi: 0, foe: f }, Game.s);
      return { r, gained: Game.s.gold - g0, want: f.gold * 3, line: Nemesis.line(r, f.nm), left: (Game.s.foeFalls || {})['0:0'] };
    });
    t.ok('slaying it pays three times its gold and clears its falls', won.r && won.gained === won.want && !won.left && /Your nemesis is slain/.test(won.line), JSON.stringify(won));
  },
};
