const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const statusEl = document.getElementById('status');
const snapBtn = document.getElementById('snap');
const retakeBtn = document.getElementById('retake');
const printBtn = document.getElementById('printBtn');
const moodLabel = document.getElementById('moodLabel');
const cardsEl = document.getElementById('cards');
const helpBtn = document.getElementById('helpBtn');
const helpDialog = document.getElementById('helpDialog');

// Ticket elements
const ticketId = document.getElementById('ticketId');
const ticketTime = document.getElementById('ticketTime');
const ticketImg = document.getElementById('ticketImg');
const ticketMood = document.getElementById('ticketMood');
const ticketMoodAr = document.getElementById('ticketMoodAr');
const ticketList = document.getElementById('ticketList');
const ticketListAr = document.getElementById('ticketListAr');

let lastPhotoDataURL = null;
let lastRecs = [];
let lastMood = null;

// open help
helpBtn.addEventListener('click', () => helpDialog.showModal());

// get camera
async function initCamera(){
  try{
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    video.srcObject = stream;
    statusEl.textContent = 'camera ready';
  }catch(err){
    statusEl.textContent = 'camera blocked. allow access to continue.';
    console.error(err);
  }
}
initCamera();

function setLoading(isLoading){
  if(isLoading){
    snapBtn.classList.add('loading');
    snapBtn.disabled = true;
    retakeBtn.disabled = true;
    printBtn.disabled = true;
  }else{
    snapBtn.classList.remove('loading');
    snapBtn.disabled = false;
    retakeBtn.disabled = false;
  }
}

// --- New Add-On & Mini Menu ---
const SCRUB_ADDON = {
  short: 'Grounds Scrub',
  name: 'Grounds Body Scrub',
  desc: 'upcycled arabica + fine sugar + cold-pressed oils',
};

const BARN_MENU = [
  { name: 'Spanish Latte', vibe: 'comfort', desc: 'sweet & creamy pick-me-up' },
  { name: 'Cappuccino', vibe: 'classic', desc: 'bold espresso + silky foam' },
  { name: 'Iced Caramel Latte', vibe: 'treat', desc: 'chilled caramel smoothness' },
  { name: 'Americano', vibe: 'focus', desc: 'clean espresso over hot water' },
  { name: 'Flat White', vibe: 'smooth', desc: 'velvety microfoam & espresso' },
  { name: 'Mocha', vibe: 'choco', desc: 'espresso with cocoa' },
  { name: 'French Vanilla', vibe: 'sweet', desc: 'vanilla-kissed latte' },
  { name: 'Turkish Coffee', vibe: 'heritage', desc: 'rich & aromatic' },
];

function showMiniMenu(){
  cardsEl.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.className = 'mini-menu';

  const title = document.createElement('h3');
  title.textContent = 'pick a coffee from Barn’s menu';
  wrap.appendChild(title);

  const grid = document.createElement('div');
  grid.className = 'mini-grid';

  BARN_MENU.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'mini-card';
    btn.innerHTML = `<strong>${item.name}</strong><span>${item.vibe}</span>`;
    btn.addEventListener('click', ()=>{
      lastRecs = [
        { name: item.name, desc: item.desc, vibe: item.vibe },
        { name: SCRUB_ADDON.name, desc: SCRUB_ADDON.desc, vibe: 'add-on' }
      ];
      renderConfirmation(item);
      printBtn.disabled = false;
    });
    grid.appendChild(btn);
  });

  wrap.appendChild(grid);
  cardsEl.appendChild(wrap);
}

function renderConfirmation(coffee){
  cardsEl.innerHTML = '';
  const card = document.createElement('article');
  card.className = 'card';

  const tag = document.createElement('span');
  tag.className = 'pill';
  tag.textContent = coffee.vibe || 'pick';

  const h3 = document.createElement('h3');
  h3.textContent = `${coffee.name} + ${SCRUB_ADDON.short}`;

  const p = document.createElement('p');
  p.textContent = 'selection saved — print your ticket or change again';

  const change = document.createElement('button');
  change.className = 'btn ghost';
  change.textContent = 'change coffee';
  change.addEventListener('click', showMiniMenu);

  card.appendChild(tag);
  card.appendChild(h3);
  card.appendChild(p);
  card.appendChild(change);
  cardsEl.appendChild(card);
}

