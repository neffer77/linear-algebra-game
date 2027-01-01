'use strict';

const { sleep } = require('./harness');

/* A foe of the first realm, with a knight who cannot fall or level up. */
const fight = (t, fi) => t.ev(fi => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null;
  const odds = Elite.CHANCE; Elite.CHANCE = 0;
  Battle.begin(0, fi);
  Elite.CHANCE = odds;
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.ehp = 1e6;
  window.__banners = [];
}, fi);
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
/* The killing blow with a right answer, for the damage given, on a foe with the health given; then the victory card. */
const finish = async (t, left, blow) => {
  await t.ev(([left, blow]) => {
    window.__said = [];
    const f = Anim.float; Anim.float = function (x, y, text) { window.__said.push(text); return f.apply(this, arguments); };
    const cs = Combat.strike; Combat.strike = () => blow;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = left; window.__gold0 = Game.s.gold;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
    window.__restore = () => { Anim.float = f; };
  }, [left, blow]);
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1500);   // the gold counts up on the card
  return t.ev(() => {
    window.__restore();
    const o = document.getElementById('overLine');
    return { line: o ? o.innerText : null, said: window.__said.filter(x => /OVERKILL/.test(x)).join('|'),
      counted: +document.getElementById('rGold').innerText, paid: Game.s.gold - window.__gold0, emax: Battle.emax, gold: Battle.foe.gold };
  });
};

const win = async (t, left, blow) => { await fight(t, 0); await answer(t, true); return finish(t, left, blow); };

module.exports = {
  name: 'overkillkept',
  overkept: true,
  title: 'Overkills kept · counted all told, the biggest said',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { window.__bounty = [Bounty.bump, Bounty.claim]; Bounty.bump = () => {}; Bounty.claim = () => {}; });
    await t.ev(() => { Game.s.cleared = { '0:0': 'S' }; WarPath.n = 0; });
    let g = await win(t, 40, 80);
    t.ok('a first overkill says no count', !!g.line && !/all told/.test(g.line), JSON.stringify(g));
    t.eq('and is kept with the biggest', await t.ev(() => JSON.stringify([Game.s.overkills.n, Game.s.overkills.big])), '[1,40]');
    await t.ev(() => { WarPath.n = 0; });
    g = await win(t, 40, 60);
    t.ok('a second, smaller, is counted', (g.line || '').includes('2 overkills all told.') && !/biggest/.test(g.line), JSON.stringify(g));
    await t.ev(() => { WarPath.n = 0; });
    g = await win(t, 40, 100);
    t.ok('a bigger one says it is the biggest yet', (g.line || '').includes('3 overkills all told. Your biggest yet.'), JSON.stringify(g));
    t.ok('and the card fits a phone', await t.ev(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await t.ev(() => { WarPath.n = 0; });
    g = await win(t, 40, 40);
    t.ok('a blow that only just fells keeps none', g.line === null && (await t.ev(() => Game.s.overkills.n)) === 3, JSON.stringify(g));
    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim] = window.__bounty; UI.go('s-title'); });
  },
};
