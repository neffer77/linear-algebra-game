/* Mocking elites.
 *
 * A thirty-sixth twist a beaten foe can come back with: it mocks a knight who
 * is hurt, and while the knight is below half their health a right answer
 * stings back half again as hard. These checks fight a mocking foe on a phone
 * with every blow fixed: it comes back said on its bar; at full health it
 * holds its tongue, and a right answer lands as usual; below half it says it
 * mocks, and a right answer stings back half again as hard; a miss below half
 * lands its blow as usual; back at full health it holds its tongue again and
 * a right answer lands as usual; the victory card counts the riddles it
 * mocked and the right answers that stung back. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteMockTele'), b = e && e.getBoundingClientRect();
  return { said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// answer right or wrong at the knight's health hp, with every blow fixed at ten times the twist's own weight on a
// right answer; then set the health for the next riddle and go on to it. It gives what the foe and the knight lost
const answer = async (t, right, last, hp, next) => {
  const r = await t.ev(([right, last, hp]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10 * Elite.mock(Battle); Combat.foeHit = () => 10;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false; Battle.steadyUp = false;
    Game.s.maxHp = 1000; Game.s.hp = hp;
    Battle.emax = 3000; Battle.ehp = last ? 1 : 2000;
    const e0 = Battle.ehp;
    try { [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click(); }
    finally { Combat.strike = cs; Combat.foeHit = fh; }
    return { foe: e0 - Battle.ehp, knight: hp - Game.s.hp, redo: !!Battle.cur.redo };
  }, [right, last, hp]);
  await sleep(1400);
  await t.ev(next => { Game.s.maxHp = 1000; Game.s.hp = next; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); }, next);
  await sleep(400);
  return r;
};

module.exports = {
  name: 'mockelite',
  title: 'Mocking elites · a thirty-sixth twist: while you are below half your health, a right answer stings back half again as hard',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Gawain');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      const r = Mastery.rec('dot'); r.m = 0.5; r.seen = 8;
      Elite.force = 'mocking'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 3000; Battle.ehp = 2000;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back mocking, said on its bar', s.elite === 'mocking' && s.name.includes('Mocking'), JSON.stringify(s));
    const HOLD = '🤡 Mocking: you are at half your health or more, so it holds its tongue: a right answer lands as usual.';
    const NOW = '🤡 Mocking: you are below half your health and it mocks you: a right answer stings back half again as hard.';
    let r = await read(t);
    t.ok('at full health it holds its tongue, on a phone', r.said === HOLD && r.fits && r.wide, JSON.stringify(r));

    const first = await answer(t, true, false, 1000, 400);
    r = await read(t);
    t.ok('a right answer at full health lands as usual', first.foe > 0 && first.knight === 0, JSON.stringify(first));
    t.ok('below half it says it mocks, on a phone', r.said === NOW && r.fits && r.wide, JSON.stringify(r));

    const stung = await answer(t, true, false, 400, 400);
    t.ok('and a right answer stings back half again as hard', Math.abs(stung.foe - first.foe * 1.5) <= 2 && stung.knight === 0, JSON.stringify([first, stung]));
    r = await read(t);
    t.ok('still below half, it still mocks', r.said === NOW, JSON.stringify(r));

    const miss = await answer(t, false, false, 400, 1000);
    t.ok('a miss below half lands its blow as usual', miss.knight > 0 && miss.foe <= 0, JSON.stringify(miss));
    r = await read(t);
    t.ok('back at full health it holds its tongue again', r.said === HOLD, JSON.stringify(r));

    const healed = await answer(t, true, false, 1000, 1000);
    t.ok('and a right answer lands as usual', Math.abs(healed.foe - first.foe) <= 1, JSON.stringify([first, healed]));

    await answer(t, true, true, 1000, 1000);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteMockLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card counts the mocking, on a phone', c.text === '🤡 It mocked you through 2 riddles, and one right answer on them stung back half again as hard.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
