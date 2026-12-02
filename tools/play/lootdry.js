/* Fortune turns.
 *
 * On a phone, with every rarity roll forced to common: after three plain finds
 * in a row, a clean win's chest finds rare and its card says fortune turned,
 * and the count starts again; the next chest is plain and says nothing. After
 * a third plain find, the victory card's line for the next fight says a chest
 * there finds rare at the least.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const win = async t => {
  await t.ev(() => {
    if (Chest.pending) Chest.close();
    document.getElementById('resultBody').innerHTML = '';
    Battle.begin(0, 0);
    Battle.lesson = null; Battle.rite = null;
    Game.s.hp = Game.s.maxHp = 1000;
    Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
    Battle.missed = 0; Battle.combo = 4; Battle.runBest = 4;
    Battle.ehp = 1; Battle.answered = false; Battle.answer(null, Battle.step().a);
  });
  await sleep(500);
  await t.ev(() => { const b = document.getElementById('contBtn'); if (b) b.click(); });
  for (let i = 0; i < 40 && !(await t.ev(() => !!Chest.pending && !!document.getElementById('ccard'))); i++) await sleep(250);
  await sleep(400);
  return t.ev(() => { const e = document.getElementById('cDry'), nf = document.getElementById('nextFight'), next = nf ? nf.textContent : '', r = e && e.getBoundingClientRect();
    return { rar: Chest.pending ? Chest.pending.rar : null, line: e ? e.textContent : '', fits: !e || r.right <= innerWidth + 1, run: Loot.plainRun, next }; });
};

module.exports = {
  name: 'lootdry',
  title: 'Fortune turns · three plain finds in a row, and the next chest finds rare at the least',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      window.__eliteChance = Elite.CHANCE; Elite.CHANCE = 0;
      window.__rr = Loot.rollRarity; Loot.rollRarity = () => 'common';
      Object.assign(Sitting, { sRun: 0 });
      Loot.plainRun = 3; Loot.turns = 0;
    });
    const hero = await t.ev(() => { UI.go('s-map'); UI.renderMap(); const e = document.getElementById('heroDry'), r = e && e.getBoundingClientRect();
      return { line: e ? e.textContent : '', fits: !!e && r.right <= innerWidth + 1 }; });
    t.ok('the map\'s card says fortune has turned', hero.line === '🍀 Fortune has turned: your next chest finds rare at the least' && hero.fits, JSON.stringify(hero));
    const a = await win(t);
    t.ok('after three plain finds the chest finds rare and says fortune turned', a.rar === 'rare' && a.line === '🍀 3 plain finds in a row, and fortune turns: a rare find at the least.' && a.fits, JSON.stringify(a));
    t.eq('and the count starts again', a.run, 0);
    const tally = await t.ev(() => { UI.go('s-map'); UI.renderMap(); const e = document.getElementById('sittingTally'); return e ? e.textContent : ''; });
    t.ok('and the sitting\'s tally counts the turn', tally.includes('🍀 fortune turned 1 time'), JSON.stringify(tally));
    t.ok('and the map\'s card no longer says it', await t.ev(() => { UI.go('s-map'); UI.renderMap(); return !document.getElementById('heroDry'); }));
    await t.ev(() => { Sitting.sRun = 0; });
    const b = await win(t);
    t.ok('the next chest is plain and says nothing of fortune', b.rar !== 'rare' && b.line === '' && b.run === 1 && !b.next.includes('🍀'), JSON.stringify(b));
    await t.ev(() => { Sitting.sRun = 0; Loot.plainRun = 2; });
    const c = await win(t);
    t.ok('a third plain find in a row, and the next fight\'s line says a chest there finds rare', c.rar !== 'rare' && c.run === 3 && c.next.endsWith('🍀 A chest there finds rare at the least.'), JSON.stringify(c));
    const near = await t.ev(() => { if (Chest.pending) Chest.close(); Loot.plainRun = 2; UI.go('s-map'); UI.renderMap(); const e = document.getElementById('heroNear'), r = e && e.getBoundingClientRect();
      return { line: e ? e.textContent : '', fits: !!e && r.right <= innerWidth + 1, dry: !!document.getElementById('heroDry') }; });
    t.ok('two plain finds in a row, and the map\'s card says one more turns fortune', near.line === '🍀 2 plain finds in a row: one more, and fortune turns' && near.fits && !near.dry, JSON.stringify(near));
    await t.ev(() => { if (Chest.pending) Chest.close(); Loot.rollRarity = window.__rr; Elite.CHANCE = window.__eliteChance; Loot.plainRun = 0; Loot.turns = 0; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
