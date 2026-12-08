/* Gloating elites.
 *
 * A twentieth twist a beaten foe can come back with: every miss sets it
 * gloating, off its guard, so the next right answer lands double. These
 * checks fight a gloating foe on a phone with the topic picker set by hand,
 * each blow landing what the elite's own multiplier makes it: it comes back
 * said on its bar; the first riddle says what a miss sets off; a right answer
 * with nothing to catch lands as usual; a miss sets it gloating, said above
 * the next riddle; the right answer after it lands double and settles it;
 * the victory card says how often it was caught. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteGloatTele'), b = e && e.getBoundingClientRect();
  return { screen: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, gloat: Battle.gloat, hit: Battle.glHit,
    gloats: Battle.glGloats, caught: Battle.glCaught, ehp: Battle.ehp, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1,
    wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// one answer, right or wrong; a right one lands what the elite's own multiplier makes a blow of 1, then on to the next riddle
const answer = async (t, right, last) => {
  await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => Elite.bonus(Battle); Combat.foeHit = () => 1;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; Battle.ehp = 1; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click();
    Combat.strike = cs; Combat.foeHit = fh;
  }, [right, last]);
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); });
  await sleep(400);
};

module.exports = {
  name: 'gloatelite',
  title: 'Gloating elites · a twentieth twist: every miss sets it gloating, off its guard, so your next right answer lands double',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Elite.force = 'gloating'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = Battle.ehp = 400; Battle.ehp = 200;
      Battle.nextQuestion();   // a fresh riddle, said with the health just set
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent, atk: Battle.foe.atk, base: REALMS[0].foes[0].atk }));
    t.ok('the foe comes back gloating, said on its bar, hitting as its kind does', s.elite === 'gloating' && s.name.includes('⭐ Gloating') && s.atk === s.base, JSON.stringify(s));
    let r = await read(t);
    t.ok('the first riddle says what a miss sets off, on a phone',
      r.said === '😏 Gloating: every miss sets it gloating, off its guard, so your next right answer lands double.' && r.fits && r.wide, JSON.stringify(r));

    await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer with nothing to catch lands as usual', r.screen === 's-battle' && !r.gloat && !r.hit && !r.caught && r.ehp === 199, JSON.stringify(r));

    await answer(t, false, false);
    r = await read(t);
    t.ok('a miss sets it gloating', r.gloat && r.gloats === 1 && !r.caught && r.ehp === 199, JSON.stringify(r));
    t.ok('said above the next riddle', r.said === '😏 Gloating: it is gloating over your miss, off its guard, so a right answer now lands double.' && r.fits && r.wide, JSON.stringify(r));

    await answer(t, true, false);
    r = await read(t);
    t.ok('the right answer after the miss catches it off its guard, landing double', r.screen === 's-battle' && !r.gloat && r.caught === 1 && r.ehp === 197, JSON.stringify(r));
    t.ok('and it is on its guard again, said above the next riddle', r.said === '😏 Gloating: every miss sets it gloating, off its guard, so your next right answer lands double.', JSON.stringify(r));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteGloatLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says how often it was caught, on a phone', c.text === '😏 You caught it gloating once, each time with a blow that landed double.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
