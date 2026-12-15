/* The combo line in chips.
 *
 * The line under the arena joined the combo, the streak and every bounty,
 * parry and satchel after it into one run of text. Now the combo and the
 * streak sit in the pill and each thing after them in a chip of its own.
 * These checks open a real fight on a 320px phone with a bounty on the board
 * and a parry ready, and read the line as drawn: the same words, a chip per
 * thing, nothing past the edge, the hidden dots, and the pill lit by a hot
 * streak. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'combochips',
  title: 'The combo line in chips · the combo and streak in the pill, each bounty or parry in a chip of its own',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const o = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = o;
      window.__bounties = Game.s.bounties;
      Game.s.bounties = [{ id: 'streak', p: 0, n: 5, gold: 40 }];
      Battle.combo = 2; Battle.parry = true; Battle.updateBars();
    });
    const read = () => t.ev(() => {
      const el = document.getElementById('comboTxt');
      const core = el.querySelector('.cmCore'), bits = [...el.querySelectorAll('.cmBit')], seps = [...el.querySelectorAll('.cmSep')];
      return { text: el.textContent, core: core ? core.textContent : null, bits: bits.map(b => b.textContent),
        seps: seps.map(s => s.getBoundingClientRect().width), right: Math.max(...[core, ...bits].filter(Boolean).map(b => b.getBoundingClientRect().right)),
        vw: innerWidth, wide: document.documentElement.scrollWidth <= innerWidth + 1,
        border: core ? getComputedStyle(core).borderTopColor : '', combo: Battle.combo };
    });
    let p = await read();
    t.ok('the combo and the streak sit in the pill', !!p.core && p.core.startsWith('Combo ×') && /streak 2$/.test(p.core), JSON.stringify(p));
    t.ok('the bounty and the parry each have a chip of their own', p.bits.some(b => b.startsWith('📜 3 more pays')) && p.bits.some(b => b.startsWith('🛡️ parry ready')), JSON.stringify(p));
    t.ok('the line reads the very words it did, dots and all', p.text === p.core + p.bits.map(b => '  ·  ' + b).join(''), JSON.stringify(p));
    t.ok('the dots between chips are hidden from sight', p.seps.length === p.bits.length && p.seps.every(w => w <= 1), JSON.stringify(p));
    t.ok('every chip fits a 320px phone', p.wide && p.right <= p.vw + 1, JSON.stringify(p));
    const cold = p.border;
    await t.ev(() => { Battle.combo = 4; Battle.updateBars(); });
    p = await read();
    t.ok('a hot streak lights the pill', p.border !== cold && /streak 4$/.test(p.core), JSON.stringify({ cold, hot: p.border, core: p.core }));
    await t.ev(() => {
      if (Battle.answered) Battle.nextQuestion();
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.diceUp = false;
      Game.s.hp = Game.s.maxHp = 5000; Battle.ehp = Battle.emax = 100000;
      const b = [...document.querySelectorAll('#choices .choice')].find(x => x.dataset.correct === '1');
      if (b) b.click(); else Battle.answer(null, Battle.cur.a);
    });
    await sleep(1300);
    p = await read();
    t.ok('after a right answer the line is drawn in chips again', !!p.core && /streak 5$/.test(p.core) && p.text === p.core + p.bits.map(b => '  ·  ' + b).join(''), JSON.stringify(p));
    await t.ev(() => { Game.s.bounties = window.__bounties; Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
