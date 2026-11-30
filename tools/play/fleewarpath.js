/* The war path on the retreat.
 *
 * A flight from a live campaign fight ends the war path, and the knight
 * learned it from the toast after the tap. The retreat button now says so
 * first. These checks fight on a 320px phone, retreat, and check nothing new
 * is saved.
 */
'use strict';

const { sleep } = require('./harness');

const fight = (t, n) => t.ev(n => {
  Battle.flee(); Prefs.d.motion = false; Prefs.d.lessons = false;
  const odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = null;
  Battle.begin(0, 0); Elite.CHANCE = odds;
  WarPath.n = n; Battle.updateBars();
  const b = document.getElementById('fleeBtn'), r = b.getBoundingClientRect();
  return { text: b.textContent, left: r.left, right: r.right, vw: innerWidth, w: document.documentElement.scrollWidth };
}, n);

module.exports = {
  name: 'fleewarpath',
  title: 'The war path on the retreat · the button says a flight ends it',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    let p = await fight(t, 1);
    t.eq('a path of one says only Retreat', p.text, '🏃 Retreat');
    p = await fight(t, 4);
    t.eq('a path of four says the flight ends it', p.text, '🏃 Retreat, ending a war path of 4');
    t.ok('the button fits a 320px phone', p.left >= 0 && p.right <= p.vw + 1 && p.w <= p.vw, JSON.stringify(p));
    await t.ev(() => document.getElementById('fleeBtn').click());
    await sleep(300);
    const after = await t.ev(() => ({ n: WarPath.n, screen: document.querySelector('.screen.on').id }));
    t.ok('and the flight does end it', after.n === 0 && after.screen === 's-map', JSON.stringify(after));
    await t.ev(() => UI.go('s-title'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
