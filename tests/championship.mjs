import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {runInThisContext} from 'node:vm'
const api=runInThisContext(['bots','duel','analytics'].map(x=>readFileSync('game/'+x+'.js','utf8')).join('\n')+'\n;({record,canonical,simulate,compare,names,roundRobin,importDuelLog})')
const {record,canonical,simulate,compare,names,roundRobin,importDuelLog}=api
const custom={risk:77,floor:5,space:70}
mkdirSync('out/examples',{recursive:true})
for(const [seed,players,config,legacy] of [['NEXUS-29',['Nexus II','Chaos']],['FINAL',['Oracle','Phantom'],[custom]],['LEGACY',['Titan','Blitz'],[],true]]){
 const m=await record(seed,players,config,legacy)
 const {hash,...raw}=m
 assert.equal(createHash('sha256').update(canonical(raw)).digest('hex'),hash)
 for(let i=0;i<5;i++)assert.deepEqual(await importDuelLog(canonical(m)),m)
 writeFileSync('out/examples/'+seed+'.json',canonical(m))
 console.log(seed,players,m.totals,hash,'5/5 identical')
}
for(const name of names){
 const c=compare(['A','B','C'],name,name,undefined,custom)
 assert.equal(c.rivals.length,3)
 assert.ok(c.changes.length)
 assert.equal(c.results[1].total-c.results[0].total,c.changes.reduce((s,x)=>s+x.d,0))
 for(const [i,r] of c.results.entries()){
  assert.equal(r.legs[0]+r.legs[1],r.total)
  assert.equal(r.won,c.pairs.flatMap(p=>p[i].events).filter(e=>e.winner===0).length)
 }
}
const start=performance.now()
let events=0,profit=0
for(let i=0;i<10000;i++){
 const m=simulate('bench-'+i,[names[i%9],names[Math.floor(i/9)%9]],undefined,[custom])
 for(const e of m.events){
  events++
  for(const [j,d] of e.trace.entries()){
   assert.equal(d.bid,e.bids[j])
   assert.ok(d.bid===null||Number.isInteger(d.bid)&&d.bid>3*e.size&&d.bid<=e.ceiling&&e.before[j]>=e.size)
   if(e.index%30===0)assert.equal(d.offers,0)
  }
  profit+=e.profit
 }
}
console.log(process.version,process.platform,process.arch,events,'events',profit,'profit',Math.round(performance.now()-start),'ms including assertions')
const t=performance.now()
const l=roundRobin(Array.from({length:10},(_,i)=>'seed'+i))
assert.equal(l.matches.length,360)
for(const r of l.rows)assert.equal(r.wins+r.draws+r.losses,80)
console.log('360 league duels',Math.round(performance.now()-t),'ms')
