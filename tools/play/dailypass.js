/* Past the mark, then the next.
 *
 * A Daily Skirmish chasing today's best said "Past today's best!" when it
 * fell and went quiet, even with the best ever standing above it. These
 * checks play real runs on a phone and read what each right answer says.
 * Nothing new is saved.
 */
'use strict';

// play a run of right answers against a day's best and a best ever; collect what is said
const play = (t, [today, ever, answers]) => t.ev(async ([today, ever, answers]) => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  Prefs.d.motion = false; Prefs.d.lessons = false;
  const st = Daily.state(); st.best = today; st.allTimeBest = ever; st.runs = 1;
  const said = [], keep = UI.toast;
  UI.toast = m => { said.push({ m, score: Daily.score }); return keep.call(UI, m); };
  Daily.start(); await wait(300);
  for (let n = 0; n < answers; n++) {
    Battle.answered = false; if (Battle.cur) Battle.cur.redo = false;
    Battle.answer(null, Battle.cur.a); await wait(150);
    Battle.afterTurn(); await wait(150);       // on to the next riddle, as Continue does
  }
  UI.toast = keep;
  const score = Daily.score, wide = document.documentElement.scrollWidth <= innerWidth + 1;
  Battle.flee(); R.unseed();
  return { said, score, wide, keep: { ...Daily.state() } };
}, [today, ever, answers]);

module.exports = {
  name: 'dailypass',
  title: "Past the mark, then the next · a Daily Skirmish past today's best says the best ever is next",
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });

    const a = await play(t, [60, 400, 4]);
    const first = a.said[0] || {}, m = /^🎯 Past today's best with (\d+) to go · (\d+) more for your best ever!$/.exec(first.m || '');
    t.ok("passing today's best says how far off the best ever is", !!m && +m[1] === 11 && +m[2] === 400 - first.score, JSON.stringify(a.said));
    const second = a.said.find(s => s.m.startsWith('🏆 Past your best ever')), left = second && /with (\d+) to go!$/.exec(second.m);
    t.ok('then says once when the best ever falls, with what is left',
      !!left && second.score > 400 && +left[1] < 11 && a.said.length === 2, JSON.stringify(a.said));
    t.ok('the run goes on, the best ever is not raised until it ends, and it fits a phone', a.keep.allTimeBest === 400 && a.wide, JSON.stringify(a.keep));

    const b = await play(t, [60, 60, 2]);
    t.ok("with no higher best ever, it says only that today's best fell", b.said.length === 1 && b.said[0].m === "🎯 Past today's best with 11 to go!", JSON.stringify(b.said));

    const c = await play(t, [0, 0, 2]);
    t.ok('a first run chasing par says nothing of a best ever', c.said.every(s => !/best ever/.test(s.m)), JSON.stringify(c.said));

    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
