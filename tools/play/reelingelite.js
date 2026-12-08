/* Reeling elites.
 *
 * A twenty-fifth twist a beaten foe can come back with: every three right
 * answers in a row leave it reeling, so the blow it swings at the next miss
 * goes wide. These checks fight a reeling foe on a phone with the topic
 * picker set by hand and every blow landing one: it comes back said on its
 * bar; the first riddle says how near it is to reeling, and each right
 * answer brings it nearer; the third leaves it reeling; the next miss costs
 * the knight nothing, and the one after lands; three more right leave it
 * reeling again; the victory card says how often it reeled and how many of
 * its blows went wide. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteReelTele'), b = e && e.getBoundingClientRect();
  return { screen: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, run: Battle.reelRun, reels: Battle.reels,
    reeled: Battle.reeled, wentWide: Battle.wentWide, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1,
    wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// one answer, right or wrong, every blow landing one; then on to the next riddle. It gives the knight's health once the answer has landed
const answer = async (t, right, last) => {
  await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = () => 1;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; Battle.ehp = 1; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.wardUp = false; Battle.steadyUp = false;
    Game.s.maxHp = 1000; Game.s.hp = 1000;
    [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click();
    Combat.strike = cs; Combat.foeHit = fh;
  }, [right, last]);
  await sleep(1400);
  return t.ev(() => { const hp = Game.s.hp; Game.s.maxHp = 1000; Game.s.hp = 1000; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); return hp; })
    .then(async hp => { await sleep(400); return hp; });
};

module.exports = {
  name: 'reelingelite',
  title: 'Reeling elites · a twenty-fifth twist: three right answers in a row leave it reeling, so its next blow at a miss goes wide',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Elite.force = 'reeling'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = 400; Battle.ehp = 300;
      Battle.nextQuestion();
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back reeling, said on its bar', s.elite === 'reeling' && s.name.includes('⭐ Reeling'), JSON.stringify(s));
    let r = await read(t);
    t.ok('the first riddle says what leaves it reeling, on a phone',
      r.said === '😵 Reeling: three right answers in a row leave it reeling, so its next blow goes wide.' && r.fits && r.wide && r.run === 0 && !r.reels, JSON.stringify(r));

    await answer(t, true, false);
    await answer(t, true, false);
    r = await read(t);
    t.ok('two right answers bring it one short', r.screen === 's-battle' && r.run === 2 && !r.reels
      && r.said === '😵 Reeling: one more right answer in a row leaves it reeling, so its next blow goes wide.', JSON.stringify(r));

    await answer(t, true, false);
    r = await read(t);
    t.ok('the third leaves it reeling, said above the next riddle, on a phone', r.reels === true && r.reeled === 1 && r.run === 0
      && r.said === '😵 Reeling: it is reeling, so the blow it swings at your next miss goes wide.' && r.fits && r.wide, JSON.stringify(r));

    let hp = await answer(t, false, false);
    r = await read(t);
    t.ok('the blow at the next miss goes wide and costs the knight nothing', hp === 1000 && r.wentWide === 1 && !r.reels && r.run === 0
      && r.said === '😵 Reeling: three right answers in a row leave it reeling, so its next blow goes wide.', JSON.stringify([hp, r]));

    hp = await answer(t, false, false);
    r = await read(t);
    t.ok('and the blow at the miss after lands', hp < 1000 && r.wentWide === 1, JSON.stringify([hp, r]));

    for (let i = 0; i < 3; i++) await answer(t, true, false);
    r = await read(t);
    t.ok('three more right leave it reeling again', r.reels === true && r.reeled === 2, JSON.stringify(r));

    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteReelLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says how often it reeled and went wide, on a phone', c.text === '😵 You left it reeling twice, and one of its blows went wide.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
