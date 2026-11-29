/* One right answer from solid.
 *
 * The training yard offered drills for what was weak, fading or due, and
 * nothing for a topic one right answer would carry to solid. Now it names
 * the closest such topic and how many more are as close, and a tap drills
 * it. These checks run on a 320px phone and check nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'oneshy',
  title: 'One right answer from solid · the yard names the quickest win',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const keep = await t.ev(() => JSON.stringify(Game.s.topicStats));
    const pick = () => t.ev(() => {
      UI.go('s-train'); Train.renderPick();
      const el = document.getElementById('trainShy');
      if (!el) return { text: '' };
      const r = el.getBoundingClientRect();
      return { text: el.innerText.replace(/\s+/g, ' ').trim(), k: el.dataset.k, right: r.right, vw: innerWidth, w: document.documentElement.scrollWidth };
    });
    let p = await pick();
    t.eq('a new knight is offered nothing of the kind', p.text, '');
    const ks = await t.ev(() => {
      const ks = Object.keys(TOPIC_LABEL).slice(0, 3), now = Date.now();
      Game.s.topicStats[ks[0]] = { c: 6, w: 0, m: 0.84, seen: 6, last: Game.s.qCount, t: now };
      Game.s.topicStats[ks[1]] = { c: 6, w: 0, m: 0.83, seen: 6, last: Game.s.qCount, t: now };
      Game.s.topicStats[ks[2]] = { c: 3, w: 0, m: 0.84, seen: 3, last: Game.s.qCount, t: now };
      return ks.map(k => [k, TOPIC_LABEL[k]]);
    });
    p = await pick();
    t.eq('the closest is named, with how many more are as close', p.text, `⭐ One right answer from solid ${ks[0][1]} · 1 more as close`);
    t.ok('it fits a 320px phone', p.right <= p.vw && p.w <= p.vw, JSON.stringify(p));
    t.eq('a tap drills the topic it names', p.k, ks[0][0]);
    const solid = await t.ev(k => { const r = Mastery.update(k, true); return { m: Mastery.eff(k) >= 0.85, latch: r.mastered }; }, ks[0][0]);
    t.ok('one right answer there makes it solid', solid.m && solid.latch, JSON.stringify(solid));
    p = await pick();
    t.eq('once it is solid the next is named', p.text, `⭐ One right answer from solid ${ks[1][1]}`);
    await t.ev(k => { Game.s.topicStats = JSON.parse(k); UI.go('s-title'); }, keep);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
