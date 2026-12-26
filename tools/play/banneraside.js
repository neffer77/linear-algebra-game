/* A cheer set aside.
 *
 * Scrolled down to the riddle on a phone, a streak banner could only sit on
 * the riddle's heading: the arena it belongs over was off the top of the
 * screen. These checks fight on a phone, scroll the arena's middle off the
 * top, and raise a cheer and a paid bounty's banner: the cheer is not drawn,
 * the bounty's news still shows at the top; scrolled back, the cheer shows
 * over the arena again.
 */
'use strict';

const { sleep } = require('./harness');

const raise = (t, keep) => t.ev(keep => {
  const el = document.getElementById('bigBanner');
  window.__drawn = [];
  const mo = new MutationObserver(() => { if (el.classList.contains('on')) window.__drawn.push(el.style.top); });
  mo.observe(el, { attributes: true, attributeFilter: ['class'] });
  window.__mo = mo;
  Celebrate.banner(keep ? '📜 BOUNTY CLAIMED' : 'NICE!', keep ? '+🪙 40' : 'three in a row', null, null, keep);
}, keep);
const drawn = async (t) => { await sleep(1500); return t.ev(() => { window.__mo.disconnect(); return window.__drawn.slice(); }); };

module.exports = {
  name: 'banneraside',
  title: 'A cheer set aside · scrolled down to the riddle, a streak banner keeps off it',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { Prefs.d.motion = true; Prefs.d.lessons = false; Battle.begin(0, 0); scrollTo(0, 0); });
    await sleep(1500);
    await raise(t, false);
    let d = await drawn(t);
    t.ok('with the arena in view, a cheer shows over it', d.length >= 1 && parseInt(d[0], 10) >= 8, JSON.stringify(d));

    const off = await t.ev(() => { const sc = document.getElementById('sceneWrap'), r = sc.getBoundingClientRect(); scrollBy(0, r.top + r.height / 2 + 40); const q = sc.getBoundingClientRect(); return q.top + q.height / 2 - 28; });
    t.ok('the page scrolls the arena\'s middle off the top', off < 8, String(off));
    await raise(t, false);
    d = await drawn(t);
    t.eq('scrolled down to the riddle, a cheer is not drawn over it', d.length, 0);
    await raise(t, true);
    d = await drawn(t);
    t.ok('a paid bounty\'s news still shows, at the top', d.length >= 1 && d[0] === '8px', JSON.stringify(d));

    // a fight's toast: slim at the very top while the riddle is scrolled up, over the arena once it is back
    const toastUp = await t.ev(() => { UI.toast('🤺 Riposte!'); const b = document.getElementById('toasts'), r = b.getBoundingClientRect(); return { slim: b.classList.contains('slim'), top: Math.round(r.top) }; });
    t.ok('scrolled down to the riddle, a toast sits slim at the very top, clear of the riddle', toastUp.slim && toastUp.top <= 6, JSON.stringify(toastUp));
    const toastArena = await t.ev(() => { scrollTo(0, 0); UI.toast('🌕 A gold moon'); const b = document.getElementById('toasts'), sc = document.getElementById('sceneWrap').getBoundingClientRect(), r = b.getBoundingClientRect(); return { slim: b.classList.contains('slim'), top: Math.round(r.top), arenaTop: Math.round(sc.top), arenaBottom: Math.round(sc.bottom) }; });
    t.ok('with the arena in view, a toast sits on the arena', !toastArena.slim && toastArena.top >= toastArena.arenaTop && toastArena.top < toastArena.arenaBottom, JSON.stringify(toastArena));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
    await t.ev(() => { Battle.flee(); scrollTo(0, 0); UI.go('s-title'); });
  }
};
