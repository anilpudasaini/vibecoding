// Match rules are separate from the menu, countdown and pause states.
const formats=['Classic','Championship','Deathmatch','Team Battle']
let format='Classic',seriesLength=3,individualBots=3
const timed=()=>format==='Deathmatch'
const teams=()=>format==='Team Battle'
const series=()=>format==='Championship'
const teamNames=['Blue','Red'],teamColors=['#63d6ff','#ff7b89']
const matchSeconds=180,respawnDelay=2,protection=1.8
const side=id=>Math.floor(id/2)
const ally=(a,b)=>teams()&&a!==b&&side(a)===side(b)
const clockText=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
const timeLeft=()=>Math.max(0,Math.ceil((timed()?matchSeconds:deadline)-t))
function selectFormat(i){
  format=formats[i]
  rounds=series()?seriesLength:1
  botCount=teams()?3:individualBots
}
function updateRound(){
  $('seriesLength').hidden=$('rotateLabel').hidden=!series()
  $('bots').hidden=$('botHeading').hidden=teams()
  $('teams').hidden=!teams()
  document.body.classList.toggle('squads',teams())
  document.body.classList.toggle('timed',timed())
  $('roundLabel').hidden=format==='Classic'||mode==='menu'
  $('roundLabel').textContent=series()?'Round '+roundNumber()+' / '+rounds:format
  $('modeNote').textContent={
    Classic:'One life. Last player standing wins.',
    Championship:'Highest total score across all rounds wins.',
    Deathmatch:'3 minutes, unlimited respawns. Highest score wins.',
    'Team Battle':'You and a bot vs two rivals. Last team standing wins.'
  }[format]
  $('fight').textContent=series()?'START SERIES ▶':timed()?'START DEATHMATCH ▶':teams()?'START TEAM BATTLE ▶':'START BATTLE ▶'
  if(network)Party.setup()
  $('rule').textContent='Block +50  •  KO +500'+(timed()?'  •  No survival bonus':'  •  Survival +250')
}
// Preserve each owner in overlapping team blasts so friendly fire never
// masks an enemy hit or awards a teammate a knockout.
function recordFlame(q,owner){
  const prior=F.get(q)
  const flame={owner:prior?.start===t?prior.owner:owner,start:t,end:t+.46}
  if(teams()){
    flame.sources=(prior?.sources||[]).filter(s=>s.end>t)
    flame.sources.push({owner,end:flame.end})
  }
  F.set(q,flame)
}
function damageOwner(u){
  const f=F.get(u.q)
  return f?.sources?f.sources.find(s=>s.end>t&&!ally(u.id,s.owner))?.owner:f?.owner
}

// Prefer open exits away from opponents and impending blasts. Never
// respawn on top of another fighter, a bomb, fire or an active hazard.
function spawnPoint(){
  const live=U.filter(v=>v.alive),risks=forecast(B)
  let best=-Infinity,choice=-1
  for(let q=0;q<N*N;q++){
    if(!vacant(q)||F.has(q)||arenaHit(q))continue
    const routes=adj[q].filter(k=>vacant(k)&&!F.has(k)&&!arenaHit(k)).length
    const near=Math.min(N,...live.map(v=>dist(v.q,q)))
    const terrain=arena.gates.has(q)||arena.ice.has(q)||arena.vents.includes(q)||I.has(q)
    const value=near*3+routes*2+Math.random()-(routes?0:120)
      -(terrain?12:0)-((risks.get(q)??Infinity)<t+3.1?100:0)
    if(value>best){best=value;choice=q}
  }
  return choice
}
function bringBack(u){
  const q=spawnPoint()
  if(q<0)return
  Object.assign(u,{alive:true,q,from:q,start:t,next:t+.12,respawnAt:0,
    ice:0,skid:0,safe:t+protection,cool:t+.3,kickAfter:0})
  sparks(q,colors[u.id])
  if(!u.id){
    tone(392,784,.16,.064,'triangle')
    tone(784,1175,.18,.047,'square',.08)
    tell('Back in play · Shield active')
  }
}
function finishDeathmatch(){
  mode='end'
  const best=standings().filter(row=>row.rank===1)
  const shared=best.length>1,local=best.some(row=>row.id===0)
  const title=shared?'TIED FOR FIRST':names[best[0].id]+' WINS'
  const summary=shared?best.length+' players tied at ':'Top score · '
  modal('DEATHMATCH · TIME UP',title,summary+best[0].points.toLocaleString('en-US')+' points','PLAY AGAIN')
  resultSound(local?(shared?'draw':'win'):'loss',t-lastKO<.5?.62:.08)
}
function finishTeams(survivors){
  mode='end'
  for(const u of survivors)award(u.id,'wins',u.q)
  const winner=survivors.length?side(survivors[0].id):null
  const title=winner==null?'DRAW':teamNames[winner].toUpperCase()+' TEAM WINS'
  const summary=winner==null?'Both teams were eliminated.':
    U.filter(u=>side(u.id)===winner).map(u=>names[u.id]).join(' + ')+
    ' · '+survivors.length+(survivors.length===1?' survivor':' survivors')
  modal('TEAM BATTLE · 2 VS 2',title,summary,'PLAY AGAIN')
  resultSound(winner==null?'draw':winner===0?'win':'loss',t-lastKO<.5?.62:.08)
}
function teamStandings(){
  const survivor=U.find(v=>v.alive)
  const winner=mode==='end'&&survivor?side(survivor.id):null
  const rows=U.map(matchRow)
  for(const row of rows)row.rank=winner==null?0:side(row.id)===winner?1:2
  return rows.sort((a,b)=>a.rank-b.rank||side(a.id)-side(b.id)||b.points-a.points)
}
function teamHud(){
  for(const [index,name] of teamNames.entries()){
    const left=U.filter(u=>side(u.id)===index&&u.alive).length
    $('side'+index).textContent=(index?'▲ ':'◆ ')+name.toUpperCase()+' TEAM'+
      (mode==='menu'?'':' · '+left+' left')
  }
}
function teamBadge(id){
  const index=side(id)
  c.save();c.translate(17,16)
  c.lineJoin='round';c.beginPath()
  if(index){
    c.moveTo(0,-12);c.lineTo(12,9);c.lineTo(-12,9)
  }else{
    c.moveTo(0,-12);c.lineTo(12,0);c.lineTo(0,12);c.lineTo(-12,0)
  }
  c.closePath()
  c.lineWidth=5;c.strokeStyle='#080d20';c.stroke()
  c.fillStyle=teamColors[index];c.fill()
  c.restore()
}
function modeHud(u,s){
  const waiting=!multiplayer?.shared&&timed()&&mode==='run'&&!u.alive
  $('returning').hidden=!waiting
  if(waiting){
    $('returnTime').textContent=Math.max(1,Math.ceil(u.respawnAt-t))
    $('status').textContent='Score kept · '+score(u).toLocaleString('en-US')+' pts'
  }
  $('stats').classList.toggle('urgent',timed()&&s<=10)
  if(timed()&&mode==='run'&&u.alive&&s<=5&&!arenaAlert())$('status').textContent='Final seconds · '+s
}
