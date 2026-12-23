const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const NAMES={art:"art",literature:"literature",philosophy:"philosophy",technology:"technology",everyday:"everyday",poetry:"poetry"};
const SHAPE={
  art:'<path d="M0 0H10A10 10 0 0 1 0 10Z"/>',
  everyday:'<path d="M0 3H10A5 5 0 0 1 0 3ZM4 0H6V2H4Z"/>',
  literature:'<path d="M0 0L4.6 2.3V10L0 7.7ZM10 0L5.4 2.3V10L10 7.7Z"/>',
  philosophy:'<path fill-rule="evenodd" d="M5 0a5 5 0 1 0 0 10a5 5 0 1 0 0-10ZM5 1.7a3.3 3.3 0 1 1 0 6.6a3.3 3.3 0 1 1 0-6.6ZM5 3.4a1.6 1.6 0 1 0 0 3.2a1.6 1.6 0 1 0 0-3.2Z"/>',
  poetry:'<path d="M0 10C0 3 3 0 10 0C10 7 7 10 0 10Z"/>',
  technology:'<path d="M3.4 0H6.6V3.4H10V6.6H6.6V10H3.4V6.6H0V3.4H3.4Z"/>'
};
const glyph=s=>`<svg viewBox="0 0 10 10" aria-hidden="true">${SHAPE[s]}</svg>`;
const esc=t=>t.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
CARDS.forEach((c,i)=>{c.id=i;c.no=CARDS.filter((d,j)=>d.suit===c.suit&&j<=i).length});

function art(c){
  let s=c.id*7919+31;const r=()=>(s=s*48271%2147483647)/2147483647;r();r();
  const mirror=c.id%3,n=4,cell=Array.from({length:n},()=>Array(n));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)cell[y][x]={t:Math.floor(r()*4),on:r()>.14};
  if(mirror)for(let y=0;y<n;y++)for(let x=2;x<n;x++){const o=cell[y][n-1-x];cell[y][x]={t:[1,0,3,2][o.t],on:o.on}}
  if(mirror===2)for(let y=2;y<n;y++)for(let x=0;x<n;x++){const o=cell[n-1-y][x];cell[y][x]={t:[3,2,1,0][o.t],on:o.on}}
  const small=(c.suit==="philosophy"||c.suit==="technology")?t=>t===1?"translate(2.4 2.4) scale(.52)":t===2&&c.suit==="technology"?"rotate(45 5 5)":"":()=>"";
  const turn=c.suit==="everyday"||c.suit==="literature"?t=>t%2*180:t=>t*90;
  const big=Math.floor(r()*9),bx=big%3,by=Math.floor(big/3),one=c.id%4===1;
  let g="";
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    if(one&&x>=bx&&x<bx+2&&y>=by&&y<by+2){if(x===bx&&y===by)g+=`<g transform="translate(${x*12+1} ${y*12+1}) scale(2.2) rotate(${turn(cell[y][x].t)} 5 5)">${SHAPE[c.suit]}</g>`;continue}
    if(cell[y][x].on)g+=`<g transform="translate(${x*12+1} ${y*12+1}) rotate(${turn(cell[y][x].t)} 5 5) ${small(cell[y][x].t)}">${SHAPE[c.suit]}</g>`;
  }
  return `<svg viewBox="-2 -2 52 44" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><g transform="translate(0 -4)">${g}</g></svg>`;
}
const face=(c,line=true)=>`${art(c)}<span class="idx">${c.no}</span><b>${esc(c.title)}</b>${c.by&&line?`<i>${esc(c.by)}</i>`:""}<small><span>${NAMES[c.suit]}</span><span>${c.no}</span></small>`;
function card(c,tag="button"){
  const e=document.createElement(tag);e.className=`card ${c.suit}${c.title.length>26?" long":""}`;
  if(tag==="button")e.type="button";
  e.innerHTML=face(c);e.classList.toggle("own",owned.has(c.id));return e;
}

const KEY="anarchive-collection";
const owned=new Set((()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return[]}})().filter(i=>CARDS[i]));
function keep(cards){cards.forEach(c=>owned.add(c.id));save()}
function save(){try{localStorage.setItem(KEY,JSON.stringify([...owned]))}catch{}album()}

const dlg=$("dialog");let row=CARDS,at=0;
function open(c,from=CARDS){
  row=from;at=from.indexOf(c);
  $(".open .card").replaceWith(card(c,"div"));
  $("#line").textContent=c.line;$("#more").textContent=c.about;
  $("#kin").textContent=owned.has(c.id)?"in your collection.":"not in your collection yet, but always free to read.";
  $("#go").href=c.url;$("#go").setAttribute("aria-label",`follow it: ${c.title}`);
  if(!dlg.open)dlg.showModal();
}
const step=d=>open(row[(at+d+row.length)%row.length],row);
$("#prev").onclick=()=>step(-1);$("#next").onclick=()=>step(1);$("#shut").onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
dlg.onkeydown=e=>{if(e.key==="ArrowRight")step(1);if(e.key==="ArrowLeft")step(-1)};

