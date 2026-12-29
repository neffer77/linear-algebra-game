/* A foe's bane.
 *
 * Every campaign victory over a foe is counted, and the fifth makes the
 * knight its bane. These checks give a new knight four victories over the
 * Meadow Slime, read its Bestiary row, win a fifth, read the victory card's
 * word and the purse, and read the Bestiary and the map again, on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'bane',
  title: "A foe's bane · five victories over one foe pay twice its gold, once",
  viewport: { width: 390, height: 844 },
  bane: true,
  async run(t) {
    await t.newKnight('Ada');
    await t.ev(() => { Game.s.cleared['0:0'] = 'B'; Game.s.foeWins = { '0:0': 4 }; Game.save(); UI.go('s-bestiary'); });
    await sleep(300);
    const row = await t.ev(() => ({ text: (document.querySelector('#best-0-0 .baneBest') || {}).textContent || '', wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    t.ok('the Bestiary counts the victories and says what the fifth pays', /Beaten 4 times · 1 more to be its bane/.test(row.text), JSON.stringify(row));
    t.ok('it fits a phone', row.wide);
    const paid = await t.ev(() => {
      const gold = REALMS[0].foes[0].gold, g0 = Game.s.gold;
      const B = { mode: 'campaign', foe: REALMS[0].foes[0] };
      const pay = Bane.win(B, Game.s, '0:0');
      return { pay, want: gold * 2, gained: Game.s.gold - g0, line: Bane.line(REALMS[0].foes[0].nm, pay), again: Bane.win(B, Game.s, '0:0') };
    });
    t.ok('the fifth victory pays twice the foe\'s gold, once', paid.pay === paid.want && paid.gained === paid.want && paid.again === 0, JSON.stringify(paid));
    t.ok('the card says so', /🎖️ 5 victories over .*: you are its bane/.test(paid.line), paid.line);
    await t.ev(() => UI.go('s-bestiary'));
    await sleep(300);
    const best = await t.ev(() => ({ tag: !!document.querySelector('#best-0-0 .baneTag'), text: (document.querySelector('#best-0-0 .baneBest') || {}).textContent || '' }));
    t.ok('the Bestiary marks its bane', best.tag && /Its bane · beaten 6 times/.test(best.text), JSON.stringify(best));
    await t.ev(() => UI.go('s-map'));
    await sleep(300);
    t.ok('the map marks it too', await t.ev(() => !!document.querySelector('#s-map .baneTag')));
  },
};
