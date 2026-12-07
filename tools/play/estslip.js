/* Find the slip. The tangent line workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: √x or ∛x to estimate near a perfect square or
 * cube a, and four numbered lines working the tangent's estimate: the height
 * f(a) with the step x − a, the slope rule, the slope at a, and L(x); a line
 * that holds is shut, told as holding and checked; the slip is found,
 * counted, toasted, named and put right with L(x) set just over the true
 * root, and a new estimate follows, and a first find is counted apart. Every
 * button is named, stepping by hand steps aside and comes back, it fits a
 * phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('tlsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => EstSlip.at(EstSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#tlsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#tlwTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['tlwSets', 'tlwFig', 'tlwMoveRow', 'tlwRead', 'tlwGoalPanel'];
const F = '−?\\d+(?:/\\d+)?';

module.exports = {
  name: 'estslip',
  title: 'Find the slip · the line where a tangent estimate goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Enora');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see an estimate worked out, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeTanLine');
    t.eq('the tangent line workshop opens', await t.screen(), 's-tanline');
    t.eq('stepping by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('stepping by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('tlqBox').innerText)).startsWith(
      'L(x) = f(a) + f′(a)(x − a) is worked line by line: the height f(a) and the step x − a,'));
    t.ok('the estimate asked for is shown', /^Estimate [√∛]\d+ with the tangent at a = \d+$/.test(
      await t.ev(() => document.getElementById('tlsQ').innerText.trim())));
    const labels = await t.ev(() => [...document.querySelectorAll('#tlsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      /^Line 1: f\(a\) = [√∛]\d+ = \d+, and the step is x − a = \d+ − \d+ = −?\d+$/.test(labels[0])
      && /^Line 2: f\(x\) = [√∛]x, so f′\(x\) = 1\/.+$/.test(labels[1])
      && /^Line 3: f′\(\d+\) = 1\/.+ = 1\/\d+$/.test(labels[2])
      && new RegExp(`^Line 4: L\\(\\d+\\) = f\\(a\\) \\+ f′\\(a\\)\\(x − a\\) = \\d+ \\+ \\(1/\\d+\\) × (\\(−\\d+\\)|\\d+) = ${F}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#tlsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(EstSlip.round.S));
    const est = await t.ev(() => { const S = EstSlip.round.S, A = EstSlip.A(S), u = S.kind === 'root' ? S.n : S.n * S.n, k = S.kind === 'root' ? 2 : 3;
      return { X: A + S.d, L: (S.n + S.d / (k * u)).toFixed(4), T: (S.kind === 'root' ? Math.sqrt(A + S.d) : Math.cbrt(A + S.d)).toFixed(4), rt: S.kind === 'root' ? '√' : '∛' }; });
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, just over the true root', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, L\\(${est.X}\\) = ${F} ≈ ${est.L.replace('.', '\\.')}, just over the true ${est.rt}${est.X} ≈ ${est.T.replace('.', '\\.')}: ${est.rt}x bends down, under its tangent, so the tangent always overshoots\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new estimate with all four lines open', await t.ev(() => [...document.querySelectorAll('#tlsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(EstSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#tlsLines button')[EstSlip.at(EstSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'TANGENT MENDER / 5 slips found');

    // --- every button is named, it fits, and stepping by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#tlwTab button, #tlsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Step x by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('stepping by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('tlsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); TanLine.tab = 'hand'; UI.go('s-title'); });
  }
};
