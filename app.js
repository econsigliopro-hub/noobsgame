
/* Les Vrais Noobs - PRO PAGES
 * Animations courtes, logo watermark, pages, mini-jeux, Purple avec deck + shuffle + flip
 */
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

const pages = {
  splash: $('#page-splash'),
  players: $('#page-players'),
  intensity: $('#page-intensity'),
  games: $('#page-games'),
  board: $('#page-board'),
};
const topbar = $('#topbar');
const titleEl = $('#topbar-title');
const backBtn = $('#btn-back');
const themeSelect = $('#theme-select');
const soundBtn = $('#btn-sound');

const state = {
  players: [],
  intensity: 'soft',
  game: null,
  score: 0,
  sound: true,
  history: [],
};

// --- SFX (tiny beeps via WebAudio) ---
let audioCtx;
function beep(freq=660, dur=0.08){
  if(!state.sound) return;
  audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)();
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.connect(g); g.connect(audioCtx.destination);
  o.type = 'square'; o.frequency.value = freq;
  g.gain.value = 0.04;
  o.start(); setTimeout(()=>{o.stop()}, dur*1000);
}

// --- Navigation & pages ---
const navStack = [];
function showPage(id, opts={}){
  Object.values(pages).forEach(p=>p.classList.add('hidden'));
  pages[id].classList.remove('hidden');
  topbar.classList.toggle('hidden', id==='splash');
  titleEl.textContent = opts.title || "Les Vrais Noobs";
  if(!opts.replace){ navStack.push(id); }
}
backBtn.addEventListener('click', ()=>{
  navStack.pop(); // current
  const prev = navStack.pop() || 'players';
  showPage(prev, {replace:true});
});

// Splash → Players
setTimeout(()=>{
  showPage('players', {title:"Joueurs"});
}, 2000);

// Theme
themeSelect.addEventListener('change', e=>{
  document.body.className = 'theme-' + e.target.value;
});

// Sound
soundBtn.addEventListener('click', ()=>{
  state.sound = !state.sound;
  soundBtn.textContent = state.sound ? '🔊' : '🔇';
  beep(880, .05);
});

// Players
const playerForm = $('#player-form');
const playerName = $('#player-name');
const playerEmoji = $('#player-emoji');
const playersList = $('#players-list');
$('#btn-players-next').addEventListener('click', ()=>{
  if(state.players.length<2){ alert("Ajoute au moins 2 joueurs."); return; }
  showPage('intensity', {title:"Intensité"});
});
playerForm.addEventListener('submit', e=>{
  e.preventDefault();
  const name = playerName.value.trim();
  if(!name) return;
  const emoji = playerEmoji.value;
  state.players.push({name, emoji, score:0, sips:0});
  playerName.value='';
  renderPlayers();
  beep(760,.05);
});
function renderPlayers(){
  playersList.innerHTML = '';
  state.players.forEach((p, i)=>{
    const div = document.createElement('div');
    div.className='chip';
    div.innerHTML = `<span>${p.emoji}</span> <strong>${p.name}</strong> <button class="rm" title="Retirer" data-i="${i}">×</button>`;
    playersList.appendChild(div);
  });
  playersList.querySelectorAll('.rm').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const i = +e.currentTarget.dataset.i;
      state.players.splice(i,1);
      renderPlayers();
    });
  });
}

// Intensity
$$('#page-intensity .card-select').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    state.intensity = btn.dataset.intensity;
    beep(660,.05);
    showPage('games', {title:"Mini‑jeux"});
  });
});

// Games selection
$$('#page-games .tile').forEach(tile=>{
  tile.addEventListener('click', ()=>{
    const game = tile.dataset.game;
    state.game = game;
    startGame(game);
  });
});

// Board setup
const board = $('#game-container');
const scoreVal = $('#score-val');
$('#btn-home').addEventListener('click', ()=>{
  showPage('players', {title:"Joueurs"});
});
function setBadges(){
  $('#current-mode').textContent = "Jeu : " + labelGame(state.game);
  $('#current-intensity').textContent = "Intensité : " + labelIntensity(state.intensity);
  $('#score-val').textContent = state.score;
}
function labelIntensity(k){ return {soft:'Soft', hot:'Hot', ultra:'Ultra Spicy'}[k]||k; }
function labelGame(k){
  return {
    'truth-dare':'Action/Vérité',
    'purple':'Purple',
    'rps':'Pierre‑Feuille‑Ciseaux',
    'whocould':'Qui pourrait…',
    'quiz':'Quiz équipe',
    'bottle':'Bouteille',
  }[k]||k;
}

