/* Taught, to drill.
 *
 * Under "What this fight taught", each topic the fight moved is a link that
 * opens a drill of just that topic. These checks lay out a fight's record on
 * a phone, read each topic as a link that fits its line, tap one and find a
 * drill of it. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'learngo',
  title: 'Taught, to drill · a topic a fight moved opens a drill of it',
  viewport: { width: 360, height: 760 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const r = await t.ev(() => {
      const [a, b] = [...new Set(REALMS[0].pool)];
      Battle.learned = { [a]: { from: 0.3, to: 0.62 }, [b]: { from: 0.55, to: 0.4 } }; Battle.mode = 'map';
      UI.go('s-result');
      document.getElementById('resultBody').innerHTML = `<div class="panel center">${Battle.learnedHtml()}</div>`;
      const rows = [...document.querySelectorAll('[data-learned]')].map(row => { const go = row.querySelector('.lrnGo'), rb = row.getBoundingClientRect();
        return { k: row.dataset.learned, go: go ? go.dataset.k : null, nm: go ? go.textContent : null, want: TOPIC_LABEL[row.dataset.learned],
          fits: !!go && go.getBoundingClientRect().right <= rb.right + 1 && rb.right <= innerWidth + 1 }; });
      return { a, b, rows, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('each topic the fight moved is a link to its own drill', r.rows.length === 2 && r.rows.every(x => x.go === x.k && x.nm === x.want), JSON.stringify(r.rows));
    t.ok('and fits its line on the phone', r.wide && r.rows.every(x => x.fits), JSON.stringify(r));

    // the one that fell: tap it
    await t.ev(k => document.querySelector(`[data-learned="${k}"] .lrnGo`).click(), r.b);
    t.eq('a tap opens the Training Grounds', await t.screen(), 's-train');
    const d = await t.ev(() => ({ pool: Train.pool, run: document.getElementById('trainRun').style.display }));
    t.ok('drilling just that topic', d.pool.length === 1 && d.pool[0] === r.b && d.run === '', JSON.stringify(d));

    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
