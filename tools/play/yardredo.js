/* One like it, in the yard.
 *
 * A miss in a fight brings a question like it next; the Training Grounds
 * moved straight on. These checks drill a mixed strand on a phone, miss once,
 * and read that the next question is the same topic, marked as a second go,
 * that landing it says so, and that a miss on the second go does not bring a
 * third. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'yardredo',
  title: 'One like it, in the yard · a miss in a drill asks the same topic again, once',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => { UI.go('s-map'); return Object.keys(Game.s).sort().join(); });
    const read = () => t.ev(() => {
      const e = document.getElementById('tExplain'), go = e.querySelector('.btn.gold'), tag = document.querySelector('#tTopic .rev.again');
      return { key: Train.cur.key, redo: !!Train.cur.redo, tag: tag ? tag.textContent : null,
        said: (e.querySelector('#trainRedo') || {}).textContent || '', landed: (e.querySelector('#trainRedone') || {}).textContent || '',
        go: go ? go.textContent : '', wide: document.documentElement.scrollWidth <= innerWidth + 1 };
    });
    const ask = ok => t.ev(ok => { Train.lesson = null; const st = Train.step(); Train.answer(null, ok ? st.a : '__wrong__'); }, ok);
    const next = () => t.ev(() => { Train.next(); const tag = document.querySelector('#tTopic .rev.again'); return { key: Train.cur.key, redo: !!Train.cur.redo, tag: tag ? tag.textContent : null }; });

    await t.ev(async () => {
      Prefs.d.lessons = false; Prefs.d.motion = false;
      for (const k of ['vecAdd', 'dot', 'mag']) { const r = Mastery.rec(k); r.seen = 3; r.c = 2; r.w = 1; r.m = 0.5; r.last = Game.s.qCount; }
      UI.go('s-train'); Train.startPool('strand:0'); await new Promise(r => setTimeout(r, 100));
    });
    const first = await t.ev(() => Train.cur.key);
    await ask(false);
    const a = await read();
    t.ok('a miss says the next one is like it', a.said.startsWith('↺ The next one is like it') && a.go === 'One like it ▶' && a.wide, JSON.stringify(a));
    const b = await next();
    t.ok('and the next question is the same topic, marked', b.key === first && b.redo && b.tag === '↺ one like it', JSON.stringify(b));
    await ask(true);
    const c = await read();
    t.ok('landing it says the second go landed', c.landed.startsWith('↺ Got it this time.') && !c.said && c.go === 'Next riddle ▶', JSON.stringify(c));
    const d = await next();
    t.ok('the question after is unmarked', !d.redo && d.tag === null, JSON.stringify(d));

    // a miss on the second go brings no third
    await ask(false); await next();
    await ask(false);
    const e = await read();
    t.ok('a second go missed offers no third', e.redo && !e.said && e.go === 'Next riddle ▶', JSON.stringify(e));
    const f = await next();
    t.ok('and the drill moves on unmarked', !f.redo && f.tag === null, JSON.stringify(f));

    await t.ev(() => { Train.quit(); UI.go('s-map'); });
    await sleep(100);
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  },
};
