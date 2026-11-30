/* Share today's score.
 *
 * The Daily Skirmish asks everyone the same riddles on a day, so its score is
 * the one worth comparing. These checks play short runs on a phone, read the
 * result's share button and its line, and tap it. Nothing new is saved.
 */
'use strict';

const run = (t, plan) => t.ev(async plan => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  Prefs.d.motion = false; Prefs.d.lessons = false;
  const prep = () => { Battle.answered = false; Battle.shownWork = false; Battle.rite = null; Battle.cur.redo = false; };
  Daily.start(); await wait(300);
  for (const ok of plan) {
    prep();
    Battle.answer(null, ok ? Battle.cur.a : Battle.cur.choices.find(c => c !== Battle.cur.a));
    Battle.afterTurn(); await wait(150);
  }
  const score = Daily.score;
  Battle.flee(); R.unseed();
  Daily.finish(); await wait(250);
  const b = document.getElementById('dBrag'), r = b && b.getBoundingClientRect();
  return { score, screen: document.querySelector('.screen.on').id, say: b ? b.dataset.say : null, label: b ? b.textContent : null,
           fits: !b || (r.left >= 0 && r.right <= innerWidth + 1), wide: document.documentElement.scrollWidth <= innerWidth + 1 };
}, plan);

module.exports = {
  name: 'dailybrag',
  title: "Share today's score · a Daily Skirmish run offers its score to share",
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { Daily.state(); Game.save(); UI.go('s-map'); });
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const line = (s, clean) => `🗡️ I scored ${s} in today's Daily Skirmish in Knights of the Eigenrealm${clean ? ', a clean run' : ''} · the same 12 riddles for everyone`;

    const a = await run(t, [true]);
    t.eq('the run ends on its result', a.screen, 's-result');
    t.eq('which offers the score to share', a.label, "📣 Share today's score");
    t.ok('a clean run says so, with the score it made', a.score > 0 && a.say === line(a.score, true), JSON.stringify(a));
    t.ok('the button fits the phone', a.fits && a.wide, JSON.stringify(a));
    await t.ev(() => document.getElementById('dBrag').click());
    await t.ev(() => new Promise(r => setTimeout(r, 300)));
    const toast = await t.ev(() => [...document.querySelectorAll('#toasts .toast')].map(x => x.textContent));
    t.ok('a tap copies the line, or shows it where it cannot', toast.some(x => x.includes('Copied: paste it anywhere.') || x.includes("today's Daily Skirmish")), JSON.stringify(toast));

    const b = await run(t, [true, false]);
    t.ok('a run with a miss offers the score without calling it clean', b.score > 0 && b.say === line(b.score, false), JSON.stringify(b));

    const c = await run(t, [false]);
    t.ok('a run that scored nothing offers none', c.screen === 's-result' && c.score === 0 && c.say === null, JSON.stringify(c));

    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
