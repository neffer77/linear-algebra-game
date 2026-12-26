/* Jump to a realm in the Bestiary.
 *
 * Eight realms make the Bestiary a long scroll on a phone. Now a row of small
 * numbered stops under its count, one per realm with how much of it is
 * beaten, jumps straight to that realm's page; the realm the road is in is
 * marked with a sword. These checks run on a phone.
 * Nothing new is saved.
 */
'use strict';

const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = {
  name: 'bestjump',
  title: 'Jump to a realm in the Bestiary · one stop per realm',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    await t.ev(() => { ['0:0', '0:1', '0:2', '0:3', '1:0'].forEach(k => { Game.s.cleared[k] = 'B'; }); UI.go('s-map'); });
    await t.tap('btnBest');
    await sleep(100);
    let p = await t.ev(() => {
      const s = [...document.querySelectorAll('#bestJump .bjump')];
      return { n: s.length, realms: REALMS.length, texts: s.map(b => b.innerText.trim()), done: s.map(b => b.classList.contains('done')),
               h: Math.min(...s.map(b => b.getBoundingClientRect().height)), right: Math.max(...s.map(b => b.getBoundingClientRect().right)),
               rows: new Set(s.map(b => Math.round(b.getBoundingClientRect().top))).size, vw: innerWidth, w: document.documentElement.scrollWidth,
               label: s[1] ? s[1].getAttribute('aria-label') : '', nm: REALMS[1].nm, f1: REALMS[1].foes.length,
               road: s.map(b => b.classList.contains('road')) };
    });
    t.ok('one stop per realm, numbered, with how much of it is beaten',
      p.n === p.realms && p.texts[0] === '1 · 4/4' && p.texts[2] === `3 · 0/${p.f1}`, JSON.stringify(p));
    t.ok('the realm the road is in is marked with a sword, and said aloud', p.road.filter(x => x).length === 1 && p.road[1]
      && p.texts[1] === `⚔️ 2 · 1/${p.f1}` && p.label === `${p.nm}: 1 of ${p.f1} beaten, the next fight is here`, JSON.stringify(p));
    t.ok('a realm beaten through is filled in', p.done[0] && !p.done[1], JSON.stringify(p.done));
    t.ok('the stops wrap on a phone and are big enough to tap', p.right <= p.vw && p.w <= p.vw && p.rows <= 3 && p.h >= 30, JSON.stringify(p));
    await t.ev(() => document.querySelector('#bestJump .bjump[data-ri="5"]').click());
    // a smooth scroll takes longer the further it goes: wait until it has come to rest, not a fixed time
    await sleep(300);
    for (let i = 0, last = -1; i < 30; i++) { const y = await t.ev(() => Math.round(scrollY)); if (y === last) break; last = y; await sleep(150); }
    p = await t.ev(() => { const r = document.getElementById('bestR-5').getBoundingClientRect(), d = document.scrollingElement;
      return { top: Math.round(r.top), vh: innerHeight, y: Math.round(scrollY), bottom: d.scrollTop + innerHeight >= d.scrollHeight - 2 }; });
    // to the top, or as far as the page goes when the realms below are too short to let it reach
    t.ok('a tap brings that realm\'s page to the top', p.y > 0 && p.top >= -2 && (p.top < 60 || (p.bottom && p.top < p.vh / 2)), JSON.stringify(p));
    await t.ev(() => { ['0:0', '0:1', '0:2', '0:3', '1:0'].forEach(k => delete Game.s.cleared[k]); scrollTo(0, 0); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
