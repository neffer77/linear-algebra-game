/* The plan kept.
 *
 * A plan drill left after five riddles or more at 60% or better pays and is
 * ticked for the day. These checks give a new knight two blind spots, play
 * the blind spots' drill right five times, leave it, and read the kept line,
 * the tick and the day's line, on a phone.
 */
'use strict';

module.exports = {
  name: 'plankept',
  title: 'The plan kept · a plan drill done well pays and is ticked for the day',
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
      Train.startPool('plan:blind'); await wait(100);
      const gold0 = Game.s.gold;
      Train.c = 5; Train.w = 1;   // as five right and one wrong
      Train.quit(); await wait(100);
      const kl = document.getElementById('planKept'), b = document.getElementById('plan_blind'), dl = document.getElementById('planDay');
      return { kept: kl ? kl.textContent : '', btn: b ? b.textContent : '', day: dl ? dl.textContent : '', paid: Game.s.gold - gold0, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('leaving the drill says the plan was kept and pays', /Plan kept: Work your blind spots/.test(r.kept) && r.paid >= 10, JSON.stringify(r));
    t.ok('the drill is ticked for the day', /✓/.test(r.btn), r.btn);
    t.ok('the plan counts the day', /Today: 1 of \d kept/.test(r.day), r.day);
    t.ok('it fits a phone', r.wide);
  },
};
