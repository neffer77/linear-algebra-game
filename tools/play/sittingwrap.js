// The sitting's tally, kept in parts: on a 320px phone the map's tally of a
// long sitting wraps, and every part of it stays on one line.
module.exports = {
  name: 'sittingwrap',
  title: "The sitting's tally, kept in parts · a phone wraps the tally only between its parts",
  viewport: { width: 320, height: 568 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const r = await t.ev(() => {
      window.__sit = { wins: Sitting.wins, gold: Sitting.gold, best: Sitting.best, elites: Sitting.elites, tops: Sitting.tops, heavy: Heaviest.best };
      Object.assign(Sitting, { wins: 7, gold: 12345, best: 13, elites: 2, tops: 3 }); Heaviest.best = 188;
      UI.go('s-map'); UI.renderMap();
      const e = document.getElementById('sittingTally'), parts = e ? [...e.querySelectorAll('.sitPart')] : [];
      const lines = new Set(parts.map(p => Math.round(p.getBoundingClientRect().top)));
      return { text: e ? e.textContent : '', n: parts.length, one: parts.every(p => { const t = [...p.getClientRects()].map(r => r.top); return Math.max(...t) - Math.min(...t) < 4; }),
        lines: lines.size, right: e ? e.getBoundingClientRect().right : 0, vw: innerWidth };
    });
    t.ok('the tally reads as it did', r.text.startsWith('This sitting: 7 victories · 🪙 12345 gold · best streak 13 · 💥 heaviest blow 188 · ⭐ 2 elites · 🏅 3 at S · 🎖️ a sure chest at 10'), JSON.stringify(r));
    t.eq('in seven parts', r.n, 7);
    t.ok('it wraps on a 320px phone', r.lines > 1, JSON.stringify(r));
    t.ok('and no part breaks across lines', r.one, JSON.stringify(r));
    t.ok('and it fits the screen', r.right <= r.vw + 1, JSON.stringify(r));
    const run = await t.ev(() => { window.__sTop = Sitting.sTop; Object.assign(Sitting, { tops: 5, sTop: 3 }); UI.renderMap();
      const e = document.getElementById('sittingTally'), p = e ? [...e.querySelectorAll('.sitPart')].find(x => x.textContent.includes('at S')) : null;
      return { part: p ? p.textContent : '', one: !!p && (() => { const t = [...p.getClientRects()].map(r => r.top); return Math.max(...t) - Math.min(...t) < 4; })(), right: e ? e.getBoundingClientRect().right : 0, vw: innerWidth }; });
    t.ok('the best run of wins at S sits in the same part, whole, on the phone', run.part === '🏅 5 at S, 3 in a row at best' && run.one && run.right <= run.vw + 1, JSON.stringify(run));
    await t.ev(() => { Sitting.sTop = window.__sTop; });
    await t.ev(() => { const s = window.__sit; Object.assign(Sitting, { wins: s.wins, gold: s.gold, best: s.best, elites: s.elites, tops: s.tops }); Heaviest.best = s.heavy; UI.go('s-title'); });
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