const pack=$(".pack"),deal=$(".deal"),seen=new Set();
$(".six").innerHTML=RING.map(s=>`<span class="${s}">${glyph(s)}</span>`).join("");
$$(".six span").forEach(s=>s.replaceWith(Object.assign(s.firstChild,{})));
$$(".six svg").forEach((v,i)=>v.classList.add(RING[i]));
const zig=()=>{const p=[];for(let i=0;i<=24;i++)p.push(`${i/24*100}% ${i%2?0:1.4}%`);for(let i=24;i>=0;i--)p.push(`${i/24*100}% ${i%2?100:98.6}%`);return p.join(",")};
pack.style.setProperty("--zig",zig());pack.style.clipPath=`polygon(${zig()})`;
function draw(){
  const six=RING.map(s=>{
    let pool=CARDS.filter(c=>c.suit===s&&!seen.has(c));if(!pool.length){pool=CARDS.filter(c=>c.suit===s);pool.forEach(c=>seen.delete(c))}
    const c=pool[Math.floor(Math.random()*pool.length)];seen.add(c);return c;
  });
  deal.replaceChildren(...six.map((c,i)=>{const e=card(c);e.style.setProperty("--i",i);e.onclick=()=>open(c,six);return e}));
  const first=!owned.size;if(first)keep(six);
  $("#seen").textContent=first?"these six start your collection. play for the other 84.":"six to read. play to keep them.";
}
pack.onclick=()=>{
  pack.classList.add("tear");
  setTimeout(()=>{pack.hidden=true;draw();$(".after").hidden=false;deal.firstChild.focus({preventScroll:true})},matchMedia("(prefers-reduced-motion: reduce)").matches?0:420);
};
$("#again").onclick=draw;

const binder=$(".binder"),suits=$(".suits");
CARDS.forEach(c=>{const e=card(c);e.dataset.suit=c.suit;binder.append(e)});
const shown=()=>CARDS.filter((c,i)=>!binder.children[i].hidden);
[...binder.children].forEach((e,i)=>e.onclick=()=>open(CARDS[i],shown()));
["",...RING,"yours"].forEach(s=>{
  const b=document.createElement("button");b.type="button";b.setAttribute("aria-pressed",!s);
  b.innerHTML=s==="yours"?"yours":s?`<span class="glyph ${s}">${glyph(s)}</span> ${NAMES[s]}`:"all 90";
  b.onclick=()=>{$$("button",suits).forEach(x=>x.setAttribute("aria-pressed",x===b));[...binder.children].forEach((e,i)=>e.hidden=s==="yours"?!owned.has(i):!!s&&e.dataset.suit!==s);$(".none").hidden=shown().length>0};
  suits.append(b);
});

const none=document.createElement("p");none.className="none";none.hidden=true;none.textContent="nothing here yet. open the starter pack, or deal a game.";binder.after(none);

function album(){
  $("#count").textContent=owned.size===CARDS.length?"all 90. the whole anarchive is yours.":`${owned.size} of 90 collected`;
  $(".rows").innerHTML=RING.map(s=>{const set=CARDS.filter(c=>c.suit===s),n=set.filter(c=>owned.has(c.id)).length;return `<div class="${s}" role="img" aria-label="${NAMES[s]}: ${n} of 15"><span class="glyph">${glyph(s)}</span>${set.map(c=>`<i class="${owned.has(c.id)?"got":""}"></i>`).join("")}</div>`}).join("");
  $("#reset").hidden=!owned.size;
  [...binder.children].forEach((e,i)=>e.classList.toggle("own",owned.has(i)));
}
album();
let sure=0;
$("#reset").onclick=e=>{
  const b=e.currentTarget;
  if(!sure){b.textContent="press again to empty it";sure=setTimeout(()=>{sure=0;b.textContent="empty my collection"},4000);return}
  clearTimeout(sure);sure=0;b.textContent="empty my collection";owned.clear();save();
};

