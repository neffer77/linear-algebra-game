/* The Exponent Strike: a power rule answer played as moving symbols.
 *
 * On a phone, a right answer to d/dx(6x² + 3x) opens a small stage under the
 * verdict. Each tap plays one beat: the 2 strikes the 6 and 12x pops out, the
 * hidden 1 strikes the 3 and the x drifts off, then 12x + 3 flies at the foe.
 * These checks tap through it, open its why, finish a beat early, miss one to
 * see the foe turn the blow, switch motion off for the still frames, and see
 * that another topic keeps its sentence. A slope at a point plays as Strike and
 * Disguise, a chain rule riddle as Chain Links, a product as Twin Blades, a
 * quotient as the Shield, a trig slope as the Wheel Turn, e and ln as the
 * Mirror Ward, a 2×2 determinant as Crossed Blades and a matrix times a vector
 * or a matrix as the Cavalry Charge, an integral in the Forge and a definite
 * integral as Forge and Siege, a substitution as Disguise and Forge, and a
 * trig or eˣ integral as the Wheel Turn or the Mirror Ward run backwards,
 * a trace as the Torch Line, a dot product as Paired Duels, a vector sum as
 * the March, a length as Squared Shields, a transpose as the Mirror Ward, a unit vector
 * as the Temper, a 3×3 determinant as the Fallen Guard, a projection as the Sun Shadow and a
 * cross product as Crossed Blades in three, a linear combination as the Banner March, a
 * polynomial's limit as the Siege by Disguise and f″ as the Double Strike. A topic
 * struck true more than three times opens on its final blow, and holding the
 * step button rushes the rest of a strike through.
 * Nothing new is saved.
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
    t.eq('with the bare x\'s hidden power of 1 drawn faint', r.ghosts, 1);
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
    // a topic struck true more than three times opens on its final blow, the whole strike a tap away
    await t.ev(() => { Game.s.topicStats.powerRule.c = 5; });
    await ask(t);
    await t.ev(() => Battle.answer(null, '12x + 3'));
    await sleep(300);
    r = await look(t);
    t.eq('a seasoned topic opens on the final blow', [r.label, r.n, r.go, r.glow], ['12x + 3', '⚡ final blow', 'Watch it all ↺', true]);
    for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
    r = await look(t);
    t.ok('and its blow flies at the foe at once, then lands', !r.busy && r.flying === 0 && r.cont, JSON.stringify(r));
    await tap(t);
    r = await look(t);
    t.eq('one tap watches it all from the top', [r.label, r.n, r.go], ['6x² + 3x', '1 of 4', 'Strike ▶']);

    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);
    // held down, the step button rushes the rest of the strike, and letting go steps nothing
    await t.ev(() => { Game.s.topicStats.powerRule.c = 0; });
    await ask(t);
    await t.ev(() => Battle.answer(null, '12x + 3'));
    await sleep(300);
    const t0 = Date.now();
    await t.ev(() => document.getElementById('skGo').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
    let rushed = null;
    for (let w = 0; w < 40; w++) {
      await sleep(100);
      rushed = await t.ev(() => ({ i: Strike.run.i, busy: Strike.run.busy, fast: !!Strike.run.fast }));
      if (rushed.i === 3 && !rushed.busy && !rushed.fast) break;
    }
    const took = Date.now() - t0;
    t.ok('a held press rushes every beat through to the final blow', rushed.i === 3 && !rushed.busy && took < 3500, JSON.stringify(rushed) + ' in ' + took + 'ms');
    await t.ev(() => { const g = document.getElementById('skGo'); g.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); g.click(); });
    await sleep(200);
    r = await look(t);
    t.eq('letting go does not start it over', [r.label, r.n, r.go], ['12x + 3', '4 of 4', 'Again ↺']);
    await sleep(700);
    await tap(t);
    r = await look(t);
    t.eq('the next tap plays it again from the top', [r.n], ['1 of 4']);

    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);
    // f′(a): the strikes, then x cloaked as the number, the terms fused, and the sum thrown
    await t.ev(() => {
      Battle.answered = false; Battle.lesson = null; Battle.rite = null;
      Battle.cur = buildQuestion('evalDeriv', 1); Battle.renderStep();
      Battle.answer(null, Battle.cur.a);
    });
    await sleep(300);
    const at = await t.ev(() => ({ head: (document.querySelector('#strike .skTop') || {}).textContent || '', n: (Strike.run || { B: [] }).B.length,
      acts: (Strike.run || { B: [] }).B.map(b => b.act).slice(-3).join(), a: Battle.cur.a, at: Battle.cur.strike && Battle.cur.strike.a }));
    t.ok('a slope at a point plays as Strike and Disguise', at.head.includes('Strike and Disguise') && at.acts === 'cloak,fuse,blow', JSON.stringify(at));
    const seen = [];
    for (let i = 1; i < at.n; i++) {
      await tap(t); await sleep(60);
      await t.ev(() => { if (Strike.run.busy) document.getElementById('skGo').click(); });
      for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
      seen.push(await t.ev(() => ({ label: document.getElementById('skStage').getAttribute('aria-label'), cap: document.getElementById('skCap').textContent, go: document.getElementById('skGo').textContent })));
    }
    const cloak = seen[at.n - 4], fuse = seen[at.n - 3], end = seen[at.n - 2];
    t.ok('the cloak dresses x as the number', cloak && cloak.label.includes('(' + String(at.at).replace('-', '−') + ')') && cloak.cap.startsWith('Cloak x as'), JSON.stringify(seen));
    t.ok('the terms fuse into numbers', fuse && !/x|·/.test(fuse.label) && fuse.cap === 'Each term fuses into a number.', JSON.stringify(fuse));
    t.ok('and the sum is the answer, thrown at the foe', end && end.label === at.a && end.go === 'Again ↺', JSON.stringify(end));

    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);
    // (ax + b)ⁿ: the outer link, the inner link, the clasp
    await t.ev(() => {
      Battle.answered = false; Battle.lesson = null; Battle.rite = null;
      const q = buildQuestion('chainRule', 1);
      Battle.cur = q; Battle.renderStep(); Battle.answer(null, q.a);
    });
    await sleep(300);
    const ch = await t.ev(() => ({ head: (document.querySelector('#strike .skTop') || {}).textContent || '', n: (Strike.run || { B: [] }).B.length,
      glow: document.querySelectorAll('#skStage .link').length, go: (document.getElementById('skGo') || {}).textContent, a: Battle.cur.a, s: Battle.cur.strike }));
    t.ok('a chain rule riddle plays as Chain Links, the inside glowing', ch.head.includes('Chain Links') && ch.n === 5 && ch.glow >= 3 && ch.go === 'Outer link ▶', JSON.stringify(ch));
    const links = [];
    for (let i = 1; i < 5; i++) {
      await tap(t); await sleep(60);
      await t.ev(() => { if (Strike.run.busy) document.getElementById('skGo').click(); });
      for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
      links.push(await t.ev(() => ({ label: document.getElementById('skStage').getAttribute('aria-label'), go: document.getElementById('skGo').textContent })));
    }
    const { n, a } = ch.s;
    t.ok('the power comes down to the front, then the inside is struck to its slope', links[0].label.startsWith(n + '(') && links[0].go === 'Inner link ▶' &&
      links[1].label.endsWith(' · ' + a) && links[1].go === 'Clasp ▶', JSON.stringify(links));
    t.ok('the clasp multiplies them and the blow is the answer', links[2].label === ch.a && links[3].label === ch.a && links[3].go === 'Again ↺', JSON.stringify(links));

    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);
    // (ax + b)(cx + e): twin blades, one turn for each factor
    await t.ev(() => {
      Battle.answered = false; Battle.lesson = null; Battle.rite = null;
      const q = buildQuestion('productRule', 1);
      Battle.cur = q; Battle.renderStep(); Battle.answer(null, q.a);
    });
    await sleep(300);
    const tw = await t.ev(() => ({ head: (document.querySelector('#strike .skTop') || {}).textContent || '', n: (Strike.run || { B: [] }).B.length,
      f: document.querySelectorAll('#skStage .link').length, g: document.querySelectorAll('#skStage .gB').length, go: (document.getElementById('skGo') || {}).textContent, a: Battle.cur.a, s: Battle.cur.strike,
      fits: (() => { const b = document.getElementById('strike'); return !b || b.getBoundingClientRect().right <= innerWidth + 1; })() }));
    t.ok('a product rule riddle plays as Twin Blades, f and g in their own colours', tw.head.includes('Twin Blades') && tw.n === 6 && tw.f >= 3 && tw.g >= 3 && tw.go === 'Twin blades ▶' && tw.fits, JSON.stringify(tw));
    const turns = [];
    for (let i = 1; i < 6; i++) {
      await tap(t); await sleep(60);
      await t.ev(() => { if (Strike.run.busy) document.getElementById('skGo').click(); });
      for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
      turns.push(await t.ev(() => {
        const b = document.getElementById('strike');
        return { label: document.getElementById('skStage').getAttribute('aria-label'), go: document.getElementById('skGo').textContent, fits: b.getBoundingClientRect().right <= innerWidth + 1 };
      }));
    }
    t.ok('the product splits in two and still fits the phone', turns[0].label.includes(') + (') && turns[0].go === 'Blade one ▶' && turns.every(x => x.fits), JSON.stringify(turns));
    t.ok('blade one strikes f, then blade two strikes g', turns[1].label.startsWith(tw.s.a + '(') && turns[2].label.endsWith(')·' + tw.s.c) && turns[2].go === 'Spread ▶', JSON.stringify(turns));
    t.ok('the two blows are added, and rally into the answer', turns[4].label === tw.a && turns[4].go === 'Again ↺', JSON.stringify(turns));

    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);
    // x/(x + a): the Shield, drawn as a fraction
    await t.ev(() => {
      Battle.answered = false; Battle.lesson = null; Battle.rite = null;
      const q = buildQuestion('quotient', 1);
      Battle.cur = q; Battle.renderStep(); Battle.answer(null, q.a);
    });
    await sleep(300);
    const sh = await t.ev(() => {
      const top = document.querySelector('#skStage .skFt'), bot = document.querySelector('#skStage .skFb');
      return { head: (document.querySelector('#strike .skTop') || {}).textContent || '', n: (Strike.run || { B: [] }).B.length, a: Battle.cur.strike && Battle.cur.strike.a,
        above: !!(top && bot && top.getBoundingClientRect().bottom <= bot.getBoundingClientRect().top + 2), go: (document.getElementById('skGo') || {}).textContent };
    });
    t.ok('a quotient plays as the Shield, its top drawn over the shield below', sh.head.includes('The Shield') && sh.n === 7 && sh.above && sh.go === 'Blade one ▶', JSON.stringify(sh));
    const guard = [];
    for (let i = 1; i < 7; i++) {
      await tap(t); await sleep(60);
      await t.ev(() => { if (Strike.run.busy) document.getElementById('skGo').click(); });
      for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
      guard.push(await t.ev(() => {
        const b = document.getElementById('strike');
        return { label: document.getElementById('skStage').getAttribute('aria-label'), red: document.querySelectorAll('#skStage .redm').length,
          fits: b.getBoundingClientRect().right <= innerWidth + 1 };
      }));
    }
    const g = `(x + ${sh.a})`;
    t.ok('the minus comes in red, and the shield is squared', guard[1].red === 1 && guard[1].label.includes(' − x·1)') && guard[2].label.endsWith(g + '²') && guard.every(x => x.fits), JSON.stringify(guard));
    t.ok("the x's cancel and the blow is the answer", guard[4].label === `${sh.a}/${g}²` && guard[5].label === `${sh.a}/${g}²`, JSON.stringify(guard));

    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);
    // cos(kx): the wheel turns to −sin, the inside is struck and clasped in front
    await t.ev(() => {
      Battle.answered = false; Battle.lesson = null; Battle.rite = null;
      const q = buildQuestion('trigDeriv', 1);
      q.strike = { kind: 'trig', k: 4, fn: 'cos' };
      q.q = q.q.replace(/ (sin|cos)\(\d+x\) = \?$/, ' cos(4x) = ?'); q.a = '−4sin(4x)';
      q.choices = ['−4sin(4x)', '4sin(4x)', '−sin(4x)', '4cos(4x)']; q.why = {};
      Battle.cur = q; Battle.renderStep(); Battle.answer(null, q.a);
    });
    await sleep(300);
    const wh = await t.ev(() => ({ head: (document.querySelector('#strike .skTop') || {}).textContent || '', n: (Strike.run || { B: [] }).B.length,
      label: (document.getElementById('skStage') || { getAttribute: () => '' }).getAttribute('aria-label'), go: (document.getElementById('skGo') || {}).textContent }));
    t.ok('a trig slope plays as the Wheel Turn', wh.head.includes('Wheel Turn') && wh.n === 5 && wh.label === 'cos(4x)' && wh.go === 'Turn the wheel ▶', JSON.stringify(wh));
    const spins = [];
    for (let i = 1; i < 5; i++) {
      await tap(t); await sleep(60);
      await t.ev(() => { if (Strike.run.busy) document.getElementById('skGo').click(); });
      for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
      spins.push(await t.ev(() => ({ label: document.getElementById('skStage').getAttribute('aria-label'), red: document.querySelectorAll('#skStage .redm').length })));
    }
    t.eq('cos turns to −sin with a red minus, the inside is struck, and 4 is clasped in front', spins.map(x => x.label + (x.red ? '*' : '')),
      ['−sin(4x)*', '−sin(4x) · 4*', '−4sin(4x)*', '−4sin(4x)*']);

    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);
    // e to a power and ln: the Mirror Ward, both sides
    const ward = async fn => {
      await t.ev(fn => {
        Battle.answered = false; Battle.lesson = null; Battle.rite = null;
        let q; do { q = buildQuestion('expLog', 1); } while (!q.strike || q.strike.fn !== fn);
        Battle.cur = q; Battle.renderStep(); Battle.answer(null, q.a);
      }, fn);
      await sleep(300);
      const head = await t.ev(() => ({ head: (document.querySelector('#strike .skTop') || {}).textContent || '', k: Battle.cur.strike.k }));
      const seen = [];
      for (let i = 1; i < 5; i++) {
        await tap(t); await sleep(60);
        await t.ev(() => { if (Strike.run.busy) document.getElementById('skGo').click(); });
        for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
        seen.push(await t.ev(() => document.getElementById('skStage').getAttribute('aria-label')));
      }
      await t.ev(() => document.getElementById('contBtn').click());
      await sleep(700);
      return { ...head, seen };
    };
    const sup = n => [...String(n)].map(x => '⁰¹²³⁴⁵⁶⁷⁸⁹'[x]).join('');
    const we = await ward('e');
    t.ok('e to a power meets the mirror unchanged, then its power is struck and clasped in front', we.head.includes('Mirror Ward') &&
      we.seen.join('|') === [`e${sup(we.k)}ˣ`, `e${sup(we.k)}ˣ · ${we.k}`, `${we.k}e${sup(we.k)}ˣ`, `${we.k}e${sup(we.k)}ˣ`].join('|'), JSON.stringify(we));
    const wl = await ward('ln');
    t.ok('ln unwraps to one over its inside, the slope goes on top, and the k cancels to 1/x', wl.head.includes('Mirror Ward') &&
      wl.seen.join('|') === [`1/(${wl.k}x)`, `${wl.k}/(${wl.k}x)`, '1/x', '1/x'].join('|'), JSON.stringify(wl));

    // a 2×2 determinant: Crossed Blades, gold down the main diagonal, red up the other
    await t.ev(() => {
      Battle.answered = false; Battle.lesson = null; Battle.rite = null;
      let q; do { q = buildQuestion('det2', 1); } while (q.strike.m[0][1] * q.strike.m[1][0] >= 0);
      Battle.cur = q; Battle.renderStep(); Battle.answer(null, q.a);
    });
    await sleep(300);
    const cb = await t.ev(() => ({ head: (document.querySelector('#strike .skTop') || {}).textContent || '', m: Battle.cur.strike.m, a: Battle.cur.a }));
    const cbSeen = [], cbCls = [];
    for (let i = 1; i < 5; i++) {
      await tap(t); await sleep(60);
      await t.ev(() => { if (Strike.run.busy) document.getElementById('skGo').click(); });
      for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
      cbSeen.push(await t.ev(() => document.getElementById('skStage').getAttribute('aria-label')));
      cbCls.push(await t.ev(() => ((document.querySelector('#skStage .skMx') || {}).className || '')));
    }
    const nm = v => String(v).replace('-', '−'), [[ca, cbb], [cc, cd]] = cb.m, mx = `det[${nm(ca)}, ${nm(cbb)}; ${nm(cc)}, ${nm(cd)}]`;
    t.ok('the gold blade cuts the main diagonal, the red blade cuts the other, and the cleave leaves the determinant', cb.head.includes('Crossed Blades') &&
      cbSeen.join('|') === [`${mx} = ${nm(ca * cd)}`, `${mx} = ${nm(ca * cd)} − (${nm(cbb * cc)})`, `${mx} = ${cb.a}`, cb.a].join('|'), JSON.stringify({ cb, cbSeen }));
    t.ok('the slashes are drawn one at a time over the matrix', /\bsg\b/.test(cbCls[0]) && !/\bsr\b/.test(cbCls[0]) && /\bsg\b/.test(cbCls[1]) && /\bsr\b/.test(cbCls[1]), JSON.stringify(cbCls));
    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);

    // a matrix times a vector: the Cavalry Charge, the top row then the bottom
    await t.ev(() => {
      Battle.answered = false; Battle.lesson = null; Battle.rite = null;
      Battle.cur = buildQuestion('matVec', 1); Battle.renderStep(); Battle.answer(null, Battle.cur.a);
    });
    await sleep(300);
    const cv = await t.ev(() => ({ head: (document.querySelector('#strike .skTop') || {}).textContent || '', m: Battle.cur.strike.m, v: Battle.cur.strike.v,
      go: (document.getElementById('skGo') || {}).textContent, label: document.getElementById('skStage').getAttribute('aria-label') }));
    const cvSeen = [], cvLit = [];
    for (let i = 1; i < 6; i++) {
      await tap(t); await sleep(60);
      await t.ev(() => { if (Strike.run.busy) document.getElementById('skGo').click(); });
      for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
      cvSeen.push(await t.ev(() => document.getElementById('skStage').getAttribute('aria-label')));
      cvLit.push(await t.ev(() => [...document.querySelectorAll('#skStage .skBr .link')].map(e => e.dataset.k).join()));
    }
    {
      const nm = v => String(v).replace('-', '−'), P = v => v < 0 ? `(${nm(v)})` : nm(v), [x, y] = cv.v, S2 = cv.m.map(([p, r]) => p * x + r * y);
      const mx = `[${cv.m.flat().map(nm).slice(0, 2).join(', ')}; ${cv.m.flat().map(nm).slice(2).join(', ')}](${nm(x)}, ${nm(y)})`;
      const ride = r => `${P(cv.m[r][0])}·${P(x)} + ${P(cv.m[r][1])}·${P(y)}`;
      t.ok('a matrix times a vector plays as the Cavalry Charge', cv.head.includes('Cavalry Charge') && cv.go === 'Charge ▶' && cv.label === mx, JSON.stringify(cv));
      t.eq('each row rides the vector and its clash lands one entry, then the column flies', cvSeen,
        [`${mx} = (${ride(0)}, ?)`, `${mx} = (${nm(S2[0])}, ?)`, `${mx} = (${nm(S2[0])}, ${ride(1)})`, `${mx} = (${nm(S2[0])}, ${nm(S2[1])})`, `(${nm(S2[0])}, ${nm(S2[1])})`]);
      t.eq('the riding row glows, and only while it rides', cvLit, ['a0,a1', '', 'a2,a3', '', '']);
    }
    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);

    // a matrix times a matrix: the same charge, one cell per tap
    await t.ev(() => {
      Battle.answered = false; Battle.lesson = null; Battle.rite = null;
      Battle.cur = buildQuestion('matMul', 1); Battle.renderStep(); Battle.answer(null, Battle.cur.a);
    });
    await sleep(300);
    const gr = await t.ev(() => ({ head: (document.querySelector('#strike .skTop') || {}).textContent || '', L: Battle.cur.strike.m, Rt: Battle.cur.strike.n, n: Strike.run.B.length }));
    const grSeen = [], grLit = [];
    for (let i = 1; i < 7; i++) {
      await tap(t); await sleep(60);
      await t.ev(() => { if (Strike.run.busy) document.getElementById('skGo').click(); });
      for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
      grSeen.push(await t.ev(() => document.getElementById('skStage').getAttribute('aria-label')));
      grLit.push(await t.ev(() => [...document.querySelectorAll('#skStage .link, #skStage .gB')].map(e => e.dataset.k).join()));
    }
    {
      const nm = v => String(v).replace('-', '−'), { L, Rt } = gr, sq = X => `[${X.join(', ').replace(/, (\S+), /, ', $1; ')}]`;
      const C = [0, 1].map(r => [0, 1].map(j => L[r][0] * Rt[0][j] + L[r][1] * Rt[1][j])).flat().map(nm);
      const m = sq(L.flat().map(nm)) + sq(Rt.flat().map(nm)), at = d => sq(C.map((v, n) => n < d ? v : '?'));
      t.ok('a matrix times a matrix plays as the Cavalry Charge in seven beats', gr.head.includes('Cavalry Charge') && gr.n === 7, JSON.stringify(gr));
      t.eq('the top left lands after its clash, then one cell lands per tap, then the matrix flies', grSeen.slice(1),
        [`${m} = ${at(1)}`, `${m} = ${at(2)}`, `${m} = ${at(3)}`, `${m} = ${at(4)}`, at(4)]);
      t.eq('each later cell lights its own row of the left and column of the right', grLit.slice(2),
        ['a0,a1,b1,b3', 'a2,a3,b0,b2', 'a2,a3,b1,b3', '']);
    }
    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);

    // ∫ 6x² dx: the Forge, the strike run backwards
    await t.ev(() => {
      Battle.answered = false; Battle.lesson = null; Battle.rite = null;
      let q; do { q = buildQuestion('indefPower', 1); } while (q.strike.c !== 6 || q.strike.n !== 2);
      Battle.cur = q; Battle.renderStep(); Battle.answer(null, q.a);
    });
    await sleep(300);
    const fg = await t.ev(() => ({ head: (document.querySelector('#strike .skTop') || {}).textContent || '', go: (document.getElementById('skGo') || {}).textContent,
      label: document.getElementById('skStage').getAttribute('aria-label') }));
    t.ok('an integral plays as the Forge', fg.head.includes('The Forge') && fg.go === 'Hammer ▶' && fg.label === '∫ 6x² dx', JSON.stringify(fg));
    const fgSeen = [];
    for (let i = 1; i < 6; i++) {
      await tap(t); await sleep(60);
      await t.ev(() => { if (Strike.run.busy) document.getElementById('skGo').click(); });
      for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
      fgSeen.push(await t.ev(() => document.getElementById('skStage').getAttribute('aria-label') + (document.querySelector('#skStage .skFb') ? '|below' : '')));
    }
    t.eq('the hammer lifts the power, the quench sets 3 below, the cleave leaves 2, and + C settles on', fgSeen,
      ['6x³', '6x³/3|below', '2x³', '2x³ + C', '2x³ + C']);
    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);

    // ∫₀³ (8x − 2) dx: forged, then the bounds lay siege
    await t.ev(() => {
      Battle.answered = false; Battle.lesson = null; Battle.rite = null;
      let q; do { q = buildQuestion('defPoly', 1); } while (q.strike.c !== 8 || q.strike.b !== -2 || q.strike.hi !== 3);
      Battle.cur = q; Battle.renderStep(); Battle.answer(null, q.a);
    });
    await sleep(300);
    const sgHead = await t.ev(() => ({ head: (document.querySelector('#strike .skTop') || {}).textContent || '', go: (document.getElementById('skGo') || {}).textContent,
      label: document.getElementById('skStage').getAttribute('aria-label') }));
    t.ok('a definite integral plays as Forge and Siege', sgHead.head.includes('Forge and Siege') && sgHead.go === 'Forge ▶' && sgHead.label === '∫₀³ (8x − 2) dx', JSON.stringify(sgHead));
    const sgSeen = [];
    for (let i = 1; i < 6; i++) {
      await tap(t); await sleep(60);
      await t.ev(() => { if (Strike.run.busy) document.getElementById('skGo').click(); });
      for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
      sgSeen.push(await t.ev(() => document.getElementById('skStage').getAttribute('aria-label') + (document.querySelector('#skStage .redm') ? '*' : '')));
    }
    t.eq('the terms are forged, the top bound fires 30, the bottom fires 0 in red, and the cleave leaves 30', sgSeen,
      ['[4x² − 2x]₀³', '[4x² − 2x]₀³ = 30', '[4x² − 2x]₀³ = 30 − 0*', '[4x² − 2x]₀³ = 30', '30']);
    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);

    // ∫ 2x(x² + 3)² dx: the inside is cloaked as u, du is checked off, the Forge runs, the cloak falls
    await t.ev(() => {
      Battle.answered = false; Battle.lesson = null; Battle.rite = null;
      let q; do { q = buildQuestion('uSub', 1); } while (q.strike.n !== 2 || q.strike.a !== 3);
      Battle.cur = q; Battle.renderStep(); Battle.answer(null, q.a);
    });
    await sleep(300);
    const usHead = await t.ev(() => ({ head: (document.querySelector('#strike .skTop') || {}).textContent || '', go: (document.getElementById('skGo') || {}).textContent,
      label: document.getElementById('skStage').getAttribute('aria-label') }));
    t.ok('a substitution plays as Disguise and Forge', usHead.head.includes('Disguise and Forge') && usHead.go === 'Cloak ▶' && usHead.label === '∫ 2x(x² + 3)² dx', JSON.stringify(usHead));
    const usSeen = [];
    for (let i = 1; i < 7; i++) {
      await tap(t); await sleep(60);
      await t.ev(() => { if (Strike.run.busy) document.getElementById('skGo').click(); });
      for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
      usSeen.push(await t.ev(() => document.getElementById('skStage').getAttribute('aria-label')));
    }
    t.eq('the inside becomes u, 2x dx becomes du, u³ goes over 3, and the cloak falls before the + C', usSeen,
      ['∫ 2x·u² dx', '∫ u² du', 'u³/3', '((x² + 3)³)/3', '((x² + 3)³)/3 + C', '((x² + 3)³)/3 + C']);
    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);

    // ∫ sin(2x) dx and ∫ e³ˣ dx: the wheel and the mirror run backwards, the 2 and the 3 quenched below
    for (const [topic, fit, head, label, seen, name] of [
      ['intTrig', { fn: 'sin', k: 2 }, 'Wheel Turn, backwards', '∫ sin(2x) dx', ['−cos(2x)', '−cos(2x)/2', '−cos(2x)/2 + C', '−cos(2x)/2 + C'], 'sin turns back to −cos, and the 2 goes below before the + C'],
      ['intExp', { k: 3 }, 'Mirror Ward, backwards', '∫ e³ˣ dx', ['e³ˣ', 'e³ˣ/3', 'e³ˣ/3 + C', 'e³ˣ/3 + C'], 'e³ˣ comes back as itself, and the 3 goes below before the + C']]) {
      await t.ev(([topic, fit]) => {
        Battle.answered = false; Battle.lesson = null; Battle.rite = null;
        let q; do { q = buildQuestion(topic, 1); } while (Object.keys(fit).some(f => q.strike[f] !== fit[f]));
        Battle.cur = q; Battle.renderStep(); Battle.answer(null, q.a);
      }, [topic, fit]);
      await sleep(300);
      const bkHead = await t.ev(() => ({ head: (document.querySelector('#strike .skTop') || {}).textContent || '', go: (document.getElementById('skGo') || {}).textContent,
        label: document.getElementById('skStage').getAttribute('aria-label') }));
      t.ok(`${topic} plays as the ${head}`, bkHead.head.includes(head) && bkHead.label === label, JSON.stringify(bkHead));
      const bkSeen = [];
      for (let i = 1; i < 5; i++) {
        await tap(t); await sleep(60);
        await t.ev(() => { if (Strike.run.busy) document.getElementById('skGo').click(); });
        for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
        bkSeen.push(await t.ev(() => document.getElementById('skStage').getAttribute('aria-label')));
      }
      t.eq(name, bkSeen, seen);
      await t.ev(() => document.getElementById('contBtn').click());
      await sleep(700);
    }

    // tr A as the Torch Line and u · v as Paired Duels, the stages read off the riddle each one answers
    const Pn = v => v < 0 ? `(${nm(v)})` : nm(v);
    for (const [topic, head, go, expect, name] of [
      ['trace', 'Torch Line', 'Next torch ▶', ({ m: [[a, b], [c, d]] }) => {
        const box = `[${nm(a)}, ${nm(b)}; ${nm(c)}, ${nm(d)}]`;
        return [box, [`${box} = ${nm(a)}`, `${box} = ${nm(a)} + ${Pn(d)}`, `${box} = ${nm(a + d)}`, nm(a + d)]];
      }, 'the top left torch lights, then the bottom right, and they rally into the trace'],
      ['dot', 'Paired Duels', 'Duel ▶', ({ u, v }) => {
        const line = `⟨${u.map(nm).join(', ')}⟩ · ⟨${v.map(nm).join(', ')}⟩`, p = [u[0] * v[0], u[1] * v[1]];
        return [line, [`${line} = ${nm(p[0])}`, `${line} = ${nm(p[0])} + ${Pn(p[1])}`, `${line} = ${nm(p[0] + p[1])}`, nm(p[0] + p[1])]];
      }, 'first meets first, second meets second, and the two products rally into one number'],
      ['vecAdd', 'March', 'March ▶', ({ u, v }) => {
        const V = (a, b) => `⟨${nm(a)}, ${b === null ? '?' : nm(b)}⟩`, line = `${V(...u)} + ${V(...v)}`, o = [u[0] + v[0], u[1] + v[1]];
        return [line, [`${line} = ${V(o[0], null)}`, `${line} = ${V(...o)}`, V(...o)]];
      }, 'the first slots march together, then the second, and the sum flies'],
      ['mag', 'Squared Shields', 'Square ▶', ({ v }) => {
        const head = `‖⟨${v.map(nm).join(', ')}⟩‖`, q = v.map(x => x * x), t = q[0] + q[1];
        return [head, [`${head} = √(${q[0]} + ?)`, `${head} = √(${q[0]} + ${q[1]})`, `${head} = √${t}`, `${head} = ${Math.sqrt(t)}`, String(Math.sqrt(t))]];
      }, 'each slot is squared, the squares rally, and the root is the length'],
      ['transpose', 'Mirror Ward', 'Swing ▶', ({ m: [[a, b], [c, d]] }) => {
        const box = (p, q, r, w) => `[${nm(p)}, ${nm(q)}; ${nm(r)}, ${nm(w)}]`;
        return [box(a, b, c, d), [box(a, c, b, d), box(a, c, b, d)]];
      }, 'the two entries off the diagonal swing across it and the diagonal stays'],
      ['orth', 'Shield Wall', 'Duel ▶', ({ u, v }) => {
        const line = `⟨${u.map(nm).join(', ')}⟩ · ⟨${v.map(nm).join(', ')}⟩`, p = [u[0] * v[0], u[1] * v[1]], t = p[0] + p[1];
        return [line, [`${line} = ${nm(p[0])}`, `${line} = ${nm(p[0])} + ${Pn(p[1])}`, `${line} = ${nm(t)}`, `${line} = ${nm(t)} ${t === 0 ? '⟂' : '≠ 0'}`, t === 0 ? 'Perpendicular' : 'Not perpendicular']];
      }, 'the slots duel, the products rally, and the wall locks only on 0'],
      ['unitVec', 'Temper', 'Measure ▶', ({ v }) => {
        const vv = `⟨${v.map(nm).join(', ')}⟩`, n = Math.sqrt(v[0] * v[0] + v[1] * v[1]);
        return [vv, [`‖${vv}‖ = ${n}`, `(${vv})/${n}`, `(${vv})/${n}`]];
      }, 'the blade is measured, then divided by its length to temper it to length 1'],
      ['det3', 'Fallen Guard', 'Next guard ▶', ({ m: A }) => {
        const mn = j => { const c = [0, 1, 2].filter(k => k !== j); return A[1][c[0]] * A[2][c[1]] - A[1][c[1]] * A[2][c[0]]; }, M = [0, 1, 2].map(mn), t = M.map((m, j) => A[0][j] * m), sum = t[0] - t[1] + t[2];
        const box = `det[${A.map(r => r.map(nm).join(', ')).join('; ')}]`, terms = [`${nm(A[0][0])}·${Pn(M[0])}`, ` − ${Pn(A[0][1])}·${Pn(M[1])}`, ` + ${Pn(A[0][2])}·${Pn(M[2])}`];
        return [box, [`${box} = ${terms[0]}`, `${box} = ${terms[0]}${terms[1]}`, `${box} = ${terms.join('')}`, `${box} = ${nm(sum)}`, nm(sum)]];
      }, 'each guard on the top row falls with its row and column, its 2×2 is cut, and the terms cleave together'],
      ['vecProj', 'Sun Shadow', 'Reach ▶', ({ u, v }) => {
        const V = w => `⟨${w.map(nm).join(', ')}⟩`, dp = u[0] * v[0] + u[1] * v[1], nn = v[0] * v[0] + v[1] * v[1], k = dp / nn, pr = v.map(x => k * x);
        return [`${V(u)} onto ${V(v)}`, [`${nm(dp)}/? · ${V(v)}`, `${nm(dp)}/${nn} · ${V(v)}`, `${nm(k)} · ${V(v)}`, `${nm(k)} · ${V(v)} = ${V(pr)}`, V(pr)]];
      }, 'u reaches along v, v lays its ground, their ratio counts the copies of v and the shadow is cast'],
      ['cross', 'Crossed Blades, in three', 'Cross ▶', ({ u, v }) => {
        const V = w => `⟨${w.map(x => x === null ? '?' : nm(x)).join(', ')}⟩`, o = [0, 1, 2].map(j => u[(j + 1) % 3] * v[(j + 2) % 3] - u[(j + 2) % 3] * v[(j + 1) % 3]), line = `${V(u)} × ${V(v)}`;
        return [line, [`${line} = ${V([o[0], null, null])}`, `${line} = ${V([o[0], o[1], null])}`, `${line} = ${V(o)}`, V(o)]];
      }, 'each slot of the answer crosses the other two, one slot at a time'],
      ['vecCombo', 'Banner March', 'Scale ▶', ({ a, b, u, v }) => {
        const V = w => `⟨${w.map(x => x === null ? '?' : nm(x)).join(', ')}⟩`, au = u.map(x => a * x), bv = v.map(x => b * x), o = au.map((x, j) => x - bv[j]), ln = `${V(au)} − ${V(bv)}`;
        return [`${a}${V(u)} − ${b}${V(v)}`, [`${V(au)} − ${b}${V(v)}`, ln, `${ln} = ${V([o[0], null])}`, `${ln} = ${V(o)}`, V(o)]];
      }, 'each banner is stretched by its number, then the slots march, the second taken away'],
      ['proj', 'Sun Shadow, its length', 'Reach ▶', ({ u, v, n }) => {
        const V = w => `⟨${w.map(nm).join(', ')}⟩`, dp = u[0] * v[0] + u[1] * v[1], g = (p, q) => q ? g(q, p % q) : Math.abs(p), f = g(dp, n), ans = n / f === 1 ? nm(dp / f) : `${nm(dp / f)}/${n / f}`;
        return [`${V(u)} onto ${V(v)}`, [`${nm(dp)}/?`, `${nm(dp)}/${n}`, ...(f > 1 ? [ans] : []), ans]];
      }, 'u reaches along v and the reach is shared out over the length of v'],
      ['limPoly', 'Siege, by Disguise', 'Cloak ▶', ({ t: T, a }) => {
        const live = T.filter(x => x[0] !== 0), sup = p => '⁰¹²³⁴⁵⁶⁷⁸⁹'[p], A = nm(a);
        const term = (j, c, body) => (j === 0 ? (c < 0 ? '−' : '') : (c < 0 ? ' − ' : ' + ')) + body;
        const line = live.map(([c, p], j) => term(j, c, p === 0 ? String(Math.abs(c)) : (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x' + (p === 1 ? '' : sup(p)))).join('');
        const cloak = live.map(([c, p], j) => term(j, c, p === 0 ? String(Math.abs(c)) : (Math.abs(c) === 1 ? '' : Math.abs(c) + '·') + `(${A})` + (p === 1 ? '' : sup(p)))).join('');
        const vals = live.map(([c, p]) => c * Math.pow(a, p)), fused = vals.map((w, j) => term(j, w, String(Math.abs(w)))).join('');
        return [line, [cloak, fused, nm(vals.reduce((u, w) => u + w, 0))]];
      }, 'x is cloaked as the gate\'s value, each term fuses into a number and they rally'],
      ['limRational', 'Siege of the 0/0 Gate', 'Plug in ▶', ({ a }) => {
        const split = `((x − ${a})(x + ${a}))/(x − ${a})`;
        return [`(x² − ${a * a})/(x − ${a})`, ['0/0', split, split, `(${a}) + ${a}`, String(2 * a)]];
      }, 'plugging in cracks the gate to 0/0, the top splits, the shared factor is slashed and x is cloaked'],
      ['limInf', 'Endless March', 'March on ▶', ({ a, b, p, q, k }) => {
        const g = (m, n) => n ? g(n, m % n) : Math.abs(m), f = g(a, b), ans = k === 1 ? (b / f === 1 ? String(a / f) : `${a / f}/${b / f}`) : '0';
        const top = k === 1 ? `${a}x² + ${p === 1 ? 'x' : p + 'x'}` : `${a}x + ${p}`, bot = k === 1 ? `${b}x² − ${q}` : `${b}x² + ${q}`, line = `(${top})/(${bot})`;
        return [line, [line, k === 1 ? `${a}x²/${b}x²` : `${a}x/${b}x²`, ...(k === 1 ? [`${a}/${b}`, ...(f > 1 ? [ans] : []), ans] : [`${a}/${b}x`, '0', '0'])]];
      }, 'the small terms fall behind, the leaders face off, and what is left settles'],
      ['lhopital', 'Twin Strike', 'Plug in ▶', ({ form, k, m }) => {
        const g = (p, q) => q ? g(q, p % q) : p, SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', two = form === 'cos', K = two ? k * k : k, M = two ? 2 * m : m, f = g(K, M), ans = M / f === 1 ? String(K / f) : `${K / f}/${M / f}`;
        const top = form === 'sin' ? `sin(${k}x)` : form === 'exp' ? `(e${SUP[k]}ˣ − 1)` : `(1 − cos(${k}x))`;
        const hit = form === 'sin' ? `${k}cos(${k}x)/${m}` : form === 'exp' ? `${k}e${SUP[k]}ˣ/${m}` : `${k}sin(${k}x)/${2 * m}x`;
        return [`${top}/${m}x${two ? '²' : ''}`, ['0/0', hit, ...(two ? ['0/0', `${K}cos(${k}x)/${M}`] : []), `${form === 'exp' ? k + 'e⁰' : K + 'cos(0)'}/${M}`, `${K}/${M}`, ...(f > 1 ? [ans] : []), ans]];
      }, 'the gate cracks to 0/0, top and bottom take their strikes apart, and the cloak opens the gate'],
      ['geoSeries', 'Muster', 'Ratio ▶', ({ a, k, sg, grow }) => {
        const g = (p, q) => q ? g(q, p % q) : Math.abs(p), fr = (p, q) => { const f = g(p, q); return (p < 0 ? '−' : '') + (q / f === 1 ? Math.abs(p / f) : `${Math.abs(p / f)}/${q / f}`); };
        const tn = grow ? [0, 1, 2, 3].map(j => [a * k ** j, 1]) : [0, 1, 2, 3].map(j => [a * sg ** j, k ** j]);
        const line = tn.map(([p, q], j) => (j ? (p < 0 ? ' − ' : ' + ') : '') + fr(Math.abs(p), q)).join('') + ' + ⋯';
        const S_ = j => grow ? fr(a * (k ** (j + 1) - 1), k - 1) : fr(a * (k ** (j + 1) - sg ** (j + 1)), k ** j * (k - sg));
        const r = fr(sg, k), f = g(a * k, k - sg), ans = fr(a * k, k - sg);
        return [line, [line, ...[1, 2, 3].map(j => `${line} ⟶ ${S_(j)}`), ...(grow ? ['Diverges', 'Diverges'] : [`${a}/(1 − ${sg < 0 ? '(' + r + ')' : r})`, `${a}/(${k - sg}/${k})`, `${a * k}/${k - sg}`, ...(f > 1 ? [ans] : []), ans])]];
      }, 'the terms march into the chest one by one, and the chest fills toward its wall or bursts'],
      ['angleVec', 'Arc Slash', 'Duel ▶', ({ u, v, deg }) => {
        const V = w => `⟨${w.map(nm).join(', ')}⟩`, dp = u[0] * v[0] + u[1] * v[1], nu = u[0] ** 2 + u[1] ** 2, nv = v[0] ** 2 + v[1] ** 2, P = nu * nv;
        const r1 = Math.round(Math.sqrt(P)), rt = r1 * r1 === P ? String(r1) : `${Math.round(Math.sqrt(P / 2))}√2`, c = { 0: '1', 45: '1/√2', 90: '0', 135: '−1/√2', 180: '−1' }[deg];
        return [`${V(u)} ∠ ${V(v)}`, [`${nm(dp)}/?`, `${nm(dp)}/(√${nu} · √${nv})`, `${nm(dp)}/√${P}`, `${nm(dp)}/${rt}`, `cos θ = ${c}`, `θ = ${deg}°`, `${deg}°`]];
      }, 'the slots duel, the lengths stand below, the roots cut down to a known cosine and the arc sweeps the angle'],
      ['avgValue', 'Level the Sand', 'Pour ▶', ({ n, b }) => {
        const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', g = (p, q) => q ? g(q, p % q) : p, bn = b ** n, f = g(bn, n + 1), ans = (n + 1) / f === 1 ? String(bn / f) : `${bn / f}/${(n + 1) / f}`;
        return [`avg of x${SUP[n]} on [0, ${b}]`, [`(∫₀${SUP[b]} x${SUP[n]} dx)/${b}`, `(${b}${SUP[n + 1]}/${n + 1})/${b}`, `(${bn * b}/${n + 1})/${b}`, `${bn * b}/(${n + 1} · ${b})`, `${bn}/${n + 1}`, ...(f > 1 ? [ans] : []), ans]];
      }, 'the sand under the curve is forged and weighed, then poured flat over the width'],
      ['matPow', 'Repeat Charge', 'Ride again ▶', ({ m: A, n }) => {
        const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', P = v => v < 0 ? `(${nm(v)})` : nm(v), box = M => `[${nm(M[0][0])}, ${nm(M[0][1])}; ${nm(M[1][0])}, ${nm(M[1][1])}]`;
        const mul = (L, R) => [0, 1].map(r => [0, 1].map(c => L[r][0] * R[0][c] + L[r][1] * R[1][c]));
        let L = A; const seen = [];
        for (let w = 1; w < n; w++) {
          const C = mul(L, A), head = `${box(L)}${box(A)} = `, O = (k, ride) => `[${[0, 1, 2, 3].map(j => j === ride ? `${P(L[j >> 1][0])}·${P(A[0][j & 1])} + ${P(L[j >> 1][1])}·${P(A[1][j & 1])}` : j < k ? nm(C[j >> 1][j & 1]) : '?').join(', ').replace(/^([^,]+, [^,]+), /, '$1; ')}]`;
          seen.push(head + O(0), head + O(0, 0), head + O(1), head + O(2), head + O(3), head + O(4));
          L = C;
        }
        return [`${box(A)}${SUP[n]}`, [...seen, box(L)]];
      }, 'A is charged into itself row by column, and for a cube the answer so far rides into A again'],
      ['euler', 'Scout Steps', 'Scout ▶', ({ p, q, y0, hd, n }) => {
        const g = (a, b) => b ? g(b, a % b) : Math.abs(a), F = (a, b = 1) => { const f = g(a, b) * (b < 0 ? -1 : 1); return [a / f, b / f]; };
        const add = (u, v) => F(u[0] * v[1] + v[0] * u[1], u[1] * v[1]), mul = (u, v) => F(u[0] * v[0], u[1] * v[1]), sh = u => u[1] === 1 ? nm(u[0]) : `${nm(u[0])}/${u[1]}`;
        const h = F(1, hd), seen = []; let x = F(0), y = y0;
        for (let k = 0; k < n; k++) { const sl = add(mul(F(p), x), mul(F(q), y)), y1 = add(y, mul(h, sl)), x1 = F(k + 1, hd); seen.push(`(${sh(x)}, ${sh(y)}): slope ${sh(sl)}`, `(${sh(x1)}, ${sh(y1)})`); x = x1; y = y1; }
        return [`y′ = ${p === 1 ? '' : p === -1 ? '−' : nm(p)}x ${q < 0 ? '−' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}y, from (0, ${sh(y0)})`, [...seen, sh(y)]];
      }, 'the scout reads the slope where it stands, steps along it, and reads again'],
      ['cramer', "Cramer's Disguise", 'Cross blades ▶', ({ m: A, b, k }) => {
        const g = (p, q) => q ? g(q, p % q) : Math.abs(p), det = M => M[0][0] * M[1][1] - M[0][1] * M[1][0], box = M => `det[${nm(M[0][0])}, ${nm(M[0][1])}; ${nm(M[1][0])}, ${nm(M[1][1])}]`;
        const Ak = A.map((r, i) => r.map((a, c) => c === k ? b[i] : a)), DA = det(A), Dk = det(Ak), f = g(Dk, DA) * (DA < 0 ? -1 : 1), ans = DA / f === 1 ? nm(Dk / f) : `${nm(Dk / f)}/${DA / f}`;
        return [box(A), [`${box(A)} = ${nm(DA)}`, box(Ak), `${box(Ak)} = ${nm(Dk)}`, `${nm(Dk)}/${nm(DA)}`, ...(f !== 1 ? [ans] : []), ans]];
      }, 'det A falls to the crossed blades, the unknown\'s column dons the right-hand side, falls too, and the two stack'],
      ['charPoly', 'Notch and Crossed Blades', 'Notch ▶', ({ m: [[a, b], [c, e]] }) => {
        const dg = v => `${nm(v)} − λ`, lp = (p, q) => `λ²${p ? ` ${p < 0 ? '−' : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}λ` : ''}${q ? ` ${q < 0 ? '−' : '+'} ${Math.abs(q)}` : ''}`;
        const N = `det[${dg(a)}, ${nm(b)}; ${nm(c)}, ${dg(e)}]`, tr = a + e, bc = b * c;
        return [`[${nm(a)}, ${nm(b)}; ${nm(c)}, ${nm(e)}] − λI`, [N, `${N} = (${dg(a)})(${dg(e)})`, `${N} = ${lp(-tr, a * e)}`, `${N} = ${lp(-tr, a * e)} − ${bc < 0 ? `(${nm(bc)})` : nm(bc)}`, `${N} = ${lp(-tr, a * e - bc)}`, lp(-tr, a * e - bc)]];
      }, 'λ is notched off the diagonal, the gold blade spreads, and the red product is cleaved from the end'],
      ['eigenvec', 'Steadfast', 'Notch ▶', ({ m: A, lam, p, q, sc }) => {
        const sq = M => `[${M.flat().map(nm).join(', ').replace(/^([^,]+, [^,]+), /, '$1; ')}]`, N = [[A[0][0] - lam, A[0][1]], [A[1][0], A[1][1] - lam]], v = `⟨${nm(p)}, ${nm(q)}⟩`;
        return [`${sq(A)}, λ = ${nm(lam)}`, [sq(N), `${sq(N)}(${nm(p * sc)}, ${nm(q * sc)}) = (0, 0)`, ...(sc !== 1 ? [v] : []), `${sq(A)}(${nm(p)}, ${nm(q)}) = (${nm(lam * p)}, ${nm(lam * q)})`, v]];
      }, 'λ is notched off the diagonal, the top row turns to the arrow it sends to zero, and A only stretches that arrow'],
      ['linApprox', 'Lance on the Curve', 'Plant ▶', ({ f, a, fa, sl, h }) => {
        const g = (p, q) => q ? g(q, p % q) : Math.abs(p), F = (p, q = 1) => { const k = g(p, q) * (q < 0 ? -1 : 1); return [p / k, q / k]; };
        const add = (u, w) => F(u[0] * w[1] + w[0] * u[1], u[1] * w[1]), mul = (u, w) => F(u[0] * w[0], u[1] * w[1]);
        const sh = u => u[1] === 1 ? nm(u[0]) : `${nm(u[0])}/${u[1]}`, inB = u => u[1] === 1 && u[0] >= 0 ? sh(u) : `(${sh(u)})`;
        const x = add(a, h), step = mul(sl, h), fx = { '√x': `√${inB(x)}`, 'x²': `${inB(x)}²`, 'x³': `${inB(x)}³`, '∛x': `∛${inB(x)}` }[f];
        return [`${fx} ≈ ?`, [`f(${sh(a)}) = ${sh(fa)}`, `f′(${sh(a)}) = ${sh(sl)}`, `${sh(fa)} + ${inB(sl)} × ${inB(h)}`, `${sh(fa)} + ${inB(step)}`, sh(add(fa, step))]];
      }, 'the lance is planted where f is easy, aimed along the slope and ridden out to x'],
      ['nullSpace', 'Banish', 'Echo ▶', ({ a, b, k }) => {
        const box = `[${nm(a)}, ${nm(b)}; ${nm(k * a)}, ${nm(k * b)}]`;
        return [`${box} v = 0`, [box, `${box}(${nm(-b)}, ${nm(a)}) = (0, 0)`, `⟨${nm(-b)}, ${nm(a)}⟩`]];
      }, 'the bottom row echoes the top, and the top row turned a quarter is the arrow A banishes'],
      ['rankNullity', 'Balance Scale', 'Weigh ▶', ({ n, r }) => [`${n} columns, rank ${r}`, [`${n} = ${r} + ?`, `${n} − ${r} = ${n - r}`, String(n - r)]],
        'the columns are weighed, the rank carries the image and the rest balances into the null space'],
      ['meanValue', 'Parallel Lance', 'Chord ▶', ({ co, a, b, c }) => {
        const g = (p, q) => q ? g(q, p % q) : Math.abs(p), F = (p, q = 1) => { const k = g(p, q) * (q < 0 ? -1 : 1); return [p / k, q / k]; };
        const add = (u, w) => F(u[0] * w[1] + w[0] * u[1], u[1] * w[1]), mul = (u, w) => F(u[0] * w[0], u[1] * w[1]), div = (u, w) => F(u[0] * w[1], u[1] * w[0]), sub = (u, w) => add(u, mul(w, F(-1)));
        const sh = u => u[1] === 1 ? nm(u[0]) : `${nm(u[0])}/${u[1]}`, inB = u => u[1] === 1 && u[0] >= 0 ? sh(u) : `(${sh(u)})`;
        const term = (c, e, v, j) => { const body = e === 0 ? String(Math.abs(c)) : (Math.abs(c) === 1 ? '' : Math.abs(c)) + v + (e === 2 ? '²' : ''); return j ? ` ${c < 0 ? '−' : '+'} ${body}` : (c < 0 ? '−' : '') + body; };
        const f = x => add(add(mul(F(co.p), mul(x, x)), mul(F(co.q), x)), F(co.r)), fs = [[co.p, 2], [co.q, 1], [co.r, 0]].filter(([k]) => k).map(([k, e], j) => term(k, e, 'x', j)).join('');
        const fa = f(a), fb = f(b), m = div(sub(fb, fa), sub(b, a)), eqc = [[2 * co.p, 1], [co.q, 0]].filter(([k]) => k).map(([k, e], j) => term(k, e, 'c', j)).join('');
        return [`f(x) = ${fs} on [${sh(a)}, ${sh(b)}]`, [`(${sh(fb)} − ${inB(fa)})/(${sh(b)} − ${inB(a)})`, sh(m), `${eqc} = ${sh(m)}`, `c = ${sh(c)}`, sh(c)]];
      }, 'the chord is stretched end to end, and the lance laid where the tangent runs parallel to it'],
      ['radiusConv', 'Ward Circle', 'Ratio ▶', ({ a, b, c, term }) => {
        const g = (p, q) => q ? g(q, p % q) : Math.abs(p), f = g(b, c), ax = a > 0 ? `|x − ${a}|` : `|x + ${-a}|`, sh = (p, q) => q / g(p, q) === 1 ? String(p / g(p, q)) : `${p / g(p, q)}/${q / g(p, q)}`;
        return [`Σ ${term}`, [`${sh(b, c)}·${ax}`, `${ax} < ${sh(c, b)}`, sh(c, b)]];
      }, 'the ratio of terms settles, the ward keeps it under 1 and the radius is read off'],
      ['gramSchmidt', 'Hone', 'Reach ▶', ({ u, v }) => {
        const V = w => `⟨${w.map(nm).join(', ')}⟩`, dp = u[0] * v[0] + u[1] * v[1], nn = u[0] * u[0] + u[1] * u[1], k = dp / nn, pr = u.map(x => k * x), w = v.map((x, j) => x - pr[j]);
        return [`${V(v)} against ${V(u)}`, [`${nm(dp)}/? · ${V(u)}`, `${nm(dp)}/${nn} · ${V(u)}`, `${nm(k)} · ${V(u)}`, `${nm(k)} · ${V(u)} = ${V(pr)}`, `${V(v)} − ${V(pr)} = ${V(w)}`, V(w)]];
      }, 'u₂ leans along u₁, the shadow is measured and cast, then ground off to leave a square blade'],
      ['gradient', 'Compass', 'Slope in x ▶', ({ a, b, c, x0, y0 }) => {
        const Ln = (k, v) => k === 1 ? v : k === -1 ? '−' + v : nm(k) + v, Sg = (k, v) => ` ${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}${v}`;
        const fx = 2 * a * x0 + b * y0, fy = b * x0 + 2 * c * y0, dx = `${Ln(2 * a, 'x')}${Sg(b, 'y')}`, dy = `${Ln(b, 'x')}${Sg(2 * c, 'y')}`, G = (X, Y) => `∇f = ⟨${X}, ${Y}⟩`;
        return [`f = ${Ln(a, 'x²')}${Sg(b, 'xy')}${Sg(c, 'y²')} at (${nm(x0)}, ${nm(y0)})`, [G(dx, '?'), G(nm(fx), '?'), G(nm(fx), dy), G(nm(fx), nm(fy)), `⟨${nm(fx)}, ${nm(fy)}⟩`]];
      }, 'the slope in x is taken and plugged in, then the slope in y, and the two stack into the arrow uphill'],
      ['dirDeriv', 'Compass Duel', 'Compass ▶', ({ a, b, x0, y0, p, q, n }) => {
        const Ln = (k, v) => k === 1 ? v : k === -1 ? '−' + v : nm(k) + v, Sg = (k, v) => ` ${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}${v}`, gd = (x, y) => y ? gd(y, x % y) : Math.abs(x);
        const V = w => `⟨${w.map(nm).join(', ')}⟩`, fx = 2 * a * x0, fy = 2 * b * y0, dp = fx * p + fy * q, g = gd(dp, n), ans = n / g === 1 ? nm(dp / g) : `${nm(dp / g)}/${n / g}`;
        return [`f = ${Ln(a, 'x²')}${Sg(b, 'y²')} at (${nm(x0)}, ${nm(y0)}) toward ${V([p, q])}`, [`∇f = ${V([fx, fy])}`, `‖${V([p, q])}‖ = ${n}`, `${V([fx, fy])} · ${V([p, q])} = ${nm(dp)}`, `${nm(dp)}/${n}`, ans]];
      }, 'the compass is read, the path is measured, the two duel and the length tempers the blow'],
      ['inflection', 'Turning Bend', 'Strike ▶', ({ t }) => {
        const pw = ['', 'x', 'x²', 'x³'], term = (c, p) => `${Math.abs(c) === 1 && p ? '' : Math.abs(c)}${pw[p]}`;
        const Po = ts => ts.filter(([c]) => c !== 0).map(([c, p], j) => j ? ` ${c < 0 ? '−' : '+'} ${term(c, p)}` : `${c < 0 ? '−' : ''}${term(c, p)}`).join('');
        const [a, b, c] = t.map(x => x[0]), A = 6 * a, B2 = 2 * b, d2 = Po([[A, 1], [B2, 0]]);
        return [`f = ${Po(t)}`, [`f′ = ${Po([[3 * a, 2], [2 * b, 1], [c, 0]])}`, `f″ = ${d2}`, `${d2} = 0`, `${Po([[A, 1]])} = ${nm(-B2)}`, `x = ${nm(-B2 / A)}`]];
      }, 'two strikes bring down the bend f″, it is levelled at 0 and the root is where the curve turns'],
      ['optimisation', 'Summit Flag', 'Spread ▶', ({ fence, n }) => {
        const k = fence ? 2 : 1, v = fence ? 'y' : 'x', Q = fence ? 'A' : 'P', c = k === 1 ? '' : String(k), top = n / (2 * k), oth = n - k * top, best = top * oth;
        return [`${Q} = ${v}(${n} − ${c}${v})`, [`${Q} = ${n}${v} − ${c}${v}²`, `${Q}′ = ${n} − ${2 * k}${v}`, `${v} = ${top}`, `${Q} = ${oth} × ${top} = ${best}`, fence ? `${best} m²` : String(best)]];
      }, 'the quantity is spread out and struck, and the flag goes where its slope is level'],
      ['relatedRates', 'Linked Gears', 'Strike in time ▶', ({ ladder, x, y, L, v, r }) => {
        if (!ladder) return ['A = πr²', ['dA/dt = 2πr · dr/dt', `dA/dt = 2π·${r} · dr/dt`, `dA/dt = 2π·${r} · ${v}`, `dA/dt = ${2 * r * v}π`, `${2 * r * v}π cm²/s`]];
        const gd = (p, q) => q ? gd(q, p % q) : Math.abs(p), g = gd(x * v, y), ans = y / g === 1 ? nm(-x * v / g) : `${nm(-x * v / g)}/${y / g}`;
        return [`x² + y² = ${L * L}`, ['2x·x′ + 2y·y′ = 0', `y = √(${L * L} − ${x * x}) = ${y}`, 'y′ = −x·x′/y', `y′ = −${x}·${v}/${y}`, `${ans} m/s`]];
      }, 'the relation is struck in time, the instant goes in after, and the known rate turns the other gear'],
      ['growth', 'Rising Army', 'Factor ▶', ({ a, b, T, t, mn, q }) => {
        const gd = (x, y) => y ? gd(y, x % y) : Math.abs(x), F = (x, y = 1) => { const g = gd(x, y) * (y < 0 ? -1 : 1); return [x / g, y / g]; };
        const sh = u => u[1] === 1 ? nm(u[0]) : `${nm(u[0])}/${u[1]}`, inB = u => u[1] === 1 ? sh(u) : `(${sh(u)})`, r = F(b[0] * a[1], b[1] * a[0]);
        const m = mn % 2 ? (mn === 1 ? '1/2' : '3/2') : String(mn / 2), rm = mn % 2 ? (mn === 1 ? q : F(r[0] * q[0], r[1] * q[1])) : [r[0] ** (mn / 2), r[1] ** (mn / 2)];
        const A = F(a[0] * rm[0], a[1] * rm[1]), pow = mn === 1 ? inB(q) : mn === 3 ? `${inB(r)} × ${inB(q)}` : `${inB(r)}${'²³'[mn / 2 - 2]}`;
        return [`y(0) = ${sh(a)}, y(${T}) = ${sh(b)}`, [`r = ${sh(b)} ÷ ${sh(a)} = ${sh(r)}`, `${t} ÷ ${T} = ${m}`, `y(${t}) = ${sh(a)} × ${pow}`, sh(A)]];
      }, 'the factor over one stretch is read, the stretches are counted, and the factor is raised to rally the army'],
      ['logistic', 'Castle Wall', 'Fill ▶', ({ rs, K, P }) => {
        const gd = (x, y) => y ? gd(y, x % y) : Math.abs(x), F = (x, y = 1) => { const g = gd(x, y); return [x / g, y / g]; }, sh = u => u[1] === 1 ? String(u[0]) : `${u[0]}/${u[1]}`;
        const r = F(Math.round(+rs * 100), 100), fill = F(P, K), room = F(K - P, K), A = F(r[0] * P * room[0], r[1] * room[1]);
        return [`dP/dt = ${rs}P(1 − P/${K})`, [`${P}/${K} = ${sh(fill)}`, `1 − ${sh(fill)} = ${sh(room)}`, `dP/dt = ${rs} × ${P} × ${sh(room)}`, sh(A)]];
      }, 'the share of the wall filled is read, the room left is found, and the rise slows by that room'],
      ['byParts', 'Exchange of Arms', 'Strike ▶', ({ a }) => {
        const E = `e${'⁰¹²³⁴⁵⁶⁷⁸⁹'[a]}ˣ`;
        return [`∫ x${E} dx`, ['u = x, du = dx', `dv = ${E} dx, v = (1/${a})${E}`, `(1/${a})x${E} − ∫ (1/${a})${E} dx`, `∫ (1/${a})${E} dx = (1/${a * a})${E}`, `(1/${a})x${E} − (1/${a * a})${E} + C`]];
      }, 'x is struck to 1, the exponential is forged into v, the two trade places and the leftover integral is forged in turn'],
      ['partialFrac', 'Split Shield', 'Cover ▶', ({ N, a, b }) => {
        const pr = x => x < 0 ? `(${nm(x)})` : String(x), gd = (x, y) => y ? gd(y, x % y) : Math.abs(x), fx = r => `(x ${r < 0 ? '+' : '−'} ${Math.abs(r)})`;
        const g = gd(N, a - b) * (a - b < 0 ? -1 : 1), top = N / g, bot = (a - b) / g;
        return [`${N}/(${fx(a)}${fx(b)}) = A/${fx(a)} + B/${fx(b)}`, [`${N}/${fx(b)} = A + B·${fx(a)}/${fx(b)}`, `x = ${nm(a)}: A = ${N}/(${nm(a)} − ${pr(b)})`, `A = ${N}/${pr(a - b)}`, bot === 1 ? nm(top) : `${nm(top)}/${bot}`]];
      }, 'the factor is covered, x is set to its root so the other banner falls, and what is left is weighed'],
      ['improper', 'Endless Road', 'Forge ▶', ({ p }) => {
        const sp = n => [...String(n)].map(c => ({ '-': '⁻' })[c] || '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''), k = 1 - p;
        if (p === 1) return ['∫₁^∞ 1/x dx', ['∫₁^b 1/x dx = [ln x]₁^b', 'ln b − ln 1 = ln b', 'b → ∞: ln b → ∞', 'Diverges']];
        return [`∫₁^∞ 1/x${sp(p)} dx`, [`∫₁^b x${sp(-p)} dx = [x${sp(k)}/(−${p - 1})]₁^b`, p === 2 ? `1 − b${sp(k)}` : `(1/${p - 1})(1 − b${sp(k)})`, `b → ∞: b${sp(k)} → 0`, p === 2 ? '1' : `1/${p - 1}`]];
      }, 'the integral is forged to a far post b, both bounds fire, and b marches off to see if a wall stops the total'],
      ['volRev', 'Spinning Banner', 'Spin ▶', ({ n, b }) => {
        const SP = '⁰¹²³⁴⁵⁶⁷⁸⁹', gd = (x, y) => y ? gd(y, x % y) : Math.abs(x), p = 2 * n + 1, y = n === 1 ? 'x' : `x${SP[n]}`, top = b ** p, g = gd(top, p);
        return [`y = ${y} on [0, ${b}]`, [n === 1 ? 'πy² = πx²' : `πy² = π(${y})² = πx${SP[2 * n]}`, `π∫₀^${b} x${SP[2 * n]} dx = π[x${SP[p]}/${p}]₀^${b}`, `π × ${b}${SP[p]}/${p} = π × ${top}/${p}`, p / g === 1 ? `${top / g}π` : `${top / g}/${p / g}π`]];
      }, 'the curve spins round the axis, each slice leaves a disc of area πy², and the discs are forged into one volume'],
      ['riemannToInt', 'Shield Tiles', 'Width ▶', ({ k }) => {
        const P = k === 1 ? '' : '⁰¹²³⁴'[k];
        return [`lim Σ (1/n)(i/n)${P}`, ['1/n → dx', 'i/n → x, from 0 to 1', `(i/n)${P} → x${P}`, `∫₀¹ x${P} dx`]];
      }, 'each tile is read as a width, a place and a height, and as n grows the tiles melt into an integral'],
      ['doubleInt', 'Two Sweeps', 'Sweep y ▶', ({ m, n, a, b }) => {
        const SP = '⁰¹²³⁴', gd = (x, y) => y ? gd(y, x % y) : Math.abs(x), sh = (x, y) => { const g = gd(x, y); return y / g === 1 ? String(x / g) : `${x / g}/${y / g}`; };
        const inB = (x, y) => sh(x, y).includes('/') ? `(${sh(x, y)})` : sh(x, y), pw = (v, p) => p === 0 ? '' : v + (p === 1 ? '' : SP[p]), A = a ** (m + 1), B = b ** (n + 1);
        const sw = (v, lim, k, N) => k === 0 ? `∫₀^${lim} 1 d${v} = ${lim}` : `∫₀^${lim} ${pw(v, k)} d${v} = ${lim}${SP[k + 1]}/${k + 1} = ${sh(N, k + 1)}`;
        return [`∫₀^${a} ∫₀^${b} ${(pw('x', m) + pw('y', n)) || '1'} dy dx`, [sw('y', b, n, B), sw('x', a, m, A), `${inB(B, n + 1)} × ${inB(A, m + 1)}`, sh(A * B, (m + 1) * (n + 1))]];
      }, 'the first sweep runs across y, the second stacks the strips along x, and the two multiply'],
      ['taylor', 'Portrait', 'Value ▶', ({ k, fn }) => {
        const K = k * k, kx = `${k}x`, c = K % 2 ? `(${K}/2)` : String(K / 2), [v0, v1, v2] = fn === 'exp' ? [1, k, K] : fn === 'cos' ? [1, 0, -K] : [0, k, -K];
        const NM = fn === 'exp' ? `e${'⁰¹²³'[k]}ˣ` : fn === 'cos' ? `cos(${kx})` : `ln(1 + ${kx})`, A = fn === 'exp' ? `1 + ${kx} + ${c}x²` : fn === 'cos' ? `1 − ${c}x²` : `${kx} − ${c}x²`;
        return [`${NM} near 0`, [`f(0) = ${v0}`, `f′(0) = ${v1}`, `f″(0)/2! = ${nm(v2)}/2`, A]];
      }, 'the value, the slope and the bend at 0 each add a stroke, and the portrait hugs the curve'],
      ['newton', 'Tangent Arrow', 'Height ▶', ({ pw, p, k, x0 }) => {
        const fs = `x${pw === 2 ? '²' : '³'}${p ? ` + ${p === 1 ? '' : p}x` : ''} − ${k}`, fv = x0 ** pw + p * x0 - k, sv = pw * x0 ** (pw - 1) + p;
        const t = x0 * sv - fv, g = (function gg(a, c) { return c ? gg(c, a % c) : Math.abs(a); })(t, sv), T = t / g, B = sv / g;
        return [`f(x) = ${fs},  x₀ = ${x0}`, [`f(${x0}) = ${nm(fv)}`, `f′(${x0}) = ${sv}`, `x₁ = ${x0} − ${fv < 0 ? `(${nm(fv)})` : fv}/${sv}`, B === 1 ? nm(T) : `${nm(T)}/${B}`]];
      }, 'the height at x₀ and the slope there aim the arrow, and it lands where the tangent meets the axis'],
      ['implicitDiff', 'Masked Rider', 'Strike x ▶', ({ a, b, c }) => {
        const cf = n => n === 1 ? '' : String(n);
        const gr = (p, q) => q ? gr(q, p % q) : p, G = gr(a, b);
        return [`${cf(a)}x² + ${cf(b)}y² = ${c}`, [`d/dx ${cf(a)}x² = ${2 * a}x`, `d/dx ${cf(b)}y² = ${2 * b}y·dy/dx`, `dy/dx = −${2 * a}x/${2 * b}y`, `−${cf(a / G)}x/${cf(b / G)}y`]];
      }, 'the x² is struck, the y² is unmasked as 2by·dy/dx by the chain rule, and dy/dx is solved for'],
      ['trapezoid', 'Pavilions', 'Width ▶', ({ c, k, p, n, h, a }) => {
        const fs = `${c === 1 ? '' : c}x${p === 2 ? '²' : '³'}${k ? ` + ${k}` : ''}`, fw = k ? `(${fs})` : fs, bt = a * h[1] + n * h[0], g = (function gg(x, y) { return y ? gg(y, x % y) : x; })(bt, h[1]);
        const b = h[1] / g === 1 ? String(bt / g) : `${bt / g}/${h[1] / g}`, hs = h[1] === 1 ? String(h[0]) : `${h[0]}/${h[1]}`;
        return [`∫${'₀₁₂'[a]}^${b.includes('/') ? `(${b})` : b} ${fw} dx,  n = ${n}`, [`h = (${b} − ${a})/${n} = ${hs}`]];
      }, 'the strips are measured, the posts stand at their heights, and the roofs average them, inside posts counted twice'],
      ['simpson', 'Stone Arches', 'Width ▶', ({ ys, h, a }) => {
        const n = ys.length - 1, gd = (x, y) => y ? gd(y, x % y) : x, fr = (x, y) => { const g = gd(x, y); return y / g === 1 ? String(x / g) : `${x / g}/${y / g}`; }, b = fr(a * h[1] + n * h[0], h[1]);
        return [`∫${'₀₁₂'[a]}^${b.includes('/') ? `(${b})` : b} f(x) dx,  n = ${n}`, [`h = (${b} − ${a})/${n} = ${fr(h[0], h[1])}`, ys.map((_, j) => j === 0 || j === n ? 1 : j % 2 ? 4 : 2).join(', ')]];
      }, 'the strips are measured, then each arch weighs its keystone 4, its shared joints 2 and the ends 1'],
      ['separable', 'Parted Ranks', 'Part ▶', ({ k, m, Y0 }) => {
        const POW = ['', '', '²', '³', '⁴'], xp = e => e === 0 ? '' : 'x' + POW[e], kc = k === 1 ? '' : k === -1 ? '−' : nm(k), y0 = Y0[1] === 1 ? nm(Y0[0]) : `${nm(Y0[0])}/${Y0[1]}`;
        return [`y′ = ${kc}${xp(m)}y²,  y(0) = ${y0}`, [`dy/y² = ${m === 0 ? nm(k) : kc + xp(m)} dx`]];
      }, 'the y camp and the x camp part, each integrates its own, and y(0) fixes the constant'],
      ['logDiff', 'Unchained Power', 'Take ln ▶', ({ k }) => {
        const kc = k === 1 ? '' : String(k), X = `x${k === 1 ? '' : '¹²³'[k - 1]}ˣ`;
        return [`y = ${X}`, [`ln y = ${kc}x ln(x)`, `y′/y = ${kc}(ln(x) + 1)`, `y′ = y·${kc}(ln(x) + 1)`, `${kc}${X}(ln(x) + 1)`]];
      }, 'ln brings the exponent down, both sides are differentiated, and y is multiplied back in'],
      ['detRules', 'Royal Decree', 'Scalar ▶', ({ n, k, fs }) => {
        const SP = { 2: '²', 3: '³' }, P = v => v < 0 ? `(${nm(v)})` : nm(v), expr = (k === -1 ? '−' : nm(k)) + fs.map(f => f.M + (f.t ? 'ᵀ' : '') + (f.p === -1 ? '⁻¹' : SP[f.p] || '')).join('');
        return [`det(${expr}),  ${n}×${n}`, [`${P(k)}${SP[n]} = ${nm(k ** n)}`]];
      }, 'the scalar leaves once per row, each factor gives up its determinant by its rule, and the decree multiplies them'],
      ['invTrigDeriv', 'Crescent Arc', 'Draw out u ▶', ({ k, fn }) => {
        return [`d/dx ${{ asin: 'arcsin', acos: 'arccos', atan: 'arctan' }[fn]}(${k}x)`, [`u = ${k}x,  u′ = ${k}`, { asin: 'u′/√(1 − u²)', acos: '−u′/√(1 − u²)', atan: 'u′/(1 + u²)' }[fn], `u² = (${k}x)² = ${k * k}x²`]];
      }, 'the inner u is drawn out, the arc names its own rule, and u is squared into its place'],
      ['paramDeriv', 'Twin Reins', 'Rein x ▶', ({ X, Y }) => {
        const P = terms => terms.filter(([c]) => c).map(([c, p], j) => `${c < 0 ? (j ? ' − ' : '−') : j ? ' + ' : ''}${Math.abs(c) === 1 && p ? '' : Math.abs(c)}${p ? 't' + (p > 1 ? '¹²³⁴'[p - 1] : '') : ''}`).join('') || '0';
        const D = terms => terms.filter(([, p]) => p > 0).map(([c, p]) => [c * p, p - 1]);
        return [`x = ${P(X)},  y = ${P(Y)}`, [`dx/dt = ${P(D(X))}`, `dy/dt = ${P(D(Y))}`]];
      }, 'x and y each ride on t, both reins are pulled to their rates, and dy/dx is the y rate over the x rate'],
      ['tangentPlane', 'Shield on the Hill', 'Rest ▶', ({ a, b, x0, y0 }) => {
        const ab = v => Math.abs(v) === 1 ? '' : Math.abs(v);
        return [`f(x, y) = ${a < 0 ? '−' : ''}${ab(a)}x² ${b < 0 ? '−' : '+'} ${ab(b)}y²`, [`f(${nm(x0)}, ${nm(y0)}) = ${nm(a * x0 * x0 + b * y0 * y0)}`, `f_x = ${nm(2 * a)}x = ${nm(2 * a * x0)}`, `f_y = ${nm(2 * b)}y = ${nm(2 * b * y0)}`]];
      }, 'the shield rests at the surface height, tilts with f_x and with f_y, and lies flat as the tangent plane'],
      ['chainMulti', 'Two Roads', 'Ride x ▶', ({ m, n, pp, qq }) => {
        const SP = '⁰¹²³⁴⁵⁶⁷⁸⁹', up = k => String(k).split('').map(c => SP[c]).join(''), pw = (v, p) => p === 0 ? '' : v + (p === 1 ? '' : up(p));
        const mono = (c, px, py) => ((c === 1 && (px || py)) ? '' : String(c)) + pw('x', px) + pw('y', py) || '1', tp = (c, p) => p === 0 ? String(c) : (c === 1 ? '' : String(c)) + pw('t', p), K = m * pp + n * qq;
        return [`z = ${mono(1, m, n)},  x = ${tp(1, pp)},  y = ${tp(1, qq)}`, [`(∂z/∂x)(dx/dt) = ${mono(m, m - 1, n)}·${tp(pp, pp - 1)} = ${tp(m * pp, K - 1)}`, `(∂z/∂y)(dy/dt) = ${mono(n, m, n - 1)}·${tp(qq, qq - 1)} = ${tp(n * qq, K - 1)}`, `${tp(m * pp, K - 1)} + ${tp(n * qq, K - 1)}`]];
      }, 'each road from t to z is ridden, its partial times its rate, and the two shares are added'],
      ['quadForm', 'The Volley', 'Diagonal ▶', ({ A, x }) => {
        const P = v => v < 0 ? `(${nm(v)})` : nm(v), dg = x.reduce((t, v, r) => t + A[r][r] * v * v, 0);
        return [`Q = ½ xᵀAx,  x = ⟨${x.map(nm).join(', ')}⟩`, [`${x.map((v, r) => `${P(A[r][r])}·${P(v)}²`).join(' + ')} = ${nm(dg)}`]];
      }, 'the diagonal looses at each square, every pair looses twice, and Q keeps half of the volley'],
      ['linODE', 'Settling Steed', 'Rest ▶', ({ a, b, c, y0 }) => {
        const co = v => v === 1 ? '' : String(v);
        return [`${co(a)}y′ + ${co(b)}y = ${nm(c)},  y(0) = ${nm(y0)}`, [`y′ = 0:  ${co(b)}y = ${nm(c)}`]];
      }, 'the steed comes to rest where y′ = 0, every path fades to that rest, and y(0) fixes how far off it began'],
      ['lagrange', 'Aligned Banners', 'Align ▶', ({ a, b, p, q, s }) => {
        const co = v => v === 1 ? '' : String(v), ab = v => Math.abs(v) === 1 ? '' : Math.abs(v);
        return [`f = ${co(a)}x² + ${co(b)}y²  on  ${p < 0 ? '−' : ''}${ab(p)}x ${q < 0 ? '−' : '+'} ${ab(q)}y = ${nm(s)}`, [`(${2 * a}x, ${2 * b}y) = λ(${nm(p)}, ${nm(q)})`]];
      }, 'the two gradients are aligned, x and y are read in λ, and the line fixes λ'],
      ['changeBasis', 'New Colours', 'Two rows ▶', ({ p, q, r, s, v }) => {
        const eq = (x, y, t) => [[x, 'c₁'], [y, 'c₂']].filter(([z]) => z).map(([z, c], j) => `${z < 0 ? (j ? ' − ' : '−') : j ? ' + ' : ''}${Math.abs(z) === 1 ? '' : Math.abs(z)}${c}`).join('').replace(/^ \+ /, '').replace(/^ − /, '−') + ` = ${nm(t)}`;
        return [`(${nm(v[0])}, ${nm(v[1])}) = c₁(${nm(p)}, ${nm(q)}) + c₂(${nm(r)}, ${nm(s)})`, [`${eq(p, r, v[0])},  ${eq(q, s, v[1])}`]];
      }, 'v is dressed in the basis, one equation per row, and v is swapped into the column whose weight is asked'],
      ['leastSq', 'The Fair Line', 'Tally ▶', ({ P }) => {
        const t = f => P.reduce((a, p) => a + f(p), 0);
        return [P.map(([x, y]) => `(${x}, ${nm(y)})`).join('  '), [`n = ${P.length},  Σx = ${t(p => p[0])},  Σy = ${nm(t(p => p[1]))},  Σxy = ${nm(t(([x, y]) => x * y))},  Σx² = ${t(([x]) => x * x)}`]];
      }, 'the sums are tallied, the slope is weighed from them, and for c the line is hung through the middle point'],
      ['diagonalisable', 'Two Keys', 'Trace ▶', ({ m }) => [`[${nm(m[0][0])}, ${nm(m[0][1])}; ${nm(m[1][0])}, ${nm(m[1][1])}]`, [`trace = ${nm(m[0][0] + m[1][1])},  det = ${nm(m[0][0] * m[1][1] - m[0][1] * m[1][0])}`]],
        'trace and determinant give the discriminant, a repeated root is tested on A − λI, and two keys open it'],
      ['colSpace', 'True Directions', st => ['Ride ▶', 'Cross ▶', 'Determinant ▶'][st.r - 1], ({ A }) => [A.map((x, i) => `r${'₁₂₃'[i]} = (${x.map(nm).join(', ')})`).join(',  '), []],
        'the rows are ridden one by one, a follower adds no direction, and the count of true directions is the dimension'],
      ['transMatrix', 'Two Heralds', 'Send î ▶', ({ m, nm: name }) => [name.replace(/^a /, 'A '), [`î = (1, 0) → (${nm(m[0][0])}, ${nm(m[1][0])})`, `î → (${nm(m[0][0])}, ${nm(m[1][0])}),  ĵ = (0, 1) → (${nm(m[0][1])}, ${nm(m[1][1])})`]],
        'î rides to where the move sends it, ĵ follows, and the two posts stand side by side as the columns'],
      ['arcLength', 'The Long Walk', 'Slope ▶', ({ fs, a, b }) => [`y = ${fs},  ${a[1] === 1 ? nm(a[0]) : `${nm(a[0])}/${a[1]}`} ≤ x ≤ ${b[1] === 1 ? nm(b[0]) : `${nm(b[0])}/${b[1]}`}`, []],
        'the slope is struck, each step is found √(1 + f′²) times its run, and the steps are forged together from a to b'],
      ['solve2', 'Matched Ranks', 'Match ▶', ({ a, b, c, e, p, q }) => {
        const tx = (k, v) => `${k === 1 ? '' : k === -1 ? '−' : nm(k)}${v}`, row = (u, v, w) => `${tx(u, 'x')} ${v < 0 ? '−' : '+'} ${Math.abs(v) === 1 ? '' : Math.abs(v)}y = ${nm(w)}`;
        return [`${row(a, b, p)},  ${row(c, e, q)}`, []];
      }, 'the x ranks are matched and clash away, y stands alone, and y is carried back for x'],
      ['rank', 'Two Riders', 'Cross ▶', ({ c1, c2 }) => [`col 1 = (${nm(c1[0])}, ${nm(c1[1])}),  col 2 = (${nm(c2[0])}, ${nm(c2[1])})`, []],
        'the columns ride out, the blades cross to weigh the parallelogram they span, and a flat one shows a follower'],
      ['critical', 'Level Ground', 'The 3 ▶', ({ a, b }) => {
        const br = r => `(x ${r < 0 ? '+' : '−'} ${Math.abs(r)})`;
        return [`f′(x) = 3${br(a)}${br(b)}`, ['3 ≠ 0', `${br(a).slice(1, -1)} = 0,  x = ${nm(a)}`]];
      }, 'the 3 never falls, and each bracket falls at its own x, where the ground lies level'],
      ['area', 'The Third Field', 'Raise ▶', ({ a }) => [`∫₀${'⁰¹²³⁴⁵⁶⁷⁸⁹'[a]} x² dx`, ['F(x) = x³/3', `F(${a}) − F(0) = ${a}³/3 − 0`]],
        'the power climbs and is shared out, the far edge is weighed against the near, and the cube falls into thirds'],
      ['inv2', 'Sound the Retreat', 'Weigh ▶', ({ m: [[a, b], [c, d]], det }) => {
        const P = v => v < 0 ? `(${nm(v)})` : nm(v);
        return [`[${nm(a)}, ${nm(b)}; ${nm(c)}, ${nm(d)}]⁻¹`, [`det = ${P(a)}·${P(d)} − ${P(b)}·${P(c)} = ${nm(det)}`, `[${nm(d)}, ${nm(b)}; ${nm(c)}, ${nm(a)}]`]];
      }, 'the matrix is weighed, its diagonal trades places, the other two turn about, and the ranks are divided by the weight'],
      ['eigen2', 'Diagonal Watch', 'Take λ off ▶', ({ l1, l2, b }) => {
        const f = l => `(${nm(l)} − λ)`;
        return [`[${nm(l1)}, ${b}; 0, ${nm(l2)}]`, [`det(A − λI) = ${f(l1)}${f(l2)} − ${b}·0`, `${f(l1)}${f(l2)} = 0`]];
      }, 'λ comes off each diagonal guard, the entry above meets a 0 and falls, and each guard stands at its own λ'],
      ['partial', 'Frozen Rider', 'Freeze y ▶', ({ a, c }) => {
        const sg = c < 0 ? '−' : '+', L = v => (Math.abs(c) === 1 ? '' : Math.abs(c)) + v;
        return [`f(x, y) = ${a}x²y ${sg} ${L('xy³')}`, [`(${a}y)·x² ${sg} (${L('y³')})·x`, `${a}x²y → ${2 * a}xy`]];
      }, 'y is frozen into a number, the 2 strikes x² into 2x, and the lone x falls to 1 while the frozen y rides through']]) {
      const st = await t.ev(topic => {
        Battle.answered = false; Battle.lesson = null; Battle.rite = null;
        const q = buildQuestion(topic, 1);
        Battle.cur = q; Battle.renderStep(); Battle.answer(null, q.a);
        return q.strike;
      }, topic);
      await sleep(300);
      const [label, seen] = expect(st);
      const hd = await t.ev(() => ({ head: (document.querySelector('#strike .skTop') || {}).textContent || '', go: (document.getElementById('skGo') || {}).textContent,
        label: document.getElementById('skStage').getAttribute('aria-label') }));
      t.ok(`${topic} plays as ${head}`, hd.head.includes(head) && hd.go === (typeof go === 'function' ? go(st) : go) && hd.label === label, JSON.stringify(hd));
      const got = [];
      for (let i = 1; i <= seen.length; i++) {
        await tap(t); await sleep(60);
        await t.ev(() => { if (Strike.run.busy) document.getElementById('skGo').click(); });
        for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
        got.push(await t.ev(() => document.getElementById('skStage').getAttribute('aria-label')));
      }
      t.eq(name, got, seen);
      await t.ev(() => document.getElementById('contBtn').click());
      await sleep(700);
    }

    // f″: the Exponent Strike plays through f, f′ stands, and every term is struck again
    const dbl = await t.ev(() => {
      Battle.answered = false; Battle.lesson = null; Battle.rite = null;
      const q = buildQuestion('secondDeriv', 1);
      Battle.cur = q; Battle.renderStep(); Battle.answer(null, q.a);
      return { head: (document.querySelector('#strike .skTop') || {}).textContent || '', acts: (Strike.run || { B: [] }).B.map(b => b.act), a: q.a.replace(/<[^>]+>/g, '') };
    });
    await sleep(300);
    t.ok('a second derivative plays as the Double Strike', dbl.head.includes('Double Strike') && dbl.acts.filter(x => x === 'again').length === 1 && dbl.acts[dbl.acts.length - 1] === 'blow', JSON.stringify(dbl));
    const dblSeen = [];
    for (let i = 1; i < dbl.acts.length; i++) {
      await tap(t); await sleep(60);
      await t.ev(() => { if (Strike.run.busy) document.getElementById('skGo').click(); });
      for (let w = 0; w < 30 && await t.ev(() => Strike.run.busy); w++) await sleep(100);
      dblSeen.push(await t.ev(() => ({ label: document.getElementById('skStage').getAttribute('aria-label'), cap: document.getElementById('skCap').textContent })));
    }
    const again = dblSeen[dbl.acts.indexOf('again') - 1] || {};
    t.ok('f′ stands before the second strike, and the blow lands f″', again.cap === 'f′ stands. Strike again.' && !/x⁴/.test(again.label) && (dblSeen[dblSeen.length - 1] || {}).label === dbl.a, JSON.stringify(dblSeen));
    await t.ev(() => document.getElementById('contBtn').click());
    await sleep(700);

    const other = await t.ev(() => {
      Battle.answered = false; Battle.lesson = null; Battle.rite = null;
      // every topic ends in a strike now, so one is taken off to see the sentence stay
      const q = buildQuestion('rank', 1); delete q.strike;
      Battle.cur = q; Battle.renderStep();
      Battle.answer(null, Battle.cur.a);
      return { strike: !!document.getElementById('strike'), run: Strike.run, ex: [...document.querySelectorAll('#explain > div')].some(d => d.textContent.length > 30 && !d.className) };
    });
    t.ok('a riddle with no strike keeps its sentence and plays none', !other.strike && other.run === null && other.ex, JSON.stringify(other));

    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
