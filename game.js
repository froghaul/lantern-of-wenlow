// The Lantern of Wenlow: The Wenlow Chronicles, Chapter One. An original quest adventure.
'use strict';
const SAVE_KEY = 'wenlow-save-v2';
const MAX_HP = 10;
const FAST = !!window.WENLOW_FAST; // used by the automated play-test

const ITEMS = {
  shield: { name: "The King's shield", icon: '🛡️', desc: 'A round shield painted with a white hart. "Carry it well, Wren," the King said, on the morning he knighted you.' },
  rope: { name: 'Coil of rope', icon: '🪢', desc: "Thirty feet of good hemp rope from Brannoc's smithy." },
  bread: { name: 'Loaf of bread', icon: '🍞', desc: 'A warm brown loaf from the Bent Nail. It smells wonderful. You are not allowed to eat it.' },
  flask: { name: 'Empty flask', icon: '🏺', desc: 'A small clay flask with a wax stopper.' },
  rue: { name: 'Sprig of wolfsbane', icon: '🌿', desc: 'Bitter leaves. Odo swears no wolf can stand the smell.' },
  oil: { name: 'Moon-oil', icon: '✨', desc: 'The flask glows like pearl, and it is cold to the touch.' },
  spindle: { name: 'Carved spindle', icon: '🪵', desc: 'A wooden spindle carved with tiny stars. Someone must be missing it.' },
  wick: { name: 'Starlight wick', icon: '🕯️', desc: 'A wick spun from thread that shimmers even in daylight.' },
  flint: { name: 'Sunstone flint', icon: '🔥', desc: 'A warm, honey-coloured stone. Struck, it throws sparks like a tiny sun.' },
};
const CHARS = {
  maud: { name: 'Maud the Steward', portrait: 'maud', pitch: 330 },
  brannoc: { name: 'Brannoc the Smith', portrait: 'brannoc', pitch: 140 },
  hild: { name: 'Hild', portrait: 'hild', pitch: 300 },
  odo: { name: 'Odo', portrait: 'odo', pitch: 190 },
  lady: { name: 'The Lady of the Pool', portrait: 'lady', pitch: 560 },
  wat: { name: 'Wat the Ferryman', portrait: 'wat', pitch: 165 },
  nan: { name: 'Nan Gethin', portrait: 'nan', pitch: 380 },
  jory: { name: 'Masked bandit', portrait: 'jory', pitch: 230 },
  joryFace: { name: 'Jory', portrait: 'joryFace', pitch: 230 },
  ivo: { name: 'Brother Ivo', portrait: 'ivo', pitch: 150 },
  warden: { name: 'The Grey Warden', portrait: 'warden', pitch: 95, growl: true },
  king: { name: 'King Aldren', portrait: 'king', pitch: 130 },
  cat: { name: 'The ginger cat', portrait: 'cat', pitch: 750 },
  wolf: { name: 'The grey wolf', portrait: 'wolf', pitch: 100, growl: true },
  wren: { name: 'You', portrait: 'wren', pitch: 270 },
};
const PAGES = [
  { t: 'The First Lighting', b: 'In the Long Night, when the Shadow came down out of the North and the rivers froze to their beds, Queen Elowen climbed the Grey Tower with a lantern of her own making. Where its light fell, the Shadow could not stand.<br><br>So it has been for a hundred years.' },
  { t: 'Of the Keepers', b: 'In every generation, one Keeper tends the Lantern. The Keeper is sworn never to leave it, never to let it fail, and never, <i>ever</i>, to answer what speaks from beyond its light.' },
  { t: "The Lady's Bargain", b: 'The Lady of the Pool gave the first oil freely, asking only this: that one day, when the Lantern is no longer needed, Wenlow will return what was borrowed.<br><br>No chronicle records what was borrowed.' },
  { t: 'A Notice at the Bent Nail', b: '<b>REWARD</b><br>To any who find <b>SILAS</b>, apprentice to Keeper Ivo, missing these twenty years. Last seen climbing the Grey Tower alone.<br><i>By order of the King.</i><br><br><small>The notice is yellow with age. Someone has written underneath: "He never came down."</small>' },
  { t: "Gethin's Thread", b: 'The spinners of Gethin\'s Ford once caught starlight in a sieve and spun it into thread. They have never sold a single strand.<br><br>Nan Gethin says it\'s because starlight doesn\'t like being owned.' },
  { t: "Ivo's Confession", b: 'Silas asked me what lay beyond the light. I told him never to ask.<br><br>Then I quarrelled with the King and left in a temper, and Silas stayed to keep the Lantern alone. I told myself the boy would manage.<br><br>God forgive me. I never went back.<br><i>Ivo</i>' },
  { t: "The Warden's Page", b: 'Twenty years I kept the light. No one came. No one thanked me. The King forgot my name.<br><br>Then, one Midsummer, a voice spoke out of the North, out of the dark, and it was <i>kind</i>.<br><br>It said: <i>rest</i>.<br><i>S.</i>' },
];
const THEME_OF = { hall: 'castle', courtyard: 'castle', crossroads: 'river', village: 'village', tavern: 'village', darkwood: 'forest', moonpool: 'moon', river: 'river', spinner: 'river', mountain: 'mountain', hermit: 'mountain', tower: 'tower', towertop: 'tower' };
const AMB_OF = { hall: ['candles'], courtyard: ['birds', 'anvil'], crossroads: ['birds', 'wind'], village: ['birds', 'stream'], tavern: ['murmur', 'fire'], darkwood: ['wind', 'owl'], moonpool: ['crickets', 'stream'], river: ['water', 'birds'], spinner: ['birds', 'stream'], mountain: ['gale'], hermit: ['fire', 'wind'], tower: ['gale', 'owl'], towertop: ['gale'] };

let S;
const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise(r => setTimeout(r, FAST ? Math.min(ms, 5) : ms));
const has = (i) => S.inv.includes(i);
const lose = (i) => { S.inv = S.inv.filter(x => x !== i); if (S.sel === i) S.sel = null; refresh(); };
function newState() { return { scene: 'hall', inv: [], coins: 0, score: 0, f: {}, scored: {}, sel: null, pages: [], visited: [] }; }
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } trackProgress(); }
function load() { try { const j = localStorage.getItem(SAVE_KEY); if (j) return JSON.parse(j); } catch (e) { } return null; }
function award(key, pts) { if (S.scored[key]) return; S.scored[key] = pts; S.score += pts; }
const MAX_SCORE = 146;

// ---------- dialogue ----------
const D = { typing: false, finish: null, next: null, busy: 0 };
function typeInto(el, html, voice) {
  if (D.typing && D.finish) D.finish();
  return new Promise(res => {
    el.innerHTML = html;
    const nodes = []; const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) nodes.push([n, n.nodeValue]);
    if (FAST || !nodes.length) { D.typing = false; return res(); }
    nodes.forEach(([nd]) => nd.nodeValue = '');
    let i = 0, k = 0, words = 0, t = null, dead = false; D.typing = true;
    const v = CHARS[voice];
    const done = () => { dead = true; clearTimeout(t); nodes.forEach(([nd, txt]) => nd.nodeValue = txt); D.typing = false; D.finish = null; res(); };
    D.finish = done;
    // Reading speed: about 30 letters a second, with short pauses after punctuation.
    const step = () => {
      if (dead) return;
      if (i >= nodes.length) return done();
      const [nd, txt] = nodes[i]; const ch = txt[k]; nd.nodeValue = txt.slice(0, ++k);
      if (k >= txt.length) { i++; k = 0; }
      const prev = k > 1 ? txt[k - 2] : ' ';
      if (v && SND.voicesOn && prev === ' ' && ch !== ' ' && (words++ % 3 === 0)) SND.blip(v.pitch, v.growl ? 'growl' : '');
      const next = txt[k];
      const pause = /[.!?]/.test(ch) && (next === undefined || next === ' ' || next === '"') ? 320 : /[,;:]/.test(ch) ? 140 : 0;
      t = setTimeout(step, 33 + pause);
    };
    step();
  });
}
function setDlg(who) {
  const d = $('dlg'); d.classList.remove('empty'); const ch = CHARS[who];
  d.classList.toggle('narr', !ch);
  $('portrait').innerHTML = ch ? portraitSVG(ch.portrait) : '';
  $('dname').textContent = ch ? ch.name : '';
  $('dopts').innerHTML = ''; $('dmore').hidden = true;
}
function clearDlg() { if (D.busy) return; $('dlg').classList.add('empty'); $('dtext').innerHTML = ''; $('dname').textContent = ''; $('portrait').innerHTML = ''; }
function block(on) { D.busy += on ? 1 : -1; $('catcher').hidden = D.busy <= 0; if (D.busy < 0) D.busy = 0; }
function waitTap() { return new Promise(r => { D.next = () => { D.next = null; r(); }; }); }
function advance() { if (D.typing && D.finish) D.finish(); else if (D.next) D.next(); }
async function speak(who, html) {
  block(true); setDlg(who);
  await typeInto($('dtext'), html, who);
  $('dmore').hidden = false; await waitTap(); $('dmore').hidden = true;
  block(false);
}
function narrate(html) { if (D.busy) return; setDlg(null); return typeInto($('dtext'), html, null); }
async function tell(html) { return speak(null, html); }
async function ask(who, html, opts) {
  block(true); setDlg(who);
  await typeInto($('dtext'), html, who);
  const pick = await new Promise(res => {
    opts.forEach((label, i) => { const b = document.createElement('button'); b.innerHTML = label; b.onclick = (e) => { e.stopPropagation(); SND.sfx('tap'); res(i); }; $('dopts').appendChild(b); });
  });
  $('dopts').innerHTML = ''; block(false);
  return pick;
}

