import {stripTypeScriptTypes} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
for(const name of ['bots','duel','analytics','art','app']){
  const code=readFileSync('src/'+name+'.ts','utf8')
  writeFileSync('game/'+name+'.js',stripTypeScriptTypes(code))
}
