/* Sealing elites.
 *
 * An eighteenth twist a beaten foe can come back with: its fight starts with
 * the satchel sealed, so no draught, insight or rune, until two right answers
 * in a row break the seal, and every miss seals it again. These checks fight
 * a sealing foe on a phone with the topic picker set by hand and a draught
 * and an insight in the satchel: the first riddle says the satchel is
 * sealed, the items show a lock and pressing the draught drinks nothing; one
 * right answer gets the run to one and the seal holds; the second breaks it,
 * the lock goes and the draught can be drunk; a miss seals it again; two
 * right more break it a second time, the second being the blow that fells
 * it; the victory card says how often the seal broke. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const read = t => t.ev(() => { const e = document.getElementById('eliteSealTele'), b = e && e.getBoundingClientRect(),
    pw = k => { const c = document.querySelector(`#powerbar [data-pw="${k}"]`); return c ? { text: c.innerText, off: c.classList.contains('off'), fits: c.getBoundingClientRect().right <= innerWidth + 1 } : null; };
  return { screen: document.querySelector('.screen.on') && document.querySelector('.screen.on').id, open: Battle.sealOpen, run: Battle.sealRun,
    broke: Battle.sealBroke, shut: Battle.sealShut, said: e ? e.innerText : '', fits: !e || b.right <= innerWidth + 1,
    potion: pw('potion'), insight: pw('insight'), drafts: Game.s.items.potion, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
// one answer, right or wrong, dealing a single point of health when right, then on to the next riddle
const answer = async (t, right, last) => {
  await t.ev(([right, last]) => {
    const cs = Combat.strike, fh = Combat.foeHit; Combat.strike = () => 1; Combat.foeHit = () => 1;
    if (last) { window.__keep = [Bounty.claim, Quarry.of]; Bounty.claim = () => {}; Quarry.of = () => null; Battle.ehp = 1; }
    Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
    [...document.querySelectorAll('#choices .choice')].find(b => (b.dataset.correct === '1') === right).click();
    Combat.strike = cs; Combat.foeHit = fh;
  }, [right, last]);
  await sleep(1400);
  await t.ev(() => { Game.s.maxHp = 1000; Game.s.hp = 500; const b = document.getElementById('contBtn') || document.querySelector('#explain button'); if (b) b.click(); });
  await sleep(400);
  await t.ev(() => { if (document.querySelector('#s-battle.on')) Battle.renderPowers(); });
};
const drink = t => t.ev(() => { const c = document.querySelector('#powerbar [data-pw="potion"]'); if (c) c.click(); });

module.exports = {
  name: 'sealelite',
  title: 'Sealing elites · an eighteenth twist: the satchel is sealed until two right answers in a row break it, and every miss seals it again',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Game.s.cleared['0:0'] = true;
      Game.s.items.potion = 2; Game.s.items.insight = 1;
      window.__pick = Mastery.pick; Mastery.pick = () => 'dot';
      Elite.force = 'sealing'; window.__odds = Elite.CHANCE; Elite.CHANCE = 0;
      window.__old = OldRiddle.roll; OldRiddle.roll = () => null;
      Battle.begin(0, 0); Elite.CHANCE = window.__odds; Elite.force = null;
      Game.s.maxHp = 1000; Game.s.hp = 500; Battle.beastLeft = 0; Battle.wardUp = false;
      Battle.emax = Battle.ehp = 400; Battle.ehp = 200;
      Battle.nextQuestion();   // a fresh riddle, said with the health just set
    });
    const s = await t.ev(() => ({ elite: Battle.foe.elite, name: document.getElementById('foeName').textContent }));
    t.ok('the foe comes back sealing, said on its bar', s.elite === 'sealing' && s.name.includes('⭐ Sealing'), JSON.stringify(s));
    let r = await read(t);
    t.ok('the first riddle says the satchel is sealed, on a phone',
      r.said === '🔒 Sealing: your satchel is sealed, so no draught, insight or rune, until two right answers in a row break the seal.' && r.fits && r.wide, JSON.stringify(r));
    t.ok('the draught and the insight show a lock and cannot be pressed', r.potion && r.potion.text.startsWith('🔒') && r.potion.off && r.insight && r.insight.text.startsWith('🔒') && r.insight.off && r.potion.fits, JSON.stringify(r));
    await drink(t); await sleep(200);
    t.eq('pressing the draught drinks nothing', (await read(t)).drafts, 2);

    await answer(t, true, false);
    r = await read(t);
    t.ok('one right answer gets the run to one, and the seal holds', r.screen === 's-battle' && r.open === false && r.run === 1 && r.potion.off, JSON.stringify(r));
    t.eq('said above the next riddle', r.said, '🔒 Sealing: your satchel is sealed. One more right answer breaks the seal.');

    await answer(t, true, false);
    r = await read(t);
    t.ok('the second right in a row breaks the seal, and the lock goes', r.open === true && r.broke === 1 && !r.potion.off && !r.potion.text.includes('🔒'), JSON.stringify(r));
    t.eq('said above the next riddle', r.said, '🔒 Sealing: the seal is broken and your satchel is open. A miss seals it again.');
    await drink(t); await sleep(200);
    t.eq('and the draught can be drunk', (await read(t)).drafts, 1);

    await answer(t, false, false);
    r = await read(t);
    t.ok('a miss seals it again', r.open === false && r.shut === 1 && r.run === 0 && r.potion.off && r.potion.text.startsWith('🔒'), JSON.stringify(r));

    await answer(t, true, false);
    await answer(t, true, true);
    for (let i = 0; i < 30 && await t.screen() !== 's-result'; i++) await sleep(250);
    t.eq('the blow that fells it wins the fight', await t.screen(), 's-result');
    r = await read(t);
    t.ok('and breaks the seal a second time', r.open === true && r.broke === 2 && r.shut === 1, JSON.stringify(r));
    await sleep(1800);
    const c = await t.ev(() => { const e = document.getElementById('eliteSealLine'), b = e && e.getBoundingClientRect();
      return { text: e ? e.innerText : null, fits: !e || b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    t.ok('the victory card says how often the seal broke, on a phone', c.text === '🔒 You broke its seal twice, and it sealed your satchel again once.' && c.fits && c.wide, JSON.stringify(c));
    await t.ev(() => { Mastery.pick = window.__pick; OldRiddle.roll = window.__old; [Bounty.claim, Quarry.of] = window.__keep; const cb = document.getElementById('cbtn'); if (cb && document.getElementById('chest').classList.contains('on')) cb.click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    await t.ev(() => UI.go('s-map'));
    await sleep(150);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