function renderCards(recs){
  cardsEl.innerHTML = '';

  const coffee = (recs && recs.length) ? recs[0] : { 
    name: 'Spanish Latte', 
    desc: 'sweet & creamy pick-me-up', 
    vibe: 'comfort' 
  };

  const scrub = SCRUB_ADDON;

  const card = document.createElement('article');
  card.className = 'card';

  const tag = document.createElement('span');
  tag.className = 'pill';
  tag.textContent = coffee.vibe || 'signature';

  const h3 = document.createElement('h3');
  h3.textContent = `${coffee.name} + ${scrub.short}`;

  const p1 = document.createElement('p');
  p1.textContent = coffee.desc || 'our mood pick';

  const p2 = document.createElement('p');
  p2.className = 'muted';
  p2.textContent = `${scrub.name}: ${scrub.desc}`;

  const actions = document.createElement('div');
  actions.className = 'actions';

  const accept = document.createElement('button');
  accept.className = 'btn primary';
  accept.textContent = 'accept';
  accept.addEventListener('click', ()=>{
    lastRecs = [coffee, { name: scrub.name, desc: scrub.desc, vibe: 'add-on' }];
    statusEl.textContent = 'added — ready to print';
    printBtn.disabled = false;
  });

  const decline = document.createElement('button');
  decline.className = 'btn ghost';
  decline.textContent = 'decline';
  decline.addEventListener('click', showMiniMenu);

  actions.appendChild(accept);
  actions.appendChild(decline);

  card.appendChild(tag);
  card.appendChild(h3);
  card.appendChild(p1);
  card.appendChild(p2);
  card.appendChild(actions);

  cardsEl.appendChild(card);
}

retakeBtn.addEventListener('click', ()=>{
  moodLabel.textContent = '–';
  statusEl.textContent = 'ready when u are';
  cardsEl.innerHTML = '';
  printBtn.disabled = true;
  lastPhotoDataURL = null;
  lastRecs = [];
  lastMood = null;
});

snapBtn.addEventListener('click', async ()=>{
  const ctx = canvas.getContext('2d');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.drawImage(video, 0, 0);
  const dataURL = canvas.toDataURL('image/jpeg');
  lastPhotoDataURL = dataURL;

  setLoading(true);
  statusEl.textContent = 'analyzing face…';

  try{
    const res = await fetch('http://127.0.0.1:5000/detect-mood', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: dataURL })
    });
    const data = await res.json();
    if(!res.ok || data.error){
      throw new Error(data.error || 'server error');
    }
    lastMood = data.emotion || 'unknown';
    lastRecs = data.recommendations || [];
    moodLabel.textContent = lastMood;
    renderCards(lastRecs);
    statusEl.textContent = 'done ✅';
    printBtn.disabled = false;
  }catch(err){
    console.error(err);
    statusEl.textContent = 'error: ' + err.message;
  }finally{
    setLoading(false);
  }
});

const moodMapAr = {
  happy: "سعيد",
  sadness: "حزين",
  sad: "حزين",
  angry: "غاضب",
  fear: "خائف",
  surprise: "مندهش",
  disgust: "مشمئز",
  neutral: "محايد",
  unknown: "غير معروف"
};

function genTicketId(){
  const now = new Date();
  const stamp = now.getFullYear().toString().slice(-2) +
                String(now.getMonth()+1).padStart(2,'0') +
                String(now.getDate()).padStart(2,'0') + "-" +
                String(now.getHours()).padStart(2,'0') +
                String(now.getMinutes()).padStart(2,'0') +
                String(now.getSeconds()).padStart(2,'0');
  const rand = Math.floor(Math.random()*90)+10;
  return stamp + rand;
}

function populateTicket(){
  ticketId.textContent = genTicketId();
  ticketTime.textContent = new Date().toLocaleString();
  ticketImg.src = lastPhotoDataURL || '';
  ticketMood.textContent = lastMood || '—';
  ticketMoodAr.textContent = moodMapAr[lastMood] || '—';
  ticketList.innerHTML = '';
  ticketListAr.innerHTML = '';
  lastRecs.forEach(r => {
    const li = document.createElement('li');
    li.textContent = `${r.name} — ${r.desc}`;
    ticketList.appendChild(li);

    const liAr = document.createElement('li');
    liAr.textContent = `${r.name} — ${r.vibe || ''}`;
    ticketListAr.appendChild(liAr);
  });
}

printBtn.addEventListener('click', ()=>{
  if(!lastPhotoDataURL || !lastRecs.length){
    alert('take a photo first');
    return;
  }
  populateTicket();
  window.print();
});
