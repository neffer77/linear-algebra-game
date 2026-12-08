/* Find the slip. The eigenvector hunt's fourth mode.
 *
 * These checks open the hunt from the Tome, switch to the mode, and play it
 * through its buttons: a matrix A and one of its eigenvalues λ, and four
 * numbered lines working an eigenvector for λ: A − λI, v from row 1, Av and
 * the check against λv, which fails; a line that holds is shut, told as
 * holding and checked; the slip is found, counted, toasted, named and put
 * right with Av landing on λv, and a new round follows, and a first find is
 * counted apart. Every button is named, the hand-hunt steps aside and comes
 * back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('egslRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => EigSlip.at(EigSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#egslLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#egMode button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['egMats', 'egVec', 'egFig', 'egRead', 'egGoalPanel'];
const N = '−?\\d+', P = '\\(?−?\\d+\\)?', V = `⟨${N}, ${N}⟩`;

module.exports = {
  name: 'eigslip',
  title: 'Find the slip · the line where an eigenvector worked out from λ goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ysolde');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see an eigenvector worked out from its λ, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeEig');
    t.eq('the eigenvector hunt opens', await t.screen(), 's-eig');
    t.eq('hunting by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(6151));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('the hand-hunt steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('egSpot').innerText)).startsWith(
      'An eigenvector for λ is worked line by line: A − λI, then an arrow v that row 1 of it sends to 0,'));
    const q = await t.ev(() => document.getElementById('egslQ').innerText.replace(/\s+/g, ' ').trim());
    t.ok('A and λ are written out', new RegExp(`^A = \\[${N} ${N}; ${N} ${N}\\], λ = ${N}$`).test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#egslLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      new RegExp(`^Line 1: A − λI = \\[${N} ${N}; ${N} ${N}\\]$`).test(labels[0])
      && new RegExp(`^Line 2: Row 1: ${P}·x \\+ ${P}·y = 0, so v = ${V}$`).test(labels[1])
      && new RegExp(`^Line 3: Av = ⟨${P}·${P} \\+ ${P}·${P}, ${P}·${P} \\+ ${P}·${P}⟩ = ${V}$`).test(labels[2])
      && new RegExp(`^Line 4: Check: (v = ${V}|λv = ${P}·${V} = ${V}) ≠ Av, so v is not an eigenvector for λ = ${N}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#egslLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(EigSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, with Av on λv', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, v = ${V} and Av = ${V} = ${P}·v\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new round with all four lines open', await t.ev(() => [...document.querySelectorAll('#egslLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(EigSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#egslLines button')[EigSlip.at(EigSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'EIGEN MENDER / 5 slips found');

    // --- every button is named, it fits, and the hand-hunt comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#egMode button, #egslLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Hunt by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('the hand-hunt comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('egslLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Eigen.mode = 'hunt'; UI.go('s-title'); });
  }
};
