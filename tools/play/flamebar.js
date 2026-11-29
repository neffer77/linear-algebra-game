/* The flame says it once.
 *
 * The map said a day streak twice, one above the other: "🔥 5" in the bar
 * along the top and "🔥 5 days running" on the card under it, which on a
 * phone pushed the practice and the bench lines down a row. The card no
 * longer says it. The flame in the bar is a button that says what it is when
 * tapped or read aloud. These checks play on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'flamebar',
  title: 'The flame says it once · the day streak is in the bar, tapped it says what it is, and the map card leaves it out',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const read = () => t.ev(() => {
      const b = document.querySelector('#hud .hudFlame'), r = b && b.getBoundingClientRect();
      return { flame: b ? b.innerText.trim() : null, label: b ? b.getAttribute('aria-label') : null, tag: b ? b.tagName : null,
        chips: [...document.querySelectorAll('#heroCard .hchip')].map(c => c.dataset.chip),
        card: (document.getElementById('heroCard') || {}).innerText || '',
        fits: !r || r.right <= innerWidth + 1, tall: !r || r.height >= 30 };
    });
    // one day is no streak: nothing in the bar
    await t.ev(() => { Game.s.streak = { days: 1, last: null }; UI.go('s-map'); });
    await sleep(300);
    let m = await read();
    t.ok('one day shows no flame', m.flame === null && !/days running/.test(m.card), JSON.stringify(m));

    await t.ev(() => { Game.s.streak = { days: 5, last: null }; UI.go('s-map'); });
    await sleep(300);
    m = await read();
    t.ok('five days: the bar has the flame, as a button', m.flame === '🔥 5' && m.tag === 'BUTTON', JSON.stringify(m));
    t.ok('read aloud, it says what it is', m.label === '🔥 5 days running · come back tomorrow to keep it lit', m.label);
    t.ok('the card under it does not say it again', !m.chips.includes('streak') && !/days running/.test(m.card), JSON.stringify(m.chips));
    t.ok('and the flame fits the phone and is big enough to tap', m.fits && m.tall, JSON.stringify(m));

    await t.ev(() => { window.__toasts = []; const o = UI.toast; window.__toast = o; UI.toast = s => { window.__toasts.push(s); o.call(UI, s); }; document.querySelector('#hud .hudFlame').click(); });
    const said = await t.ev(() => { UI.toast = window.__toast; return window.__toasts; });
    t.ok('a tap says what it is', said.length === 1 && said[0] === '🔥 5 days running · come back tomorrow to keep it lit', JSON.stringify(said));
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
