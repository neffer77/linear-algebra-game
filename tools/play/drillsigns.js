/* The Training Grounds tells its drills apart.
 *
 * At the top of the Training Grounds, "Bring back what's fading" and "Review
 * what's due" both wore ⟳, so two buttons in a row looked alike on a phone.
 * The due drill is 📅 now. And a knight with only something fading was told
 * "the game will start tracking which topics need work", though it already
 * was. These checks play on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'drillsigns',
  title: 'The Training Grounds tells its drills apart · fading ⟳, weakest ⚠️, due 📅, and no "not tracking yet" once something fades',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const set = (f, w, d) => t.ev(([f, w, d]) => {
      if (!window.__m) window.__m = { f: Mastery.fading, w: Mastery.weakest, d: Mastery.dueList };
      Mastery.fading = () => f.slice(); Mastery.weakest = () => w.slice(); Mastery.dueList = () => d.slice();
      UI.go('s-train'); Train.renderPick();
      const pick = document.getElementById('trainPick');
      return { btns: [...pick.querySelectorAll('button[onclick^="Train.startPool(\'fading\'"], button[onclick^="Train.startPool(\'weak\'"], button[onclick^="Train.startPool(\'due\'"]')]
        .map(b => b.innerText.trim().split(/\s+/)[0]), empty: /start tracking which topics need work/.test(pick.innerText),
        fits: [...pick.querySelectorAll('.btn')].every(b => b.getBoundingClientRect().right <= innerWidth + 1) };
    }, [f, w, d]);
    let m = await set(['matVec'], [], []);
    t.ok('with only something fading, its drill is shown', JSON.stringify(m.btns) === JSON.stringify(['⟳']), JSON.stringify(m));
    t.ok('and the knight is not told tracking has yet to start', !m.empty, JSON.stringify(m));
    m = await set(['matVec'], ['dot'], ['matVec', 'det2']);
    t.ok('fading, weakest and due each wear a sign of their own', JSON.stringify(m.btns) === JSON.stringify(['⟳', '⚠️', '📅']), JSON.stringify(m.btns));
    t.ok('and every drill fits the phone', m.fits, JSON.stringify(m));
    m = await set([], [], []);
    t.ok('with nothing tracked yet, it still says the game will start tracking', m.btns.length === 0 && m.empty, JSON.stringify(m));
    await t.ev(() => { Mastery.fading = window.__m.f; Mastery.weakest = window.__m.w; Mastery.dueList = window.__m.d; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
