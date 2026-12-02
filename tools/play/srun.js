/* Wins at S in a row.
 *
 * These checks win at S three times running, then once short of S, on a
 * phone, and read the line under the grade each time: nothing on the first,
 * the run on the second and third, and its end on the fourth. Nothing new is
 * saved. Between them a fight's line says what an S would make of the run,
 * and at the end a fall ends a run and its card says so.
 */
'use strict';

const { sleep } = require('./harness');

const win = async (t, clean) => {
  await t.ev(clean => {
    document.getElementById('resultBody').innerHTML = '';
    Battle.begin(0, 0);
    Battle.lesson = null; Battle.rite = null;
    Game.s.hp = Game.s.maxHp = 1000;
    Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
    Battle.missed = clean ? 0 : 1; Battle.combo = 4; Battle.runBest = 4;
    Battle.ehp = 1; Battle.answered = false; Battle.answer(null, Battle.step().a);
  }, clean);
  await sleep(500);
  await t.ev(() => { const b = document.getElementById('contBtn'); if (b) b.click(); });
  for (let i = 0; i < 30 && !(await t.ev(() => !!document.getElementById('gradeLet'))); i++) await sleep(250);
  await sleep(300);
  return t.ev(() => { const e = document.getElementById('sRunLine'), b = e && e.getBoundingClientRect();
    return { grade: (document.getElementById('gradeLet') || {}).textContent || null,
      line: e ? e.textContent : '', fits: !e || b.right <= innerWidth + 1, next: (document.getElementById('nextFight') || {}).textContent || '' }; });
};

module.exports = {
  name: 'srun',
  title: 'Wins at S in a row · the victory card says the run under the grade',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__eliteChance = Elite.CHANCE; Elite.CHANCE = 0;
      Object.assign(Sitting, { sRun: 0, sTop: 0, sDone: 0, sEnded: 0 });
    });
    const a = await win(t, true);
    t.ok('a first win at S says no run', a.grade === 'S' && a.line === '', JSON.stringify(a));
    const b = await win(t, true);
    t.eq('a second says the run', b.line, '🏅 2 wins at S in a row');
    t.ok('and the next fight\'s line says an S there pays a sure chest', b.next.endsWith('An S there makes 3 wins at S in a row: a sure chest.') && !a.next.includes('sure chest'), JSON.stringify([a.next, b.next]));
    const hero = await t.ev(() => { UI.go('s-map'); UI.renderMap(); const e = document.getElementById('heroRun'), r = e && e.getBoundingClientRect();
      return { line: e ? e.textContent : '', fits: !!e && r.right <= innerWidth + 1 }; });
    t.ok('the map\'s card says the run and that an S next pays a sure chest', hero.line === '🏅 2 wins at S in a row behind you · an S next makes 3: a sure chest' && hero.fits, JSON.stringify(hero));
    await t.ev(() => {
      window.__rolls = [];
      const roll = Loot.roll; window.__roll = roll;
      Loot.roll = function (ctx) { const d = roll.apply(this, arguments); window.__rolls.push({ srun: !!ctx.srun, rar: d.rar }); return d; };
    });
    const c = await win(t, true);
    t.eq('a third counts on, and pays a sure chest', c.line, '🏅 3 wins at S in a row: a sure chest, a rare find at the least');
    const rolls = await t.ev(() => { Loot.roll = window.__roll; return window.__rolls; });
    t.ok('and the chest drops, a rare find at the least', rolls.length === 1 && rolls[0].srun && ['rare', 'epic', 'legendary'].includes(rolls[0].rar), JSON.stringify(rolls));
    t.ok('and fits the phone', c.fits, JSON.stringify(c));
    const line = await t.ev(() => {
      Battle.begin(0, 0); Battle.lesson = null; Battle.rite = null;
      Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
      const clean = document.getElementById('comboTxt').textContent.includes('🏅 an S here makes 4 in a row');
      Battle.missed = 1; Battle.updateBars();
      const after = document.getElementById('comboTxt').textContent.includes('an S here makes');   // the win streak's own "in a row" stays
      Battle.flee(); return { clean, after, run: Sitting.sRun };
    });
    t.ok('in the next fight the line says what an S makes of the run, until a miss', line.clean && !line.after, JSON.stringify(line));
    t.eq('and a retreat leaves the run standing', line.run, 3);
    const d = await win(t, false);
    t.ok('a win short of S ends it, and says so', d.grade !== 'S' && d.line === '🏅 Your run of 3 wins at S in a row ends here.', JSON.stringify(d));
    await win(t, true);
    const f = await win(t, true);
    t.eq('a new run names the sitting\'s best', f.line, '🏅 2 wins at S in a row · best this sitting 3');
    await t.ev(() => { document.getElementById('resultBody').innerHTML = ''; Battle.begin(0, 0); Battle.lesson = null; Battle.rite = null; Battle.lose(); });
    for (let i = 0; i < 30 && !(await t.ev(() => !!document.getElementById('fellWays'))); i++) await sleep(250);
    await sleep(300);
    const fall = await t.ev(() => { const e = document.getElementById('sRunLost'); return { line: e ? e.textContent : '', run: Sitting.sRun }; });
    t.ok('a fall ends the run, and its card says so', fall.line === '🏅 The fall ends your run of 2 wins at S in a row.' && fall.run === 0, JSON.stringify(fall));

    await t.ev(() => { Elite.CHANCE = window.__eliteChance; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
