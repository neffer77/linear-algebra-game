/* Oaths all told.
 *
 * Every oath sworn and won or broken is kept on the save, with the run kept
 * in a row; the third kept in a row pays 🪙 10 more, and the victory's oath
 * line says the run and the record. These checks give a new knight two oaths
 * kept in a row, then swear and keep a third on a phone.
 */
'use strict';

const { sleep } = require('./harness');

const fight = (t) => t.ev(() => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null;
  const e = Elite.CHANCE; Elite.CHANCE = 0;
  Battle.begin(0, 0);
  Elite.CHANCE = e;
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.ehp = 1e6;
  Satchel.n = 0; Boon.open = false; Boon.held = null;
  Battle.renderPowers();
});
const bar = (t) => t.ev(() => { const d = document.querySelector('#powerbar [data-pw="oath"]');
  return d ? { text: d.innerText, on: !d.classList.contains('off') } : null; });
const swear = (t) => t.ev(() => { const d = document.querySelector('#powerbar [data-pw="oath"]'); if (d) d.click(); });
/* One answer, right or wrong, that leaves the foe standing. */
const answer = async (t, right) => {
  await t.ev(right => {
    window.__said = window.__said || [];
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = () => 1;
    const f = Anim.float; Anim.float = function (x, y, text) { window.__said.push(text); return f.apply(this, arguments); };
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = 1e6;
    const wrong = (Battle.cur.choices || []).find(c => c !== Battle.cur.a);
    Battle.answer(null, right ? Battle.cur.a : (wrong || '✗'));
    Combat.strike = cs; Combat.foeHit = fh; Anim.float = f;
  }, right);
  await sleep(900);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
};
/* The killing blow with a right answer; then the victory card and what it dropped. */
const finish = async (t) => {
  await t.ev(() => {
    window.__rolls = [];
    window.__chance = R.chance; R.chance = p => p >= 1; window.__seasoned = SkillBook.seasoned; SkillBook.seasoned = () => [];   // a skill seasoned in the fight drops a sure chest of its own
    const roll = Loot.roll; window.__roll = roll;
    Loot.roll = function (ctx) { const d = roll.apply(this, arguments); window.__rolls.push({ vow: !!ctx.vow, rar: d.rar }); return d; };
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = 1; window.__gold0 = Game.s.gold;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  });
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  const r = await t.ev(() => {
    Loot.roll = window.__roll; R.chance = window.__chance; SkillBook.seasoned = window.__seasoned;
    const l = document.getElementById('oathLine'), rec = document.getElementById('oathRec');
    return { line: l ? l.innerText : null, rec: rec ? rec.innerText : null, rolls: window.__rolls, paid: Game.s.gold - window.__gold0,
      shown: +document.getElementById('rGold').textContent, wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 };
  });
  await t.ev(() => { const b = document.getElementById('cbtn'); if (b) b.click(); else if (Chest.pending) Chest.close(); });
  await sleep(400);
  return r;
};

module.exports = {
  name: 'oathrec',
  title: 'Oaths all told · the third kept in a row pays more, and the record is said',
  viewport: { width: 390, height: 844 },
  oaths: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { window.__bounty = [Bounty.bump, Bounty.claim]; Bounty.bump = () => {}; Bounty.claim = () => {}; Game.s.oaths = { sworn: 3, kept: 2, run: 2, best: 2 }; Game.save(); });
    await fight(t);
    await t.ev(() => { window.__toasts = []; const k = UI.toast; window.__keepToast = k; UI.toast = function (m) { window.__toasts.push(m); return k.apply(this, arguments); }; });
    await swear(t); await sleep(200);
    const said = await t.ev(() => { UI.toast = window.__keepToast; return window.__toasts; });
    t.ok('swearing says the record to keep', said.some(m => /You have kept 2 of 3, 2 in a row\./.test(m)), JSON.stringify(said));
    await answer(t, true);
    const g = await finish(t);
    t.ok('the third kept in a row pays 🪙 10 more, said with the record', /3 oaths kept in a row, 🪙 10 more · 3 of 4 oaths kept all told · best run 3/.test(g.rec || ''), JSON.stringify(g));
    t.ok('and is kept on the save', await t.ev(() => JSON.stringify(Game.s.oaths) === '{"sworn":4,"kept":3,"run":3,"best":3}'), await t.ev(() => JSON.stringify(Game.s.oaths)));
    t.ok('it fits a phone', g.wide);
    await t.ev(() => { [Bounty.bump, Bounty.claim] = window.__bounty; Battle.flee(); UI.go('s-title'); });
  },
};
