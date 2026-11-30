/* The welcome waiting.
 *
 * The first victory of a sitting pays double experience and the day streak's
 * gold, and the knight heard of it only on the victory card. Until that
 * victory the map's hero card now says what it will pay. These checks run on
 * a 320px phone and check nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'herowelcome',
  hearth: true,
  title: 'The welcome waiting · the hero card says what a first victory pays',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const keep = await t.ev(() => JSON.stringify({ firstRun: Game.s.firstRun, streak: Game.s.streak }));
    const read = (wins, days) => t.ev(([wins, days]) => {
      Sitting.wins = wins; Game.s.streak = Object.assign({}, Game.s.streak, { days });
      Game.s.firstRun = true; Game.s.cleared['0:0'] = 'B'; UI.go('s-map'); UI.renderMap();
      const el = document.getElementById('heroWelcome');
      if (!el) return { text: '' };
      const r = el.getBoundingClientRect();
      return { text: el.innerText.trim(), right: r.right, vw: innerWidth, w: document.documentElement.scrollWidth };
    }, [wins, days]);
    let p = await read(0, 3);
    t.eq('before a first victory, a streak of three days', p.text, '🌅 Your first victory this sitting pays double experience and +30% gold, day 3 in a row.');
    t.ok('it fits a 320px phone', p.right <= p.vw && p.w <= p.vw, JSON.stringify(p));
    p = await read(0, 12);
    t.eq('a long streak pays no more than seven tenths', p.text, '🌅 Your first victory this sitting pays double experience and +70% gold, day 12 in a row.');
    p = await read(0, 0);
    t.eq('with no streak it still pays double experience', p.text, '🌅 Your first victory this sitting pays double experience.');
    p = await read(1, 3);
    t.eq('after the first victory it says nothing', p.text, '');
    await t.ev(k => { Sitting.wins = 0; const o = JSON.parse(k); Game.s.firstRun = o.firstRun; Game.s.streak = o.streak; Game.s.cleared = {}; UI.go('s-title'); }, keep);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
