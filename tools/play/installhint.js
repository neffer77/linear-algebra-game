/* The install hint keeps out of a fight.
 *
 * The hint that asks a player to install the game sits fixed at the foot of
 * the screen. In a fight that is where the answers are, and on a phone it
 * covered two of the four. These checks show it on the map as the game does
 * after a first win, then start a fight: the hint is put away without
 * counting as a dismissal, the answers are clear, and it can come again on a
 * later visit. The bar that offers a new version is left where it is.
 */
'use strict';

const bar = t => t.ev(() => { const el = document.getElementById('updateBar');
  return { on: el.classList.contains('on'), text: el.innerText.replace(/\s+/g, ' ').trim(), hint: !!el.dataset.hint }; });

module.exports = {
  name: 'installhint',
  title: 'The install hint keeps out of a fight',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Lunete');
    // a knight with a win, in a game served over the web and not yet installed
    await t.ev(() => { Game.s.stats.wins = 1; Game.s.cleared['0:0'] = 1; Keep.d.hintSeen = 0; Keep.d.dismissed = 0; Keep.served = () => true; UI.go('s-map'); Keep.maybeHint(); });
    let b = await bar(t);
    t.ok('the hint shows on the map', b.on && b.hint && b.text.startsWith('🛡️ Keep your knights safe.'), JSON.stringify(b));

    await t.ev(() => { Prefs.d.lessons = false; });
    await t.tap('heroGo');
    t.eq('a fight starts', await t.screen(), 's-battle');
    b = await bar(t);
    t.ok('the hint is put away for the fight', !b.on && !b.hint, JSON.stringify(b));
    t.ok('the answers are clear of the foot of the screen', await t.ev(() => {
      const el = document.getElementById('updateBar'), r = el.getBoundingClientRect();
      return getComputedStyle(el).display === 'none' || r.height === 0; }));
    t.eq('putting it away is not a dismissal', await t.ev(() => [Keep.d.hintSeen, Keep.d.dismissed].join()), '1,0');

    // it can come again on a later visit
    await t.ev(() => { Battle.flee(); UI.go('s-map'); Keep.maybeHint(); });
    b = await bar(t);
    t.ok('and it comes again later', b.on && b.hint, JSON.stringify(b));

    // the bar that offers a new version stays through a fight
    await t.ev(() => { Keep.offerUpdate({ postMessage() {} }); UI.go('s-battle'); });
    b = await bar(t);
    t.ok('a new version on offer is not put away by a fight', b.on && !b.hint && b.text.startsWith('A new version is ready.'), JSON.stringify(b));
    await t.ev(() => { document.getElementById('updateBar').classList.remove('on'); delete Keep.served; Keep.d.hintSeen = 0; Keep.save(); UI.go('s-title'); });
  }
};
