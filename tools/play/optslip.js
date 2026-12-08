/* Find the slip. The biggest build workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a fence, and four numbered lines working out the
 * paddock that holds the most; a line that holds is shut, told as holding and
 * checked; the slip is found, counted, toasted, named and put right with the
 * true best width, and a new fence follows, and a first find is counted apart. Every
 * button is named, building by hand steps aside and comes back, it fits a
 * phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('opsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => OptSlip.at(OptSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#opsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#opTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['opSets', 'opFig', 'opStep', 'opRead', 'opGoalPanel'];
const N = '(?:\\(−\\d+\\)|−?\\d+)';

module.exports = {
  name: 'optslip',
  title: 'Find the slip · the line where the best paddock, worked out, goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Bedivere');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip in a build worked out\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeOptim');
    t.eq('the biggest build workshop opens', await t.screen(), 's-optim');
    t.eq('stepping by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7420));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('stepping by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('bbBox').innerText)).startsWith(
      'With F metres of fence for three sides of a paddock and the castle wall for the fourth,'));
    t.ok('the fence is shown', /^\d+ m of fence makes three sides of a paddock, and the castle wall is the fourth\. Which width x holds the most\?$/.test(await t.ev(() => document.getElementById('opsQ').innerText.trim())),
      await t.ev(() => document.getElementById('opsQ').innerText));
    const labels = await t.ev(() => [...document.querySelectorAll('#opsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      /^Line 1: A = x\(\d+ − 2?x\) = \d+x − 2?x²$/.test(labels[0])
      && /^Line 2: A′\(x\) = \d+ − [24]x$/.test(labels[1])
      && /^Line 3: \d+ − [24]x = 0, so x = \d+ [÷−] [24] = \d+$/.test(labels[2])
      && new RegExp(`^Line 4: A = \\d+ × \\(\\d+ − (?:2·)?\\d+\\) = \\d+ [×+] ${N} = −?\\d+$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#opsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(OptSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, with the true best width', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, the best width is \\d+ m and the side along the wall \\d+ m, a paddock twice as long as it is wide, holding \\d+ m²\\. .+ Here is a new one\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new fence with all four lines open', await t.ev(() => [...document.querySelectorAll('#opsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(OptSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#opsLines button')[OptSlip.at(OptSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'FENCE MENDER / 5 slips found');

    // --- every button is named, it fits, and building by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#opTab button, #opsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Step it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('stepping by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('opsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Optim.tab = 'hand'; UI.go('s-title'); });
  }
};