// ---------- pop-ups: item cards, pages, toasts ----------
function toast(html, ms = 2600) { const t = $('toast'); t.innerHTML = html; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), FAST ? 1 : ms); }
async function gain(id) {
  if (!has(id)) S.inv.push(id);
  SND.sfx('get'); refresh(); save();
  const it = ITEMS[id];
  const o = overlay(`<div class="itemcard"><div class="big">${it.icon}</div><div class="who">${it.name}</div><div class="say">${it.desc}</div><div class="tapon">tap to continue</div></div>`, true);
  await new Promise(r => { o.onclick = () => { o.onclick = null; r(); }; if (FAST) r(); });
  closeOverlay();
}
async function coins(n) { S.coins += n; SND.sfx('get'); refresh(); toast(`🪙 ${n > 0 ? '+' : ''}${n} silver penn${Math.abs(n) === 1 ? 'y' : 'ies'}`); }
async function findPage(i) {
  if (S.pages.includes(i)) return;
  S.pages.push(i); award('page' + i, 3); SND.sfx('page'); save(); refresh();
  await readPage(i, true);
  if (S.pages.length === 1) toast('📜 Chronicle pages are kept in your journal (📖).');
}
async function readPage(i, isNew) {
  const pg = PAGES[i];
  const o = overlay(`<div class="page">${isNew ? `<div class="pnew">Chronicle page found · ${S.pages.length} of 7</div>` : ''}<div class="ptitle">${pg.t}</div><div class="pbody">${pg.b}</div><div class="tapon">tap to continue</div></div>`, true);
  await new Promise(r => { o.onclick = () => { o.onclick = null; r(); }; if (FAST) r(); });
  closeOverlay();
}
function overlay(html, bare) { const o = $('overlay'); o.innerHTML = bare ? html : `<div class="panel">${html}</div>`; o.hidden = false; o.onclick = null; return o; }
function closeOverlay() { const o = $('overlay'); o.hidden = true; o.innerHTML = ''; o.onclick = null; }

// ---------- travelling between places ----------
const PLACE_NAMES = { hall: 'The Great Hall', courtyard: 'Castle Courtyard', crossroads: 'The Crossroads', village: 'Ashby Village', tavern: 'The Bent Nail', darkwood: 'The Darkwood', moonpool: 'The Moon Pool', river: "Gethin's Ford", spinner: "Nan Gethin's Cottage", mountain: 'The Crag Road', hermit: "The Hermit's Cave", tower: 'The Grey Tower', towertop: 'Top of the Grey Tower' };
let travelling = false;
async function travel(scene, opts = {}) {
  if (travelling) return; travelling = true;
  S.sel = null; clearDlg();
  SND.sfx(['tavern', 'hall', 'hermit', 'towertop'].includes(scene) || ['tavern', 'hall'].includes(S.scene) ? 'door' : 'step');
  $('fade').classList.add('on'); await sleep(280);
  S.scene = scene;
  const first = !S.visited.includes(scene); if (first) S.visited.push(scene);
  render(); music();
  $('fade').classList.remove('on');
  travelling = false; save();
  if (first && !opts.quiet) { const cd = $('card'); cd.textContent = PLACE_NAMES[scene]; cd.classList.remove('on'); void cd.offsetWidth; cd.classList.add('on'); }
  const sc = SCENES[scene];
  if (sc.onEnter) await sc.onEnter(first); else if (!opts.quiet) narrate(val(sc.enter));
}
function music() { SND.theme(S.f.lit ? 'dawn' : THEME_OF[S.scene]); SND.ambience(AMB_OF[S.scene]); }
const val = (v) => typeof v === 'function' ? v() : v;

