/* Find the slip. The cofactor workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: A and four numbered lines working det A along row
 * 1; a line that holds is shut, told as holding and checked from the entries
 * it keeps; the slip is found, counted, toasted, named, put right and checked
 * down column 1, and a new A follows, and a first find is counted apart.
 * Every button is named, the hands-on workshop steps aside and comes back,
 * it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('cfsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => CofSlip.at(CofSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#cfsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#cfTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['cfSets', 'cfFig', 'cfLines', 'cfRead', 'cfGoalPanel'];
const P = '\\(?−?\\d+\\)?';

module.exports = {
  name: 'cofslip',
  title: 'Find the slip · the line where a worked determinant goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Enid');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see a determinant worked along row 1, and find the line where it goes wrong\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeCof');
    t.eq('the cofactor workshop opens', await t.screen(), 's-cof');
    t.eq('expanding by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(5153));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('the matrices, the grid, the lines, the readout and the goals step aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('cfpBox').innerText)).startsWith(
      'det A is worked along row 1, line by line:'));
    t.ok('A is shown and named row by row', /^A has rows (−?\d, −?\d, −?\d; ){2}−?\d, −?\d, −?\d$/.test(await t.ev(() => document.getElementById('cfsA').getAttribute('aria-label')).then(s => s.replace(' and ', '; '))));
    const labels = await t.ev(() => [...document.querySelectorAll('#cfsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says', ['₁₁', '₁₂', '₁₃'].every((s, i) => new RegExp(`^Line ${i + 1}: M${s} = ${P} × ${P} [+−] ${P} × ${P} = −?\\d+$`).test(labels[i]))
      && new RegExp(`^Line 4: det A = −?${P} × ${P} [+−] ${P} × ${P} [+−] ${P} × ${P} = −?\\d+$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#cfsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const a0 = await t.ev(() => JSON.stringify(CofSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, and checked down column 1', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, det A = −?\\d+, and column 1 agrees: .+ = −?\\d+\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new A with all four lines open', await t.ev(() => [...document.querySelectorAll('#cfsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(CofSlip.round.S)) !== a0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#cfsLines button')[CofSlip.at(CofSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'MINOR MENDER / 5 slips found');

    // --- every button is named, it fits, and the workshop comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#cfTab button, #cfsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));
    const grid = await t.ev(() => [...document.querySelectorAll('#cfsA span span')].map(s => Math.round(s.getBoundingClientRect().top)));
    t.ok('A is laid out three by three', grid.length === 9 && grid[0] === grid[2] && grid[3] === grid[5] && grid[6] === grid[8] && grid[3] > grid[0] && grid[6] > grid[3], grid.join());

    await t.tapText(/Expand by hand/);
    let back = true; for (const id of ['cfSets', 'cfFig', 'cfLines', 'cfGoalPanel']) back = back && !(await hidden(t, id));
    t.ok('the hand workshop comes back, with its matrices, grid, lines and goals', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('cfsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Cofactor.tab = 'hand'; UI.go('s-title'); });
  }
};
