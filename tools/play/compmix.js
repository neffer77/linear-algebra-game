/* A strand, practised mixed.
 *
 * The competency map marks the strand you are on. These checks seed a knight
 * who has met one Vectors topic (no button yet), then three (a button counting
 * three, on that strand only), press it, and assert that the training ground
 * opens with exactly those three topics, that it fits a phone, and that the map
 * adds nothing to the save.
 */
'use strict';

const meet = keys => {
  for (const k of keys) {
    const r = Mastery.rec(k);
    Object.assign(r, { m: 0.3, seen: 4, c: 1, w: 3, last: Game.s.qCount, t: Date.now() });
  }
  Game.save();
};

module.exports = {
  name: 'compmix',
  title: 'A strand, practised mixed · the strand you are on drills the topics in it you have met',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Mira');

    await t.ev(`(${meet})(['vecAdd'])`);
    const one = await t.ev(() => { UI.go('s-comp'); return document.querySelectorAll('.compMix').length; });
    t.eq('one met topic is no mix yet: the map offers no mixed drill', one, 0);

    await t.ev(`(${meet})(['dot','mag'])`);
    const seen = await t.ev(() => {
      UI.go('s-comp');
      const bs = [...document.querySelectorAll('.compMix')];
      const b = bs[0], p = b && b.closest('.cstrand');
      const r = b && b.getBoundingClientRect();
      return { n: bs.length, strand: p && p.dataset.strand, here: !!(p && p.classList.contains('here')),
               text: b ? b.textContent : '', id: b && b.id,
               fits: !!r && r.left >= 0 && r.right <= window.innerWidth + 1,
               sw: document.documentElement.scrollWidth, w: window.innerWidth,
               want: 'compMix' + STRANDS.findIndex(s => s[0] === 'Vectors') };
    });
    t.eq('three met Vectors topics: exactly one mixed drill on the map', seen.n, 1);
    t.ok('it sits on Vectors, the strand marked you are here', seen.strand === 'Vectors' && seen.here, JSON.stringify(seen));
    t.ok('it counts the three topics met', seen.text.includes('the 3 topics you have met'), seen.text);
    t.eq('and points at its own strand', seen.id, seen.want);
    t.ok('the button fits the phone', seen.fits && seen.sw <= seen.w, JSON.stringify(seen));

    const before = await t.ev(() => JSON.stringify(Game.s));
    const went = await t.ev(() => {
      document.querySelector('.compMix').click();
      return { scr: document.querySelector('.screen.on').id, pool: Train.pool.slice().sort(), title: Train.title };
    });
    t.eq('pressing it opens the training ground', went.scr, 's-train');
    t.eq('with exactly the three topics met', went.pool, ['dot', 'mag', 'vecAdd']);
    t.ok('named for the strand', /Vectors mixed/.test(went.title), went.title);

    const same = await t.ev(b => { UI.go('s-comp'); return JSON.stringify(Game.s) === b; }, before);
    t.ok('the map and its button add nothing to the save', same);
    await t.ev(() => UI.go('s-title'));
  }
};
