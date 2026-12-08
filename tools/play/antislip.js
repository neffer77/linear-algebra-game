/* Find the slip. The antiderivative workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: f(x) = ax² + bx + c and its two ends, and four
 * numbered lines working the signed area under it: each term undone, then F
 * at the top end take away F at the bottom end; a line that holds is shut,
 * told as holding and checked; the slip is found, counted, toasted, named and
 * put right with the slope of F back to f, and a new area follows, and a
 * first find is counted apart. Every button is named, guessing by hand steps
 * aside and comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('adsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => AntiSlip.at(AntiSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#adsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#adTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['adSets', 'adFig', 'adF', 'adSteps', 'adRead', 'adGoalPanel'];
const N = '−?\\d+', P = '(?:\\(−\\d+\\)|\\d+)', T = '−?\\d*x[²³]?', C = '−?\\d+';

module.exports = {
  name: 'antislip',
  title: 'Find the slip · the line where a signed area, worked out by undoing f, goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Gareth');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip in an area worked out by undoing f\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeAnti');
    t.eq('the antiderivative workshop opens', await t.screen(), 's-anti');
    t.eq('guessing by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7413));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('guessing by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('apBox').innerText)).startsWith(
      'The signed area under f from s to t, where area below the x-axis counts against it, is worked by undoing f line by line:'));
    t.ok('f and its two ends are shown', /^The signed area under f\(x\) = .+ from x = −?\d to x = −?\d$/.test(await t.ev(() => document.getElementById('adsQ').innerText.trim())),
      await t.ev(() => document.getElementById('adsQ').innerText));
    const labels = await t.ev(() => [...document.querySelectorAll('#adsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      new RegExp(`^Line 1: ${T} undoes to ${T}$`).test(labels[0])
      && new RegExp(`^Line 2: ${T} undoes to ${T}$`).test(labels[1])
      && new RegExp(`^Line 3: ${C} undoes to (?:${T}|0)$`).test(labels[2])
      && new RegExp(`^Line 4: F\\(x\\) = .+, so F\\(${N}\\) − F\\(${N}\\) = ${N} − ${P} = ${N}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#adsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(AntiSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, with the slope of F back to f', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, the signed area is ${N}, and the slope of F = .+ is .+, f again\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new area with all four lines open', await t.ev(() => [...document.querySelectorAll('#adsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(AntiSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#adsLines button')[AntiSlip.at(AntiSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'AREA MENDER / 5 slips found');

    // --- every button is named, it fits, and guessing by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#adTab button, #adsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Guess F by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('guessing by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('adsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Anti.tab = 'guess'; UI.go('s-title'); });
  }
};
