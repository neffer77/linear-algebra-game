/* Deeper.
 *
 * At depth 3 many topics take a new turn: arrows in space, a 3×3, a bottom
 * limit other than 0. The first time a sitting meets one, a toast says what is
 * new, and a deeper riddle got right pays 🪙 5 and is counted for the victory
 * card. These checks pose one in a real fight on a new knight.
 */
'use strict';

module.exports = {
  name: 'deeper',
  title: 'Deeper · a topic\'s depth-3 turn is said once a sitting, and pays when read right',
  viewport: { width: 390, height: 844 },
  deeper: true,
  async run(t) {
    await t.newKnight('Ivo');
    const r = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Battle.begin(0, 0);
      Battle.lesson = null; Battle.rite = null;
      Battle.ehp = Battle.emax = 1e6; Game.s.maxHp = Game.s.hp = 99999;
      let q = null; for (let i = 0; i < 200 && !(q && q.deeper); i++) q = buildQuestion('dot', 3);
      if (!q.deeper) return { first: 'no deeper riddle was built', again: '', said: [], paid: 0, read: 0, line: '' };
      window.__said = []; const o = UI.toast; UI.toast = s => { window.__said.push(s); };
      const first = Deeper.note(q, 'dot'), again = Deeper.note(q, 'dot');
      Battle.cur = q; Battle.renderStep();
      const g0 = Game.s.gold;
      Battle.answered = false; Battle.answer(null, Battle.cur.a);
      UI.toast = o;
      return { first, again, said: window.__said.slice(), paid: Game.s.gold - g0, read: Battle.deeperRead, line: Deeper.line(Battle) };
    });
    t.ok('the first deeper riddle of the sitting is said', /^🌌 Deeper: Dot Product, arrows in space/.test(r.first), r.first);
    t.eq('and only once', r.again, '');
    t.ok('got right, it pays 🪙 5 and says so', r.paid >= 5 && r.said.some(s => s.includes('🌌 Read deeper: Dot Product. 🪙 +5')), JSON.stringify(r));
    t.eq('the fight counts it', r.read, 1);
    t.ok('for the victory card', /1 deeper riddle|A deeper riddle/.test(r.line) && r.line.includes('🪙 +5'), r.line);
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });

    // the yard's drill of the deeper turns, for the topics a knight is steady on
    const y = await t.ev(() => {
      const ready = Deeper.ready; Deeper.ready = () => ['dot'];
      UI.go('s-train'); Train.renderPick();
      const btn = document.getElementById('trainDeeper'), text = btn ? btn.innerText : null;
      if (btn) btn.click();
      const out = { text, deeper: !!(Train.cur && Train.cur.deeper), diff: Train.curDiff, title: Train.title };
      Deeper.ready = ready; UI.go('s-title');
      return out;
    });
    t.ok('the yard offers the deeper turns', !!y.text && /Go deeper/.test(y.text) && /Dot Product/.test(y.text), String(y.text));
    t.ok('and drills each in its deeper form, at depth 3', y.deeper && y.diff === 3 && /Deeper/.test(y.title), JSON.stringify(y));
  }
};