function startGame(game){
  showPage('board', {title: labelGame(game)});
  setBadges();
  board.innerHTML = '';
  switch(game){
    case 'truth-dare': mountTruthDare(); break;
    case 'purple': mountPurple(); break;
    case 'rps': mountRPS(); break;
    case 'whocould': mountWhoCould(); break;
    case 'quiz': mountQuiz(); break;
    case 'bottle': mountBottle(); break;
  }
}

/* ---------- Mini-jeu: Action/Vérité ---------- */
const TD_DECK = {
  soft: {
    action: [
      "Fais un compliment original à {p}.",
      "Danse 5 secondes sans musique.",
      "Fais rire la table en 10 mots.",
      "Prends un selfie collectif.",
      "Imite une pub célèbre.",
      "Envoie un emoji mystère à un contact au hasard.",
    ],
    verite: [
      "Quel est ton guilty pleasure inavouable ?",
      "Quel est ton plus grand fou rire récent ?",
      "Qui dans la pièce te connaît le mieux ?",
      "Quelle habitude bête tu adores ?",
      "Ton crush de cinéma ?",
      "Dernière fois où tu as triché à un jeu ?",
    ]
  },
  hot: {
    action: [
      "Regarde {p} dans les yeux et dis « oops 😏 »",
      "Fais un wink + pose modèle.",
      "Chuchote un secret (inoffensif) à {p}.",
      "Donne un high‑five à toute la table.",
      "Fais un mini roast gentil à {p}.",
      "Mets une story « soirée 🔥 » (sans visage si tu veux).",
    ],
    verite: [
      "Quel est ton type idéal (3 mots) ?",
      "Ton DM le plus gênant reçu ?",
      "Ton moment le plus awkward en date ?",
      "As‑tu déjà stalké un profil ?",
      "Quelle musique te met en mode séduction ?",
      "Première impression sur {p} ?",
    ]
  },
  ultra: {
    action: [
      "Fais ton meilleur « slow‑mo model walk ».",
      "Laisse {p} choisir ta prochaine réaction (emoji) pendant 1 tour.",
      "Parle avec ta voix la plus suave pendant 10s.",
      "Fais un toast théâtral à la table.",
      "Montre un mème honteux que tu adores.",
      "Invente un surnom épique pour {p}.",
    ],
    verite: [
      "Ton crush secret (pas la table) : une initiale ?",
      "Quel message as‑tu regretté envoyer ?",
      "Quelle est ta red flag la plus soft ?",
      "Ton scénario de soirée parfaite ?",
      "Le truc le plus audacieux que tu aies fait ?",
      "Qui gagnerait « Roi/Reine de la soirée » ici ?",
    ]
  }
};
function mountTruthDare(){
  const wrap = document.createElement('div');
  wrap.style.display='flex'; wrap.style.flexDirection='column'; wrap.style.alignItems='center'; wrap.style.gap='12px'; wrap.style.width='100%';
  const controls = document.createElement('div');
  controls.className='board-actions';
  const btnT = Object.assign(document.createElement('button'), {className:'btn', textContent:'Vérité'});
  const btnD = Object.assign(document.createElement('button'), {className:'btn', textContent:'Action'});
  controls.append(btnT, btnD);
  const card = createFlipCard();
  wrap.append(controls, card.root);
  board.append(wrap);

  function randPlayer(){ return state.players[Math.floor(Math.random()*state.players.length)]?.name || "quelqu'un"; }

  btnT.onclick = ()=>{
    const q = pickRand(TD_DECK[state.intensity].verite).replace('{p}', randPlayer());
    card.setText(q); card.flip();
    celebrate();
  };
  btnD.onclick = ()=>{
    const q = pickRand(TD_DECK[state.intensity].action).replace('{p}', randPlayer());
    card.setText(q); card.flip();
    celebrate();
  };
}

/* ---------- Mini-jeu: Purple (deck + shuffle + flip) ---------- */
const SUITS = [
  {k:'♠', color:'black', name:'Pique'},
  {k:'♥', color:'red', name:'Cœur'},
  {k:'♦', color:'red', name:'Carreau'},
  {k:'♣', color:'black', name:'Trèfle'},
];
const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

