/* A streak to beat.
 *
 * The victory card said only how long the fight's run of right answers was.
 * Now, past the first win of a sitting, it says whether that run is a new
 * best this sitting or what the best is. These checks win real fights with
 * real answers on a 320px phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

/* A campaign fight won with the given longest streak; returns the card's streak line. */
const win = async (t, n) => {
  await t.ev((n) => {
    Battle.flee();
    Prefs.d.motion = false; Prefs.d.lessons = false;
    Elite.force = null;
    const odds = Elite.CHANCE; Elite.CHANCE = 0;
    Battle.begin(0, 0);
    Elite.CHANCE = odds;
    Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
    Battle.beastLeft = 0; Battle.wardUp = false;
    WarPath.n = 0; Satchel.n = 0; Boon.open = false; Boon.held = null;
    const cs = Combat.strike; Combat.strike = () => 1;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    Battle.combo = 0; Battle.runBest = n; Battle.ehp = 1;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  }, n);
  await sleep(1400);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(600);
  const r = await t.ev(() => {
    const l = document.getElementById('streakLine'), b = l && l.getBoundingClientRect();
    return { text: l ? l.innerText.replace(/\s+/g, ' ').trim() : null, best: l && l.dataset.best, right: b ? b.right : 0, vw: innerWidth };
  });
  await t.ev(() => { const b = document.getElementById('cbtn'); if (b) b.click(); else if (Chest.pending) Chest.close(); });
  await sleep(400);
  return r;
};

module.exports = {
  name: 'sitstreak',
  title: 'A streak to beat · the victory card sets the fight’s longest streak against the sitting’s best',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { window.__bounty = [Bounty.bump, Bounty.claim]; Bounty.bump = () => {}; Bounty.claim = () => {}; Sitting.wins = 0; Sitting.best = 0; });

    let r = await win(t, 4);
    t.eq("the sitting's first win gives the fight's streak alone", r.text, 'Longest streak this battle: 4');
    r = await win(t, 6);
    t.eq('a longer run is a new best this sitting', r.text, 'Longest streak this battle: 6 · a new best this sitting');
    t.eq('marked as one', r.best, '1');
    t.ok('it fits a 320px phone', r.right <= r.vw, JSON.stringify(r));
    r = await win(t, 3);
    t.eq('a shorter run names the best to beat', r.text, 'Longest streak this battle: 3 · best this sitting 6');
    r = await win(t, 6);
    t.eq('matching the best is not a new one', r.text, 'Longest streak this battle: 6 · best this sitting 6');

    await t.ev(() => { Battle.flee(); [Bounty.bump, Bounty.claim] = window.__bounty; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
