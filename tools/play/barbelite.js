/* Barbed elites.
 *
 * A sixteenth twist a beaten foe can come back with: every miss leaves a
 * barb in the knight, up to three, that pricks after each riddle until a
 * right answer pulls it out. These checks fight a barbed foe on a phone with
 * the topic picker set by hand: the first riddle says what a barb pricks for
 * and that none are in; each miss leaves a barb, and the barbs prick at
 * once, said above the next riddle; a right answer pulls one out and the
 * rest still prick; the blow that fells it pulls the last and pricks
 * nothing; the victory card says what the barbs cost. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteBarbTele'), b = e && e.getBoundingClientRect();
  return { screen: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, barbs: Battle.barbs, into: Battle.barbsIn,
    pulled: Battle.pulled, pricked: Battle.pricked, by: Elite.pricksBy(), said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1,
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
  name: 'barbelite',
  title: 'Barbed elites · a sixteenth twist: every miss leaves a barb that pricks after each riddle until a right answer pulls it out',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Elite.force = 'barbed'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = Battle.ehp = 400; Battle.ehp = 200;
      Battle.nextQuestion();   // a fresh riddle, said with the health just set
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back barbed, said on its bar', s.elite === 'barbed' && s.name.includes('⭐ Barbed'), JSON.stringify(s));
    let r = await read(t);
    t.eq('a barb pricks for three hundredths of your health', r.by, 30);
    t.ok('the first riddle says what a barb pricks for and that none are in, on a phone',
      r.said === '🪝 Barbed: every miss leaves a barb that pricks for 30 health after each riddle, up to three at once. None are in you.' && r.fits && r.wide, JSON.stringify(r));

    await answer(t, false, false);
    r = await read(t);
    t.ok('a miss leaves a barb, and it pricks at once', r.screen === 's-battle' && r.barbs === 1 && r.into === 1 && r.pricked === 30, JSON.stringify(r));
    t.ok('said above the next riddle', r.said === '🪝 Barbed: a barb is in you, pricking for 30 health after each riddle. A right answer pulls one out.' && r.fits && r.wide, JSON.stringify(r));

    await answer(t, false, false);
    r = await read(t);
    t.ok('a second miss leaves a second barb, and both prick', r.barbs === 2 && r.into === 2 && r.pricked === 90, JSON.stringify(r));
    t.ok('said above the next riddle, with both', /^🪝 Barbed: 2 barbs are in you, pricking for 60 health after each riddle\./.test(r.said), r.said);

    await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer pulls one out, and the one left still pricks', r.barbs === 1 && r.pulled === 1 && r.pricked === 120, JSON.stringify(r));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    r = await read(t);
    t.ok('and pulls out the last barb, pricking nothing', r.barbs === 0 && r.pulled === 2 && r.pricked === 120, JSON.stringify(r));
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteBarbLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says what the barbs cost, on a phone', c.text === '🪝 Its barbs pricked you for 120 health. You pulled out 2 of 2.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
