// Données — format demandé (« besoin - … », « intervention - … »)
const DATA = {
  physio: [
    'besoin - survie','besoin - confort',
    'intervention - évaluer et assurer le bien-être physique de la personne',
    'intervention - aider à adopter de saines habitudes de vie',
    'intervention - évaluer les conditions sanitaires du milieu de vie',
    'intervention - évaluer si les apports nutritionnels de base sont comblés'
  ],
  securite: [
    'besoin - perception du danger','besoin - environnement immédiat sûr','besoin - accès aux recours juridiques et économiques',
    'intervention - favoriser l’indépendance domestique (logement adapté, équipement d’appoint, etc.)',
    'intervention - faire de la prévention pour éviter les chutes (aînés), les intoxications (jeunes enfants), etc.',
    'intervention - dépister la violence (familiale, scolaire, etc.)',
    'intervention - aider à obtenir de l’aide juridique ou financière'
  ],
  amour: [
    'besoin - relations sociales significatives','besoin - intimité et liens affectifs','besoin - affiliations et amitiés',
    'intervention - déterminer l’incidence d’une perte sur la personne',
    'intervention - l’inciter à adopter des relations sociales significatives',
    'intervention - offrir un soutien relativement aux besoins d’intimité et de sexualité',
    'intervention - faciliter les transitions'
  ],
  estime: [
    'besoin - rôles sociaux','besoin - reconnaissance par les pairs','besoin - perception de la maîtrise de sa vie','besoin - conscience de soi',
    'intervention - aider la personne à trouver des sources de valorisation. Favoriser le maintien des rôles importants selon la personne',
    'intervention - encourager le souci de l’apparence physique',
    'intervention - encourager la personne à participer au processus de prise de décisions et à être autonome',
    'intervention - souligner les forces de la personne'
  ],
  realisation: [
    'besoin - recherche d’un sens à la vie et à la mort','besoin - créativité','besoin - ouverture',
    'intervention - favoriser l’introspection sur les valeurs et les réalisations de la personne',
    'intervention - encourager la personne à verbaliser ses expériences passées et ses perspectives',
    'intervention - l’aider à prendre des décisions'
  ]
};

const bank = document.getElementById('cards');
const cols = Array.from(document.querySelectorAll('.col'));

function shuffle(arr){ for(let i=arr.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]];} return arr; }

function buildCards(){
  bank.innerHTML='';
  const tuples=[];
  Object.entries(DATA).forEach(([cat,items])=>items.forEach(txt=>tuples.push({txt,cat})));
  shuffle(tuples).forEach(({txt,cat},idx)=>{
    const el=document.createElement('div');
    el.className='card'; el.textContent=txt; el.draggable=true; el.dataset.cat=cat; el.id='card_'+idx; bank.appendChild(el);
  });
  wireCards();
}

// HTML5 Drag & Drop (desktop)
function wireCards(){
  document.querySelectorAll('.card').forEach(c=>{
    c.addEventListener('dragstart',e=>{ c.classList.add('dragging'); e.dataTransfer.setData('text/plain', c.id); });
    c.addEventListener('dragend',()=>c.classList.remove('dragging'));
  });
}

function allowDrop(e){ e.preventDefault(); e.currentTarget.querySelector('.drop').classList.add('hover'); }
function leaveDrop(e){ e.currentTarget.querySelector('.drop').classList.remove('hover'); }
function handleDrop(e){
  e.preventDefault();
  const col=e.currentTarget; const body=col.querySelector('.drop');
  const cardId=e.dataTransfer.getData('text/plain'); const card=document.getElementById(cardId);
  if(!card) return;
  body.classList.remove('hover');
  placeCard(card, col);
}

function placeCard(card, col){
  const body = col.querySelector('.drop');
  if(card.dataset.cat===col.dataset.cat){
    body.appendChild(card); body.classList.add('correct'); card.classList.add('correct');
    setTimeout(()=>body.classList.remove('correct'),280);
    if(navigator.vibrate) navigator.vibrate(10);
  } else {
    body.classList.add('wrong'); card.classList.add('wrong');
    setTimeout(()=>{ body.classList.remove('wrong'); card.classList.remove('wrong'); }, 420);
  }
}

// Tap-to-place (mobile/tablettes quand DnD est limité)
let selectedCard = null;
function selectCard(c){
  if(selectedCard){ selectedCard.classList.remove('selected'); }
  if(selectedCard===c){ selectedCard=null; return; }
  selectedCard=c; c.classList.add('selected');
  setTimeout(()=>{ if(selectedCard===c){ c.classList.remove('selected'); selectedCard=null; } }, 10000);
}

function wireTapToPlace(){
  document.addEventListener('click', (e)=>{
    const c = e.target.closest('.card');
    const col = e.target.closest('.col');
    if(c && bank.contains(c)){
      selectCard(c);
      return;
    }
    if(col && selectedCard){
      placeCard(selectedCard, col);
      selectedCard.classList.remove('selected');
      selectedCard=null;
    }
  });
}

cols.forEach(col=>{
  col.addEventListener('dragover',allowDrop);
  col.addEventListener('dragleave',leaveDrop);
  col.addEventListener('drop',handleDrop);
});

// RESET & SHUFFLE
function resetAll(){
  document.querySelectorAll('.drop').forEach(b=>{ b.innerHTML=''; b.classList.remove('correct','wrong','hover'); });
  buildCards();
}

document.getElementById('resetBtn').addEventListener('click', resetAll);

document.getElementById('shuffleBtn').addEventListener('click', ()=>{
  const loose=[...bank.children]; shuffle(loose).forEach(el=>bank.appendChild(el));
});

buildCards();
wireTapToPlace();
