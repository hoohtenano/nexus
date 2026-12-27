import assert from 'node:assert/strict'
import {readFileSync,readdirSync,statSync} from 'node:fs'
import {buildDossier} from '../vendor/makefun-game.ts'
const dir=process.argv[2]||'out'
const files=readdirSync(dir+'/screenshots')
assert.equal(files.length,4)
for(const file of files){
 const b=readFileSync(dir+'/screenshots/'+file)
 assert.match(file,/^[a-zA-Z0-9_][a-zA-Z0-9_.-]*\.jpg$/)
 assert.ok(b.length<=262144&&b.readUInt16BE(0)===0xffd8&&b.readUInt16BE(b.length-2)===0xffd9)
 const offset=b.indexOf(Buffer.from([255,192]))
 assert.ok(offset>=0)
 const height=b.readUInt16BE(offset+5),width=b.readUInt16BE(offset+7)
 assert.ok(width<=1280&&height>=480&&height<=1280&&width>=480)
 console.log(file,width,height,b.length)
}
const dossier=readFileSync(dir+'/dossier.json')
assert.ok(dossier.length<=1572864)
assert.deepEqual(dossier,Buffer.from(buildDossier(dir,{text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000})))
const game=readdirSync(dir+'/game',{recursive:true})
assert.ok(game.length<=993&&game.every(p=>Buffer.byteLength(p)<1001))
let bytes=0
for(const path of game){
 const file=dir+'/game/'+path
 if(statSync(file).isFile()){
  bytes+=statSync(file).size
  assert.deepEqual(readFileSync(file),readFileSync('game/'+path))
 }
}
assert.ok(bytes<=50331648)
console.log('PASS byte-identical game',bytes,'and regenerated dossier',dossier.length)
