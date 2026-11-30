/* One right from solid, in the fight.
 *
 * The training yard named the topics one right answer from solid, but in a
 * fight the question that would do it looked like any other. Its header now
 * carries a chip. These checks fight on a 320px phone, give the answer, and
 * check nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const ask = (t, near) => t.ev(near => {
  Battle.flee(); Prefs.d.motion = false; Prefs.d.lessons = false;
  const odds = Elite.CHANCE; Elite.CHANCE = 0; Elite.force = null;
  Battle.begin(0, 0); Elite.CHANCE = odds;
  Battle.lesson = null; Battle.rite = null; Battle.nudged = false;
  Game.s.maxHp = Game.s.hp = 1000;
  const k = Battle.cur.key, ts = Game.s.topicStats;
  // the topic just short of solid, at the highest mastery one right answer lifts past the line, or well short
  let m = 0.5;
  if (near) for (let x = 0.849; x > 0.6; x -= 0.001) { ts[k] = { c: 6, w: 0, m: x, seen: 6, last: Game.s.qCount || 0, t: Date.now() }; if (Mastery.shy(k)) { m = x; break; } }
  ts[k] = { c: 6, w: 2, m, seen: 6, last: Game.s.qCount || 0, t: Date.now() };
  Battle.renderStep();
  const chip = document.getElementById('shyChip'), r = chip && chip.getBoundingClientRect();
  return { k, m, shy: Mastery.shy(k), chip: chip ? chip.textContent : null, fits: !r || r.right <= innerWidth + 1, w: document.documentElement.scrollWidth, vw: innerWidth };
}, near);

module.exports = {
  name: 'fightshy',
  title: 'One right from solid, in the fight · the question that would seal a topic says so',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    let p = await ask(t, false);
    t.ok('a topic well short of solid carries no chip', !p.shy && p.chip === null, JSON.stringify(p));
    p = await ask(t, true);
    t.ok('a topic one right answer from solid carries the chip', p.shy && p.chip === '⭐ one right from solid', JSON.stringify(p));
    t.ok('the header fits a 320px phone', p.fits && p.w <= p.vw, JSON.stringify(p));
    await t.ev(() => {
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
      Battle.answer(null, Battle.step().a);
    });
    await sleep(300);
    const after = await t.ev(k => ({ eff: Mastery.eff(k), solid: !!Game.s.topicStats[k].mastered }), p.k);
    t.ok('and the right answer makes it solid', after.eff >= 0.85 && after.solid, JSON.stringify(after));
    await t.ev(k => { Battle.flee(); delete Game.s.topicStats[k]; UI.go('s-title'); }, p.k);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
