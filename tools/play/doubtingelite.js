/* Doubting elites.
 *
 * A thirty-first twist a beaten foe can come back with, the other side of a
 * knowing one: a right answer on a topic you have not made solid lands half
 * again as hard, and one on a topic you have made solid lands only half as
 * hard. These checks fight a doubting foe on a phone with every blow fixed:
 * it comes back said on its bar; a riddle on a topic still being learned says
 * it doubts you; a right answer on it lands half again as hard and is counted;
 * a miss lands its blow as usual and counts nothing; a riddle on a solid topic
 * says it scoffs; a right answer on it lands only half as hard; the victory
 * card counts both. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteDoubtTele'), b = e && e.getBoundingClientRect();
  return { hits: Battle.dbHits, scoffs: Battle.dbScoffs, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// answer right or wrong with every blow fixed at ten, times the twist's own weight on a right answer; set the topic's
// mastery to m before the next riddle is drawn, if given; on to the next riddle.
// It gives what the foe lost and what the knight lost to that answer
const answer = async (t, right, last, m) => {
  const r = await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10 * Elite.doubt(Battle); Combat.foeHit = () => 10;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false; Battle.steadyUp = false;
    Game.s.maxHp = 1000; Game.s.hp = 1000;
    Battle.emax = 3000; Battle.ehp = last ? 1 : 2000;
    const e0 = Battle.ehp;
    try { [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click(); }
    finally { Combat.strike = cs; Combat.foeHit = fh; }
    return { foe: e0 - Battle.ehp, knight: 1000 - Game.s.hp };
  }, [right, last]);
  await sleep(1400);
  await t.ev(m => { if (m !== null) Mastery.rec('dot').m = m; Game.s.maxHp = 1000; Game.s.hp = 1000; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); }, m === undefined ? null : m);
  await sleep(400);
  return r;
};

module.exports = {
  name: 'doubtingelite',
  title: 'Doubting elites · a thirty-first twist: a right answer on a topic still being learned lands half again as hard, and one on a solid topic only half',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Isolde');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Mastery.rec('dot').m = 0.3; Mastery.rec('dot').seen = 8;
      Elite.force = 'doubting'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 3000; Battle.ehp = 2000;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back doubting, said on its bar', s.elite === 'doubting' && s.name.includes('⭐ Doubting'), JSON.stringify(s));
    const doubts = '🤨 Doubting: this riddle is on a topic you are still learning, so it doubts you: a right answer lands half again as hard.';
    let r = await read(t);
    t.ok('a riddle on a topic still being learned says it doubts you, on a phone', r.said === doubts && r.fits && r.wide && !r.hits && !r.scoffs, JSON.stringify(r));

    const learning = await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer on it lands half again as hard and is counted', learning.foe > 0 && r.hits === 1 && !r.scoffs, JSON.stringify([learning, r]));

    const miss = await answer(t, false, false, 0.9);
    r = await read(t);
    t.ok('a miss lands its blow as usual and counts nothing', miss.knight > 0 && miss.foe <= 0 && r.hits === 1 && !r.scoffs, JSON.stringify([miss, r]));
    t.ok('and a riddle on a solid topic says it scoffs, on a phone',
      r.said === '🤨 Doubting: this riddle is on a topic you have made solid, so it scoffs: a right answer lands only half as hard.' && r.fits && r.wide, JSON.stringify(r));

    const solid = await answer(t, true, false, 0.3);
    r = await read(t);
    t.ok('a right answer on a solid topic lands only half as hard, a third of one still being learned', Math.abs(learning.foe - solid.foe * 3) <= 1 && r.scoffs === 1 && r.hits === 1, JSON.stringify([learning, solid, r]));
    t.ok('and the next riddle, back to still being learned, says it doubts you again, on a phone', r.said === doubts && r.fits && r.wide, JSON.stringify(r));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteDoubtLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card counts the right answers it doubted and scoffed at, on a phone', c.text === '🤨 2 right answers on topics you are still learning landed half again as hard, and one on a solid topic landed only half as hard.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
