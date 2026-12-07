/* Find the slip. The tangent plane workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a surface and a point, and four numbered lines
 * working the tangent plane: the height, the slope along x, the slope along
 * y and the plane; a line that holds is shut, told as holding and checked;
 * the slip is found, counted, toasted, named and put right with the tangent
 * plane, and a new surface follows, and a first find is counted apart.
 * Every button is named, the hands-on workshop steps aside and comes back,
 * it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('tpsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => TanSlip.at(TanSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#tpsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#tqTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['tqSets', 'tqFig', 'tqP', 'tqStep', 'tqRead', 'tqGoalPanel'];
const N = '−?\\d+', PN = '\\(?−?\\d+\\)?';
const PLANE = `z = ${N} [−+] \\d*\\(x [−+] \\d\\) [−+] \\d*\\(y [−+] \\d\\)`;

module.exports = {
  name: 'tanslip',
  title: 'Find the slip · the line where a tangent plane goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Isolde');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip: see a tangent plane worked out, and find the wrong line\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeTanPlane');
    t.eq('the tangent plane workshop opens', await t.screen(), 's-tanplane');
    t.eq('building it by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7919));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('the surfaces, slices, plane, buttons, readout and goals step aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('tnBox').innerText)).startsWith(
      'The tangent plane is worked line by line: the height f(x₀, y₀), found by putting the point into f,'));
    const q = await t.ev(() => document.getElementById('tpsQ').innerText.replace(/\s+/g, ' ').trim());
    t.ok('the surface and the point are written out', new RegExp(`^z = −?\\d?x² [+−] \\d?xy [+−] \\d?y² at \\(${N}, ${N}\\)$`).test(q), q);
    const labels = await t.ev(() => [...document.querySelectorAll('#tpsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      new RegExp(`^Line 1: Height: f\\(${N}, ${N}\\) = ${PN}·${PN}² \\+ ${PN}·${PN}·${PN} \\+ ${PN}·${PN}² = .+ = ${N}$`).test(labels[0])
      && new RegExp(`^Line 2: Slope along x: f_x = .+ = ${PN}·${PN} \\+ ${PN}·${PN} = .+ = ${N}$`).test(labels[1])
      && new RegExp(`^Line 3: Slope along y: f_y = .+ = ${PN}·${PN} \\+ ${PN}·${PN} = .+ = ${N}$`).test(labels[2])
      && new RegExp(`^Line 4: So the plane is ${PLANE}$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#tpsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(TanSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, with the tangent plane', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, the plane is ${PLANE}\\. At \\(${N}, ${N}\\) both brackets are 0, so it meets the surface at height ${N}, and both its slices touch there\\. Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new surface with all four lines open', await t.ev(() => [...document.querySelectorAll('#tpsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(TanSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#tpsLines button')[TanSlip.at(TanSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'PLANE MENDER / 5 slips found');

    // --- every button is named, it fits, and the hand workshop comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#tqTab button, #tpsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Build it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('building it by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('tpsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); TanPlane.tab = 'hand'; UI.go('s-title'); });
  }
};
