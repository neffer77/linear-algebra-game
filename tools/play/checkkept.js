'use strict';

const { sleep } = require('./harness');

const look = t => t.ev(() => {
  const opts = [...document.querySelectorAll('#checkOpts .checkOpt')], shown = document.getElementById('checkShown');
  const say = document.getElementById('checkSay'), tally = document.getElementById('checkTally'), c = CheckWork.cur;
  return { shown: shown ? shown.textContent.trim() : null, n: opts.length, truth: c ? c.slip === null : null, a: c ? String(c.st.a) : null,
    marked: opts.map(b => b.classList.contains('right') ? 'R' : b.classList.contains('wrong') ? 'W' : b.classList.contains('faded') ? 'f' : '-').join(''),
    say: say ? say.textContent.trim() : '', drill: !!document.getElementById('checkDrillIt'), tally: tally ? tally.textContent.trim() : null,
    key: c && c.k, fits: opts.every(b => b.getBoundingClientRect().right <= innerWidth + 1), wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'checkkept',
  checkkept: true,
  title: 'Checks kept · every squire\'s answer checked is counted all told, with the longest run',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => {
      for (const k of ['vecAdd', 'dot', 'mag', 'det2', 'matVec']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      UI.go('s-map'); UI.go('s-train');
    });
    await t.ev(() => document.getElementById('trainCheck').click());
    await sleep(300);
    const call = async (right) => {
      const a = await look(t);
      await t.ev(([truth, right]) => document.querySelectorAll('#checkOpts .checkOpt')[(truth === right) ? 0 : 1].click(), [a.truth, right]);
      await sleep(300);
      const kept = await t.ev(() => { const e = document.getElementById('checkKept'); return e ? e.textContent.trim() : null; });
      await t.ev(() => document.getElementById('checkNext').click());
      await sleep(300);
      return kept;
    };
    let k = await call(true);
    t.ok('a first check says no count', k === null, String(k));
    t.eq('and is kept on the save', await t.ev(() => JSON.stringify(Game.s.checks)), '{"n":1,"r":1,"best":1}');
    k = await call(true);
    t.eq('the second counts them all told, the longest run', k, '🧐 2 of 2 checked rightly all told. 2 in a row: your longest run.');
    k = await call(false);
    t.eq('a wrong call is counted too', k, '🧐 2 of 3 checked rightly all told.');
    await call(true); await call(true);
    await t.ev(() => document.getElementById('checkBack').click());
    await sleep(200);
    const b = await t.ev(() => document.getElementById('trainCheck').textContent.replace(/\s+/g, ' '));
    t.ok('from five, the drill\'s button says how often all told', b.includes('· 80% called rightly of 5'), b);
    t.ok('and fits a 360px phone', await t.ev(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await t.ev(() => UI.go('s-map'));
  },
};
