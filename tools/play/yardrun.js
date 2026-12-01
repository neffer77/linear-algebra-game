/* A run in the yard.
 *
 * The yard's score line counted right and wrong and nothing more. Now, from
 * two right in a row, it counts the run too ("🔥 3 in a row"), a miss ends
 * it, and leaving a drill keeps the best run in its summary once it reached
 * three. Held only for the drill. These checks run on a phone. Nothing new
 * is saved.
 */
'use strict';

module.exports = {
  name: 'yardrun',
  title: 'A run in the yard · the score line counts right answers in a row',
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    // answer a drill right or wrong as asked, reading the score line after each answer
    const drill = (marks) => t.ev(async (marks) => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      Prefs.d.lessons = false;
      UI.go('s-train'); Train.startPool('dot');
      const lines = [];
      for (const ok of marks) {
        const st = Train.step();
        Train.answer(null, ok ? st.a : '__wrong__');
        const e = document.getElementById('tScore');
        lines.push({ text: e.textContent, fits: e.scrollWidth <= e.clientWidth + 1 });
        await wait(30);
        Train.next();
      }
      Train.quit();
      const l = document.getElementById('trainLast');
      return { lines, last: l ? l.textContent.trim() : '' };
    }, marks);
    let d = await drill([true, true, true, true, false, true]);
    const texts = d.lines.map(x => x.text);
    t.ok('one right shows no run, two start one', texts[0] === '✅ 1   ❌ 0' && texts[1] === '✅ 2   ❌ 0   🔥 2 in a row', texts.join(' | '));
    t.ok('the run grows with each right answer and fits on a phone', texts[3] === '✅ 4   ❌ 0   🔥 4 in a row' && d.lines.every(x => x.fits), texts.join(' | '));
    t.ok('a miss ends it', texts[4] === '✅ 4   ❌ 1' && texts[5] === '✅ 5   ❌ 1', texts.join(' | '));
    t.ok('leaving keeps the best run', /🔥 best run 4(?!\d)/.test(d.last), d.last);
    d = await drill([true, true, false, true]);
    t.ok('a short best run is not summed up, and the next drill starts at none', !/best run/.test(d.last) && d.lines[0].text === '✅ 1   ❌ 0', d.last);
    await t.ev(() => UI.go('s-map'));
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
