const icons                      ={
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
function icon(k       ){return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`}
function mech(name       ,side       ,id       ){
 const j=names.indexOf(name),c=side?'#ff762c':'#18e3ff',light=side?'#ffe6a6':'#ddffff'
 const crest=['56,79 20,0 81,54','42,93 36,26 79,55','37,91 10,51 78,65','55,73 6,5 43,86','45,92 50,24 74,50','56,82 8,34 72,66','44,89 19,14 78,71','45,82 28,28 76,60','45,90 12,8 80,58'][j]
 const poly=(pts       ,f       ,s='#071021')=>`<polygon points="${pts}" fill="${f}" stroke="${s}" stroke-width="1.4"/>`
 const steel='url(#s'+id+')',paint='url(#p'+id+')'
 const half=poly('112,143 62,148 13,167 0,211 112,219',steel)+poly('0,206 16,169 58,156 76,178 38,180 23,207',paint)+
 poly('15,196 26,179 59,171 36,186',light,c)+poly('40,210 66,178 112,198 112,225',steel)+
 poly(crest,paint)+poly('42,78 65,40 112,23 112,157 76,150 49,120',steel)+
 poly('43,72 62,46 99,33 85,69 55,93',paint)+poly('38,79 54,74 68,103 61,138 41,119',steel)+
 poly('41,92 47,88 56,112 50,123',c)+poly('58,84 112,92 112,151 78,132','#020917')+
 poly('54,82 78,56 98,69 112,98 92,95',steel)+
 poly(j%3===0?'62,92 111,102 111,115 75,109':j%3===1?'64,95 110,101 110,110 67,108':'61,90 109,104 103,114 79,110',c,c)+
 poly('68,96 105,104 98,108 77,104',light,light)+
 poly('56,103 77,116 100,121 91,149 68,139',paint)+poly('73,125 97,134 100,165 78,151',steel)+
 poly('84,127 112,114 112,171 96,165',steel)+
 [0,1,2].map(n=>`<path d="M96 ${136+n*7}l12 4" stroke="${n===0?c:'#040917'}" stroke-width="3"/>`).join('')
 return `<svg class="mech" viewBox="0 0 224 210" aria-label="${name} robot" role="img"><defs>
 <linearGradient id="s${id}" x2=".4" y2="1"><stop stop-color="#dceafa"/><stop offset=".22" stop-color="#60728b"/><stop offset=".52" stop-color="#25354c"/><stop offset="1" stop-color="#080f20"/></linearGradient>
 <linearGradient id="p${id}" x2=".6" y2="1"><stop stop-color="${light}"/><stop offset=".32" stop-color="${c}"/><stop offset="1" stop-color="#121e30"/></linearGradient></defs>
 <g>${half}</g><g transform="translate(224 0) scale(-1 1)">${half}</g>
 ${poly('86,42 112,19 138,42 127,79 112,98 97,79',steel)}
 ${poly('101,44 112,31 123,44 112,76',paint)}
 ${j%2?poly('79,63 112,73 145,63 112,95',paint):''}
 <path d="M67 100l33 7m24 0 33-7" stroke="${light}" stroke-width="4" style="filter:drop-shadow(0 0 6px ${c})"/></svg>`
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
