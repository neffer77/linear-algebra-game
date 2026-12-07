/* The Simpson workshop: a parabola through each pair of strips.
 *
 * These checks open it from the Tome and drive it through its buttons: on
 * x⁴ with two strips S = 640/3, over the area 1024/5 by 128/15, where the
 * trapezoids miss by 416/5; doubling to four strips takes the gap to a
 * sixteenth, 8/15, and the trapezoids now miss by 159/4 times as much; at
 * sixteen strips it is within 0.01%, and halving from sixteen takes it back
 * up sixteen times. The curve whose fourth derivative is below 0 comes out
 * under, and the cubic is met exactly with two strips. 4/180 × h⁴ × f⁗ is
 * checked each time. The strips stop at 2 and 16, every button and the
 * drawing are named, it fits a phone, and nothing is saved.
 */
'use strict';

const read = t => t.ev(() => document.getElementById('spwRead').innerText.replace(/\s+/g, ' '));
const found = t => t.ev(() => [...document.querySelectorAll('#spwGoals .wsGoal.done')].map(g => g.dataset.goal).sort());
const press = (t, id, n) => t.ev(([id, n]) => { for (let k = 0; k < n; k++) document.getElementById(id).click(); }, [id, n || 1]);
const pick = (t, k) => t.ev(k => document.querySelectorAll('#spwSets button')[k].click(), k);
const pressed = t => t.ev(() => [...document.querySelectorAll('#spwSets button')].map(b => b.getAttribute('aria-pressed')).join());
const off = (t, id) => t.ev(id => document.getElementById(id).disabled, id);
const toast = t => t.ev(() => [...document.querySelectorAll('.toast')].map(d => d.innerText).join(' | '));
const marks = t => t.ev(() => ['curve', 'arch', 'gap', 'odd', 'dot'].map(k => document.querySelectorAll(`#spwFig [data-k="${k}"]`).length).join());

