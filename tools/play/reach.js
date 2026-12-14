/* Reach higher.
 *
 * A campaign riddle below the top step can be swapped, before it is
 * answered, for one a step harder on the same topic, struck for double if
 * right. These checks fight on a phone with the topic picker set by hand and
 * the ladder held level: a plain riddle offers the swap under its answers and
 * strikes as it is; a reached one is asked a step harder, says so in place of
 * the button, and strikes for twice what the plain one did; a reached riddle
 * missed comes round again as it was and offers no swap; a third reach takes
 * the win, and the victory card says how the reaches went. Nothing new is
 * saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const g = document.getElementById('reachGo'), n = document.getElementById('reachNote'), e = g || n, b = e && e.getBoundingClientRect();
  return { d: Battle.curDiff, again: !!(Battle.cur && Battle.cur.redo), go: g ? g.innerText : '', label: g ? g.getAttribute('aria-label') : '',
    note: n ? n.innerText : '', q: document.getElementById('qbox').innerText,
    fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// one answer, right or not, that leaves both standing unless it is the win; the strike's bonus is kept
const answer = async (t, right, win) => {
  await t.ev(([right, win]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = (...a) => { window.__bonus = a[5]; return 1; }; Combat.foeHit = () => 1;
    if (win) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.ehp = win ? 1 : 1e6;
    window.__bonus = null;
    [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click();
    Combat.strike = cs; Combat.foeHit = fh;
  }, [right, win]);
  await sleep(win ? 1400 : 900);
  const bonus = await t.ev(() => window.__bonus);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
  return bonus;
};
const GO = '⬆️ Reach a step higher: struck for double';
const NOTE = '⬆️ Reached a step higher: answer this one right and it strikes for double.';

module.exports = {
  name: 'reach',
  title: 'Reach higher · swap a riddle for one a step harder, struck for double if right',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      window.__adj = Mastery.adjustDiff; Mastery.adjustDiff = (k, b) => Math.min(Math.max(b, 1), 3);
      window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      window.__gild = Gild.roll; Gild.roll = () => false;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
    });
    let r = await read(t);
    t.ok('a plain riddle offers the swap under its answers, named, on a phone', r.d === 1 && r.go === GO && r.label === 'Reach a step higher: a harder riddle on this topic, struck for double if right' && !r.note && r.fits && r.wide, JSON.stringify(r));
    const plain = await answer(t, true);
    t.ok('and, not taken, strikes as it is', typeof plain === 'number' && plain > 0, String(plain));
    r = await read(t);
    const q0 = r.q;
    await t.ev(() => document.getElementById('reachGo').click());
    await sleep(300);
    r = await read(t);
    t.ok('pressed, the riddle is asked a step harder, and says so in place of the button', r.d === 2 && !r.go && r.note === NOTE && r.fits && r.wide, JSON.stringify(r));
    t.ok('with its four answers to pick from', await t.ev(() => document.querySelectorAll('#choices .choice').length) === 4);
    const reached = await answer(t, true);
    t.ok('answered right, it strikes for twice what the plain one did', Math.abs(reached / plain - 2) < 1e-9, `${reached} against ${plain}`);
    t.ok('the next riddle is plain again, and offers the swap', (await read(t)).d === 1 && (await read(t)).go === GO, q0);
    await t.ev(() => document.getElementById('reachGo').click());
    await sleep(300);
    await answer(t, false);
    r = await read(t);
    t.ok('a reached riddle missed comes round again as it was, and offers no swap', r.again && r.d === 2 && !r.go && !r.note, JSON.stringify(r));
    const again = await answer(t, true);
    t.ok('and its second go strikes as a plain one', Math.abs(again / plain - 1) < 1e-9, `${again} against ${plain}`);
    await t.ev(() => document.getElementById('reachGo').click());
    await sleep(300);
    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('reachLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says how the reaches went, on a phone', c.text === '⬆️ You reached a step higher 3 times and answered 2 right, each for double.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; Mastery.adjustDiff = window.__adj; OldRiddle.roll = window.__old; Gild.roll = window.__gild; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
