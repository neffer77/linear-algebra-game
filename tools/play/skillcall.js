/* Call the moves.
 *
 * A knight skill replayed in the Tome can be played as a quiz: before each
 * beat the knight calls which move comes next, from three, and the beat plays
 * once it is called right. A wrong call is struck out and the beat waits. The
 * end counts the moves called first try, and Again starts the count over.
 * These checks play the Exponent Strike that way on a phone, with one wrong
 * call on the way, and see that a still replay (motion off) offers no quiz.
 * Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

const look = t => t.ev(() => {
  const box = document.getElementById('skCall'), go = document.getElementById('skGo'), offer = document.getElementById('skCallGo');
  const bs = box ? [...box.querySelectorAll('.skCallB')] : [];
  const r = Strike.run;
  return { offer: !!offer && !offer.hidden, box: !!box && !box.hidden, go: !!go && !go.hidden && go.getBoundingClientRect().height > 0,
    choices: bs.map(b => b.textContent), ok: bs.filter(b => b.dataset.ok === '1').map(b => b.textContent),
    next: r && r.B[r.i + 1] ? SkillBook.label(r.B[r.i + 1].act) : null, i: r ? r.i : -1, n: r ? r.B.length : 0, busy: !!(r && r.busy),
    end: (document.getElementById('skCallEnd') || {}).textContent || '', wide: document.documentElement.scrollWidth <= innerWidth + 1 };
});
const settle = async t => { for (let w = 0; w < 40 && await t.ev(() => Strike.run && Strike.run.busy); w++) await sleep(100); await sleep(60); };

module.exports = {
  name: 'skillcall',
  title: 'Call the moves · a Tome replay played as a quiz, each move called before it plays',
  viewport: { width: 360, height: 780 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    await t.ev(() => { Prefs.d.motion = true; Game.s.topicStats = { powerRule: { c: 1, w: 0, seen: 1 } }; SkillBook.open = true; UI.go('s-tome'); });
    await sleep(300);
    await t.ev(() => document.querySelector('#skillBook button[data-k="powerRule"]').click());
    await sleep(300);
    let s = await look(t);
    t.ok('a replay offers to call the moves, under the strike', s.offer && !s.box && s.go && s.n >= 2, JSON.stringify(s));

    await t.ev(() => document.getElementById('skCallGo').click());
    await sleep(200);
    s = await look(t);
    t.ok('called, it starts from the first beat with three choices in place of the step button', s.i === 0 && !s.offer && s.box && !s.go && s.choices.length === 3 && new Set(s.choices).size === 3 && s.wide, JSON.stringify(s));
    t.ok('and the one marked right is the next move', s.ok.length === 1 && s.ok[0] === s.next, JSON.stringify(s));

    // one wrong call: struck out, and the beat waits
    const miss = await t.ev(() => { const b = document.querySelector('#skCall .skCallB[data-ok="0"]'); b.click(); return { i: Strike.run.i, dis: b.disabled, txt: b.textContent, cls: b.className }; });
    t.ok('a wrong call is struck out and the beat waits', miss.i === 0 && miss.dis && /^✗ /.test(miss.txt) && /miss/.test(miss.cls), JSON.stringify(miss));

    // the rest called right, beat by beat
    let beats = 0;
    for (let g = 0; g < 12; g++) {
      s = await look(t);
      if (!s.next) break;
      const i0 = s.i;
      await t.ev(() => document.querySelector('#skCall .skCallB[data-ok="1"]').click());
      await sleep(60);
      const mid = await look(t);
      t.ok(`call ${g + 1} plays the next beat`, mid.i === i0 + 1, JSON.stringify(mid));
      await settle(t);
      beats++;
    }
    s = await look(t);
    t.ok('at the end the step button is back as Again', s.go && s.i === s.n - 1 && (await t.ev(() => document.getElementById('skGo').textContent)) === 'Again ↺', JSON.stringify(s));
    t.ok('and the count names the moves called first try', beats === s.n - 1 && s.end === `🎯 You called ${beats - 1} of ${beats} move${beats > 1 ? 's' : ''} first try.`, JSON.stringify([beats, s.end]));

    // Again starts the quiz, and its count, over
    await t.ev(() => document.getElementById('skGo').click());
    await sleep(200);
    s = await look(t);
    t.ok('Again starts the calling over from the first beat', s.i === 0 && s.box && !s.go && s.choices.length === 3 && !s.end, JSON.stringify(s));
    for (let g = 0; g < 12; g++) {
      s = await look(t); if (!s.next) break;
      await t.ev(() => document.querySelector('#skCall .skCallB[data-ok="1"]').click());
      await sleep(60); await settle(t);
    }
    s = await look(t);
    t.ok('called right every time, it is flawless', s.end === `🎯 You called ${s.n - 1} of ${s.n - 1} move${s.n > 2 ? 's' : ''} first try. Flawless!`, s.end);

    // with motion off the strike reads as still frames, and offers no quiz
    await t.ev(() => { Prefs.d.motion = false; document.querySelector('#skillBook button[data-k="powerRule"]').click(); });
    await sleep(300);
    s = await look(t);
    t.ok('a still replay offers no quiz', !s.offer && !s.box && !!(await t.ev(() => document.querySelector('#skillStage .strike.still'))), JSON.stringify(s));
    await t.ev(() => { Prefs.d.motion = true; });

    // watched it, now practise it: the button under the strike opens training on the topic
    const pr = await t.ev(() => { const b = document.getElementById('skPract'); const txt = b ? b.textContent : ''; if (b) b.click(); return txt; });
    await sleep(400);
    const tr = await t.ev(() => ({ screen: document.querySelector('.screen.on').id, key: (Train.cur || Battle.cur || {}).key || null }));
    t.ok('a Practise button under the strike opens training on its topic', /^⚔️ Practise /.test(pr) && tr.screen === 's-train', JSON.stringify([pr, tr]));
    await t.ev(() => { try { Train.stop && Train.stop(); } catch (e) {} UI.go('s-map'); });
    await sleep(200);

    // the Skill Trial: five learned skills called one after another
    await t.ev(() => { Prefs.d.motion = true; Game.s.topicStats = {}; ['powerRule', 'vecAdd', 'dotProd', 'det2', 'chainRule', 'transpose'].filter(k => GEN[k]).forEach(k => { Game.s.topicStats[k] = { c: 1, w: 0, seen: 1 }; }); SkillBook.open = true; UI.go('s-map'); UI.go('s-tome'); });
    await sleep(300);
    const off = await t.ev(() => { const b = document.getElementById('skTrial'); return b ? b.textContent : ''; });
    t.ok('with three topics or more met, the Tome offers a Skill Trial', /^🎯 Skill Trial · call every move of [3-5] skills you have learned$/.test(off), off);
    await t.ev(() => document.getElementById('skTrial').click());
    await sleep(300);
    const n = await t.ev(() => SkillBook.trialRun ? SkillBook.trialRun.ks.length : 0);
    let moves = 0;
    for (let sk = 0; sk < n; sk++) {
      const st = await t.ev(() => ({ under: document.getElementById('skTrial').nextElementSibling === document.getElementById('skillStage'), call: !!(Strike.run && Strike.run.call), i: Strike.run && Strike.run.i }));
      t.ok(`trial skill ${sk + 1} plays as a quiz under the trial button`, st.under && st.call && st.i === 0, JSON.stringify(st));
      for (let g = 0; g < 14; g++) {
        s = await look(t); if (!s.next) break;
        await t.ev(() => document.querySelector('#skCall .skCallB[data-ok="1"]').click());
        await sleep(60); await settle(t); moves++;
      }
      if (sk < n - 1) await t.ev(() => document.getElementById('skTrialNext').click());
      await sleep(250);
    }
    const fin = await t.ev(() => ({ end: (document.getElementById('skTrialEnd') || {}).textContent || '', wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    t.ok('the trial ends on the sum of moves called first try', n >= 3 && fin.end === `🏆 Skill Trial: ${moves} of ${moves} moves called first try, across ${n} skills. Flawless!` && fin.wide, JSON.stringify([n, moves, fin]));

    const ti = await t.ev(() => ({ got: !!(Game.s.titles || {}).trial, banner: (document.getElementById('bigBanner') || {}).innerText || '' }));
    t.ok('a flawless trial of five skills earns Flawless Trial, with a banner', n < 5 || (ti.got && /Flawless Trial/.test(ti.banner)), JSON.stringify([n, ti]));
    t.eq('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()), keys);
  }
};
