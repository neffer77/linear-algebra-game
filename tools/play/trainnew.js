/* Meet something new.
 *
 * Every drill in the Training Grounds was for ground already walked. Now the
 * yard offers the first topic never met, in the order the realms ask them,
 * and names the realm that first asks it, and a tap starts a drill on it.
 * These checks run on a 320px phone and check nothing new is saved.
 */
'use strict';

module.exports = {
  name: 'trainnew',
  title: 'Meet something new · the yard offers the first topic never met',
  viewport: { width: 320, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const keep = await t.ev(() => JSON.stringify(Game.s.topicStats));
    const read = () => t.ev(() => {
      UI.go('s-train'); Train.renderPick();
      const el = document.getElementById('trainNew');
      if (!el) return { text: '' };
      const r = el.getBoundingClientRect();
      return { text: el.innerText.replace(/\s+/g, ' ').trim(), k: el.dataset.k, right: r.right, vw: innerWidth, w: document.documentElement.scrollWidth };
    });
    const [k0, k1, realm] = await t.ev(() => [REALMS[0].pool[0], REALMS[0].pool[1], REALMS[0].nm]);
    const names = await t.ev(ks => ks.map(k => TOPIC_LABEL[k]), [k0, k1]);
    await t.ev(() => { Game.s.topicStats = {}; });
    let p = await read();
    t.eq("a new knight is offered the campaign's first topic and the realm that asks it", p.text, `🌱 Meet something new ${names[0]} · first asked in ${realm}`);
    t.ok('it fits a 320px phone', p.right <= p.vw && p.w <= p.vw, JSON.stringify(p));
    const drill = await t.ev(() => { document.getElementById('trainNew').click();
      return { run: document.getElementById('trainRun').style.display !== 'none', pool: Train.pool.slice() }; });
    t.ok('a tap starts a drill on it', drill.run && drill.pool.length === 1 && drill.pool[0] === k0, JSON.stringify(drill));
    await t.ev(k => { Game.s.topicStats = {}; Game.s.topicStats[k] = { c: 1, w: 0, m: 0.3, seen: 1, last: 0, t: Date.now() }; }, k0);
    p = await read();
    t.eq('once it is met, the next is offered', p.k, k1);
    await t.ev(s => { Game.s.topicStats = JSON.parse(s); UI.go('s-title'); }, keep);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
