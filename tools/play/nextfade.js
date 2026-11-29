/* The next to fade.
 *
 * With nothing fading, the map said nothing, so a knight who had just brought
 * every topic back had no idea when there would be more to do. Now one quiet
 * line names the topic that will slip first and roughly when. These checks run
 * on a phone and check nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'nextfade',
  title: 'The next to fade · with nothing fading, the map says what slips first and when',
  viewport: { width: 360, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const keep = await t.ev(() => JSON.stringify(Game.s.topicStats));
    const read = () => t.ev(() => {
      UI.go('s-map'); UI.renderMap();
      const el = document.getElementById('nextFade'), fn = document.getElementById('fadingNode');
      if (!el) return { text: '', fading: !!fn };
      const r = el.getBoundingClientRect();
      return { text: el.innerText.trim(), right: r.right, vw: innerWidth, w: document.documentElement.scrollWidth, fading: !!fn };
    });
    const names = await t.ev(() => Object.keys(TOPIC_LABEL).slice(0, 3).map(k => [k, TOPIC_LABEL[k]]));
    await t.ev(k => { Game.s.topicStats = {}; Game.s.topicStats[k] = { c: 3, w: 0, m: 0.6, seen: 3, last: 0, t: Date.now() }; }, names[0][0]);
    let p = await read();
    t.eq('a topic met today is said to start slipping in about three days', p.text, `⟳ Nothing fading · ${names[0][1]} is next, in about 3 days`);
    t.ok('it fits a phone', p.right <= p.vw && p.w <= p.vw, JSON.stringify(p));
    await t.ev(k => { Game.s.topicStats[k] = { c: 1, w: 0, m: 0.9, seen: 1, last: 0, t: Date.now() - 4 * 864e5 }; }, names[1][0]);
    p = await read();
    t.eq('the soonest to slip is the one named', p.text, `⟳ Nothing fading · ${names[1][1]} is next, in about 2 days`);
    await t.ev(k => { Game.s.topicStats[k] = { c: 1, w: 0, m: 0.9, seen: 1, last: 0, t: Date.now() - 9 * 864e5 }; }, names[2][0]);
    p = await read();
    t.ok('once something is fading the line gives way to the Fading card', !p.text && p.fading, JSON.stringify(p));
    await t.ev(s => { Game.s.topicStats = JSON.parse(s); UI.go('s-title'); }, keep);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
