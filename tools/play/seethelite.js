/* Seething elites.
 *
 * A twenty-first twist a beaten foe can come back with: every miss in a row
 * stokes it, so its blows land a fifth harder, up to three fifths, until a
 * right answer cools it all the way down. These checks fight a seething foe
 * on a phone with the topic picker set by hand and every blow landing the
 * foe's own attack: it comes back said on its bar, hitting as its kind does;
 * the first riddle says what a miss stokes; a right answer with nothing to
 * cool changes nothing; the first miss hits as usual and stokes it, said
 * above the next riddle; the second miss lands a fifth harder and stokes it
 * again; a right answer cools it, and its blows are back to their kind's;
 * the victory card says how often it was cooled. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteSeetheTele'), b = e && e.getBoundingClientRect();
  return { screen: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, heat: Battle.seHeat, top: Battle.seTop,
    cooled: Battle.seCooled, atk: Battle.foe.atk, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1,
    wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// one answer, right or wrong; a blow on a miss lands the foe's own attack; then on to the next riddle, saying what the miss took
const answer = async (t, right, last) => {
  const lost = await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = a => a;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; Battle.ehp = 1; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false;
    Game.s.maxHp = 1000; Game.s.hp = 1000;
    [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click();
    Combat.strike = cs; Combat.foeHit = fh;
    return 1000 - Game.s.hp;
  }, [right, last]);
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); });
  await sleep(400);
  return lost;
};

module.exports = {
  name: 'seethelite',
  title: 'Seething elites · a twenty-first twist: every miss in a row stokes it a fifth harder, until a right answer cools it',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Elite.force = 'seething'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = Battle.ehp = 400; Battle.ehp = 200;
      Battle.nextQuestion();   // a fresh riddle, said with the health just set
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent, atk: Battle.foe.atk, base: REALMS[0].foes[0].atk }));
    t.ok('the foe comes back seething, said on its bar, hitting as its kind does', s.elite === 'seething' && s.name.includes('⭐ Seething') && s.atk === s.base, JSON.stringify(s));
    const base = s.base;
    let r = await read(t);
    t.ok('the first riddle says what a miss stokes, on a phone',
      r.said === '😤 Seething: every miss in a row stokes it, so its blows land a fifth harder, up to three fifths, until a right answer cools it all the way down.' && r.fits && r.wide, JSON.stringify(r));

    await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer with nothing to cool changes nothing', r.screen === 's-battle' && !r.heat && !r.cooled && r.atk === base, JSON.stringify(r));

    const first = await answer(t, false, false);
    r = await read(t);
    t.ok('the first miss hits as its kind does, and stokes it', first === base && r.heat === 1 && r.atk === Math.round(base * 1.2), JSON.stringify([first, r]));
    t.ok('said above the next riddle', r.said === '😤 Seething: it is seething, its blows a fifth harder, and another miss stokes it again; a right answer cools it all the way down.' && r.fits && r.wide, JSON.stringify(r));

    const second = await answer(t, false, false);
    r = await read(t);
    t.ok('the second miss lands a fifth harder, and stokes it again', second === Math.round(base * 1.2) && second > first && r.heat === 2 && r.atk === Math.round(base * 1.4), JSON.stringify([second, r]));

    await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer cools it all the way down', r.screen === 's-battle' && r.heat === 0 && r.cooled === 1 && r.top === 2 && r.atk === base, JSON.stringify(r));
    t.ok('said above the next riddle', r.said === '😤 Seething: every miss in a row stokes it, so its blows land a fifth harder, up to three fifths, until a right answer cools it all the way down.', JSON.stringify(r));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteSeetheLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says how often it was cooled, on a phone', c.text === '😤 You cooled it once, and at its hottest it ran two fifths harder.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
