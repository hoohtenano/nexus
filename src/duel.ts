function exportDuelLog(log:Duel){return canonical(log)}
async function importDuelLog(raw:string){
  if(raw.length>500000)throw Error('Log exceeds 500 KB')
  const data=JSON.parse(raw)
  if(![1,3].includes(data?.schema)||data.rules!==rules)throw Error('Incompatible schema or rules')
  const expected=await record(data.seed,data.players,data.config,data.schema===1)
  if(canonical(data)!==canonical(expected))throw Error('Integrity failure. Events, versions or hash differ from replay.')
  return expected
}
const rules='delivery-1.0'
function canonical(o:any):string{
  if(Array.isArray(o))return '['+o.map(canonical).join(',')+']'
  if(o&&typeof o==='object')return '{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+canonical(o[k])).join(',')+'}'
  return JSON.stringify(o)
}
function freeze<T>(x:T):T{
  if(x&&typeof x==='object'&&!Object.isFrozen(x)){
    Object.values(x).forEach(freeze)
    Object.freeze(x)
  }
  return x
}
function stream(key:string){
  let s=2166136261
  for(let i=0;i<key.length;i++)s=Math.imul(s^key.charCodeAt(i),16777619)
  return ()=>{
    s=s+0x6D2B79F5|0
    let x=Math.imul(s^s>>>15,1|s)
    x^=x+Math.imul(x^x>>>7,61|x)
    return ((x^x>>>14)>>>0)/4294967296
  }
}
function validate(v:Visible,b:unknown){
  if(v.size>v.capacity)return 'Insufficient capacity'
  if(room(v)<=0)return 'Ceiling at or below cost'
  if(b===null)return 'Pass'
  return typeof b==='number'&&Number.isInteger(b)&&b>3*v.size&&b<=v.ceiling?'Eligible':'Invalid price'
}
function resolveOrder(views:Visible[],bids:Bid[],priority:number){
  const reasons=views.map((v,i)=>validate(v,bids[i]))
  const eligible=[priority,1-priority].filter(i=>reasons[i]==='Eligible')
  const winner=eligible.sort((a,b)=>Number(bids[a])-Number(bids[b]))[0]??-1
  const tie=eligible.length===2&&bids[0]===bids[1]
  if(winner>=0){
    reasons[winner]=tie?'Seat 1 priority':eligible.length===2?'Lower bid':'Only eligible bid'
    if(eligible.length===2)reasons[1-winner]=tie?'Lost seat tie':'Higher bid'
  }
  return {winner,reasons,tie,profit:winner<0?0:Number(bids[winner])-3*views[0].size}
}
const victor=(s:number[])=>s[0]===s[1]?-1:+(s[1]>s[0])
type Override={index:number,side:number,bid:Bid}
function simulate(seed:string,players:string[],change?:Override,config:Tune[]=[],legacy=false){
  const tuning=[0,1].map(i=>settings(config[i]))
  let offers=[0,0],fills=[0,0]
  if(typeof seed!=='string'||!/^[A-Za-z0-9_-]{1,32}$/.test(seed)||!Array.isArray(players)||players.length!==2||!players.every(x=>typeof x==='string'&&Object.hasOwn(bots,x)))throw Error('Select known bots and a seed of 1–32 letters, digits, _ or -')
  const rng=stream('orders/'+seed)
  const orders=Array.from({length:30},()=>({size:1+Math.floor(rng()*5),ceiling:8+Math.floor(rng()*21)}))
  let totals=[0,0],after=[24,24]
  const events=Array.from({length:60},(_,index)=>{
    const priority=Math.floor(index/30),n=index%30,order=orders[n]
    const before=n?after:[24,24]
    const views=before.map(capacity=>Object.freeze({...order,capacity,left:30-n}))
    if(!n){offers=[0,0];fills=[0,0]}
    const trace=players.map((name,i)=>decide(name,views[i],stream(seed+'/'+name+'/'+n),tuning[i],offers[i],fills[i]))
    const bids=players.map((name,i)=>{
      const v=views[i]
      if(change?.index===index&&change.side===i)return change.bid
      if(v.capacity<v.size||room(v)<=0)return null
      if(!legacy)return trace[i].bid
      return bots[name].bid(v,stream(seed+'/'+name+'/'+n))
    })
    const result=resolveOrder(views,bids,priority)
    bids.forEach((b,i)=>{if(b!==null)offers[i]++;if(i===result.winner)fills[i]++})
    after=before.map((c,i)=>c-(result.winner===i?order.size:0))
    totals=totals.map((s,i)=>s+(result.winner===i?result.profit:0))
    return {...(legacy?{}:{trace}),...order,index,priority,before,bids,...result,after,totals}
  })
  const legs=[events[29].totals,totals.map((s,i)=>s-events[29].totals[i])]
  return freeze({schema:legacy?1:3,...(legacy?{}:{config:tuning}),rules,seed,players:[...players],versions:players.map(p=>legacy?(p==='Nexus II'?2:1):3),events,legs,totals,winner:victor(totals)})
}
async function record(seed:string,players:string[],config?:Tune[],legacy=false){
  const log=simulate(seed,players,undefined,config,legacy)
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical(log)))
  return freeze({...log,hash:Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')})
}
type Duel=Awaited<ReturnType<typeof record>>
type Match=ReturnType<typeof simulate>
type Turn=Match['events'][number]