// ---------- the places ----------
const SCENES = {
  hall: {
    enter: () => S.f.ending ? 'The Great Hall is full of light and laughter.' : 'Candles gutter beside the sleeping King. The hall is very quiet.',
    hot: [
      { name: 'King Aldren', box: [140, 132, 125, 66], look: 'King Aldren sleeps on his bier, breathing as slow as winter. His crown has slipped a little. Nobody has dared to straighten it.',
        talk: async () => { await tell('You kneel and whisper, "Majesty, it\'s Wren." For a moment his fingers twitch, as if reaching for something. Then he is still again.'); } },
      { name: 'Maud the Steward', box: [298, 140, 48, 82], look: "Maud has run this castle for thirty years. She hasn't slept in three days, and it shows.", talk: () => maudTalk() },
      { name: 'Shield on the wall', box: [85, 80, 40, 40], when: () => !S.f.shield, look: "The King's own shield, painted with a white hart.",
        take: async () => { S.f.shield = 1; award('shield', 2); render(); await gain('shield'); } },
      { name: 'Book of Keepers', box: [82, 162, 38, 52], look: 'A heavy book on a lectern. The Book of Keepers.', tap: () => readVerse() },
      { name: 'Banners', box: [145, 36, 110, 75], look: () => (S.f.readVerse && !S.pages.includes(0)) ? 'Something pale is tucked behind the red banner: a folded page!' : "The red banner of Wenlow and the blue of Queen Elowen's house.",
        tap: async () => { if (S.f.readVerse && !S.pages.includes(0)) { render(); await findPage(0); render(); } else narrate(val(SCENES.hall.hot[4].look)); } },
      { name: 'Door to the courtyard', box: [18, 115, 50, 97], exit: true, go: async () => { if (!S.f.quest) { await speak('maud', '"Wren! Wait, please. Hear me first."'); return maudTalk(); } travel('courtyard'); } },
    ],
  },
  courtyard: {
    enter: () => S.f.cat ? "Brannoc's hammer rings out across the courtyard." : "Brannoc's hammer rings out across the courtyard. A ginger cat dozes on the hay, guarding it with its life.",
    hot: [
      { name: 'Brannoc the Smith', box: [80, 140, 44, 78], look: 'Brannoc is as broad as a door, with a beard singed at the edges.', talk: () => smithTalk() },
      { name: 'Forge', box: [12, 146, 44, 36], look: 'The forge glows white-hot. You could warm your hands here all day.' },
      { name: 'Hay', box: [250, 172, 40, 22], look: () => S.f.cat ? (S.pages.includes(1) ? 'Just hay.' : 'Now that the cat has moved, you can see a folded page in the hay!') : 'The cat is lying on it. Firmly.',
        tap: async () => { if (!S.f.cat) return narrate('You reach for the hay. The cat opens one eye and growls in a way no cat should be able to growl. You withdraw.'); if (!S.pages.includes(1)) { await findPage(1); render(); } else narrate('Just hay, and a few ginger hairs.'); } },
      { name: 'Ginger cat', box: [248, 160, 32, 24], when: () => !S.f.cat, look: 'A large ginger cat with a torn ear and the expression of a retired general.', talk: () => catTalk(), use: { bread: async () => tell('The cat sniffs the bread, looks at you with deep disappointment, and goes back to sleep.') } },
      { name: 'Cat on the wall', box: [290, 58, 30, 20], when: () => S.f.cat, look: 'The cat watches you from the wall with an air of having done you a great favour.' },
      { name: 'Main gate', box: [168, 95, 64, 88], exit: true, go: () => travel('crossroads') },
      { name: 'Door to the Great Hall', box: [330, 125, 44, 60], exit: true, go: () => travel('hall') },
    ],
  },
  crossroads: {
    enter: () => S.f.lit ? 'The sun shines on the crossroads. Somewhere, someone is singing.' : 'Four roads meet beneath an old signpost. To the west, grey mist coils around a lonely tower.',
    onEnter: async (first) => { if (first) { await tell('Four roads meet beneath an old signpost. To the west, grey mist coils around the Grey Tower, and even from here you can feel it watching.'); toast('🗺️ You can now travel quickly with the map.'); } else narrate(val(SCENES.crossroads.enter)); },
    hot: [
      { name: 'Signpost', box: [162, 116, 80, 62], look: 'NORTH: the Crag Road. EAST: Ashby. WEST: the Darkwood. SOUTH: Gethin\'s Ford. Someone has scratched underneath: <i>"Don\'t go to the tower."</i> Someone else has scratched: <i>"Seriously."</i>' },
      { name: 'Crag Road (north)', box: [150, 30, 140, 80], exit: true, go: () => travel('mountain') },
      { name: 'Ashby village (east)', box: [312, 104, 88, 50], exit: true, go: () => travel('village') },
      { name: 'The Darkwood (west)', box: [0, 120, 110, 75], exit: true, go: () => travel('darkwood') },
      { name: 'Road to the ford (south)', box: [170, 205, 80, 45], exit: true, go: () => travel('river') },
      { name: 'Castle Wenlow', box: [344, 50, 52, 48], exit: true, go: () => travel('courtyard') },
      { name: 'The Grey Tower', box: [30, 18, 60, 72], exit: true, go: async () => {
        if ((has('oil') && has('wick') && has('flint')) || S.f.warden) return travel('tower');
        SND.sfx('whoosh');
        narrate(`You walk toward the tower. The mist thickens until you can't see your own hands, and you come out exactly where you started. <i>"Bring the three to the Tower,"</i> the verse said. You have ${['oil', 'wick', 'flint'].filter(has).length} of 3.`);
      } },
    ],
  },
  village: {
    enter: () => S.f.fedBeggar ? 'Ashby village. Odo dozes happily by the fountain.' : 'Ashby village. Chickens strut around the fountain, where a ragged old man sits with his hand out.',
    hot: [
      { name: 'The Bent Nail tavern', box: [296, 136, 38, 54], exit: true, go: () => travel('tavern') },
      { name: 'Tavern sign', box: [344, 116, 30, 26], look: 'A tankard with a bent nail through it. Nobody remembers why.' },
      { name: 'Fountain', box: [162, 150, 88, 60], look: () => S.f.fountain ? 'Clear water splashes over mossy stone.' : 'Clear water splashes over mossy stone. Something glints at the bottom.',
        take: async () => { if (S.f.fountain) return narrate("There's nothing left in the fountain but moss and other people's hopes."); S.f.fountain = 1; award('fountain', 2); render(); await coins(1); narrate('You fish a silver penny out of the fountain. Somebody\'s wish is now your travel money.'); } },
      { name: 'Odo the beggar', box: [98, 150, 46, 64], look: 'An old man in a patched grey hood. His eyes are sharper than his rags suggest.', talk: () => odoTalk(), use: { bread: () => feedOdo() } },
      { name: 'Chickens', box: [232, 212, 60, 32], look: 'Three chickens, all convinced they are in charge.', talk: async () => tell('"Bawk," says the nearest chicken, with total confidence. You feel you have learned nothing.') },
      { name: 'Road back to the crossroads', box: [0, 200, 62, 50], exit: true, go: () => travel('crossroads') },
    ],
  },
  tavern: {
    enter: 'The Bent Nail is warm and smells of woodsmoke and stew. Hild wipes the counter and pretends not to be listening to everyone.',
    hot: [
      { name: 'Hild', box: [184, 92, 44, 50], look: 'Hild runs the Bent Nail, and knows every rumour within twenty miles. Most of them she started.', talk: () => hildTalk() },
      { name: 'Hearth', box: [20, 100, 80, 85], look: 'A great crackling fire. A pot of stew bubbles above it, smelling of onions and hope.' },
      { name: 'Notice board', box: [288, 48, 52, 44], look: () => S.pages.includes(3) ? 'Notices about lost goats, a fiddler for hire, and a wedding.' : 'Notices about lost goats and a fiddler for hire. One old notice is pinned right at the bottom, yellow with age.',
        tap: async () => { if (!S.pages.includes(3)) { await findPage(3); render(); } else narrate(val(SCENES.tavern.hot[2].look)); } },
      { name: 'Dozing farmer', box: [335, 150, 40, 66], look: 'A farmer, asleep with his head on the table. A puddle of ale is slowly reaching his beard.', talk: async () => { await speak(null, 'You nudge the farmer. He mumbles, "...the frost\'s in the turnips, the frost\'s in the turnips..." and goes back to sleep.'); } },
      { name: 'Door', box: [354, 100, 40, 76], exit: true, go: () => travel('village') },
    ],
  },
  darkwood: {
    enter: () => S.f.wolfGone ? 'The Darkwood is quiet now. The path winds on toward a faint silver light.' : 'The trees close overhead. On the path ahead, a great grey wolf rises to its feet, growling.',
    onEnter: async (first) => { S.f.knowPool = S.f.knowPool || (S.f.readVerse ? 1 : 0); narrate(val(SCENES.darkwood.enter)); },
    hot: [
      { name: 'Grey wolf', box: [140, 160, 120, 46], when: () => !S.f.wolfGone, look: 'A huge grey wolf with yellow eyes. It guards the path and shows no fear of you at all.',
        talk: () => wolfTalk(), use: { rue: () => wolfRue(), bread: async () => tell('You hold out the bread. The wolf looks at the bread. Then it looks at you, as if comparing them, and the bread loses.'), rope: async () => tell('You consider lassoing the wolf. The wolf considers your throat. You both decide against it.') } },
      { name: 'Path deeper into the wood', box: [172, 112, 56, 46], exit: true, go: () => S.f.wolfGone ? travel('moonpool') : narrate('The wolf stands squarely in the way, and its growl says <i>no</i>.') },
      { name: 'Path back to the crossroads', box: [0, 200, 72, 50], exit: true, go: () => travel('crossroads') },
    ],
  },
  moonpool: {
    enter: 'In a clearing where it is always night, a ring of old stones circles a pool so still it holds the moon.',
    onEnter: async (first) => { S.f.seenPool = 1; S.f.knowPool = 1; if (first) await tell('You step into a clearing where it is always night, though it was noon a moment ago. A ring of old stones circles a pool so still it holds the moon. Far below the surface, something glows like pearl.'); else narrate(val(SCENES.moonpool.enter)); },
    hot: [
      { name: 'The Moon Pool', box: [130, 150, 140, 52], look: () => S.f.oil ? 'The pool is still once more.' : 'Far, far below the surface, something glows like pearl. Too deep to reach from the edge.',
        tap: () => ladyTalk(),
        use: {
          rope: async () => { if (!S.f.riddle) return tell('You lower the rope, but something in the water pushes it gently back up. It seems you need permission.'); S.f.ropeTied = 1; lose('rope'); render(); narrate('With the Lady\'s leave, you tie the rope to a standing stone and let it down into the glowing water.'); },
          flask: async () => { if (!S.f.riddle) return speak('lady', 'A cold voice rises from the water: "Not without my leave, little knight."'); if (!S.f.ropeTied) return narrate('The glow is far below, out of reach. You need a way down.'); lose('flask'); S.f.oil = 1; award('oil', 10); render(); await tell('You climb down the rope into water that isn\'t wet, fill the flask with light, and climb back out shivering.'); await gain('oil'); },
          bread: async () => tell('You crumble some bread into the pool. Nothing happens, except that you now owe Odo an apology.'),
        } },
      { name: 'The moon', box: [295, 18, 50, 46], look: 'The moon hangs above the clearing, though it was midday when you entered the wood. You decide not to think about it too hard.' },
      { name: 'Path back', box: [0, 195, 62, 55], exit: true, go: () => travel('darkwood') },
    ],
  },
  river: {
    enter: 'The river runs wide and fast. Wat the ferryman leans on his pole. Across the water, smoke curls from a cottage chimney.',
    onEnter: async (first) => { if (first) S.f.knowNan = S.f.knowNan || (S.f.readVerse ? 1 : 0); narrate(val(SCENES.river.enter)); },
    hot: [
      { name: 'Reeds', box: [8, 145, 80, 65], look: () => S.f.spindle ? 'Tall reeds sway in the current.' : 'Tall reeds sway in the current. Something carved and wooden is tangled at their roots.',
        take: async () => { if (S.f.spindle) return narrate('Just reeds now, and one very annoyed frog.'); S.f.spindle = 1; award('spindle', 3); render(); await tell('You wade in up to your knees and pull free a carved wooden spindle.'); await gain('spindle'); } },
      { name: 'Wat the ferryman', box: [250, 140, 42, 72], look: 'Wat has ferried folk across this river for forty years and has never once fallen in. He will tell you this.', talk: () => watTalk() },
      { name: 'Ferry boat', box: [282, 178, 92, 24], exit: true, go: () => S.f.ferry ? travel('spinner') : watTalk() },
      { name: 'Cottage across the river', box: [190, 44, 52, 50], look: "Nan Gethin's cottage. They say she spins the finest thread in the realm." },
      { name: 'Road back to the crossroads', box: [150, 218, 100, 32], exit: true, go: () => travel('crossroads') },
    ],
  },
  spinner: {
    enter: "Flowers crowd around a little cottage. Nan Gethin sits beside a spinning wheel that isn't turning.",
    hot: [
      { name: 'Nan Gethin', box: [222, 140, 40, 75], look: 'Nan Gethin is small and bright-eyed, with clever fingers that never keep still.', talk: () => nanTalk(), use: { spindle: () => giveSpindle() } },
      { name: 'Spinning wheel', box: [262, 140, 70, 62], look: () => S.f.wick ? 'The wheel spins by itself now, humming quietly.' : 'A fine spinning wheel, but its spindle is missing.' },
      { name: 'Cottage', box: [70, 50, 140, 135], look: 'A neat little cottage with a crooked chimney and a cat-shaped door knocker.' },
      { name: 'Boat back across', box: [10, 214, 100, 30], exit: true, go: () => travel('river') },
    ],
  },
  mountain: {
    enter: () => S.f.bandit ? 'The Crag Road winds up toward a cave mouth high on the mountain. The wind sings in the rocks.' : 'The Crag Road climbs into the mountains. A masked figure steps out from behind a rock, sword drawn.',
    onEnter: async (first) => { if (!S.f.bandit && first) { await speak('jory', '"Stop right there! Your purse or your life, Sir Knight!"'); } else narrate(val(SCENES.mountain.enter)); },
    hot: [
      { name: 'Masked bandit', box: [182, 116, 46, 86], when: () => !S.f.bandit, look: 'A lean young man in a green hood and a black mask. His sword is notched, and his boots have holes in them.', talk: () => banditTalk(), use: { bread: async () => tell('The bandit\'s stomach growls loudly at the sight of the bread. He looks embarrassed, then angry. "Don\'t mock me!"') } },
      { name: 'Cave mouth', box: [290, 68, 60, 46], exit: true, go: () => S.f.bandit ? travel('hermit') : speak('jory', '"Not so fast! Nobody passes without paying."') },
      { name: 'Path back down', box: [0, 205, 90, 45], exit: true, go: () => travel('crossroads') },
    ],
  },
  hermit: {
    enter: 'A dry, warm cave. A small fire crackles without smoke, and beside it sits an old man with a long white beard.',
    hot: [
      { name: 'Brother Ivo', box: [250, 125, 50, 90], look: 'Brother Ivo has lived on this mountain longer than anyone can remember. His hands are scarred from old burns, the kind you get tending a great flame.', talk: () => ivoTalk() },
      { name: 'Fire', box: [160, 160, 60, 46], look: 'The fire burns with no smoke at all, and the flames lean toward Ivo as if listening.' },
      { name: 'Shelf of jars', box: [88, 72, 84, 24], look: () => S.pages.includes(5) ? 'Jars of herbs, honey and something that might be pickled toad.' : 'Jars of herbs and honey. A page is tucked under the last jar, as if someone wanted to hide it, but not very hard.',
        take: async () => { if (!S.pages.includes(5)) { await findPage(5); render(); if (S.f.flintTalk) await speak('ivo', '"...So. You\'ve read it." He doesn\'t look up. "Then you know what I am."'); } else narrate('You leave the pickled toad alone.'); } },
      { name: 'Cave mouth', box: [0, 40, 56, 170], exit: true, go: () => travel('mountain') },
    ],
  },
  tower: {
    enter: () => S.f.warden ? 'The tower door stands open. Stone stairs spiral up into the dark.' : 'The mist parts. Before the tower door stands a tall figure in grey, its face hidden in shadow.',
    onEnter: async (first) => { if (!S.f.warden && first) { SND.sfx('whoosh'); await tell('The mist parts like a curtain. Before the tower door stands a tall figure in grey. Where its face should be, two pale lights turn toward you.'); } else narrate(val(SCENES.tower.enter)); },
    hot: [
      { name: 'The Grey Warden', box: [172, 120, 56, 104], when: () => !S.f.warden, look: 'The Grey Warden. Where a face should be, you see only two pale lights, like candles a long way off.', talk: () => wardenTalk() },
      { name: 'Tower door', box: [180, 150, 40, 60], when: () => S.f.warden, exit: true, go: () => travel('towertop') },
      { name: 'Way back', box: [0, 212, 82, 38], exit: true, go: () => travel('crossroads') },
    ],
  },
  towertop: {
    enter: () => S.f.lit ? 'Dawn light floods across Wenlow.' : 'The top of the tower. The great iron Lantern of Dawn stands cold and dark. The whole sleeping realm lies below you.',
    hot: [
      { name: 'Lantern of Dawn', box: [170, 80, 60, 115], look: () => `The great iron Lantern. ${S.f.oilIn ? 'Moon-oil shimmers in its bowl. ' : 'Its bowl is dry. '}${S.f.wickIn ? 'A starlight wick stands ready.' : 'It has no wick.'}`,
        use: {
          oil: async () => { lose('oil'); S.f.oilIn = 1; award('oilIn', 4); narrate('You pour the moon-oil into the Lantern\'s bowl. It shimmers like a pool of moonlight.'); },
          wick: async () => { lose('wick'); S.f.wickIn = 1; award('wickIn', 4); narrate('You set the starlight wick in the Lantern. It drinks up the oil and begins to glimmer.'); },
          flint: async () => { if (!S.f.oilIn || !S.f.wickIn) return narrate('You strike sparks, but there\'s nothing in the Lantern yet to catch them. <i>Oil... thread... fire</i>, the verse said.'); lose('flint'); return lightLantern(); },
        } },
      { name: 'The view', box: [0, 120, 160, 60], look: 'You can see the whole realm from here: the Darkwood, the river, Ashby and Castle Wenlow, all asleep under a grey sky.' },
      { name: 'Stairs down', box: [330, 196, 60, 54], exit: true, go: () => travel('tower') },
    ],
  },
};

