/* Climbing elites.
 *
 * A thirteenth twist a beaten foe can come back with: each right answer
 * lifts the riddles that follow a step, up to two, and each miss lets them
 * down one. These checks fight a climbing foe on a phone with the topic
 * picker set by hand and the ladder held level: the first riddle is plain
 * and says nothing; a right answer asks the next a step harder, said above
 * it; another, two steps; a miss and its second go bring it back down to
 * plain; then a win, and the line on the victory card. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteClimbTele'), b = e && e.getBoundingClientRect();
  return { d: Battle.curDiff, climb: Battle.climb, again: !!(Battle.cur && Battle.cur.redo), said: e ? e.innerText : '',
    fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// one answer, right or not, that leaves both standing unless it is the win
const answer = async (t, right, win) => {
  await t.ev(([right, win]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = () => 1;
    if (win) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.ehp = win ? 1 : 1e6;
    [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click();
    Combat.strike = cs; Combat.foeHit = fh;
  }, [right, win]);
  await sleep(win ? 1400 : 900);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
};
const STEP = '🧗 Climbing: a step harder, for the right answers that took you up. A miss brings it down a step.';
const TWO = '🧗 Climbing: two steps harder, for the right answers that took you up. A miss brings it down a step.';

module.exports = {
  name: 'climbelite',
  title: 'Climbing elites · a thirteenth twist: each right answer lifts the next riddle a step, up to two',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      // the ladder held level, so each step the climb takes shows in the riddle
      window.__adj = Mastery.adjustDiff; Mastery.adjustDiff = (k, b) => Math.min(Math.max(b, 1), 3);
      Elite.force = 'climbing'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back climbing, said on its bar', s.elite === 'climbing' && s.name.includes('⭐ Climbing'), JSON.stringify(s));
    let r = await read(t);
    t.ok('the first riddle is plain and says nothing', r.d === 1 && r.climb === 0 && !r.said, JSON.stringify(r));
    await answer(t, true);
    r = await read(t);
    t.ok('a right answer asks the next a step harder, said above it, on a phone', r.d === 2 && r.climb === 1 && r.said === STEP && r.fits && r.wide, JSON.stringify(r));
    await answer(t, true);
    r = await read(t);
    t.ok('another right answer, two steps', r.d === 3 && r.climb === 2 && r.said === TWO, JSON.stringify(r));
    await answer(t, false);
    r = await read(t);
    t.ok('a miss comes round again as it was, saying nothing, with the climb a step down', r.again && r.d === 3 && r.climb === 1 && !r.said, JSON.stringify(r));
    await answer(t, false);
    r = await read(t);
    t.ok('a second miss brings the riddles back to plain', !r.again && r.d === 1 && r.climb === 0 && !r.said, JSON.stringify(r));
    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteClimbLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says how high it climbed, on a phone', c.text === '🧗 The climbing foe took the riddles up to two steps harder, and you answered one right up there.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; Mastery.adjustDiff = window.__adj; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
