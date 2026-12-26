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
