/* A bounty for the rule drills.
 *
 * Once the rule drills are on offer, the bounty board can ask for right calls
 * in them. These checks put such a bounty on a phone's map, read where its row
 * sends the knight, tap it into the Training Grounds, then make the calls in
 * Check the work and read the bounty paid and gone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'rulebounty',
  title: 'A bounty for the rule drills · right calls in Name the rule, Find the question or Check the work fill it',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      for (const k of ['vecAdd', 'dot', 'mag', 'det2', 'matVec']) Game.s.topicStats[k] = { c: 3, w: 1, m: 0.5, seen: 4, last: Game.s.qCount, t: Date.now() };
      Game.s.bounties = [{ id: 'rules', p: 0, n: 8, gold: 96 }, { id: 'wins', p: 0, n: 2, gold: 140 }];
      UI.go('s-map');
    });
    await sleep(300);
    const row = await t.ev(() => {
      const r = document.querySelector('.bounty[data-bounty="rules"]');
      return r && { txt: r.textContent.replace(/\s+/g, ' ').trim(), go: r.classList.contains('go'), wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('the board asks for right calls and says where', row && row.txt.includes('Make 8 right calls in the rule drills') && row.txt.includes('🎯 in the Training Grounds ▸') && row.txt.includes('🪙 96') && row.go && row.wide, JSON.stringify(row));
    await t.ev(() => document.querySelector('.bounty[data-bounty="rules"]').click());
    await sleep(300);
    t.eq('its row opens the Training Grounds', await t.screen(), 's-train');
    await t.tap('trainCheck'); await sleep(250);
    const gold0 = await t.ev(() => Game.s.gold);
    const call = (right) => t.ev(async (right) => {
      document.querySelector(right ? '#checkOpts .checkOpt[data-correct="1"]' : '#checkOpts .checkOpt:not([data-correct])').click();
      await new Promise(r => setTimeout(r, 100));
      // a paid bounty leaves the board; a fresh one rolled in its place starts at 0
      const b = Game.s.bounties.find(x => x.id === 'rules' && x.p > 0);
      document.getElementById('checkNext').click(); await new Promise(r => setTimeout(r, 100));
      return b ? b.p : 0;
    }, right);
    t.eq('a wrong call leaves it', await call(false), 0);
    const seen = [];
    for (let i = 0; i < 7; i++) seen.push(await call(true));
    t.eq('each right call moves it', seen.join(), '1,2,3,4,5,6,7');
    t.eq('the eighth pays it and it leaves the board', await call(true), 0);
    t.eq('🪙 96 for the bounty and 🪙 20 for the run', await t.ev(g => Game.s.gold - g, gold0), 116);
    await t.tap('checkBack'); await sleep(200);
    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
