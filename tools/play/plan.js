/* Your learning plan.
 *
 * The Training Grounds gather the blind spots, the topics a day short of
 * spaced and the topics ready to learn as three mixed drills. These checks
 * give a new knight two blind spots, read the plan's panel, start the blind
 * spots' drill and see it mixes both, and read the topic list's marks, on a
 * phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'plan',
  title: 'Your learning plan · blind spots, spacing and what is ready, as drills',
  viewport: { width: 360, height: 780 },
  plan: true,
  sure: true,
  async run(t) {
    await t.newKnight('Ada');
    const r = await t.ev(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      for (const k of ['dot', 'det2']) { const m = Mastery.rec(k); m.seen = 4; m.c = 2; m.w = 2; m.m = 0.4; }
      Game.s.blindSpots = { dot: { miss: 2, ok: 0 }, det2: { miss: 1, ok: 0 } }; Game.save();
      UI.go('s-train'); Train.renderPick(); await wait(100);
      const b = document.getElementById('plan_blind');
      const out = { btn: b ? b.textContent.replace(/\s+/g, ' ').trim() : '', marks: document.querySelectorAll('#trainPick .planBlind').length, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      if (b) b.click(); await wait(100);
      out.pool = (Train.pool || []).slice().sort().join(); out.title = Train.title;
      return out;
    });
    t.ok('the plan offers the blind spots as one drill', /Work your blind spots.*2 topics mixed/.test(r.btn), JSON.stringify(r));
    t.ok('it fits a phone', r.wide);
    t.ok('the drill mixes every blind spot', r.pool === 'det2,dot' && /blind spots/.test(r.title || ''), JSON.stringify(r));
    t.ok('the topic list marks the blind spots', r.marks >= 2, String(r.marks));
  },
};