// ---------- conversations & puzzles ----------
async function openingScene() {
  K.x = 46; K.y = 216; drawKnight();
  await new Promise(r => walkTo([230, 228], r));
  K.face = 1; drawKnight();
  await speak('maud', '"Wren! Thank the saints. Three days he\'s slept, and every night the frost creeps further into the orchards."');
  await speak('maud', '"The older knights rode out to hunt the Grey Warden. Not one of them has come back." She grips your hands. "You\'re all we have left."');
  const a = await ask('wren', 'What do you say?', ['"I won\'t fail him."', '"Me? I was only knighted three days ago!"']);
  if (a === 0) await speak('maud', '"I know you won\'t. He saw something in you, you know. He said so at the feast, before... before."');
  else await speak('maud', '"Three days is three days more than anyone else who\'s left. And he chose you. That will have to be enough."');
  await speak('maud', '"Before he fell, the King whispered one thing to me: <b>the Keeper\'s verse</b>. It\'s written in the Book of Keepers, on the lectern by the door. I never could make sense of it. You were always good at riddles."');
  await speak('maud', '"Take his shield from the wall. He meant it for you. And here: three silver pennies. It\'s all the treasury can spare."');
  S.f.quest = 1; award('quest', 5); await coins(3); save();
  toast('📖 Your journal has been updated.');
  narrate('<i>Tap the ground to walk. Tap people and things to talk to them, look, or pick them up.</i>');
}
async function maudTalk() {
  if (!S.f.quest) return openingScene();
  if (!S.f.readVerse) return speak('maud', '"The Keeper\'s verse, Wren. The Book of Keepers, on the lectern by the door."');
  const n = ['oil', 'wick', 'flint'].filter(x => has(x) || S.f[x + 'In']).length;
  if (n === 3) return speak('maud', '"You have them all? Then go to the Grey Tower, quickly, and may the dawn go with you."');
  const opts = ['"Any advice?"', '"Tell me about the Lantern."', '"I\'ll be going."'];
  const pick = await ask('maud', n ? `"${n} of the three already! He'd be so proud."` : '"Any luck with the verse?"', opts);
  if (pick === 0) await speak('maud', S.f.knowIvo && S.f.knowPool && S.f.knowNan ? '"It sounds as though you know where to go. Be brave, and be kind. He always said those were the same thing."' : '"Ashby folk know every old tale there is. Ask Hild at the Bent Nail. And Brannoc knows more about stone and fire than any man alive."');
  if (pick === 1) await speak('maud', '"Queen Elowen built it after the Long Night. There\'s always been a Keeper to tend it. The last one, Ivo, left after a quarrel with the King, oh, twenty years ago. I never did hear who kept it after that."');
}
async function readVerse() {
  const first = !S.f.readVerse;
  const o = overlay(`<div class="page verse"><div class="ptitle">The Keeper's Verse</div><div class="pbody">When the Lantern sleeps and the long dark falls,<br>seek <b>oil that the Moon keeps in her well</b>,<br>a <b>thread that no living hand may sell</b>,<br>and <b>fire that sleeps in the heart of stone</b>.<br>Bring the three to the Tower, and climb alone.</div><div class="tapon">tap to continue</div></div>`, true);
  SND.sfx('page');
  await new Promise(r => { o.onclick = () => { o.onclick = null; r(); }; if (FAST) r(); });
  closeOverlay();
  if (first) {
    S.f.readVerse = 1; award('verse', 5); render(); save();
    await speak('maud', '"Oil from the Moon... thread no hand may sell... fire in a stone." She shakes her head. "Riddles were never my gift. But somebody in Ashby will know the old stories, and Brannoc knows stone and fire better than anyone."');
    toast('📖 Journal updated: three things to find.');
  }
}
async function catTalk() {
  const a = await ask('cat', '"Mrrp." The cat regards you without enthusiasm.', ['Scratch behind its ears', 'Ask it politely to move', 'Leave it alone']);
  if (a === 0) { await tell('You scratch the cat behind its torn ear. It purrs like a millstone, stretches, and leaps up onto the wall to supervise you from a better angle.'); S.f.cat = 1; award('cat', 0); render(); narrate('Where the cat was lying, something pale is poking out of the hay.'); }
  if (a === 1) await tell('"Excuse me, noble cat, might I trouble you to..." The cat closes its eyes. You have been dismissed.');
}
async function smithTalk() {
  const opts = [];
  if (!has('rope') && !S.f.ropeTied) opts.push(['"I need a rope." (1 penny)', async () => { if (S.coins < 1) return speak('brannoc', '"No penny, no rope, lad. I\'ve a forge to feed."'); await coins(-1); award('rope', 2); await speak('brannoc', '"Good hemp, that. It\'ll hold a horse. Not that you should hang horses off things."'); await gain('rope'); }]);
  if (S.f.readVerse) opts.push(['"What\'s fire that sleeps in stone?"', async () => { await speak('brannoc', '"Fire in stone? That\'s a <b>sunstone</b>. Strike one and it throws sparks like a little sun. Only one I ever saw belonged to <b>Brother Ivo</b>."'); await speak('brannoc', '"He was the Lantern-Keeper, once, till he and the King fell out. Lives in a cave up the <b>Crag Road</b> now. Watch out for bandits on the way."'); if (!S.f.knowIvo) { S.f.knowIvo = 1; toast('📖 Journal updated.'); } }]);
  opts.push(['"Any fighting advice?"', () => speak('brannoc', '"Watch the blade, not the eyes. When they lift it high, guard high. When they swing low, guard low. Block first, then strike while they\'re off balance. And keep that shield up."')]);
  opts.push(['"Goodbye."', null]);
  const pick = await ask('brannoc', '"Morning, Sir Wren! Congratulations on the knighting. Terrible timing, mind."', opts.map(o => o[0]));
  if (opts[pick][1]) await opts[pick][1]();
}
async function hildTalk() {
  const opts = [];
  if (!has('bread') && !S.f.fedBeggar) opts.push(['"A loaf of bread, please." (1 penny)', async () => { if (S.coins < 1) return speak('hild', '"I don\'t give credit, love. Not even to knights. <i>Especially</i> not to knights."'); await coins(-1); await gain('bread'); }]);
  if (!has('flask') && !S.f.oil) opts.push(['"Do you sell flasks?" (1 penny)', async () => { if (S.coins < 1) return speak('hild', '"A penny, love. Flasks don\'t grow on trees."'); await coins(-1); await speak('hild', '"Stoppered tight. Mind you don\'t drop it."'); await gain('flask'); }]);
  if (S.f.readVerse) opts.push(['"Have you heard of a Moon\'s well?"', async () => { await speak('hild', '"The Moon\'s well? That\'s the <b>Moon Pool</b>, love, deep in the <b>Darkwood</b>. My gran said there\'s a Lady in it who gives nothing for free, and asks riddles of anyone who comes calling."'); await speak('hild', '"Mind you, there\'s a great grey wolf in that wood. Odo outside might know a trick or two. He knows everything, that one, for the price of a crust."'); if (!S.f.knowPool) { S.f.knowPool = 1; toast('📖 Journal updated.'); } }]);
  if (S.f.readVerse) opts.push(['"A thread no living hand may sell?"', async () => { await speak('hild', '"Oh, that\'s easy. <b>Nan Gethin</b>, over the ford. She spins thread out of starlight, and she\'s never sold a strand in her life. Gives it away, if she likes you."'); await speak('hild', '"Wat will row you over for a penny. He\'ll want to tell you he\'s never fallen in. Just let him."'); if (!S.f.knowNan) { S.f.knowNan = 1; toast('📖 Journal updated.'); } }]);
  opts.push(['"Heard any news?"', () => speak('hild', ['"They say the frost\'s got into the turnips over at Pell\'s farm. Pell\'s in here crying about it." She nods at the sleeping farmer.', '"There\'s a lad robbing folk on the Crag Road. <b>Jory</b>, his name is. Good boy once, before his family lost their farm to the cold."', '"Old notice on the board there\'s been up longer than I\'ve been alive. Some poor apprentice who went missing. Nobody ever took it down."'][Math.floor(Math.random() * 3)])]);
  opts.push(['"Goodbye."', null]);
  const pick = await ask('hild', '"Welcome to the Bent Nail, Sir Knight! What\'ll it be?"', opts.map(o => o[0]));
  if (opts[pick][1]) await opts[pick][1]();
}
async function odoTalk() {
  if (S.f.fedBeggar) return speak('odo', '"If the Lady asks you a riddle, think about <i>walking</i>. And bless you again for the bread."');
  await speak('odo', '"Spare a crust, good knight? I\'ve not eaten since Lammas."');
  if (S.f.readVerse) await speak('odo', '"...Moon Pool, you say? Oh, I know a thing or two about that. But it\'s hard to think on an empty stomach."');
}
async function feedOdo() {
  lose('bread'); S.f.fedBeggar = 1; award('odo', 5); render();
  await speak('odo', 'Odo tears into the bread like it owes him money. "Bless you, Sir Knight! Here. Take this."');
  await gain('rue');
  await speak('odo', '"The grey wolf of the Darkwood can\'t stand the smell of wolfsbane. Hold it out and he\'ll run like a scolded puppy."');
  await speak('odo', '"And if the Lady of the Pool asks you a riddle... think about <i>walking</i>." He taps his nose and goes back to his loaf.');
  S.f.knowPool = 1;
}
async function wolfTalk() {
  const a = await ask('wolf', 'The wolf lowers its head and growls, long and low.', ['Draw your sword and fight', 'Back away slowly']);
  if (a === 0) { const won = await fight('wolf'); if (won) { await animateAway('wolf', -340); S.f.wolfGone = 1; award('wolf', 5); render(); narrate('The wolf yelps and limps off into the trees. The path is clear.'); } }
  else narrate('You back away. The wolf watches you go, unimpressed.');
}
async function wolfRue() {
  lose('rue');
  await tell('You hold out the sprig of wolfsbane. The wolf catches the smell, sneezes enormously, and bolts into the dark like a scolded puppy.');
  await animateAway('wolf', -340); S.f.wolfGone = 1; award('wolf', 8); render(); narrate('No blood spilled today. The path deeper into the wood is clear.');
}
async function animateAway(id, dx) {
  const g = document.getElementById(id); if (!g || FAST || !g.animate) return;
  await g.animate([{ transform: 'translate(0px,0px)', opacity: 1 }, { transform: `translate(${dx}px,0px)`, opacity: 0 }], { duration: 900, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => { });
}
async function ladyTalk() {
  if (S.f.oil) return narrate('Only the moon answers you now.');
  if (S.f.riddle) return narrate(S.f.ropeTied ? 'The glow waits below. You\'ll need something to carry the oil in.' : 'The Lady has given you leave. You\'ll need a way down to that glow, and something to carry the oil in.');
  S.f.ladyUp = 1; render(); SND.sfx('chime');
  await speak('lady', 'A pale figure rises from the water without a ripple. "Who calls on the Moon Pool? Answer me truly, and what you seek is yours."');
  const a = await ask('lady', '"<b>The more of me you make, the more you leave behind. What am I?</b>"', ['A shadow', 'Footsteps', 'A secret', 'Years']);
  if (a !== 1) { SND.sfx('fail'); await speak('lady', '"No." The Lady sinks back below the water without another word.'); S.f.ladyUp = 0; render(); narrate('Perhaps you can call her again once you\'ve had a think. Someone in Ashby might have a clue.'); return; }
  S.f.riddle = 1; award('riddle', 8); SND.sfx('chime');
  await speak('lady', '"Truly answered. Take what you need from my pool."');
  await speak('lady', '"And take this, too. It is time someone remembered our bargain." A dripping page floats up to your hand.');
  await findPage(2);
  await speak('lady', '"When the Lantern burns again, little knight, tell the King I am still waiting."');
  S.f.ladyUp = 0; render();
  narrate('The glow is deep below. You\'ll need a <b>rope</b> to climb down and a <b>flask</b> to carry the oil.');
}
async function watTalk() {
  if (S.f.ferry) { await speak('wat', '"Hop in. You\'ve paid already. Forty years, never fallen in, you know."'); return travel('spinner'); }
  const a = await ask('wat', '"A penny to cross, Sir Knight. River\'s too fast to wade. Forty years I\'ve rowed it, and never once fallen in."', ['Pay a penny', '"Never once?"', 'Not now']);
  if (a === 1) { await speak('wat', '"Well. Once. But that was the river\'s fault." He scowls. "Still a penny."'); return; }
  if (a !== 0) return;
  if (S.coins < 1) return speak('wat', '"No penny, no passage."');
  await coins(-1); S.f.ferry = 1; award('ferry', 2);
  await speak('wat', '"Right you are. That\'ll do you there and back."');
  travel('spinner');
}
async function nanTalk() {
  if (S.f.wick) return speak('nan', '"That wick will burn till the end of the world, dearie. Off you go, now. Shoo."');
  await speak('nan', '"A knight! At my door! Oh, how lovely. What can old Nan do for you, dearie?"');
  await speak('nan', '"A wick for the Lantern? Oh, I could spin you one from starlight, easy as winking. But my lovely spindle fell in the river last week, and I can\'t spin a single thread without it."');
  S.f.nanAsked = 1;
}
async function giveSpindle() {
  lose('spindle'); S.f.wick = 1; award('wick', 10); render();
  await speak('nan', '"My spindle! Oh, you dear, dear thing." She sets the wheel spinning, and thread like starlight runs through her fingers.');
  await gain('wick');
  await speak('nan', '"And have this, too. My gran\'s gran wrote it down. Knights should know where their light comes from."');
  await findPage(4);
}
async function banditTalk() {
  const a = await ask('jory', '"Your purse or your life, Sir Knight!"', ['Draw your sword', '"Are you Jory? Hild says you were a good lad once."', 'Back away']);
  if (a === 2) return travel('crossroads');
  if (a === 1) await speak('jory', 'The bandit flinches. "What would Hild know about it? We lost <i>everything</i> to the cold! Now hand over the purse, or else!"');
  const won = await fight('bandit');
  if (!won) return;
  award('bandit', 5);
  const m = await ask('jory', 'The bandit drops his sword and falls to his knees. "Mercy! Please! I only stole because my sisters were starving!"', ['Spare him', 'Drive him off']);
  if (m === 0) {
    S.f.bandit = 'spared'; S.f.spared = 1; award('mercy', 10); render();
    await speak('joryFace', 'He pulls off his mask. He can\'t be older than you. "Thank you. Here, this penny\'s yours by rights. I\'ll go home and work honest. I swear it."');
    await coins(1);
    await speak('joryFace', '"Sir Knight... the Warden came down this road three nights back. Walked right past me. It was <i>crying</i>, I swear. Like an old man who\'d lost something."');
  } else { S.f.bandit = 'driven'; award('drive', 3); render(); narrate('The bandit scrambles off down the mountain and does not look back.'); }
}
async function ivoTalk() {
  if (has('flint') || S.f.oilIn && S.f.wickIn) return speak('ivo', '"Strike true, young knight. And if you see Silas... tell him I\'m sorry."');
  if (!S.f.flintTalk) {
    S.f.flintTalk = 1;
    await speak('ivo', 'The old man doesn\'t look up from the fire. "So. The light\'s gone out, and Aldren sends a child to fetch my sunstone."');
    await speak('ivo', '"I was the Keeper once. Did they tell you that? Twenty years ago I tended that Lantern, until the King and I quarrelled over..." He waves a scarred hand. "Pride. Over pride."');
  }
  await speak('ivo', '"I\'ll give you the flint. But first, answer me one question, and answer it true."');
  const a = await ask('ivo', '"<b>What is a knight\'s sword for?</b>"', ['To win glory and fame', 'To take what the strong deserve', 'To protect those who cannot protect themselves']);
  if (a !== 2) { SND.sfx('fail'); return speak('ivo', '"Hmph. That\'s the answer Aldren would have given, at your age. Sit by the fire and think on it. Then ask me again."'); }
  await speak('ivo', '"...Yes." For the first time, he looks at you. "Yes. Here." He presses a warm, honey-coloured stone into your hand.');
  await gain('flint'); award('flint', 10);
  if (S.f.spared) { award('ivoMercy', 5); await speak('ivo', '"And I hear you showed young Jory mercy on the road. Good. That was well done."'); }
  await speak('ivo', '"One more thing. Whoever you meet at that tower, try to remember that nobody starts out as a monster."');
  if (!S.pages.includes(5)) narrate('There\'s a page tucked under one of the jars on Ivo\'s shelf.');
}
async function wardenTalk() {
  const a = await ask('warden', '"Go home, little knight. You don\'t know what that light keeps out."', ['"What does it keep out?"', '"Stand aside, Warden!"', '"Silas?"'].slice(0, S.pages.includes(3) || S.pages.includes(5) ? 3 : 2));
  if (a === 0) await speak('warden', '"Something that was kind to me, when no one else was."');
  if (a === 1) await speak('warden', '"Then come, and learn what twenty years of loneliness does to a blade."');
  if (a === 2) { award('silas', 0); await speak('warden', 'The pale lights flicker. For a heartbeat the voice is a young man\'s: "Nobody has said that name in..." Then it hardens. "Silas is gone. Go home."'); }
  const won = await fight('warden');
  if (!won) return;
  await animateAway('warden', 0);
  S.f.warden = 1; award('warden', 15); render(); SND.sfx('whoosh');
  await tell('The Grey Warden breaks apart into mist. For a moment you hear something like a sigh of relief, and then the wind takes it away. A single page flutters down at your feet.');
  await findPage(6);
  narrate('The tower door swings open.');
}
async function lightLantern() {
  block(true);
  SND.sfx('flare');
  const fl = $('flash'); fl.classList.add('on');
  await sleep(900);
  S.f.lit = 1; award('lit', 10); render(); music();
  fl.classList.remove('on');
  await sleep(1500);
  block(false);
  await tell('You strike the sunstone flint. A single spark leaps into the wick, and the Lantern of Dawn blazes into light!');
  return ending();
}
async function ending() {
  SND.theme('dawn');
  await cine([
    { art: () => ART.crossroads({ lit: 1, warden: 1 }), text: 'Light pours from the Grey Tower across the realm. The frost melts from the orchards, and the birds remember how to sing.' },
    { art: () => ART.village({ fedBeggar: 1, fountain: 1 }), text: 'In Ashby, Hild throws open the tavern doors. Odo is already dancing.' },
    { art: () => ART.hall({ ending: 1, shield: 1, readVerse: 1 }), text: 'And in the Great Hall, King Aldren opens his eyes.' },
  ]);
  S.f.ending = 1; S.scene = 'hall'; render(); music(); save();
  await speak('king', '"Wren." His voice is rough from sleep. "Maud tells me you brought back the dawn. I knew I chose well."');
  const know = S.pages.includes(3) || S.pages.includes(5) || S.pages.includes(6);
  const a = await ask('king', '"The Warden... did you see its face?"', know ? ['"It was Silas, wasn\'t it? Ivo\'s apprentice."', '"No, Majesty. It turned to mist."'] : ['"No, Majesty. It turned to mist."']);
  if (know && a === 0) await speak('king', 'The King closes his eyes. "Silas. We left that boy alone up there for twenty years, and something out of the North found him before we did." He grips your arm. "That is my shame, Wren. Not his."');
  else await speak('king', '"Then we may never know who it was. But I fear I can guess."');
  await speak('king', '"Whatever spoke to him is still out there. And now it knows your name."');
  await cine([
    { art: () => ART.mountain({ bandit: 1 }) + '<rect width="400" height="250" fill="#0a0f24" opacity=".72"/><rect x="0" y="0" width="400" height="22" fill="#5a5f70" opacity=".5"><animate attributeName="height" values="10;28;10" dur="5s" repeatCount="indefinite"/></rect>', text: 'That night, far up the Crag Road, Brother Ivo stands at the mouth of his cave and watches a thin grey line creep along the northern sky.' },
    { art: () => PRO.black(), text: '"It found its way in once," he whispers. "It will try again."' },
    { art: () => PRO.black(), text: '<span class="ctitle">The Wenlow Chronicles</span><br>continue in<br><span class="ctitle">Chapter Two: The Northern Shadow</span>', big: true },
  ], { theme: 'epic' });
  SND.theme('dawn');
  const pct = S.score / MAX_SCORE;
  const rank = pct >= .98 ? 'Paragon of Wenlow' : pct >= .85 ? 'Knight of the Dawn' : pct >= .65 ? 'Trusted Knight' : 'Squire with promise';
  overlay(`<div class="who">Chapter One complete</div><div class="say"><b>Honour: ${S.score} of ${MAX_SCORE}</b><br>Chronicle pages found: <b>${S.pages.length} of 7</b><br>Title earned: <b>${rank}</b>${S.pages.length < 7 ? '<br><small>Some pages of the Chronicle are still hidden in Wenlow...</small>' : '<br><small>You found every page. You know who the Warden was.</small>'}</div><div class="opts">${voteButton()}<button id="share">📣 Share with a friend</button><button id="again">Play again</button><button id="stay">Stay in Wenlow</button></div>`);
  $('share').onclick = () => shareGame(true);
  if ($('vote')) $('vote').onclick = votePart2;
  wireEmail();
  $('again').onclick = () => { closeOverlay(); localStorage.removeItem(SAVE_KEY); S = newState(); newGame(true); };
  $('stay').onclick = () => { closeOverlay(); narrate('King Aldren is awake, and the hall is full of light. You can keep exploring, and look for any Chronicle pages you missed.'); };
}

// ---------- combat ----------
const FOES = {
  wolf: { name: 'The grey wolf', hp: 5, dmg: 2, tele: 950, idle: [800, 1600], parry: .4, hi: 'leaps for your throat', lo: 'snaps at your legs' },
  bandit: { name: 'The bandit', hp: 6, dmg: 2, tele: 850, idle: [700, 1400], parry: .5, hi: 'raises his sword high', lo: 'swings low at your knees' },
  warden: { name: 'The Grey Warden', hp: 9, dmg: 3, tele: 700, idle: [550, 1200], parry: .65, hi: 'lifts a pale blade high', lo: 'sweeps low like the wind' },
};
let F = null;
function fight(kind) {
  return new Promise(resolve => {
    SND.theme(kind === 'warden' ? 'boss' : 'battle');
    const start = () => {
      const foe = FOES[kind], shield = has('shield');
      F = { kind, foe, php: MAX_HP, fhp: foe.hp, phase: 'start', atk: null, guard: null, timer: null, win: shield ? 220 : 0, resolve: null };
      const o = $('overlay');
      o.innerHTML = `<div class="duel">
        <div class="bars"><div><span>Wren</span><div class="bar"><i id="pb"></i></div></div><div><span>${foe.name}</span><div class="bar foe"><i id="fb"></i></div></div></div>
        <svg viewBox="0 0 400 250" id="duelsvg">${duelBackdrop(kind)}<g id="foeg">${FOE_ART[kind]()}</g><g id="ind"></g></svg>
        <div id="dmsg">Get ready…</div>
        <div class="dbtns"><button id="gh">⬆ Guard high</button><button id="st">⚔ Strike</button><button id="gl">⬇ Guard low</button></div>
        <div class="hint">${shield ? "The King's shield makes blocking easier." : 'Tip: a shield would make blocking easier.'}</div></div>`;
      o.hidden = false; o.onclick = null;
      const bind = (id, fn) => { const b = $(id); b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); b.classList.add('pressed'); setTimeout(() => b.classList.remove('pressed'), 150); }); };
      bind('gh', () => setGuard('high')); bind('gl', () => setGuard('low')); bind('st', strike);
      bars();
      F.resolve = async (won) => {
        closeOverlay(); music();
        if (won) { SND.sfx('win'); resolve(true); return; }
        const a = await ask('wren', 'You fall to one knee, your vision swimming... but a knight of Wenlow doesn\'t give up so easily.', ['Get up and try again', 'Retreat and recover']);
        if (a === 0) start(); else { resolve(false); travel(S.scene === 'darkwood' || S.scene === 'mountain' || S.scene === 'tower' ? 'crossroads' : S.scene); }
      };
      F.timer = setTimeout(nextRound, 1200);
    };
    start();
  });
}
function dmsg(t) { const m = $('dmsg'); if (m) m.innerHTML = t; }
function bars() { $('pb').style.width = (F.php / MAX_HP * 100) + '%'; $('fb').style.width = (F.fhp / F.foe.hp * 100) + '%'; }
function indicator(kind) {
  const g = $('ind'); if (!g) return;
  if (!kind) { g.innerHTML = ''; return; }
  const y = kind === 'high' ? 50 : 200;
  g.innerHTML = `<g class="blink"><path d="M${kind === 'high' ? '300,70 L320,40 L340,70Z' : '300,180 L320,210 L340,180Z'}" fill="#ff3b30"/><path d="M${kind === 'high' ? '60,70 L80,40 L100,70Z' : '60,180 L80,210 L100,180Z'}" fill="#ff3b30"/><rect x="110" y="${y - 6}" width="180" height="12" rx="6" fill="#ff3b30" opacity=".35"/></g>`;
}
function shake(id) { const e = $(id); if (!e) return; e.classList.remove('shake'); void e.getBoundingClientRect(); e.classList.add('shake'); }
function nextRound() {
  if (!F) return; F.phase = 'idle'; F.guard = null; F.atk = null; indicator(null);
  dmsg(`${F.foe.name} circles you, looking for an opening…`);
  const [a, b] = F.foe.idle; F.timer = setTimeout(telegraph, a + Math.random() * (b - a));
}
function telegraph(fast) {
  if (!F) return; F.phase = 'tele'; F.guard = null; F.atk = Math.random() < .5 ? 'high' : 'low';
  indicator(F.atk); SND.sfx('warn');
  dmsg(`<b>${F.foe.name} ${F.atk === 'high' ? F.foe.hi : F.foe.lo}!</b> Guard ${F.atk === 'high' ? 'HIGH' : 'LOW'}!`);
  F.timer = setTimeout(resolveHit, (fast ? F.foe.tele * .8 : F.foe.tele) + F.win);
}
function setGuard(g) { if (!F) return; if (F.phase === 'tele') F.guard = g; else if (F.phase === 'idle') dmsg('You raise your guard, but nothing is coming yet. Watch for the attack!'); }
function resolveHit() {
  if (!F) return; indicator(null);
  if (F.guard === F.atk) {
    SND.sfx('block'); F.phase = 'open'; dmsg('<b>Blocked!</b> They\'re off balance. STRIKE now!');
    F.timer = setTimeout(() => { if (F && F.phase === 'open') { dmsg('Too slow. They recover.'); F.timer = setTimeout(nextRound, 400); F.phase = 'wait'; } }, 1000 + F.win);
  } else {
    F.php = Math.max(0, F.php - F.foe.dmg); SND.sfx('hurt'); shake('duelsvg'); bars();
    dmsg(F.guard ? `You guarded ${F.guard}, but the blow came ${F.atk}! You're hit.` : 'The blow lands! You\'re hit.');
    F.phase = 'wait';
    if (F.php <= 0) { F.timer = setTimeout(() => endFight(false), 700); return; }
    F.timer = setTimeout(nextRound, 800);
  }
}
function strike() {
  if (!F) return;
  if (F.phase === 'open') { clearTimeout(F.timer); F.fhp = Math.max(0, F.fhp - 2); SND.sfx('hit'); shake('foeg'); bars(); dmsg('<b>A solid hit!</b>'); F.phase = 'wait'; if (F.fhp <= 0) { F.timer = setTimeout(() => endFight(true), 600); return; } F.timer = setTimeout(nextRound, 700); return; }
  if (F.phase === 'idle') {
    clearTimeout(F.timer);
    if (Math.random() > F.foe.parry) { F.fhp = Math.max(0, F.fhp - 1); SND.sfx('hit'); shake('foeg'); bars(); dmsg('You catch them off guard. A glancing hit!'); F.phase = 'wait'; if (F.fhp <= 0) { F.timer = setTimeout(() => endFight(true), 600); return; } F.timer = setTimeout(nextRound, 700); }
    else { SND.sfx('block'); dmsg('Parried! And they come straight back at you…'); F.phase = 'wait'; F.timer = setTimeout(() => telegraph(true), 450); }
    return;
  }
  if (F.phase === 'tele') dmsg('You swing into their attack! Guard instead!');
}
function endFight(won) { const f = F; clearTimeout(f.timer); F = null; f.resolve(won); }

