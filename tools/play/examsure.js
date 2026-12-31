/* Sure, in an exam.
 *
 * Each exam riddle can be marked "I'm sure" before its pick. The report says
 * how many were sure and how many of those right, pays 🪙 1 for each sure and
 * right, makes each sure and missed topic a blind spot, and marks those among
 * what slipped. These checks take the Vectors exam on a phone, marking two
 * riddles sure, one right and one missed.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'examsure',
  title: 'Sure, in an exam · mark a riddle sure, and the report weighs the calls',
  viewport: { width: 390, height: 844 },
  exam: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      for (const k of ['vecAdd', 'dot', 'mag']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      UI.go('s-map'); UI.go('s-train');
    });
    await sleep(300);
    const before = await t.ev(() => ({ n: Game.s.sureN || 0, blind: Object.keys(Game.s.blindSpots || {}).length }));
    const r = await t.ev(async () => {
      document.querySelector('#examPanel .examGo[data-i="0"]').click();
      await new Promise(r => setTimeout(r, 150));
      const b = document.getElementById('examSure'), offered = !!b && /I'm sure of this one/.test(b.textContent);
      let missed = '';
      for (let i = 0; i < 8; i++) {
        const it = Exam.run.items[Exam.run.at], j = it.st.choices.indexOf(it.st.a);
        if (i < 2) document.getElementById('examSure').click();
        if (i === 1) missed = it.k;
        document.querySelectorAll('#examOpts .examOpt')[i === 1 ? (j === 0 ? 1 : 0) : j].click();
        await new Promise(r => setTimeout(r, 40));
      }
      return { offered, missed, line: (document.getElementById('examSureLine') || {}).textContent || '', marked: document.querySelectorAll('#examEnd .examWasSure').length,
        n: Game.s.sureN, blind: Game.s.blindSpots || {}, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('each riddle offers a sure call', r.offered);
    t.ok('the report weighs the calls and pays the sure and right', /Sure on 2: 1 right, 🪙 1\. .* is a blind spot now\./.test(r.line), r.line);
    t.eq('the sure and missed is marked among what slipped', r.marked, 1);
    t.ok('its topic is a blind spot', !!r.blind[r.missed], JSON.stringify(r.blind));
    t.eq('the calls count with your sure calls all told', r.n - before.n, 2);
    t.ok('it fits a phone', r.wide);
  },
};
