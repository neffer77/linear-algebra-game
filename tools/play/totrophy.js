/* Fights to the next trophy.
 *
 * The shelf in the knight's quarters named the champion whose place is empty.
 * These checks open the quarters on a phone and read how many fights stand
 * between the knight and that trophy, then let foes fall and read again.
 * Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'totrophy',
  title: 'Fights to the next trophy · the shelf says how many fights to the empty place',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Dara');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const read = () => t.ev(() => {
      Quarters.open();
      const el = document.querySelector('#qTrophies .toTrophy'), sub = document.querySelector('#qTrophies .sub');
      return { said: el ? el.textContent : null, n: el ? +el.dataset.n : 0, sub: sub.textContent.replace(/\s+/g, ' ').trim(),
        fits: !el || el.getBoundingClientRect().right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    const fall = ks => t.ev(ks => { ks.forEach(k => { Game.s.cleared[k] = 1; }); Game.save(); }, ks);

    let r = await read();
    const four = await t.ev(() => REALMS[0].foes.length);
    t.eq('a new knight is the whole first realm from a trophy', r.said, `🏆 ${four} fights to it, the champion last.`);
    t.ok('the line sits under the empty place', /the empty place is for .+\. 🏆/.test(r.sub), r.sub);
    t.ok('the line fits the phone', r.fits && r.wide, JSON.stringify(r));

    await fall(['0:0']);
    r = await read();
    t.eq('a foe falls and it counts down', r.n, four - 1);

    const left = await t.ev(() => REALMS[0].foes.slice(0, -1).map((f, i) => '0:' + i));
    await fall(left);
    r = await read();
    t.eq('only the champion left', r.said, '🏆 One fight to it: the champion.');

    await fall(['0:' + (four - 1)]);
    r = await read();
    t.ok('the next realm takes over', r.n === await t.ev(() => REALMS[1].foes.length) && /The Determinant Golem/.test(r.sub), JSON.stringify(r));

    await t.ev(() => { REALMS.forEach((x, ri) => x.foes.forEach((f, fi) => { Game.s.cleared[ri + ':' + fi] = 1; })); Game.save(); });
    r = await read();
    t.ok('a full shelf counts nothing', r.said === null && /the shelf is full/.test(r.sub), JSON.stringify(r));

    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
