/* Dusty elites.
 *
 * A thirty-second twist a beaten foe can come back with: it hides in the
 * topics you have let gather dust, so a right answer on a topic due for review
 * lands double. Due is read just before the answer is recorded, since the
 * answer sweeps the dust away. These checks fight a dusty foe on a phone with
 * every blow fixed: it comes back said on its bar; a riddle on a topic due for
 * review says it has gathered dust; a right answer on it lands double and is
 * counted; the next riddle on that topic, swept fresh, says so and lands as
 * usual, half as hard; a miss on a dusty topic lands its blow as usual and is
 * counted with no right answer; the victory card counts both. Nothing new is
 * saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteDustTele'), b = e && e.getBoundingClientRect();
  return { seen: Battle.dsSeen, hits: Battle.dsHits, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// answer right or wrong with every blow fixed at ten, times the twist's own weight on a right answer; let the topic
// gather dust again before the next riddle is drawn, if asked; on to the next riddle.
// It gives what the foe lost and what the knight lost to that answer
const answer = async (t, right, last, dust) => {
  const r = await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10 * Elite.dust(Battle); Combat.foeHit = () => 10;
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
  await t.ev(dust => { if (dust) Mastery.rec('dot').last = Game.s.qCount - 200; Game.s.maxHp = 1000; Game.s.hp = 1000; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); }, !!dust);
  await sleep(400);
  return r;
};

module.exports = {
  name: 'dustyelite',
  title: 'Dusty elites · a thirty-second twist: a right answer on a topic due for review lands double',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Gawain');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Game.s.qCount = Math.max(Game.s.qCount || 0, 300);
      const r = Mastery.rec('dot'); r.m = 0.3; r.seen = 8; r.last = Game.s.qCount - 200;
      Elite.force = 'dusty'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 3000; Battle.ehp = 2000;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent, due: Mastery.overdue('dot') }));
    t.ok('the foe comes back dusty, said on its bar', s.elite === 'dusty' && s.name.includes('⭐ Dusty') && s.due, JSON.stringify(s));
    const dusty = '🕸️ Dusty: this riddle is on a topic due for review, so it has gathered dust: a right answer lands double.';
    let r = await read(t);
    t.ok('a riddle on a topic due for review says it has gathered dust, on a phone', r.said === dusty && r.fits && r.wide && !r.seen && !r.hits, JSON.stringify(r));

    const dug = await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer on it lands double and is counted', dug.foe > 0 && r.seen === 1 && r.hits === 1, JSON.stringify([dug, r]));
    t.ok('and the answer sweeps the topic fresh, said above the next riddle, on a phone',
      r.said === '🕸️ Dusty: this riddle is on a topic you have kept fresh: a right answer lands as usual.' && r.fits && r.wide, JSON.stringify(r));

    const fresh = await answer(t, true, false, true);
    r = await read(t);
    t.ok('a right answer on a fresh topic lands as usual, half a dusty one, and is not counted', Math.abs(dug.foe - fresh.foe * 2) <= 1 && r.seen === 1 && r.hits === 1, JSON.stringify([dug, fresh, r]));
    t.ok('and a topic left to gather dust again says so, on a phone', r.said === dusty && r.fits && r.wide, JSON.stringify(r));

    const miss = await answer(t, false, false, true);
    r = await read(t);
    t.ok('a miss on a dusty topic lands its blow as usual and is counted with no right answer', miss.knight > 0 && miss.foe <= 0 && r.seen === 2 && r.hits === 1, JSON.stringify([miss, r]));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteDustLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card counts the dusty riddles and the right answers on them, on a phone', c.text === '🕸️ It dug up 3 riddles on topics due for review, and 2 right answers on them landed double.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
