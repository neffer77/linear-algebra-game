/* A mark, as it moves.
 *
 * In a campaign fight, a grade mark won or lost is told in a toast with the
 * grade it leaves. These checks start a fight on a phone, reach a streak of
 * five, miss, fall to half health and climb back over it, reading the toast
 * each time, and read that a step that moves no mark tells nothing.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const last = t => t.ev(() => {
  const ts = [...document.querySelectorAll('#toasts .toast:not(.out)')], e = ts[ts.length - 1];
  const r = e && e.getBoundingClientRect();
  return { n: ts.length, text: e ? e.textContent.replace(/\s+/g, ' ').trim() : '', fits: !e || (r.left >= -1 && r.right <= innerWidth + 1), wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});
const clear = t => t.ev(() => document.querySelectorAll('#toasts .toast').forEach(x => x.remove()));

module.exports = {
  name: 'grademark',
  title: 'A mark, as it moves · a grade mark won or lost in a campaign fight is told with the grade it leaves',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds;
      Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
      Game.s.hp = Game.s.maxHp = 1000; Battle.combo = 3; Battle.runBest = 3; Battle.missed = 0;
      Battle.updateBars();
    });
    await clear(t);
    await t.ev(() => { Battle.combo = 4; Battle.updateBars(); });
    t.eq('a step that moves no mark tells nothing', (await last(t)).n, 0);
    await t.ev(() => { Battle.combo = 5; Battle.updateBars(); });
    const a = await last(t);
    t.ok('a streak of five is told, with the grade it makes', a.text === '🔥 A streak of five: that mark is held. Grade S so far.' && a.fits && a.wide, JSON.stringify(a));
    await clear(t);
    await t.ev(() => { Battle.runBest = 5; Battle.combo = 0; Battle.missed = 1; Battle.updateBars(); });
    t.eq('the first miss is told', (await last(t)).text, '🎯 A miss: the no-miss mark is lost. Grade A so far.');
    await clear(t);
    await t.ev(() => { Game.s.hp = 500; Battle.updateBars(); });
    t.eq('half health is told', (await last(t)).text, '❤️ Half your health or less: that mark is lost. Grade B so far.');
    await clear(t);
    await t.ev(() => { Game.s.hp = 600; Battle.updateBars(); });
    t.eq('back over half is told', (await last(t)).text, '❤️ Over half your health again: that mark is back. Grade A so far.');
    await clear(t);
    await t.ev(() => { if (!Battle.over) Battle.flee(); UI.go('s-map'); });
    await sleep(100);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
