/* Mix this strand.
 *
 * The yard drilled one topic at a time, or a pool the game picked, so practice
 * on your own never asked which rule a question needs. These checks open
 * strands on a phone with some topics met and read what each one offers, then
 * start the mixed drill and read what it asks. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'mixstrand',
  title: 'Mix this strand · an open strand offers its met topics mixed',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const met = ['vecAdd', 'dot', 'mag'];
    const pick = await t.ev(async (met) => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Prefs.d.lessons = false; Prefs.d.motion = false;
      for (const k of met.concat(['matVec'])) { const r = Mastery.rec(k); r.seen = 3; r.c = 2; r.w = 1; r.m = 0.5; r.last = Game.s.qCount; }
      UI.go('s-train'); await wait(200);
      const strands = [...document.querySelectorAll('#trainPick details.strand')];
      strands[0].open = true; strands[1].open = true; await wait(200);
      const b = document.getElementById('mixStrand0');
      return { said: b ? b.innerText.replace(/\s+/g, ' ').trim() : null, inFirst: !!(b && strands[0].contains(b)),
        second: !!document.getElementById('mixStrand1'), fits: b ? b.getBoundingClientRect().right <= innerWidth + 1 : false,
        wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, met);
    t.eq('an open strand with three topics met offers them mixed', pick.said, '🔀 Mix this strand · the 3 topics you have met');
    t.ok('inside that strand, and it fits a phone', pick.inFirst && pick.fits && pick.wide, JSON.stringify(pick));
    t.ok('a strand with one topic met offers nothing', !pick.second, JSON.stringify(pick));

    const run = await t.ev(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      document.getElementById('mixStrand0').click(); await wait(200);
      const asked = [], titles = [];
      for (let n = 0; n < 16; n++) { asked.push(Train.cur.key); titles.push(document.getElementById('tTopic').innerText); Train.next(); await wait(30); }
      return { asked, title: titles[0], all: titles.every(s => s.startsWith('Vectors mixed — ')), pool: Train.pool.slice(), shown: document.getElementById('trainRun').style.display !== 'none' };
    });
    t.ok('the drill asks only the met topics', run.asked.every(k => met.includes(k)) && run.pool.slice().sort().join() === met.slice().sort().join(), JSON.stringify(run));
    t.ok('and switches between them', new Set(run.asked).size >= 2, JSON.stringify(run.asked));
    t.ok("under the strand's name", run.shown && run.all, JSON.stringify(run.title));

    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