// ---------- journal, map, menu ----------
function leads() {
  const L = [];
  if (!S.f.quest) return [['Speak with Maud the Steward.', false]];
  if (!S.f.readVerse) return [['Read the Keeper\'s verse in the Book of Keepers, on the lectern in the Great Hall.', false]];
  const oil = has('oil') || S.f.oilIn, wick = has('wick') || S.f.wickIn, flint = has('flint') || S.f.lit;
  L.push([oil ? '<b>Moon-oil</b>: found.' : !S.f.knowPool ? '"Oil that the Moon keeps in her well"... where could that be? Someone in Ashby might know the old stories.' : !S.f.wolfGone ? 'The Moon\'s well is the <b>Moon Pool</b>, deep in the Darkwood. A grey wolf guards the path.' + (S.f.fedBeggar ? ' Odo\'s wolfsbane might help.' : '') : !S.f.riddle ? 'The <b>Moon Pool</b>: the Lady will want her riddle answered.' : 'The <b>Moon Pool</b>: I have the Lady\'s leave. I need a <b>rope</b> to climb down and a <b>flask</b> for the oil.', oil]);
  L.push([wick ? '<b>Starlight wick</b>: found.' : !S.f.knowNan ? '"A thread that no living hand may sell"... a spinner, perhaps? Ask around.' : !S.f.nanAsked ? '<b>Nan Gethin</b> spins starlight thread, across Gethin\'s Ford. Wat the ferryman takes a penny.' : 'Nan Gethin lost her <b>spindle</b> in the river. Where would a spindle wash up?', wick]);
  L.push([flint ? '<b>Sunstone flint</b>: found.' : !S.f.knowIvo ? '"Fire that sleeps in the heart of stone"... Brannoc the smith knows stone and fire.' : '<b>Brother Ivo</b> keeps a sunstone, in his cave up the Crag Road.' + (S.f.bandit ? '' : ' A bandit waits on the road.'), flint]);
  if (oil && wick && flint && !S.f.lit) L.push([S.f.warden ? 'Climb the Grey Tower and light the Lantern.' : 'Bring all three to the <b>Grey Tower</b>, west of the crossroads.', false]);
  if (S.f.lit) L.push(['The Lantern burns again. Look for any Chronicle pages you missed.', S.pages.length === 7]);
  return L;
}
function journal() {
  const L = leads();
  const o = overlay(`<div class="who">Wren's Journal</div><div class="leads">${L.map(([t, d]) => `<div class="lead ${d ? 'done' : ''}">${d ? '✔' : '•'} ${t}</div>`).join('')}</div>
    <div class="who sm">Chronicle pages · ${S.pages.length} of 7</div><div class="pages">${PAGES.map((pg, i) => S.pages.includes(i) ? `<button data-p="${i}">📜 ${pg.t}</button>` : '<button disabled>📜 ???</button>').join('')}</div>
    <div class="small">Honour: ${S.score}</div><button class="cancel">Close</button>`);
  o.querySelector('.cancel').onclick = closeOverlay;
  o.querySelectorAll('[data-p]').forEach(b => b.onclick = async () => { await readPage(+b.dataset.p); journal(); });
}
function openMap() {
  if (!S.visited.includes('crossroads')) return toast('You haven\'t left the castle yet.');
  if (S.scene === 'towertop' && !S.f.lit) return toast('Not now. The Lantern is waiting.');
  const here = { hall: 'courtyard', tavern: 'village', towertop: 'tower' }[S.scene] || S.scene;
  const o = overlay(`<div class="mapwrap"><svg viewBox="0 0 400 250" id="mapsvg">${mapArt(S.visited, here)}${Object.entries(MAP_POS).filter(([k]) => S.visited.includes(k)).map(([k, [x, y]]) => `<circle class="mapnode" data-k="${k}" cx="${x}" cy="${y}" r="16" fill="transparent"/>`).join('')}</svg><button class="cancel">Close map</button></div>`, true);
  o.querySelector('.cancel').onclick = closeOverlay;
  o.querySelectorAll('.mapnode').forEach(n => n.onclick = () => { closeOverlay(); const k = n.dataset.k; if (k !== S.scene) travel(k); });
}
function menu() {
  const o = overlay(`<div class="who">Menu</div><div class="opts">
    <button id="m-music">Music: ${SND.musicOn ? 'on' : 'off'}</button>
    <button id="m-sound">Sound effects: ${SND.sfxOn ? 'on' : 'off'}</button>
    <button id="m-voices">Character voices: ${SND.voicesOn ? 'on' : 'off'}</button>
    <button id="m-hints">${document.body.classList.contains('showhs') ? 'Hide' : 'Show'} tappable spots</button>
    <button id="m-help">How to play</button>
    <button id="m-share">Share the game with a friend</button>
    <button id="m-new">Start a new game</button>
    <button id="m-about">About</button></div><button class="cancel">Close</button>`);
  o.querySelector('.cancel').onclick = closeOverlay;
  $('m-music').onclick = () => { SND.setMusic(!SND.musicOn); menu(); };
  $('m-sound').onclick = () => { SND.setSfx(!SND.sfxOn); menu(); };
  $('m-voices').onclick = () => { SND.setVoices(!SND.voicesOn); menu(); };
  $('m-hints').onclick = () => { document.body.classList.toggle('showhs'); localStorage.setItem('wenlow-hs', document.body.classList.contains('showhs') ? '1' : '0'); closeOverlay(); };
  $('m-help').onclick = () => { closeOverlay(); help(); };
  $('m-share').onclick = () => { closeOverlay(); shareGame(); };
  $('m-new').onclick = async () => { closeOverlay(); const a = await ask(null, 'Start over from the very beginning? Your current adventure will be lost.', ['Yes, start over', 'No, keep playing']); if (a === 0) { localStorage.removeItem(SAVE_KEY); S = newState(); newGame(true); } };
  $('m-about').onclick = () => { closeOverlay(); tell('<b>The Lantern of Wenlow</b>, Chapter One of <i>The Wenlow Chronicles</i>. An original adventure in the spirit of old-school quest games. Story, characters, art and music were all made new for this game. Your progress saves automatically on this device.'); };
}
function help() {
  overlay(`<div class="who">How to play</div><div class="say">• <b>Tap the ground</b> to walk.<br>• <b>Tap people</b> to talk, <b>tap things</b> to pick them up or use them.<br>• <b>Press and hold</b> anything to just look at it.<br>• <b>Tap an item</b> in your pack, then tap something in the scene to use it there.<br>• 📖 <b>Journal</b>: your current leads and the Chronicle pages you've found.<br>• 🗺️ <b>Map</b>: travel quickly to places you've visited.<br>• <b>Fights</b>: watch the red arrows, guard HIGH or LOW, then STRIKE.<br><br>Your game saves itself automatically. We count how many players reach each part of the story, with no names or personal details.</div><button class="cancel">Got it</button>`).querySelector('.cancel').onclick = closeOverlay;
}
// ---------- "I want Part 2" vote: one tap, no personal details, only a running total is kept ----------
const VOTE_URL = 'https://script.google.com/macros/s/AKfycbydwkJC907NzN2lLlfJc_TbmKuEnkM1aOgBob1lkewuUHljjS08_96vEWlpqJgkuwnNsQ/exec';
const VOTE_KEY = 'wenlow-part2-vote';
function voteButton() {
  return localStorage.getItem(VOTE_KEY) ? '<button id="vote" disabled>✅ You asked for Part 2. Thank you!</button>' + followLink() + emailBox() : '<button id="vote" class="gold">⭐ Yes, I want Part 2!</button>';
}
// After voting: itch emails its followers when we release, so this is how voters hear about Part 2 (itch holds the details, not us).
function followLink() {
  return '<a class="follow" href="https://wenlowgames.itch.io" target="_blank" rel="noopener">🔔 Want to know when it\'s out? Follow Wenlow Games on itch.io</a>';
}
// Optional email sign-up (16 Dec 2026): for players with no itch account. The address is kept only in our
// private list (the same Apps Script as the votes) and used once, to say Chapter Two is out.
const EMAIL_KEY = 'wenlow-part2-email';
function emailBox() {
  if (localStorage.getItem(EMAIL_KEY)) return '<div class="mail done">📧 We\'ll email you when Chapter Two is out.</div>';
  return '<form class="mail" id="mailForm" novalidate><label for="mailIn">📧 Or get one email when Chapter Two is out:</label>'
    + '<div class="mailrow"><input id="mailIn" type="email" inputmode="email" autocomplete="email" maxlength="200" placeholder="your@email.com"><button type="submit" id="mailGo">Tell me</button></div>'
    + '<small>One email, only about Chapter Two. Never shared or sold. Reply STOP any time to be removed.</small></form>';
}
function wireEmail() {
  const f = $('mailForm'); if (!f) return;
  f.onsubmit = (e) => {
    e.preventDefault();
    const inp = $('mailIn'), go = $('mailGo'), email = inp.value.trim();
    if (!/^[^\s@<>"',;]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email)) { toast('That email doesn\'t look quite right.'); inp.focus(); return; }
    go.disabled = true; go.textContent = 'Sending...';
    const h = location.hostname, src = /itch\.(zone|io)$/.test(h) ? 'itch' : /github\.io$/.test(h) ? 'gh' : 'other';
    fetch(VOTE_URL, { method: 'POST', mode: 'no-cors', cache: 'no-store', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ email, s: src }) })
      .then(() => { localStorage.setItem(EMAIL_KEY, new Date().toISOString().slice(0, 10)); f.outerHTML = '<div class="mail done">✅ Thanks! We\'ll email you when Chapter Two is out.</div>'; SND.sfx('page'); })
      .catch(() => { go.disabled = false; go.textContent = 'Tell me'; toast('No signal just now. Try again when you are online.'); });
  };
}
// ---------- anonymous progress count: how many players reach each step (no names, no ids, only running totals) ----------
// Each step is counted once per device. Players who already had a save when this was added are counted apart ("old").
const STEPS_KEY = 'wenlow-steps';
let steps = null, stepsBusy = false;
function trackSrc() { // only the two live copies count; tests, previews and local copies send nothing
  if (FAST) return '';
  const h = location.hostname;
  return /itch\.(zone|io)$/.test(h) ? 'itch' : h === 'froghaul.github.io' ? 'gh' : '';
}
function stepsReached() {
  const items = ['oil', 'wick', 'flint'].filter(k => k in S.scored).length;
  return [['quest', S.f.quest], ['out', S.visited.includes('crossroads')], ['item1', items > 0], ['item2', items > 1], ['item3', items > 2],
    ['tower', S.visited.includes('tower')], ['warden', S.f.warden], ['end', S.f.lit && S.f.ending]].filter(x => x[1]).map(x => x[0]);
}
function trackProgress(started) {
  const src = trackSrc();
  if (!src || stepsBusy) return;
  if (!steps) { try { steps = JSON.parse(localStorage.getItem(STEPS_KEY)); } catch (e) { } }
  if (!steps || !Array.isArray(steps.sent)) steps = { g: started ? 'new' : 'old', sent: [] };
  const due = (steps.g === 'new' ? ['start'] : []).concat(stepsReached()).filter(k => !steps.sent.includes(k));
  if (!due.length) return;
  stepsBusy = true;
  fetch(`${VOTE_URL}?p=${due.join(',')}&g=${steps.g}&s=${src}`, { mode: 'no-cors', cache: 'no-store', keepalive: true })
    .then(() => { steps.sent.push(...due); try { localStorage.setItem(STEPS_KEY, JSON.stringify(steps)); } catch (e) { } stepsBusy = false; trackProgress(); })
    .catch(() => { stepsBusy = false; }); // offline: it goes with the next step instead
}
function votePart2() {
  const b = $('vote');
  if (!b || b.disabled) return;
  b.disabled = true; b.textContent = 'Sending...';
  const h = location.hostname, src = /itch\.(zone|io)$/.test(h) ? 'itch' : /github\.io$/.test(h) ? 'gh' : 'other';
  fetch(`${VOTE_URL}?v=yes&s=${src}`, { mode: 'no-cors', cache: 'no-store' })
    .then(() => { localStorage.setItem(VOTE_KEY, new Date().toISOString().slice(0, 10)); b.textContent = '✅ Thank you! Your vote is in.'; b.insertAdjacentHTML('afterend', followLink() + emailBox()); wireEmail(); SND.sfx('page'); })
    .catch(() => { b.disabled = false; b.textContent = '⭐ Yes, I want Part 2!'; toast('No signal just now. Try again when you are online.'); });
}

