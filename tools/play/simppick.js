/* Which estimate? The Simpson workshop's second mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a quartic, its strips and their heights shown and
 * four numbers offered; a wrong pick is shut, named as the slip it is and
 * checked on f(x) = 1, x or x², or on h, or shown to be the exact area; the
 * right pick counts, toasts, works S through and deals a new curve, and a
 * first try is counted apart. Every button is named, the hands-on workshop
 * steps aside and comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('spqRead').innerText.replace(/\s+/g, ' ').trim());
const kinds = t => t.ev(() => SimpPick.round.opts.map(o => o.k));
const opt = (t, i) => t.ev(i => document.querySelectorAll('#spqPick button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#spwTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const SV = '\\d+(?:/\\d+)?';
const AWAY = ['spwSets', 'spwFig', 'spwMoveRow', 'spwRead', 'spwGoalPanel'];

module.exports = {
  name: 'simppick',
  title: 'Which estimate? · pick Simpson\'s S',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Talfryn');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the Simpson workshop can be turned round', await t.ev(() =>
      /Then turn it round: see a quartic, its strips and their heights, and pick which of four numbers is S\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeSimp');
    t.eq('the Simpson workshop opens', await t.screen(), 's-simpson');
    t.eq('cutting by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(5150));
    await t.tapText(/Which estimate\?/);
    t.eq('which estimate is now the pressed mode', await pressed(t), 'false,true,false,false');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('the curves, the figure, the strip buttons, the readout and the goals step aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('spqBox').innerText)).startsWith(
      'Cut [a, b] into an even number n of strips of width h = (b − a)/n. S = h/3 ×'));
    const q = await t.ev(() => document.getElementById('spqQ').innerText.replace(/\s+/g, ' ').trim());
    t.ok('the curve, the interval and the strips are shown', new RegExp(`^f\\(x\\) = \\d?x⁴(?: \\+ \\d)? on \\[[01], [12]\\], n = [24], h = (1/2|1)$`).test(q), q);
    const hs = await t.ev(() => document.getElementById('spqH').innerText.replace(/\s+/g, ' ').trim());
    t.ok('and the heights laid out under it', new RegExp(`^x: ${SV}(, ${SV})+ f\\(x\\): ${SV}(, ${SV})+$`).test(hs), hs);
    const labels = await t.ev(() => [...document.querySelectorAll('#spqPick button')].map(b => b.getAttribute('aria-label')));
    t.eq('four numbers are offered', labels.length, 4);
    t.ok('each is named by its number', labels.every((l, i) => new RegExp(`^${'ABCD'[i]}: ${SV}$`).test(l)), labels.join(' | '));
    t.eq('nothing is picked yet', await read(t), '0 picked this visit, 0 on the first try.');

    // --- two wrong picks, each named and checked ---
    let k = await kinds(t);
    const wrong = [0, 1, 2, 3].filter(i => k[i] !== 'right').slice(0, 2);
    for (const w of wrong) {
      await opt(t, w);
      const r = await read(t), L = 'ABCD'[w];
      t.ok(`a wrong pick (${k[w]}) is named as its slip`, new RegExp(`^${L} (weighs the heights the wrong way round|weighs every inside height 4|multiplies by h/2 where the rule has h/3|multiplies by h and leaves out the 3|is the trapezoid estimate|is the left-hand sum|fits one parabola across the whole of|is the exact integral)`).test(r), r);
      t.ok('and checked', new RegExp(`(Check ${L}'s rule on f\\(x\\) = (1|x|x²), whose area from [01] to [12] is .+: it gives .+ = ${SV}, not ${SV}\\.|Check h: n = 4 strips .+ where ${L} has one ${SV} wide\\.|Check what ${L} is: \\[.+\\] from [01] to [12], the area itself\\.)`).test(r), r);
      t.ok('and that number is shut and told as not S', await t.ev(i => { const b = document.querySelectorAll('#spqPick button')[i];
        return b.disabled && /\. Not S$/.test(b.getAttribute('aria-label')); }, w));
      t.ok('a miss is not counted as picked', /0 picked this visit, 0 on the first try\.$/.test(r), r);
    }

    // --- the right pick, after two misses ---
    const ri = k.indexOf('right');
    const s0 = await t.ev(() => JSON.stringify(SimpPick.round.S));
    await opt(t, ri);
    let r = await read(t);
    t.ok('the right pick works S through', new RegExp(`^That was it: S = \\(?${SV}\\)? × \\(${SV}( \\+ [42] × \\(?${SV}\\)?)+ \\+ ${SV}\\) = ${SV}\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 picked this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ ${'ABCD'[ri]} is S, picked in 3 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new curve with all four open', await t.ev(() => [...document.querySelectorAll('#spqPick button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(SimpPick.round.S)) !== s0);

    // --- straight to the right one ---
    k = await kinds(t);
    await opt(t, k.indexOf('right'));
    t.ok('a first try is counted as one', /2 picked this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) { k = await kinds(t); await opt(t, k.indexOf('right')); }
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      const i = SimpPick.round.opts.findIndex(o => o.k === 'right');
      document.querySelectorAll('#spqPick button')[i].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth pick brings a banner', banners.join(), 'PARABOLA TALLIER / 5 estimates made');

    // --- every button is named, it fits, and the workshop comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#spwTab button, #spqPick button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Cut by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('the hand workshop comes back, with its curves, figure, strip buttons, readout and goals', back);
    t.ok('and the four numbers are put away', await t.ev(() => !document.getElementById('spqPick')));
    t.ok('which estimate changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Simp.tab = 'hand'; UI.go('s-title'); });
  }
};