function makeDeck(withJoker=true){
  const deck = [];
  SUITS.forEach(s=>{
    RANKS.forEach(r=> deck.push({rank:r, suit:s.k, color:s.color}));
  });
  if(withJoker) deck.push({rank:'🃏', suit:'', color:'purple'});
  return deck;
}
function mountPurple(){
  let deck = makeDeck(true);
  deck = shuffle(deck);
  const wrap = document.createElement('div');
  wrap.className='deck-area';

  const shuffleArea = document.createElement('div');
  shuffleArea.className = 'shuffle-area';
  shuffleArea.innerHTML = '<div class="shuffle-card"></div><div class="shuffle-card"></div><div class="shuffle-card"></div>';
  const btnShuffle = Object.assign(document.createElement('button'), {className:'btn', textContent:'Mélanger'});
  const btnDraw = Object.assign(document.createElement('button'), {className:'btn primary', textContent:'Tirer & Retourner'});
  const holder = document.createElement('div');

  wrap.append(shuffleArea, btnShuffle, btnDraw, holder);
  board.append(wrap);

  let lastCardEl = null;

  btnShuffle.onclick = ()=>{
    deck = shuffle(makeDeck(true));
    animateShuffle(shuffleArea);
    beep(520,.08);
  };
  btnDraw.onclick = ()=>{
    if(deck.length===0){ deck = shuffle(makeDeck(true)); }
    const c = deck.pop();
    holder.innerHTML='';
    lastCardEl = renderPlayingCard(c);
    holder.appendChild(lastCardEl);
    lastCardEl.classList.add('flipIn');
    setTimeout(()=>{
      // Scoring simple: Rouge=+1, Noir=0, Purple événement
      if(c.color==='red'){ state.score += 1; }
      if(c.color==='purple'){ state.score += 3; }
      scoreVal.textContent = state.score;
      celebrate();
    }, 300);
    beep(700,.06);
  };
}

function renderPlayingCard(card){
  const t = $('#tpl-playing-card').content.firstElementChild.cloneNode(true);
  const cls = card.color==='red'?'red':(card.color==='black'?'black':'purple');
  t.classList.add(cls);
  const tl = t.querySelector('.pcorner.tl');
  const br = t.querySelector('.pcorner.br');
  const pc = t.querySelector('.pcenter');
  const suit = card.suit || '🟣';
  tl.textContent = card.rank + ' ' + suit;
  br.textContent = card.rank + ' ' + suit;
  pc.textContent = card.suit ? card.suit : '🃏';
  t.style.transform = 'rotateY(0)';
  t.animate([{transform:'rotateY(90deg)'},{transform:'rotateY(0)'}], {duration:300, easing:'ease-out'});
  return t;
}
function animateShuffle(area){
  area.animate([{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'translateX(0)'}], {duration:600, easing:'ease-in-out'});
}

/* ---------- Mini-jeu: RPS ---------- */
function mountRPS(){
  const wrap = document.createElement('div');
  wrap.className='deck-area';
  const btns = document.createElement('div');
  btns.className = 'grid-3';
  ['✊','✋','✌️'].forEach(s=>{
    const b = Object.assign(document.createElement('button'), {className:'tile', textContent:s});
    b.onclick = ()=>{
      const cpu = ['✊','✋','✌️'][Math.floor(Math.random()*3)];
      const res = rpsResult(s, cpu);
      boardMessage(`${s} vs ${cpu} → ${res}`);
      if(res==='Gagné') { state.score+=2; scoreVal.textContent=state.score; celebrate(); }
      beep(600,.05);
    };
    btns.appendChild(b);
  });
  wrap.append(btns);
  board.append(wrap);
}
function rpsResult(a,b){
  if(a===b) return 'Égalité';
  if((a==='✊'&&b==='✌️')||(a==='✋'&&b==='✊')||(a==='✌️'&&b==='✋')) return 'Gagné';
  return 'Perdu';
}

/* ---------- Mini-jeu: Who could ---------- */
const WHO_COULD = [
  "Qui pourrait survivre seul sur une île ?",
  "Qui pourrait devenir célèbre par accident ?",
  "Qui pourrait oublier son propre anniversaire ?",
  "Qui pourrait gagner un concours de danse ?",
  "Qui pourrait ouvrir un bar ?",
  "Qui pourrait écrire un livre ?",
];
function mountWhoCould(){
  const wrap = document.createElement('div');
  const q = pickRand(WHO_COULD);
  const card = createFlipCard();
  card.setText(q);
  const voters = document.createElement('div');
  voters.className='chips';
  state.players.forEach((p,i)=>{
    const b = document.createElement('button');
    b.className='chip'; b.textContent = `${p.emoji} ${p.name}`;
    b.onclick = ()=>{ boardMessage(`${p.name} remporte le vote !`); state.score++; scoreVal.textContent=state.score; celebrate(); };
    voters.appendChild(b);
  });
  wrap.append(card.root, voters);
  board.append(wrap);
  setTimeout(()=>card.flip(), 120);
}

