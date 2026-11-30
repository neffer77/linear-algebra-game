/* The day's purse.
 *
 * The Daily Skirmish paid nothing, so past a first look it was a score with
 * nothing to spend. The first run finished each day now pays a gold coin for
 * every 20 points it scored, said on the result and promised on the map card
 * until it is taken. A second run that day pays nothing, so a run is never
 * replayed for gold. These checks play it on a phone. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'dailypurse',
  title: "The day's purse · the first daily run each day pays gold by its score",
  viewport: { width: 390, height: 844 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const line = () => t.ev(() => { UI.go('s-map'); const d = document.getElementById('dailyLine'); return { text: d ? d.innerText : '', wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    const run = score => t.ev(async (score) => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const g = Game.s, before = g.gold;
      Daily.start(); await wait(300);
      Battle.flee();
      Daily.score = score; Daily.missed = []; Daily.finish(); await wait(200);
      const p = document.getElementById('dPurse');
      return { gold: g.gold - before, purse: p ? p.innerText : null, runs: Daily.state().runs };
    }, score);

    await t.ev(() => { window.__daily = JSON.stringify(Game.s.daily || null); Game.s.daily = { day: null, best: 0, runs: 0, allTimeBest: 0 }; });
    const fresh = await line();
    t.ok('before a run the map card says the first run today pays gold', fresh.text === "12 riddles, the same for everyone · today's first run pays 🪙 1 per 20 points", fresh.text);
    t.ok('and fits a phone', fresh.wide, 'the map scrolls sideways');

    const first = await run(1234);
    t.eq("the day's first run pays a coin for every 20 points", first.gold, 62);
    t.eq('and says so on the result', first.purse, "🪙 +62 for today's first run");

    await t.ev(() => { Game.s.daily.runs = 0; Game.s.daily.allTimeBest = 1234; });
    const best = await line();
    t.eq('with a best on record it says what that best would pay', best.text, "12 riddles, the same for everyone · today's first run pays 🪙 1 per 20 points · 🪙 62 at your best");
    t.ok('and still fits a phone', best.wide, 'the map scrolls sideways');
    await t.ev(() => { Game.s.daily.runs = 1; });

    const second = await run(2400);
    t.ok('a second run that day pays nothing, however well it went', second.gold === 0 && second.purse === null && second.runs === 2, JSON.stringify(second));
    const after = await line();
    t.ok('and the map card no longer promises it', after.text.startsWith('12 riddles, the same for everyone') && !/pays|🪙/.test(after.text), after.text);

    await t.ev(() => { const d = JSON.parse(window.__daily); if (d) Game.s.daily = d; else delete Game.s.daily; UI.go('s-map'); });
    await sleep(100);
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
