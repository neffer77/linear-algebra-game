/* Find the slip. The ladder workshop's fourth mode.
 *
 * These checks open the workshop from the Tome, switch to the mode, and play
 * it through its buttons: a ladder, and four numbered lines working out how
 * fast its top moves; a line that holds is shut, told as holding and
 * checked; the slip is found, counted, toasted, named and put right with the
 * top's speed, and a new ladder follows, and a first find is counted apart.
 * Every button is named, sliding by hand steps aside and comes back, it fits
 * a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('ldsRead').innerText.replace(/\s+/g, ' ').trim());
const slipAt = t => t.ev(() => LadSlip.at(LadSlip.round.S.slip));
const line = (t, i) => t.ev(i => document.querySelectorAll('#ldsLines button')[i].click(), i);
const pressed = t => t.ev(() => [...document.querySelectorAll('#ldTab button')].map(b => b.getAttribute('aria-pressed')).join());
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const hidden = (t, id) => t.ev(id => { const e = document.getElementById(id); return !e || e.offsetParent === null; }, id);
const AWAY = ['ldSets', 'ldFig', 'ldStep', 'ldRead', 'ldGoalPanel'];
const F = '−?\\d+(?:/\\d+)?', X = '(?:x·x′/y|y·x′/x)';

module.exports = {
  name: 'ladslip',
  title: 'Find the slip · the line where a falling ladder, worked out, goes wrong',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Tristan');
    const before = await t.ev(() => JSON.stringify(Game.s));

    // the workshop cards wait behind the Tome's fold; open it as a reader would
    await t.ev(() => { TomeFold.open = true; UI.go('s-tome'); });
    t.ok('the Tome says the slip can be found', await t.ev(() =>
      /Or find the slip in a falling ladder worked out\./.test(document.getElementById('s-tome').innerText)));
    await t.tap('tomeLadder');
    t.eq('the ladder workshop opens', await t.screen(), 's-ladder');
    t.eq('sliding by hand is the pressed mode', await pressed(t), 'true,false,false,false');

    await t.ev(() => R.seed(7428));
    await t.tapText(/Find the slip/);
    t.eq('find the slip is now the pressed mode', await pressed(t), 'false,false,false,true');
    let away = true; for (const id of AWAY) away = away && await hidden(t, id);
    t.ok('sliding by hand steps aside', away);
    t.ok('the rule is stated before anything is asked', (await t.ev(() => document.getElementById('lzBox').innerText)).startsWith(
      'The ladder never changes length, so x² + y² = L² at every moment. The top\'s speed is worked out line by line:'));
    t.ok('the ladder is shown with L, x and x′ but not its height', /^A \d+ m ladder leans on a wall\. Its foot is x = \d+ m out, sliding away at x′ = \d m\/s\. How fast is its top moving\?$/.test(
      await t.ev(() => document.getElementById('ldsQ').innerText.replace(/\s+/g, ' ').trim())), await t.ev(() => document.getElementById('ldsQ').innerText));
    const labels = await t.ev(() => [...document.querySelectorAll('#ldsLines button')].map(b => b.getAttribute('aria-label')));
    t.eq('four lines are offered', labels.length, 4);
    t.ok('each is named by its number and what it says',
      /^Line 1: y = (?:L − x = \d+ − \d+ = \d+|√\(L² − x²\) = √\(\d+ − \d+\) = √\d+ = \d+) m$/.test(labels[0])
      && /^Line 2: L never changes, so 2x·x′ [+−] 2y·y′ = 0$/.test(labels[1])
      && new RegExp(`^Line 3: so y′ = −?${X}$`).test(labels[2])
      && new RegExp(`^Line 4: y′ = −?${X} = −?\\d+ × \\d/\\d+ = ${F} m/s$`).test(labels[3]), labels.join(' | '));
    t.eq('nothing is found yet', await read(t), '0 found this visit, 0 on the first try.');

    // --- a line that holds ---
    const at = await slipAt(t);
    const fine = [0, 1, 2, 3].find(i => i !== at);
    await line(t, fine);
    let r = await read(t);
    t.ok('a line that holds is told so and checked', new RegExp(`^Line ${fine + 1} holds: `).test(r), r);
    t.ok('and is shut, told as holding', await t.ev(i => { const b = document.querySelectorAll('#ldsLines button')[i];
      return b.disabled && /\. Holds$/.test(b.getAttribute('aria-label')); }, fine));
    t.ok('and not counted as found', /0 found this visit, 0 on the first try\.$/.test(r), r);

    // --- the slip, after a miss ---
    const s0 = await t.ev(() => JSON.stringify(LadSlip.round.S));
    await line(t, at);
    r = await read(t);
    t.ok('the slip is named and put right, with the top\'s speed', new RegExp(`^Line ${at + 1} is the slip: .+ Done right, the top moves at y′ = −\\d+(?:/\\d+)? m/s\\. Here is a new ladder\\.`).test(r), r);
    t.ok('and counted, but not as a first try', /1 found this visit, 0 on the first try\.$/.test(r), r);
    t.ok('with a toast', new RegExp(`✓ Line ${at + 1} is the slip, found in 2 tries\\. Here is another\\.`).test(await toast(t)), await toast(t));
    t.ok('and a new ladder with all four lines open', await t.ev(() => [...document.querySelectorAll('#ldsLines button')].every(b => !b.disabled))
      && await t.ev(() => JSON.stringify(LadSlip.round.S)) !== s0);

    // --- straight to the slip ---
    await line(t, await slipAt(t));
    t.ok('a first find is counted as one', /2 found this visit, 1 on the first try\.$/.test(await read(t)), await read(t));
    for (let n = 0; n < 2; n++) await line(t, await slipAt(t));
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.querySelectorAll('#ldsLines button')[LadSlip.at(LadSlip.round.S.slip)].click();
      Celebrate.banner = real;
      return seen;
    });
    t.eq('the fifth find brings a banner', banners.join(), 'LADDER MENDER / 5 slips found');

    // --- every button is named, it fits, and sliding by hand comes back ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#ldTab button, #ldsLines button')]
      .filter(b => !(b.getAttribute('aria-label') || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));

    await t.tapText(/Slide it by hand/);
    let back = true; for (const id of AWAY) back = back && !(await hidden(t, id));
    t.ok('sliding by hand comes back', back);
    t.ok('and the four lines are put away', await t.ev(() => !document.getElementById('ldsLines')));
    t.ok('find the slip changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { R.unseed(); Ladder.tab = 'hand'; UI.go('s-title'); });
  }
};
