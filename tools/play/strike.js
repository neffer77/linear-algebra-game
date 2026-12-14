/* The Exponent Strike: a power rule answer played as moving symbols.
 *
 * On a phone, a right answer to d/dx(6x² + 3x) opens a small stage under the
 * verdict. Each tap plays one beat: the 2 strikes the 6 and 12x pops out, the
 * hidden 1 strikes the 3 and the x drifts off, then 12x + 3 flies at the foe.
 * These checks tap through it, open its why, finish a beat early, miss one to
 * see the foe turn the blow, switch motion off for the still frames, and see
 * that another topic keeps its sentence. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

// d/dx(6x² + 3x) as the riddle, asked fresh
const ask = t => t.ev(() => {
  Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false;
  Battle.lesson = null; Battle.rite = null;
  const q = buildQuestion('powerRule', 1);
  q.strike = { kind: 'power', t: [[6, 2], [3, 1], [0, 0]] };
  q.q = q.q.replace(/\( .* \) = \?/, '( 6x² + 3x ) = ?');
  q.a = '12x + 3';
  q.ex = 'Bring the power down and drop it by one: 6x² → 12x, 3x → 3. Result: 12x + 3.';
  q.choices = ['12x + 3', '12x² + 3x', '6x + 3', '12x'];
  q.why = {};
  Battle.cur = q; Battle.renderStep();
});
const look = t => t.ev(() => {
  const s = document.getElementById('skStage'), g = document.getElementById('skGo'), box = document.getElementById('strike');
  const b = box && box.getBoundingClientRect();
  return {
    there: !!box, still: !!(box && box.classList.contains('still')),
    label: s && s.getAttribute('aria-label'), glow: !!(s && s.classList.contains('glow')),
    n: (document.getElementById('skN') || {}).textContent, cap: (document.getElementById('skCap') || {}).textContent,
    go: g && g.textContent, ghosts: s ? s.querySelectorAll('.ghost').length : 0,
    busy: !!(Strike.run && Strike.run.busy), flying: document.querySelectorAll('.skFly').length,
    fits: !b || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1,
    cont: !!document.getElementById('contBtn') && !document.getElementById('contBtn').disabled
  };
});
const tap = t => t.ev(() => document.getElementById('skGo').click());

module.exports = {
  name: 'strike',
  title: 'The Exponent Strike · a power rule answer played as moving symbols, one tap a beat',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = true; Prefs.d.lessons = false;
      Game.s.bounties = [{ id: 'wins', p: 0, n: 3, gold: 210 }, { id: 'crit', p: 0, n: 5, gold: 160 }, { id: 'streak', p: 0, n: 16, gold: 320 }];
      Battle.begin(0, 0);
      Battle.lesson = null; Battle.rite = null;
      Battle.ehp = Battle.emax = 40000; Game.s.hp = Game.s.maxHp = 1000;
    });

    await ask(t);
    await t.ev(() => Battle.answer(null, '12x + 3'));
    await sleep(300);
    let r = await look(t);
    t.ok('a right answer opens the strike under the verdict', r.there && !r.still, JSON.stringify(r));
    t.eq('it starts on the riddle lined up', [r.label, r.n, r.cap, r.go], ['6x² + 3x', '1 of 4', 'Line up the terms.', 'Strike ▶']);
    t.eq('with the bare x\'s hidden 1s drawn faint', r.ghosts, 2);
    t.ok('and it fits the phone, with Continue ready', r.fits && r.wide && r.cont, JSON.stringify(r));

    const why = await t.ev(() => {
      const b = document.getElementById('skWhy'), w = document.getElementById('skWhyT');
      const before = w.hidden; b.click();
      const out = { before, after: w.hidden, exp: b.getAttribute('aria-expanded'), text: w.textContent };
      b.click(); out.closed = w.hidden;
      return out;
    });
    t.ok('the why is shut until tapped, then says the reason, and shuts again',
      why.before && !why.after && why.exp === 'true' && /sum of the slopes/.test(why.text) && why.closed, JSON.stringify(why));

    await tap(t);
    r = await look(t);
    t.eq('the caption comes with the motion, not after it', [r.cap, r.n, r.busy], ['Bring the 2 down: 2 × 6 = 12.', '2 of 4', true]);
    await sleep(1400);
    r = await look(t);
    t.eq('the 2 strikes the 6 and 12x pops out', [r.label, r.busy, r.go], ['12x + 3x', false, 'Strike ▶']);

    await tap(t);
    await sleep(60);
    await tap(t);   // a tap during a beat finishes it
    await sleep(250);
    r = await look(t);
    t.eq('a second tap finishes the beat at once: the hidden 1 strikes the 3', [r.label, r.cap, r.busy, r.go],
      ['12x + 3', 'x⁰ is 1, so 3 stays.', false, 'Final blow ▶']);

    await tap(t);
    await sleep(1700);
    r = await look(t);
    t.eq('the final blow rallies the answer and sends it at the foe', [r.label, r.glow, r.cap, r.n, r.go, r.flying],
      ['12x + 3', true, 'Rally, and strike home!', '4 of 4', 'Again ↺', 0]);
    const last = await t.ev(() => document.getElementById('skWhyT').textContent);
    t.ok('the blow\'s why is the whole working', /Result: 12x \+ 3/.test(last), last);
    await tap(t);
    r = await look(t);
    t.eq('and it plays again from the top', [r.label, r.n], ['6x² + 3x', '1 of 4']);

    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);
    await ask(t);
    await t.ev(() => Battle.answer(null, '12x² + 3x'));
    await sleep(300);
    const ends = await t.ev(() => Strike.run && Strike.run.B[Strike.run.B.length - 1].cap);
    t.eq('a miss plays the same beats, and the foe turns the blow back', ends, 'The foe turns it on you.');

    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);
    await t.ev(() => { Prefs.d.motion = false; });
    await ask(t);
    await t.ev(() => Battle.answer(null, '12x + 3'));
    await sleep(200);
    const still = await t.ev(() => {
      const box = document.querySelector('#explain .strike');
      return { still: !!(box && box.classList.contains('still')), frames: box ? box.querySelectorAll('li').length : 0,
        go: !!document.getElementById('skGo'), text: box ? box.textContent : '' };
    });
    t.ok('with motion off, the four beats are still frames with every caption and why open',
      still.still && still.frames === 4 && !still.go && still.text.includes('Bring the 2 down: 2 × 6 = 12.') && still.text.includes('Result: 12x + 3'), JSON.stringify(still));

    await t.ev(() => { document.getElementById('contBtn').click(); Prefs.d.motion = true; });
    await sleep(700);
    const other = await t.ev(() => {
      Battle.answered = false; Battle.lesson = null; Battle.rite = null;
      Battle.cur = buildQuestion('det2', 1); Battle.renderStep();
      Battle.answer(null, Battle.cur.a);
      return { strike: !!document.getElementById('strike'), run: Strike.run, ex: [...document.querySelectorAll('#explain > div')].some(d => d.textContent.length > 30 && !d.className) };
    });
    t.ok('another topic keeps its sentence and plays no strike', !other.strike && other.run === null && other.ex, JSON.stringify(other));

    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
