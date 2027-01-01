const fs=require("fs"),path=require("path");let F=[];const fail=(...a)=>F.push(a.join(": "));const oathNotes = (() => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const src = html.slice(html.indexOf('const Oath = {'), html.indexOf('/* A gilded question.'));
  const floats = [], toasts = [];
  const O = new Function('UI', 'Anim', 'H', src + ';return Oath;')({ toast: m => toasts.push(m) }, { float: (x, y, t) => floats.push(t) }, 800);
  let checks = 0;
  const want = (ok, key, msg) => { checks++; if (!ok) fail('oath', key, msg); };
  let seed = 97;   // mulberry32
  const rnd = n => { seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return Math.floor((((x ^ (x >>> 14)) >>> 0) / 4294967296) * n); };
  const modes = ['campaign', 'campaign', 'campaign', 'arena', 'daily', 'dungeon'];
  want(O.can(null) === false && O.kept(null) === false && O.gold(null, 100) === 0, 'none', 'an oath with no fight');
  for (let step = 0; step < 3000; step++) {
    const B = { mode: modes[rnd(6)], over: false, sworn: false, missed: 0, runBest: 0, combo: 0 };
    const late = rnd(3) === 0;
    if (late) { if (rnd(2)) { B.combo = 1 + rnd(4); B.runBest = B.combo; } else B.missed = 1 + rnd(3); }
    const may = B.mode === 'campaign' && !late;
    want(O.can(B) === may, `can ${step}`, `a ${B.mode} fight${late ? ' already under way' : ''} could swear: ${O.can(B)}`);
    want(O.label(B) === '🗡️ Swear an oath', `label ${step}`, O.label(B));
    const t0 = toasts.length, sworn = O.swear(B);
    want(sworn === may && B.sworn === may && toasts.length === t0 + (may ? 1 : 0), `swear ${step}`, `sworn ${sworn}`);
    want(O.swear(B) === false, `twice ${step}`, 'an oath sworn twice');
    if (!may) { want(O.gold(B, 200) === 0 && O.kept(B) === false && O.check(B) === false, `unsworn ${step}`, 'an unsworn fight pays or costs an oath'); continue; }
    want(O.label(B) === '🗡️ Oath sworn', `sworn label ${step}`, O.label(B));
    const answers = rnd(12), f0 = floats.length;
    let broke = 0;
    for (let i = 0; i < answers; i++) {
      if (rnd(4) === 0) B.missed++; else { B.combo++; B.runBest = Math.max(B.runBest, B.combo); }
      if (O.check(B)) broke++;
    }
    want(broke === (B.missed ? 1 : 0) && floats.length === f0 + broke && B.oathBroken === !!B.missed, `broken ${step}`, `${B.missed} misses broke it ${broke} times`);
    want(O.label(B) === (B.missed ? '🗡️ Oath broken' : '🗡️ Oath sworn'), `after ${step}`, O.label(B));
    const gold = rnd(500), n = O.gold(B, gold);
    want(O.kept(B) === !B.missed, `kept ${step}`, `kept ${O.kept(B)} with ${B.missed} misses`);
    want(n === (B.missed ? -Math.round(gold / 4) : Math.round(gold / 2)), `gold ${step}`, `${gold} gold, ${B.missed} misses: ${n}`);
    const l = O.line(n);
    want(n > 0 ? l.includes('id="oathLine"') && l.includes('kept') && l.includes('+' + n) : n < 0 ? l.includes('broken') && l.includes('−' + (-n)) : l === '', `line ${step}`, l);
  }
  want(floats.every(f => f === 'OATH BROKEN'), 'float', floats.slice(0, 2).join());
  want(html.includes("this.sworn=false; this.oathBroken=false;   // nor any oath"), 'reset', 'a fight starts with the last one\'s oath');
  want(html.includes("if(Oath.can(this) || this.sworn) add('oath', Oath.label(this), Oath.can(this), ()=>Battle.swear());"), 'bar', 'the bar offers no oath');
  want(html.includes("    if(Oath.check(this)) setTimeout(()=>this.renderPowers(), 60);\n    // Crossing a topic"), 'check', 'an answer does not check the oath');
  want(html.includes('const vow=Oath.kept(this), vGold=Oath.gold(this, gold);\n    g.gold=Math.max(0, g.gold+vGold);'), 'paid', 'the oath is not paid at the victory');
  want(html.includes('march || mile || vow || sChest || seaFind ? 1 :') && html.includes('satchel, march, mile, vow, tier:'), 'drop', 'a kept oath drops no sure chest');
  want(html.includes('${Oath.line(vGold)}') && html.includes('+bGold+cGold+vGold+eGold+tGold, 900)') && html.includes('Sitting.won(this, gold+sGold+oGold+rGold+bGold+cGold+vGold+eGold+tGold)'), 'card', 'the oath is not said or counted');
  return checks;
})();;console.log(JSON.stringify(F).slice(0,400));