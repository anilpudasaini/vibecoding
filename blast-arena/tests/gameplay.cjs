const fs=require('fs'),vm=require('vm'),assert=require('node:assert')
let html=fs.readFileSync('index.html','utf8'),code='',matches=0;
for (let [,src,inline] of html.matchAll(/<script(?: src="?([\w.]+)"?)?>([\s\S]*?)<\/script>/g)){
 const t=src?fs.readFileSync(src,'utf8'):inline
 code+=t+'\n;\n'
}
new vm.Script(code)
for(let [,id] of code.matchAll(/\$\('([\w-]+)'\)/g))if(!new RegExp('id="?'+id+'(?=[ ">])').test(html))throw Error('Missing control '+id)
const a=vm.runInNewContext(fs.readFileSync('match.js','utf8')+';ArenaMatch')
for(const n of [9,11,15])for(let level=0;level<7;level++)for(const format of ['Classic','Championship','Deathmatch','Team Battle']){
 const cfg={n,level,format,rounds:format==='Championship'?3:1,shuffle:true}
 const people=a.roster(Array.from({length:a.limit(cfg)},(_,i)=>({id:i,skin:i,nick:'P'+i})))
 const s=a.create(cfg,people,0)
 assert.equal(new Set(s.U.map(v=>v.q)).size,people.length)
 a.advance(s,[{fire:1},{fire:1}],3200)
 assert.equal(s.B.length,2)
 a.advance(s,[],6300)
 assert(!s.U[0].alive&&!s.U[1].alive)
 for(let i=7000;i<200000&&s.phase!=='end';i+=4000)a.advance(s,[],i)
 matches++
}
console.log(matches,'simulation cases passed')
