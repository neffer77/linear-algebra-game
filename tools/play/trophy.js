/* The trophy wall.
 *
 * A nemesis slain, a whole ambush pack beaten off and a most-wanted boss
 * taken each hang a trophy, shown on the Bestiary's wall. These checks slay a
 * nemesis and beat off a pack on a new knight, then read the wall on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'trophy',
  title: 'The trophy wall · the road\'s great deeds hang in the Bestiary',
  viewport: { width: 360, height: 780 },
  trophy: true,
  nemesis: true,
  ambush: true,
  async run(t) {
    await t.newKnight('Ada');
    const won = await t.ev(() => {
      Game.s.cleared['0:0'] = 'B'; Game.s.cleared['0:1'] = 'B'; Game.s.foeFalls = { '0:0': 3 };
      const f = REALMS[0].foes[0];
      Nemesis.win({ mode: 'campaign', ri: 0, fi: 0, foe: f }, Game.s);
      Ambush.win({ mode: 'campaign', ri: 0, fi: 1, foe: Ambush.make(REALMS[0].foes[1], 2), missed: 0 }, Game.s);
      Game.save();
      return { n: Game.s.trophyN, kinds: (Game.s.trophies || []).map(x => x.k).join() };
    });
    t.ok('a nemesis slain and a pack beaten off each hang a trophy', won.n === 2 && won.kinds === 'pack,nemesis', JSON.stringify(won));
    await t.ev(() => UI.go('s-bestiary'));
    await sleep(300);
    const wall = await t.ev(() => ({ text: ((document.getElementById('trophyWall') || {}).textContent || '').replace(/\s+/g, ' '), wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    t.ok('the Bestiary hangs them on its wall, newest first', /Trophy wall · 2/.test(wall.text) && wall.text.indexOf('Pack beaten off') < wall.text.indexOf('Nemesis slain') && wall.text.indexOf('Pack') >= 0, JSON.stringify(wall));
    t.ok('it fits a phone', wall.wide);
  },
};
