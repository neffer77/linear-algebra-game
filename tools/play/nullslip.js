/* Find the slip. The null space workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a flat matrix and four numbered lines: the row
 * that matters, the y part moved over, y picked and x solved for, and the
 * arrow read off; a line that holds is shut, told as holding and checked;
 * the slip is found, counted, toasted, named and put right with the wrong
 * arrow multiplied out, and a new matrix follows, and a first find is
 * counted apart. Every button is named, setting v by hand steps aside and
 * comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('nlsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => NullSlip.at(NullSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#nlsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#nsTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['nsSets', 'nsVec', 'nsFig', 'nsRead', 'nsGoalPanel'];

module.exports = {
  name: 'nullslip',
  title: 'Find the slip · the line where working out what a flat matrix crushes goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Percival');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see the arrows a flat matrix crushes worked in four lines, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeNull');
    t.eq('the null space workshop opens', await t.screen(), 's-null');
    t.eq('setting v by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('setting v by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('npBox').innerText)).startsWith(
      'The arrows a flat matrix crushes to ⟨0, 0⟩, worked in four lines: keep the one row that matters, move the y part over, pick y and solve for x, and read off the arrow.'));
    const q = await t.ev(() => document.getElementById('nlsQ').innerText.trim());
    t.ok('the matrix is shown', /^A has rows ⟨−?\d, −?\d⟩ and ⟨−?\d+, −?\d+⟩\. Which arrows does it crush to ⟨0, 0⟩\?$/.test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#nlsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      /^Line 1: Row 2 (equals row 1|is −?\d times row 1), so A crushes v exactly when −?\d*x [+−] \d*y = 0$/.test(labels[0])
      && /^Line 2: Move the y part over: −?\d*x = −?\d*y$/.test(labels[1])
      && /^Line 3: Take y = −?\d: then −?\dx = −?\d+, so x = −?\d+$/.test(labels[2])
      && /^Line 4: So A crushes ⟨−?\d+, −?\d+⟩, and every multiple of it$/.test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#nlsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(NullSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and the wrong arrow is multiplied out', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, A crushes ⟨−?\\d+, −?\\d+⟩: row 1 gives .+ = 0, and row 2 is .+, so it gives 0 too\\. Check: A⟨−?\\d+, −?\\d+⟩ = ⟨−?\\d+, −?\\d+⟩, not ⟨0, 0⟩\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new matrix with all four lines open', await t.ev(() => [...document.querySelectorAll('#nlsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(NullSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      try { document.querySelectorAll('#nlsLines button')[NullSlip.at(NullSlip.round.S.slip)].click(); } finally { Celebrate.banner = real; }
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'NULL SPACE MENDER / 5 slips found');

    // --- every button is named, it fits, and stepping it out by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#nsTab button, #nlsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Set v by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('setting v by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('nlsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Kernel.tab = 'hand'; UI.go('s-title'); });
  }
};
