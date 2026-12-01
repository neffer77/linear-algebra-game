/* Scholarly elites.
 *
 * A beaten foe can come back Scholarly, and every riddle it asks is on the
 * topic of its realm the knight knows least now. These checks give a knight
 * one weak topic in the Vale, bring the second foe back scholarly, and read
 * the topic of each riddle it asks; then shore that topic up, weaken another,
 * and see the elite follow. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

/* Every topic of the Vale met and solid but one, all answered just now. */
const know = (t, weak) => t.ev(weak => {
  for (const k of REALMS[0].pool) {
    const r = Mastery.rec(k);
    r.seen = 6; r.c = 5; r.w = 1; r.m = k === weak ? 0.2 : 0.9; r.t = Date.now();
  }
}, weak);
/* A fresh fight on the Vale's second foe, already beaten, with the twist named. */
const fight = (t, kind) => t.ev(kind => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  document.querySelectorAll('.toast').forEach(d => d.remove());
  Game.s.cleared['0:1'] = true;
  Elite.force = kind;
  const odds = Elite.CHANCE; if (!kind) Elite.CHANCE = 0;
  Battle.begin(0, 1);
  Elite.CHANCE = odds;
  Battle.lesson = null; Battle.rite = null;
  Game.s.maxHp = Game.s.hp = 99999;
  return { elite: Battle.foe.elite || null, name: document.getElementById('foeName').textContent,
           toast: [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | ') };
}, kind);
/* The topics of the next riddles the fight asks. */
const asks = (t, n) => t.ev(n => {
  const out = [];
  for (let i = 0; i < n; i++) { Battle.redo = null; Battle.nextQuestion(); out.push(Battle.cur && Battle.cur.key); }
  return out;
}, n);

module.exports = {
  name: 'scholar',
  title: 'Scholarly elites · a beaten foe comes back asking every riddle on your weakest topic',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const pool = await t.ev(() => REALMS[0].pool.slice());
    await know(t, pool[2]);
    let f = await fight(t, 'scholarly');
    t.ok('the bar names the twist', f.elite === 'scholarly' && /⭐ Scholarly /.test(f.name), JSON.stringify(f));
    t.ok('the fight opens by saying what the twist does', /⭐ Elite! 📚 Scholarly .*: every riddle it asks is on the topic you know least of the ones it draws on\./.test(f.toast), f.toast);
    let got = await asks(t, 6);
    t.ok('every riddle it asks is on the weakest topic', got.every(k => k === pool[2]), JSON.stringify(got));
    await know(t, pool[4]);
    got = await asks(t, 4);
    t.ok('and it follows the knight when another topic becomes the weakest', got.every(k => k === pool[4]), JSON.stringify(got));
    const bar = await t.ev(() => { Battle.updateBars(); const e = document.getElementById('eScholar'); return { say: e ? e.textContent : null, want: '📚 ' + TOPIC_LABEL[Battle.cur.key] }; });
    t.ok('its bar names the topic it is asking on', bar.say === bar.want, JSON.stringify(bar));
    await fight(t, null);
    t.ok('and a plain foe\'s bar names none', await t.ev(() => { Battle.updateBars(); return !document.getElementById('eScholar'); }));
    await sleep(300);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
    await t.ev(() => { Elite.force = null; Battle.flee(); UI.go('s-title'); });
  }
};
