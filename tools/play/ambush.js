/* An ambush on the road.
 *
 * Now and then after a campaign victory a beaten foe of the realm springs,
 * wounded and carrying twice its gold. These checks give a new knight two
 * foes beaten, draw the ambush's offer on the victory card, slip away from
 * one, fight one off from its button and see the foe wounded and marked on
 * the fight's line, then beat it without a miss and read the purse and the
 * card's word, on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'ambush',
  title: 'An ambush on the road · a beaten foe springs, wounded, with twice its gold',
  viewport: { width: 390, height: 844 },
  ambush: true,
  async run(t) {
    await t.newKnight('Ada');
    const sprung = await t.ev(() => {
      Game.s.cleared['0:0'] = 'B'; Game.s.cleared['0:1'] = 'B'; Game.save();
      const B = { mode: 'campaign', ri: 0, fi: 1, realm: REALMS[0], foe: REALMS[0].foes[1], missed: 0 };
      const p = Ambush.roll(B, 0.01);
      UI.go('s-result');
      document.getElementById('resultBody').innerHTML = Ambush.offer();
      return { p, text: (document.getElementById('ambush') || {}).textContent || '', wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('a beaten foe springs from the brush', sprung.p && sprung.p.fi === 0 && /Ambush! .* springs from the brush/.test(sprung.text), JSON.stringify(sprung));
    t.ok('it fits a phone', sprung.wide);
    await t.ev(() => document.getElementById('ambushSlip').click());
    t.ok('slipping away leaves it be', await t.ev(() => !document.getElementById('ambush') && Ambush.pending === null));
    await t.ev(() => { Ambush.roll({ mode: 'campaign', ri: 0, fi: 1, realm: REALMS[0], foe: REALMS[0].foes[1], missed: 0 }, 0.01); document.getElementById('resultBody').innerHTML = Ambush.offer(); document.getElementById('ambushGo').click(); });
    await sleep(400);
    const fight = await t.ev(() => {
      Battle.lesson = null; Battle.rite = null; Battle.cur = buildQuestion(REALMS[0].pool[0], 1); Battle.renderStep(); Battle.updateBars();
      const f = REALMS[0].foes[0];
      return { ambush: !!Battle.foe.ambush, hp: Battle.emax, want: Math.round(f.hp * 0.7), gold: Battle.foe.gold, wantGold: f.gold * 2,
        name: document.getElementById('foeName').textContent, line: document.getElementById('comboTxt').textContent };
    });
    t.ok('its button fights it, wounded and carrying twice its gold', fight.ambush && fight.hp === fight.want && fight.gold === fight.wantGold, JSON.stringify(fight));
    t.ok('the fight marks it an ambush, and says a clean one pays more', fight.name.includes('🗡️') && fight.line.includes('🗡️ no miss yet: 🪙 +10'), JSON.stringify(fight));
    const won = await t.ev(() => {
      const g0 = Game.s.gold, r = Ambush.win(Battle, Game.s);
      return { r, gained: Game.s.gold - g0, line: Ambush.line(r) };
    });
    t.ok('beaten without a miss it pays 🪙 10 more, and is counted', won.r && won.r.clean && won.gained === 10 && won.r.n === 1 && /Your first ambush beaten/.test(won.line), JSON.stringify(won));
  },
};
