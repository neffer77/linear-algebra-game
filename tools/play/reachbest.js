/* The best your gold reaches.
 *
 * The map's ready card named the cheapest upgrade that beats what is worn.
 * These checks fill the purse of a new knight on a phone and read the card:
 * rich, it names the strongest blade the gold already pays for; with only
 * enough for the cheapest, it adds nothing. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'reachbest',
  title: 'The best your gold reaches · the map\'s ready card names the strongest piece the purse pays for',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { UI.go('s-map'); UI.renderMap(); });
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const read = gold => t.ev(gold => {
      const g = Game.s; g.gold = gold; g.owned = {}; g.weapon = 'w0'; g.armor = 'a0';
      UI.go('s-map'); UI.renderMap();
      const card = document.getElementById('unlockReady'), el = card && card.querySelector('.reachBest'), b = el && el.getBoundingClientRect();
      return { card: card ? card.textContent : '', id: el ? el.dataset.id : null, text: el ? el.textContent : '',
               fits: !el || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, gold);

    let r = await read(420);
    t.ok('the card still names the cheapest upgrade', /Iron Shortsword is ready at the Smithy/.test(r.card), r.card);
    t.ok('and adds the strongest blade 420 gold pays for', r.id === 'w3' && r.text.startsWith('✨ Your gold reaches further: ') && /Determinant Cleaver, 🪙 300, hits for 27$/.test(r.text), JSON.stringify(r));
    t.ok('the line fits the phone', r.fits && r.wide, JSON.stringify(r));

    r = await read(65);
    t.ok('with only enough for the cheapest, it adds nothing', /Iron Shortsword is ready at the Smithy/.test(r.card) && r.id === null, JSON.stringify(r));

    await t.ev(() => { Game.s.gold = 0; UI.renderMap(); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
