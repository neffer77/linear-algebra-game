/* Wins to the next level.
 *
 * Under the victory card's level bar, how many more wins like this one the
 * next level is, by what the foe pays. These checks win real fights with
 * real answers on a phone, the second one win short of a level. Nothing new
 * is saved.
 */
'use strict';

const { sleep } = require('./harness');

const fight = (t, ri, fi, fresh) => t.ev(([ri, fi, fresh]) => {
  Battle.flee();
  Prefs.d.motion = false; Prefs.d.lessons = false;
  if (fresh) delete Game.s.cleared[ri + ':' + fi];
  Elite.force = null;
  const odds = Elite.CHANCE; Elite.CHANCE = 0;
  Battle.begin(ri, fi);
  Elite.CHANCE = odds;
  Game.s.maxHp = Game.s.hp = 99999;
  Battle.beastLeft = 0; Battle.wardUp = false;
}, [ri, fi, fresh]);
/* The killing blow with the step's own right answer, the card up. */
const finish = async t => {
  // a win can lead on to a rite, a second wave or a last stand, so strike until the fight is over
  for (let i = 0; i < 14; i++) {
    const over = await t.ev(() => {
      if (Battle.over) return true;
      const st = Battle.step && Battle.step();
      if (st && !Battle.answered) {
        const cs = Combat.strike; Combat.strike = () => 5;
        Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = Math.min(Battle.ehp, 1);
        Battle.answer(null, st.a);
        Combat.strike = cs;
      }
      return !!Battle.over;
    });
    if (over) break;
    await sleep(900);
    await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b && !Battle.over) b.click(); });
    await sleep(300);
  }
  await sleep(1400);
  await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(300);
};
const card = t => t.ev(() => {
  const w = document.getElementById('lvlWins'), bar = document.getElementById('lvlBar');
  return { said: w ? w.textContent : null, bar: bar ? bar.innerText : null, lvl: Game.s.lvl, xp: Game.s.xp, need: Game.xpNeeded(),
    per: Math.round(Battle.foe.xp * 0.4), right: bar ? bar.getBoundingClientRect().right : 0, vw: innerWidth,
    wide: document.getElementById('resultBody').scrollWidth <= innerWidth + 1 };
});
const want = c => { const n = Math.ceil((c.need - c.xp) / c.per); return n === 1 ? ', one more win like this' : `, about ${n} wins like this`; };

module.exports = {
  name: 'lvlwins',
  title: 'Wins to the next level · the level bar says how many more wins like this one the next level is',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { window.__keep = Quarry.of; Quarry.of = () => null; });
    // a first clear pays in full and the sitting's first win carries a one-off bonus, so the count is read on a replay
    await fight(t, 0, 0, true);
    await finish(t);
    await fight(t, 0, 0, false);
    await finish(t);
    let c = await card(t);
    t.ok('a replay win says how many more wins like it reach the next level', c.per > 0 && c.said === want(c), JSON.stringify(c));
    t.ok('the line fits a 360px phone', c.right <= c.vw + 1 && c.wide, JSON.stringify(c));
    // a knight one win short reads one more win
    await fight(t, 0, 0, false);
    await t.ev(() => { const per = Math.round(Battle.foe.xp * 0.4); Game.s.xp = Math.max(0, Game.xpNeeded() - 2 * per + 1); });
    await finish(t);
    c = await card(t);
    t.ok('one win short, it says one more win like this', c.per > 1 && c.said === ', one more win like this' && c.said === want(c), JSON.stringify(c));
    await t.ev(() => { Quarry.of = window.__keep; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
