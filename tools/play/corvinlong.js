/* The long rivalry.
 *
 * Every duel with Sir Corvin is kept on the save: his challenge on the
 * victory card says the score all told and how much he has studied since he
 * was beaten, and the fifth duel won all told earns his respect, 🪙 20, said
 * on his yield with the run of duels won. These checks win real fights with
 * real answers on a phone.
 */
'use strict';

const { sleep } = require('./harness');

const prep = (t) => t.ev(() => {
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.ehp = 1e6;
  Satchel.n = 0; Boon.open = false; Boon.held = null;
});
const answer = async (t, last) => {
  await t.ev(last => {
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = last ? 1 : 1e6;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  }, last).catch(() => {});
  await sleep(1200);
  await t.ev(() => { Game.s.maxHp = Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
};
const finish = async (t) => {
  await answer(t, false); await answer(t, true);
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  await t.ev(() => { if (document.getElementById('chest').classList.contains('on')) document.getElementById('cbtn').click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
};
const fight = async (t, fi) => {
  await t.ev(fi => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    Elite.force = null;
    const odds = Elite.CHANCE; Elite.CHANCE = 0;
    window.__toasts = [];
    Battle.begin(0, fi);
    Elite.CHANCE = odds;
  }, fi);
  await prep(t);
};
const card = (t) => t.ev(() => {
  const $ = id => document.getElementById(id);
  return { box: $('rival') ? $('rival').innerText : null, go: $('rivalGo') ? $('rivalGo').innerText : null,
    won: $('rivalWon') ? $('rivalWon').innerText : null, next: !!$('nextGo'),
    first: [...document.querySelectorAll('#resultBody button:not(.lrnGo)')].map(b => b.id || b.innerText.trim())[0],
    wide: $('resultBody').scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'corvinlong',
  title: 'The long rivalry · Sir Corvin keeps the score, studies, and gives his respect',
  viewport: { width: 390, height: 844 },
  corvinlong: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null;
    });
    const ri = await t.ev(() => Rival.fi(0));
    await t.ev(fi => { Game.s.cleared['0:' + fi] = 'B'; Game.s.corvin = { w: 4, l: 2, run: 1 }; Game.save(); }, ri);

    // his challenge says the score and his study
    await fight(t, 0); await finish(t);
    const o = await t.ev(() => ((document.getElementById('rivalScore') || {}).textContent || ''));
    t.ok('his challenge says the score all told', o.includes('All told, you lead 4–2'), o);
    t.ok('and how much he has studied since he was beaten', o.includes('20% harder, 40% more gold'), o);

    // the fifth duel won all told: his respect
    const g0 = await t.ev(() => Game.s.gold);
    await t.ev(() => document.getElementById('rivalGo').click());
    await sleep(600); await prep(t);
    const purse = await t.ev(() => Battle.foe.gold);
    await finish(t);
    const r = await t.ev(() => ({ c: Game.s.corvin, gold: Game.s.gold, respect: ((document.getElementById('rivalRespect') || {}).textContent || ''),
      run: ((document.getElementById('rivalRun') || {}).textContent || ''), wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 }));
    t.ok('the duel is kept on the save', r.c.w === 5 && r.c.l === 2 && r.c.run === 2, JSON.stringify(r.c));
    t.ok('the fifth won all told earns his respect, 🪙 20', /respect: 5 duels won all told, 🪙 \+20/.test(r.respect), JSON.stringify([r, g0, purse]));
    t.ok('and the run of duels won is said', r.run.includes('2 duels won in a row'), r.run);
    t.ok('it fits a phone', r.wide);
    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; UI.go('s-title'); });
  },
};
