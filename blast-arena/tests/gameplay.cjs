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
 if(format==='Deathmatch'){
   a.advance(s,[],8500)
   assert(s.U[0].alive&&s.U[1].alive,'Deathmatch players should respawn')
   assert(s.U[0].safe>s.t&&s.U[1].safe>s.t,'Respawn shields should be active')
 }
 // Allow the longest round (240s) and every closing ring to finish.
 for(let i=s.stamp+4000;i<=330000&&s.phase!=='end';i+=4000)a.advance(s,[],i)
 assert.equal(s.phase,'end',format+' on '+n+'×'+n+', arena '+level)
 if(format==='Deathmatch')assert.equal(s.t,180)
 matches++
}
console.log(matches,'simulation cases passed')

// Local players spawn on the perimeter, including the fifth player.
for(const n of [9,11,15]){
 const cfg={n,level:3,format:'Classic',rounds:1}
 for(let count=2;count<=a.limit(cfg);count++){
   const people=a.roster(Array.from({length:count},(_,id)=>({id,skin:id})))
   const s=a.create(cfg,people,0)
   const centre=(n*n-1)/2
   assert(!s.U.some(u=>u.q===centre))
   assert.equal(s.I.get(centre),3,'Missing Neon Gardens shield for '+count+' players on '+n+'×'+n)
 }
}
console.log('Neon Gardens local spawn checks passed')
