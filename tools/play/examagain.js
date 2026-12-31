/* An exam, again.
 *
 * The exam's report offers the riddles missed, asked again at once; each put
 * right pays 🪙 1 and all of them 🪙 3 more. Each score is kept, and the next
 * exam's report says how the last ones ran, paying 🪙 5 for beating the last
 * by two or more. These checks take the Vectors exam on a phone with two
 * misses, retake both, then take it again with none.
 */
'use strict';

const { sleep } = require('./harness');

const sit = (t, wrong) => t.ev(async wrong => {
  document.querySelector('#examPanel .examGo[data-i="0"]').click();
  await new Promise(r => setTimeout(r, 150));
  for (let i = 0; i < 8; i++) {
    const it = Exam.run.items[Exam.run.at], j = it.st.choices.indexOf(it.st.a);
    document.querySelectorAll('#examOpts .examOpt')[wrong.includes(i) ? (j === 0 ? 1 : 0) : j].click();
    await new Promise(r => setTimeout(r, 40));
  }
}, wrong);

module.exports = {
  name: 'examagain',
  title: 'An exam, again · retake the misses at once, and the scores kept',
  viewport: { width: 390, height: 844 },
  exam: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      for (const k of ['vecAdd', 'dot', 'mag']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      UI.go('s-map'); UI.go('s-train');
    });
    await sleep(300);
    await sit(t, [2, 5]);
    const b = await t.ev(() => ({ go: (document.getElementById('examRetakeGo') || {}).textContent || '', gold: Game.s.gold }));
    t.ok('the report offers the misses again, now', /Retake the 2 you missed, now/.test(b.go), b.go);
    await t.ev(() => document.getElementById('examRetakeGo').click());
    await sleep(150);
    for (let i = 0; i < 2; i++) {
      await t.ev(async () => {
        document.querySelector('#examReOpts .examReOpt[data-correct="1"]').click();
        await new Promise(r => setTimeout(r, 60));
        if (Exam.re) document.getElementById('examReNext').click();
        await new Promise(r => setTimeout(r, 60));
      });
    }
    const r = await t.ev(() => ({ end: (document.getElementById('examReEnd') || {}).textContent || '', gold: Game.s.gold, retook: Game.s.examRetook, wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    t.ok('both put right, and all of them pay more', /2 of 2 put right · all of them, 🪙 \+3/.test(r.end), r.end);
    t.eq('🪙 1 each and 🪙 3 for all', r.gold - b.gold, 5);
    t.eq('a whole retake is counted', r.retook, 1);
    t.ok('it fits a phone', r.wide);
    await t.ev(() => { UI.go('s-train'); Train.renderPick(); });
    await sleep(200);
    await sit(t, []);
    const e = await t.ev(() => ({ score: (document.getElementById('examScore') || {}).textContent || '', trend: (document.getElementById('examTrend') || {}).textContent || '', log: Game.s.examLog }));
    t.ok('beating the last by two pays 🪙 5', /up 2 on last time, 🪙 5 more/.test(e.score), e.score);
    t.ok('and the report says how the last ones ran', /Your last 2 exams here: 6 · 8/.test(e.trend), JSON.stringify(e));
  },
};
