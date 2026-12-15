/* Exacting elites.
 *
 * A twelfth twist a beaten foe can come back with: no answers to pick from.
 * These checks fight an exacting foe on a phone with the topic picker set by
 * hand: a Dot Product riddle comes as the keypad, said above it, with no
 * answers to pick from, and a right answer keyed in is counted; a riddle
 * whose answer cannot be built keeps its four answers and says nothing; then
 * a win, and the line on the victory card. The keypad is typed on with a
 * keyboard too. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('exactTele'), b = e && e.getBoundingClientRect();
  return { key: Battle.cur && Battle.cur.key, said: e ? e.innerText : '', pad: !!document.getElementById('pad'), picks: document.querySelectorAll('#choices .choice').length,
    fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1, n: Battle.exactN || 0, r: Battle.exactRight || 0 }; });
// one answer that leaves both standing: keyed in on the pad, or picked
const answer = async (t, win) => {
  await t.ev(win => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = () => 1;
    if (win) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false; Battle.ehp = win ? 1 : 1e6;
    if (document.getElementById('pad')) { Battle.padVal = Battle.cur.a; Battle.pad('ok'); }
    else { const b = [...document.querySelectorAll('#choices .choice')].find(b => b.dataset.correct === '1'); b.click(); }
    Combat.strike = cs; Combat.foeHit = fh;
  }, win);
  await sleep(win ? 1400 : 900);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
  await sleep(400);
};

module.exports = {
  name: 'exacting',
  title: 'Exacting elites · a twelfth twist: an answer that can be built must be built, for a Perfect Strike',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__pick = Mastery.pick; window.__next = 'dot';
      Mastery.pick = () => window.__next;
      Elite.force = 'exacting'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back exacting, said on its bar', s.elite === 'exacting' && s.name.includes('⭐ Exacting'), JSON.stringify(s));
    const a = await read(t);
    t.ok('a Dot Product riddle comes as the keypad, with nothing to pick from, said above it, on a phone',
      a.key === 'dot' && a.pad && a.picks === 0 && a.said === '🧩 Exacting: no answers to pick from. Build this one, and a right one lands a Perfect Strike.' && a.fits && a.wide, JSON.stringify(a));
    // the keypad answers to a keyboard: digits, a minus sign, Backspace; Enter on an empty pad strikes nothing
    await t.ev(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
    const shown = () => t.ev(() => { const o = document.getElementById('padVal'); return { tag: o.tagName, live: o.getAttribute('aria-live'), v: o.value, pad: !!document.getElementById('pad') }; });
    await t.page.keyboard.type('12-');
    const k1 = await shown();
    await t.page.keyboard.press('Backspace'); await t.page.keyboard.type('a-');
    const k2 = await shown();
    await t.page.keyboard.press('Backspace'); await t.page.keyboard.press('Enter');
    const k3 = await shown();
    t.ok('typed keys fill the keypad, read as a live field; Enter on an empty pad strikes nothing',
      k1.tag === 'OUTPUT' && k1.live === 'polite' && k1.v === '−12' && k2.v === '1' && k3.v === '—' && k3.pad, JSON.stringify([k1, k2, k3]));
    await t.ev(() => { window.__next = 'orth'; });
    await answer(t, false);
    const b = await read(t);
    t.ok('the answer keyed in is counted as built right', b.n === 1 && b.r === 1, JSON.stringify(b));
    t.ok('a riddle whose answer cannot be built keeps its answers to pick from and says nothing', b.key === 'orth' && !b.pad && b.picks >= 3 && !b.said, JSON.stringify(b));
    await t.ev(() => { window.__next = 'dot'; });
    await answer(t, false);
    const c = await read(t);
    t.ok('a picked answer is not counted as built', c.n === 1 && c.key === 'dot' && c.pad, JSON.stringify(c));
    await answer(t, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    await sleep(1800);
    const r = await t.ev(() => { const e = document.getElementById('exactLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card reads the builds back, on a phone', r.text === '🧩 The exacting foe had you build 2 answers with nothing to pick from, and you built every one right.' && r.fits && r.wide, JSON.stringify(r));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
