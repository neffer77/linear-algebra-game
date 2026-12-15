/* Find the slip. The slice workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a plane over a rectangle and four numbered lines:
 * x held still and y integrated, that slice swept across x, the numbers put
 * in, and the two parts added; a line that holds is shut, told as holding
 * and checked; the slip is found, counted, toasted, named and put right with
 * the true volume checked as the base times the height over the middle, and
 * a new plane follows, and a first find is counted apart. Every button is
 * named, sweeping by hand steps aside and comes back, it fits a phone, and
 * nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('scsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => SliceSlip.at(SliceSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#scsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#scTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['scSets', 'scHold', 'scFig', 'scStep', 'scRead', 'scGoalPanel'];
const N = '−?\\d+(?:/2)?';

module.exports = {
  name: 'sliceslip',
  title: 'Find the slip · the line where a volume under a plane, sliced and swept, goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Gawain');
    const before = await t.ev(() => JSON.stringify(Game.s));

    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see a volume under a plane worked in four lines, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeSlice');
    t.eq('the slice workshop opens', await t.screen(), 's-slice');
    t.eq('sweeping by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('sweeping by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('dqBox').innerText)).startsWith(
      'The volume under a plane over a rectangle, worked in four lines: hold x still and integrate across y, sweep that slice across x, put in the numbers, and add the two parts.'));
    const q = await t.ev(() => document.getElementById('scsQ').innerText.trim());
    t.ok('the plane is shown', /^f\(x, y\) = −?\d?x [+−] \d?y \+ \d over 0 ≤ x ≤ \d, 0 ≤ y ≤ \d\. What is the volume under it\?$/.test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#scsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      new RegExp(`^Line 1: Hold x still: A\\(x\\) = ∫₀[¹²³⁴] \\(.+\\) dy = −?\\d*x [+−] \\d+(/2)?$`).test(labels[0])
      && new RegExp(`^Line 2: Sweep x from 0 to \\d: V = ∫₀[¹²³⁴] A\\(x\\) dx = −?\\d+ × \\d²(/2)? \\+ \\(?${N}\\)?( × \\d)?$`).test(labels[1])
      && new RegExp(`^Line 3: With \\d² = \\d+, the first part is ${N} and the second is ${N}$`).test(labels[2])
      && new RegExp(`^Line 4: So V = ${N} [+−] \\d+(/2)? = ${N}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#scsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(SliceSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and the volume checked as base times middle height', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, V = ${N}\\. Check it another way: .+ The base is \\d × \\d = \\d+, the plane stands ${N} over \\(${N}, ${N}\\), and \\d+ × ${N} = ${N}, not ${N}\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new plane with all four lines open', await t.ev(() => [...document.querySelectorAll('#scsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(SliceSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      try { document.querySelectorAll('#scsLines button')[SliceSlip.at(SliceSlip.round.S.slip)].click(); } finally { Celebrate.banner = real; }
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'SLICE MENDER / 5 slips found');

    // --- every button is named, it fits, and sweeping by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#scTab button, #scsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Sweep it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('sweeping by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('scsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Slice.tab = 'hand'; UI.go('s-title'); });
  }
};
