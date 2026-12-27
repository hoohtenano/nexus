const $=(s       )=>document.querySelector(s)               ;
const value=(id       )=>($(id)                    ).value
const read=(k       ,d    )=>{try{return JSON.parse(localStorage.getItem('nexus.'+k)??'null')??d}catch{return d}}
const save=(k       ,d    )=>{try{localStorage.setItem('nexus.'+k,JSON.stringify(d));return true}catch{return false}}
const pages=['Arena','Replay','League','Evolution','Developer']
const marks=['arena','replay','league','evolve','dev']
let page=0,pos=10,playing=false,timer=0,audioOn=read('sound',false),speed=read('speed',1)
let log     ,historyList       =[],toastTimer=0,context             
let leagueSeed='NEXUS-42',count=1,league=roundRobin([leagueSeed]),sortKey='points',asc=false,filterPair         =[]
let base='NEXUS-42',runs=3,x='Nexus I',y='Nexus II',comparison=compare(seeds(base,runs),x,y),selected=0
let capacityMode=false
const verified=new Set        ()
function swing(e     ){
 return e.index>0&&e.winner>=0&&victor(e.totals)===e.winner&&victor(log.events[e.index-1].totals)!==e.winner
}
function fingerprint(){
 const ok=verified.has(log.hash)
 return `${log.config?.some(t=>canonical(t)!==canonical(standard))?'<p>Custom bids · Risk / reserve / floor · '+log.config.map(t=>[t.risk,t.space,t.floor].join('/')).join(' vs ')+'</p>':''}<div class="stamp"><div><small>SEED</small>${log.seed}</div><div><small>SHA-256</small>${log.hash.slice(0,12)}</div>${btn('verify',ok?'✓ 5/5 identical':'Verify ×5')}</div>
 ${ok?`<details><summary>Verified · ${log.players.map((p,i)=>p+' v'+log.versions[i]).join(' / ')} · 24 each · 60 events · both totals</summary><p class="mono">${log.hash}</p><p>${canonical(log.config||[])}</p></details>`:''}`
}
function explain(e     ,i       ){
 const d=e.trace?.[i]
 if(!d)return bots[log.players[i]].insight
 const t=log.config [i]
 return `<small>${d.reason} · ${30-pos%30} left</small>
 <p>Expected ${d.expected.toFixed(2)} · Earned +${gain(e,i)} · Loss risk ${d.lossRisk===null?'—':pct(d.lossRisk)}</p>
 <details><summary>Opportunity cost ${e.size<=e.before[i]&&e.ceiling>3*e.size?d.reserve.toFixed(2):'—'} · View inputs</summary>
 ${guides[names.indexOf(log.players[i])]}<p>Base bid ${bid(d.raw)} · Prior fills ${d.fills}/${d.offers} · Pressure ${pct(d.pressure)} · Risk ${t.risk} · Reserve ${t.space} · Floor ${t.floor} ${d.draws.join(' ')}</p>
 Forecast only. Expected profit uses margin × modeled win probability. Reserve estimates future profit lost by using space.</details>`
}
let stressName='Nexus II',stressRival='Oracle',stressBase='LAB',stressN=20
function seeds(key       ,n       ){if(key.length+ (n>1?String(n).length+1:0)>32)throw Error('Shorten the seed to leave room for trial numbers');return Array.from({length:n},(_,i)=>i?key+'-'+(i+1):key)}
const pad=(n       )=>String(n).padStart(2,'0')
const pct=(n       )=>Math.round(100*n)+'%'
const delta=(n       )=>n>0?'+'+n:String(n)
const label=(n       )=>'L'+(1+Math.floor(n/30))+' / '+pad(n%30+1)
const bid=(b    )=>b??'Pass'
const btn=(id       ,text       ,title='',cls='')=>`<button data-act="${id}" class="${cls}" ${title?'title="'+title+'" aria-label="'+title+'"':''}>${text}</button>`
const select=(id       ,options      ,v    ,aria=id)=>`<select id="${id}" aria-label="${aria}">${options.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select>`
const seedField=(s       )=>`<label>Seed <input id="seed" maxlength="32" value="${s}"></label>`
function notify(message       ){
 $('#toast').textContent=message
 clearTimeout(toastTimer)
 toastTimer=window.setTimeout(()=>$('#toast').textContent='',4000)
}
function beep(){
 if(!audioOn)return
 context??=new AudioContext()
 const osc=context.createOscillator(),gain=context.createGain()
 osc.frequency.value=log.events[pos]?.winner===0?660:440
 osc.connect(gain).connect(context.destination)
 gain.gain.value=.04
 gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+.13)
 osc.start();osc.stop(context.currentTime+.14)
}
function remember(){
 historyList=[log,...historyList.filter(h=>h.hash!==log.hash)].slice(0,50)
 save('history',historyList.map(({players,seed,hash,config,schema})=>({players,seed,hash,config,schema})))
}
function head(){
 $('header').innerHTML=`<div class="wrap"><div class="brand"><i></i><div>BOT<span>ARENA</span><small>CHAMPIONSHIP V3</small></div></div><nav>${pages.map((p,i)=>btn('page:'+i,icon(marks[i])+'<span>'+p+'</span>','',i===page?'active':'')).join('')}</nav><div class="tools">${btn('help',icon('help'),'How to play')}${btn('audio',icon(audioOn?'sound':'mute'),audioOn?'Mute effects':'Enable effects')}</div></div>`
}
function chart(m      ,n       ){
 const cap=page===1&&capacityMode
 const max=cap?24:Math.max(5,...m.events[n].totals),X=(i       )=>32+(i+1)*10,Y=(v       )=>111-v*96/max
 return `<div class="plot"><svg class="chart" viewBox="0 0 650 137" role="img" aria-label="${cap?'Remaining capacity':'Cumulative profit'}, both players">
 ${[0,.5,1].map(k=>`<path d="M32 ${Y(max*k)}H632" stroke="#283449"/><text x="0" y="${Y(max*k)+4}">${Math.round(max*k)}</text>`).join('')}
 <path stroke="#7689aa" stroke-dasharray="4 5" d="M332 5v109"/>
 ${[0,10,20,30,40,50,60].map(i=>`<text x="${X(i-1)-6}" y="133">${i}</text>`).join('')}
 ${[1,0].map(i=>`<g class="c${i}"><defs><linearGradient id="fade${i}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".25"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
 <path id="curve${i}" fill="none" stroke="currentColor" stroke-width="3" d="M32 ${cap?15:111}${m.events.slice(0,n+1).map(e=>'H'+X(e.index)+'V'+Y(cap?e.after[i]:e.totals[i])).join('')}"/>
 <path fill="url(#fade${i})" d="M32 ${cap?15:111}${m.events.slice(0,n+1).map(e=>'H'+X(e.index)+'V'+Y(cap?e.after[i]:e.totals[i])).join('')}V111Z"/><circle cx="${X(n)}" cy="${Y(cap?m.events[n].after[i]:m.events[n].totals[i])}" r="4" fill="currentColor"/></g>`).join('')}</svg><output hidden></output></div>`
}
function config(){
 return `<div class="bar config" data-match="${log.hash}" data-page="${page}"><div class="pick c0">${mech(log.players[0],0,'pick0')}${select('a',names,log.players[0],'Bot A')}</div><b>VS</b><div class="pick c1">${mech(log.players[1],1,'pick1')}${select('b',names,log.players[1],'Bot B')}</div>${seedField(log.seed)}${btn('dice',icon('dice'),'Random seed')}${btn('start','Start duel '+icon('play'),'','primary')}<span class="spacer"></span>${btn('guide',icon('book')+'Bot guide')}${btn('help','Quick start')}</div>`
}
function controls(){
 return `<div class="controls bar"><span class="status ${playing?'running':''}">${playing?'Playing':pos===59?'Finished':'Paused'}</span>${btn('reset',icon('reset'),'Restart at order 1 (R)')}${btn('prev',icon('prev'),'Previous order (←)')}${btn('play',icon(playing?'pause':'play'),playing?'Pause (Space)':'Play (Space)','primary')}${btn('next',icon('next'),'Next order (→)')}
 <strong>Leg ${1+Math.floor(pos/30)}/2</strong><input type="range" aria-label="Jump to order" id="scrub" min="0" max="59" value="${pos}" style="--played:${pct(pos/59)}"><b>${pad(pos+1)} / 60</b>${select('speed',['0.5×','1×','2×','4×'],speed+'×','Playback speed')}</div>`
}
function side(i       ,e     ){
 const name=log.players[i]
 return `<div class="team c${i} ${e.winner===i?'won':''}"><div class="portrait">${mech(name,i,'hero'+i)}</div><div class="readout">
 <small>SEAT ${e.priority===i?'01 · PRIORITY':'02'}</small><h1>${name}</h1><div class="style">${roles[names.indexOf(name)]||bots[name].style}</div>
 <div class="score">${pad(e.totals[i])} <small>PTS</small></div>
 <div class="capacity">Capacity <b>${e.after[i]} / 24</b></div><div class="meter"><i style="--before:${pct(e.before[i]/24)};width:${pct(e.after[i]/24)}"></i></div>
 </div><div class="bid"><span>Bid</span> <strong>${bid(e.bids[i])}</strong> ${e.winner===i?'<b>+'+e.profit+' PTS</b>':''}</div></div>`
}
function outcome(e     ){
 return e.winner<0?'Unclaimed · '+(e.ceiling<=3*e.size?'Ceiling ≤ cost':'No eligible bid'):log.players[e.winner]+' wins · '+e.reasons[e.winner]
}
function live(e     ){
 return config()+fingerprint()+`<section class="arena panel">${runway()}${side(0,e)}${side(1,e)}
 <div class="order"><small>LEG 0${e.priority+1} <em>/</em> ORDER ${pad(pos%30+1)}</small>
 <div class="crate">${cargo()}</div><div class="spec">${['Load','Cost','Ceiling'].map((s,i)=>`<div>${s}<b>${[e.size,e.size*3,e.ceiling][i]}</b></div>`).join('')}</div></div>
 <div class="result c${e.winner}">${e.winner>=0?icon('league'):''}${outcome(e)}</div>
 ${pos===59?`<div class="victory"><small>DUEL COMPLETE · ${log.seed}</small><h1>${log.winner<0?'':mech(log.players[log.winner],log.winner,'champ')}${log.winner<0?'Draw':log.players[log.winner]+' wins'}</h1>${log.players.join(' vs ')} · ${log.totals.join(' – ')}<p>Leg 1　${log.legs[0].join(' : ')}　 /　 Leg 2　${log.legs[1].join(' : ')}</p><p>Capacity used · ${[0,1].map(i=>pct((48-log.events[29].after[i]-e.after[i])/48)).join(' / ')}</p>
 ${highlights()}${btn('page:1','Replay')}${btn('export','Export JSON')}${btn('again','Rematch','','primary')}</div>`:''}</section>`+controls()+`<div class="grid"><section class="panel"><h3>${icon('line')}Score progression <span class="spacer"></span>${legend()}</h3>${chart(log,pos)}</section><section class="panel"><h3>${icon('list')}Auction feed<span class="spacer"></span>${btn('page:1','Replay Lab →')}</h3><div class="feed labels"><span>Leg / Order</span><span>Winner</span><span>Bids A / B</span><span>Profit</span></div>${log.events.slice(Math.max(0,pos-3),pos+1).reverse().map(f=>btn('turn:'+f.index,`<span>${label(f.index)}</span><b class="c${f.winner}">${log.players[f.winner]??'Unclaimed'}</b><span>${bid(f.bids[0])} / ${bid(f.bids[1])}</span><strong>+${f.profit}</strong>`,label(f.index)+' · '+outcome(f)+' · inspect order','feed')).join('')}</section></div><p class="foot">Lowest valid bid wins · Profit = bid − 3 × load · Seat 1 breaks ties · Capacity resets when seats swap</p>`
}
function highlights(){
 const best=log.events.filter(e=>e.winner>=0&&(log.winner<0||e.winner===log.winner)).sort((a,b)=>b.profit-a.profit)[0]
 const lead=log.events.filter(swing).at(-1)
 return '<div>'+(best?btn('turn:'+best.index,'Top gain · '+label(best.index)+' +'+best.profit):'')+(lead?btn('turn:'+lead.index,'Lead · '+label(lead.index)):'')+'</div>'
}
function legend(){return log.players.map((p,i)=>`<span class="c${i}">● ${p}</span>`).join('')}
function replay(e     ){
 return `<div class="bar"><h2>Replay Lab</h2><select id="history" aria-label="Duel history">${historyList.map((m,i)=>`<option value="${i}" ${m.hash===log.hash?'selected':''}>${m.players.join(' vs ')} · ${m.seed} · ${m.hash.slice(0,6)}</option>`).join('')}</select><span class="spacer"></span>${btn('export','Export JSON')}</div>
 ${fingerprint()}<details><summary>Duel setup · Custom settings follow unchanged bots</summary>${config()}</details>
 <section class="panel"><h3>Decision Inspector <span class="spacer"></span><span>◆ Lead change · Height = profit</span> ${legend()}</h3><div class="legLabels"><span>Leg 1 · ${log.players[0]} has priority</span><span>Leg 2 · ${log.players[1]} has priority</span></div><div class="timeline">${log.events.map(f=>btn('turn:'+f.index,`${swing(f)?'◆':''}<i style="height:${(5+f.profit*3)*100/87}%"></i>`,label(f.index)+' · '+outcome(f)+' +'+f.profit,'c'+f.winner+(f.index===pos?' chosen':''))).join('')}</div>${controls()}<div class="legjump">${log.legs.map((leg,i)=>btn('turn:'+(i*30+pos%30),'Leg '+(i+1)+' · '+leg.join(' / ')+' pts','Same order in leg '+(i+1))).join('')}</div></section>
 <div class="grid equal"><section class="panel"><h3>Order ${pad(pos%30+1)} · Leg ${1+e.priority}<span class="spacer"></span><span>Load ${e.size}　 Cost ${e.size*3}　 Ceiling ${e.ceiling}</span></h3>
 ${log.players.map((p,i)=>`<div class="decision c${i}">${mech(p,i,'rep'+i)}<div><b>${p} · Seat ${e.priority===i?1:2} · Bid ${bid(e.bids[i])}</b><p>${e.reasons[i]} · Capacity ${e.before[i]} → ${e.after[i]}</p>${explain(e,i)}</div></div>`).join('')}
 <h3 class="c${e.winner}">${outcome(e)} ${e.winner>=0?' · '+e.bids[e.winner]+' − '+3*e.size+' = +'+e.profit:''}</h3></section>
 <section class="panel"><h3>${btn("curve",capacityMode?"Capacity":"Running score","Toggle capacity / score")} <span class="spacer"></span>${(capacityMode?e.after:e.totals).join('　/　')}</h3>${chart(log,pos)}<h3>What if? · Opportunity cost</h3>
 <div class="bar">${select('who',['A · '+log.players[0],'B · '+log.players[1]],(e.winner===1?'B · ':'A · ')+log.players[+(e.winner===1)])}<input id="alt" placeholder="Pass" type="number" aria-label="Alternative bid, blank to pass">${btn('what','Simulate','','primary')}</div><p id="whatResult" role="status">Leave blank to pass and reprice future orders. Recorded totals stay fixed.</p></section></div>`
}
function leagueView(){
 const keys=['name','wins','draws','losses','points','avg','total','rate','eff','sd']
 const rows=league.rows.slice().sort((a,b)=>(asc?1:-1)*(sortKey==='name'?a.name.localeCompare(b.name):(a       )[sortKey]-(b       )[sortKey]))
 const history=league.matches.filter(m=>filterPair.every(p=>m.players.includes(p)))
 return `<div class="bar"><h2>Global League</h2>${btn("standings","JSON")}<span>${league.matches.length} duels · ${league.matches.length*2} legs</span><span class="spacer"></span>${seedField(leagueSeed)}${select('count',[1,3,5,10],count,'Seed count')} seeds ${btn('league','Run league','','primary')}</div>
 <div class="grid league"><section class="panel"><h3>${icon('league')}Standings<span class="spacer"></span> Win +3　 Draw +1</h3><table><thead><tr><th>#</th>${keys.map((k,i)=>'<th>'+btn('sort:'+k,['Bot','W','D','L','Pts','Avg','Total','Win %','P/u','SD'][i]+(sortKey===k?(asc?' ↑':' ↓'):''),'Sort by '+k)+'</th>').join('')}</tr></thead>
 <tbody>${rows.map(r=>`<tr><td>${league.rows.indexOf(r)+1}</td><td><div class="identity">${mech(r.name,names.indexOf(r.name)%2,'lg'+names.indexOf(r.name))}${r.name}</div></td><td>${r.wins}</td><td>${r.draws}</td><td>${r.losses}</td><td class="c0"><b>${r.points}</b></td><td>${r.avg.toFixed(1)}</td><td>${r.total}</td><td><div class="rate" style="--rate:${pct(r.rate)}">${pct(r.rate)}</div></td><td>${r.eff.toFixed(1)}</td><td>${r.sd.toFixed(1)}</td></tr>`).join('')}</tbody></table></section>
 <section class="panel"><h3>Head to head <span class="spacer"></span>Row wins</h3><div class="matrix"><i></i>${names.map((_,i)=>'<span>'+(i+1)+'</span>').join('')}
 ${names.map((a,i)=>`<span>${i+1} ${a}</span>`+names.map((b,j)=>{
 if(i===j)return '<span>–</span>'
 const ms=league.matches.filter(m=>m.players.includes(a)&&m.players.includes(b))
 const diff=sum(ms.map(m=>m.winner<0?0:m.players[m.winner]===a?1:-1))
 return btn('pair:'+i+','+j,ms.filter(m=>m.players[m.winner]===a).length+'',a+' vs '+b+' · Open history',diff>0?'good':diff<0?'bad':'')
 }).join('')).join('')}</div><p><span class="c0">● Winning record</span>　<span class="c1">● Losing</span>　● Even</p><p>Select a cell to inspect its duels.</p></section></div>
 <section class="panel"><h3>Match history · ${filterPair.join(' vs ')||'All pairs'} ${filterPair.length?btn('clear','Show all'):''}</h3><div class="matches">${history.map(m=>btn('match:'+league.matches.indexOf(m),m.players.join(' vs ')+'　'+m.totals.join(' – ')+'　'+m.seed+' ↗')).join('')}</div></section>`
}
                                 
