/* Proud elites.
 *
 * A thirty-seventh twist a beaten foe can come back with: it is proud while
 * it has more than half its health, and a right answer then pricks its pride
 * and lands half again as hard. These checks fight a proud foe on a phone
 * with every blow fixed: it comes back said on its bar; above half its
 * health it says it is proud, and a right answer lands half again as hard;
 * down to half or less it says its pride is gone, and a right answer lands
 * as usual; a miss while it is proud lands its blow as usual; above half
 * again it is proud again; the victory card counts the riddles it was proud
 * through and the right answers that pricked it. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteProudTele'), b = e && e.getBoundingClientRect();
  return { said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// answer right or wrong with the foe at health ehp of 3000, with every blow fixed at ten times the twist's own weight on a
// right answer; then set the foe's health for the next riddle and go on to it. It gives what the foe and the knight lost
const answer = async (t, right, last, ehp, next) => {
  const r = await t.ev(([right, last, ehp]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10 * Elite.pride(Battle); Combat.foeHit = () => 10;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false; Battle.steadyUp = false;
    Game.s.maxHp = Game.s.hp = 1000;
    Battle.emax = 3000; Battle.ehp = last ? 1 : ehp;
    const e0 = Battle.ehp;
    try { [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click(); }
    finally { Combat.strike = cs; Combat.foeHit = fh; }
    return { foe: e0 - Battle.ehp, knight: 1000 - Game.s.hp, redo: !!Battle.cur.redo };
  }, [right, last, ehp]);
  await sleep(1400);
  await t.ev(next => { Game.s.maxHp = Game.s.hp = 1000; if (next !== null) { Battle.emax = 3000; Battle.ehp = next; } const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); }, next);
  await sleep(400);
  return r;
};

module.exports = {
  name: 'proudelite',
  title: 'Proud elites · a thirty-seventh twist: while the foe has more than half its health, a right answer lands half again as hard',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Percival');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      const r = Mastery.rec('dot'); r.m = 0.5; r.seen = 8;
      Elite.force = 'proud'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 3000; Battle.ehp = 3000;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back proud, said on its bar', s.elite === 'proud' && s.name.includes('Proud'), JSON.stringify(s));
    const NOW = '🦚 Proud: it has more than half its health and is proud: a right answer pricks its pride and lands half again as hard.';
    const GONE = '🦚 Proud: it is down to half its health or less, so its pride is gone: a right answer lands as usual.';
    let r = await read(t);
    t.ok('at full health it says it is proud, on a phone', r.said === NOW && r.fits && r.wide, JSON.stringify(r));

    const pricked = await answer(t, true, false, 3000, 1000);
    r = await read(t);
    t.ok('down to a third of its health it says its pride is gone, on a phone', r.said === GONE && r.fits && r.wide, JSON.stringify(r));

    const plain = await answer(t, true, false, 1000, 2000);
    t.ok('a right answer while it is proud lands half again as hard', plain.foe > 0 && Math.abs(pricked.foe - plain.foe * 1.5) <= 2 && pricked.knight === 0 && plain.knight === 0, JSON.stringify([pricked, plain]));
    r = await read(t);
    t.ok('above half again, it is proud again', r.said === NOW, JSON.stringify(r));

    const miss = await answer(t, false, false, 2000, 2000);
    t.ok('a miss while it is proud lands its blow as usual', miss.knight > 0 && miss.foe <= 0, JSON.stringify(miss));
    r = await read(t);
    t.ok('and it is still proud', r.said === NOW, JSON.stringify(r));

    const again = await answer(t, true, false, 2000, 1500);
    t.ok('and a right answer lands half again as hard once more', Math.abs(again.foe - pricked.foe) <= 1, JSON.stringify([pricked, again]));
    r = await read(t);
    t.ok('at exactly half its pride is gone', r.said === GONE, JSON.stringify(r));

    await answer(t, true, true, 1500, null);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteProudLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card counts the pride, on a phone', c.text === '🦚 It was proud through 3 riddles, and 2 right answers on them pricked its pride for half again as hard a blow.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
