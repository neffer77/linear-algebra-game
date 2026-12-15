/* A scholar's challenge.
 *
 * A campaign victory over a foe already beaten offers to fight it again as a
 * scholarly elite, every riddle on the realm's weakest topic, while that topic
 * is short of solid. These checks win a rematch on a phone with one weak topic
 * in the Vale, read the offer, take it and read the fight it starts; then win
 * with every topic solid and see no offer. Nothing new is saved.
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
  return t.ev(() => { const b = document.getElementById('scholarGo');
    return { screen: document.querySelector('.screen.on').id, text: b ? b.innerText : null, k: b ? b.dataset.k : null,
      wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 }; });
};

module.exports = {
  name: 'scholargo',
  title: 'A scholar\'s challenge · a win over a beaten foe offers it again, every riddle on your weakest topic',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of, R.chance];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null; R.chance = p => p >= 1;
    });
    const pool = await t.ev(() => REALMS[0].pool.slice());
    const label = await t.ev(k => TOPIC_LABEL[k], pool[2]);
    await know(t, pool[2]);
    await fight(t);
    let g = await finish(t);
    t.ok('a win over a beaten foe offers a scholar on the weakest topic, on a phone',
      g.screen === 's-result' && g.k === pool[2] && g.text === `📚 Face a scholar: every riddle on ${label}` && g.wide, JSON.stringify(g));
    await t.ev(() => document.getElementById('scholarGo').click());
    await sleep(600);
    const s = await t.ev(() => ({ screen: document.querySelector('.screen.on').id, elite: Battle.foe.elite || null, fi: Battle.fi,
      key: Battle.cur && Battle.cur.key, name: document.getElementById('foeName').textContent }));
    t.ok('taking it starts the same foe as a scholarly elite, asking on that topic',
      s.screen === 's-battle' && s.elite === 'scholarly' && s.fi === 1 && /⭐ Scholarly /.test(s.name), JSON.stringify(s));
    await t.ev(() => { Battle.redo = null; Battle.lesson = null; Battle.rite = null; Battle.nextQuestion(); });
    t.eq('its riddles are on the weakest topic', await t.ev(() => Battle.cur.key), pool[2]);

    await t.ev(() => { Battle.flee(); for (const k of REALMS[0].pool) { const r = Mastery.rec(k); r.m = 0.97; r.t = Date.now(); } });
    await fight(t);
    g = await finish(t);
    t.ok('with every topic solid, no scholar is offered', g.screen === 's-result' && g.text === null, JSON.stringify(g));

    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim, Quarry.of, R.chance] = window.__keep; Elite.force = null; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
