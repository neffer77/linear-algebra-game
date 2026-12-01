/* Right answers to solid.
 *
 * A drill question says how many right answers in a row would make its topic
 * solid. These checks drill a topic never met on a phone, read the count,
 * answer right and find it one step nearer by the model's own sum, miss and
 * find it further. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'tosolid',
  title: 'Right answers to solid · a drill says how many right in a row make its topic solid',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const k = await t.ev(() => { Prefs.d.lessons = false; const k = REALMS[0].pool[0]; UI.go('s-train'); Train.startPool(k); return k; });
    const read = () => t.ev(k => { const el = document.querySelector('#tTopic .toSolid'), r = el && el.getBoundingClientRect();
      return { n: el ? +el.dataset.n : null, text: el ? el.textContent : null, want: Mastery.toSolid(Game.s.topicStats[k] || { m: 0, seen: 0 }),
               fits: !!el && r.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; }, k);
    const answer = ok => t.ev(ok => { const st = Train.step(); const c = ok ? st.a : (st.choices || []).find(x => x !== st.a); Train.answer(null, c); Train.next(); }, ok);

    let r = await read();
    t.ok('a topic never met is six right from solid', r.n === 6 && r.text === '⭐ 6 right to solid', JSON.stringify(r));
    t.ok('the count fits the phone', r.fits && r.wide, JSON.stringify(r));
    await answer(true);
    r = await read();
    t.ok('a right answer counts it down by the model\'s own sum', r.n === r.want && r.n === 5, JSON.stringify(r));
    const before = r.n;
    await answer(false);
    r = await read();
    t.ok('a miss puts it back up', r.n === r.want && r.n > before, JSON.stringify(r));

    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
