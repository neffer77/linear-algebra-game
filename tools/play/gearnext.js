/* The next upgrade, on the Gear screen.
 *
 * The Gear screen showed the blade and plate worn and nothing of what would
 * beat them. Now a line under them names the next upgrade at the Smithy and
 * how much gold is missing, or what it does once it can be paid for, and a tap
 * goes to the Smithy. These checks run on a 320px phone and check nothing new
 * is saved.
 */
'use strict';

module.exports = {
  name: 'gearnext',
  title: 'The next upgrade, on the Gear screen · what beats what is worn, and a way to the Smithy',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const keep = await t.ev(() => JSON.stringify({ gold: Game.s.gold, owned: Game.s.owned, weapon: Game.s.weapon, armor: Game.s.armor }));
    const read = gold => t.ev(g => {
      Game.s.gold = g; UI.go('s-gear');
      const el = document.getElementById('gearNext');
      if (!el) return { text: '' };
      const r = el.getBoundingClientRect();
      return { text: el.innerText.trim(), ready: el.classList.contains('ready'), right: r.right, vw: innerWidth, w: document.documentElement.scrollWidth };
    }, gold);
    await t.ev(() => { Game.s.owned = {}; Game.s.weapon = 'w0'; Game.s.armor = 'a0'; });
    let p = await read(10);
    t.eq('short of the price, it says how much is missing', p.text, '⚒️ Next at the Smithy: ⚔️ Iron Shortsword · 🪙 50 more ▸');
    t.ok('it fits a 320px phone', p.right <= p.vw && p.w <= p.vw, JSON.stringify(p));
    p = await read(420);
    t.ok('once it can be paid for, it says what it does against what is worn',
      p.ready && p.text === "⚒️ ⚔️ Iron Shortsword is ready at the Smithy · hits for 14 against your Rusted Trainer's 9 ▸", JSON.stringify(p));
    const went = await t.ev(() => { document.getElementById('gearNext').click(); return document.getElementById('s-shop').classList.contains('on'); });
    t.ok('a tap goes to the Smithy', went);
    await t.ev(() => { WEAPONS.concat(ARMORS).forEach(x => Game.s.owned[x.id] = 1); });
    p = await read(420);
    t.eq('with nothing better on sale, nothing shows', p.text, '');
    await t.ev(k => { Object.assign(Game.s, JSON.parse(k)); UI.go('s-title'); }, keep);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
