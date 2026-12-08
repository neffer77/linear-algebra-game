/* Find the slip. The path chain workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a hill z = k·xᵐ·yⁿ, a path x = αt + β,
 * y = γt² + δ and a whole t, and four numbered lines working dz/dt: the
 * point, the speeds, the slopes, and dz/dt; a line that holds is shut, told
 * as holding and checked; the slip is found, counted, toasted, named and put
 * right with a nudge of t agreeing, and a new story follows, and a first find
 * is counted apart. Every button is named, walking by hand steps aside and
 * comes back, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('pcsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => PathSlip.at(PathSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#pcsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#pcTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['pcSets', 'pcFig', 'pcStep', 'pcModes', 'pcRead', 'pcGoalPanel'];

module.exports = {
  name: 'pathslip',
  title: 'Find the slip · the line where dz/dt worked out goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Enora');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see dz\/dt worked out, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomePathChain');
    t.eq('the path chain workshop opens', await t.screen(), 's-pathchain');
    t.eq('walking by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('walking by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('rtBox').innerText)).startsWith(
      'dz/dt is worked line by line: the point, then how fast x and y move, then how steep z is along each, then dz/dt = (∂z/∂x)(dx/dt) + (∂z/∂y)(dy/dt).'));
    t.ok('the story is shown', /^z = −?\d*x²?y²?, along x = −?\d*t( [+−] \d)?, y = −?\d*t²( [+−] \d)?\. Find dz\/dt at t = −?\d\.$/.test(
      await t.ev(() => document.getElementById('pcsQ').innerText.trim())), await t.ev(() => document.getElementById('pcsQ').innerText.trim()));
    const labels = await t.ev(() => [...document.querySelectorAll('#pcsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      /^Line 1: At t = −?\d: x = .+ = −?\d+, and t² = .+ = −?\d+, so y = .+ = −?\d+$/.test(labels[0])
      && /^Line 2: dx\/dt = −?\d, and dy\/dt = −?\d*t = −?\d+$/.test(labels[1])
      && /^Line 3: At \(−?\d+, −?\d+\): ∂z\/∂x = \S+ = −?\d+, and ∂z\/∂y = \S+ = −?\d+$/.test(labels[2])
      && /^Line 4: dz\/dt = \(∂z\/∂x\)\(d[xy]\/dt\) \+ \(∂z\/∂y\)\(d[xy]\/dt\) = .+ = −?\d+$/.test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#pcsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(PathSlip.round.S));
    const st = await t.ev(() => { const S = PathSlip.round.S, X = S.al * S.t + S.be, Y = S.ga * S.t * S.t + S.de;
      return S.k * S.m * X ** (S.m - 1) * Y ** S.n * S.al + S.k * S.n * X ** S.m * Y ** (S.n - 1) * 2 * S.ga * S.t; });
    await line(t, at);
    r = await read(t);
    const W = String(st).replace('-', '−');
    t.ok('the slip is named and put right, and a nudge agrees', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, dz/dt = .+ = ${W}\\. A nudge agrees: from t = .+, z goes from .+ to .+, a rise of about .+, and ${W} × 0\\.002 = .+\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new story with all four lines open', await t.ev(() => [...document.querySelectorAll('#pcsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(PathSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#pcsLines button')[PathSlip.at(PathSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'PATH MENDER / 5 slips found');

    // --- every button is named, it fits, and walking by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#pcTab button, #pcsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Walk it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('walking by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('pcsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); PathChain.tab = 'hand'; UI.go('s-title'); });
  }
};
