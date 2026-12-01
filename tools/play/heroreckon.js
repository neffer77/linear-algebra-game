/* The odds on the map card.
 *
 * The card the map opens on offers the next fight. These checks open it on a
 * phone and read the reckoning under the foe: blows to fell it and blows that
 * fell you, by the game's own sum, red when the foe would win the race.
 * Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'heroreckon',
  title: 'The odds on the map card · the card the map opens on reckons the next fight',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const read = hp => t.ev(hp => {
      const g = Game.s; g.firstRun = 1; if (hp) g.hp = hp;
      UI.go('s-map'); UI.renderMap();
      const el = document.querySelector('#heroReckon .reckon'), b = el && el.getBoundingClientRect(), nx = UI.nextFoe(), s = nx && Reckon.of(nx.f, g);
      return { blows: el ? +el.dataset.blows : null, falls: el ? +el.dataset.falls : null, want: s && [s.blows, s.falls], text: el ? el.textContent : '',
               red: !!el && /ff8f6b/.test(el.getAttribute('style') || ''), redWant: !!s && s.falls <= s.blows,
               fight: !!document.querySelector('#heroGo[data-hero="fight"]'),
               fits: !!el && b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, hp);
    await read(0);
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());

    let r = await read(0);
    t.ok('the card that offers the fight reckons it, by the game\'s own sum', r.fight && r.want && r.blows === r.want[0] && r.falls === r.want[1]
      && r.text.startsWith(`🗡️ ${r.blows} plain `) && r.text.includes(`💔 ${r.falls} of its `), JSON.stringify(r));
    t.ok('in red exactly when the foe would fell you first', r.red === r.redWant, JSON.stringify(r));
    t.ok('the line fits the phone', r.fits && r.wide, JSON.stringify(r));

    r = await read(1);
    t.ok('at one health, one of its blows fells you and the line is red', r.falls === 1 && r.red, JSON.stringify(r));

    await t.ev(() => { Game.s.hp = Game.maxHp(); UI.renderMap(); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
