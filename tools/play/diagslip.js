/* Find the slip. The diagonal workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a matrix with its eigenvectors and a vector v, and
 * four numbered lines working out Aⁿv; a line that holds is shut, told as holding and
 * checked; the slip is found, counted, toasted, named and put right with
 * Aⁿv, and a new one follows, and a first find is counted apart. Every
 * button is named, building P by hand steps aside and comes back, it fits a
 * phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('dgsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => DiagSlip.at(DiagSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#dgsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#dgTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['dgSets', 'dgFig', 'dgCols', 'dgRead', 'dgGoalPanel'];
const VEC = '\\(−?\\d+, −?\\d+\\)';

module.exports = {
  name: 'diagslip',
  title: 'Find the slip · the line where Aⁿv, worked out with eigenvectors, goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Isolde');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip in Aⁿv worked out\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeDiag');
    t.eq('the diagonal workshop opens', await t.screen(), 's-diag');
    t.eq('building P by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7428));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('building P by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('pwBox').innerText)).startsWith(
      'A only stretches its eigenvectors: A·p₁ = λ₁p₁ and A·p₂ = λ₂p₂.'));
    t.ok('the matrix, its eigenvectors and v are shown', /^A has rows \(−?\d+, −?\d+\) and \(−?\d+, −?\d+\)\. p₁ = \(−?\d+, −?\d+\) has eigenvalue −?\d+, and p₂ = \(−?\d+, −?\d+\) has eigenvalue −?\d+\. What is A[²³]v for v = \(−?\d+, −?\d+\)\?$/.test(
      await t.ev(() => document.getElementById('dgsQ').innerText.replace(/\s+/g, ' ').trim())), await t.ev(() => document.getElementById('dgsQ').innerText));
    const labels = await t.ev(() => [...document.querySelectorAll('#dgsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      /^Line 1: v = \(−?\d+, −?\d+\) = .*p₁.*p₂$/.test(labels[0])
      && /^Line 2: so A[²³]v = .+·p₁ \+ .+·p₂$/.test(labels[1])
      && /^Line 3: = .+·p₁ \+ .+·p₂ = .*p₁.*p₂$/.test(labels[2])
      && new RegExp(`^Line 4: = .+ = ${VEC}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#dgsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(DiagSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, with Aⁿv', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, A[²³]v = ${VEC}\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new one with all four lines open', await t.ev(() => [...document.querySelectorAll('#dgsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(DiagSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#dgsLines button')[DiagSlip.at(DiagSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'POWER MENDER / 5 slips found');

    // --- every button is named, it fits, and building P by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#dgTab button, #dgsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Build P by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('building P by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('dgsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Diag.tab = 'hand'; UI.go('s-title'); });
  }
};
