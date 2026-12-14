/* The next sure chest is near.
 *
 * Every fifth victory of a sitting brings a sure chest, and only the map's
 * tally said when the next one was. A victory one short of it now says so on
 * the victory card; the milestone itself pays and says nothing of the next.
 * These checks win real fights on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

/* A campaign fight won by one right answer, with the sitting's victories at w before it. */
const win = async (t, w) => {
  await t.ev((w) => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    const odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = null;
    Sitting.wins = w;
    Battle.begin(0, 0);
    Elite.CHANCE = odds;
    Game.s.maxHp = Game.s.hp = 1000;
    Game.s.lvl = 40; Game.s.xp = 0;
    Battle.beastLeft = 0; Battle.wardUp = false; Battle.lesson = null; Battle.rite = null;
    WarPath.n = 0; Satchel.n = 0; Boon.open = false; Boon.held = null;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.ehp = 1;
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answer(null, Battle.step().a);
    Combat.strike = cs;
  }, w);
  await sleep(1400);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(1800);
  await t.ev(() => { if (document.getElementById('chest').classList.contains('on')) document.getElementById('cbtn').click(); else if (Chest.pending) Chest.close(); });
  await sleep(300);
  return t.ev(() => {
    const el = document.getElementById('sittingSoon'), r = el && el.getBoundingClientRect();
    return { screen: document.querySelector('.screen.on').id, wins: Sitting.wins,
      line: el ? el.innerText.replace(/\s+/g, ' ').trim() : null, mile: !!document.getElementById('sittingMile'),
      fits: !r || (r.left >= 0 && r.right <= innerWidth + 1) };
  });
};

module.exports = {
  name: 'sittingsoon',
  title: 'The next sure chest is near · a victory one short of the sitting\'s next fifth says so',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null;
    });
    let r = await win(t, 3);
    t.ok('the fourth victory says the fifth brings a sure chest', r.screen === 's-result' && r.wins === 4 && r.line === '🎖️ Your next victory this sitting is your 5th: a sure chest, a rare find at the least.' && r.fits, JSON.stringify(r));
    r = await win(t, 4);
    t.ok('the fifth pays it and says nothing of the next', r.wins === 5 && r.mile && r.line === null, JSON.stringify(r));
    r = await win(t, 5);
    t.ok('the sixth is quiet', r.wins === 6 && !r.mile && r.line === null, JSON.stringify(r));
    await t.ev(() => { Battle.flee(); Sitting.wins = 0; [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
