/* Weary elites.
 *
 * A thirty-eighth twist a beaten foe can come back with: it tires as the
 * fight drags on, and from the fourth riddle of the fight on a right answer
 * lands half again as hard. These checks fight a weary foe on a phone with
 * every blow fixed: it comes back said on its bar; the first three riddles
 * count down to its tiring, the riddle asked again after a miss among them,
 * and right answers on them land as usual; from the fourth it says it is
 * weary, and a right answer lands half again as hard; a miss while it is
 * weary lands its blow as usual; the victory card counts the riddles it was
 * weary through and the right answers that landed harder. Nothing new is
 * saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteWearyTele'), b = e && e.getBoundingClientRect();
  return { count: Battle.wyCount, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// answer right or wrong with every blow fixed at ten, times the twist's own weight on a right answer; on to the next riddle.
// It gives what the foe lost and what the knight lost to that answer
const answer = async (t, right, last) => {
  const r = await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10 * Elite.weary(Battle); Combat.foeHit = () => 10;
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
  name: 'wearyelite',
  title: 'Weary elites · a thirty-eighth twist: from the fourth riddle of the fight on, a right answer lands half again as hard',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Gawain');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      const r = Mastery.rec('dot'); r.m = 0.5; r.seen = 8;
      Elite.force = 'weary'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 3000; Battle.ehp = 2000;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back weary, said on its bar', s.elite === 'weary' && s.name.includes('Weary'), JSON.stringify(s));
    const THREE = '🥱 Weary: it tires three riddles from now: a right answer on this one lands as usual.';
    const TWO = '🥱 Weary: it tires two riddles from now: a right answer on this one lands as usual.';
    const NEXT = '🥱 Weary: it tires at the next riddle: a right answer on this one lands as usual.';
    const NOW = '🥱 Weary: it is weary from the long fight: a right answer lands half again as hard.';
    let r = await read(t);
    t.ok('the first riddle says it tires three riddles from now, on a phone', r.said === THREE && r.fits && r.wide && r.count === 0, JSON.stringify(r));

    const first = await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer on it lands as usual', first.foe > 0 && first.knight === 0 && r.count === 1, JSON.stringify([first, r]));
    t.ok('the second riddle says it tires two riddles from now', r.said === TWO, JSON.stringify(r));

    const miss = await answer(t, false, false);
    r = await read(t);
    t.ok('a miss lands its blow as usual', miss.knight > 0 && miss.foe <= 0 && r.count === 2, JSON.stringify([miss, r]));
    t.ok('the riddle asked again straight after is the third, and says it tires at the next one, on a phone', r.said === NEXT && r.fits && r.wide, JSON.stringify(r));

    const third = await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer on it lands as usual', third.redo && Math.abs(third.foe - first.foe) <= 1 && r.count === 3, JSON.stringify([first, third, r]));
    t.ok('the fourth riddle says it is weary, on a phone', r.said === NOW && r.fits && r.wide, JSON.stringify(r));

    const fourth = await answer(t, true, false);
    r = await read(t);
    t.ok('and a right answer on it lands half again as hard', Math.abs(fourth.foe - first.foe * 1.5) <= 2 && fourth.knight === 0 && r.count === 4, JSON.stringify([first, fourth, r]));
    t.ok('the fifth riddle says it is still weary', r.said === NOW, JSON.stringify(r));

    const tiredMiss = await answer(t, false, false);
    t.ok('a miss while it is weary lands its blow as usual', tiredMiss.knight > 0 && tiredMiss.foe <= 0, JSON.stringify([miss, tiredMiss]));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteWearyLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card counts the weariness, on a phone', c.text === '🥱 It was weary through 3 riddles, and 2 right answers on them landed half again as hard.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
