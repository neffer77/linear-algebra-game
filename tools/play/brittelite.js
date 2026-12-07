/* Brittle elites.
 *
 * A nineteenth twist a beaten foe can come back with: it hits a quarter
 * harder, but every three right answers in a row crack a fifth of its health
 * off. These checks fight a brittle foe on a phone with the topic picker set
 * by hand: it comes back said on its bar, hitting a quarter harder; the first
 * riddle says what three right in a row crack off; one right answer gets the
 * run to one; a miss starts it over; two more right get it to two, said above
 * the next riddle; the third cracks a fifth of its health off on top of the
 * blow; the victory card says how it cracked. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteBrittleTele'), b = e && e.getBoundingClientRect();
  return { screen: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, run: Battle.brRun, cracks: Battle.brCracks,
    cracked: Battle.brCracked, ehp: Battle.ehp, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1,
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
  name: 'brittelite',
  title: 'Brittle elites · a nineteenth twist: it hits a quarter harder, but every three right answers in a row crack a fifth of its health off',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Elite.force = 'brittle'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = Battle.ehp = 400; Battle.ehp = 200;
      Battle.nextQuestion();   // a fresh riddle, said with the health just set
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent, atk: Battle.foe.atk, base: REALMS[0].foes[0].atk }));
    t.ok('the foe comes back brittle, said on its bar, and hits a quarter harder', s.elite === 'brittle' && s.name.includes('⭐ Brittle') && s.atk === Math.round(s.base * 1.25) && s.atk > s.base, JSON.stringify(s));
    let r = await read(t);
    t.ok('the first riddle says what three right in a row crack off, on a phone',
      r.said === '🧊 Brittle: it hits a quarter harder, but three right answers in a row crack 80 health off it.' && r.fits && r.wide, JSON.stringify(r));

    await answer(t, true, false);
    r = await read(t);
    t.ok('one right answer gets the run to one, and cracks nothing', r.screen === 's-battle' && r.run === 1 && !r.cracks && r.ehp === 199, JSON.stringify(r));
    t.ok('said above the next riddle', r.said === '🧊 Brittle: two more right answers in a row crack 80 health off it. A miss starts the run over.' && r.fits && r.wide, JSON.stringify(r));

    await answer(t, false, false);
    r = await read(t);
    t.ok('a miss starts the run over', r.run === 0 && !r.cracks && r.ehp === 199, JSON.stringify(r));

    await answer(t, true, false);
    await answer(t, true, false);
    r = await read(t);
    t.ok('two right in a row get it to two, said above the next riddle', r.run === 2 && !r.cracks && r.ehp === 197 && r.said === '🧊 Brittle: one more right answer cracks 80 health off it. A miss starts the run over.', JSON.stringify(r));

    await answer(t, true, false);
    r = await read(t);
    t.ok('the third right in a row cracks a fifth of its health off, on top of the blow', r.screen === 's-battle' && r.run === 0 && r.cracks === 1 && r.cracked === 80 && r.ehp === 116, JSON.stringify(r));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteBrittleLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says how it cracked, on a phone', c.text === '🧊 It cracked once, losing 80 health to your runs.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
