const suits = ["hearts","diamonds","clubs","spades"];
const ranks = ["ace","two","three","four","five","six","seven","eight","nine","ten","jack","queen","king"];
const suitSymbols = {hearts:"♥",diamonds:"♦",clubs:"♣",spades:"♠"};
const cards = [];
for (const suit of suits) {
  for (const rank of ranks) cards.push({name:`${rank} of ${suit}`, file:`${rank} of ${suit}.png`, suit, label:`${rank[0].toUpperCase()+rank.slice(1)} of ${suit[0].toUpperCase()+suit.slice(1)}`});
}
cards.push({name:"joker 1",file:"Joker 1.png",suit:"jokers",label:"joker 1"});
cards.push({name:"joker 2",file:"Joker 2.png",suit:"jokers",label:"joker 2"});

const grid = document.getElementById("cardGrid");
const visibleCount = document.getElementById("visibleCount");
const viewer = document.getElementById("viewer");
const largeCard = document.getElementById("largeCard");
const largeCardWrap = document.getElementById("largeCardWrap");
const cardTitle = document.getElementById("cardTitle");
const cardPosition = document.getElementById("cardPosition");
const music = document.getElementById("backgroundMusic");
let activeFilter = "all", suitRows = false, currentIndex = 0, zoom = 1, showingBack = false, started = false, soundOn = true;

function playSound(id) {
  if (!soundOn) return;
  const audio = document.getElementById(id);
  if (!audio || !audio.getAttribute("src")) return;
  audio.currentTime = 0;
  audio.play().catch(()=>{});
}
function cardPath(card){ return `assets/cards/${card.file}`; }
function backPath(){ return "assets/cards/card back.png"; }

function makeCard(card,index) {
  const button = document.createElement("button");
  button.className = "playing-card";
  button.type = "button";
  button.setAttribute("aria-label",`Open ${card.label}`);

  const img = document.createElement("img");
  img.src = cardPath(card);
  img.alt = card.label;

  img.onerror = () => {
    console.error("CARD IMAGE FAILED:", img.src);
    img.src = "assets/cards/card back.png";
    img.onerror = () => {
      img.style.background = "linear-gradient(135deg,#f8d84c,#ec70a4)";
      img.alt = `${card.label} image not added yet`;
    };
  };  

  const label = document.createElement("div");
  label.className = "card-label";
  label.textContent = card.label;

  button.append(img,label);
  button.addEventListener("click",()=>openViewer(index));

  return button;
}

function render() {
  grid.innerHTML = "";
  const filtered = cards.map((c,i)=>({...c,index:i})).filter(c=>activeFilter==="all"||c.suit===activeFilter);
  visibleCount.textContent = filtered.length;
  grid.classList.toggle("suit-rows",suitRows && activeFilter==="all");
  if (suitRows && activeFilter==="all") {
    for (const suit of [...suits,"jokers"]) {
      const rowCards = filtered.filter(c=>c.suit===suit);
      const section=document.createElement("section"); section.className="suit-row";
      const heading=document.createElement("h3"); heading.textContent=suit==="jokers"?"★ Jokers":`${suitSymbols[suit]} ${suit[0].toUpperCase()+suit.slice(1)}`;
      const row=document.createElement("div"); row.className="suit-row-cards";
      rowCards.forEach(c=>row.appendChild(makeCard(c,c.index)));
      section.append(heading,row); grid.appendChild(section);
    }
  } else {
    grid.classList.remove("suit-rows");
    filtered.forEach(c=>grid.appendChild(makeCard(c,c.index)));
  }
}
function updateViewer() {
  const card=cards[currentIndex];
  largeCard.src=showingBack?backPath():cardPath(card);
  largeCard.alt=showingBack? "Happy Happy card back":card.label;
  largeCard.onerror=()=>{ if(!showingBack){largeCard.src=backPath();largeCard.onerror=()=>{largeCard.alt="Add the card image to assets/cards";};} };
  cardTitle.textContent=showingBack?`${card.label} · Back`:card.label;
  cardPosition.textContent=`${currentIndex+1} / ${cards.length}`;
  largeCard.style.transform=`scale(${zoom})`;
}
function openViewer(index){currentIndex=index;zoom=1;showingBack=false;updateViewer();viewer.classList.add("open");viewer.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";playSound("giggleSound");}
function closeViewer(){viewer.classList.remove("open");viewer.setAttribute("aria-hidden","true");document.body.style.overflow="";zoom=1;}
function move(delta){currentIndex=(currentIndex+delta+cards.length)%cards.length;showingBack=false;zoom=1;updateViewer();playSound("popSound");}
function setZoom(delta){zoom=Math.min(2.2,Math.max(.6,zoom+delta));largeCard.style.transform=`scale(${zoom})`;playSound("boingSound");}

document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{activeFilter=btn.dataset.filter;document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===btn));render();playSound("chimeSound");}));
document.getElementById("gridView").addEventListener("click",()=>{suitRows=false;document.getElementById("gridView").classList.add("active");document.getElementById("suitView").classList.remove("active");render();playSound("popSound");});
document.getElementById("suitView").addEventListener("click",()=>{suitRows=true;document.getElementById("suitView").classList.add("active");document.getElementById("gridView").classList.remove("active");activeFilter="all";document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b.dataset.filter==="all"));render();playSound("chimeSound");});
document.getElementById("closeViewer").addEventListener("click",closeViewer);
document.querySelector(".viewer-backdrop").addEventListener("click",closeViewer);
document.getElementById("prevCard").addEventListener("click",()=>move(-1));
document.getElementById("nextCard").addEventListener("click",()=>move(1));
document.getElementById("flipCard").addEventListener("click",()=>{showingBack=!showingBack;updateViewer();playSound("flipSound");});
document.getElementById("zoomIn").addEventListener("click",()=>setZoom(.2));
document.getElementById("zoomOut").addEventListener("click",()=>setZoom(-.2));
document.getElementById("zoomReset").addEventListener("click",()=>{zoom=1;largeCard.style.transform="scale(1)";playSound("popSound");});
document.addEventListener("keydown",e=>{if(!viewer.classList.contains("open"))return;if(e.key==="Escape")closeViewer();if(e.key==="ArrowRight")move(1);if(e.key==="ArrowLeft")move(-1);if(e.key==="+")setZoom(.2);if(e.key==="-")setZoom(-.2);});
document.getElementById("soundToggle").addEventListener("click",e=>{soundOn=!soundOn;e.currentTarget.textContent=soundOn?"🔊":"🔇";});
document.getElementById("musicVolume").addEventListener("input",e=>music.volume=Number(e.target.value));
async function startExperience(){
  if(started)return;started=true;
  music.volume=Number(document.getElementById("musicVolume").value);
  try{await music.play();document.getElementById("musicToggle").textContent="♫ Music: On";}catch{document.getElementById("musicToggle").textContent="♫ Music: Ready";}
  playSound("giggleSound");
  document.getElementById("deck").scrollIntoView({behavior:"smooth"});
}
document.getElementById("startButton").addEventListener("click",startExperience);
document.getElementById("musicToggle").addEventListener("click",async()=>{if(music.paused){try{await music.play();document.getElementById("musicToggle").textContent="♫ Music: On";}catch{document.getElementById("musicToggle").textContent="♫ Add music file";}}else{music.pause();document.getElementById("musicToggle").textContent="♫ Music: Off";}});
music.volume=.35;
render();
