/* Who waits on the road.
 *
 * A peddler meets the third victory of a sitting, and a dicer the fourth. The
 * victory before each says who waits after the next one; any other says
 * nothing. These checks win real fights on a phone. Nothing new is saved.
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
    const el = document.getElementById('sittingRoad'), r = el && el.getBoundingClientRect();
    return { screen: document.querySelector('.screen.on').id, wins: Sitting.wins,
      line: el ? el.innerText.replace(/\s+/g, ' ').trim() : null, peddler: !!document.getElementById('peddler'),
      fits: !r || (r.left >= 0 && r.right <= innerWidth + 1) };
  });
};

module.exports = {
  name: 'sittingroad',
  title: 'Who waits on the road · the victory before a peddler or a dicer says who waits after the next',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      window.__keep = [Bounty.bump, Bounty.claim, Quarry.of];
      Bounty.bump = () => {}; Bounty.claim = () => {}; Quarry.of = () => null;
    });
    let r = await win(t, 1);
    t.ok('the second victory says a peddler waits after the next', r.screen === 's-result' && r.wins === 2 && /^🧳 After your next victory, a peddler waits on the road with \S+ .+ at half the shop's price, 🪙 \d+\.$/.test(r.line || '') && r.fits, JSON.stringify(r));
    r = await win(t, 2);
    t.ok('the third meets the peddler', r.wins === 3 && r.peddler, JSON.stringify(r));
    t.ok('and says a dicer waits after the next', r.line === '🎲 After your next victory, a dicer waits at the roadside: double or nothing on its purse.' && r.fits, JSON.stringify(r));
    r = await win(t, 3);
    t.ok('the fourth says neither', r.wins === 4 && r.line === null, JSON.stringify(r));
    await t.ev(() => { Battle.flee(); Sitting.wins = 0; [Bounty.bump, Bounty.claim, Quarry.of] = window.__keep; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
