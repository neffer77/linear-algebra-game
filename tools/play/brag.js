/* Share a boss win.
 *
 * Felling a realm's boss offers a line to share on the victory card. These
 * checks win a real campaign fight against the first realm's boss on a phone,
 * read the button and its line, tap it, and win a plain fight to find none.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const win = async (t, fi) => {
  await t.ev(fi => {
    const path = WarPath.n; Battle.flee(); WarPath.n = path;
    Prefs.d.motion = false; Prefs.d.lessons = false;
    Elite.force = null;
    const odds = Elite.CHANCE; Elite.CHANCE = 0;
    Battle.begin(0, fi);
    Elite.CHANCE = odds;
    Battle.lesson = null; Battle.rite = null;
    Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
    Battle.beastLeft = 0; Battle.wardUp = false;
    const cs = Combat.strike; Combat.strike = () => 5;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = 1;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  }, fi);
  await sleep(1400);
  await t.ev(() => { const c = document.getElementById('contBtn') || document.querySelector('#explain button'); if (c) c.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(400);
  return t.ev(() => {
    const b = document.getElementById('bragBtn'), r = b && b.getBoundingClientRect();
    return { screen: document.querySelector('.screen.on').id, say: b ? b.dataset.say : null, label: b ? b.textContent : null,
             lvl: Game.s.lvl, fits: !b || (r.left >= 0 && r.right <= innerWidth + 1), wide: document.documentElement.scrollWidth <= innerWidth + 1 };
  });
};

module.exports = {
  name: 'brag',
  title: 'Share a boss win · a boss felled offers a line to share',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Bryn');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { WarPath.n = 0; Game.s.cleared = {}; });
    const boss = await t.ev(() => REALMS[0].foes.findIndex(f => f.boss));
    const nm = await t.ev(i => REALMS[0].foes[i].nm, boss);

    const a = await win(t, boss);
    t.eq('the boss falls to the victory card', a.screen, 's-result');
    t.eq('which offers the win to share', a.label, '📣 Share this win');
    t.ok('naming the boss, a grade and the level', new RegExp(`^⚔️ I felled ${nm} in Knights of the Eigenrealm · grade [SABCDF][+-]? · level ${a.lvl}$`).test(a.say || ''), a.say);
    t.ok('the button fits the phone', a.fits && a.wide, JSON.stringify(a));
    await t.ev(() => document.getElementById('bragBtn').click());
    await sleep(300);
    const toast = await t.ev(() => [...document.querySelectorAll('#toasts .toast')].map(x => x.textContent));
    t.ok('a tap copies the line, or shows it where it cannot', toast.some(x => x.includes('Copied: paste it anywhere.') || x.includes('I felled ' + nm)), JSON.stringify(toast));

    const b = await win(t, 0);
    t.ok('a plain foe\'s win offers none', b.screen === 's-result' && b.say === null, JSON.stringify(b));

    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
