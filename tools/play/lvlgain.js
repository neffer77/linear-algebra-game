/* What a level adds.
 *
 * A level-up said the knight's health was restored, not that the most health
 * had grown. These checks win real campaign fights on a phone, one that brings
 * a level and one that does not, and read the victory card. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const win = async (t, fi, toLevel) => {
  await t.ev(([fi, toLevel]) => {
    const path = WarPath.n; Battle.flee(); WarPath.n = path;
    Prefs.d.motion = false; Prefs.d.lessons = false;
    Elite.force = null;
    const odds = Elite.CHANCE; Elite.CHANCE = 0;
    Battle.begin(0, fi);
    Elite.CHANCE = odds;
    Battle.lesson = null; Battle.rite = null;
    Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
    Game.s.lvl = 3; Game.s.xp = toLevel ? Game.xpNeeded() - 1 : 0;
    Game.s.maxHp = Game.maxHp(); Game.s.hp = Game.s.maxHp;
    Battle.beastLeft = 0; Battle.wardUp = false;
    const cs = Combat.strike; Combat.strike = () => 5;
    Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.ehp = 1;
    Battle.answer(null, Battle.cur.a);
    Combat.strike = cs;
  }, [fi, toLevel]);
  await sleep(1400);
  await t.ev(() => { const c = document.getElementById('contBtn') || document.querySelector('#explain button'); if (c) c.click(); });
  for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
  await sleep(400);
  return t.ev(() => {
    const e = document.getElementById('lvlGain'), line = e && e.parentElement;
    const r = line && line.getBoundingClientRect();
    return { gain: e ? +e.dataset.gain : null, line: line ? line.textContent.trim() : null, lvl: Game.s.lvl, max: Game.s.maxHp,
             armor: Game.armor().hp, fits: !line || r.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
  });
};

module.exports = {
  name: 'lvlgain',
  title: 'What a level adds · a level-up says how much more health the knight can hold',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Bryn');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { WarPath.n = 0; Game.s.cleared = {}; });

    const a = await win(t, 0, true);
    t.ok('a win that brings a level raises it', a.lvl >= 4, JSON.stringify(a));
    t.eq('and the most health is what the level says', a.max, 100 + (a.lvl - 1) * 18 + a.armor);
    t.eq('the card says how much it grew', a.gain, (a.lvl - 3) * 18);
    t.eq('in its level-up line', a.line, `⬆️ Level ${a.lvl}! Health restored to ${a.max} (+${a.gain} max).`);
    t.ok('the line fits the phone', a.fits && a.wide, JSON.stringify(a));

    const b = await win(t, 1, false);
    t.ok('a win with no level says nothing of it', b.gain === null && b.lvl === 3, JSON.stringify(b));

    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
    await t.ev(() => UI.go('s-title'));
  }
};
