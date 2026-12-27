const icons:Record<string,string>={
 help:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.1",close:"M5 5l14 14M19 5 5 19",book:"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
 arena:'M3 4l5 1 12 13-2 2L5 8zM15 17l3-3M4 20l5-5M14 10l5-5 2-1-1 4-4 4M6 14l4 4',
 replay:'M3 11a9 9 0 1 1 2 7M3 4v7h7M10 8l6 4-6 4z',
 league:'M6 4h12v4q0 8-6 8T6 8zM6 6H2q0 7 5 7M18 6h4q0 7-5 7M12 16v4M7 21h10',
 evolve:'M3 4c14 0 4 16 18 16M3 20C17 20 7 4 21 4M7 6h10M7 18h10',
 dev:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
 play:'M6 4l13 8-13 8z',pause:'M8 5v14M16 5v14',prev:'M18 5L7 12l11 7zM5 5v14',next:'M6 5l11 7-11 7zM19 5v14',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 dice:'M3 3h18v18H3zM7 7h1M12 12h1M16 17h1',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',sound:'M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6M19 6q6 6 0 12',
 line:'M2 18l6-7 5 3 8-10M16 4h5v5',list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
 box:'M2 7l10-5 10 5v10l-10 5-10-5zM2 7l10 5 10-5M12 12v10',
 check:'M4 12l5 5L20 6'
}
function icon(k:string){return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`}
function mech(name:string,side:number,id:string){
 const j=['Blitz','Titan','Oracle','Chaos','Sentinel','Phantom','Quantum','Nexus I','Nexus II'].indexOf(name)
 const index=j<0?0:j
 return `<span aria-hidden="true" class="mech bot${side}" style="background-position:${index%3*50}% ${Math.floor(index/3)*50}%"></span>`
}
function cargo(){
 return `<svg viewBox="0 0 160 168" class="cargo" aria-label="Delivery container" role="img"><defs>
 <linearGradient id="lid" x2=".6" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#748ba9"/></linearGradient>
 <linearGradient id="shell" x2="1" y2="1"><stop stop-color="#70849b"/><stop offset="1" stop-color="#17203d"/></linearGradient></defs>
 <g stroke="#09112a" stroke-width="3" stroke-linejoin="round">
 <path fill="url(#lid)" d="M7 45L80 6l73 39-73 40z"/>
 <path fill="url(#shell)" d="M7 45l73 40v76L7 120z"/>
 <path fill="#273451" d="M153 45L80 85v76l73-41z"/>
 <path fill="#131c32" d="M19 65l48 26v48l-48-26zM141 65L93 91v48l48-26zM33 45l47-24 46 24-46 25z"/>
 <path fill="#687c9b" d="M28 79l30 16v29l-30-16zM132 79l-30 16v29l30-16z"/>
 <path d="M10 47l70 39 70-39M80 86v71M46 44l34-17 33 17-33 19z" fill="none" stroke="#e7eaff"/>
 <path d="M10 57l62 34m16 0 62-34M10 110l62 35m16 0 62-35" stroke="#b49bff" stroke-width="5"/>
 <path d="M33 104V88l20 26V98M127 104V88l-20 26V98" stroke="white" fill="none" stroke-width="4"/></g></svg>`
}
function runway(){
 return `<svg class="floor" viewBox="0 0 1100 240" preserveAspectRatio="none" aria-hidden="true">
 <g stroke="#819fe4" opacity=".21">${Array.from({length:37},(_,i)=>`<path d="M550 80L${(i-18)*105+550} 240"/>`).join('')}
 ${[114,119,127,140,159,185,223].map(y=>`<path d="M0 ${y}h1100"/>`).join('')}</g>
 ${[0,1].map(i=>`<g transform="${i?'translate(1100 0) scale(-1 1)':''}" fill="${i?'#ff762c':'#18dfff'}">
 ${Array.from({length:24},(_,n)=>`<rect x="${n*22}" y="${109-(n*23%39)}" width="17" height="${n*23%39}" opacity=".11"/>`).join('')}
 <path d="M0 208L490 122 0 214M0 132l460-11L0 135M250 240l210-105-200 105" opacity=".7"/></g>`).join('')}
 <g fill="#0a1023" stroke="#9885ff"><ellipse cx="550" cy="144" rx="130" ry="24"/><ellipse cx="550" cy="139" rx="120" ry="21" stroke-width="4" stroke-dasharray="28 5"/><ellipse cx="550" cy="137" rx="96" ry="16" fill="#433684"/></g></svg>`
}
