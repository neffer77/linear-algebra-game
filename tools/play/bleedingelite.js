/* Bleeding elites.
 *
 * A twenty-fourth twist a beaten foe can come back with, a barbed one turned
 * round: every right answer opens a cut in it, up to three, that bleeds it
 * after each riddle until a miss lets it bind one. These checks fight a
 * bleeding foe on a phone with the topic picker set by hand and every blow
 * landing one: it comes back said on its bar; a right answer opens a cut
 * that bleeds it three hundredths of its full health, said above the next
 * riddle; three cuts bleed three times that; a miss binds one; the victory
 * card says what the cuts cost it. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteBleedTele'), b = e && e.getBoundingClientRect();
  return { screen: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, cuts: Battle.cuts, cutsIn: Battle.cutsIn,
    bound: Battle.bound, bled: Battle.bled, ehp: Battle.ehp, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1,
    wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// one answer, right or wrong, every blow landing one; then on to the next riddle
const answer = async (t, right, last) => {
  await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = () => 1;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; Battle.ehp = 1; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false;
    Game.s.maxHp = 1000; Game.s.hp = 1000;
    [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click();
    Combat.strike = cs; Combat.foeHit = fh;
  }, [right, last]);
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); });
  await sleep(400);
};

module.exports = {
  name: 'bleedingelite',
  title: 'Bleeding elites · a twenty-fourth twist: every right answer opens a cut that bleeds it until a miss lets it bind one',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Elite.force = 'bleeding'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 400; Battle.ehp = 300;
      Battle.nextQuestion();   // a fresh riddle, said with the health just set
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back bleeding, said on its bar', s.elite === 'bleeding' && s.name.includes('⭐ Bleeding'), JSON.stringify(s));
    let r = await read(t);
    t.ok('the first riddle says what a right answer opens, on a phone',
      r.said === '🔪 Bleeding: every right answer opens a cut that bleeds it for 12 health after each riddle, up to three at once. None are open.' && r.fits && r.wide && r.cuts === 0, JSON.stringify(r));

    await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer opens a cut that bleeds it three hundredths of its full health', r.screen === 's-battle' && r.cuts === 1 && r.cutsIn === 1 && r.bled === 12 && r.ehp <= 300 - 12 - 1, JSON.stringify(r));
    t.ok('said above the next riddle, on a phone', r.said === '🔪 Bleeding: a cut is open in it, bleeding it for 12 health after each riddle. A miss lets it bind one.' && r.fits && r.wide, JSON.stringify(r));

    await answer(t, true, false);
    await answer(t, true, false);
    r = await read(t);
    t.ok('three right answers open three cuts, each riddle bleeding it for all that are open', r.cuts === 3 && r.cutsIn === 3 && r.bled === 12 + 24 + 36
      && r.said === '🔪 Bleeding: 3 cuts are open in it, bleeding it for 36 health after each riddle. A miss lets it bind one.', JSON.stringify(r));

    await answer(t, true, false);
    r = await read(t);
    t.ok('a fourth cut never opens', r.cuts === 3 && r.cutsIn === 3 && r.bled === 72 + 36, JSON.stringify(r));

    await answer(t, false, false);
    r = await read(t);
    t.ok('a miss lets it bind one, and the rest still bleed', r.cuts === 2 && r.bound === 1 && r.bled === 108 + 24
      && r.said === '🔪 Bleeding: 2 cuts are open in it, bleeding it for 24 health after each riddle. A miss lets it bind one.', JSON.stringify(r));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteBleedLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says what the cuts cost it, on a phone', c.text === '🔪 Your cuts bled it for 132 health. You opened 4, and it bound 1.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
