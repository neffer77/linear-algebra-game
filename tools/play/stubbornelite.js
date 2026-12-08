/* Stubborn elites.
 *
 * A twenty-second twist a beaten foe can come back with: a riddle it asks
 * again after a miss lands no blow on it, so only a first answer hurts it.
 * These checks fight a stubborn foe on a phone with the topic picker set by
 * hand and every blow landing one: it comes back said on its bar; the first
 * riddle says what it shrugs off; a right first answer lands its blow; after
 * a miss the second go is told apart above the riddle, and a right answer
 * there lands nothing, though the fight moves on to a fresh riddle; a right
 * first answer after it lands again; the victory card says how many blows it
 * shrugged off. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteStubbornTele'), b = e && e.getBoundingClientRect();
  return { screen: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, ehp: Battle.ehp, shrugs: Battle.stShrugs,
    redo: !!(Battle.cur && Battle.cur.redo), said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1,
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
  name: 'stubbornelite',
  title: 'Stubborn elites · a twenty-second twist: a second go after a miss lands no blow, so only a first answer hurts it',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Elite.force = 'stubborn'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = Battle.ehp = 400; Battle.ehp = 200;
      Battle.nextQuestion();   // a fresh riddle, said with the health just set
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent, atk: Battle.foe.atk, base: REALMS[0].foes[0].atk }));
    t.ok('the foe comes back stubborn, said on its bar, hitting as its kind does', s.elite === 'stubborn' && s.name.includes('⭐ Stubborn') && s.atk === s.base, JSON.stringify(s));
    const FIRST = '🪨 Stubborn: a riddle it asks again after a miss lands no blow on it, so only a first answer hurts it.';
    let r = await read(t);
    t.ok('the first riddle says what it shrugs off, on a phone', r.said === FIRST && !r.redo && r.fits && r.wide, JSON.stringify(r));

    await answer(t, true, false);
    r = await read(t);
    t.ok('a right first answer lands its blow', r.screen === 's-battle' && r.ehp === 199 && !r.shrugs, JSON.stringify(r));

    await answer(t, false, false);
    r = await read(t);
    t.ok('after a miss the second go is told apart above the riddle, on a phone', r.redo && r.ehp === 199
      && r.said === '🪨 Stubborn: this is a second go, so it shrugs off your answer and takes no blow, but a right one still moves the fight on.' && r.fits && r.wide, JSON.stringify(r));

    await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer on the second go lands nothing, and is counted', r.screen === 's-battle' && r.ehp === 199 && r.shrugs === 1, JSON.stringify(r));
    t.ok('and the fight moves on to a fresh riddle, said as a first one', !r.redo && r.said === FIRST, JSON.stringify(r));

    await answer(t, true, false);
    r = await read(t);
    t.ok('a right first answer after it lands again', r.ehp === 198 && r.shrugs === 1, JSON.stringify(r));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteStubbornLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says how many blows it shrugged off, on a phone', c.text === '🪨 It shrugged off one blow from second goes, and your first answers did the rest.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
