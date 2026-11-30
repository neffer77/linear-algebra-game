/* The road to the next chapter.
 *
 * The Saga's next unread chapter carries the fight that leads to it: the
 * first foe still standing in that realm, with how many stand between it and
 * the boss, and once the road reaches it, the boss itself. These checks run
 * on a phone, tap it into a real fight and check nothing new is saved.
 */
'use strict';

const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = {
  name: 'sagaroad',
  title: 'The road to the next chapter · the Saga leads to the fight that tells it',
  viewport: { width: 360, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { Prefs.d.motion = false; UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    await t.tap('btnSaga');
    const look = () => t.ev(() => {
      const b = document.getElementById('sagaGo'), card = b && b.closest('.sagaCh'), r = b && b.getBoundingClientRect();
      return b && { text: b.innerText.trim(), card: card.id, ri: +b.dataset.ri, fi: +b.dataset.fi, h: r.height, right: r.right, vw: innerWidth,
                    w: document.documentElement.scrollWidth, n: document.querySelectorAll('#sagaGo').length, foe0: REALMS[0].foes[0].nm, boss0: REALMS[0].foes[3].nm };
    });
    let p = await look();
    t.ok('a new knight is pointed to the first foe of the Vale, with two more before its boss',
      !!p && p.n === 1 && p.card === 'saga-0' && p.ri === 0 && p.fi === 0 && p.text === `⚔️ Fight ${p.foe0} · 2 more before the boss`, JSON.stringify(p));
    t.ok('it fits a phone and is big enough to tap', p.right <= p.vw && p.w <= p.vw && p.h >= 30, JSON.stringify(p));
    await t.ev(() => { Game.s.cleared['0:0'] = Game.s.cleared['0:1'] = Game.s.cleared['0:2'] = 'B'; Saga.render(); });
    p = await look();
    t.ok('once the road reaches it, the boss itself', p.fi === 3 && p.text === `⚔️ Face ${p.boss0}`, JSON.stringify(p));
    await t.ev(() => { Prefs.d.lessons = false; Elite.force = null; window.__odds = Elite.CHANCE; Elite.CHANCE = 0; document.getElementById('sagaGo').click(); Elite.CHANCE = window.__odds; });
    await sleep(500);
    const f = { screen: await t.screen(), ...await t.ev(() => ({ nm: Battle.foe && Battle.foe.nm, ri: Battle.ri, fi: Battle.fi })) };
    t.ok('a tap starts that fight', f.screen === 's-battle' && f.nm === p.boss0, JSON.stringify(f));
    await t.ev(() => { Battle.flee(); ['0:0', '0:1', '0:2'].forEach(k => delete Game.s.cleared[k]); UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
