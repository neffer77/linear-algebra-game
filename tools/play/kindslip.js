/* The wrong kind of answer, named.
 *
 * A fight's miss whose pick is another kind of thing than the answer says so
 * in one line. These checks ask a derivative on a phone, pick a plain number
 * and read the line; then pick a wrong formula and see no such line. Nothing
 * new is saved.
 */
'use strict';

const { sleep } = require('./harness');

// a power rule riddle with a wrong pick of the kind asked for
const ask = (t, kind) => t.ev((kind) => {
  Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false;
  for (let i = 0; i < 200; i++) {
    const q = buildQuestion('powerRule', 1 + i % 2);   // depth 3 can turn to a power underneath
    const w = (q.choices || []).find(c => c !== q.a && KindUp.kind(c) === kind);
    if (w) { Battle.cur = q; Battle.renderStep(); return w; }
  }
  return null;
}, kind);
const miss = async (t, w) => {
  await t.ev((w) => { Game.s.hp = Game.s.maxHp = 1000; Battle.answer(null, w); }, w);
  await sleep(300);
  return t.ev(() => { const e = document.querySelector('#explain .kindSlip'), b = e && e.getBoundingClientRect();
    return { text: e ? e.textContent : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
};

module.exports = {
  name: 'kindslip',
  title: 'The wrong kind of answer, named · a miss of another kind than the answer says so',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.bounties = [{ id: 'wins', p: 0, n: 3, gold: 210 }, { id: 'crit', p: 0, n: 5, gold: 160 }, { id: 'streak', p: 0, n: 16, gold: 320 }];
      Battle.begin(0, 0);
      Battle.lesson = null; Battle.rite = null;
      Battle.ehp = Battle.emax = 40000; Game.s.hp = Game.s.maxHp = 1000;
    });
    const n = await ask(t, 'number');
    t.ok('a derivative riddle offers a plain number among its picks', !!n, 'none found');
    let r = await miss(t, n);
    t.ok('picking it says the kind slip', r.text === '🧩 You chose a number, but this comes out as a formula: it still has a variable in it, a rule for every value rather than one value.', JSON.stringify(r));
    t.ok('and fits the phone', r.fits && r.wide, JSON.stringify(r));
    await t.ev(() => { const b = document.getElementById('contBtn'); if (b) b.click(); });
    await sleep(600);
    const f = await ask(t, 'formula');
    t.ok('it offers a wrong formula too', !!f, 'none found');
    r = await miss(t, f);
    t.eq('a wrong formula is the right kind, and says nothing of kinds', r.text, null);
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
