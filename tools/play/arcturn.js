/* Longer or shorter? The arc length workshop's third mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and
 * play it through its buttons: four curves y = xᵖ/d, each on a stretch and
 * each with an integral claimed as its length, and the rule stated first;
 * each claim is called longer than the curve, exact, or shorter, and the
 * check stays shut until all four are called; a check with a slip rings
 * just that pane and weighs the two integrands at the middle of the
 * stretch; fixing it and checking again draws √(1 + f′²) in blue and the
 * claim's integrand in green, with both lengths written in; first checks
 * are counted and the goals found with toasts and a banner. Every button is
 * named, laying chords by hand steps aside and comes back, it fits a phone,
 * and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('aclRead').innerText.replace(/\s+/g, ' ').trim());
const found = t => t.ev(() => [...document.querySelectorAll('#aclGoals .wsGoal.done')].map(g => g.dataset.goal).sort());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const pressed = t => t.ev(() => [...document.querySelectorAll('#arcwTab button')].map(b => b.getAttribute('aria-pressed')).join());
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const check = t => t.ev(() => document.getElementById('aclCheck').click());
const next = t => t.ev(() => document.getElementById('aclNext').click());
// tap the named button for each claim, the way a player would: L longer, E exact, S shorter
const NAME = { L: 'the claim is longer', E: 'the claim is exact', S: 'the claim is shorter' };
const callAs = (t, calls) => t.ev(([calls, NAME]) => {
  calls.split('').forEach((c, i) => { if (c !== '.') document.querySelector(`#aclStops button[aria-label="${'ABCD'[i]}: ${NAME[c]}"]`).click(); });
}, [calls, NAME]);
const texts = (t, k) => t.ev(k => [...document.querySelectorAll(`#aclFig [data-k="${k}"]`)].map(x => x.textContent).join(' | '), k);
const AWAY = ['arcwSets', 'arcwFig', 'arcwMoveRow', 'arcwRead', 'arcwGoalPanel'];
// each round called right, in the order the rounds come round
const ANS = ['ESLS', 'LSLE', 'LLES', 'SLSE'];

module.exports = {
  name: 'arcturn',
  title: 'Longer or shorter? · call whether an integral claimed as a curve’s length is longer than the curve, exact, or shorter',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Gareth');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says each claim can be called', await t.ev(() =>
      /Or call it: see four curves, each with an integral claimed as its length, and say whether each claim is longer than the curve, exact, or shorter\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeArcLen');
    t.eq('the arc length workshop opens', await t.screen(), 's-arclen');
    await t.tapText(/Longer or shorter\?/);
    t.eq('longer or shorter is now the pressed mode', await pressed(t), 'false,false,true,false');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('laying chords by hand steps aside', away);

    // --- the first round, before anything is called ---
    t.ok('the task is stated', (await t.ev(() => document.getElementById('alqBox').innerText)).startsWith('Round 1 of 6: four curves, each with an integral claimed as its length. Is each claim longer than the curve, exact, or shorter?'));
    let r = await read(t);
    t.ok('the rule comes before anything is called', r.startsWith('A curve’s length is ∫ √(1 + f′(x)²) dx: each small step runs dx and rises f′(x) dx'), r);
    t.ok('nothing is called yet', /0 of 4 called\./.test(r), r);
    t.eq('four panes are lettered and written with the curve, its stretch and the claim', await t.ev(() =>
      [...document.querySelectorAll('#aclFig text[font-size="14"]')].map(x => x.textContent).join('')) + ' ' + await texts(t, 'given') + ' ' + await texts(t, 'at'),
      'ABCD y = x²/4 on [0, 2] | y = x² on [1, 2] | y = x³/3 on [0, 1] | y = x²/2 on [0, 2] ' +
      'L = ∫₀² √(1 + (x/2)²) dx | L = ∫₁² √(1 + 2x) dx | L = ∫₀¹ (1 + (x²)²) dx | L = ∫₀² √(1 + (x²/2)²) dx');
    t.eq('each curve is drawn', await t.ev(() => document.querySelectorAll('#aclFig [data-k="curve"]').length), 4);
    t.ok('nothing gives the answer away', await t.ev(() => !document.querySelector('#aclFig [data-k="len"], #aclFig [data-k="claim"], #aclFig [data-k="val"], #aclFig [data-k="longer"], #aclFig [data-k="exact"], #aclFig [data-k="shorter"]')));
    t.ok('the check is shut until all four are called', await t.ev(() => { const b = document.getElementById('aclCheck'); return b.disabled && b.getAttribute('aria-label') === 'Call all four to check them'; }));

    // --- a slip: B, which is shorter, called longer ---
    await callAs(t, 'ELLS');
    t.ok('the taps show as pressed', await t.ev(() => document.querySelector('#aclStops button[aria-label="B: the claim is longer"]').getAttribute('aria-pressed') === 'true'));
    t.ok('the check opens', await t.ev(() => !document.getElementById('aclCheck').disabled));
    await check(t);
    r = await read(t);
    t.ok('the slip is caught and the integrands weighed', r.startsWith('3 of 4 right. Fix the ones in red and check again. In B, f′(x) = 2x, and the claim’s integrand, √(1 + 2x), sits below √(1 + f′²) all along [1, 2]: at x = 1.5, 2.00 against 3.16, so the claim is shorter than the curve. You had it as longer.'), r);
    t.eq('only that pane is ringed', await t.ev(() => document.querySelectorAll('#aclFig [data-k="miss"]').length), 1);
    t.ok('the lengths are not given away', await t.ev(() => !document.querySelector('#aclFig [data-k="len"], #aclFig [data-k="val"]')));
    t.eq('nothing is found for a slip', await found(t), []);

    // --- fixed and checked again ---
    await callAs(t, '.S..');
    t.eq('changing the call clears its ring', await t.ev(() => document.querySelectorAll('#aclFig [data-k="miss"]').length), 0);
    await check(t);
    r = await read(t);
    t.ok('the calls are explained', r.startsWith('Yes: all four are called right. In A, √(1 + (x/2)²) is √(1 + f′²) with f′(x) = x/2: the length itself. In C, the root is gone: 1 + f′² is more than its own square root wherever f′ is not 0, so the claim runs longer. In B, f′ is not squared: f′(x) = 2x is at least 1 on [1, 2], and there f′ is less than f′², so √(1 + f′) runs shorter. In D, f is put in for f′: f(x) = x²/2 sits below f′(x) = x on [0, 2], so the claim runs shorter. Each curve’s length, then its claim: A 2.30 and 2.30, B 3.17 and 1.99, C 1.09 and 1.20, D 2.96 and 2.59.'), r);
    t.ok('a fix is not a first check', /0 called right on the first check this visit\.$/.test(r), r);
    t.eq('both integrands are drawn, the lengths written in, and each pane marked', await t.ev(() =>
      document.querySelectorAll('#aclFig [data-k="len"]').length + ' ' + document.querySelectorAll('#aclFig [data-k="claim"]').length + ' ' +
      document.querySelectorAll('#aclFig [data-k="curve"]').length + ' ' +
      [...document.querySelectorAll('#aclFig [data-k="val"]')].map(x => x.textContent).join(' | ') + ' ' +
      [...document.querySelectorAll('#aclFig [data-k="longer"], #aclFig [data-k="exact"], #aclFig [data-k="shorter"]')].map(c => c.dataset.k + ' ' + c.textContent).join()),
      '4 4 0 length 2.30, claim 2.30 | length 3.17, claim 1.99 | length 1.09, claim 1.20 | length 2.96, claim 2.59 exact = exact,shorter ▼ shorter,longer ▲ longer,shorter ▼ shorter');
    t.eq('the claim’s line sits on, below, above and below the length’s, as called', await t.ev(() => {
      const mid = k => [...document.querySelectorAll(`#aclFig [data-k="${k}"]`)].map(l => +l.getAttribute('points').split(' ')[20].split(',')[1]);
      const a = mid('len'), b = mid('claim');
      return a.map((y, i) => Math.abs(y - b[i]) < 0.02 ? 'on' : b[i] < y ? 'above' : 'below').join();
    }), 'on,below,above,below');
    t.ok('the calls are shut', await t.ev(() => [...document.querySelectorAll('#aclStops button')].every(b => b.disabled)));
    t.eq('the length itself, the root and a fix are found', await found(t), ['exact', 'fix', 'root']);
    t.ok('with a toast', /✓ The length itself · The root counts · A slip caught and fixed/.test(await toast(t)), await toast(t));

    // --- three first checks in a row ---
    const banners = [];
    for (let i = 1; i <= 3; i++) {
      await next(t);
      t.ok(`round ${i + 1} is dealt fresh`, (await t.ev(() => document.getElementById('alqBox').innerText)).startsWith(`Round ${i + 1} of 6:`) && /0 of 4 called\./.test(await read(t)));
      await callAs(t, ANS[i]);
      banners.push(...await t.ev(() => {
        const seen = [], real = Celebrate.banner;
        Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
        try { document.getElementById('aclCheck').click(); } finally { Celebrate.banner = real; }
        return seen;
      }));
      r = await read(t);
      if (i === 1) {
        t.ok('a gentle stretch makes √(1 + f′) longer', /In A, f′ is not squared: f′\(x\) = x\/3 is at most 1 on \[0, 2\], and there f′ is more than f′², so √\(1 \+ f′\) runs longer\./.test(r), r);
        t.ok('and the run and rise added run longer', /In C, 1 \+ f′ adds the run and the rise, and a right triangle’s two legs together are longer than its slanted side, so the claim runs longer\./.test(r), r);
      }
      if (i === 2) t.ok('f above f′ runs longer', /In A, f is put in for f′: f\(x\) = x²\/2 sits above f′\(x\) = x on \[2, 4\], so the claim runs longer\./.test(r), r);
    }
    t.ok('the run is counted', /3 called right on the first check this visit, 3 in a row\.$/.test(r), r);
    t.eq('every goal can be found with the buttons', await found(t), ['exact', 'fix', 'flip', 'legs', 'one', 'root', 'three']);
    t.eq('the last one found brings a banner', banners.join(), 'ARC MEASURER / every claim weighed');

    // --- named, fits, comes back ---
    await next(t);
    const unnamed = await t.ev(() => [...document.querySelectorAll('#arcwTab button, #aclStops button, #aclCheck')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    t.ok('the drawing is named for a screen reader', /^Four curves, each with an integral claimed as its length: A, y = x²\/8 on \[0, 2\], claimed L = ∫₀² √\(1 \+ x\/4\) dx; B, y = x³\/6 on \[1, 2\]/.test(await t.ev(() => document.querySelector('#aclFig svg').getAttribute('aria-label'))));
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));
    await t.tapText(/Lay chords by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('laying chords by hand comes back', back);
    t.ok('and the calls are put away', await t.ev(() => !document.getElementById('aclStops')));
    t.ok('calling changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { ArcLen.tab = 'hand'; UI.go('s-title'); });
  }
};
