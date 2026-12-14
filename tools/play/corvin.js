/* Sir Corvin at your side.
 *
 * Beaten in a realm, the rival rides with the knight into that realm's boss
 * fights for the sitting and takes the first blow a miss would land. These
 * checks fight the realm's boss on a phone: with him beaten the power bar
 * says he is there, the first miss costs no health and the explanation says
 * he took it, and the next miss lands as ever; a plain foe of the realm, or
 * the boss before he is beaten, has no one at the knight's side. Nothing new
 * is saved.
 */
'use strict';

const { sleep } = require('./harness');

const fight = (t, boss) => t.ev(boss => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null;
  const odds = Elite.CHANCE; Elite.CHANCE = 0;
  const bi = REALMS[0].foes.findIndex(f => f.boss);
  Battle.begin(0, boss ? bi : 0);
  Elite.CHANCE = odds;
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.ehp = 1e6;
  Battle.renderPowers && Battle.renderPowers(); Battle.updateBars && Battle.updateBars();
  return { boss: !!Battle.foe.boss, side: Battle.corvin, tag: document.getElementById('comboTxt').textContent };
}, boss);
const answer = async (t, right) => {
  const r = await t.ev(right => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = () => 30;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = 1e6;
    Battle.steadyUp = false; Battle.diceUp = false; Battle.beastLeft = 0; Battle.wardUp = false; Battle.parry = false;
    const hp = Game.s.hp;
    const wrong = (Battle.cur.choices || []).find(c => c !== Battle.cur.a);
    Battle.answer(null, right ? Battle.cur.a : (wrong || '✗'));
    Combat.strike = cs; Combat.foeHit = fh;
    return { lost: hp - Game.s.hp };
  }, right);
  await sleep(700);
  const seen = await t.ev(() => {
    const l = document.getElementById('corvinLine');
    return { line: l ? l.innerText : null, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
  });
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
  return Object.assign(r, seen, await t.ev(() => ({ after: document.getElementById('comboTxt').textContent })));
};

module.exports = {
  name: 'corvin',
  title: 'Sir Corvin at your side · the rival, beaten, takes a blow in the boss fight',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { Rival.beat = {}; });
    let f = await fight(t, true);
    t.ok('before he is beaten, the boss is fought alone', f.boss && !f.side && !f.tag.includes('Corvin'), JSON.stringify(f));
    let a = await answer(t, false);
    t.ok('and a miss lands as ever', a.lost > 0 && a.line === null, JSON.stringify(a));

    await t.ev(() => { Rival.beat = { 0: true }; });
    f = await fight(t, false);
    t.ok('beaten, he does not ride into a plain fight', !f.boss && !f.side && !f.tag.includes('Corvin'), JSON.stringify(f));
    f = await fight(t, true);
    t.ok('but rides into the realm\'s boss fight, said on the power bar', f.boss && f.side && f.tag.includes('🤝 Corvin at your side'), JSON.stringify(f));
    a = await answer(t, true);
    t.ok('a right answer leaves him waiting', a.after.includes('Corvin'), JSON.stringify(a));
    a = await answer(t, false);
    t.eq('the first miss costs no health', a.lost, 0);
    t.ok('and the explanation says he took it, on a phone', a.line !== null && a.line.includes('Sir Corvin takes the blow') && a.wide, JSON.stringify(a));
    t.ok('then he is spent for the fight', !a.after.includes('Corvin'), JSON.stringify(a));
    a = await answer(t, false);
    t.ok('the next miss lands as ever', a.lost > 0 && a.line === null, JSON.stringify(a));

    await t.ev(() => { Battle.flee(); Rival.beat = {}; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
