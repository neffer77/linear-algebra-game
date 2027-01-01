'use strict';

const { sleep } = require('./harness');

const setup = (t) => t.ev(() => {
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.ehp = 1e6;
  Satchel.n = 0; Boon.open = false; Boon.held = null;
});
const fight = async (t, fi, heroic) => {
  await t.ev(([fi, heroic]) => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    Elite.force = null;
    const odds = Elite.CHANCE; Elite.CHANCE = 0;
    window.__toasts = [];
    Battle.begin(0, fi, heroic);
    Elite.CHANCE = odds;
  }, [fi, heroic]);
  await setup(t);
};
const scene = (t) => t.ev(() => ({ name: document.getElementById('foeName').innerText, heroic: !!Battle.foe.heroic,
  gold: Battle.foe.gold, atk: Battle.foe.atk, toasts: window.__toasts.slice(), screen: document.querySelector('.screen.on').id }));
const answer = async (t) => {
  await t.ev(() => {
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = 1e6;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  });
  await sleep(900);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
};
/* The killing blow, exactly, with a right answer; then the victory card. */
const finish = async (t) => {
  const g0 = await t.ev(() => Game.s.gold);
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
  return t.ev(g0 => { const b = document.getElementById('heroicGo'), l = document.getElementById('heroicWon');
    return { button: b ? b.innerText : null, line: l ? l.innerText : null, paid: Game.s.gold - g0,
      wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 }; }, g0);
};

module.exports = {
  name: 'heroickept',
  herokept: true,
  title: 'Heroic victories kept · counted by foe on the card and the rematch button, the third masters the foe',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of, R.chance];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null; R.chance = p => p >= 1;
      Game.s.cleared['0:2'] = Game.s.cleared['0:3'] = true;
      window.__toasts = [];
    });
    await fight(t, 0, false); await answer(t);
    let g = await finish(t);
    t.ok('a foe never won heroically offers a plain heroic rematch', !!g.button && !g.button.includes('won heroically'), JSON.stringify(g));

    const heroic = async () => {
      await t.ev(() => document.getElementById('heroicGo').click());
      await sleep(600); await setup(t); await answer(t);
      return finish(t);
    };
    g = await heroic();
    t.ok('the first heroic victory says no count', !!g.line && g.line.includes('heroic victory') && !/heroic victories/.test(g.line), JSON.stringify(g));
    t.ok('and the rematch button says it was won once', !!g.button && g.button.includes('won heroically once'), JSON.stringify(g));
    t.eq('it is kept by its foe', await t.ev(() => JSON.stringify([Game.s.heroicBy, Game.s.heroicN])), '[{"0:0":1},1]');

    g = await heroic();
    t.ok('the second is counted over the foe', /2 heroic victories over it\./.test(g.line || '') && (g.button || '').includes('won heroically 2 times'), JSON.stringify(g));
    t.ok('and the card fits a phone', g.wide);

    const g0 = await t.ev(() => Game.s.gold);
    g = await heroic();
    t.ok('the third masters the foe for 🪙 20 more', /3 heroic victories over it\. Mastered: 🪙 20 more\./.test(g.line || ''), JSON.stringify(g));

    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim, Quarry.of, R.chance] = window.__keep; UI.go('s-title'); });
    t.eq('three heroic victories are kept', await t.ev(() => Game.s.heroicN), 3);
  },
};