module.exports = {
  name: 'simpson',
  title: 'Simpson workshop · a parabola through each pair of strips',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Tamsin');
    const before = await t.ev(() => JSON.stringify(Game.s));

    await t.ev(() => UI.go('s-tome'));
    t.ok('the Tome offers the Simpson workshop', await t.showing('tomeSimp'));
    await t.tap('tomeSimp');
    t.eq('and one tap opens it', await t.screen(), 's-simpson');

    // --- x⁴, two strips ---
    let r = await read(t);
    t.ok('it gives the exact area first', /^f\(x\) = x⁴ on \[0, 4\]\. The exact area is the integral, 1024\/5 ≈ 204\.8\./.test(r), r);
    t.ok('and the three heights', /With n = 2 strips, h = 4\/2 = 2, and the heights at x = 0, 2, 4 are 0, 16, 256\./.test(r), r);
    t.ok('weighed 1, 4, 1', /S = h\/3 × \(ends \+ 4 × odd \+ 2 × even\) = 2\/3 × \(0 \+ 256 \+ 4 × 16 \+ 2 × 0\) = 640\/3 ≈ 213\.333\./.test(r), r);
    t.ok('over the area as f⁗ is above 0', /S is over the area by 640\/3 − 1024\/5 = 128\/15, 4\.17% of it: f⁗ is above 0, so each parabola runs above the curve on the whole\./.test(r), r);
    t.ok('beside the trapezoids on the same strips', /The trapezoids on the same 2 strips give T = 288, over by 416\/5: 39\/4 ≈ 9\.75 times Simpson's gap\./.test(r), r);
    t.ok('checked against 4/180 × h⁴ × f⁗', /As a check, 4\/180 × h⁴ × f⁗ with f⁗ = 24 is 4\/180 × 2⁴ × 24 = 128\/15, the gap with its sign\./.test(r), r);
    t.eq('x⁴ is the pressed curve', await pressed(t), 'true,false,false');
    t.eq('nothing is found before a tap', await found(t), []);
    t.ok('there is nothing fewer or to go back to', await off(t, 'spwFewer') && await off(t, 'spwAgain'));
    t.eq('the figure draws the curve, one arch, its sliver, one middle height and two others', await marks(t), '1,1,1,1,2');

    // --- doubling ---
    await press(t, 'spwMore');
    r = await read(t);
    t.ok('four strips list the heights', /With n = 4 strips, h = 4\/4 = 1, and the heights at x = 0, 1, 2, 3, 4 are 0, 1, 16, 81, 256\./.test(r), r);
    t.ok('and weigh the odd ones four times', /= 1\/3 × \(0 \+ 256 \+ 4 × 82 \+ 2 × 16\) = 616\/3 ≈ 205\.333\./.test(r), r);
    t.ok('and the gap falls to a sixteenth', /Doubling the strips from 2 to 4 took the gap from 128\/15 to 8\/15, a sixteenth: halving h divides h⁴ by 16\./.test(r), r);
    t.ok('while the trapezoids miss by nearly forty times as much', /give T = 226, over by 106\/5: 159\/4 ≈ 39\.75 times Simpson's gap\./.test(r), r);
    t.eq('which is found, with going over', await found(t), ['beat', 'over', 'sixteenth']);
    t.ok('with a toast', /✓ .*Half the width, a sixteenth of the gap/.test(await toast(t)), await toast(t));
    t.eq('two arches, two slivers, two middle heights and three others', await marks(t), '1,2,2,2,3');
    await press(t, 'spwMore', 2);
    r = await read(t);
    t.ok('sixteen strips sum the odd and even heights', /With n = 16 strips, h = 4\/16 = 1\/4\. The ends are 0 and 256, the 8 odd heights add up to 12937\/32, and the 7 even ones inside to 1169\/4\./.test(r), r);
    t.ok('to within 0.01%', /= 19661\/96 ≈ 204\.802\./.test(r) && /S is over the area by 19661\/96 − 1024\/5 = 1\/480, 0\.00102% of it/.test(r), r);
    t.ok('which is found', (await found(t)).includes('close'));
    t.ok('the strips stop at sixteen', await off(t, 'spwMore'));
    await press(t, 'spwFewer');
    t.ok('halving them takes the gap back up sixteen times', /Halving the strips from 16 to 8 took the gap from 1\/480 to 1\/30, sixteen times as much: doubling h makes h⁴ sixteen times as big\./.test(await read(t)), await read(t));

    // --- f⁗ below 0 ---
    await pick(t, 1);
    r = await read(t);
    t.ok('the curve with f⁗ below 0 keeps eight strips and comes out under', /f\(x\) = 4x³ − x⁴ on \[0, 4\]\. The exact area is the integral, 256\/5 ≈ 51\.2\..*S is under the area by 256\/5 − 307\/6 = 1\/30, 0\.0651% of it: f⁗ is below 0, so each parabola runs below the curve on the whole\./.test(r), r);
    t.ok('with the check below 0', /f⁗ = −24 is 4\/180 × \(1\/2\)⁴ × \(−24\) = −1\/30, the gap with its sign\./.test(r), r);
    t.ok('which is found', (await found(t)).includes('under'));

    // --- the cubic ---
    await pick(t, 2);
    const banners = await t.ev(() => {
      const seen = [], real = Celebrate.banner;
      Celebrate.banner = (title, sub) => { seen.push(title + ' / ' + sub); };
      document.getElementById('spwAgain').click();
      Celebrate.banner = real;
      return seen;
    });
    r = await read(t);
    t.ok('the cubic is met exactly with two strips', /= 2\/3 × \(0 \+ 64 \+ 4 × 8 \+ 2 × 0\) = 64\. S is the area exactly: f⁗ = 0 on a cubic, so each parabola takes in on one strip just what it misses on the other\./.test(r), r);
    t.ok('where the trapezoids still miss', /The trapezoids on the same 2 strips give T = 80, over by 16, where Simpson's rule has no gap at all\./.test(r), r);
    t.eq('every goal can be found with the buttons', await found(t), ['beat', 'close', 'cubic', 'over', 'sixteenth', 'under']);
    t.ok('and the count says so', /6 of 6 found/.test(await t.ev(() => document.getElementById('spwGoals').innerText)));
    t.eq('the last one brings a banner', banners.join(), 'ARCH MASON / every curve cut two strips at a time');

    // --- every button and the drawing are named ---
    const unnamed = await t.ev(() => [...document.querySelectorAll('#s-simpson button')]
      .filter(b => !(b.getAttribute('aria-label') || b.innerText || '').trim()).length);
    t.eq('each button says what it does', unnamed, 0);
    t.eq('each curve button names its curve', await t.ev(() =>
      [...document.querySelectorAll('#spwSets button')].map(b => b.getAttribute('aria-label')).join(' | ')),
      'Cut the area under f(x) = x⁴, whose fourth derivative is 24 | Cut the area under f(x) = 4x³ − x⁴, whose fourth derivative is −24 | Cut the area under f(x) = x³, a cubic');
    t.eq('the drawing is named for a screen reader', await t.ev(() => document.querySelector('#spwFig svg').getAttribute('aria-label')),
      'f(x) = x³, a cubic, in gold from x = 0 to 4, with the area under it cut into 2 strips, a blue parabola through each pair of them, and the slivers between them in red');

    const fit = await t.ev(() => ({ w: document.documentElement.scrollWidth, vw: innerWidth }));
    t.ok('nothing runs off the side of a phone', fit.w <= fit.vw, JSON.stringify(fit));
    t.ok('the Simpson workshop changes nothing in the save', await t.ev(b => JSON.stringify(Game.s) === b, before));
    await t.ev(() => { Simp.pick(0); Simp.again(); UI.go('s-title'); });
  }
};
