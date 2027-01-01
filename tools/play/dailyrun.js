/* The daily, day to day.
 *
 * The days a Daily Skirmish run is finished are kept, with the run of days in
 * a row: today's first run pays 🪙 2 more for each day of the run, and the
 * result says the run. These checks give a new knight a run of two days and
 * finish today's first run on a phone.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'dailyrun',
  title: 'The daily, day to day · a run of days paid on the first run',
  viewport: { width: 390, height: 844 },
  dailykept: true,
  async run(t) {
    await t.newKnight('Ada');
    const r = await t.ev(async () => {
      const y = new Date(); y.setDate(y.getDate() - 1);
      Game.s.daily = { day: Daily.today(), best: 0, runs: 0, allTimeBest: 0, last: dayKey(y), streak: 2, bestStreak: 2, total: 2 }; Game.save();
      const promise = Daily.promise(Game.s.daily), g0 = Game.s.gold;
      R.seed(Daily.seedFor()); Daily.score = 300; Daily.n = 12; Daily.tw = null; Daily.missed = []; Daily.chase = Daily.goal();
      Daily.finish();
      await new Promise(r => setTimeout(r, 400));
      return { promise, gold: Game.s.gold - g0, purse: (document.getElementById('dPurse') || {}).textContent || '', streak: (document.getElementById('dStreak') || {}).textContent || '',
        d: Game.s.daily, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    t.ok('the map card asks to keep the run of days', /keep your run of 2 days, 🪙 4 more/.test(r.promise), r.promise);
    t.eq('today\'s first run pays 🪙 2 more a day of the run after the first', r.gold, 15 + 4);
    t.ok('and the result says so', /🪙 \+19 for today's first run, 4 of it for your run of days/.test(r.purse) && /3 days in a row of the daily/.test(r.streak), JSON.stringify(r));
    t.ok('the day is kept', r.d.streak === 3 && r.d.total === 3 && r.d.bestStreak === 3, JSON.stringify(r.d));
    t.ok('it fits a phone', r.wide);
    await t.ev(() => UI.go('s-title'));
  },
};
