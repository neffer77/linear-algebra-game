/* Find the slip. The transpose workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: two 2×2 matrices A and B, and one entry of (AB)ᵀ in
 * four numbered lines: the order of the product, a row of the first
 * transpose, a column of the second, and the two paired up; a line that holds
 * is shut, told as holding and checked; the slip is found, counted, toasted,
 * named and put right with the true entry checked against AB itself, and a
 * new pair follows, and a first find is counted apart. Every button is named,
 * moving by hand steps aside and comes back, it fits a phone, and nothing is
 * saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('txlRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => TransSlip.at(TransSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#txlLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#tpTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['tpSets', 'tpFig', 'tpRead', 'tpGoalPanel'];

module.exports = {
  name: 'transslip',
  title: 'Find the slip · the line where an entry of (AB)ᵀ goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Gawain');
    const before = await t.ev(() => JSON.stringify(Game.s));

    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see an entry of \(AB\)ᵀ worked in four lines, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeTranspose');
    t.eq('the transpose workshop opens', await t.screen(), 's-transpose');
    t.eq('moving by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('moving by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('txBox').innerText)).startsWith(
      'An entry of (AB)ᵀ, worked in four lines. The transpose of a product turns the order round: (AB)ᵀ = BᵀAᵀ.'));
    const ab = await t.ev(() => document.getElementById('txlAB').getAttribute('aria-label'));
    t.ok('A and B are shown and named', /^A has rows −?\d, −?\d; −?\d, −?\d, and B has rows −?\d, −?\d; −?\d, −?\d$/.test(ab), ab);
    const q = await t.ev(() => document.getElementById('txlQ').innerText.trim());
    t.ok('the entry is asked for', /^Find the entry in row [12], column [12] of \(AB\)ᵀ\.$/.test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#txlLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    const V = '\\(−?\\d, −?\\d\\)', PN = '(?:\\(−\\d\\)|\\d)';
    t.ok('each is named by its number and what it says',
      /^Line 1: \(AB\)ᵀ = (?:BᵀAᵀ: a transpose turns the order of a product round|AᵀBᵀ: a transpose keeps the order of a product)$/.test(labels[0])
      && new RegExp(`^Line 2: Row [12] of [AB]ᵀ is (?:row|column) [12] of [AB]: ${V}$`).test(labels[1])
      && new RegExp(`^Line 3: Column [12] of [AB]ᵀ is (?:row|column) [12] of [AB]: ${V}$`).test(labels[2])
      && new RegExp(`^Line 4: So the entry is ${PN} × ${PN} \\+ ${PN} × ${PN} = −?\\d+$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#txlLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(TransSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and the true entry checked against AB', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, the entry is ${PN} × ${PN} \\+ ${PN} × ${PN} = −?\\d+\\. Check it: AB has rows −?\\d+, −?\\d+; −?\\d+, −?\\d+, and the −?\\d+ in its row [12], column [12] (?:sits on the main diagonal, which the transpose keeps put|moves to row [12], column [12] of \\(AB\\)ᵀ)\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new pair with all four lines open', await t.ev(() => [...document.querySelectorAll('#txlLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(TransSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      try { document.querySelectorAll('#txlLines button')[TransSlip.at(TransSlip.round.S.slip)].click(); } finally { Celebrate.banner = real; }
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'PRODUCT MIRROR / 5 slips found');

    // --- every button is named, it fits, and moving by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#tpTab button, #txlLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Move by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('moving by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('txlLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Transpose.tab = 'hand'; UI.go('s-title'); });
  }
};
