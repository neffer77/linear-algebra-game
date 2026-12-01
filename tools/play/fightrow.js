/* The fight's tag row.
 *
 * Under the scene the combo pill and the strike's speed ("⚡ Swift strike
 * ×1.5") shared one row that could not wrap, so on a phone, once the pill
 * carried the crit chance, the streak, the satchel and the egg, both were
 * squeezed and each broke over two lines. Now the row wraps: the speed keeps
 * its one line and drops under the pill, at the right, when there is no room
 * beside it. These checks answer for real on 320px and 390px phones.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => {
  const c = document.getElementById('comboTxt'), s = document.getElementById('speedTxt');
  const rc = c.getBoundingClientRect(), rs = s.getBoundingClientRect(), lh = parseFloat(getComputedStyle(s).lineHeight) || 16;
  return { speed: s.textContent, combo: c.textContent, sh: Math.round(rs.height), lh, sl: Math.round(rs.left), sr: Math.round(rs.right), st: Math.round(rs.top),
    cr: Math.round(rc.right), cb: Math.round(rc.bottom), ct: Math.round(rc.top), vw: innerWidth, w: document.documentElement.scrollWidth };
});

module.exports = {
  name: 'fightrow',
  title: 'The fight\'s tag row · the strike\'s speed keeps one line beside or under the combo pill on a phone',
  viewport: { width: 320, height: 700 },
  familiar: true,
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    for (const vw of [320, 390]) {
      await t.page.setViewportSize({ width: vw, height: 760 });
      await t.ev(() => {
        Prefs.d.motion = false; Prefs.d.lessons = false;
        Elite.force = null; const odds = Elite.CHANCE; Elite.CHANCE = 0;
        Battle.begin(0, 0); Elite.CHANCE = odds;
        Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
        Battle.ehp = Battle.emax = 100000; Game.s.hp = Game.s.maxHp = 5000; Battle.combo = 6;
        Battle.updateBars();
      });
      await t.ev(() => {
        Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0;
        const b = [...document.querySelectorAll('#choices .choice')].find(x => x.dataset.correct === '1');
        if (b) b.click(); else Battle.answer(null, Battle.cur.a);
      });
      await sleep(500);
      const p = await read(t);
      t.ok(`a right answer names its speed at ${vw}px`, /strike ×1\.[0-5]/.test(p.speed), JSON.stringify(p));
      t.ok(`the speed keeps one line at ${vw}px`, p.sh <= p.lh * 1.5, JSON.stringify(p));
      t.ok(`beside the pill or under it, never over it, at ${vw}px`, p.sl >= p.cr - 1 || p.st >= p.cb - 1, JSON.stringify(p));
      t.ok(`and it fits the phone at ${vw}px`, p.sr <= p.vw + 1 && p.w <= p.vw, JSON.stringify(p));
      await t.ev(() => Battle.flee());
    }
    await t.ev(() => UI.go('s-title'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
