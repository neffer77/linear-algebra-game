/* Check the work.
 *
 * A drill in the Training Grounds that shows a question with a squire's
 * answer under it and asks whether it is right or a slip. These checks open
 * it on a phone for a knight who has met a few topics, answer one wrongly and
 * one rightly for real, and watch the verdict, the tally and the next answer.
 * No topic's record moves, and nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const look = t => t.ev(() => {
  const opts = [...document.querySelectorAll('#checkOpts .checkOpt')], shown = document.getElementById('checkShown');
  const say = document.getElementById('checkSay'), tally = document.getElementById('checkTally'), c = CheckWork.cur;
  return { shown: shown ? shown.textContent.trim() : null, n: opts.length, truth: c ? c.slip === null : null, a: c ? String(c.st.a) : null,
    marked: opts.map(b => b.classList.contains('right') ? 'R' : b.classList.contains('wrong') ? 'W' : b.classList.contains('faded') ? 'f' : '-').join(''),
    say: say ? say.textContent.trim() : '', drill: !!document.getElementById('checkDrillIt'), tally: tally ? tally.textContent.trim() : null,
    key: c && c.k, fits: opts.every(b => b.getBoundingClientRect().right <= innerWidth + 1), wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'checkwork',
  title: 'Check the work · a drill that shows a squire\'s answer and asks if it is right or a slip',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const none = await t.ev(() => { UI.go('s-train'); return !!document.getElementById('trainCheck'); });
    t.ok('a knight who has met nothing is not offered it', !none);
    const stats = await t.ev(() => {
      for (const k of ['vecAdd', 'dot', 'mag', 'det2', 'matVec']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      UI.go('s-map'); UI.go('s-train');
      return JSON.stringify(Game.s.topicStats);
    });
    t.ok('a knight who has met topics is offered it', await t.ev(() => !!document.getElementById('trainCheck')));
    await t.ev(() => document.getElementById('trainCheck').click());
    await sleep(300);
    const a = await look(t);
    t.ok('it shows a met topic\'s question with an answer to check, and two buttons',
      a.shown && a.shown.startsWith('The squire\'s answer:') && a.n === 2 && ['vecAdd', 'dot', 'mag', 'det2', 'matVec'].includes(a.key), JSON.stringify(a));
    t.ok('it fits a 360px phone', a.fits && a.wide, JSON.stringify(a));
    // answer it wrongly
    await t.ev(truth => document.querySelectorAll('#checkOpts .checkOpt')[truth ? 1 : 0].click(), a.truth);
    await sleep(300);
    const b = await look(t);
    t.ok('a wrong call marks the right button, says the answer and offers the drill',
      b.marked === (a.truth ? 'RW' : 'WR') && b.say.includes("The answer is ") && b.drill && b.tally === 'Checked 0 of 1 rightly this sitting', JSON.stringify(b));
    await t.ev(() => document.getElementById('checkNext').click());
    await sleep(300);
    const c = await look(t);
    t.ok('the next answer comes', c.n === 2 && c.say === '' && c.marked === '--' && c.tally === 'Checked 0 of 1 rightly this sitting', JSON.stringify(c));
    await t.ev(truth => document.querySelectorAll('#checkOpts .checkOpt')[truth ? 0 : 1].click(), c.truth);
    await sleep(300);
    const d = await look(t);
    t.ok('a right call says so and counts', d.marked === (c.truth ? 'Rf' : 'fR') && d.say.startsWith('🧐 ') && !d.drill && d.tally === 'Checked 1 of 2 rightly this sitting', JSON.stringify(d));
    t.eq('no topic\'s record moves', await t.ev(() => JSON.stringify(Game.s.topicStats)), stats);
    await t.ev(() => document.getElementById('checkBack').click());
    await sleep(200);
    t.ok('the way back shows the other drills', await t.ev(() => !!document.getElementById('trainCheck') && !document.getElementById('checkDrill')));
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
