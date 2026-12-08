/* Cornered elites.
 *
 * A twenty-seventh twist a beaten foe can come back with: once it is down to
 * a third of its health it fights cornered, and a right answer lands double,
 * and so does its blow at a miss. These checks fight a cornered foe on a phone
 * with every blow fixed: it comes back said on its bar; above a third of its
 * health a riddle says when it will be cornered, and a miss and a right answer
 * land as usual; down to a third the riddle says it is cornered, a miss lets
 * its blow land double and a right answer lands double (each after a miss, so
 * the streak matches); the victory card says how many riddles it lasted
 * cornered and how they went. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteCornerTele'), b = e && e.getBoundingClientRect();
  return { screen: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, hits: Battle.cnHits, bites: Battle.cnBites, said0: Battle.cnSaid,
    said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// set the foe's health, then answer right or wrong with every blow fixed at ten, times the twist's own weight on a right answer; on to the next riddle.
// It gives what the foe lost and what the knight lost to that answer
const answer = async (t, right, ehp, last) => {
  const r = await t.ev(([right, ehp, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10 * Elite.corner(Battle); Combat.foeHit = () => 10;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false; Battle.steadyUp = false;
    Game.s.maxHp = 1000; Game.s.hp = 1000;
    Battle.emax = 3000; Battle.ehp = last ? 1 : ehp;
    const e0 = Battle.ehp;
    [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click();
    Combat.strike = cs; Combat.foeHit = fh;
    return { foe: e0 - Battle.ehp, knight: 1000 - Game.s.hp };
  }, [right, ehp, last]);
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); });
  await sleep(400);
  return r;
};

module.exports = {
  name: 'cornerelite',
  title: 'Cornered elites · a twenty-seventh twist: down to a third of its health, a right answer lands double and so does its blow at a miss',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Mastery.rec('dot').m = 0.3; Mastery.rec('dot').seen = 8;
      Elite.force = 'cornered'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 3000; Battle.ehp = 2000;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back cornered, said on its bar', s.elite === 'cornered' && s.name.includes('⭐ Cornered'), JSON.stringify(s));
    let r = await read(t);
    t.ok('above a third of its health a riddle says when it will be cornered, on a phone',
      r.said === '🐗 Cornered: once it is down to a third of its health it is cornered, and a right answer and its blow at a miss both land double.' && r.fits && r.wide && !r.hits && !r.bites && !r.said0, JSON.stringify(r));

    const plainMiss = await answer(t, false, 2000, false);
    const plain = await answer(t, true, 2000, false);
    r = await read(t);
    t.ok('a right answer and a miss above a third land as usual and are not counted', plain.foe > 0 && plainMiss.knight > 0 && !r.hits && !r.bites && !r.said0, JSON.stringify([plain, plainMiss, r]));

    await t.ev(() => { Battle.ehp = 1000; Battle.nextQuestion(); });
    r = await read(t);
    t.ok('down to a third, a riddle says it is cornered, on a phone', r.said === '🐗 Cornered: it is cornered: a right answer lands double, and so does its blow at a miss.' && r.fits && r.wide, JSON.stringify(r));

    const gore = await answer(t, false, 1000, false);
    r = await read(t);
    t.ok('a miss lets its blow land double, and the moment is called', Math.abs(gore.knight - plainMiss.knight * 2) <= 1 && r.bites === 1 && !r.hits && r.said0, JSON.stringify([plainMiss, gore, r]));
    const hit = await answer(t, true, 1000, false);
    r = await read(t);
    t.ok('and a right answer lands double', Math.abs(hit.foe - plain.foe * 2) <= 1 && r.hits === 1, JSON.stringify([plain, hit, r]));

    await answer(t, true, 1, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteCornerLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says how many riddles it lasted cornered, on a phone', c.text === '🐗 Cornered, it lasted 3 more riddles: 2 right answers landed double, and one miss let its blow land double.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