function shareGame(won) {
  const url = /itch\.(zone|io)$/.test(location.hostname) ? 'https://wenlowgames.itch.io/lantern-of-wenlow' : 'https://froghaul.github.io/lantern-of-wenlow/';
  const text = won ? `I relit the Lantern of Dawn in The Lantern of Wenlow (honour ${S.score}, ${S.pages.length}/7 Chronicle pages). Free to play on your phone:` : 'The Lantern of Wenlow: a free old-school quest adventure you can play on your phone:';
  if (navigator.share) navigator.share({ title: 'The Lantern of Wenlow', text, url }).catch(() => { });
  else if (navigator.clipboard) navigator.clipboard.writeText(`${text} ${url}`).then(() => toast('Link copied. Paste it to a friend!'), () => toast(url));
  else toast(url);
}

// ---------- cutscenes & title ----------
async function cine(steps, opts = {}) {
  const c = $('cine'); c.hidden = false; c.classList.remove('title');
  let skipped = false;
  $('skipBtn').hidden = !opts.skippable;
  $('skipBtn').onclick = (e) => { e.stopPropagation(); skipped = true; advance(); };
  if (opts.theme) SND.theme(opts.theme);
  for (const st of steps) {
    if (skipped) break;
    if (st.theme) SND.theme(st.theme);
    $('cineArt').style.opacity = 0; await sleep(400);
    $('cineArt').innerHTML = `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid ${innerWidth / innerHeight > 1.3 ? 'slice' : 'meet'}">${st.art()}</svg>`;
    if (st.sfx) setTimeout(() => SND.sfx(st.sfx), st.sfxAt || 0);
    $('cineArt').style.opacity = 1; $('cineCap').className = st.big ? 'big' : '';
    await sleep(st.pause || 300);
    if (skipped) break;
    await typeInto($('cineCap'), st.text || '', null);
    if (skipped) break;
    $('cineMore').hidden = false; await waitTap(); $('cineMore').hidden = true;
  }
  $('cineCap').innerHTML = ''; c.hidden = true; $('cineArt').innerHTML = '';
}
async function prologue() {
  await cine([
    { art: PRO.lantern, theme: 'epic', text: 'For a hundred years, the Lantern of Dawn has burned above the realm of Wenlow.' },
    { art: PRO.arrives, text: 'On Midsummer night, something climbed the Grey Tower.', pause: 1200 },
    { art: PRO.snuffed, sfx: 'whoosh', sfxAt: 300, text: '...and put out the light.', pause: 1800 },
    { art: PRO.feast, sfx: 'thud', sfxAt: 2550, text: 'In the Great Hall, at the height of the feast, King Aldren fell where he sat, and did not wake.', pause: 3600 },
    { art: PRO.black, text: 'That same morning, the King had knighted the youngest squire in Wenlow.' },
    { art: PRO.wren, text: 'You.' },
    { art: PRO.black, text: '<span class="ctitle">The Lantern of Wenlow</span><br><span class="csub">The Wenlow Chronicles · Chapter One</span>', big: true },
    { art: PRO.black, text: 'Three days later...' },
  ], { skippable: true });
}
async function titleScreen() {
  const c = $('cine'); c.hidden = false; c.classList.add('title');
  $('cineArt').style.opacity = 1;
  $('cineArt').innerHTML = `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice">${titleArt()}</svg>`;
  $('skipBtn').hidden = true; $('cineMore').hidden = true;
  const saved = load();
  $('cineCap').className = 'titlecap';
  $('cineCap').innerHTML = `<div class="ttl">The Lantern<br>of Wenlow</div><div class="tsub">The Wenlow Chronicles · Chapter One</div><div class="tbtns">${saved && saved.f && saved.f.quest ? '<button id="t-cont">Continue</button><button id="t-new" class="sec">New game</button>' : '<button id="t-new">Begin</button>'}</div><div class="thint">🔊 Best with sound on</div>`;
  const choice = await new Promise(res => { if ($('t-cont')) $('t-cont').onclick = () => res('cont'); $('t-new').onclick = () => res('new'); });
  SND.init(); immersive();
  c.classList.remove('title'); $('cineCap').innerHTML = ''; $('cineCap').className = '';
  c.hidden = true; $('cineArt').innerHTML = '';
  return choice;
}
async function immersive() {
  if (FAST) return;
  const touch = matchMedia('(pointer:coarse)').matches, standalone = matchMedia('(display-mode: standalone)').matches;
  try { if (touch && !standalone && document.documentElement.requestFullscreen && !document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { }
  try { if (touch && screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (e) { }
}
async function newGame(skipTitle) {
  S = newState(); trackProgress(true); $('scene').innerHTML = ''; $('sceneBg').innerHTML = '';
  await prologue();
  S.scene = 'hall'; S.visited = ['hall']; render(); music();
  $('fade').classList.remove('on');
  await openingScene();
  save();
}

// ---------- rendering ----------
function sceneHot() { return SCENES[S.scene].hot.filter(h => !h.when || h.when()); }
function render() {
  const hs = sceneHot().map((h, i) => `<rect class="hs${h.exit ? ' exit' : ''}" data-i="${i}" x="${h.box[0]}" y="${h.box[1]}" width="${h.box[2]}" height="${h.box[3]}" rx="6"/>`).join('');
  const art = ART[S.scene](S.f);
  $('scene').innerHTML = `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid meet">${art}<g id="knight"></g>${hs}</svg>`;
  $('sceneBg').innerHTML = `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice">${art.replace(/<animate(Transform)?[^>]*\/>/g, '').replace(/ id="[^"]*"/g, '')}</svg>`;
  $('place').textContent = PLACE_NAMES[S.scene];
  if (K.scene !== S.scene) { placeKnight(K.scene); K.scene = S.scene; }
  drawKnight();
  refresh();
}
function refresh() {
  $('coins').textContent = S.coins;
  $('mapBtn').classList.toggle('dim', !S.visited.includes('crossroads'));
  const bag = $('bag');
  bag.innerHTML = S.inv.length ? '' : '<span class="empty">Your pack is empty</span>';
  S.inv.forEach(id => {
    const b = document.createElement('button'); b.className = 'item' + (S.sel === id ? ' sel' : ''); b.innerHTML = `<span>${ITEMS[id].icon}</span><small>${ITEMS[id].name}</small>`;
    b.onclick = () => { SND.sfx('tap'); if (S.sel === id) { S.sel = null; narrate(`<b>${ITEMS[id].name}</b>: ${ITEMS[id].desc}`); } else { S.sel = id; narrate(`Use the <b>${ITEMS[id].name.toLowerCase()}</b>... tap where.`); } refresh(); };
    bag.appendChild(b);
  });
  const sb = $('selBadge');
  if (S.sel) { sb.hidden = false; sb.innerHTML = `${ITEMS[S.sel].icon} Use ${ITEMS[S.sel].name.toLowerCase()} on… <b>✕</b>`; } else sb.hidden = true;
}
const FAILS = ['That doesn\'t seem to help.', 'You wave the {i} at the {t}. Nothing happens. You feel slightly silly.', 'Not even the bravest knight would try that twice.', 'You can\'t see how the {i} would help with the {t}.', 'Hmm. No.'];
function failLine(it, h) { return FAILS[Math.floor(Math.random() * FAILS.length)].replace('{i}', ITEMS[it].name.toLowerCase()).replace('{t}', h.name.toLowerCase()); }
function showLabel(h, x, y) {
  const l = $('label'); l.textContent = h.name; l.style.left = x + 'px'; l.style.top = y + 'px';
  l.classList.remove('on'); void l.offsetWidth; l.classList.add('on');
}
function tapHot(h, x, y) {
  SND.sfx('tap'); clearDlg();
  if (x !== undefined) showLabel(h, x, y);
  const it = S.sel;
  walkTo(standFor(h), () => { faceToward(h); act(h, it); });
}
async function act(h, it) {
  if (it) {
    S.sel = null; refresh();
    const fn = h.use && h.use[it];
    if (fn) await fn(); else narrate(failLine(it, h));
    save(); return;
  }
  if (h.tap) await h.tap();
  else if (h.talk) await h.talk();
  else if (h.take) await h.take();
  else if (h.go) await h.go();
  else narrate(val(h.look));
  refresh(); save();
}
function noiseTexture() {
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = 160; const x = cv.getContext('2d'); const im = x.createImageData(160, 160);
    for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    x.putImageData(im, 0, 0); $('grain').style.backgroundImage = `url(${cv.toDataURL()})`;
  } catch (e) { }
}

// ---------- start-up ----------
window.addEventListener('DOMContentLoaded', async () => {
  if (localStorage.getItem('wenlow-hs') === '1') document.body.classList.add('showhs');
  noiseTexture();
  // taps on the scene: hotspots, ground, long-press to look
  let press = null, suppress = false;
  $('scene').addEventListener('pointerdown', (e) => {
    suppress = false; const t = e.target.closest('.hs'); if (!t) return;
    const h = sceneHot()[+t.dataset.i]; if (!h || !h.look) return;
    press = setTimeout(() => { suppress = true; SND.sfx('tap'); narrate(`<b>${h.name}</b>: ${val(h.look)}`); }, 480);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => $('scene').addEventListener(ev, () => clearTimeout(press)));
  $('scene').addEventListener('click', (e) => {
    if (suppress) { suppress = false; return; }
    if (travelling || D.busy) return;
    const stageBox = $('stage').getBoundingClientRect();
    const t = e.target.closest('.hs');
    if (t) { const h = sceneHot()[+t.dataset.i]; if (h) tapHot(h, e.clientX - stageBox.left, e.clientY - stageBox.top); return; }
    const svg = $('scene').querySelector('svg'); if (!svg) return;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const q = pt.matrixTransform(svg.getScreenCTM().inverse());
    clearDlg(); walkTo([q.x, q.y]);
  });
  $('dlg').addEventListener('click', advance);
  $('catcher').addEventListener('click', advance);
  $('cine').addEventListener('click', (e) => { if (!$('cine').classList.contains('title')) advance(); });
  $('selBadge').onclick = () => { S.sel = null; refresh(); clearDlg(); };
  $('menuBtn').onclick = menu; $('journalBtn').onclick = journal; $('mapBtn').onclick = openMap;
  window.addEventListener('contextmenu', e => e.preventDefault());
  if ('serviceWorker' in navigator && !FAST) navigator.serviceWorker.register('sw.js').catch(() => { });

  S = load() || newState();
  const choice = await titleScreen();
  if (choice === 'cont' && S.f.quest) {
    if (S.f.ending && !S.f.lit) S.f.ending = 0;
    render(); music(); $('fade').classList.remove('on'); narrate(val(SCENES[S.scene].enter) || '');
    if (!S.visited.includes(S.scene)) S.visited.push(S.scene);
    trackProgress();
  } else { localStorage.removeItem(SAVE_KEY); await newGame(true); }
  if (matchMedia('(orientation: portrait)').matches && matchMedia('(pointer:coarse)').matches) setTimeout(() => toast('📱 Tip: turn your phone sideways for the full picture.', 4000), 1500);
});
