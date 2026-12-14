/* Bounties on the victory card.
 *
 * A victory names each bounty still on the board that the fight moved, with
 * its count and one to go where one is left; one the fight finished pays
 * with its banner and is not named. These checks win a real fight on a
 * phone with a known board. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'bountymoved',
  title: 'Bounties on the victory card · a win names the bounties it moved, with their counts',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => {
      Game.s.bounties = [{ id: 'wins', n: 3, p: 1, gold: 210 }, { id: 'solve', n: 20, p: 0, gold: 140 }, { id: 'flaw', n: 2, p: 1, gold: 340 }];
      window.__keep = [Quarry.of]; Quarry.of = () => null;
      Battle.flee();
      Prefs.d.motion = false; Prefs.d.lessons = false;
      Elite.force = null;
      const e = Elite.CHANCE; Elite.CHANCE = 0;
      Battle.begin(0, 0);
      Elite.CHANCE = e;
      Game.s.maxHp = Game.s.hp = 1000; Game.s.lvl = 40; Game.s.xp = 0;
      Battle.beastLeft = 0; Battle.wardUp = false;
      Satchel.n = 0; Boon.open = false; Boon.held = null;
      const cs = Combat.strike; Combat.strike = () => 1;
      Battle.answered = false; Battle.shownWork = false; Battle.slamNext = false; Battle.charge = 0; Battle.coup = false;
      Battle.ehp = 1;
      // a first fight may open as a ladder; answer a plain question
      Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep();
      Battle.answer(null, Battle.cur.a);
      Combat.strike = cs;
    });
    await sleep(1200);
    await t.ev(() => { Game.s.hp = 1000; const b = (document.getElementById('contBtn') || document.querySelector('#explain button')); if (b) b.click(); });
    for (let j = 0; j < 30 && await t.screen() !== 's-result'; j++) await sleep(250);
    await sleep(1800);
    await t.ev(() => { if (document.getElementById('chest').classList.contains('on')) document.getElementById('cbtn').click(); else if (Chest.pending) Chest.close(); });
    await sleep(300);
    const r = await t.ev(() => {
      const el = document.getElementById('bountyMoved'), box = el && el.getBoundingClientRect();
      return { screen: document.querySelector('.screen.on').id, line: el ? el.innerText.replace(/\s+/g, ' ').trim() : null,
        board: Game.s.bounties.map(b => b.id + ' ' + b.p + '/' + b.n), flaw: Game.s.bounties.some(b => b.id === 'flaw' && b.p >= 2),
        fits: !!box && box.left >= 0 && box.right <= innerWidth + 1 && document.getElementById('resultBody').scrollWidth <= innerWidth + 1 };
    });
    t.ok('a won fight\'s card names the bounties it moved, with their counts and one to go', r.screen === 's-result' && r.line === '📜 Win 3 battles: 2/3, one to go · Solve 20 riddles: 1/20', JSON.stringify(r));
    t.ok('the flawless bounty it finished paid and is not named', !r.flaw && !(r.line || '').includes('without a single miss'), JSON.stringify(r));
    t.ok('the line fits a 360px phone', r.fits, JSON.stringify(r));
    await t.ev(() => { Battle.flee(); [Quarry.of] = window.__keep; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
