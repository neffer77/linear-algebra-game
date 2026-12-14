/* Hooded elites.
 *
 * A tenth twist a beaten foe can come back with: its answers stay hooded until
 * the knight asks to see them. These checks fight a hooded foe on a phone, read
 * that the answers are hidden under one button that fits the screen, lift it
 * and answer, read that the next riddle is hooded again, press a number key
 * and read that it lifts the hood without answering, and check a plain fight
 * shows its answers. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const look = t => t.ev(() => {
  const box = document.getElementById('choices'), hb = document.getElementById('hoodShow'), r = hb && hb.getBoundingClientRect();
  const shown = [...box.querySelectorAll('.choice')].filter(b => b.offsetParent !== null).length;
  return { hooded: box.classList.contains('hooded'), btn: hb ? hb.textContent : null, fits: !!hb && r.width > 200 && r.right <= innerWidth + 1,
    shown, all: box.querySelectorAll('.choice').length, answered: Battle.answered, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});
const fight = (t, elite) => t.ev(elite => {
  Prefs.d.motion = false; Prefs.d.lessons = false;
  Game.s.cleared['0:0'] = true;
  Elite.force = elite; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
  Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
  Battle.rite = null; Battle.lesson = null; Battle.renderStep();
  Game.s.maxHp = Game.s.hp = 1000; Battle.beastLeft = 0; Battle.wardUp = false;
}, elite);

module.exports = {
  name: 'hooded',
  title: 'Hooded elites · a tenth twist: the answers stay hooded until asked',
  viewport: { width: 360, height: 780 },
  hooded: true,
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await fight(t, 'hooded');
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back hooded, said on its bar', s.elite === 'hooded' && s.name.includes('⭐ Hooded'), JSON.stringify(s));
    let r = await look(t);
    t.ok('the answers are hooded under one button that fits a phone', r.hooded && r.btn === '🙈 Worked it out? Show the answers' && r.fits && r.shown === 0 && r.all === 4 && r.wide, JSON.stringify(r));
    await t.page.click('#hoodShow');
    await sleep(150);
    r = await look(t);
    t.ok('the button lifts the hood and answers nothing', !r.hooded && r.btn === null && r.shown === 4 && !r.answered, JSON.stringify(r));
    await t.ev(() => {
      const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = () => 1; Battle.ehp = 1e6;
      document.querySelector('#choices [data-correct="1"]').click();
      Combat.strike = cs; Combat.foeHit = fh;
    });
    await sleep(900);
    await t.ev(() => { const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
    await sleep(400);
    await t.ev(() => { Battle.rite = null; Battle.lesson = null; Battle.renderStep(); });
    r = await look(t);
    t.ok('the next riddle is hooded again', r.hooded && r.shown === 0 && !r.answered, JSON.stringify(r));
    await t.ev(() => { document.body.focus(); });
    await t.page.keyboard.press('1');
    await sleep(150);
    r = await look(t);
    t.ok('a number key lifts the hood before it picks', !r.hooded && r.shown === 4 && !r.answered, JSON.stringify(r));
    await t.ev(() => { Battle.flee(); UI.go('s-map'); });
    await sleep(150);
    await fight(t, 'swift');
    r = await look(t);
    t.ok('another twist shows its answers', !r.hooded && r.btn === null && r.shown === 4, JSON.stringify(r));
    await t.ev(() => { Battle.flee(); UI.go('s-map'); });
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
