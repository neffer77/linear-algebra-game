/* The war path at stake.
 *
 * The victory card counted victories in a row and the fall said the path had
 * ended, but the map, where the next fight is chosen, said nothing of the gold
 * riding on it. Now the hero card says it under what the fight pays. These
 * checks run on a 320px phone and check nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'herowarpath',
  title: 'The war path at stake · the hero card says what the next win adds',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const read = n => t.ev(n => {
      WarPath.n = n; Game.s.firstRun = true; Game.s.cleared['0:0'] = 'B'; UI.go('s-map'); UI.renderMap();
      const el = document.getElementById('heroWarPath'), pr = document.getElementById('heroPrize');
      if (!el) return { text: '' };
      const r = el.getBoundingClientRect();
      return { text: el.innerText.trim(), under: !!pr && pr.nextElementSibling === el, right: r.right, vw: innerWidth, w: document.documentElement.scrollWidth };
    }, n);
    const keep = await t.ev(() => ({ firstRun: Game.s.firstRun }));
    let p = await read(0);
    t.eq('before a first victory the card says nothing of a war path', p.text, '');
    p = await read(1);
    t.eq('one victory: the next win adds a tenth', p.text, '🔥 1 victory in a row: this win pays +10% gold. A fall ends it.');
    t.ok('it sits under what the fight pays', p.under, JSON.stringify(p));
    t.ok('it fits a 320px phone', p.right <= p.vw && p.w <= p.vw, JSON.stringify(p));
    p = await read(3);
    t.eq('three victories: the next adds three tenths', p.text, '🔥 3 victories in a row: this win pays +30% gold. A fall ends it.');
    p = await read(9);
    t.eq('a long path adds no more than half again', p.text, '🔥 9 victories in a row: this win pays +50% gold. A fall ends it.');
    await t.ev(k => { WarPath.n = 0; Object.assign(Game.s, k); Game.s.cleared = {}; UI.go('s-title'); }, keep);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
