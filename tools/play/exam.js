/* Strand exams.
 *
 * Eight riddles of one strand, with no verdict until the last, then a report.
 * These checks open the yard on a phone with three Vectors topics met, take
 * the Vectors exam, answer seven right and one wrong, and read the report:
 * the score and grade, the purse, the miss with its answer, a practice
 * button for its topic, and the best kept, with the topics' record untouched.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'exam',
  title: 'Strand exams · eight riddles, no verdict until the report',
  viewport: { width: 390, height: 844 },
  exam: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      for (const k of ['vecAdd', 'dot', 'mag']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      UI.go('s-map'); UI.go('s-train');
    });
    await sleep(300);
    const offered = await t.ev(() => {
      const b = document.querySelector('#examPanel .examGo[data-i="0"]');
      return { b: !!b, text: b ? b.textContent : '', wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('the Vectors exam is offered under the rule drills', offered.b && /Vectors/.test(offered.text) && /3 topics met/.test(offered.text), JSON.stringify(offered));
    t.ok('the panel fits a phone', offered.wide);
    const before = await t.ev(() => ({ gold: Game.s.gold, stats: JSON.stringify(Game.s.topicStats) }));
    await t.ev(() => document.querySelector('#examPanel .examGo[data-i="0"]').click());
    await sleep(200);
    const first = await t.ev(() => ({ at: (document.getElementById('examAt') || {}).textContent || '', n: document.querySelectorAll('#examOpts .examOpt').length }));
    t.ok('the first riddle is asked', /1 of 8/.test(first.at) && first.n >= 2, JSON.stringify(first));
    for (let i = 0; i < 8; i++) {
      const said = await t.ev(i => {
        const it = Exam.run.items[Exam.run.at];
        const j = it.st.choices.indexOf(it.st.a);
        const pick = i === 3 ? (j === 0 ? 1 : 0) : j;
        document.querySelectorAll('#examOpts .examOpt')[pick].click();
        return document.getElementById('examOut') ? 'verdict' : '';
      }, i);
      t.ok(`no verdict after riddle ${i + 1}`, said === '');
      await sleep(60);
    }
    const end = await t.ev(() => ({
      head: (document.querySelector('#examEnd h2') || {}).textContent || '',
      score: (document.getElementById('examScore') || {}).textContent || '',
      misses: document.querySelectorAll('#examEnd .examMiss').length,
      drills: document.querySelectorAll('#examEnd .examDrillIt').length,
      gold: Game.s.gold, best: (Game.s.examBest || {})[0], stats: JSON.stringify(Game.s.topicStats), today: Exam.dayTaken(Game.s),
      wide: document.documentElement.scrollWidth <= innerWidth + 1,
    }));
    t.ok('the report gives the score and grade', /7 of 8, grade A/.test(end.head), end.head);
    t.ok('and the purse and first best', /🪙 14/.test(end.score) && /first best/.test(end.score), end.score);
    t.eq('the miss is shown with its answer', end.misses, 1);
    t.eq('with a practice button for its topic', end.drills, 1);
    t.eq('the purse is paid, with today\'s exam\'s 🪙 10 when it is today\'s', end.gold - before.gold, 14 + (end.today ? 10 : 0));
    t.eq('the best is kept', end.best, 7);
    t.eq('the record of topics is left as it is', end.stats, before.stats);
    t.ok('the report fits a phone', end.wide);
    await t.ev(() => document.getElementById('examDone').click());
    await sleep(200);
    t.ok('back in the yard the best is said', await t.ev(() => /best 7 of 8, A/.test((document.querySelector('#examPanel .examGo[data-i="0"]') || {}).textContent || '')));
  },
};
