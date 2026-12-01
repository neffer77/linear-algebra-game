/* Bounties, on a phone.
 *
 * The board of three bounties on the map said what to do ("Solve 6 × Product
 * Rule") and never where. Each row now names where it is earned, the next
 * fight or the realm that asks its topic, and a tap goes there. These checks
 * set a known board, read it at phone width, and tap and key each row
 * through to its fight. Nothing new is saved.
 */
'use strict';

const { sleep } = require('./harness');

module.exports = {
  name: 'bountywhere',
  title: 'Bounties on a phone · each says where it is earned, and a tap goes there',
  viewport: { width: 360, height: 700 },
  async run(t) {
    await t.newKnight('Ada');
    const keys = await t.ev(() => Object.keys(Game.s).sort().join());
    const r = await t.ev(() => {
      REALMS[0].foes.forEach((f, i) => { Game.s.cleared['0:' + i] = 1; });
      const k0 = REALMS[0].pool[0], k1 = REALMS[1].pool[0];
      Game.s.bounties = [{ id: 'wins', n: 3, p: 1, gold: 210 }, { id: 'topic', k: k0, n: 5, p: 0, gold: 90 }, { id: 'topic', k: k1, n: 4, p: 2, gold: 72 }];
      UI.go('s-map');
      const rows = () => [...document.querySelectorAll('#mapList .bounty')];
      const out = { k0: TOPIC_LABEL[k0], realm0: REALMS[0].nm, realm1: REALMS[1].nm, next: REALMS[1].foes[0].nm, first0: REALMS[0].foes[0].nm };
      out.rows = rows().map(el => {
        const w = el.querySelector('.bwhere'), sd = el.querySelector('.bstand');
        return { id: el.dataset.bounty, go: el.classList.contains('go'), role: el.getAttribute('role'), where: w ? w.innerText.trim() : null,
          lh: w ? parseFloat(getComputedStyle(w).lineHeight) || 14 : 0, h: w ? Math.round(w.getBoundingClientRect().height) : 0, tip: el.title,
          stand: sd ? sd.textContent : null, sh: sd ? Math.round(sd.getBoundingClientRect().height) : 0, slh: sd ? parseFloat(getComputedStyle(sd).lineHeight) || 14 : 0 };
      });
      out.wide = document.documentElement.scrollWidth <= innerWidth + 1;
      out.wantStand = [k0, k1].map(k => { const m = Mastery.eff(k); return `📖 You are at ${Math.round(m * 100)}% on it, ${Mastery.label(m)}`; });
      const tap = (i, key) => {
        UI.go('s-map');
        const el = rows()[i];
        if (key) el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        else el.click();
        const s = { screen: document.querySelector('.screen.on').id, ri: Battle.ri, fi: Battle.fi, foe: Battle.foe && Battle.foe.nm };
        if (s.screen === 's-battle') Battle.flee();
        return s;
      };
      out.tapWins = tap(0); out.tapTopic0 = tap(1); out.keyTopic1 = tap(2, true);
      UI.go('s-map');
      return out;
    });
    await sleep(100);
    const [wins, t0, t1] = r.rows;
    t.ok('three rows, each a tap', r.rows.length === 3 && r.rows.every(x => x.go && x.role === 'button'), JSON.stringify(r.rows));
    t.ok('a battle bounty names the next fight', wins && wins.where === `⚔️ ${r.next} ▸`, JSON.stringify(wins));
    t.ok('a topic names the realm that asks it', t0 && t0.where === `⚔️ in the ${r.realm0} ▸` && t1 && t1.where === `⚔️ in the ${r.realm1} ▸`, JSON.stringify([t0, t1]));
    t.ok('and its tip names the topic and the foe', t0 && t0.tip.includes(r.k0) && t0.tip.includes(r.first0), JSON.stringify(t0));
    t.ok('each place sits on one line on a phone', r.rows.every(x => x.h > 0 && x.h <= Math.ceil(x.lh) + 2), JSON.stringify(r.rows));
    t.ok('and the map does not scroll sideways', r.wide, 'the page scrolls sideways');
    t.ok('a topic bounty says where you stand on its topic', t0 && t0.stand === r.wantStand[0] && t1 && t1.stand === r.wantStand[1], JSON.stringify([t0, t1, r.wantStand]));
    t.ok('on one line, and a battle bounty says nothing of it', [t0, t1].every(x => x.sh > 0 && x.sh <= Math.ceil(x.slh) + 2) && wins && wins.stand === null, JSON.stringify(r.rows));
    t.ok('tapping a battle bounty starts the next fight', r.tapWins.screen === 's-battle' && r.tapWins.ri === 1 && r.tapWins.fi === 0 && r.tapWins.foe === r.next, JSON.stringify(r.tapWins));
    t.ok('tapping a topic bounty goes to the realm that asks it', r.tapTopic0.screen === 's-battle' && r.tapTopic0.ri === 0 && r.tapTopic0.fi === 0, JSON.stringify(r.tapTopic0));
    t.ok('and Enter does the same', r.keyTopic1.screen === 's-battle' && r.keyTopic1.ri === 1 && r.keyTopic1.fi === 0, JSON.stringify(r.keyTopic1));
    t.ok('nothing new is saved', await t.ev(() => Object.keys(Game.s).sort().join()) === keys, 'a key was added to the save');
  }
};
