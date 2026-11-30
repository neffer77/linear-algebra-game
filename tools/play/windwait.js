/* The second wind, waiting.
 *
 * Beside the knight's name a wind shows while the second wind is still to come,
 * and a flame while the last stand it leaves waits for the next answer.
 * These checks take a felling blow for real in a campaign fight on a 320px
 * phone, start the next fight, and visit the arena. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'windwait',
  title: "The second wind, waiting · the knight's name shows the second wind until it is spent",
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const start = () => t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null; const o = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0); Elite.CHANCE = o;
      Game.s.maxHp = 1000; Game.s.hp = 40; Game.s.items.feather = 0; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.updateBars();
    });
    const look = () => t.ev(() => {
      const w = document.getElementById('pWind'), n = document.getElementById('pName').getBoundingClientRect(), h = document.getElementById('pHpTxt').getBoundingClientRect();
      const st = document.getElementById('pStand');
      return { shown: !w.hidden && w.getBoundingClientRect().width > 0, title: w.title, hp: Game.s.hp,
        stand: !st.hidden && st.getBoundingClientRect().width > 0, standTitle: st.title,
        apart: n.right <= h.left + 1, vw: innerWidth, sw: document.documentElement.scrollWidth };
    });
    await start();
    let p = await look();
    t.ok('a campaign fight shows the wind beside the knight\'s name, and no last stand', p.shown && !p.stand && p.title.startsWith('Second wind ready'), JSON.stringify(p));
    t.ok('the nameplate fits a 320px phone, the health beside it', p.apart && p.sw <= p.vw, JSON.stringify(p));
    await t.ev(() => {
      const fh = Combat.foeHit; Combat.foeHit = () => 500;
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.diceUp = false; Battle.unassisted = false; Battle.perfect = false; Battle.finisher = null; Battle.nudged = false; Battle.rage = false;
      Battle.answer(null, '✗');
      Combat.foeHit = fh;
    });
    await sleep(900);   // the bars redraw once the blow has landed
    p = await look();
    t.ok('a felling blow is held at 1 health, and the wind goes', p.hp === 1 && !p.shown, JSON.stringify(p));
    t.ok('the last stand shows in its place', p.stand && p.standTitle.startsWith('Last stand'), JSON.stringify(p));
    await sleep(1300);
    const struck = await t.ev(() => {
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.diceUp = false; Battle.ehp = Battle.emax = 100000;
      Battle.answer(null, Battle.cur.a);
      return { last: Battle.lastStand, bonus: SecondWind.bonus(Battle) };
    });
    await sleep(900);   // and again once the blow is struck
    p = await look();
    t.ok('the next right answer is the last stand, and the flame goes with it', struck.last && struck.bonus === 2 && !p.stand, JSON.stringify({ struck, p }));
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    await start();
    p = await look();
    t.ok('the next fight brings it back', p.shown, JSON.stringify(p));
    await t.ev(() => { Battle.flee(); UI.go('s-title'); });
    const arena = await t.ev(() => {
      const m = Arena.mods; Battle.mode = 'arena'; Battle.rite = null; Battle.winded = false; if (!m) Arena.mods = { dmg: 1, crit: 0, def: 0, charge: 0 };
      Battle.updateBars();
      const s = document.getElementById('pWind').hidden; Battle.mode = 'campaign'; Arena.mods = m; return s;
    });
    t.ok('an arena fight never shows it', arena === true, String(arena));
    await t.ev(() => { Game.s.hp = Game.s.maxHp; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
