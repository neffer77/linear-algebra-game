/* Practise what the next fight asks.
 *
 * The map card's practise chip offered the weakest topic anywhere, so a knight
 * about to face the Matrix Marches could be sent to drill vectors they will
 * not meet there. It now offers the shakiest topic the next realm draws its
 * riddles from, when one is below steady, and names the foe that asks it;
 * otherwise the weakest topic anywhere, as before. These checks play it on a
 * phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'practisefirst',
  title: 'Practise what the next fight asks · the map chip prefers the next realm\'s shaky topic',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const chip = () => t.ev(() => {
      UI.go('s-map');
      const c = document.querySelector('#heroCard [data-chip="weak"]');
      return c ? { text: c.textContent.trim(), key: c.dataset.key, soon: c.dataset.soon || null,
        wide: document.documentElement.scrollWidth <= innerWidth + 1,
        fits: c.getBoundingClientRect().right <= innerWidth + 1 } : null;
    });
    const set = (k, m) => t.ev(([k, m]) => { Game.s.topicStats[k] = { c: 1, w: 3, m, seen: 4, last: 0, t: Date.now() }; }, [k, m]);

    await t.ev(() => {
      window.__ps = JSON.stringify({ cleared: Game.s.cleared, stats: Game.s.topicStats });
      REALMS[0].foes.forEach((f, i) => Game.s.cleared['0:' + i] = 1);
    });
    const foe = await t.ev(() => REALMS[1].foes[0].nm);
    await set('dot', 0.2); await set('matVec', 0.45);
    const ahead = await chip();
    t.eq('a shaky topic of the next realm is offered before a weaker one behind', ahead && ahead.key, 'matVec');
    t.ok('and the chip names the foe that may ask it', ahead && ahead.text.endsWith(`· ${foe} may ask it`) && ahead.soon === '1', ahead && ahead.text);
    t.ok('and fits a phone', ahead && ahead.wide && ahead.fits, JSON.stringify(ahead));

    await t.ev(() => document.querySelector('#heroCard [data-chip="weak"]').click());
    const goes = await t.ev(() => ({ screen: document.querySelector('.screen.on').id, key: Train.cur && Train.cur.key }));
    t.ok('tapping it drills that topic in the yard', goes.screen === 's-train' && goes.key === 'matVec', JSON.stringify(goes));

    await set('matVec', 0.9);
    const behind = await chip();
    t.ok('once the realm is steady the weakest topic anywhere is offered, without naming a foe',
      behind && behind.key === 'dot' && !behind.soon && !/ask it|weak point/.test(behind.text), behind && behind.text);

    await set('dot', 0.9);
    t.eq('with nothing shaky there is no chip', await chip(), null);

    await t.ev(() => { const s = JSON.parse(window.__ps); Game.s.cleared = s.cleared; Game.s.topicStats = s.stats; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
