/* A realm's topics, to drill.
 *
 * Under each realm in the Bestiary, the topics it tests were a plain line.
 * These checks clear the first realm, open the Bestiary on a phone, read the
 * topics back as chips, one a name, each with its band or "new", tap one and
 * find a drill of just that topic. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'besttopic',
  title: "A realm's topics, to drill · each topic under a Bestiary realm opens a drill of it",
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { Prefs.d.motion = false; ['0:0', '0:1', '0:2', '0:3'].forEach(k => { Game.s.cleared[k] = true; }); UI.go('s-map'); });
    await t.tap('btnBest');
    const r = await t.ev(() => {
      const box = document.querySelector('#bestR-0 .bestTests'), chips = [...box.querySelectorAll('.bestTopic')];
      const names = [...new Set(REALMS[0].pool.map(k => TOPIC_LABEL[k] || k))];
      return { names, wide: document.documentElement.scrollWidth <= innerWidth + 1,
        chips: chips.map(c => { const tag = c.querySelector('.mtag'), b = c.getBoundingClientRect();
          return { k: c.dataset.k, nm: c.firstChild.textContent, tag: tag ? tag.dataset.tag : null, fits: b.left >= 0 && b.right <= innerWidth + 1 }; }) };
    });
    t.ok('the realm names its topics as chips, one a name', r.chips.length === r.names.length && r.chips.every((c, i) => c.nm === r.names[i]), JSON.stringify(r));
    t.ok('each says "new" for a knight who has met none', r.chips.every(c => c.tag === 'new'), JSON.stringify(r.chips));
    t.ok('the chips fit the phone', r.wide && r.chips.every(c => c.fits), JSON.stringify(r));

    // tap the first: a drill of just that topic
    const k = r.chips[0].k;
    await t.ev(() => document.querySelector('#bestR-0 .bestTopic').click());
    t.eq('a tap opens the Training Grounds', await t.screen(), 's-train');
    const d = await t.ev(() => ({ pool: Train.pool, run: document.getElementById('trainRun').style.display }));
    t.ok('drilling just that topic', d.pool.length === 1 && d.pool[0] === k && d.run === '', JSON.stringify(d));

    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
