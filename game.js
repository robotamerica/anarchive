const RING=["art","literature","philosophy","technology","everyday","poetry"];
const near=(a,b)=>{const d=Math.abs(RING.indexOf(a)-RING.indexOf(b));return d===0?2:d===1||d===5?1:0};
const RULES={needs:12,open:3,hand:6,moves:2,posts:4,lose:3};
const shuffle=(a,r=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
class Game{
  constructor(cards,needs,rand=Math.random){
    this.deck=shuffle(cards,rand);this.later=shuffle(needs,rand).slice(0,RULES.needs);
    this.hand=[];this.open=[];this.used=[];this.met=0;this.lost=0;this.moves=RULES.moves;this.turn=1;this.over="";
    for(let i=0;i<RULES.open;i++)this.open.push(this.raise());
    this.refill();
  }
  raise(){const n=this.later.pop();return n?{...n,has:n.wants.map(()=>null),posts:0,done:""}:null}
  refill(){while(this.hand.length<RULES.hand&&this.deck.length)this.hand.push(this.deck.pop())}
  slot(card,need){
    if(!need||need.done)return-1;let best=-1,score=0;
    need.wants.forEach((s,i)=>{const n=need.has[i]?0:near(card.suit,s);if(n>score){score=n;best=i}});
    return best;
  }
  play(card,need){
    const i=this.slot(card,need);if(this.over||!this.moves||i<0)return null;
    need.has[i]=card;this.hand.splice(this.hand.indexOf(card),1);this.used.push(card);this.moves--;
    const out={met:false,gift:null};
    if(need.has.every(Boolean)){
      need.done="met";this.met++;out.met=true;
      if(need.has.every((c,j)=>c.suit===need.wants[j])){
        const o=this.open.filter(n=>n&&!n.done&&n.posts).sort((a,b)=>b.posts-a.posts)[0];if(o){o.posts--;out.gift=o}
      }
    }
    this.check();return out;
  }
  pass(){if(this.over||!this.moves)return false;this.deck=[...shuffle(this.hand),...this.deck];this.hand=[];this.refill();this.moves--;return true}
  end(){
    if(this.over)return[];const fenced=[];
    this.open.forEach(n=>{if(n&&!n.done&&++n.posts>=RULES.posts){n.done="fenced";this.lost++;fenced.push(n)}});
    this.check();if(this.over)return fenced;
    this.open=this.open.map(n=>!n||n.done?this.raise():n);this.refill();this.moves=RULES.moves;this.turn++;
    return fenced;
  }
  check(){
    if(this.lost>=RULES.lose)this.over="lost";
    else if(!this.later.length&&this.open.every(n=>!n||n.done))this.over="won";
  }
}
if(typeof module!=="undefined")module.exports={Game,RULES,RING,near,shuffle};
