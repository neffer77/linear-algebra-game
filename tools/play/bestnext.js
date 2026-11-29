/* The next one into the light.
 *
 * The next foe on the knight's road stands among the Bestiary's shadows. Its
 * shadow is ringed, and a button under the shadows fights it, its name still
 * hidden. These checks run on a phone, tap it into a real fight and check
 * nothing new is saved.
 */
'use strict';

const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = {
  name: 'bestnext',
  title: 'The next one into the light · the Bestiary leads to its next shadow',
  viewport: { width: 360, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { Prefs.d.motion = false; UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    await t.ev(() => { Game.s.cleared['0:0'] = 'B'; UI.go('s-map'); });
    await t.tap('btnBest');
    await sleep(100);
    const p = await t.ev(() => {
      const bs = [...document.querySelectorAll('#bestList .bestDarkGo')], b = bs[0], r = b && b.getBoundingClientRect();
      const ring = [...document.querySelectorAll('#bestList .bestShade.next')];
      return { n: bs.length, ring: ring.map(x => x.id), text: b && b.innerText.trim(), page: b && b.closest('.panel').id, h: r && r.height, right: r && r.right,
               vw: innerWidth, w: document.documentElement.scrollWidth, shade: ring[0] && ring[0].innerText.trim(), nm: REALMS[0].foes[1].nm,
               outline: ring[0] && getComputedStyle(ring[0].querySelector('canvas')).outlineStyle };
    });
    t.ok('one button, on the page of the realm the road is in', p.n === 1 && p.page === 'bestR-0' && p.text === '⚔️ Bring the next one into the light', JSON.stringify(p));
    t.ok('the next foe\'s shadow is ringed, and only that one', p.ring.length === 1 && p.ring[0] === 'best-0-1' && p.outline === 'solid', JSON.stringify(p));
    t.ok('its name is still hidden', p.shade === '???' && !p.text.includes(p.nm), JSON.stringify(p));
    t.ok('it fits a phone and is big enough to tap', p.right <= p.vw && p.w <= p.vw && p.h >= 30, JSON.stringify(p));
    await t.ev(() => { Prefs.d.lessons = false; Elite.force = null; window.__odds = Elite.CHANCE; Elite.CHANCE = 0; document.querySelector('#bestList .bestDarkGo').click(); Elite.CHANCE = window.__odds; });
    await sleep(500);
    const f = { screen: await t.screen(), ...await t.ev(() => ({ nm: Battle.foe && Battle.foe.nm, nx: REALMS[0].foes[1].nm })) };
    t.ok('a tap fights the next foe on the road', f.screen === 's-battle' && f.nm === f.nx, JSON.stringify(f));
    await t.ev(() => { Battle.flee(); delete Game.s.cleared['0:0']; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
