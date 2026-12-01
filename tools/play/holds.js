/* How long solid holds.
 *
 * Once a topic was solid the drill stopped counting. These checks drill a
 * solid topic on a phone and read how many days it stays solid unmet, then
 * move its last meeting back and read again. Nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'holds',
  title: 'How long solid holds · a drill on a solid topic says how long it stays solid',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const k = await t.ev(() => REALMS[0].pool[0]);
    const read = ago => t.ev(([k, ago]) => {
      Prefs.d.lessons = false;
      const r = Game.s.topicStats[k] || (Game.s.topicStats[k] = { c: 0, w: 0, m: 0, seen: 0, last: 0 });
      Object.assign(r, { m: 0.95, seen: 20, c: 19, w: 1, mastered: 1, t: Date.now() - ago * 864e5, last: Game.s.qCount });
      UI.go('s-train'); Train.startPool(k);
      const el = document.querySelector('#tTopic .holds'), b = el && el.getBoundingClientRect(), d = Mastery.holdsDays(r);
      return { days: el ? +el.dataset.days : null, text: el ? el.textContent : null, want: d < 0 ? null : Math.floor(d), count: !!document.querySelector('#tTopic .toSolid[data-n]'),
               fits: !!el && b.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    }, [k, ago]);
    const say = w => w < 1 ? '🧠 solid, fading within a day' : `🧠 solid for ${w} more ${w === 1 ? 'day' : 'days'}`;

    let r = await read(0);
    t.ok('a solid topic says how many days it stays solid, by the game\'s own sum', r.days === r.want && r.days >= 1 && r.text === say(r.days) && !r.count, JSON.stringify(r));
    t.ok('the line fits the phone', r.fits && r.wide, JSON.stringify(r));
    const fresh = r.days;
    r = await read(3);
    t.ok('met three days earlier, it holds three fewer', r.days === r.want && r.days <= fresh - 2 && r.days >= fresh - 3, JSON.stringify(r));

    await t.ev(k => { const r = Game.s.topicStats[k]; Object.assign(r, { m: 0.4, seen: 3, mastered: 0, t: Date.now() }); UI.go('s-train'); Train.startPool(k); }, k);
    const shaky = await t.ev(() => ({ holds: !!document.querySelector('#tTopic .holds'), count: !!document.querySelector('#tTopic .toSolid[data-n]') }));
    t.ok('a topic not solid counts right answers instead', !shaky.holds && shaky.count, JSON.stringify(shaky));

    await t.ev(() => UI.go('s-map'));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
