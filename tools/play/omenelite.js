/* Superstitious elites.
 *
 * A thirty-fifth twist a beaten foe can come back with: it fears the number
 * three, and every third riddle of the fight sets it trembling, so a right
 * answer on that riddle lands double. These checks fight a superstitious foe
 * on a phone with every blow fixed: it comes back said on its bar; the first
 * riddle says it trembles two riddles from now, and a right answer lands as
 * usual; the second says the next riddle, and a miss lands its blow as usual;
 * the riddle asked again straight after is the third, says it trembles, and a
 * right answer on it lands double; the fourth starts the count again and lands
 * as usual; the victory card counts the riddles it trembled at and the right
 * answers that landed double. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteOmenTele'), b = e && e.getBoundingClientRect();
  return { count: Battle.sxCount, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// answer right or wrong with every blow fixed at ten, times the twist's own weight on a right answer; on to the next riddle.
// It gives what the foe lost and what the knight lost to that answer
const answer = async (t, right, last) => {
  const r = await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10 * Elite.omen(Battle); Combat.foeHit = () => 10;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false; Battle.steadyUp = false;
    Game.s.maxHp = 1000; Game.s.hp = 1000;
    Battle.emax = 3000; Battle.ehp = last ? 1 : 2000;
    const e0 = Battle.ehp;
    try { [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click(); }
    finally { Combat.strike = cs; Combat.foeHit = fh; }
    return { foe: e0 - Battle.ehp, knight: 1000 - Game.s.hp, redo: !!Battle.cur.redo };
  }, [right, last]);
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); });
  await sleep(400);
  return r;
};

module.exports = {
  name: 'omenelite',
  title: 'Superstitious elites · a thirty-fifth twist: every third riddle of the fight sets it trembling, and a right answer on it lands double',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Tristan');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      const r = Mastery.rec('dot'); r.m = 0.5; r.seen = 8;
      Elite.force = 'superstitious'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 3000; Battle.ehp = 2000;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back superstitious, said on its bar', s.elite === 'superstitious' && s.name.includes('Superstitious'), JSON.stringify(s));
    const TWO = '🧿 Superstitious: it trembles two riddles from now: a right answer on this one lands as usual.';
    const NEXT = '🧿 Superstitious: it trembles at the next riddle: a right answer on this one lands as usual.';
    const NOW = '🧿 Superstitious: this is a third riddle and it trembles: a right answer lands double.';
    let r = await read(t);
    t.ok('the first riddle says it trembles two riddles from now, on a phone', r.said === TWO && r.fits && r.wide && r.count === 0, JSON.stringify(r));

    const first = await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer on it lands as usual', first.foe > 0 && first.knight === 0 && r.count === 1, JSON.stringify([first, r]));
    t.ok('the second riddle says it trembles at the next one', r.said === NEXT, JSON.stringify(r));

    const miss = await answer(t, false, false);
    r = await read(t);
    t.ok('a miss lands its blow as usual', miss.knight > 0 && miss.foe <= 0 && r.count === 2, JSON.stringify([miss, r]));
    t.ok('the riddle asked again straight after is the third, and says it trembles, on a phone', r.said === NOW && r.fits && r.wide, JSON.stringify(r));

    const third = await answer(t, true, false);
    r = await read(t);
    t.ok('and a right answer on it lands double', third.redo && Math.abs(third.foe - first.foe * 2) <= 2 && r.count === 3, JSON.stringify([first, third, r]));
    t.ok('the fourth riddle starts the count again', r.said === TWO, JSON.stringify(r));

    const fourth = await answer(t, true, false);
    t.ok('and a right answer on it lands as usual', Math.abs(fourth.foe - first.foe) <= 1, JSON.stringify([first, fourth]));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteOmenLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card counts the trembling, on a phone', c.text === '🧿 It trembled at one riddle, and your right answer on it landed double.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