let library          =[]
try{library=read('library',[]).slice(0,40).filter((v        )=>names.includes(v.name)).map((v        )=>({name:v.name,t:settings(v.t)}))}catch{}
let tx=standard,ty=standard,labOpen=false,opponent='Oracle'
function variantNames(){return ['Load version',...library.map((v,i)=>v.name+' #'+(i+1))]}
function downloadData(name       ,data    ){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([canonical(data)],{type:'application/json'}))
 a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function laboratory(){
 return `<details id="lab" ${labOpen?'open':''}><summary>Strategy Laboratory · Tune & save versions</summary>
 <div class="grid equal">${[tx,ty].map((t,i)=>`<section class="panel">
 <h3>${i?'Y':'X'} · ${[x,y][i]} ${select('load'+i,variantNames(),'Load version')}</h3>
 ${(['risk','space','floor']         ).map((key,j)=>`<label class="tuner">${['Price risk','Space reserve','Min profit'][j]}<input type="range" id="${key+i}" min="${[0,50,1][j]}" max="${[100,100,25][j]}" value="${t[key]}"><b>${t[key]}</b></label>`).join('')}
 <div class="bar">${btn('save:'+i,'Save version')}${btn('defaults:'+i,'Reset')}${btn('tune:'+i,'JSON')}</div></section>`).join('')}</div>
 <div class="bar">Test on ${base} against ${select('opponent',names,opponent)} ${btn('trial:0','Play X')}${btn('trial:1','Play Y')}</div>
 <p>Higher risk raises prices. More reserve rejects bids below a share of future value. Minimum profit skips small margins. Release to retest both versions.</p></details>`
}
function recalc(){
 comparison=compare(seeds(base,runs),x,y,tx,ty);selected=0
}
function evolve(){
 const {results,rivals,pairs,changes}=comparison
 const chosen=changes[selected]
 const edges=rivals.map(name=>({name,d:sum(pairs.filter(([m])=>m.players[1]===name).map(([a,b])=>b.totals[0]-a.totals[0]))})).sort((a,b)=>b.d-a.d)
 const perf=(title       ,ms          ,kind       )=>{
 const values=[0,1].map(i=>sum(ms.map(p=>p[i].totals[0])))
 return `<div class="perf">${btn(kind+":"+pairs.indexOf(ms[0]),title,"Inspect first changed order in "+title)}<div>${values.map((v,i)=>`<div class="c${i}"><i style="width:${82*v/Math.max(1,...values)}%"></i> ${v}</div>`).join('')}</div><strong>${delta(values[1]-values[0])}</strong></div>`
 }
 return `<div class="bar"><h2>Strategy Evolution</h2>${select('x',names,x,'Version X')} → ${select('y',names,y,'Version Y')}<span class="spacer"></span>${seedField(base)}${select('runs',[1,3,5,10],runs,'Seeds')} seeds ${btn('compare','Compare','','primary')}</div>
 ${laboratory()}
 <section class="panel"><h3>Paired results · ${pairs.length} duels each · identical orders and seats<span class="spacer"></span>Y − X <strong class="c0">${delta(results[1].total-results[0].total)} pts　${delta(Math.round(100*(results[1].rate-results[0].rate)))} pp</strong>${btn("metrics","JSON")}</h3>
 <div class="grid equal">${results.map((r,i)=>`<div><div class="summary c${i}">${mech([x,y][i],i,'ver'+i)}<div><small>VERSION ${i?'Y':'X'}</small><h2>${[x,y][i]}</h2></div>${['Profit','Wins','Pts/unit','Used'].map((k,j)=>`<div>${k}<b>${[r.total,pct(r.rate),r.eff.toFixed(2),pct(r.util)][j]}</b></div>`).join('')}</div><p>Won ${r.won} · Avg bid ${r.bid?.toFixed(2)??'—'} · Variance ${r.variance.toFixed(1)} · Legs ${r.legs.join(' / ')}</p></div>`).join('')}</div></section>
 <div class="grid equal"><section class="panel"><h3>Profit by opponent</h3><p>Y − X · Best vs ${edges[0].name} ${delta(edges[0].d)} · Worst vs ${edges[2].name} ${delta(edges[2].d)}</p>${rivals.map(r=>perf(r,pairs.filter(p=>p[0].players[1]===r),'rival')).join('')}<h3>Profit by seed</h3>${seeds(base,runs).map(s=>perf(s,pairs.filter(p=>p[0].seed===s),'seed')).join('')}</section>
 <section class="panel"><h3>${changes.length} changed orders<span class="spacer"></span><span class="c0">${changes.filter(c=>c.d>0).length} improved</span> <span class="c1">${changes.filter(c=>c.d<0).length} regressed</span></h3>
 ${chosen?[chosen.e,chosen.f].map((e,i)=>`<p class="c${i}">${btn('inspect:'+i,'Open '+[x,y][i]+' ↗')} Bid ${bid(e.bids[0])} vs ${bid(e.bids[1])} · ${e.reasons[0]} · ${e.winner<0?'Unclaimed':pairs[chosen.p][i].players[e.winner]+' +'+e.profit}</p>`).join(''):'No outcomes changed.'}
 <div class="changes">${changes.map((c,i)=>btn('change:'+i,`<span>${label(c.i)}</span>${pairs[c.p][0].players[1]} · ${pairs[c.p][0].seed}<b>${gain(c.e)} → ${gain(c.f)}</b><strong class="c${+(c.d<0)}">${delta(c.d)}</strong>`,'Inspect change',selected===i?'chosen':'')).join('')}</div></section></div>`
}
function developer(){
 const ms=seeds(stressBase,stressN).map(s=>simulate(s,[stressName,stressRival]))
 const r=stats(ms)
 return `<div class="bar"><h2>Developer Hub</h2><span class="spacer"></span>${rules} · Schema ${log.schema} ${btn('verify','Verify replay')}${btn('export','Export JSON','','primary')}<label class="upload">Import JSON<input id="file" type="file" accept=".json"></label></div>
 <section class="panel"><h3>${log.players.join(' vs ')} · ${log.seed}</h3><p class="mono">${log.hash}</p></section>
 <div class="grid equal"><section class="panel"><h3>JavaScript bot interface</h3>
 <p>Add a trusted strategy to src/bots.ts before names is defined. Run node build.mjs and reopen the game. Give each revision a new name.</p>
 <pre>registerBot('Courier', 'Lean', 'Small loads only',
  ({size, ceiling, capacity, left}, random) => {
    const cost = 3 * size
    if (size > capacity || size > 2) return null
    return ceiling > cost ? cost + 1 : null
  })</pre>
 <p>Frozen view · size 1–5, ceiling 8–28, own capacity 0–24, left 30–1 including now. random() returns a seeded value in [0,1). Submit an integer above cost and at most the ceiling. Pass with null.</p>
 <h3>Strategy library</h3>${names.map(n=>`<details><summary>${n} · ${roles[names.indexOf(n)]||bots[n].style}</summary><p>${guides[names.indexOf(n)]||bots[n].insight}</p></details>`).join('')}</section>
 <section class="panel"><h3>Seed stress test</h3><div class="bar">${select('stressName',names,stressName)} vs ${select('stressRival',names,stressRival)}${seedField(stressBase)}</div><div class="bar">${select('stressN',[10,20,50,100],stressN)} seeds ${btn('stress','Run test','','primary')}</div>
 <p>Mean ${r.avg.toFixed(1)} · Worst ${Math.min(...r.scores)} · Best ${Math.max(...r.scores)} · SD ${r.sd.toFixed(1)}</p>
 <div class="timeline stress">${r.scores.map((v,i)=>btn('stressMatch:'+i,'<i style="height:'+Math.max(2,80*v/Math.max(1,...r.scores))+'px"></i>',ms[i].seed+' · '+v+' pts','c0')).join('')}</div>
 <h3>Strategy DNA · ${stressName}</h3>${dna(ms).map((v,i)=>`<div class="perf"><span>${['Aggression','Efficiency','Conservation','Selectivity','Adaptation','Consistency'][i]}</span><div class="c0"><i style="width:${pct(v)}"></i></div>${pct(v)}</div>`).join('')}
 <h3>Mean profit by opponent</h3>${names.filter(p=>p!==stressName).map(p=>p+' '+stats(seeds(stressBase,stressN).map(s=>simulate(s,[stressName,p]))).avg.toFixed(1)).join(' · ')}</section></div>`
}
function profile(name       ){
 const row=league.rows.find(r=>r.name===name) ?? {wins:0,draws:0,losses:0,eff:0}
 return `League · ${row.wins}W ${row.draws}D ${row.losses}L · ${row.eff.toFixed(2)} pts/unit`
}
function showGuide(guide        ){
 const dialog=$('dialog')                     ;
 dialog.onclose=()=>dialog.replaceChildren()
 dialog.innerHTML=`<h2 id="dialogTitle">${guide?'Bot guide':'How to play'}${btn('close',icon('close'),'Close')}</h2>`+
 (guide?names.map((name,i)=>`<div class="decision">${mech(name,i%2,'help'+i)}<div><b>${name}</b> · ${roles[names.indexOf(name)]||bots[name].style}<p>${guides[i]||bots[name].insight}</p>${profile(name)}</div></div>`).join(''):
 `<h3>Set up a duel</h3><p>Pick two bots and a seed, then start the duel. The bots bid automatically. Reuse a seed to compare strategies on the same orders.</p>
 <h3>Win the most profit</h3><p>The lowest valid bid wins. A bid must exceed cost (3 × load) and cannot exceed the ceiling. Seat 1 wins ties. Only the winner spends capacity and earns the bid minus cost.</p>
 <h3>Watch both legs</h3><p>After 30 orders, seats swap, capacity resets to 24, and the same orders repeat. Scores carry over. Select an auction in the feed to test a different bid in Replay.</p>
 <h3>Try one · Load 2, ceiling 14</h3><p>Which sealed bid wins?</p><div class="bar">${btn('quiz:6','6')}${btn('quiz:10','10')}${btn('quiz:13','13')}</div><p id="answer" aria-live="polite"></p>${btn('demo','Play example duel','','primary')}
 <h3>Keyboard controls</h3><p><kbd>Space</kbd> Play or pause　 <kbd>←</kbd> <kbd>→</kbd> Step　 <kbd>R</kbd> Restart</p>${btn('guide',icon('book')+'Bot guide')}`)
 if(!dialog.open)dialog.showModal()
 else dialog.querySelector('button')?.focus()
 dialog.scrollTop=0
}
function render(){
 const focused=document.activeElement               ;
 const action=focused?.dataset.act
 const configForm=document.querySelector('.config')
 const keepConfig=configForm?.dataset?.match===log.hash && configForm?.dataset?.page===String(page)
 const expanded=keepConfig && configForm?.closest('details')?.open

 head()
 const e=log.events[pos]
 $('main').innerHTML=[()=>live(e),()=>replay(e),leagueView,evolve,developer][page]()
 if(keepConfig){
   $('.config').replaceWith(configForm )
   if(expanded)configForm .closest('details') .open=true
 }
 const target=action?Array.from(document.querySelectorAll('button[data-act]')).find(b=>(b               ).dataset.act===action):focused?.id?document.getElementById(focused.id):null
 if(target && target!==focused)(target               ).focus({preventScroll:true})
}
function stop(){playing=false;clearTimeout(timer)}
function step(n       ){
 pos=Math.max(0,Math.min(59,n))
 if(pos===59)stop()
 render()
}
function schedule(){
 clearTimeout(timer)
 if(playing)timer=window.setTimeout(()=>{step(pos+1);beep();schedule()},1600/speed)
}
async function openMatch(m      ,n=0){
 log=await record(m.seed,m.players,m.config,m.schema===1);remember();page=1;window.scrollTo(0,0);step(n)
}
async function act(action       ){
 const [key,arg]=action.split(':'),n=Number(arg)
 if(key==='close'){($('dialog')                     ).close();return}
 if(key==='guide'||key==='help'){pauseForEdit();showGuide(key==='guide');return}
 if(key==='audio'){
   audioOn=!audioOn;save('sound',audioOn);beep()
   const button=$('[data-act="audio"]')
   button.title=audioOn?'Mute effects':'Enable effects'
   button.setAttribute('aria-label',button.title)
   button.innerHTML=icon(audioOn?'sound':'mute')
   return
 }
 if(key==='dice'){($('#seed')                    ).value=crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase();return}
 if(key==='play'){
   if(playing)stop()
   else{if(pos===59)pos=0;playing=true;schedule()}
   render();return
 }
 stop()
 switch(key){
 case 'page':page=n;window.scrollTo(0,0);break
 case 'start':log=await record(value('#seed'),[value('#a'),value('#b')],log.players.map((p,i)=>p===value(i?'#b':'#a')?log.config?.[i]??standard:standard));remember();pos=0;playing=page===0;schedule();break
 case 'again':pos=0;playing=true;schedule();break
 case 'demo':($('dialog')                     ).close();log=await record('NEXUS-29',['Nexus II','Chaos']);remember();page=0;pos=8;playing=true;schedule();break
 case 'quiz':$('#answer').textContent=arg==='10'?'Correct. 10 wins, earns 4 and spends 2 capacity.':'Try again. Cost is 6. The lower valid bid wins.';return
 case 'reset':pos=0;break
 case 'prev':return step(pos-1)
 case 'next':step(pos+1);beep();return
 case 'turn':if(page!==1)window.scrollTo(0,0);page=1;return step(n)
 case 'curve':capacityMode=!capacityMode;break
 case 'verify':{
   const original=log,raw=exportDuelLog(original)
   for(let i=0;i<5;i++)await importDuelLog(raw)
   verified.add(original.hash)
   notify('Verified ×5 · all 60 events and SHA-256 match');break
 }
 case 'what':{
  const side=($('#who')                     ).selectedIndex
  const alt=value('#alt'),b=alt===''?null:Number(alt)
  const old=log.events[pos]
  if(($('#alt')                    ).validity.badInput||b!==null&&validate({...old,capacity:old.before[side],left:30-pos%30},b)!=='Eligible')throw Error('Enter an affordable integer above cost up to the ceiling, or clear to pass')
  const m=simulate(log.seed,log.players,{index:pos,side,bid:b},log.config,log.schema===1)
  const e=m.events[pos]
  $('#whatResult').textContent='Hypothetical · '+bid(old.bids[side])+' → '+bid(b)+' · '+outcome(old)+' → '+e.reasons[side]+' · '+outcome(e)+' · Final '+m.totals.join(' / ')+' vs recorded '+log.totals.join(' / ')+' · Δ score '+delta(m.totals[side]-log.totals[side])+' · Δ profit now '+delta(gain(e,side)-gain(old,side))+' · Δ capacity now '+delta(e.after[side]-old.after[side])+' · Later profit '+delta(m.totals[side]-log.totals[side]-gain(e,side)+gain(old,side))+' after repricing from the new state.'
  return
 }
 case 'standings':return downloadData('league',league)
 case 'league':{
  const s=value('#seed'),k=Number(value('#count'))
  const games        =[]
  const control=$('[data-act="league"]')                     
  control.disabled=true
  try{
    for(const seed of seeds(s,k)){
     control.textContent='Playing '+(games.length/36+1)+' / '+k
     await new Promise(resolve=>setTimeout(resolve,10))
     if(!control.isConnected)return
     games.push(...roundRobin([seed]).matches)
    }
    league=standings(games)
  }finally{control.disabled=false;control.textContent='Run league'}
  leagueSeed=s;count=k;filterPair=[];break
 }
 case 'sort':asc=arg===sortKey?!asc:arg==='name';sortKey=arg;break
 case 'pair':filterPair=arg.split(',').map(i=>names[+i]);render();$('.matches').scrollIntoView({block:'center'});return
 case 'clear':filterPair=[];break
 case 'match':return openMatch(league.matches[n])
 case 'seed':case 'rival':{
  const first=comparison.pairs[n][0]
  const index=comparison.changes.findIndex(c=>{
    const m=comparison.pairs[c.p][0]
    return key==='seed'?first.seed===m.seed:first.players[1]===m.players[1]
  })
  if(index<0){notify('No changed outcomes in this group');return}
  selected=index;render();$('.changes .chosen').scrollIntoView({block:'nearest'});return
 }
 case 'trial':{
   log=await record(base,[[x,y][n],opponent],[[tx,ty][n]])
   remember();page=0;pos=0;window.scrollTo(0,0);playing=true;schedule();break
 }
 case 'metrics':return downloadData('paired',{x,y,tx,ty,seeds:seeds(base,runs),...comparison})
 case 'tune':return downloadData('strategy',{name:[x,y][n],t:[tx,ty][n]})
 case 'save':{
  if(library.length>=40)throw Error('40 saved versions. Export settings as JSON.')
  library.push({name:[x,y][n],t:[tx,ty][n]});labOpen=true;notify(save('library',library)?'Saved version #'+library.length:'Stored in memory only. Export JSON before closing.');break
 }
 case 'defaults':if(n)ty=standard;else tx=standard;labOpen=true;recalc();break
 case 'compare':{
  const a=value('#x'),b=value('#y'),s=value('#seed'),k=Number(value('#runs'))
  if(a===b&&canonical(tx)===canonical(ty))throw Error('Adjust one version in Strategy Laboratory')
  comparison=compare(seeds(s,k),a,b,tx,ty);base=s;runs=k;x=a;y=b;selected=0;break
 }
 case 'change':{
  const scroll=$('.changes').scrollTop;selected=n;render();$('.changes').scrollTop=scroll;return
 }
 case 'inspect':{
  const c=comparison.changes[selected];return openMatch(comparison.pairs[c.p][n],c.i)
 }
 case 'stress':{
  const s=value('#seed')
  simulate(s,[stressName,stressRival])
  stressName=value('#stressName');stressRival=value('#stressRival');stressBase=s;stressN=Number(value('#stressN'));break
 }
 case 'stressMatch':return openMatch(simulate(seeds(stressBase,stressN)[n],[stressName,stressRival]))
 case 'export':{
  return downloadData('duel-'+log.hash.slice(0,12),log)
 }
 }
 render()
}
const fail=(err      )=>notify(err.message)
document.addEventListener('toggle',ev=>{if((ev.target               ).id==='lab')labOpen=(ev.target                      ).open},true)
document.addEventListener('click',ev=>{
 const button=(ev.target           ).closest('button')
 if(button)act(button.dataset.act ).catch(fail)
})
function pauseForEdit(){
 if(!playing)return
 stop()
 const play=$('[data-act="play"]')
 play.title='Play (Space)'
 play.setAttribute('aria-label',play.title)
 play.innerHTML=icon('play')
 $('.status').classList.remove('running')
 $('.status').textContent='Paused'
}
document.addEventListener('focusin',ev=>{
 if((ev.target           ).matches('.config input,.config select,#alt,#who,#history,#scrub'))pauseForEdit()
})
document.addEventListener('pointerdown',ev=>{
 if((ev.target           ).closest('.config,#scrub,#history,#who,#alt'))pauseForEdit()
})
document.addEventListener('input',ev=>{
 const t=ev.target                    ;
 if(t.closest('.tuner'))t.nextElementSibling .textContent=t.value
 if(t.id==='a'||t.id==='b'){
   const i=+(t.id==='b')
   t.previousElementSibling .outerHTML=mech(t.value,i,'pick'+i)
 }
 if(t.id==='scrub'){
   t.style.setProperty('--played',pct(+t.value/59))
   $('.controls b').textContent=pad(+t.value+1)+' / 60'
 }
})
document.addEventListener('pointermove',ev=>{
 const plot=(ev.target           ).closest('.plot')
 const tip=document.querySelector('.plot output')               ;
 if(!tip)return
 if(!plot){tip.hidden=true;return}
 const box=plot.querySelector('svg') .getBoundingClientRect()
 const n=Math.round(((ev.clientX-box.left)/box.width*650-32)/10)-1
 tip.hidden=n<0||n>pos
 if(tip.hidden)return
 tip.textContent=label(n)+' · '+(page===1&&capacityMode?log.events[n].after:log.events[n].totals).join(' : ')
 tip.style.left=Math.min(box.width-tip.offsetWidth,Math.max(0,ev.clientX-box.left-60))+'px'
})
document.addEventListener('change',async ev=>{
 const t=ev.target                    ;
 try{
 if(t.id==='opponent'){opponent=t.value;return}
 if(t.closest('#lab')||t.id==='x'||t.id==='y'){
   const i=Number(t.id.slice(-1))
   if(t.id.startsWith('load')){
    const v=library[(t       ).selectedIndex-1]
    if(!v)return
    if(i){ty=v.t;y=v.name}else{tx=v.t;x=v.name}
   }else{
    x=value('#x');y=value('#y')
    if(t.closest('.tuner')){
     const tune=settings({risk:+value('#risk'+i),space:+value('#space'+i),floor:+value('#floor'+i)})
     if(i)ty=tune;else tx=tune
    }
   }
   labOpen=($('#lab')                      ).open
   recalc();render();return
 }
 switch(t.id){
 case 'speed':speed=parseFloat(t.value);save('speed',speed);schedule();break
 case 'scrub':stop();step(+t.value);$('#scrub').focus();break
 case 'history':stop();log=historyList[+t.value];step(0);break
 case 'file':{
 const file=t.files?.[0];if(!file)return
 t.value=''
 if(file.size>500000)throw Error('File exceeds 500 KB')
 log=await importDuelLog(await file.text());remember();page=1;step(0);notify('Verified replay imported')
 }
 }
 }catch(err){fail(err         )}
})
document.addEventListener('keydown',ev=>{
 if(($('dialog')                     ).open||page>1||ev.altKey||ev.metaKey||ev.ctrlKey||(ev.target           ).matches('input,select,textarea,summary,button'))return
 const a=({' ':'play',ArrowLeft:'prev',ArrowRight:'next',r:'reset'}                         )[ev.key]
 if(a){ev.preventDefault();act(a).catch(fail)}
})
async function boot(){
 log=await record('NEXUS-29',['Nexus II','Chaos'])
 for(const item of read('history',[]).slice(0,50)){
  try{
    const h=await record(item.seed,item.players,item.config,item.schema===1)
    if(h.hash===item.hash)historyList.push(h)
  }catch{}
 }
 remember()
 render()
}
boot().catch(fail)
