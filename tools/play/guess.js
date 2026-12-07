/* Say it is a guess.
 *
 * A lucky guess in the Training Grounds counted as fully known. These checks
 * drill on a phone, mark a riddle as a guess and get it right, and see it
 * counts as half an answer and says so; mark one and miss it; see the button
 * is gone once a riddle is answered and back unmarked on the next; and read
 * the guesses in the drill's summary as it is left. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'guess',
  title: 'Say it is a guess · a right guess in the yard counts as half an answer',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const r = await t.ev(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Prefs.d.lessons = false; Prefs.d.motion = false;
      const set = () => { const r = Mastery.rec('dot'); r.seen = 3; r.c = 2; r.w = 1; r.m = 0.5; r.last = Game.s.qCount; };
      set(); UI.go('s-train'); Train.startPool('dot'); await wait(100);
      const b = () => document.getElementById('tGuess');
      const seen = () => ({ hidden: b().hidden, text: b().textContent, pressed: b().getAttribute('aria-pressed') });
      const out = { start: null, marked: null, after: null, next: null };
      // an answer not marked, for the measure
      Train.lesson = null; out.start = seen();
      set(); let st = Train.step(); Train.answer(null, st.a); await wait(30);
      const plain = Mastery.rec('dot').m;
      out.plainSay = !!document.getElementById('tGuessSay');
      Train.next(); await wait(30);
      // a right guess
      Train.lesson = null; Train.showGuess(); b().click(); await wait(20); out.marked = seen();
      set(); st = Train.step(); Train.answer(null, st.a); await wait(30);
      const guessed = Mastery.rec('dot').m;
      const say = document.getElementById('tGuessSay');
      out.rightSay = say ? say.textContent : null; out.after = seen();
      out.plain = plain; out.guessed = guessed;
      Train.next(); await wait(30); Train.lesson = null; Train.showGuess(); out.next = seen();
      // a guess that misses
      b().click(); await wait(20);
      Train.answer(null, '__wrong__'); await wait(30);
      const miss = document.getElementById('tGuessSay'); out.missSay = miss ? miss.textContent : null;
      out.wide = document.documentElement.scrollWidth <= innerWidth + 1;
      Train.next(); await wait(30);
      Train.quit(); await wait(100);
      const g = document.getElementById('trainGuesses'); out.sum = g ? g.textContent : null;
      return out;
    });
    t.ok('a fresh riddle offers the button, unmarked', r.start && !r.start.hidden && r.start.text === "🤔 I'm guessing this one" && r.start.pressed === 'false', JSON.stringify(r.start));
    t.ok('an answer not marked says nothing of guessing', r.plainSay === false, JSON.stringify(r));
    t.ok('pressing it marks the riddle', r.marked && r.marked.text === '🤔 Marked as a guess' && r.marked.pressed === 'true', JSON.stringify(r.marked));
    t.ok('a right guess says it counts as half', r.rightSay === '🤔 Right, by a guess, so it counts as half an answer toward the topic. Work the next one through.', JSON.stringify(r));
    t.ok('and the topic moves less than for a right answer worked through', r.guessed > 0.5 && r.guessed < r.plain, JSON.stringify({ plain: r.plain, guessed: r.guessed }));
    t.ok('the button is gone once the riddle is answered', r.after && r.after.hidden === true, JSON.stringify(r.after));
    t.ok('the next riddle starts unmarked', r.next && !r.next.hidden && r.next.pressed === 'false', JSON.stringify(r.next));
    t.ok('a guess that misses says the rule is the way', r.missSay === '🤔 A guess that missed. The rule below is the way to the answer.' && r.wide, JSON.stringify(r));
    t.ok('leaving the drill counts the guesses', r.sum === '🤔 2 guesses, 1 right', JSON.stringify(r.sum));

    await t.ev(() => UI.go('s-map'));
    await sleep(100);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
