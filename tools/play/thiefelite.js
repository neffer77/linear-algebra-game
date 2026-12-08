/* Thieving elites.
 *
 * A seventeenth twist a beaten foe can come back with: every miss takes a
 * handful of the gold it will pay, up to five, and every two right answers
 * in a row win a handful back. These checks fight a thieving foe on a phone
 * with the topic picker set by hand: the first riddle says what a handful
 * is and that it holds none; each miss takes a handful, said above the next
 * riddle; one right answer gets the run to one and wins nothing back, the
 * second wins a handful; a miss starts the run again; the victory card says
 * what it ran off with. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteThiefTele'), b = e && e.getBoundingClientRect();
  return { screen: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, hands: Battle.hands, into: Battle.handsIn,
    back: Battle.handsBack, run: Battle.handRun, by: Elite.handOf(Battle), said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1,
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
  name: 'thiefelite',
  title: 'Thieving elites · a seventeenth twist: every miss takes a handful of the win\'s gold, and two right in a row win one back',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Elite.force = 'thieving'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = Battle.ehp = 400; Battle.ehp = 200; Battle.foe.gold = 60;   // a handful of 6
      Battle.nextQuestion();   // a fresh riddle, said with the health just set
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back thieving, said on its bar', s.elite === 'thieving' && s.name.includes('⭐ Thieving'), JSON.stringify(s));
    let r = await read(t);
    t.eq('a handful is a tenth of its gold', r.by, 6);
    t.ok('the first riddle says what a handful is and that it holds none, on a phone',
      r.said === '🦝 Thieving: every miss it takes a handful of 6 gold from what it will pay, up to five. It holds none.' && r.fits && r.wide, JSON.stringify(r));

    await answer(t, false, false);
    r = await read(t);
    t.ok('a miss takes a handful', r.screen === 's-battle' && r.hands === 1 && r.into === 1 && r.run === 0, JSON.stringify(r));
    t.ok('said above the next riddle', r.said === '🦝 Thieving: it holds a handful of your gold, 6 in all. Two right in a row win one back; you are on 0.' && r.fits && r.wide, JSON.stringify(r));

    await answer(t, false, false);
    r = await read(t);
    t.ok('a second miss takes a second handful', r.hands === 2 && r.into === 2, JSON.stringify(r));

    await answer(t, true, false);
    r = await read(t);
    t.ok('one right answer gets the run to one and wins nothing back', r.hands === 2 && r.run === 1 && !r.back, JSON.stringify(r));
    t.ok('said above the next riddle, with the run', r.said === '🦝 Thieving: it holds 2 handfuls of your gold, 12 in all. Two right in a row win one back; you are on 1.', r.said);

    await answer(t, true, false);
    r = await read(t);
    t.ok('the second right in a row wins a handful back', r.hands === 1 && r.run === 0 && r.back === 1, JSON.stringify(r));

    await answer(t, true, false);
    await answer(t, false, false);
    r = await read(t);
    t.ok('a miss starts the run again and takes another handful', r.hands === 2 && r.run === 0 && r.into === 3 && r.back === 1, JSON.stringify(r));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    r = await read(t);
    t.ok('the felling blow is one right answer, so it still holds two handfuls', r.hands === 2 && r.run === 1, JSON.stringify(r));
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteThiefLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says what it ran off with, on a phone', c.text === '🦝 It ran off with 12 gold. You won back 1 of 3 handfuls.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
