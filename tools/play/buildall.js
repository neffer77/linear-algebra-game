/* Build every answer.
 *
 * An exacting elite gives no answers to pick from; the yard can do the same
 * for any drill. These checks drill Dot Product on a phone, turn building on
 * with a riddle unanswered and see it change to tiles at once, answer it,
 * see the next riddle come built too, turn it off and see that riddle go back
 * to its four answers, and see a topic whose answers cannot be built keep
 * them. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'buildall',
  title: 'Build every answer · in the yard, a riddle that can be built comes as tiles, with nothing to pick from',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const r = await t.ev(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Prefs.d.lessons = false; Prefs.d.motion = false;
      const seen = () => { const b = document.getElementById('tBuild'), x = b.getBoundingClientRect();
        return { label: b.textContent, pressed: b.getAttribute('aria-pressed'), built: !!document.querySelector('#tChoices .bld'),
          picks: document.querySelectorAll('#tChoices .choice').length, format: Train.lesson && Train.lesson.format,
          fits: x.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; };
      UI.go('s-train'); Train.startPool('dot'); await wait(100);
      const out = {};
      out.start = seen();
      document.getElementById('tBuild').click(); await wait(50);
      out.on = seen();
      Train.answer(null, Train.cur.a); await wait(50);
      out.right = Train.c;
      Train.next(); await wait(50);
      out.next = seen();
      document.getElementById('tBuild').click(); await wait(50);
      out.off = seen();
      document.getElementById('tBuild').click(); await wait(50);
      Train.quit(); await wait(100);
      UI.go('s-train'); Train.startPool('orth'); await wait(100);
      out.orth = seen();
      document.getElementById('tBuild').click(); await wait(50);
      Train.quit(); await wait(100);
      return out;
    });
    t.ok('the drill offers the button, off, on a phone', r.start.label === '🧩 Build every answer: off' && r.start.pressed === 'false' && !r.start.built && r.start.picks >= 3 && r.start.fits && r.start.wide, JSON.stringify(r.start));
    t.ok('turned on, the riddle on screen changes to tiles at once, with nothing to pick from', r.on.label === '🧩 Build every answer: on' && r.on.pressed === 'true' && r.on.built && r.on.picks === 0 && r.on.format === 'build' && r.on.wide, JSON.stringify(r.on));
    t.ok('an answer built right is counted right', r.right === 1, JSON.stringify(r));
    t.ok('the next riddle comes built too', r.next.built && r.next.picks === 0 && r.next.label === '🧩 Build every answer: on', JSON.stringify(r.next));
    t.ok('turned off, that riddle goes back to its four answers', r.off.label === '🧩 Build every answer: off' && !r.off.built && r.off.picks >= 3 && r.off.format === 'choose', JSON.stringify(r.off));
    t.ok('a topic whose answers cannot be built keeps them while it is on', r.orth.label === '🧩 Build every answer: on' && !r.orth.built && r.orth.picks >= 3, JSON.stringify(r.orth));

    await t.ev(() => UI.go('s-map'));
    await sleep(100);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