let g,fresh=null,played=owned.size>6;
const say=t=>$(".word").textContent=t;
const wants=()=>`you need ${NAMES[g.mine.suit]} or a ${g.mine.no}.`;
const chip=c=>`<span class="chip"><b>${c.no}</b><span class="glyph ${c.suit}">${glyph(c.suit)}</span></span>`;
function begin(){
  g=new Game(CARDS,owned);fresh=null;
  $(".end").hidden=true;$("#begin").hidden=true;$(".columns").hidden=$(".front").hidden=$("#turn").hidden=false;
  say(g.stuck?"nothing matches yet. turn a card.":wants());show();
}
function show(){
  $(".columns").replaceChildren(...g.columns.map((col,i)=>{
    const box=document.createElement("div");box.className="col";
    if(col.won){
      const e=document.createElement("button");e.type="button";e.className=`tile prize ${col.prize.suit}${fresh===i?" flip":""}`;
      e.innerHTML=chip(col.prize)+art(col.prize)+"<em>yours</em>";e.setAttribute("aria-label",`won: ${col.prize.title}. read it`);
      e.onclick=()=>open(col.prize,g.won);box.append(e);return box;
    }
    box.innerHTML='<span class="tile back"></span>'+col.up.slice(0,-1).map(c=>`<span class="tile under ${c.suit}">${chip(c)}</span>`).join("");
    const c=g.top(i),e=document.createElement("button");e.type="button";e.className=`tile ${c.suit}${!played&&g.can(i)?" hint":""}`;
    e.innerHTML=chip(c)+art(c);e.setAttribute("aria-label",`${NAMES[c.suit]} ${c.no}, ${c.title}. column ${i+1}, ${col.up.length} left`);
    e.disabled=g.over;e.onclick=()=>take(i,e);box.append(e);return box;
  }));
  const m=card(g.mine);m.classList.add("big");m.setAttribute("aria-label",`your card: ${NAMES[g.mine.suit]} ${g.mine.no}, ${g.mine.title}. read it`);m.onclick=()=>open(g.mine,[g.mine]);
  $(".mine").replaceChildren(m);
  const t=$("#turn"),n=g.pile.length;t.textContent=n?`turn a card (${n} left)`:"the pile is empty";t.disabled=!n||g.over;t.classList.toggle("now",g.stuck&&!!n&&!g.over);
}
function take(i,e){
  const c=g.top(i),out=g.take(i);
  if(!out){say(`${NAMES[c.suit]} ${c.no} doesn't match. ${wants()}`);e.classList.remove("no");void e.offsetWidth;e.classList.add("no");return}
  const isNew=out.prize&&!owned.has(out.prize.id);
  if(out.prize){fresh=i;keep([out.prize])}else fresh=null;
  show();
  const lead=out.prize?`${isNew?"you won":"you met again"}: ${out.prize.title}. `:g.run>4?`${g.run} in a row. `:"";
  if(g.over)return finish(lead);
  say(lead+(g.stuck?"nothing matches now. turn a card.":wants()));
  const next=g.stuck?$("#turn"):$$(".col")[i].querySelector("button");next.focus({preventScroll:true});
}
$("#turn").onclick=()=>{
  if(!g.turn())return;fresh=null;show();
  if(g.over)return finish("");
  say(g.stuck?"still nothing. turn another.":wants());
  if(!$("#turn").disabled)$("#turn").focus({preventScroll:true});
};
function finish(lead){
  played=true;const n=g.won.length,all=owned.size===CARDS.length;
  say(lead+(g.cleared?"the table is clear.":"no matches left, and the pile is empty."));
  $("#result").textContent=all?"that's all 90. now give it away.":g.cleared?"table cleared!":n?`${n} ${n===1?"column":"columns"} emptied.`:"not this time.";
  $("#haul").textContent=n?`${g.cleared?"all seven are":n===1?"this one is":"these are"} yours. press a card to read it.`:"deal again. it goes quickly.";
  $(".won").replaceChildren(...g.won.map((c,i)=>{const e=card(c);e.style.setProperty("--i",i);e.onclick=()=>open(c,g.won);return e}));
  $("#turn").hidden=true;if(g.cleared)$(".columns").hidden=$(".front").hidden=true;
  $(".end").hidden=false;const b=$("#begin");b.hidden=false;b.textContent="deal again";b.focus({preventScroll:true});
}
$("#begin").onclick=()=>{begin();$(".table").scrollIntoView({block:"nearest"})};

const RULESHEET=`<h2>common ground</h2><p>a solitaire for one. about five minutes a deal. if you know uno, you know this one.</p><ol><li>shuffle the 90 cards. lay 7 cards face down in a row.</li><li>put 3 cards face up on each one, overlapping downwards so you can see every number.</li><li>turn one card face up in front of you. this is your card. put 11 more face down beside it as your pile. the rest wait in the box.</li><li>take any card from the front of a column that matches yours: same kind, or same number. put it on top of your card. now that's your card.</li><li>keep going as long as something matches. nothing matches? turn the next card from the pile.</li><li>when only the face-down card is left in a column, turn it over. it's yours. put it in your collection.</li><li>the deal ends when all 7 columns are empty, or when the pile is gone and nothing matches.</li></ol><p>to collect: leave the cards you've won out of the next deal. when there are fewer than 40 cards left to deal from, count your collection. then beat it next time.</p><p>afterwards, pick one card you won and go and read it.</p>`;
$("#print").onclick=()=>{
  const box=$(".sheets");if(!box.children.length){
    const all=CARDS.map(c=>{const e=card(c,"div"),l=document.createElement("em");e.classList.remove("own");l.textContent=c.line;$("small",e).before(l);return e});
    for(let i=0;i<all.length;i+=9){const s=document.createElement("div");s.className="sheet";s.append(...all.slice(i,i+9));box.append(s)}
    const r=document.createElement("div");r.className="rules";r.innerHTML=RULESHEET;box.append(r);
  }
  print();
};
