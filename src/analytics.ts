function roundRobin(seeds:string[]){
  const matches:Match[]=[]
  for(const seed of seeds)names.forEach((a,i)=>names.slice(i+1).forEach(b=>matches.push(simulate(seed,[a,b]))))
  return standings(matches)
}
function standings(matches:Match[]){
  const rows=names.map(name=>{
    const games=matches.filter(m=>m.players.includes(name))
    const wins=games.filter(m=>m.players[m.winner]===name).length
    const draws=games.filter(m=>m.winner<0).length
    const scores=games.map(m=>m.totals[m.players.indexOf(name)])
    const total=scores.reduce((a,b)=>a+b,0)
    const units=sum(games.map(m=>{const i=m.players.indexOf(name);return 48-m.events[29].after[i]-m.events[59].after[i]}))
    return {eff:total/(units||1),sd:Math.sqrt(sum(scores.map(s=>(s-total/games.length)**2))/games.length),name,wins,draws,losses:games.length-wins-draws,points:3*wins+draws,total,avg:total/games.length,rate:wins/games.length,scores}
  }).sort((a,b)=>b.points-a.points||b.total-a.total||a.name.localeCompare(b.name,'en'))
  return {matches,rows}
}
const gain=(e:Turn,i=0)=>e.winner===i?e.profit:0
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0)
function stats(ms:Match[]){
  const scores=ms.map(m=>m.totals[0]),total=sum(scores),avg=total/ms.length
  const used=sum(ms.map(m=>48-m.events[29].after[0]-m.events[59].after[0]))
  const bids=ms.flatMap(m=>m.events.map(e=>e.bids[0]).filter(b=>b!==null))
  const won=sum(ms.map(m=>m.events.filter(e=>e.winner===0).length))
  const legs=[0,1].map(i=>sum(ms.map(m=>m.legs[i][0])))
  return {won,legs,bid:bids.length?sum(bids)/bids.length:null,variance:sum(scores.map(x=>(x-avg)**2))/ms.length,total,avg,rate:ms.filter(m=>m.winner===0).length/ms.length,util:used/(48*ms.length),eff:total/(used||1),scores,sd:Math.sqrt(sum(scores.map(x=>(x-avg)**2))/ms.length)}
}
function compare(seeds:string[],x:string,y:string,a:Tune=standard,b:Tune=standard){
  const rivals=names.filter(n=>![x,y].includes(n)&&['Blitz','Oracle','Titan','Chaos','Quantum'].includes(n)).slice(0,3)
  const pairs=seeds.flatMap(seed=>rivals.map(r=>[simulate(seed,[x,r],undefined,[a]),simulate(seed,[y,r],undefined,[b])]))
  const changes=pairs.flatMap(([a,b],p)=>a.events.flatMap((e,i)=>{
    const f=b.events[i]
    return e.winner!==f.winner||e.profit!==f.profit||e.tie!==f.tie?[{p,i,e,f,d:gain(f)-gain(e)}]:[]
  }))
  return {rivals,pairs,changes,results:[0,1].map(i=>stats(pairs.map(p=>p[i])))}
}
function dna(ms:Match[]){
  const eligible=ms.flatMap(m=>m.events.filter(e=>e.before[0]>=e.size&&e.ceiling>3*e.size))
  const offers=eligible.filter(e=>e.bids[0]!=null)
  const aggression=(es:Turn[])=>sum(es.map(e=>(e.ceiling-Number(e.bids[0]))/(e.ceiling-e.size*3)))/(es.length||1)
  const s=stats(ms)
  return [aggression(offers),s.eff/25,1-s.util,1-offers.length/(eligible.length||1),Math.abs(aggression(offers.filter(e=>e.index%30<15))-aggression(offers.filter(e=>e.index%30>=15))),Math.max(0,1-s.sd/(s.avg||1))]
}
