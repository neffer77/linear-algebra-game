/* Your own slips, checked.
 *
 * A slip that caught the knight this sitting comes back in Check the work as
 * the squire's. These checks miss a question in the yard on a named slip,
 * open Check the work on a phone and deal answers until the squire makes that
 * very slip, call it, and read the reveal naming it as the knight's own.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'ownslip',
  title: 'Your own slips, checked · a slip made this sitting comes back as the squire\'s, named as yours',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      for (const k of ['vecAdd', 'dot', 'mag', 'det2', 'matVec']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      UI.go('s-map'); UI.go('s-train');
    });
    await sleep(300);
    // a slip in the yard: a drill of one topic, answered on a named slip
    const slipped = await t.ev(async () => {
      for (const k of ['dot', 'mag', 'vecAdd', 'det2', 'matVec']) {
        Train.startPool(k);
        await new Promise(r => setTimeout(r, 150));
        const st = Train.step(), bad = (st.choices || []).find(c => c !== st.a && st.why && st.why[c]);
        if (!bad) { Train.renderPick && Train.renderPick(); continue; }
        Train.answer(null, bad);
        await new Promise(r => setTimeout(r, 150));
        return { k, mine: Slips.topics().includes(k) };
      }
      return null;
    });
    t.ok('a slip is made in the yard', !!slipped && slipped.mine, JSON.stringify(slipped));
    await t.ev(() => { UI.go('s-map'); UI.go('s-train'); });
    await sleep(300);
    await t.tap('trainCheck'); await sleep(250);
    const seen = await t.ev(async () => {
      for (let i = 0; i < 80; i++) {
        if (CheckWork.cur && CheckWork.cur.mine) {
          document.querySelector('#checkOpts .checkOpt[data-v="0"]').click();
          await new Promise(r => setTimeout(r, 100));
          return { say: document.getElementById('checkSay').textContent, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
        }
        CheckWork.ask(); await new Promise(r => setTimeout(r, 20));
      }
      return null;
    });
    t.ok('the squire makes that very slip, named as yours, on a phone', !!seen && seen.say.includes('It was a slip you made earlier this sitting: ') && seen.wide, JSON.stringify(seen));
    await t.tap('checkBack'); await sleep(200);
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
