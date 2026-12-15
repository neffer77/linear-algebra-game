/* Find the slip. The bend workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a cubic and four numbered lines: f′, f″, the solve
 * of f″ = 0, and which way it bends on each side; a line that holds is shut,
 * told as holding and checked; the slip is found, counted, toasted, named and
 * put right with the true flip put back into f″, and a new cubic follows, and
 * a first find is counted apart. Every button is named, sliding by hand steps
 * aside and comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('bslRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => FlipSlip.at(FlipSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#bslLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#bdTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['bdSets', 'bdFig', 'bdStep', 'bdRead', 'bdGoalPanel'];
const FR = '−?\\d+(?:\\/\\d+)?';

module.exports = {
  name: 'flipslip',
  title: 'Find the slip · the line where the flip of a cubic\'s bend goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Gawain');
    const before = await t.ev(() => JSON.stringify(Game.s));

    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see where a bend flips worked in four lines, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeBend');
    t.eq('the bend workshop opens', await t.screen(), 's-bend');
    t.eq('sliding by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('sliding by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('bkBox').innerText)).startsWith(
      'Where the bend of a cubic flips, worked in four lines: differentiate once, differentiate again, set f″ = 0 and solve, and read which way it bends on each side.'));
    const q = await t.ev(() => document.getElementById('bslQ').innerText.trim());
    t.ok('the cubic is shown', /^f\(x\) = −?\d?x³ [+−] \d?x² [+−] \d?x [+−] \d\. Where does its bend flip\?$/.test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#bslLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      /^Line 1: f′\(x\) = −?\d+x² [+−] \d*x [+−] \d+$/.test(labels[0])
      && /^Line 2: f″\(x\) = −?\d+x [+−] \d+(?: [+−] \d+ = −?\d+x [+−] \d+)?$/.test(labels[1])
      && new RegExp(`^Line 3: f″ = 0 where −?\\d+x = −?\\d+, so x = ${FR}$`).test(labels[2])
      && new RegExp(`^Line 4: So the bend flips at x = ${FR}: left of x = ${FR}, f″ is (below 0, so f bends like a cap, and right of it like a cup|above 0, so f bends like a cup, and right of it like a cap)$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#bslLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(FlipSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and the true flip put back into f″', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, the bend flips at x = ${FR}\\. Check it: f″\\(${FR}\\) = −?\\d+ × \\(?${FR}\\)? [+−] \\d+ = −?\\d+ [+−] \\d+ = 0, and c and d never mattered\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and new castles with all four lines open', await t.ev(() => [...document.querySelectorAll('#bslLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(FlipSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      try { document.querySelectorAll('#bslLines button')[FlipSlip.at(FlipSlip.round.S.slip)].click(); } finally { Celebrate.banner = real; }
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'BEND MENDER / 5 slips found');

    // --- every button is named, it fits, and sliding by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#bdTab button, #bslLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Slide it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('sliding by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('bslLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Bend.tab = 'hand'; UI.go('s-title'); });
  }
};
