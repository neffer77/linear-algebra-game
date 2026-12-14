/* Twinned elites.
 *
 * A fourteenth twist a beaten foe can come back with: fell it and its twin
 * steps in at half health, once. These checks fight a twinned foe on a phone
 * with the topic picker set by hand: nothing is said above the first riddle;
 * the blow that fells it leaves the fight going with the twin at half
 * health, said above the next riddle; the blow that fells the twin wins, and
 * the victory card says both fell. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteTwinTele'), b = e && e.getBoundingClientRect();
  return { screen: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, up: Battle.twinUp, ehp: Battle.ehp, half: Math.round(Battle.emax / 2),
    said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// one right answer that brings the foe down from a single point of health
const fell = async (t, last) => {
  await t.ev(last => {
    const cs = Combat.strike; Combat.strike = () => 1;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.ehp = 1;
    [...document.querySelectorAll('#choices .choice')].find(b => b.dataset.correct === '1').click();
    Combat.strike = cs;
  }, last);
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
};
const TELE = '👯 Twinned: its twin has stepped in at half health. Fell this one and the fight is won.';

module.exports = {
  name: 'twinelite',
  title: 'Twinned elites · a fourteenth twist: fell it and its twin steps in at half health',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Elite.force = 'twinned'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back twinned, said on its bar', s.elite === 'twinned' && s.name.includes('⭐ Twinned'), JSON.stringify(s));
    let r = await read(t);
    t.ok('the first riddle says nothing of a twin', !r.up && !r.said && r.screen === 's-battle', JSON.stringify(r));
    await fell(t, false);
    r = await read(t);
    t.ok('the blow that fells it leaves the fight going, with its twin at half health', r.screen === 's-battle' && r.up === true && r.ehp === r.half && r.half > 1, JSON.stringify(r));
    t.ok('said above the next riddle, on a phone', r.said === TELE && r.fits && r.wide, JSON.stringify(r));
    await fell(t, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells the twin wins the fight', await t.screen(), 's-result');
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteTwinLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says both fell, on a phone', c.text === '👯 Its twin stepped in at half health, and you felled that one too.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
