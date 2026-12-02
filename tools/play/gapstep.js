/* Fill the gap.
 *
 * A thirteenth rule drill: a riddle's working with one step missing, and
 * three steps to fill it, its own and the same step from two other riddles of
 * that topic. These checks open it on a phone, read the working with its gap
 * and the three, pick a wrong one and read the reveal, the gap filled and the
 * practice offered, pick the right one on the next and read the tally, and
 * check the record is untouched.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => {
  const say = document.getElementById('gapSay');
  return { say: say ? say.textContent : null, tally: (document.getElementById('gapTally') || {}).textContent,
    hole: (document.getElementById('gapHole') || {}).innerHTML, own: GapStep.cur && GapStep.cur.xs[GapStep.cur.j], j: GapStep.cur && GapStep.cur.j,
    drill: !!document.getElementById('gapDrillIt'), next: !!document.getElementById('gapNext'),
    right: document.querySelectorAll('#gapOpts .gapOpt.right').length, wrong: document.querySelectorAll('#gapOpts .gapOpt.wrong').length,
    wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});
const pick = (t, ok) => t.ev(w => document.querySelector(`#gapOpts .gapOpt[data-correct="${w}"]`).click(), ok ? 1 : 0);

module.exports = {
  name: 'gapstep',
  title: 'Fill the gap · a working with a step missing: pick the step that belongs',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      Game.s.topicStats.det3 = { seen: 3, c: 2, w: 1 };
      UI.go('s-train'); Train.renderPick();
    });
    await sleep(200);
    const stats = await t.ev(() => JSON.stringify(Game.s.topicStats));
    t.ok('the drill is offered among the rule drills', await t.ev(() => !!document.querySelector('#ruleDrills #trainGap')), 'no button');
    await t.ev(() => document.getElementById('trainGap').click());
    await sleep(200);
    const p = await t.ev(() => ({ n: document.querySelectorAll('#gapOpts .gapOpt').length, of: GapStep.cur && GapStep.cur.xs.length,
      q: !!document.getElementById('gapQ'), hole: (document.getElementById('gapHole') || {}).textContent,
      steps: document.querySelectorAll('#gapWork > div').length,
      wide: document.documentElement.scrollWidth <= innerWidth + 1,
      fit: [...document.querySelectorAll('#gapOpts .gapOpt')].every(b => b.getBoundingClientRect().right <= innerWidth + 1 && b.getBoundingClientRect().height >= 40) }));
    t.ok('a riddle, its working with one gap, and three steps to fill it, on a phone', p.q && p.n === 3 && p.of >= 3 && p.steps === p.of && p.hole === '▢ ?' && p.wide && p.fit, JSON.stringify(p));
    await pick(t, false);
    await sleep(150);
    let r = await read(t);
    t.ok('a wrong pick says whose step it is, fills the gap and offers practice', r.say === `Not that one: it is step ${r.j + 1} of another riddle of ${await t.ev(() => TOPIC_LABEL.det3)}, with its numbers. This riddle's is in green.`
      && r.hole === r.own && r.right === 1 && r.wrong === 1 && r.drill && r.next && r.tally === 'Filled 0 of 1 this sitting' && r.wide, JSON.stringify(r));
    await t.ev(() => document.getElementById('gapNext').click());
    await sleep(200);
    await pick(t, true);
    await sleep(150);
    r = await read(t);
    t.ok('the right step fills the gap and counts', r.say === `🕳️ Filled: step ${r.j + 1} is the one in green.` && r.hole === r.own && r.right === 1 && r.wrong === 0 && !r.drill && r.tally === 'Filled 1 of 2 this sitting', JSON.stringify(r));
    t.eq('the record is untouched', await t.ev(() => JSON.stringify(Game.s.topicStats)), stats);
    await t.ev(() => { document.getElementById('gapBack').click(); UI.go('s-title'); });
  }
};
