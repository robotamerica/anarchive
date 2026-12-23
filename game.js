const RING=["art","literature","philosophy","technology","everyday","poetry"];
const RULES={columns:7,faceUp:3,pile:12};
const shuffle=(a,r=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const matches=(a,b)=>a.suit===b.suit||a.no===b.no;
class Game{
  constructor(cards,owned=new Set(),rand=Math.random){
    const mix=shuffle(cards,rand),wanted=mix.filter(c=>!owned.has(c.id)),had=mix.filter(c=>owned.has(c.id));
    const hidden=[...wanted,...had].slice(0,RULES.columns),rest=mix.filter(c=>!hidden.includes(c));
    this.columns=shuffle(hidden,rand).map(prize=>({prize,won:false,up:rest.splice(0,RULES.faceUp)}));
    this.mine=rest.pop();this.pile=rest.splice(0,RULES.pile-1);this.run=0;this.won=[];
  }
  top(i){return this.columns[i].up.at(-1)}
  can(i){const c=this.top(i);return!!c&&matches(c,this.mine)}
  get stuck(){return!this.columns.some((_,i)=>this.can(i))}
  get cleared(){return this.columns.every(c=>c.won)}
  get over(){return this.cleared||this.stuck&&!this.pile.length}
  take(i){
    if(!this.can(i))return null;
    const col=this.columns[i];this.mine=col.up.pop();this.run++;
    if(col.up.length)return{card:this.mine};
    col.won=true;this.won.push(col.prize);return{card:this.mine,prize:col.prize};
  }
  turn(){if(!this.pile.length||this.cleared)return false;this.mine=this.pile.pop();this.run=0;return true}
}
if(typeof module!=="undefined")module.exports={Game,RULES,RING,shuffle,matches};
