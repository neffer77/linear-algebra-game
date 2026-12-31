/* The mistake book, deeper.
 *
 * A miss that has caught you three times shows its working before it is
 * asked; the book names the topic most missed; the learning plan drills the
 * book's topics. These checks fill a new knight's book on a phone, read the
 * panel and the plan's drill, and retry the stubborn miss.
 */
'use strict';

module.exports = {
  name: 'missmore',
  title: 'The mistake book, deeper · the stubborn miss shows its working first',
  viewport: { width: 360, height: 780 },
  missbook: true,
  plan: true,
  async run(t) {
    await t.newKnight('Ada');
    const r = await t.ev(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const y = new Date(); y.setDate(y.getDate() - 1); const d = dayKey(y);
      Game.s.missBook = [
        { k: 'dot', q: '(1,2)·(3,4) = ?', a: '11', ch: ['11', '10', '7', '14'], ex: '1·3 + 2·4 = 11', why: {}, d, n: 2 },
        { k: 'dot', q: '(2,0)·(5,1) = ?', a: '10', ch: ['10', '5', '11', '2'], ex: '2·5 + 0·1 = 10', why: {}, d },
        { k: 'mag', q: '|(3,4)| = ?', a: '5', ch: ['5', '7', '25', '1'], ex: '√(9+16) = 5', why: {}, d },
      ];
      Game.save();
      UI.go('s-train'); Train.renderPick(); await wait(100);
      const out = { most: (document.getElementById('missMost') || {}).textContent || '', plan: ((document.getElementById('plan_misses') || {}).textContent || '').replace(/\s+/g, ' ') };
      MissBook.ask(); await wait(50);
      out.first = ((document.getElementById('missFirst') || {}).textContent || '').replace(/\s+/g, ' ');
      out.wide = document.documentElement.scrollWidth <= innerWidth + 1;
      return out;
    });
    t.ok('the book names the topic most missed', /Most missed: .*2 riddles in the book/.test(r.most), JSON.stringify(r));
    t.ok('the plan drills the book\'s topics', /The topics of your misses.*2 topics mixed/.test(r.plan), r.plan);
    t.ok('the stubborn miss shows its working before it is asked', /caught you 3 times\. Read the working first/.test(r.first) && /= 11/.test(r.first), r.first);
    t.ok('it fits a phone', r.wide);
  },
};
