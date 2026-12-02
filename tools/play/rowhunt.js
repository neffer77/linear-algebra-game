/* A hunt for a run at S.
 *
 * The bounty board can ask for wins at S in a row. These checks put one for
 * two on the board, read its row on a phone's map, win at S, at a B (which
 * breaks the run but keeps the count), and at S twice (which pays it).
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const win = async (t, clean) => {
  await t.ev(clean => {
    if (Chest.pending) Chest.close();
    document.getElementById('resultBody').innerHTML = '';
    Battle.begin(0, 0);
    Battle.lesson = null; Battle.rite = null;
    Game.s.hp = Game.s.maxHp = 1000;
    Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
    Battle.missed = clean ? 0 : 1; Battle.combo = 4; Battle.runBest = 4;
    Battle.ehp = 1; Battle.answered = false; Battle.answer(null, Battle.step().a);
  }, clean);
  await sleep(500);
  await t.ev(() => { const b = document.getElementById('contBtn'); if (b) b.click(); });
  for (let i = 0; i < 30 && !(await t.ev(() => !!document.getElementById('gradeLet'))); i++) await sleep(250);
  await sleep(300);
  return t.ev(() => ({ grade: (document.getElementById('gradeLet') || {}).textContent || null,
    hunt: Game.s.bounties.includes(window.__rowB) ? window.__rowB : null, gold: Game.s.gold }));
};

module.exports = {
  name: 'rowhunt',
  title: 'A hunt for a run at S · the board can ask for wins at S in a row',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const map = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__eliteChance = Elite.CHANCE; Elite.CHANCE = 0;
      Object.assign(Sitting, { sRun: 0, sTop: 0, sDone: 0, sEnded: 0 });
      Game.s.bounties = [{ id: 'row', n: 2, p: 0, gold: 400 }, { id: 'solve', n: 30, p: 0, gold: 210 }, { id: 'crit', n: 9, p: 0, gold: 288 }];
      window.__rowB = Game.s.bounties[0];   // the same hunt, by reference: a paid board may roll a fresh one just like it
      UI.go('s-map'); UI.renderMap();
      const el = document.querySelector('.bounty[data-bounty="row"]');
      const row = el && /Win 2 fights in a row at grade S/.test(el.textContent) ? el.textContent.replace(/\s+/g, ' ').trim() : null;
      return { row, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('the board names the run hunt', !!map.row, JSON.stringify(map));
    t.ok('the map fits the phone', map.wide, JSON.stringify(map));
    const w = await t.ev(() => Bounty.where(Game.s.bounties[0]));
    t.ok('its row points at the next fight', !!w && w.ic === '🏅' && /^Battle\.begin\(\d+,\d+\)$/.test(w.go) && w.tip.startsWith('Win at S fight after fight'), JSON.stringify(w));
    const a = await win(t, true);
    t.ok('a first win at S counts one', a.grade === 'S' && !!a.hunt && a.hunt.p === 1, JSON.stringify(a));
    const b = await win(t, false);
    t.ok('a win short of S breaks the run but keeps the count', b.grade !== 'S' && !!b.hunt && b.hunt.p === 1, JSON.stringify(b));
    const c = await win(t, true);
    t.ok('a new run of one leaves it at one', c.grade === 'S' && !!c.hunt && c.hunt.p === 1, JSON.stringify(c));
    const tag = await t.ev(() => {
      Battle.begin(0, 0); Battle.lesson = null; Battle.rite = null;
      Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
      const clean = document.getElementById('comboTxt').textContent.includes('🏅 an S here makes 2 in a row · fills the run hunt, 🪙 400');
      Battle.missed = 1; Battle.updateBars();
      const after = document.getElementById('comboTxt').textContent.includes('fills the run hunt');
      Battle.flee(); return { clean, after, run: Sitting.sRun };
    });
    t.ok('in the next fight the line says an S fills the hunt, until a miss', tag.clean && !tag.after && tag.run === 1, JSON.stringify(tag));
    const d = await win(t, true);
    t.ok('a second win at S in a row pays the hunt', d.grade === 'S' && !d.hunt && d.gold >= c.gold + 400, JSON.stringify(d));
    await t.ev(() => { if (Chest.pending) Chest.close(); Elite.CHANCE = window.__eliteChance; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
