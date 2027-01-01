'use strict';

const { sleep } = require('./harness');

const fight = (t) => t.ev(() => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null;
  const odds = Elite.CHANCE; Elite.CHANCE = 0;
  Battle.begin(0, 0);
  Elite.CHANCE = odds;
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.ehp = 1e6;
  WarPath.n = 0; Satchel.n = 0; Boon.open = false; Boon.held = null;
});
/* One answer that leaves the foe standing; a miss lands a blow of the size given. Returns the health after. */
const answer = async (t, right, blow) => {
  await t.ev(([right, blow]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = () => blow;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = 1e6;
    const wrong = (Battle.cur.choices || []).find(c => c !== Battle.cur.a);
    Battle.answer(null, right ? Battle.cur.a : (wrong || '✗'));
    Combat.strike = cs; Combat.foeHit = fh;
  }, [right, blow || 1]);
  await sleep(900);
  const hp = await t.ev(() => Game.s.hp);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
  return hp;
};
/* The killing blow with a right answer; then the victory card. */
const finish = async (t) => {
  await t.ev(() => {
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = 1; window.__gold0 = Game.s.gold;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  });
  await sleep(1400);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1500);   // the gold counts up on the card
  const r = await t.ev(() => {
    const l = document.getElementById('comebackLine');
    return { line: l ? l.innerText : null, counted: +document.getElementById('rGold').innerText, paid: Game.s.gold - window.__gold0,
      wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 };
  });
  await t.ev(() => { const b = document.getElementById('cbtn'); if (b) b.click(); else if (Chest.pending) Chest.close(); });
  await sleep(400);
  return r;
};

module.exports = {
  name: 'comebackkept',
  backkept: true,
  title: 'Comebacks kept · every comeback counted, the closest call said, every fifth pays more',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { window.__bounty = [Bounty.bump, Bounty.claim]; Bounty.bump = () => {}; Bounty.claim = () => {}; });

    await fight(t);
    const hp1 = await answer(t, false, 800);
    let g = await finish(t);
    t.ok('a first comeback says no count', /comeback/.test(g.line || '') && !/all told/.test(g.line), JSON.stringify(g));
    let c = await t.ev(() => Game.s.comebacks);
    t.ok('and it is kept on the save with the least health', c && c.n === 1 && c.low === hp1 && c.gold > 0, JSON.stringify([c, hp1]));

    await fight(t);
    const hp2 = await answer(t, false, 900);
    g = await finish(t);
    t.ok('a second from less health is counted and is the closest call yet',
      hp2 < hp1 && /2 comebacks all told\./.test(g.line || '') && (g.line || '').includes(`closest call yet: won from ${hp2} health`), JSON.stringify([g, hp2]));
    t.eq('and the card counts its gold', g.counted, g.paid);
    t.ok('the card fits a phone', g.wide);

    await fight(t);
    await answer(t, false, 800);
    g = await finish(t);
    t.ok('a third from more health is counted but no closer', /3 comebacks all told\./.test(g.line || '') && !/closest/.test(g.line), JSON.stringify(g));

    await t.ev(() => { Game.s.comebacks.n = 4; });
    await fight(t);
    await answer(t, false, 800);
    g = await finish(t);
    t.ok('the fifth pays 🪙 15 more', /5 comebacks all told\..*A fifth comeback: 🪙 15 more\./.test(g.line || ''), JSON.stringify(g));
    t.eq('the card counts the comeback, and its line says the fifth\'s 🪙 15', g.paid - g.counted, 15);
    c = await t.ev(() => Game.s.comebacks);
    t.ok('kept five with the closest', c.n === 5 && c.low === hp2, JSON.stringify(c));

    await fight(t);
    await answer(t, true);
    g = await finish(t);
    t.ok('a plain win keeps no comeback', g.line === null && (await t.ev(() => Game.s.comebacks.n)) === 5, JSON.stringify(g));

    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim] = window.__bounty; UI.go('s-title'); });
  },
};
