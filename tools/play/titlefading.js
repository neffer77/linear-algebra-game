/* The title offers what is fading.
 *
 * A knight coming back after days away was sent straight to the map, where
 * the Fading card waited further down. Now the title's panel offers it first
 * ("⟳ 3 topics are fading, … most · earn 🪙 10 each and 🪙 25 more on the last, 🪙 55 in all"), naming the topic when
 * there is one, and one press starts the drill in the yard. Nothing fading,
 * nothing shown. These checks run on a phone. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'titlefading',
  title: 'The title offers what is fading · one press starts the drill, with its purse said',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const look = () => t.ev(() => { UI.go('s-title'); const e = document.getElementById('titleFading'); const r = e && e.getBoundingClientRect();
      return e ? { text: e.innerText.trim(), fits: r.right <= innerWidth && r.left >= 0, wide: document.documentElement.scrollWidth <= innerWidth + 1 } : null; });
    const fade = (n) => t.ev((n) => {
      const ks = Object.keys(TOPIC_LABEL).slice(0, n);
      ks.forEach((k, i) => { Game.s.topicStats[k] = { c: 5, w: 0, m: 0.9 - i * 0.02, seen: 5, last: 0, t: Date.now() - 40 * 864e5 }; });
      return { ks, labels: ks.map(k => TOPIC_LABEL[k]), fading: Mastery.fading().length, top: TOPIC_LABEL[Mastery.fading()[0]] };
    }, n);
    t.ok('nothing fading, nothing offered', await look() === null, 'an offer with nothing fading');
    let f = await fade(1), l = await look();
    t.ok('one topic is named, with its purse', f.fading === 1 && l && l.text === `⟳ ${f.labels[0]} is fading · earn 🪙 35 to bring it back` && l.fits && l.wide, JSON.stringify([f, l]));
    f = await fade(3); l = await look();
    t.ok('several are counted', f.fading === 3 && l && l.text === `⟳ 3 topics are fading, ${f.top} most · earn 🪙 10 each and 🪙 25 more on the last, 🪙 55 in all`, JSON.stringify([f, l]));
    const yard = await t.ev(() => { document.getElementById('titleFading').click();
      const on = document.querySelector('.screen.on'); return { on: on && on.id, mode: Train.mode, pool: Train.pool.length, run: document.getElementById('trainRun').style.display }; });
    t.ok('one press starts the fading drill in the yard', yard.on === 's-train' && yard.mode === 'fading' && yard.pool === 3 && yard.run === '', JSON.stringify(yard));
    await t.ev((ks) => { ks.forEach(k => { delete Game.s.topicStats[k]; }); Train.quit(); UI.go('s-map'); }, f.ks);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
