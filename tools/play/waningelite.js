/* Waning elites.
 *
 * A twenty-third twist a beaten foe can come back with: every right answer
 * saps it, so its blows land a tenth softer, down to half as hard, and every
 * miss lets it win two tenths back. These checks fight a waning foe on a
 * phone with the topic picker set by hand and every blow landing one: it
 * comes back said on its bar, hitting as its kind does; three right answers
 * sap it a tenth each, said above each riddle; a miss lands at what was
 * sapped, then lets it win two tenths back; the victory card says how far it
 * waned. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteWaneTele'), b = e && e.getBoundingClientRect();
  return { screen: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, sap: Battle.wnSap, top: Battle.wnTop,
    back: Battle.wnBack, atk: Battle.foe.atk, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1,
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
  name: 'waningelite',
  title: 'Waning elites · a twenty-third twist: every right answer saps its blows a tenth, and a miss wins two tenths back',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Elite.force = 'waning'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = Battle.ehp = 400; Battle.ehp = 200;
      Battle.nextQuestion();   // a fresh riddle, said with the health just set
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent, atk: Battle.foe.atk, base: REALMS[0].foes[0].atk }));
    t.ok('the foe comes back waning, said on its bar, hitting as its kind does', s.elite === 'waning' && s.name.includes('⭐ Waning') && s.atk === s.base, JSON.stringify(s));
    const base = s.base;
    let r = await read(t);
    t.ok('the first riddle says what a right answer saps, on a phone',
      r.said === '🌒 Waning: every right answer saps it, so its blows land a tenth softer, down to half as hard, and every miss lets it win two tenths back.' && r.fits && r.wide, JSON.stringify(r));

    await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer saps it a tenth', r.screen === 's-battle' && r.sap === 1 && r.atk === Math.round(base * 0.9), JSON.stringify(r));
    t.ok('said above the next riddle, on a phone', r.said === '🌒 Waning: it is sapped, its blows a tenth softer, and another right answer saps it again; a miss lets it win two tenths back.' && r.fits && r.wide, JSON.stringify(r));

    await answer(t, true, false);
    await answer(t, true, false);
    r = await read(t);
    t.ok('three right answers sap it three tenths', r.sap === 3 && r.top === 3 && r.atk === Math.round(base * 0.7)
      && r.said === '🌒 Waning: it is sapped, its blows three tenths softer, and another right answer saps it again; a miss lets it win two tenths back.', JSON.stringify(r));

    const lost = await answer(t, false, false);
    r = await read(t);
    t.ok('a miss lands at what was sapped, then lets it win two tenths back', lost === Math.round(base * 0.7) && lost < base && r.sap === 1 && r.back === 1 && r.top === 3 && r.atk === Math.round(base * 0.9), JSON.stringify([lost, r]));
    t.ok('said above the next riddle', r.said === '🌒 Waning: it is sapped, its blows a tenth softer, and another right answer saps it again; a miss lets it win two tenths back.', JSON.stringify(r));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteWaneLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says how far it waned, on a phone', c.text === '🌒 At its weakest its blows landed three tenths softer, and one miss let it win some back.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
