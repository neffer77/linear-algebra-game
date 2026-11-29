/* The ways out of a fall, side by side.
 *
 * A fall ended in a stack of full-width buttons, and with a rest, a retry and
 * a drill above them the Tome and the map were pushed off a phone's screen.
 * They now share one row, as the victory card's ways out do, so the stack is
 * a row shorter. These checks fall on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'fellways',
  title: 'The ways out of a fall, side by side · the Tome and the map share a row',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    await t.ev(() => {
      Prefs.d.motion = false;
      const odds = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = odds;
      Game.s.gold = 500;
      Battle.lose();
    });
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    await sleep(400);
    const row = await t.ev(() => {
      const r = document.getElementById('fellWays');
      if (!r) return null;
      const b = [...r.querySelectorAll('button')].map(x => x.getBoundingClientRect());
      return { n: b.length, text: r.innerText.replace(/\s+/g, ' ').trim(), oneRow: b.length === 2 && Math.abs(b[0].top - b[1].top) < 1,
        fits: b.every(x => x.right <= innerWidth + 1 && x.left >= -1), wide: document.documentElement.scrollWidth <= innerWidth + 1,
        last: r === document.getElementById('resultBody').lastElementChild };
    });
    t.ok('the Tome and the map share one row at the foot of a fall', row && row.n === 2 && row.oneRow && row.last && /The Tome/.test(row.text) && /The map/.test(row.text), JSON.stringify(row));
    t.ok('and fit a phone', row && row.fits && row.wide, JSON.stringify(row));
    await t.ev(() => document.querySelector('#fellWays button').click());
    t.eq('the first opens the Tome', await t.screen(), 's-tome');
    await t.ev(() => { UI.go('s-result'); document.querySelectorAll('#fellWays button')[1].click(); });
    t.eq('the second goes back to the map', await t.screen(), 's-map');
    await t.ev(() => { Game.s.hp = Game.s.maxHp; Game.s.gold = 0; UI.go('s-map'); });
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
