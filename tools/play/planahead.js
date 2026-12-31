/* The plan on the map.
 *
 * Once a knight has answered twenty riddles, the map card says how many of
 * the learning plan's drills wait, and its link opens the Training Grounds.
 * These checks give a new knight forty answers and two blind spots, read the
 * map card's line, tap its link, and see the Training Grounds, on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'planahead',
  title: 'The plan on the map · the drills waiting, a tap from the Training Grounds',
  viewport: { width: 360, height: 780 },
  plan: true,
  sure: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      for (const k of ['dot', 'det2']) { const m = Mastery.rec(k); m.seen = 4; m.c = 2; m.w = 2; m.m = 0.4; }
      Game.s.blindSpots = { dot: { miss: 2, ok: 0 }, det2: { miss: 1, ok: 0 } }; Game.s.qCount = 40; Game.s.cleared['0:0'] = 'B'; Game.save();   // past the cellar, so the map card shows the road ahead
      UI.go('s-map');
    });
    await sleep(300);
    const r = await t.ev(() => ({ line: (document.getElementById('heroPlan') || {}).textContent || '', wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    t.ok('the map card says the plan waits', /Your learning plan: \d+ drills? waiting/.test(r.line), JSON.stringify(r));
    t.ok('it fits a phone', r.wide);
    await t.ev(() => { const a = document.querySelector('#heroPlan .planAhead'); if (a) a.click(); });
    await sleep(300);
    const on = await t.ev(() => ({ yard: (document.querySelector('.screen.on') || {}).id === 's-train', panel: !!document.getElementById('planPanel') }));
    t.ok('its link opens the Training Grounds and the plan', on.yard && on.panel, JSON.stringify(on));
  },
};
