/* The daily's best ever.
 *
 * A Daily Skirmish result that took the day's best said "Best of the day!"
 * whether or not it beat the best ever. These checks finish real runs on a
 * phone with set scores against set bests, and read what the result says.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

// finish a run with this score against a day's best and a best ever
const end = (t, [score, today, ever, runs]) => t.ev(([score, today, ever, runs]) => {
  Prefs.d.motion = false; Prefs.d.lessons = false;
  const st = Daily.state(); st.best = today; st.allTimeBest = ever; st.runs = runs;
  Daily.start(); Battle.flee(); R.unseed();
  Daily.score = score; Daily.missed = []; Daily.finish();
  document.querySelectorAll('#bigBanner, .bnr').forEach(e => e.remove && e.remove());
  const e = document.getElementById('dEver'), body = document.getElementById('resultBody');
  return { ever: e ? e.innerText.trim() : null, day: /Best of the day!/.test(body.innerText), keep: { ...Daily.state() },
    fits: e ? e.getBoundingClientRect().right <= innerWidth + 1 : true, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
}, [score, today, ever, runs]);

module.exports = {
  name: 'dailyever',
  title: "The daily's best ever · a Daily Skirmish past the best ever says by how much",
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const a = await end(t, [1160, 400, 1020, 1]);
    t.eq('a run past the best ever says by how much', a.ever, '🏆 Best ever: 140 over your old best of 1020');
    t.ok('it is the day\'s best too, the best ever is raised, and it fits a phone', a.day && a.keep.allTimeBest === 1160 && a.keep.best === 1160 && a.fits && a.wide, JSON.stringify(a));
    const b = await end(t, [700, 400, 1020, 1]);
    t.eq('a day\'s best short of the best ever says how far short', b.ever, '🏆 Your best ever: 1020 · 320 short of it');
    t.ok('and the best ever stays', b.day && b.keep.allTimeBest === 1020, JSON.stringify(b));
    const c = await end(t, [1020, 400, 1020, 1]);
    t.eq('level with it says level', c.ever, '🏆 Level with your best ever, 1020');
    const d = await end(t, [300, 400, 1020, 1]);
    t.ok('a run short of the day\'s best says nothing more', d.ever === null && !d.day, JSON.stringify(d));
    const e = await end(t, [500, 0, 0, 0]);
    t.ok('a first run ever says nothing of a best ever', e.ever === null && e.day, JSON.stringify(e));
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
