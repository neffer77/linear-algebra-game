/* A hunt for the top grade.
 *
 * The bounty board can ask for wins at grade S. These checks put one on the
 * board, read its row on a phone's map, win once at a B (which leaves it
 * where it was) and once at an S (which pays it). Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const win = async (t, clean) => {
  await t.ev(clean => {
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
    hunt: Game.s.bounties.includes(window.__gradeB) ? window.__gradeB : null, gold: Game.s.gold }));
};

module.exports = {
  name: 'gradehunt',
  title: 'A hunt for the top grade · the board can ask for wins at grade S',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const map = await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__eliteChance = Elite.CHANCE; Elite.CHANCE = 0;
      Sitting.tops = 0;
      Game.s.bounties = [{ id: 'grade', n: 1, p: 0, gold: 160 }, { id: 'solve', n: 30, p: 0, gold: 210 }, { id: 'crit', n: 9, p: 0, gold: 288 }];
      window.__gradeB = Game.s.bounties[0];   // followed by itself: once paid, a fresh grade hunt of the same size can take its place
      UI.go('s-map'); UI.renderMap();
      const el = document.querySelector('.bounty[data-bounty="grade"]');
      const row = el && /Win 1 fight at grade S/.test(el.textContent) ? el.textContent.replace(/\s+/g, ' ').trim() : null;
      return { row, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('the board names the grade hunt', !!map.row, JSON.stringify(map));
    t.ok('the map fits the phone', map.wide, JSON.stringify(map));
    const w = await t.ev(() => Bounty.where(Game.s.bounties[0]));
    t.ok('its row points at the next fight and says what an S takes', !!w && w.ic === '🏅' && /^Battle\.begin\(\d+,\d+\)$/.test(w.go) && w.tip.startsWith('An S is a win with no answer missed'), JSON.stringify(w));

    // in the fight, the line under the foe says what an S here does, until a miss
    const line = await t.ev(() => {
      Battle.begin(0, 0); Battle.lesson = null; Battle.rite = null;
      Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
      const clean = document.body.innerText.includes('📜 an S here pays 🪙 160');
      Battle.missed = 1; Battle.updateBars();
      const after = document.body.innerText.includes('an S here pays');
      Battle.flee(); return { clean, after };
    });
    t.ok('a clean fight says what an S pays, and a miss takes it away', line.clean && !line.after, JSON.stringify(line));
    const b = await win(t, false);
    t.ok('a win short of S leaves the hunt as it was', b.grade !== 'S' && !!b.hunt && b.hunt.p === 0, JSON.stringify(b));
    const s = await win(t, true);
    t.ok('a win at S pays the hunt', s.grade === 'S' && !s.hunt && s.gold >= b.gold + 160, JSON.stringify(s));
    const tally = await t.ev(() => { UI.go('s-map'); UI.renderMap(); const e = document.getElementById('sittingTally'); return e ? e.textContent : null; });
    t.ok('the sitting\'s tally counts the one win at S', !!tally && tally.includes('🏅 1 at S'), String(tally));

    await t.ev(() => { Elite.CHANCE = window.__eliteChance; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
