/* Spaced practice.
 *
 * A topic right on three different days in a week is spaced and pays 🪙 5.
 * These checks give a new knight two earlier days right on the dot product,
 * answer one right in the Training Grounds today, read the purse and the
 * word under the answer, and read the Competency Map's list and its way in,
 * on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'spaced',
  title: 'Spaced practice · a topic right on three days in a week pays',
  viewport: { width: 360, height: 780 },
  spaced: true,
  async run(t) {
    await t.newKnight('Ada');
    const r = await t.ev(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Prefs.d.lessons = false; Prefs.d.motion = false;
      const d = n => { const x = new Date(); x.setDate(x.getDate() - n); return dayKey(x); };
      Game.s.topicDays = { dot: [d(2), d(1)] };
      const set = () => { const r = Mastery.rec('dot'); r.seen = 3; r.c = 2; r.w = 1; r.m = 0.5; r.last = Game.s.qCount; };
      set(); UI.go('s-train'); Train.startPool('dot'); await wait(100);
      Train.lesson = null;
      const g0 = Game.s.gold;
      set(); const st = Train.step(); Train.answer(null, st.a); await wait(30);
      const say = document.getElementById('spacedSay');
      const out = { gained: Game.s.gold - g0, say: say ? say.textContent : null, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      Train.quit(); await wait(50);
      UI.go('s-comp'); Competency.render(); await wait(100);
      const p = document.getElementById('spacedDone'); out.map = p ? p.textContent : null;
      UI.go('s-map'); await wait(200);
      out.node = (document.querySelector('#compNode .dt') || {}).textContent || '';
      return out;
    });
    t.ok('the third day right spaces the topic and pays', r.gained >= 5 && /spaced: right on three days this week · 🪙 5/.test(r.say || ''), JSON.stringify(r));
    t.ok('it fits a phone', r.wide);
    t.ok('the Competency Map lists it spaced', /Spaced: .*Dot/.test(r.map || ''), JSON.stringify(r.map));
    t.ok('the map\'s way in counts it', /🗓️ 1 spaced this week/.test(r.node), r.node);
  },
};
