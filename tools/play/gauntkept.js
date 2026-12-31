/* The gauntlet, kept.
 *
 * Every gauntlet run is kept on the save; a run with not one miss pays half
 * its purse again with its own banner, each step says the misses so far, and
 * the map says how often the realm's gauntlet has been run and its best.
 * These checks run one on a phone with real answers.
 */
'use strict';

const { sleep } = require('./harness');

/* The fight already begun, won with three right answers. */
const play = async (t) => {
  await t.ev(() => {
    Prefs.d.motion = false; Prefs.d.lessons = false;
    Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
    Battle.beastLeft = 0; Battle.wardUp = false; Satchel.n = 0; Boon.open = false; Boon.held = null;
  });
  for (const last of [false, false, true]) {
    await t.ev(last => {
      const cs = Combat.strike; Combat.strike = () => 1;
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
      Battle.ehp = last ? 1 : 1e6;
      Battle.answer(null, Battle.cur.a);
      Combat.strike = cs;
    }, last).catch(() => null);
    await sleep(1200);
    await t.ev(() => { Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
    await sleep(400);
  }
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  await t.ev(() => { if (document.getElementById('chest').classList.contains('on')) document.getElementById('cbtn').click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
  return t.ev(() => {
    const $ = id => document.getElementById(id), btns = [...document.querySelectorAll('#resultBody > button')];
    return { step: $('gauntletStep') ? $('gauntletStep').innerText : null, won: $('gauntletWon') ? $('gauntletWon').innerText : null,
      go: $('gauntletGo') ? $('gauntletGo').innerText : null, first: btns.length ? btns[0].id : null,
      run: Gauntlet.run ? Gauntlet.run.i : null, gold: Game.s.gold, wide: $('resultBody').scrollWidth <= innerWidth + 1 };
  });
};
const node = (t) => t.ev(() => {
  UI.go('s-map');
  const d = document.getElementById('gauntletNode-0');
  if (d && d.closest('details')) d.closest('details').open = true;   // a folded realm's text has no breaks to read
  return d ? d.innerText.replace(/\s+/g, ' ') : null;
});
const tap = (t, sel) => t.ev(sel => { document.querySelector(sel).click(); return { fi: Battle.fi, screen: document.querySelector('.screen.on') ? document.querySelector('.screen.on').id : null }; }, sel);

module.exports = {
  name: 'gauntkept',
  title: 'The gauntlet, kept · a flawless run pays half again, and the runs are counted',
  viewport: { width: 390, height: 844 },
  gauntkept: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of, Elite.CHANCE];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null; Elite.force = null; Elite.CHANCE = 0;
      Treasure.n = 0; Treasure.at = null; Campfire.slips = []; Gauntlet.run = null; Gauntlet.paid = {};
      for (const k of ['0:0', '0:1', '0:2', '0:3']) Game.s.cleared[k] = 'A';
    });
    t.ok('the map offers half again for a run with not one miss', /for 🪙 212, half again with not one miss/.test(await node(t) || ''), await node(t));
    await tap(t, '#gauntletNode-0');
    let w = await play(t);
    t.ok('each step says the misses so far', /1 of 4 beaten, not one miss so far\. Next, Bramble Goblin\./.test(w.step || ''), JSON.stringify(w));
    for (let i = 0; i < 2; i++) { await tap(t, '#gauntletGo'); w = await play(t); }
    await tap(t, '#gauntletGo');
    await t.ev(() => {
      window.__banners = [];
      const b = Celebrate.banner; window.__keepBanner = b;
      Celebrate.banner = function (text) { window.__banners.push(text); return b.apply(this, arguments); };
    });
    const g0 = await t.ev(() => Game.s.gold);
    w = await play(t);
    const banners = await t.ev(() => { Celebrate.banner = window.__keepBanner; return window.__banners; });
    t.ok('a run with not one miss pays half its purse again', /\+212 gold\. 👑 Not one miss: \+106 more\./.test(w.won || ''), JSON.stringify(w));
    t.ok('with a banner of its own', banners.includes('FLAWLESS GAUNTLET'), JSON.stringify(banners));
    const kept = await t.ev(() => ({ n: Game.s.gauntN, best: Game.s.gauntBest }));
    t.ok('the run is kept on the save, and its best', JSON.stringify(kept.n) === '{"0":1}' && JSON.stringify(kept.best) === '{"0":0}', JSON.stringify(kept));
    await t.ev(() => { Gauntlet.paid = {}; });
    t.ok('the map says how often it has been run, and that it was run flawless', /Run the gauntlet · run once .*👑 run flawless/.test(await node(t) || ''), await node(t));
    await t.ev(() => { [Bounty.bump, Bounty.claim, Quarry.of, Elite.CHANCE] = window.__keep; Battle.flee(); UI.go('s-title'); });
  },
};
