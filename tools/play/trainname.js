/* Name it as you go.
 *
 * One more button under a drill in the Training Grounds: with it on, a right
 * answer is followed by four rules, and the knight says which one did the
 * work. These checks open a drill on a phone, answer with it off and see no
 * rules, turn it on, answer right, read the four rules, pick the topic's own
 * and read the tally, then turn it off. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const look = t => t.ev(() => {
  const box = document.getElementById('tNameIt'), opts = box ? [...box.querySelectorAll('.tNameOpt')] : [], tb = document.getElementById('tName');
  return { here: !!box, n: opts.length, mine: opts.filter(b => b.dataset.correct === '1').length, label: tb ? tb.textContent : null,
    fits: opts.every(b => b.getBoundingClientRect().right <= innerWidth + 1), wide: document.documentElement.scrollWidth <= innerWidth + 1,
    say: (document.getElementById('tNameSay') || {}).innerText || '' };
});
const right = t => t.ev(() => {
  if (Train.step() !== Train.cur) return false;
  const b = document.querySelector('#tChoices [data-correct="1"]'); if (!b) return false;
  b.click(); return true;
});

module.exports = {
  name: 'trainname',
  title: 'Name it as you go · a drill can ask for the rule after each right answer',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { Prefs.d.lessons = false; Game.s.topicStats.dot = { seen: 6, c: 5, w: 1 }; UI.go('s-train'); Train.startPool('dot'); });
    await sleep(200);
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    let r = await look(t);
    t.ok('a drill starts with the button off', r.label === '📜 Name the rule after: off', JSON.stringify(r));
    t.ok('a right answer is plainly answered', await right(t), 'no plain right answer to press');
    await sleep(200);
    r = await look(t);
    t.ok('with it off, no rules follow', !r.here, JSON.stringify(r));
    await t.ev(() => Train.next()); await sleep(150);
    await t.page.click('#tName'); await sleep(100);
    t.ok('the second riddle is plain too', await right(t), 'no plain right answer to press');
    await sleep(200);
    r = await look(t);
    t.ok('with it on, four rules follow a right answer, on a phone', r.here && r.n === 4 && r.mine === 1 && r.label === '📜 Name the rule after: on' && r.fits && r.wide, JSON.stringify(r));
    await t.ev(() => document.querySelector('#tNameOpts [data-correct="1"]').click());
    await sleep(150);
    r = await look(t);
    t.ok('naming the topic\'s own rule is said right and counted', r.say.includes('Right: that is the rule for Dot Product.') && r.say.includes('Named 1 of 1 as you went this sitting'), JSON.stringify(r));
    await t.page.click('#tName'); await sleep(100);
    r = await look(t);
    t.ok('the button turns it off', r.label === '📜 Name the rule after: off', JSON.stringify(r));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
    await t.ev(() => { Train.nameIt = false; Train.quit(); UI.go('s-title'); });
  }
};
