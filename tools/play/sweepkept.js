'use strict';

const { sleep } = require('./harness');

/* The first foe of the first realm, with a knight who cannot fall or level up. */
const fight = (t) => t.ev(() => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null;
  const odds = Elite.CHANCE; Elite.CHANCE = 0;
  Battle.begin(0, 0);
  Elite.CHANCE = odds;
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.ehp = 1e6;
});
/* One answer, right or wrong, that leaves the foe standing. */
const answer = async (t, right) => {
  await t.ev(right => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = 1e6;
    const wrong = (Battle.cur.choices || []).find(c => c !== Battle.cur.a);
    Battle.answer(null, right ? Battle.cur.a : (wrong || '✗'));
    Combat.strike = cs; Combat.foeHit = fh;
  }, right);
  await sleep(900);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
};
/* The killing blow with a right answer; then the victory card and what it dropped. */
const finish = async (t) => {
  await t.ev(() => {
    window.__rolls = [];
    const roll = Loot.roll; window.__roll = roll;
    Loot.roll = function (ctx) { const d = roll.apply(this, arguments); window.__rolls.push({ sweep: !!ctx.sweep, rar: d.rar }); return d; };
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = 1;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  });
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);   // the chest opens a beat after the card
  const r = await t.ev(() => {
    Loot.roll = window.__roll;
    const l = document.getElementById('sweepLine');
    return { line: l ? l.innerText : null, rolls: window.__rolls,
      chest: document.getElementById('chest').classList.contains('on'), missed: Battle.missed };
  });
  return r;
};
const shut = (t) => t.ev(() => { const b = document.getElementById('cbtn'); if (b) b.click(); else if (Chest.pending) Chest.close(); });

module.exports = {
  name: 'sweepkept',
  sweepkept: true,
  title: 'Sweeps kept · clean sweeps counted all told and in a row; a miss ends the run',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { window.__bounty = [Bounty.bump, Bounty.claim]; Bounty.bump = () => {}; Bounty.claim = () => {}; });
    const win = async (miss) => { await fight(t); await answer(t, !miss); await answer(t, true); const g = await finish(t); await shut(t); await sleep(500); return g; };
    let g = await win(false);
    t.ok('a first sweep says no count', !!g.line && /Clean sweep/.test(g.line) && !/all told/.test(g.line), JSON.stringify(g));
    t.eq('and is kept on the save', await t.ev(() => JSON.stringify(Game.s.sweeps)), '{"n":1,"run":1,"best":1}');
    g = await win(false);
    t.ok('a second in a row is counted, the longest run', (g.line || '').includes('2 clean sweeps all told, 2 in a row, your longest run.'), JSON.stringify(g));
    t.ok('and the card fits a phone', await t.ev(() => document.getElementById('resultBody').scrollWidth <= innerWidth + 1));
    g = await win(true);
    t.ok('a win with a miss ends the run', g.line === null && (await t.ev(() => Game.s.sweeps.run)) === 0, JSON.stringify(g));
    g = await win(false);
    t.ok('the next sweep counts on all told but not in a row', (g.line || '').includes('3 clean sweeps all told.') && !/in a row/.test(g.line), JSON.stringify(g));
    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim] = window.__bounty; UI.go('s-title'); });
  },
};
