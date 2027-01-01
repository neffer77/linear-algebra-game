/* The scholar, kept.
 *
 * Each scholar beaten is kept on the save by the topic it asked on; the
 * victory card says how the topic stood before the challenge and after it,
 * and the challenge's button says how often a scholar has been beaten on its
 * topic. These checks take a scholar's challenge on a phone and win it.
 */
'use strict';

const { sleep } = require('./harness');

const know = (t, weak) => t.ev(weak => {
  for (const k of REALMS[0].pool) {
    const r = Mastery.rec(k);
    r.seen = 6; r.c = 5; r.w = 1; r.m = k === weak ? 0.2 : 0.97; r.t = Date.now();
  }
}, weak);
const fight = (t) => t.ev(() => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null;
  const odds = Elite.CHANCE; Elite.CHANCE = 0;
  Game.s.cleared['0:1'] = true;
  Game.s.cleared['0:2'] = Game.s.cleared['0:3'] = true;   // past a new knight's first fights, where the challenge is held back
  Battle.begin(0, 1);
  Elite.CHANCE = odds;
  Battle.lesson = null; Battle.rite = null;
  Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
  Satchel.n = 0; Boon.open = false; Boon.held = null;
});
/* The killing blow with a right answer, then the victory card. */
const finish = async (t) => {
  await t.ev(() => {
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = 1;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  });
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  await t.ev(() => { const b = document.getElementById('cbtn'); if (b && document.getElementById('chest').classList.contains('on')) b.click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
  return t.ev(() => { const b = document.getElementById('scholarGo'), w = document.getElementById('scholarWon');
    return { won: w ? w.innerText : null, screen: document.querySelector('.screen.on').id, text: b ? b.innerText : null, k: b ? b.dataset.k : null,
      wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 }; });
};

module.exports = {
  name: 'scholarkept',
  title: 'The scholar, kept · each scholar beaten counted by topic, the topic before and after',
  viewport: { width: 390, height: 844 },
  scholarkept: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of, R.chance];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null; R.chance = p => p >= 1;
    });
    const pool = await t.ev(() => REALMS[0].pool.slice());
    await know(t, pool[2]);
    await fight(t);
    await finish(t);
    await t.ev(() => document.getElementById('scholarGo').click());
    await sleep(600);
    await t.ev(() => { Battle.lesson = null; Battle.rite = null; Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false; Satchel.n = 0; Boon.open = false; Boon.held = null; });
    const g = await finish(t);
    t.ok('the card says how the topic stood before the challenge and after it', /📚 The scholar is beaten: .* stood at \d+% before the challenge and \d+% after it\./.test(g.won || ''), JSON.stringify(g));
    t.ok('the scholar is kept on the save by its topic', await t.ev(k => (Game.s.scholarBy || {})[k] === 1, pool[2]), await t.ev(() => JSON.stringify(Game.s.scholarBy)));
    t.ok('the next challenge says it has been beaten once', !g.text || /beaten once on it/.test(g.text), JSON.stringify(g));
    t.ok('it fits a phone', g.wide);
    await t.ev(() => { [Bounty.bump, Bounty.claim, Quarry.of, R.chance] = window.__keep; Battle.flee(); UI.go('s-title'); });
  },
};
