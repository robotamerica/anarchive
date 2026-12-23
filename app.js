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
const face=(c,line=true)=>`${art(c)}<b>${esc(c.title)}</b>${c.by&&line?`<i>${esc(c.by)}</i>`:""}<small><span>${NAMES[c.suit]}</span><span>${c.no}</span></small>`;
function card(c,tag="button"){
  const e=document.createElement(tag);e.className=`card ${c.suit}${c.title.length>26?" long":""}`;
  if(tag==="button")e.type="button";
  e.innerHTML=face(c);return e;
}

const dlg=$("dialog");let row=CARDS,at=0;
function open(c,from=CARDS){
  row=from;at=from.indexOf(c);
  $(".open .card").replaceWith(card(c,"div"));
  const i=RING.indexOf(c.suit),l=RING[(i+5)%6],r=RING[(i+1)%6];
  $("#line").textContent=c.line;$("#more").textContent=c.about;
  $("#kin").textContent=`${NAMES[c.suit]} sits between ${NAMES[l]} and ${NAMES[r]}.`;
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
  $("#seen").textContent=seen.size===CARDS.length?"that's all 90. you've met everyone.":`${seen.size} of 90 met so far. there are no rare cards.`;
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
["",...RING].forEach(s=>{
  const b=document.createElement("button");b.type="button";b.setAttribute("aria-pressed",!s);
  b.innerHTML=s?`<span class="glyph ${s}">${glyph(s)}</span> ${NAMES[s]}`:"all 90";
  b.onclick=()=>{$$("button",suits).forEach(x=>x.setAttribute("aria-pressed",x===b));[...binder.children].forEach(e=>e.hidden=!!s&&e.dataset.suit!==s)};
  suits.append(b);
});

$(".ring").innerHTML='<path d="'+RING.map((_,i)=>{const a=i*Math.PI/3-Math.PI/2;return(i?"L":"M")+(100+66*Math.cos(a)).toFixed(1)+" "+(100+66*Math.sin(a)).toFixed(1)}).join("")+'Z" fill="none" stroke="var(--paper)" stroke-width="3"/>'+RING.map((s,i)=>{
  const a=i*Math.PI/3-Math.PI/2,x=100+66*Math.cos(a),y=100+66*Math.sin(a);
  return `<g class="${s}"><rect x="${x-16}" y="${y-16}" width="32" height="32" fill="var(--field)" stroke="var(--paper)" stroke-width="2"/><g transform="translate(${x-10} ${y-10}) scale(2)" fill="var(--mark)">${SHAPE[s]}</g><text x="${x}" y="${y+(i===0?-22:29)}">${NAMES[s]}</text></g>`;
}).join("");

let g,held=null;
const say=t=>$(".word").textContent=t;
function begin(){g=new Game(CARDS,NEEDS);held=null;$(".end").hidden=true;$("#begin").textContent="deal again";$$(".play").forEach(p=>p.hidden=false);say("three needs, six cards. pick a card, then pick who gets it.");show()}
function show(){
  $("#met").textContent=`${g.met} of ${RULES.needs} needs met`;$("#lost").textContent=`${g.lost} of ${RULES.lose} fenced off`;$("#left").textContent=g.over?"":`${g.moves} ${g.moves===1?"move":"moves"} left`;
  $(".needs").replaceChildren(...g.open.map((n,i)=>{
    const e=document.createElement("button");e.type="button";e.className="need";
    if(!n){e.hidden=true;return e}
    const ok=held&&g.moves&&g.slot(held,n)>=0;
    e.classList.toggle("can",!!ok);if(n.done)e.classList.add(n.done);
    e.disabled=!!n.done||!!g.over;
    const wants=n.wants.map((s,j)=>n.has[j]?`${NAMES[s]}, given`:NAMES[s]).join("; ");
    e.setAttribute("aria-label",`${n.name}. wants ${wants}. ${n.posts} of ${RULES.posts} fence posts.${ok?" your card fits here.":""}`);
    e.innerHTML=`<h3>${n.name}</h3><div class="slots">${n.wants.map((s,j)=>{const c=n.has[j];return `<span class="slot ${c?`full ${c.suit}`:""}">${glyph(c?c.suit:s)}</span>`}).join("")}</div><div class="fence">${Array.from({length:RULES.posts},(_,j)=>`<span class="${j<n.posts?"up":""}"></span>`).join("")}</div>`;
    e.onclick=()=>give(n);return e;
  }));
  $(".hand").replaceChildren(...g.hand.map(c=>{const e=card(c);e.setAttribute("aria-pressed",c===held);e.disabled=!!g.over;e.onclick=()=>{held=held===c?null:c;show();$$(".hand .card").find(x=>x.getAttribute("aria-pressed")==="true")?.focus({preventScroll:true})};return e}));
  $("#pass").disabled=$("#rest").disabled=!!g.over;$("#pass").disabled||=!g.moves;
}
function give(n){
  if(!held)return say("pick a card from the commons first.");
  if(g.slot(held,n)<0)return say(`${NAMES[held.suit]} can't help there. it reaches its own kind and its two neighbours on the ring.`);
  const c=held,out=g.play(c,n);if(!out)return;held=null;
  say(out.met?(out.gift?`"${n.name}" is met, with exactly what was asked. a post comes down from "${out.gift.name}".`:`"${n.name}" is met.`):`${c.title} goes to "${n.name}".`);
  show();if(g.over)return finish();if(!g.moves)setTimeout(rest,900,g,g.turn);
}
function rest(of,turn){
  if(of!==g||turn!==g.turn||g.over)return;
  const f=g.end();held=null;
  say(f.length?`${f.map(n=>`"${n.name}"`).join(" and ")} got fenced off.`:"night falls. a post goes up around every open need.");
  show();if(g.over)finish();
}
$("#rest").onclick=()=>rest(g,g.turn);
$("#pass").onclick=()=>{if(g.pass()){held=null;say("you pass the whole commons along and six new cards come back.");show();if(!g.moves)setTimeout(rest,900,g,g.turn)}};
$("#begin").onclick=begin;
function finish(){
  $(".end").hidden=false;$("#result").textContent=g.over==="won"?"common ground, held.":"fenced off. it happens. the ideas are still here.";
  $(".end ul").replaceChildren(...[...new Set(g.used)].map(c=>{const li=document.createElement("li"),b=document.createElement("button");b.type="button";b.textContent=c.title;b.onclick=()=>open(c,[...new Set(g.used)]);li.append(b);return li}));
}

const RULESHEET=`<h2>common ground</h2><p>a co-operative card game for 1 to 6 people. about 20 minutes. you need the 90 idea cards, the 18 need cards, and a handful of coins, beans or buttons.</p><ol><li>shuffle the needs and count out 12. put 3 face up. the rest wait in a pile.</li><li>shuffle the ideas and lay 6 face up in the middle. this is the commons. it belongs to everyone.</li><li>take turns. on yours, make 2 moves. a move gives one card from the commons to one need, or swaps the whole commons for six new cards.</li><li>a card fits a need that asks for its own kind, or for either neighbour on the ring. talk it over. nobody has to decide alone.</li><li>when a need has all 3 cards it is met. set it aside with its cards. if every card was exactly what it asked for, take one coin off another need.</li><li>end your turn by putting a coin on every need still open. a need with 4 coins is fenced off. turn it face down.</li><li>fill the empty spaces with new needs, and the commons back up to 6. if the ideas run out, shuffle the swapped ones.</li><li>if 3 needs get fenced off, the game is over. if you get through all 12 first, you held common ground.</li></ol><p>afterwards, everyone picks one card that helped and goes and reads it.</p>`;
$("#print").onclick=()=>{
  const box=$(".sheets");if(!box.children.length){
    const all=[...CARDS.map(c=>{const e=card(c,"div"),l=document.createElement("em");l.textContent=c.line;$("small",e).before(l);return e}),...NEEDS.map(n=>{const e=document.createElement("div");e.className="card needcard";e.innerHTML=`<b>${n.name}</b><div class="slots">${n.wants.map(s=>`<span><span class="glyph ${s}">${glyph(s)}</span> ${NAMES[s]}</span>`).join("")}</div><small><span>need</span></small>`;return e})];
    for(let i=0;i<all.length;i+=9){const s=document.createElement("div");s.className="sheet";s.append(...all.slice(i,i+9));box.append(s)}
    const r=document.createElement("div");r.className="rules";r.innerHTML=RULESHEET;r.prepend($(".ring").cloneNode(true));box.append(r);
  }
  print();
};
