/* Toasts on a phone.
 *
 * A toast sat at the foot of the screen, over the skill bar in a fight, and
 * took the tap meant for Ward or Insight; two toasts at once (an omen and a
 * foe's greeting open most fights) sat one on the other and read as neither.
 * Now a toast never takes a tap, a second stands above the first, and in a
 * fight they show over the scene, clear of the question and its answers.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'toasts',
  title: 'Toasts · never take a tap, never sit on each other, clear of the answers in a fight',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const read = () => [...document.querySelectorAll('.toast')].map(d => {
      const r = d.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, events: getComputedStyle(d).pointerEvents,
               through: document.elementFromPoint(cx, cy) !== d && !d.contains(document.elementFromPoint(cx, cy)) };
    });
    const apart = list => list.every((a, i) => list.every((b, j) => i >= j || a.bottom <= b.top || b.bottom <= a.top));

    // on the map: at the foot of the screen, and a tap goes through to what lies under it
    const map = await t.ev((src) => {
      const read = eval(src);
      document.querySelectorAll('.toast').forEach(d => d.remove());
      UI.go('s-map'); window.scrollTo(0, 0);
      UI.toast('🔥 One');
      return read();
    }, read.toString());
    t.ok('on the map a toast sits at the foot of the screen', map.length === 1 && map[0].bottom > 844 - 120, JSON.stringify(map));
    t.ok('and a tap goes through it to what lies under it', map[0].events === 'none' && map[0].through, JSON.stringify(map));
    await sleep(2400);
    t.eq('and it is gone after a moment', await t.ev(() => document.querySelectorAll('.toast').length), 0);

    // in a fight: three at once stand apart, over the scene, clear of the question and the skill bar
    const fight = await t.ev((src) => {
      const read = eval(src);
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const odds = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = odds;
      document.querySelectorAll('.toast').forEach(d => d.remove());
      window.scrollTo(0, 0);
      UI.toast('🌫️ A mist over the Vale: foes strike a fifth lighter.');
      UI.toast('🎯 Weak point! The foe cannot stand Vector Addition.');
      UI.toast('🛡️ Five right in a row: the next blow a miss would land is parried.');
      const q = document.getElementById('qpanel').getBoundingClientRect(), b = document.querySelector('#s-battle .bars').getBoundingClientRect();
      return { toasts: read(), qTop: q.top, sTop: b.bottom };
    }, read.toString());
    const ts = fight.toasts;
    t.eq('three toasts at once all show', ts.length, 3);
    t.ok('none sits on another', apart(ts), JSON.stringify(ts));
    t.ok('they show over the scene, below the health bars', ts.every(x => x.top >= fight.sTop - 2), JSON.stringify(ts) + ' bars end at ' + fight.sTop);
    t.ok('and every one is clear of the question and its answers', ts.every(x => x.bottom <= fight.qTop), JSON.stringify(ts) + ' question at ' + fight.qTop);
    t.ok('and none takes a tap', ts.every(x => x.events === 'none' && x.through), JSON.stringify(ts));
    t.ok('and each fits the phone', ts.every(x => x.left >= 0 && x.right <= 390), JSON.stringify(ts));

    // a fourth while three show puts the oldest out of sight rather than climbing over the answers
    const fourth = await t.ev(() => {
      UI.toast('🤺 Riposte!');
      return [...document.querySelectorAll('.toast')].filter(d => getComputedStyle(d).display !== 'none').map(d => {
        const r = d.getBoundingClientRect(); return { text: d.innerText, bottom: r.bottom };
      });
    });
    t.ok('a fourth shows and the oldest steps aside, three at most',
      fourth.length === 3 && /Riposte/.test(fourth[2].text) && !fourth.some(x => /mist/.test(x.text)), JSON.stringify(fourth));
    t.ok('and the three still clear the question', fourth.every(x => x.bottom <= fight.qTop), JSON.stringify(fourth));
    // once they fade, the next one takes the first place again
    await sleep(2400);
    const after = await t.ev(() => { UI.toast('⚔️ Again'); const d = [...document.querySelectorAll('.toast')].pop(); return { n: document.querySelectorAll('.toast').length, top: d.getBoundingClientRect().top }; });
    t.ok('once they fade the next one takes the first place again', after.n === 1 && Math.abs(after.top - ts[0].top) < 2, JSON.stringify(after) + ' first at ' + ts[0].top);
    await t.ev(() => Battle.flee());
  },
};
