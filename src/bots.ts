type Visible = Readonly<{size:number, ceiling:number, capacity:number, left:number}>
type Bid = number|null
type Strategy = (view:Visible,random:()=>number)=>Bid
function registerBot(name:string, style:string, insight:string, bid:Strategy){
  bots[name]={style,insight,bid}
}
const bots:Record<string,{style:string,insight:string,bid:Strategy}>=Object.create(null)
const room=(v:Visible)=>v.ceiling-3*v.size
const quote=(v:Visible,ratio:number)=>3*v.size+Math.max(1,Math.round(room(v)*ratio))
registerBot('Blitz','Volume hunter','Wins volume at cost + 1 but exhausts capacity early.',v=>3*v.size+1)
registerBot('Titan','Margin seeker','Asks 86% of available margin. High return, easily undercut.',v=>quote(v,.86))
registerBot('Oracle','Adaptive bidder','Raises its margin when capacity is scarce. Can miss early volume.',v=>quote(v,.25+.5*v.left/(v.left+v.capacity)))
registerBot('Chaos','Seeded wildcard','Samples the valid range uniformly. Unpredictable margins can waste space.',(v,r)=>3*v.size+1+Math.floor(r()*room(v)))
registerBot('Sentinel','Reserve keeper','Holds out for 4 margin per unit until the last five. May finish with reserves.',v=>v.left>5&&room(v)<4*v.size?null:quote(v,.56))
registerBot('Phantom','Light freight','Targets one and two unit loads. Larger contracts go untouched.',v=>v.size>2?null:quote(v,.41))
registerBot('Quantum','Expected value','Maximizes profit × modeled chance of winning. Sensitive to rival pricing.',v=>optimize(v,0))
function optimize(v:Visible,reserve:number){
  let best=0,choice:Bid=null
  for(let m=1;m<=room(v);m++){
    const value=(m-reserve)*(1-.91*m/(room(v)+1))
    if(value>best){best=value;choice=m+3*v.size}
  }
  return choice
}
// V[t][c] averages the best continuation over independent uniform loads and prices.
const V:number[][]=[Array(25).fill(0)]
for(let t=1;t<=30;t++){
  const prev=V[t-1]
  V.push(prev.map((hold,c)=>{
    let gain=0
    for(let size=1;size<=Math.min(c,5);size++)for(let ceiling=8;ceiling<=28;ceiling++){
      const v={size,ceiling,capacity:c,left:t}, delta=hold-prev[c-size]
      const price=optimize(v,delta)
      if(price){
        const m=price-size*3
        gain+=(m-delta)*(1-.91*m/(room(v)+1))
      }
    }
    return hold+gain/105
  }))
}
registerBot('Nexus I','Static reserve','Prices space at 2 points per unit. Fixed reserve misses late gains.',v=>optimize(v,2*v.size))
registerBot('Nexus II','Dynamic planner','Uses a 30-step value table to price capacity. Relies on a modeled bid distribution.',v=>optimize(v,V[v.left-1][v.capacity]-V[v.left-1][v.capacity-v.size]))
const names=Object.keys(bots)

// All estimates use the uniform task distribution, never the actual next order.
type Tune={risk:number,space:number,floor:number}
const standard:Tune={risk:50,space:50,floor:1}
function settings(input:Tune=standard){
 const {risk,space,floor}=input
 if(![risk,space,floor].every(Number.isInteger)||risk<0||risk>100||space<0||space>100||floor<1||floor>25)throw Error('Invalid strategy settings')
 return {risk,space,floor}
}
const roles=['Volume attack','Premium freight','Pressure analyst','Seeded pricing','Reserve defense','Load efficiency','Expected value','Risk control','Hybrid planner']
const guides=[
 'Bids near cost, raising margin on rich loads. Burns capacity fast.',
 'Asks a premium for scarce space. Vulnerable to undercuts.',
 'Cuts prices after rejected offers. A dry spell can erode margins.',
 'Samples two seeded prices and favors the higher when space is tight. Volatile returns.',
 'Requires margin per unit until the closing stretch. Can leave space idle.',
 'Favors small loads and releases space late. May skip lucrative heavy freight.',
 'Maximizes modeled immediate return. Ignores future demand.',
 'Buffers reserved space against low margins. Can lose close bids.',
 'Combines a dynamic reserve with own fill history. Sensitive to early misses.'
]
function decide(name:string,v:Visible,rng:()=>number,t:Tune,offers:number,fills:number){
 const cost=3*v.size,M=room(v),k=names.indexOf(name)
 const feasible=v.size<=v.capacity&&M>0
 const pressure=v.left/(v.capacity+v.left), closing=v.left<=5
 const reserve=feasible?V[v.left-1][v.capacity]-V[v.left-1][v.capacity-v.size]:0
 const fill=(fills+2)/(offers+4)
 const ratio=(r:number)=>quote(v,Math.min(1,r))
 let bid:Bid=null,reason='Capacity or ceiling blocked',draws:number[]=[]
 if(feasible){
   reason=roles[k]||bots[name].style
   switch(k){
    case 0: bid=ratio(closing?.05:.09);break
    case 1: bid=ratio(.65+.32*pressure);break
    case 2: bid=ratio(.12+.42*fill+.32*pressure);break
    case 3: draws=[rng(),rng()];bid=cost+1+Math.floor(M*(pressure>.5?Math.max(...draws):Math.min(...draws)));break
    case 4: if(closing||M>=v.size*(3+2*pressure))bid=ratio(.49+.22*pressure);break
    case 5: if(closing||v.size<=2||M>=5*v.size)bid=ratio(.34+.18/v.size);break
    case 6: bid=optimize(v,0);break
    case 7: bid=optimize(v,closing?0:2*v.size+pressure);break
    case 8: bid=optimize(v,reserve)
      if(bid&&offers>=3)bid=Math.min(v.ceiling,Math.max(cost+1+Math.floor(reserve),bid+Math.round((fill-.5)*M*.42)))
      break
    default: bid=bots[name].bid(v,rng)
   }
   if(!bid)reason+=' · strategic pass'
 }
 const raw=bid
 if(bid){
   bid=Math.min(v.ceiling,Math.max(cost+1,bid+Math.round((t.risk-50)*M/125)))
   if(bid-cost<Math.max(t.floor,reserve*(t.space-50)/25)){bid=null;reason='Margin below threshold'}
 }
 const margin=bid?bid-cost:0, chance=bid?1-.91*margin/(M+1):0
 const round=(x:number)=>Math.round(x*1000)/1000
 return {bid,raw,reason,offers,fills,draws,pressure:round(pressure),reserve:round(reserve),expected:round(margin*chance),lossRisk:bid?round(1-chance):null}
}
