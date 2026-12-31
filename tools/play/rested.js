/* Rested topics.
 *
 * A topic learned and then left for sixty answers has rested; brought back
 * right it pays 🪙 3. These checks give a new knight two rested topics, read
 * the topic list's marks and the plan's drill, then answer one right and read
 * the yard's line, on a phone.
 */
'use strict';

module.exports = {
  name: 'rested',
  title: 'Rested topics · learned, left a while, and brought back',
  viewport: { width: 360, height: 780 },
  rest: true,
  plan: true,
  async run(t) {
    await t.newKnight('Ada');
    const r = await t.ev(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Prefs.d.lessons = false; Prefs.d.motion = false;
      Game.s.qCount = 150;
      for (const k of ['dot', 'mag']) { const m = Mastery.rec(k); m.seen = 6; m.c = 5; m.w = 1; m.m = 0.85; m.last = 40; m.t = Date.now(); }
      Game.save();
      UI.go('s-train'); Train.renderPick(); await wait(100);
      const out = { marks: document.querySelectorAll('#trainPick .restMark').length, plan: ((document.getElementById('plan_rested') || {}).textContent || '').replace(/\s+/g, ' ') };
      Train.startPool('dot'); await wait(100);
      Train.lesson = null;
      const g0 = Game.s.gold, st = Train.step(); Train.answer(null, st.a); await wait(30);
      const say = document.getElementById('restSay');
      out.say = say ? say.textContent : ''; out.gained = Game.s.gold - g0; out.back = Game.s.restBack;
      out.wide = document.documentElement.scrollWidth <= innerWidth + 1;
      return out;
    });
    t.ok('the topic list marks the rested topics', r.marks >= 2, JSON.stringify(r));
    t.ok('the plan offers them as one drill', /Bring back the rested.*2 topics mixed/.test(r.plan), r.plan);
    t.ok('a rested topic brought back right pays and says how long it rested', /back after 110 answers away, and right · 🪙 3/.test(r.say) && r.gained >= 3 && r.back === 1, JSON.stringify(r));
    t.ok('it fits a phone', r.wide);
  },
};
