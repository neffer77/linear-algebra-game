/* Sure of it.
 *
 * A riddle marked sure in the Training Grounds pays a coin when right and
 * makes a blind spot when missed. These checks drill on a phone, mark a
 * riddle sure and get it right, mark one sure and miss it, read the blind
 * spot on the Competency Map, and read how the sure calls have been judged.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'sure',
  title: 'Sure of it · a sure call right pays, one missed is a blind spot',
  viewport: { width: 360, height: 780 },
  sure: true,
  async run(t) {
    await t.newKnight('Ada');
    const r = await t.ev(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Prefs.d.lessons = false; Prefs.d.motion = false;
      const set = () => { const r = Mastery.rec('dot'); r.seen = 3; r.c = 2; r.w = 1; r.m = 0.5; r.last = Game.s.qCount; };
      set(); UI.go('s-train'); Train.startPool('dot'); await wait(100);
      const b = () => document.getElementById('tSure');
      const seen = () => ({ hidden: b().hidden, text: b().textContent, pressed: b().getAttribute('aria-pressed') });
      const out = {};
      Train.lesson = null; Train.showGuess(); out.start = seen();
      b().click(); await wait(20); out.marked = seen(); out.guessHidden = document.getElementById('tGuess').hidden;
      const g0 = Game.s.gold;
      set(); let st = Train.step(); Train.answer(null, st.a); await wait(30);
      out.paid = Game.s.gold - g0;
      const say = document.getElementById('tSureSay'); out.rightSay = say ? say.textContent : null; out.after = seen();
      Train.next(); await wait(30); Train.lesson = null; Train.showGuess(); out.next = seen();
      b().click(); await wait(20);
      Train.answer(null, '__wrong__'); await wait(30);
      const miss = document.getElementById('tSureSay'); out.missSay = miss ? miss.textContent : null;
      out.blind = JSON.stringify(Game.s.blindSpots || {});
      out.wide = document.documentElement.scrollWidth <= innerWidth + 1;
      Train.next(); await wait(30);
      Train.quit(); await wait(100);
      UI.go('s-comp'); Competency.render(); await wait(100);
      const m = document.querySelector('#blindSpots .blindGo'); out.map = m ? [m.dataset.key, m.textContent] : null;
      return out;
    });
    t.ok('a fresh riddle offers to be marked sure', r.start && !r.start.hidden && r.start.text === "🎯 I'm sure of this one" && r.start.pressed === 'false', JSON.stringify(r.start));
    t.ok('pressing it marks the riddle sure, and hides the guess', r.marked && r.marked.text === '🎯 Marked as sure' && r.marked.pressed === 'true' && r.guessHidden, JSON.stringify(r));
    t.ok('sure and right pays a coin, and says so', r.paid >= 1 && /🎯 Sure, and right · 🪙 1/.test(r.rightSay || ''), JSON.stringify(r));
    t.ok('the button is gone once answered, and the next riddle starts unmarked', r.after.hidden === true && r.next && !r.next.hidden && r.next.pressed === 'false', JSON.stringify({ after: r.after, next: r.next }));
    t.ok('sure and missed makes a blind spot', /blind spot now/.test(r.missSay || '') && /"dot":\{"miss":1/.test(r.blind), JSON.stringify(r));
    t.ok('it fits a phone', r.wide);
    t.ok('each sure call says how the sitting\'s are judged', /sure 2 times this sitting, right 1/.test(r.missSay || ''), JSON.stringify(r.missSay));
    t.ok('the Competency Map lists the blind spot', r.map && r.map[0] === 'dot' && /missed sure 1 time/.test(r.map[1]), JSON.stringify(r.map));
  },
};
