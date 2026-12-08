/* Drowsy elites.
 *
 * A twenty-eighth twist a beaten foe can come back with: it starts the fight
 * asleep, and until the knight's first miss wakes it every right answer
 * lands half again as hard. These checks fight a drowsy foe on a phone with
 * every blow fixed: it comes back said on its bar; a riddle says it is
 * asleep, and two right answers each land half again as hard and are
 * counted; a miss wakes it, called out, and the riddle says it is awake; a
 * right answer then lands as usual and is not counted; the victory card
 * says how many right answers it slept through. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteDozeTele'), b = e && e.getBoundingClientRect();
  return { hits: Battle.dzHits, woke: Battle.dzWoke, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// answer right or wrong with every blow fixed at ten, times the twist's own weight on a right answer; on to the next riddle.
// It gives what the foe lost and what the knight lost to that answer
const answer = async (t, right, last) => {
  const r = await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 10 * Elite.doze(Battle); Combat.foeHit = () => 10;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false; Battle.steadyUp = false;
    Game.s.maxHp = 1000; Game.s.hp = 1000;
    Battle.emax = 3000; Battle.ehp = last ? 1 : 2000;
    const e0 = Battle.ehp;
    [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click();
    Combat.strike = cs; Combat.foeHit = fh;
    return { foe: e0 - Battle.ehp, knight: 1000 - Game.s.hp };
  }, [right, last]);
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); });
  await sleep(400);
  return r;
};

module.exports = {
  name: 'drowsyelite',
  title: 'Drowsy elites · a twenty-eighth twist: until your first miss wakes it, every right answer lands half again as hard',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Morwen');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Mastery.rec('dot').m = 0.3; Mastery.rec('dot').seen = 8;
      Elite.force = 'drowsy'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 3000; Battle.ehp = 2000;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back drowsy, said on its bar', s.elite === 'drowsy' && s.name.includes('⭐ Drowsy'), JSON.stringify(s));
    let r = await read(t);
    t.ok('a riddle says it is asleep, on a phone',
      r.said === '😴 Drowsy: it is asleep: until your first miss wakes it, every right answer lands half again as hard.' && r.fits && r.wide && !r.hits && !r.woke, JSON.stringify(r));

    const doze1 = await answer(t, true, false);
    const doze2 = await answer(t, true, false);
    r = await read(t);
    t.ok('two right answers while it sleeps are counted, and it sleeps on', r.hits === 2 && !r.woke && doze1.foe > 0 && doze1.foe === doze2.foe, JSON.stringify([doze1, doze2, r]));

    const wake = await answer(t, false, false);
    r = await read(t);
    t.ok('a miss wakes it, and its blow lands as usual', r.woke === true && r.hits === 2 && wake.knight > 0, JSON.stringify([wake, r]));
    t.ok('and the riddle says it is awake, on a phone', r.said === '😴 Drowsy: it is awake: your answers land as they always do.' && r.fits && r.wide, JSON.stringify(r));

    const plain = await answer(t, true, false);
    r = await read(t);
    t.ok('awake, a right answer lands as usual and is not counted', Math.abs(doze1.foe - plain.foe * 1.5) <= 1 && r.hits === 2, JSON.stringify([doze1, plain, r]));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteDozeLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says how many right answers it slept through, on a phone', c.text === '😴 It slept through 2 right answers, each landing half again as hard, before a miss woke it.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
