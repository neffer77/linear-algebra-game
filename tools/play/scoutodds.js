/* The weak point, reckoned.
 *
 * The victory card offers to scout the next foe's weak point. These checks
 * read, over that offer on a phone, what the weak point is worth in plain
 * blows of the blade worn: anywhere, on it, and once scouted, by the fight's
 * own blade and the weak point's own multipliers; a better blade takes
 * fewer; and the line stays over the word once the knight is prepared.
 * Nothing new is saved.
 */
'use strict';

const read = (t) => t.ev(() => {
  const nx = UI.nextFoe();
  let box = document.getElementById('scoutTest');
  if (!box) { box = document.createElement('div'); box.id = 'scoutTest'; document.querySelector('.screen.on').appendChild(box); }
  box.innerHTML = Scout.html(nx);
  const e = document.getElementById('scoutOdds'), b = Reckon.blow(), n = m => Math.ceil(nx.f.hp / (b * m));
  return { text: e ? e.textContent : null, d: e ? [+e.dataset.plain, +e.dataset.weak, +e.dataset.prep] : null,
    want: [n(1), n(Weak.MUL), n(Weak.PREP)], ready: !!document.getElementById('scoutReady'), go: !!document.getElementById('scoutGo'),
    above: !!e && !!e.nextElementSibling && ['scoutGo', 'scoutReady'].includes(e.nextElementSibling.id),
    fits: !!e && e.getBoundingClientRect().right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1 };
});

module.exports = {
  name: 'scoutodds',
  title: 'The weak point, reckoned · the scouting offer says what the next foe\'s weak point is worth in plain blows',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => UI.go('s-map'));
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    let r = await read(t);
    t.ok('over the scouting offer, its blows anywhere, on its weak point and once scouted', !!r.text && r.go && r.above
      && JSON.stringify(r.d) === JSON.stringify(r.want) && r.text === `🎯 ${r.want[0]} plain blows fell it · ${r.want[1]} on its weak point · ${r.want[2]} once scouted`, JSON.stringify(r));
    t.ok('it fits the phone', r.fits, JSON.stringify(r));

    const was = r.want;
    await t.ev(() => { Game.s.weapon = 'w2'; });
    r = await read(t);
    t.ok('a better blade takes fewer', JSON.stringify(r.d) === JSON.stringify(r.want) && r.want[0] < was[0], JSON.stringify([r.want, was]));

    await t.ev(() => { const nx = UI.nextFoe(); Scout.at = { ri: nx.ri, fi: nx.fi }; });
    r = await read(t);
    t.ok('once prepared, the line stays over the word', r.ready && !r.go && r.above && JSON.stringify(r.d) === JSON.stringify(r.want), JSON.stringify(r));

    await t.ev(() => { Scout.at = null; Game.s.weapon = 'w0'; const b = document.getElementById('scoutTest'); if (b) b.remove(); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
