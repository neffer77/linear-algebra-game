/* Find the slip. The endless area workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a curve a/xᵖ and four numbered lines: the
 * antiderivative, F(1), the area as F(∞) − F(1), and what the area does; a
 * line that holds is shut, told as holding and checked; the slip is found,
 * counted, toasted, named and put right with the true area checked by the
 * slope of the area out to b, and a new curve follows, and a first find is
 * counted apart. Every button is named, pushing by hand steps aside and comes
 * back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('tslRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => TailSlip.at(TailSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#tslLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#tlTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['tlSets', 'tlFig', 'tlStep', 'tlRead', 'tlGoalPanel'];
const FR = '−?\\d+(?:\\/\\d+)?';

module.exports = {
  name: 'tailslip',
  title: 'Find the slip · the line where an endless area goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Gawain');
    const before = await t.ev(() => JSON.stringify(Game.s));

    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see an endless area worked in four lines, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeTail');
    t.eq('the endless area workshop opens', await t.screen(), 's-tail');
    t.eq('pushing it out by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('pushing by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('taBox').innerText)).startsWith(
      'An endless area worked in four lines: antidifferentiate, find F at 1 and out at ∞, take the area as F(∞) − F(1), and say what the area does.'));
    const q = await t.ev(() => document.getElementById('tslQ').innerText.trim());
    t.ok('the curve is shown', /^∫₁\^∞ −?\d+\/x[²³⁴⁵⁶⁷] dx\. What does the area do\?$/.test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#tslLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    const PF = `(?:\\(${FR}\\)|\\d+)`, SP = '⁻[¹²³⁴⁵⁶⁷⁸]';
    t.ok('each is named by its number and what it says',
      new RegExp(`^Line 1: −?\\d+/x[²³⁴⁵⁶⁷] = −?\\d*x${SP}, so F\\(x\\) = −?\\d*x${SP} ÷ \\(−\\d\\)$`).test(labels[0])
      && new RegExp(`^Line 2: F\\(1\\) = −?\\d+ ÷ \\(−\\d\\) = ${FR}, and F\\(b\\) falls to 0 as b runs to ∞$`).test(labels[1])
      && new RegExp(`^Line 3: The area is (?:F\\(∞\\) − F\\(1\\) = 0 − ${PF}|F\\(1\\) − F\\(∞\\) = ${PF} − 0) = ${FR}$`).test(labels[2])
      && new RegExp(`^Line 4: So the area (?:closes in on ${FR}: a stretch that never ends can hold a finite area|runs off forever: a stretch that never ends must hold an area that never ends)$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#tslLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(TailSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and the true area checked by the slope of the area out to b', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, the area closes in on ${FR}\\. Check it: the area out to b is \\(?${FR}\\)? × \\(1 − 1/b[¹²³⁴⁵⁶]?\\), and its slope in b is \\(?${FR}\\)? × \\d/b[²³⁴⁵⁶⁷] = −?\\d+/b[²³⁴⁵⁶⁷], the curve itself\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new curve with all four lines open', await t.ev(() => [...document.querySelectorAll('#tslLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(TailSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      try { document.querySelectorAll('#tslLines button')[TailSlip.at(TailSlip.round.S.slip)].click(); } finally { Celebrate.banner = real; }
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'INFINITY MENDER / 5 slips found');

    // --- every button is named, it fits, and sliding by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#tlTab button, #tslLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Push it out by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('pushing by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('tslLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Tail.tab = 'hand'; UI.go('s-title'); });
  }
};
