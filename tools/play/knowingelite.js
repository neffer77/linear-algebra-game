/* Knowing elites.
 *
 * A twenty-sixth twist a beaten foe can come back with: it fights on what you
 * know. A right answer on a topic you have made solid lands half again as
 * hard, and a miss on one lets its blow land half again as hard. These checks
 * fight a knowing foe on a phone with the topic picker set by hand and every
 * blow fixed: it comes back said on its bar; a riddle on a topic not yet solid
 * says it is fought as usual, and a miss and a right answer on it land as
 * usual; once the topic is solid the riddle says so, a miss lets its blow
 * land half again as hard and a right answer lands half again as hard (each
 * after a miss, so the streak matches); the victory card
 * counts the right answers and misses on solid topics. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteKnowTele'), b = e && e.getBoundingClientRect();
  return { screen: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, hits: Battle.kHits, bites: Battle.kBites,
    said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// set how well the knight knows the topic, then answer right or wrong with every blow fixed at ten, times the twist's own weight on a right answer; on to the next riddle.
// It gives what the foe lost and what the knight lost to that answer
const answer = async (t, right, m, last) => {
  const r = await t.ev(([right, m, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10 * Elite.sharp(Battle); Combat.foeHit = () => 10;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false; Battle.steadyUp = false;
    Mastery.rec(Battle.cur.key).m = m;
    Game.s.maxHp = 1000; Game.s.hp = 1000;
    if (last) Battle.ehp = 1; else { Battle.emax = 5000; Battle.ehp = 4000; }
    const e0 = Battle.ehp;
    [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click();
    Combat.strike = cs; Combat.foeHit = fh;
    return { foe: e0 - Battle.ehp, knight: 1000 - Game.s.hp };
  }, [right, m, last]);
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); });
  await sleep(400);
  return r;
};

module.exports = {
  name: 'knowingelite',
  title: 'Knowing elites · a twenty-sixth twist: on a topic you have made solid, a right answer lands half again as hard and so does its blow at a miss',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Mastery.rec('dot').m = 0.3; Mastery.rec('dot').seen = 8;
      Elite.force = 'knowing'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 5000; Battle.ehp = 4000;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back knowing, said on its bar', s.elite === 'knowing' && s.name.includes('⭐ Knowing'), JSON.stringify(s));
    let r = await read(t);
    t.ok('a riddle on a topic not yet solid says it is fought as usual, on a phone',
      r.said === '🦉 Knowing: this riddle is not on a topic you have made solid, so it is fought as usual.' && r.fits && r.wide && !r.hits && !r.bites, JSON.stringify(r));

    const plainMiss = await answer(t, false, 0.3, false);
    const plain = await answer(t, true, 0.3, false);
    r = await read(t);
    t.ok('a right answer and a miss on it land as usual and are not counted', plain.foe > 0 && plainMiss.knight > 0 && !r.hits && !r.bites, JSON.stringify([plain, plainMiss, r]));

    await t.ev(() => { Mastery.rec(Battle.cur.key).m = 0.95; Battle.nextQuestion(); });
    r = await read(t);
    t.ok('a riddle on a solid topic says so, on a phone', r.said === '🦉 Knowing: this riddle is on a topic you have made solid: a right answer lands half again as hard, and so does its blow at a miss.' && r.fits && r.wide, JSON.stringify(r));

    const bite = await answer(t, false, 0.95, false);
    r = await read(t);
    t.ok('a miss on it lets its blow land half again as hard', Math.abs(bite.knight - plainMiss.knight * 1.5) <= 1 && r.bites === 1 && !r.hits, JSON.stringify([plainMiss, bite, r]));
    const sharp = await answer(t, true, 0.95, false);
    r = await read(t);
    t.ok('and a right answer on it lands half again as hard', Math.abs(sharp.foe - plain.foe * 1.5) <= 1 && r.hits === 1, JSON.stringify([plain, sharp, r]));

    await answer(t, true, 0.95, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteKnowLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card counts the riddles on solid topics, on a phone', c.text === '🦉 2 right answers on solid topics landed half again as hard, and one miss on them let its blow land half again as hard.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