/* ---------- Mini-jeu: Quiz ---------- */
const QUIZ = [
  {q:"Combien font 7×8 ?", a:"56"},
  {q:"Capitale de l'Islande ?", a:"Reykjavik"},
  {q:"Symbole chimique de l'or ?", a:"Au"},
  {q:"Plus grand océan ?", a:"Pacifique"},
  {q:"Année du premier iPhone ?", a:"2007"},
];
function mountQuiz(){
  const wrap = document.createElement('div');
  const item = pickRand(QUIZ);
  const card = createFlipCard();
  card.setText(item.q);
  const form = document.createElement('form');
  form.className='row';
  const inp = document.createElement('input'); inp.placeholder='Réponse…';
  const submit = Object.assign(document.createElement('button'), {className:'btn primary', textContent:'Valider'});
  form.append(inp, submit);
  form.onsubmit = (e)=>{
    e.preventDefault();
    const ok = (inp.value||'').trim().toLowerCase() === item.a.toLowerCase();
    boardMessage(ok? 'Bonne réponse 🎉' : `Raté… Rép: ${item.a}`);
    if(ok){ state.score+=2; scoreVal.textContent=state.score; celebrate(); }
    beep(ok?820:360,.07);
  };
  wrap.append(card.root, form);
  board.append(wrap);
  setTimeout(()=>card.flip(), 120);
}

/* ---------- Mini-jeu: Bouteille ---------- */
function mountBottle(){
  const wrap = document.createElement('div');
  wrap.style.display='flex'; wrap.style.flexDirection='column'; wrap.style.alignItems='center'; wrap.style.gap='14px';
  const bottle = document.createElement('div');
  bottle.style.width='120px'; bottle.style.height='120px'; bottle.style.borderRadius='50%'; bottle.style.border='6px solid rgba(255,255,255,.2)';
  bottle.style.display='flex'; bottle.style.alignItems='center'; bottle.style.justifyContent='center';
  bottle.textContent='🍾';
  const btn = Object.assign(document.createElement('button'), {className:'btn primary', textContent:'Tourner'});
  btn.onclick = ()=>{
    bottle.animate([{transform:'rotate(0deg)'},{transform:'rotate(1080deg)'}], {duration:1800, easing:'cubic-bezier(.2,.6,.2,1)'});
    setTimeout(()=>{
      const p = pickRand(state.players);
      boardMessage(`${p?.name || 'Quelqu\'un'} !`);
      celebrate();
    }, 1800);
    beep(700,.05);
  };
  wrap.append(bottle, btn);
  board.append(wrap);
}

/* ---------- Helpers UI ---------- */
function createFlipCard(){
  const root = $('#tpl-card').content.firstElementChild.cloneNode(true);
  const txt = root.querySelector('.card-text');
  return {
    root,
    setText(t){ txt.textContent = t; },
    flip(){ root.classList.add('show'); setTimeout(()=>root.classList.remove('show'), 2000); }
  };
}
function pickRand(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function shuffle(a){
  const arr = a.slice();
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}
function boardMessage(msg){
  const div = document.createElement('div');
  div.className='badge';
  div.textContent = msg;
  board.prepend(div);
  setTimeout(()=>div.remove(), 2000);
}

// Confetti
const confettiCanvas = $('#confetti');
const ctx = confettiCanvas.getContext('2d');
let confetti = [];
function resizeCanvas(){
  confettiCanvas.width = innerWidth; confettiCanvas.height = innerHeight;
}
window.addEventListener('resize', resizeCanvas); resizeCanvas();
function celebrate(){
  for(let i=0;i<80;i++){
    confetti.push({x:Math.random()*innerWidth, y:-10, vx:(Math.random()-0.5)*2, vy: 2+Math.random()*3, r:2+Math.random()*3});
  }
}
function confettiLoop(){
  ctx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);
  ctx.fillStyle = '#fff';
  confetti.forEach(p=>{
    p.x+=p.vx; p.y+=p.vy; p.vy*=1.01;
    ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
  });
  confetti = confetti.filter(p=>p.y<innerHeight+10);
  requestAnimationFrame(confettiLoop);
}
confettiLoop();

// PWA
if('serviceWorker' in navigator){
  window.addEventListener('load', ()=>{
    navigator.serviceWorker.register('sw.js');
  });
}
