'use strict';

const { sleep } = require('./harness');

const fight = (t, fi) => t.ev(fi => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Elite.force = null;
  const odds = Elite.CHANCE; Elite.CHANCE = 0;
  Battle.begin(0, fi);
  Elite.CHANCE = odds;
  Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
  Battle.beastLeft = 0; Battle.wardUp = false;
}, fi);
const fall = async (t, fi, gold) => {
  await fight(t, fi);
  await t.ev(gold => { Game.s.gold = gold; Battle.lose(); }, gold);
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(400);
  return t.ev(() => { const e = document.getElementById('revengeOwed'); return { owed: e ? e.innerText : null, gold: Game.s.gold }; });
};
const map = (t) => t.ev(() => {
  UI.go('s-map');
  const tags = [...document.querySelectorAll('#revengeTag')];
  return { n: tags.length, text: tags.map(e => e.innerText).join('|'),
    foe: tags.map(e => e.closest('.foe, .node, [onclick]') ? e.closest('.foe, .node, [onclick]').innerText.split('\n')[0] : '').join('|') };
});
/* A win with one right answer that fells the foe; then the victory card. */
const win = async (t, fi) => {
  await fight(t, fi);
  await t.ev(() => {
    window.__gold0 = Game.s.gold;
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.ehp = 1;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  });
  await sleep(1400);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1500);   // the gold counts up on the card
  const r = await t.ev(() => {
    const l = document.getElementById('revengeWon');
    return { line: l ? l.innerText : null, counted: +document.getElementById('rGold').innerText, paid: Game.s.gold - window.__gold0,
      nm: Battle.foe.nm, wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 };
  });
  await t.ev(() => { const b = document.getElementById('cbtn'); if (b) b.click(); else if (Chest.pending) Chest.close(); });
  await sleep(400);
  return r;
};

module.exports = {
  name: 'revengekept',
  revkept: true,
  title: 'Revenges kept · every revenge counted, the fall card says how often the gold came back, every third pays more',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Overkill.CAP, Quarry.of];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Overkill.CAP = 0; Quarry.of = () => null;
      Game.s.cleared = { '0:0': 'B', '0:1': 'B' }; WarPath.n = 0;
    });
    let f = await fall(t, 0, 1000);
    t.ok('a first fall says nothing of revenges before', !!f.owed && !/before/.test(f.owed), JSON.stringify(f));
    await t.ev(() => { WarPath.n = 0; });
    let w = await win(t, 0);
    t.ok('the first revenge is said with no count', !!w.line && w.line.includes('won back') && !/all told/.test(w.line), JSON.stringify(w));
    t.eq('and kept on the save', await t.ev(() => JSON.stringify([Game.s.revenges.n, Game.s.revenges.gold > 0])), '[1,true]');

    f = await fall(t, 1, 1000);
    t.ok('the next fall says the gold was won back once before', (f.owed || '').includes('You have won your gold back once before.'), JSON.stringify(f));
    await t.ev(() => { WarPath.n = 0; });
    w = await win(t, 1);
    t.ok('the second revenge counts them all told', /2 revenges all told, 🪙 \d+ won back\./.test(w.line || ''), JSON.stringify(w));
    t.eq('the card counts the revenge', w.counted, w.paid);
    t.ok('and fits a phone', w.wide);

    await fall(t, 0, 1000);
    await t.ev(() => { WarPath.n = 0; });
    w = await win(t, 0);
    t.ok('the third pays 🪙 10 more', /3 revenges all told, 🪙 \d+ won back\. A third revenge: 🪙 10 more\./.test(w.line || ''), JSON.stringify(w));
    t.eq('the card counts the revenge, and its line says the third\'s 🪙 10', w.paid - w.counted, 10);

    await t.ev(() => { WarPath.n = 0; });
    w = await win(t, 0);
    t.ok('a plain win after keeps no revenge', w.line === null && (await t.ev(() => Game.s.revenges.n)) === 3, JSON.stringify(w));
    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim, Overkill.CAP, Quarry.of] = window.__keep; UI.go('s-title'); });
  },
};
