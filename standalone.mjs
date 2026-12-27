import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const read=path=>readFileSync('game/'+path,'utf8')
const image='data:image/png;base64,'+readFileSync('game/assets/roster.png').toString('base64')
const hashes=[]
const html=read('index.html').replace('<link rel="stylesheet" href="assets/theme.css">',()=>'<style>'+read('assets/theme.css').replace('roster.png',image)+'</style>')
.replace(/<script src="([^.]+\.js)"><\/script>/g,(_,name)=>{
 const code=read(name).replace(/\r\n?/g,'\n')
 hashes.push("'sha256-"+createHash('sha256').update(code).digest('base64')+"'")
 return '<script>'+code+'</script>'
}).replace('connect-src', 'script-src '+hashes.join(' ')+'; connect-src')
writeFileSync(process.argv[2]||'Nexus-BotArena.html',html)
