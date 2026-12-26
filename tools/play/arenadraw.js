/* The arena never goes blank.
 *
 * A play-tester saw the arena an empty box on a fight's first turn, and for a
 * whole fight once. These checks open real campaign fights with every feature
 * a real sitting has switched on (the sky's omens, the fair, the feast, the
 * familiar and the rest the harness usually holds back), let the frames run,
 * and read the canvas: painted edge to edge, and no frame threw. Then a frame
 * is made to throw on purpose: the arena is still painted, says what broke,
 * and draws as ever once the fault is gone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => {
  const cv = document.getElementById('scene'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
  let shown = 0, n = 0, cols = new Set();
  for (let i = 0; i < d.length; i += 4 * 97) { n++; if (d[i + 3] > 200) shown++; cols.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4)); }
  return { painted: shown / n, colours: cols.size, err: Anim.err, errs: (window.__errs || []).slice(), w: cv.width, screen: document.querySelector('.screen.on').id };
});

module.exports = {
  name: 'arenadraw',
  title: 'The arena · painted on the first turn with every feature on, and never left blank by a fault',
  viewport: { width: 390, height: 844 },
  sky: true, fair: true, midwinter: true, gild: true, greedy: true, wayfarer: true, familiar: true, hearth: true, letters: true,
  async run(t) {
    await t.newKnight('Wren');
    for (const [ri, omen] of [[0, 'moon'], [0, 'mist'], [1, 'wind']]) {
      await t.ev(([ri, omen]) => {
        window.__errs = []; window.addEventListener('error', e => window.__errs.push(String(e.message)));
        Battle.flee && Battle.flee(); Prefs.d.motion = true;
        Game.s.firstRun = 1; Sky.CHANCE = 1; Sky.sky[ri] = omen;
        Battle.begin(ri, 0);
      }, [ri, omen]);
      await sleep(700);
      const r = await read(t);
      t.ok(`a fight in realm ${ri + 1} under ${omen} is painted edge to edge on its first turn, and no frame threw`,
        r.screen === 's-battle' && r.painted > 0.98 && r.colours > 12 && r.err === null && r.errs.length === 0, JSON.stringify(r));
    }
    // a frame that throws: still painted, the fault named, and drawn again once it is gone
    await t.ev(() => { window.__dk = drawKnight; drawKnight = () => { throw new Error('a test fault'); }; });
    await sleep(500);
    const broke = await read(t);
    t.ok('a frame that throws still leaves the arena painted, and says what broke', broke.painted > 0.98 && broke.err === 'a test fault', JSON.stringify(broke));
    await t.ev(() => { drawKnight = window.__dk; });
    await sleep(500);
    const back = await read(t);
    t.ok('and once the fault is gone the arena draws as ever', back.err === null && back.colours > 12, JSON.stringify(back));
  }
};
