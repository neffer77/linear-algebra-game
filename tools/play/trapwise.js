/* Trap-wise.
 *
 * Every wrong answer names its slip, and a right answer with an old slip on
 * offer says the trap was walked past. Every third old trap walked past in a
 * sitting now pays 🪙 10, said as it happens, and the map's tally and the
 * yard's drill of your own slips show them. These checks walk past three on a
 * new knight.
 */
'use strict';

module.exports = {
  name: 'trapwise',
  title: 'Trap-wise · every third old trap walked past pays, and the yard drills your slips',
  viewport: { width: 390, height: 844 },
  trapwise: true,
  async run(t) {
    await t.newKnight('Wren');
    const r = await t.ev(() => {
      const why = { '7': 'the rows and columns are crossed', '9': 'the signs are turned' };
      const g0 = Game.s.gold, golds = [];
      window.__said = []; const o = UI.toast; UI.toast = s => { window.__said.push(s); };
      for (let n = 0; n < 3; n++) { Slips.slip('dot', why['7']); Slips.dodge('dot', why, ['5', '7', '9']); golds.push(Game.s.gold - g0); }
      UI.toast = o;
      Slips.slip('dot', why['9']);   // walking past a trap clears it, so one fresh slip for the yard to drill
      UI.go('s-train'); Train.renderPick();
      const chip = document.getElementById('trainSlips');
      return { golds, said: window.__said.slice(), dodged: Sitting.dodged, chip: chip ? chip.innerText : null };
    });
    t.eq('the third old trap walked past pays 🪙 10, and not before', JSON.stringify(r.golds), JSON.stringify([0, 0, 10]));
    t.ok('and says so', r.said.some(s => s.includes('🪤 Trap-wise: 3 old traps walked past this sitting. 🪙 +10')), JSON.stringify(r.said));
    t.eq('the sitting counts the three', r.dodged, 3);
    t.ok('the yard offers a drill of the slips', !!r.chip && /Drill your slips/.test(r.chip) && /Dot Product ×/.test(r.chip), String(r.chip));
    await t.ev(() => UI.go('s-title'));
  }
};
