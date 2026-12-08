/* Patient elites.
 *
 * A twenty-ninth twist a beaten foe can come back with: it lets the knight's
 * first miss on each topic go without a blow, but every miss on a topic it
 * has let go lands double. These checks fight a patient foe on a phone with
 * every blow fixed: it comes back said on its bar; a riddle says a miss on
 * its topic would land no blow; a miss with the twist set aside gives the
 * plain blow; the first miss on the topic lands none and is let go; the
 * riddle then says a miss on it would land double; a right answer lands as
 * usual and changes nothing; a second miss lands double and is counted; the
 * victory card says how many misses it let go and how many it doubled.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('elitePatientTele'), b = e && e.getBoundingClientRect();
  return { let: (Battle.ptLet || []).join(), bites: Battle.ptBites, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// answer right or wrong with every blow fixed at ten and the dice held still; on to the next riddle.
// With plain, the twist's own weighing of the miss is set aside. It gives what the foe lost and what the knight lost to that answer
const answer = async (t, right, last, plain) => {
  const r = await t.ev(([right, last, plain]) => {
    const cs = Combat.strike, fh = Combat.foeHit, mr = Math.random, sp = Elite.spare, pn = Elite.patienceNote;
    Combat.strike = () => 10; Combat.foeHit = () => 10; Math.random = () => 0.5;
    if (plain) { Elite.spare = (B, d) => d; Elite.patienceNote = () => {}; }
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false; Battle.steadyUp = false;
    Game.s.maxHp = 1000; Game.s.hp = 1000;
    Battle.emax = 3000; Battle.ehp = last ? 1 : 2000;
    const e0 = Battle.ehp;
    try { [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click(); }
    finally { Combat.strike = cs; Combat.foeHit = fh; Math.random = mr; Elite.spare = sp; Elite.patienceNote = pn; }
    return { foe: e0 - Battle.ehp, knight: 1000 - Game.s.hp };
  }, [right, last, plain]);
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); });
  await sleep(400);
  return r;
};

module.exports = {
  name: 'patientelite',
  title: 'Patient elites · a twenty-ninth twist: your first miss on each topic lands no blow, but a second miss on one lands double',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Edric');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Mastery.rec('dot').m = 0.3; Mastery.rec('dot').seen = 8;
      Elite.force = 'patient'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 3000; Battle.ehp = 2000;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back patient, said on its bar', s.elite === 'patient' && s.name.includes('⭐ Patient'), JSON.stringify(s));
    let r = await read(t);
    t.ok('a riddle says a miss on its topic would land no blow, on a phone',
      r.said === '🧘 Patient: it has not let a miss on this topic go yet, so a miss on it now lands no blow.' && r.fits && r.wide && !r.let && !r.bites, JSON.stringify(r));

    const plain = await answer(t, false, false, true);
    r = await read(t);
    t.ok('with the twist set aside, a miss lands its plain blow and lets nothing go', plain.knight > 0 && !r.let && !r.bites, JSON.stringify([plain, r]));

    const first = await answer(t, false, false);
    r = await read(t);
    t.ok('the first miss on the topic lands no blow, and is let go', first.knight === 0 && r.let === 'dot' && !r.bites, JSON.stringify([first, r]));
    t.ok('and the riddle then says a miss on it would land double, on a phone',
      r.said === '🧘 Patient: it has let a miss on this topic go already, so a miss on it now lets its blow land double.' && r.fits && r.wide, JSON.stringify(r));

    const hit = await answer(t, true, false);
    r = await read(t);
    t.ok('a right answer lands as usual and changes nothing', hit.foe > 0 && hit.knight === 0 && r.let === 'dot' && !r.bites, JSON.stringify([hit, r]));

    const lapse = await answer(t, false, false);
    r = await read(t);
    t.ok('a second miss on the topic lands double, and is counted', Math.abs(lapse.knight - plain.knight * 2) <= 1 && r.bites === 1 && r.let === 'dot', JSON.stringify([plain, lapse, r]));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('elitePatientLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says how many misses it let go and doubled, on a phone', c.text === '🧘 It let your first miss on one topic go without a blow, and one more miss on a topic it had let go landed double.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
