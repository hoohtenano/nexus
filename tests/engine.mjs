import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {runInNewContext} from 'node:vm'
const parts=['bots','duel','analytics','art','app'].map(n=>readFileSync('game/'+n+'.js','utf8'))
const dom={}
const document={querySelector:k=>dom[k]??={},addEventListener(){}}
const win={scrollTo(){},setTimeout(){},clearTimeout(){}}
const api=runInNewContext(parts.join('\n').replace('boot().catch(fail)','')+
  '\n;({boot,act,simulate,resolveOrder,validate,victor,canonical,record,exportDuelLog,importDuelLog,roundRobin,compare,names,position:()=>pos,current:()=>log})',
  {crypto,TextEncoder,document,window:win,clearTimeout})
const {simulate,validate,resolveOrder,victor,record,canonical,exportDuelLog,importDuelLog,roundRobin,compare,names}=api
const state={size:3,capacity:3,ceiling:13,left:4}
for(const b of [-1,0,9,10.4,14,NaN,Infinity,'11',undefined,true,[],{}])assert.equal(validate(state,b),'Invalid price')
for(const b of [10,13])assert.equal(validate(state,b),'Eligible')
assert.equal(validate(state,null),'Pass')
assert.equal(validate({...state,capacity:2},10),'Insufficient capacity')
for(let p=0;p<2;p++){
 const resolve=bids=>resolveOrder([state,state],bids,p)
 assert.equal(resolve([10,10]).winner,p)
 assert.equal(resolve([null,null]).winner,-1)
 assert.equal(resolve([9,15]).winner,-1)
 assert.equal(resolve([13,12]).profit,3)
 assert.equal(resolve([13,12]).winner,1)
 assert.equal(resolve([12,null]).winner,0)
}
assert.equal(victor([100,100]),-1)
assert.equal(victor([10,1]),0)
assert.equal(victor([1,10]),1)
console.log('PASS validation, pass, ties, scoring and draw')
for(let k=0;k<1000;k++){
 const players=[names[k%names.length],names[Math.floor(k/names.length)%names.length]]
 const m=simulate('test-'+k,players)
 assert.equal(m.events.length,60)
 assert.equal(canonical(m),canonical(simulate(m.seed,players)))
 const score=[0,0]
 for(const [i,e] of m.events.entries()){
  assert.ok(Object.isFrozen(e.bids)&&Object.isFrozen(e)&&Object.isFrozen(m))
  assert.ok(Number.isInteger(e.size)&&e.size>=1&&e.size<=5)
  assert.ok(Number.isInteger(e.ceiling)&&e.ceiling>=8&&e.ceiling<=28)
  assert.equal(e.size,m.events[i%30].size)
  assert.equal(e.ceiling,m.events[i%30].ceiling)
  assert.equal(e.priority,+(i>=30))
  const cost=e.size*3
  const [a,b]=e.bids.map(v=>v??Infinity)
  const w=a===b?(a===Infinity?-1:e.priority):+(b<a)
  assert.equal(e.winner,w)
  assert.equal(e.profit,w<0?0:Math.min(a,b)-cost)
  for(let j=0;j<2;j++){
    assert.equal(e.before[j],i%30?m.events[i-1].after[j]:24)
    if(e.bids[j]!==null)assert.ok(e.bids[j]>cost&&e.bids[j]<=e.ceiling&&Number.isInteger(e.bids[j])&&e.before[j]>=e.size)
    assert.equal(e.after[j],e.before[j]-(w===j?e.size:0))
    assert.ok(e.after[j]>=0)
    if(w===j)score[j]+=e.profit
    assert.equal(e.totals[j],score[j])
  }
 }
 for(let j=0;j<2;j++)assert.equal(score[j],m.legs[0][j]+m.legs[1][j])
 assert.equal(m.winner,victor(score))
}
console.log('PASS 1,000 deterministic seeds · 60,000 events')
const m=await record('NEXUS-29',['Nexus II','Chaos'])
const {hash,...raw}=m
assert.equal(hash,createHash('sha256').update(canonical(raw)).digest('hex'))
assert.equal(hash,(await record(m.seed,m.players)).hash)
const json=exportDuelLog(m)
assert.equal(exportDuelLog(await importDuelLog(json)),json)
for(const invalid of ['{','null','{}',json.replace(hash,'a'.repeat(64)),json.replace('"index":0','"index":7'),json.replace('"schema":3','"schema":2'),json.replace('Chaos','__proto__'),json.replace('{','{"code":"throw Error()",')])await assert.rejects(importDuelLog(invalid))
const changed=simulate(m.seed,m.players,{index:10,side:0,bid:null})
assert.notEqual(changed.events[10].winner,m.events[10].winner)
assert.notEqual(changed.events[11].before[0],m.events[11].before[0])
assert.equal(canonical(changed.legs[1]),canonical(m.legs[1]))
assert.notEqual(changed.events[30].totals[0],m.events[30].totals[0])
console.log('PASS replay round trip, corruption rejection, override and SHA-256',hash)
const seeds=['s1','s2','s3']
const {rows,matches}=roundRobin(seeds)
assert.equal(matches.length,108)
for(const row of rows){
 assert.equal(row.wins+row.draws+row.losses,24)
 assert.equal(row.points,3*row.wins+row.draws)
 assert.equal(row.avg,row.total/24)
}
assert.equal(rows.reduce((a,r)=>a+r.points,0),matches.reduce((a,m)=>a+(m.winner<0?2:3),0))
const test=compare(seeds,'Nexus I','Nexus II')
assert.equal(test.pairs.length,9)
for(const [a,b] of test.pairs){
 assert.equal(a.seed,b.seed)
 assert.equal(a.players[1],b.players[1])
 assert.equal(canonical(a.events.map(e=>[e.size,e.ceiling,e.priority])),canonical(b.events.map(e=>[e.size,e.ceiling,e.priority])))
}
assert.equal(test.changes.reduce((s,c)=>s+c.d,0),test.results[1].total-test.results[0].total)
console.log('PASS round robin, points, paired comparison and attribution')
await api.boot()
const first=dom.main.innerHTML
assert.ok(first.includes('NEXUS-29')&&first.includes('Nexus II'))
await api.act('next');await api.act('prev')
assert.equal(api.position(),10);assert.equal(dom.main.innerHTML,first)
for(let i=0;i<5;i++){
 await api.act('page:'+i)
 assert.doesNotMatch(dom.main.innerHTML,/undefined|NaN|\[object Object\]/)
}
await api.act('page:0')
for(let i=0;i<60;i++)await api.act('next')
assert.match(dom.main.innerHTML,/DUEL COMPLETE/)
await api.act('reset')
assert.equal(api.position(),0)
assert.equal(api.current().hash,hash)
console.log('PASS view generation, forward and reverse playback, victory, reset')
