/* Spaced again.
 *
 * A topic spaced in a later week pays 🪙 3 more and says the gaps are
 * growing; the Competency Map counts the topics spaced all told, and the
 * topic list marks a topic spaced this week. These checks space a topic a
 * second time on a phone, read the yard's line, the map's count and the mark.
 */
'use strict';

module.exports = {
  name: 'spacedagain',
  title: 'Spaced again · a later week spaced pays more, and the topic list marks it',
  viewport: { width: 360, height: 780 },
  spaced: true,
  plan: true,
  async run(t) {
    await t.newKnight('Ada');
    const r = await t.ev(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Prefs.d.lessons = false; Prefs.d.motion = false;
      const d = n => { const x = new Date(); x.setDate(x.getDate() - n); return dayKey(x); };
      Game.s.topicDays = { dot: [d(2), d(1)] }; Game.s.spacedPaid = { dot: d(12) }; Game.s.spacedWeeks = { dot: 1 }; Game.s.spacedN = 1;
      const set = () => { const r = Mastery.rec('dot'); r.seen = 3; r.c = 2; r.w = 1; r.m = 0.5; r.last = Game.s.qCount; };
      set(); UI.go('s-train'); Train.startPool('dot'); await wait(100);
      Train.lesson = null;
      const g0 = Game.s.gold;
      set(); const st = Train.step(); Train.answer(null, st.a); await wait(30);
      const say = document.getElementById('spacedSay');
      const out = { gained: Game.s.gold - g0, say: say ? say.textContent : null, weeks: (Game.s.spacedWeeks || {}).dot, n: Game.s.spacedN, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
      Train.quit(); await wait(50);
      out.marks = document.querySelectorAll('#trainPick .planSpaced').length;
      UI.go('s-comp'); Competency.render(); await wait(100);
      out.panel = (document.getElementById('spacedPanel') || {}).textContent || '';
      return out;
    });
    t.ok('a second week spaced pays more and says the gaps grow', r.gained >= 8 && r.weeks === 2 && /Spaced in 2 weeks now/.test(r.say || ''), JSON.stringify(r));
    t.ok('it fits a phone', r.wide);
    t.ok('the topic list marks the topic spaced', r.marks >= 1, String(r.marks));
    t.ok('the map counts the topics spaced all told', r.n === 2 && /2 topics spaced all told/.test(r.panel), JSON.stringify(r));
  },
};
