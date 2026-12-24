/* What the next fight pays.
 *
 * The hero card on the map named the next foe, its health and its blows, but
 * not what beating it was worth. Now it says what a win pays in gold and
 * experience, and names the level when that experience is enough for one.
 * These checks run on a 320px phone and check nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'heroprize',
  title: 'What the next fight pays · gold and experience on the hero card',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const read = () => t.ev(() => {
      Game.s.firstRun = true; UI.go('s-map'); UI.renderMap();
      const el = document.getElementById('heroPrize');
      if (!el) return { text: '' };
      const r = el.getBoundingClientRect();
      return { text: el.innerText.trim(), right: r.right, vw: innerWidth, w: document.documentElement.scrollWidth };
    });
    const keep = await t.ev(() => ({ xp: Game.s.xp, lvl: Game.s.lvl, firstRun: Game.s.firstRun }));
    await t.ev(() => { Game.s.cleared['0:0'] = 'B'; Game.s.xp = 0; Game.s.lvl = 1; });
    let p = await read();
    t.eq('the foe named is the next one on the road, with what it pays', p.text, 'A win pays 🪙 34 · ⭐ 20 XP');
    t.ok('it fits a 320px phone', p.right <= p.vw && p.w <= p.vw, JSON.stringify(p));
    await t.ev(() => { Game.s.xp = 45; });
    p = await read();
    t.eq('a knight a few points short of a level is told the win reaches it', p.text, 'A win pays 🪙 34 · ⭐ 20 XP, enough for level 2');
    await t.ev(() => { Game.s.cleared = {}; Game.s.xp = 0; });
    p = await read();
    t.eq('a new knight is told what the first fight pays', p.text, 'A win pays 🪙 22 · ⭐ 12 XP');
    // a gold moon over the first realm on a Saturday: the gold the win really pays, and what raised it
    await t.ev(() => { window.__sk = [Sky.CHANCE, Sky.sky, Fair.DAYS, Fair.now]; Sky.CHANCE = 0.6; Sky.sky = { 0: 'moon' }; Fair.DAYS = [6, 0]; const d = new Date(2026, 11, 19, 15); Fair.now = () => d; });
    p = await read();
    t.eq('under a gold moon at the weekend fair it says the gold the win really pays', p.text, 'A win pays 🪙 33, with the gold moon and the fair · ⭐ 12 XP');
    t.ok('and still fits a 320px phone', p.right <= p.vw && p.w <= p.vw, JSON.stringify(p));
    await t.ev(() => { [Sky.CHANCE, Sky.sky, Fair.DAYS, Fair.now] = window.__sk; });
    await t.ev(k => { Object.assign(Game.s, k); Game.s.cleared = {}; UI.go('s-title'); }, keep);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
