/* Regrowing elites.
 *
 * A fifteenth twist a beaten foe can come back with: after every riddle it
 * regrows a tenth of its health, until three right answers in a row cut its
 * roots for good. These checks fight a regrowing foe on a phone with the
 * topic picker set by hand: the first riddle says how much it regrows and
 * that the run is at nothing; a miss lets it regrow; each right answer of a
 * run lets it regrow while the run climbs, said above the next riddle; the
 * third right in a row cuts its roots, and after that a right answer only
 * takes health; the victory card says how much it regrew. Nothing new is
 * saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteRegrowTele'), b = e && e.getBoundingClientRect();
  return { screen: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, ehp: Battle.ehp, regrown: Battle.regrown,
    cut: Battle.rootsCut, by: Elite.regrowsBy(Battle), said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1,
    wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// one answer, right or wrong, dealing a single point of health when right, then on to the next riddle
const answer = async (t, right, last) => {
  await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = () => 1;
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
  name: 'regrowelite',
  title: 'Regrowing elites · a fifteenth twist: it regrows after every riddle until three right in a row cut its roots',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Elite.force = 'regrowing'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = Battle.ehp = 400; Battle.ehp = 200;   // room to regrow, so no riddle's regrowth is cut short at full health
      Battle.nextQuestion();   // a fresh riddle, said with the health just set
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back regrowing, said on its bar', s.elite === 'regrowing' && s.name.includes('⭐ Regrowing'), JSON.stringify(s));
    let r = await read(t);
    const by = r.by;
    t.eq('it regrows a tenth of its health', by, 40);
    t.ok('the first riddle says how much it regrows and that the run is at nothing, on a phone',
      r.said === '🌿 Regrowing: it regrows 40 health after each riddle. Three right in a row cut its roots for good; you are on 0.' && r.fits && r.wide, JSON.stringify(r));

    let e0 = r.ehp;
    await answer(t, false, false);
    r = await read(t);
    t.ok('a miss lets it regrow', r.screen === 's-battle' && r.ehp === e0 + by && r.regrown === by && !r.cut, JSON.stringify(r));

    e0 = r.ehp;
    await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer takes health, and it regrows all the same', r.ehp === e0 - 1 + by && r.regrown === 2 * by && !r.cut, JSON.stringify(r));
    t.ok('said above the next riddle, with the run at one', /you are on 1\.$/.test(r.said), r.said);

    await answer(t, true, false);
    r = await read(t);
    t.ok('the second right in a row says the run is at two', r.regrown === 3 * by && !r.cut && /you are on 2\.$/.test(r.said), JSON.stringify(r));

    e0 = r.ehp;
    await answer(t, true, false);
    r = await read(t);
    t.ok('the third right in a row cuts its roots, and it does not regrow', r.cut === true && r.ehp === e0 - 1 && r.regrown === 3 * by, JSON.stringify(r));
    t.ok('said above the next riddle, on a phone', r.said === '🌿 Regrowing: its roots are cut, so it regrows no more.' && r.fits && r.wide, JSON.stringify(r));

    e0 = r.ehp;
    await answer(t, false, false);
    r = await read(t);
    t.ok('a miss after its roots are cut regrows nothing', r.ehp === e0 && r.regrown === 3 * by && r.cut, JSON.stringify(r));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteRegrowLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says how much it regrew, on a phone', c.text === '🌿 It regrew 120 health before three right in a row cut its roots.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
