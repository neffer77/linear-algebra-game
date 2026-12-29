/* A hunch first.
 *
 * Now and then a fight riddle whose answer is a plain number offers a hunch:
 * call its sign, positive or negative, before answering. A hunch right with
 * the riddle right pays a little and is said over the fight; a hunch off says
 * the sign. These checks stand a fight up on a known riddle with the offer
 * made certain, call the sign both ways, and check the purse, the row's words
 * and the sitting's tally, and that an uncalled row goes with the answer.
 */
'use strict';

const { sleep } = require('./harness');

/* A fight on a riddle with a plain-number answer, not zero, the hunch sure to be offered. */
function pose(t) {
  return t.ev(() => {
    Hunch.CHANCE = 1; Hunch.KINDS = ['sign']; Game.s.stats = Game.s.stats || {}; Game.s.stats.correct = Math.max(20, Game.s.stats.correct || 0);
    let c = null;
    for (let i = 0; i < 60 && !c; i++) { const q = buildQuestion('det2', 2); const v = SizeUp.num(q.a); if (v !== null && v !== 0) c = q; }
    Battle.cur = c; Battle.curDiff = 2;
    Battle.rite = null; Battle.lesson = null; Battle.nudged = null; Battle.redo = null;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false;
    Battle.ehp = 99999; Game.s.maxHp = Game.s.hp = 99999;
    Battle.renderStep();
    return { v: SizeUp.num(c.a), row: !!document.getElementById('hunchRow'), btns: document.querySelectorAll('#hunchRow .hunchGo').length };
  });
}

module.exports = {
  name: 'hunch',
  title: 'A hunch first · a fight riddle\'s sign called before the answer',
  viewport: { width: 390, height: 844 },
  hunch: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { Prefs.d.lessons = false; Battle.begin(0, 0); });
    await sleep(350);

    // --- called right, answered right: paid and said ---
    let p = await pose(t);
    t.ok('a hunch is offered under the riddle', p.row && p.btns === 2, JSON.stringify(p));
    const sign = p.v > 0 ? 'positive' : 'negative';
    const g0 = await t.ev(s => { document.querySelector(`#hunchRow .hunchGo[data-s="${s}"]`).click(); return Game.s.gold; }, sign);
    t.ok('calling it says the hunch', (await t.ev(() => document.getElementById('hunchRow').textContent)).includes(`Your hunch: ${sign}. Now answer it.`));
    t.eq('the calls are gone once one is made', await t.ev(() => document.querySelectorAll('#hunchRow .hunchGo').length), 0);
    await t.ev(() => Battle.answer(null, Battle.cur.a));
    const won = await t.ev(() => ({ gold: Game.s.gold, row: document.getElementById('hunchRow').textContent, kept: Game.s.hunchRight }));
    t.ok('a hunch right with the riddle right pays 2', won.gold - g0 >= 2, JSON.stringify({ g0, won }));
    t.ok('and is said', won.row.startsWith(`🔮 Called it: ${sign} · 🪙 `), won.row);
    t.eq('and kept toward Seer', won.kept, 1);
    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(250);

    // --- called off: the sign said, nothing paid ---
    p = await pose(t);
    const off = p.v > 0 ? 'negative' : 'positive', was = p.v > 0 ? 'positive' : 'negative';
    const g1 = await t.ev(s => { Hunch.call(s); return Game.s.gold; }, off);
    await t.ev(() => Battle.answer(null, Battle.cur.a));
    const lost = await t.ev(() => ({ gold: Game.s.gold, row: document.getElementById('hunchRow').textContent, kept: Game.s.hunchRight }));
    t.eq('a hunch off says the sign', lost.row, `🔮 The hunch was off: it is ${was}`);
    t.ok('and pays nothing for the hunch', lost.kept === 1 && await t.ev(() => Hunch.right) === 1, JSON.stringify({ g1, lost }));
    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(250);

    // --- none called: the row goes with the answer ---
    p = await pose(t);
    t.ok('offered again', p.row);
    await t.ev(() => Battle.answer(null, Battle.cur.a));
    t.ok('an uncalled hunch goes with the answer', await t.ev(() => !document.getElementById('hunchRow')));
    t.eq('the sitting counts the hunch called right', await t.ev(() => Hunch.right), 1);
  }
};
