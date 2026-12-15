/* A new knight's victory card stays short.
 *
 * The heroic rematch and the scholar's challenge are held back until the
 * knight has beaten three different campaign foes. Until then one small line
 * says how many more foes open them; the win that opens them says so; after
 * that the card offers them as before. These checks win real fights with a
 * fresh knight on a phone. Nothing new is saved.
 */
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
  Battle.beastLeft = 0; Battle.wardUp = false; Battle.lesson = null; Battle.rite = null;
  Satchel.n = 0; Boon.open = false; Boon.held = null;
}, fi);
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
  return t.ev(() => {
    const txt = id => { const e = document.getElementById(id); return e ? e.innerText : null; };
    return { screen: document.querySelector('.screen.on').id, soon: txt('newcomerSoon'), open: txt('newcomerOpen'),
      heroic: txt('heroicGo'), beaten: Newcomer.beaten(Game.s),
      wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 };
  });
};

module.exports = {
  name: 'newcomer',
  title: 'A new knight\'s victory card stays short · rematch buttons open after three foes are beaten',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of, R.chance];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null; R.chance = p => p >= 1;
      for (const k of Object.keys(Game.s.cleared)) delete Game.s.cleared[k];
    });
    await fight(t, 0);
    let g = await finish(t);
    t.ok('the first win holds the rematches back and says two more foes open them',
      g.screen === 's-result' && g.beaten === 1 && g.heroic === null && g.open === null && !!g.soon && g.soon.includes('2 more foes beaten opens heroic rematches'), JSON.stringify(g));
    t.ok('and fits a phone', g.wide, JSON.stringify(g));
    await fight(t, 1);
    g = await finish(t);
    t.ok('the second says one more foe, in the singular', g.beaten === 2 && g.heroic === null && !!g.soon && g.soon.includes('1 more foe beaten opens'), JSON.stringify(g));
    await fight(t, 2);
    g = await finish(t);
    t.ok('the third win opens them, says so, and offers the heroic rematch',
      g.beaten === 3 && g.soon === null && !!g.open && g.open.includes('Now open') && !!g.heroic && g.heroic.includes('Heroic rematch'), JSON.stringify(g));
    await fight(t, 0);
    g = await finish(t);
    t.ok('a rematch after that offers it with no news line', g.beaten === 3 && g.soon === null && g.open === null && !!g.heroic, JSON.stringify(g));
    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim, Quarry.of, R.chance] = window.__keep; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
