// Simulation for shared-screen matches.
const ArenaMatch=(()=>{
const limit=cfg=>cfg.format==='Team Battle'?4:({9:4,11:6,15:8})[cfg.n]
function roster(seats){
  const free=new Set([0,1,2,3,4,5,6,7]), used=new Set()
  return seats.map(({id,nick,skin},i)=>{
    if(!free.has(skin))skin=free.values().next().value
    free.delete(skin)
    let name=nick||'P'+(i+1)
    for(let n=2;used.has(name);n++)name=(nick||'P').slice(0,8)+'-'+n
    used.add(name)
    return {id,name,skin}
  })
}
function create(cfg,people,now,prev){
  const history=prev?[...prev.history,prev.U.map(({blocks,kos,wins})=>({blocks,kos,wins}))]:[]
  const route=prev?.route||[cfg.level]
  while(route.length<cfg.rounds){
    const choices=[0,1,2,3,4,5,6].filter(n=>!route.includes(n))
    route.push(cfg.shuffle?choices[Math.floor(Math.random()*choices.length)]:cfg.level)
  }
  const s={cfg,people,history,route,level:route[history.length],readyAt:now+3000,stamp:now,
    phase:'playing',events:[],seq:0,t:0,ring:0,duel:false,duelStart:0}
  advance(s,[],now)
  return s
}
function advance(s,inputs,now){
  if(s.phase==='end')return
  const {n:N,format}=s.cfg,L=s.level,botCount=s.people.length-1
  let {U,G,B=[],I=new Map(),F=new Map(),ring,t,deadline,duel,duelStart}=s
  const multiplayer=true;let mode='run',plants=0,until=0,lastKO=-10
  const colors=s.people.map(p=>p.skin)
  const emit=(kind,...args)=>s.events.push({id:++s.seq,at:t,kind,args})
  const sparks=(...a)=>emit('sparks',...a),tone=(...a)=>emit('tone',...a)
  const knockout=id=>emit('ko',id),pirateImpact=(...a)=>emit('pirate',...a)
  const pickupSound=kind=>emit('pickup',kind,current),tell=()=>{},resetInput=()=>{}
  const award=(id,type,q)=>{U[id][type]++;emit('gain',id,type,q)}
  const stride=u=>.31-.04*(u.lv[0]-1)
  let current=-1
  const X=q=>q%N,Y=q=>Math.floor(q/N),edge=q=>Math.min(X(q),Y(q),N-1-X(q),N-1-Y(q)),dist=(a,b)=>Math.abs(X(a)-X(b))+Math.abs(Y(a)-Y(b)),rand=a=>a[Math.floor(Math.random()*a.length)]
const timed=()=>format==='Deathmatch'
const teams=()=>format==='Team Battle'
const series=()=>format==='Championship'
const teamNames=['Blue','Red'],teamColors=['#63d6ff','#ff7b89']
const matchSeconds=180,respawnDelay=2,protection=1.8
const side=id=>Math.floor(id/2)
const ally=(a,b)=>teams()&&a!==b&&side(a)===side(b)
const clockText=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
const timeLeft=()=>Math.max(0,Math.ceil((timed()?matchSeconds:deadline)-t))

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

const slideTime=.105
function nextSlide(q,d){
  const k=q+d
  return adj[q].includes(k)&&open(k)&&!U.some(v=>v.alive&&v.q===k)?k:-1
}
function kickBomb(u,b){
  const d=b.q-u.q
  if(!u.kick||!adj[u.q].includes(b.q)||b.end<=t||nextSlide(b.q,d)<0||
    U.some(v=>v.alive&&v.q===b.q))return false
  b.owner=u.id
  b.slide=d
  b.moveAt=t
  slideBomb(b)
  sparks(u.q,'#ffe481')
  tone(138,560,.105,u.id ? .032 : .084,'triangle')
  tone(760,160,.16,u.id ? .018 : .042,'square',.045)
  return true
}
function slideBomb(b){
  if(t<b.moveAt||t>=b.end)return
  const k=nextSlide(b.q,b.slide)
  if(k<0){b.slide=0;return}
  b.prev=b.q
  b.q=k
  b.moveAt=t+slideTime
  if(F.has(k)){b.end=t;b.slide=0}
}

function project(b,d=b.slide,when=b.moveAt){
  if(!d)return b
  let q=b.q
  while(when<b.end){
    const next=nextSlide(q,d)
    if(next<0)break
    q=next
    if(F.get(q)?.end>when)return {...b,q,end:when}
    when+=slideTime
  }
  return {...b,q}
}
function forecast(bombs){
  const risk=new Map(),positions=bombs.map(b=>project(b))
  const areas=positions.map(b=>blast(b,positions)),fuses=positions.map(b=>b.end)
  // Propagate the earliest ignition through each chain before planning routes.
  for(let pass=0;pass<positions.length;pass++){
    let changed=false
    for(let i=0;i<areas.length;i++)for(let j=0;j<positions.length;j++){
      if(fuses[j]>fuses[i]&&areas[i].includes(positions[j].q)){
        fuses[j]=fuses[i];changed=true
      }
    }
    if(!changed)break
  }
  const mark=(q,at)=>risk.set(q,Math.min(at,risk.get(q)??Infinity))
  areas.forEach((area,i)=>area.forEach(q=>mark(q,fuses[i])))
  if(deadline-t<4)G.forEach((_,q)=>{if(edge(q)<=ring)mark(q,deadline)})
  for(const [q,h] of arena.danger)if(t<h.end)mark(q,h.at)
  return risk
}

let arena
const warningTime=2.25,portalPeriod=15,laserCharge=2.8,laserDuration=.75
const portalColors=['#67ffe3','#ff85eb']
function prepareArena(){
  arena={ice:new Set(),gates:new Map(),gatePhase:0,vents:[],
    lanes:[],laser:null,danger:new Map(),next:5.5,wave:0,event:null}
  const last=N-3,mid=N>>1,at=(x,y)=>y*N+x
  const clear=q=>{G[q]=0;return q}
  if(L===1){
    // Break up long runs with dry stopping points on the larger maps.
    for(let i=2;i<=last;i++){
      if(N>9&&Math.abs(i-mid)<=(N===15?1:0))continue
      for(const q of [at(2,i),at(last,i),at(i,2),at(i,last)])arena.ice.add(clear(q))
    }
  }else if(L===2){
    for(let y=2;y<=last;y+=2)for(let x=2;x<=last;x+=2){
      const q=at(x,y)
      if(G[q]===1||U.some(u=>dist(q,u.q)<2))continue
      arena.vents.push(clear(q))
    }
  }else if(L===3){
    arena.pads=[at(2,2),at(last,2),at(2,last),at(last,last)]
    for(const q of arena.pads){
      clear(q)
      clear(q+(X(q)<mid?-1:1))
      clear(q+(Y(q)<mid?-N:N))
    }
    pairPortals(0)
  }else if(L===4){
    arena.next=8
  }else if(L===5){
    // Keep both tracks clear all the way across, including the crossing.
    const a=N===15?4:2,b=N-1-a
    arena.laser={row:a,col:b}
    for(const lane of [a,b])for(let i=0;i<N;i++){
      clear(at(lane,i))
      clear(at(i,lane))
    }
  }else if(L===6){
    for(const y of (N===15?[2,6,8,last]:[2,last])){
      arena.lanes.push(y)
      for(let x=0;x<N;x++)clear(at(x,y))
    }
  }
}

// Cycle through all three pairings. Changing partners never transports a
// fighter who is already standing on a pad. Entry is what causes a warp.
function pairPortals(phase){
  arena.gatePhase=phase
  const pairs=[[[0,3],[1,2]],[[0,1],[2,3]],[[0,2],[1,3]]][phase%3]
  for(const [id,[a,b]] of pairs.entries()){
    const from=arena.pads[a],to=arena.pads[b]
    arena.gates.set(from,{id,to})
    arena.gates.set(to,{id,to:from})
  }
}
function rotatePortals(){
  const phase=Math.floor(t/portalPeriod)
  if(phase===arena.gatePhase||G[arena.pads[0]])return
  pairPortals(phase)
  for(const [q,gate] of arena.gates)sparks(q,portalColors[gate.id])
  tone(440,880,.16,.046,'triangle')
  tone(660,1320,.18,.038,'triangle',.08)
}
function vacant(q){
  return open(q)&&!U.some(v=>v.alive&&v.q===q)
}
function gateExit(q){
  const gate=arena.gates.get(q)
  return gate&&vacant(gate.to)&&!F.has(q)&&!F.has(gate.to)?gate.to:q
}
function enterTile(u,from,q,carried){
  const dest=gateExit(q)
  u.from=from
  u.q=dest
  u.start=t
  u.next=t+stride(u)
  u.skid=arena.ice.has(q)?q-from:0
  if(u.skid||carried)u.next=t+stride(u)*.57
  if(dest!==q){
    u.from=dest
    const color=portalColors[arena.gates.get(q).id]
    sparks(q,color);sparks(dest,color)
    tone(338,1240,.18,u.id?.025:.07,'triangle')
    tone(622,1550,.14,u.id?.012:.035,'square',.045)
  }
}
// Ice carries every fighter until dry ground or an obstacle.
function slideOnIce(u){
  if(!u.skid)return false
  const q=u.q+u.skid
  if(adj[u.q].includes(q)&&vacant(q))return step(u,q,true)
  u.skid=0
  return false
}

// The charge is pulsed from the game clock. Pausing or ending a round
// cannot leave a delayed zap playing in the menu.
function chargeSound(e){
  const progress=1-(e.start-t)/laserCharge
  const pulse=Math.floor(12*progress*progress)
  if(pulse===e.pulse||progress>=1)return
  e.pulse=pulse
  const hz=142*2**(progress*2.8)
  tone(hz,hz*1.3,.19,.046,'triangle')
  tone(hz*2,hz*2.045,.09,.012+.014*progress,'square')
}
function fireLaser(){
  tone(2080,78,.37,.059,'sawtooth')
  tone(1390,94,.51,.078,'triangle',.035)
  tone(154,41,.45,.11,'sine')
  tone(0,0,.13,.074)
  tone(1100,84,.31,.025,'square',.17)
}

function cannonHit(u){
  const shot=arena.event.shots.find(s=>s.y===Y(u.q))
  shot.hit=true
  pirateImpact(u.lv[3]?1.14:1,u.id?.39:.58)
}

// An event owns the same time windows for art, collisions and bot forecasts.
function planEvent(){
  const wave=arena.wave++,start=t+(L===5?laserCharge:warningTime)
  const danger=arena.danger
  const event={start,end:start,shots:[],fired:false}
  const target=(q,at,duration)=>{
    if(G[q]!==0)return
    danger.set(q,{at,end:at+duration})
    event.end=Math.max(event.end,at+duration)
  }
  if(L===2){
    const vents=arena.vents.filter(q=>!G[q])
    vents.forEach((q,i)=>{if((i+wave)%3!==2||vents.length<3)target(q,start,1.5)})
    arena.next=t+7.5
  }else if(L===4){
    event.end=start+4.5
    arena.next=t+15
  }else if(L===5){
    const {row,col}=arena.laser
    if(row<ring||row>=N-ring){arena.next=Infinity;return}
    for(let i=ring;i<N-ring;i++){
      target(row*N+i,start,laserDuration)
      target(i*N+col,start,laserDuration)
    }
    arena.next=t+8.5
  }else if(L===6){
    const lanes=arena.lanes.filter(y=>Math.min(y,N-y-1)>=ring)
    const count=lanes.length>2?2:1
    for(let i=0;i<Math.min(count,lanes.length);i++){
      const y=lanes[(wave+i*2)%lanes.length],d=(wave+i+(wave>>1))%2?-1:1
      const x=d>0?ring:N-1-ring,velocity=4.6
      const duration=(N-2*ring)/velocity
      event.shots.push({y,x,d,velocity,duration})
      for(let j=0;j<N-2*ring;j++)target(y*N+x+j*d,start+j/velocity,1/velocity)
    }
    arena.next=t+7
  }
  if(event.end>start){
    arena.event=event
    if(L===5)return chargeSound(event)
    tone(610,610,.13,.043,'square')
    tone(915,915,.17,.04,'square',.16)
  }
}
function updateArena(){
  if(L===3)return rotatePortals()
  if(![2,4,5,6].includes(L))return
  const e=arena.event
  if(e){
    if(L===6)for(const shot of e.shots){
      if(!shot.landed&&t>=e.start+shot.duration){
        shot.landed=true
        if(!shot.hit)pirateImpact(shot.d>0?.92:1.04,.20)
      }
    }
    if(t>=e.end){
      arena.event=null
      arena.danger.clear()
      if(L===5){
        const laser=arena.laser
        ;[laser.row,laser.col]=[laser.col,laser.row]
      }
    }else if(L===5&&t<e.start)chargeSound(e)
    else if(!e.fired&&t>=e.start){
      e.fired=true
      if(L===5){
        fireLaser()
      }else if(L===4){
        tone(0,0,.87,.045)
      }else{
        tone(L===2?110:178,36,.57,.13,'sine')
        tone(0,0,.46,.075)
      }
    }
  }
  if(!arena.event&&t>=arena.next)planEvent()
}
function arenaHit(q){
  const h=arena.danger.get(q)
  return !!h&&t>=h.at&&t<h.end
}
function sandstorm(){
  return L===4&&arena.event&&t>=arena.event.start&&t<arena.event.end
}

function blast(b,bombs=B){let cells=[b.q];for(let d of dirs){let q=b.q;for(let i=0;i<b.r;i++){let k=q+d;if(!adj[q].includes(k)||G[k]===1)break;cells.push(k);q=k;if(G[k]===2||bombs.some(v=>v.q===k))break}}return cells}
function place(u){
if(mode!=='run'||!u.alive||u.ice>t||B.some(b=>b.q===u.q)||B.filter(b=>b.id===u.id).length>=u.lv[2])return false
B.push({q:u.q,id:u.id,owner:u.id,r:u.lv[1],end:t+3,tick:3});plants++;tone(290,85,.16,u.id?.028:.09);tone(0,0,.05,.026);return true}

const kickChance=.08
const regularDrops=[0,0,1,1,1,2,2,2,3,3,4]
function cratePowerUp(){
  return Math.random()<kickChance ? 5 : rand(regularDrops)
}
function boom(b){
if(!B.includes(b))return
B.splice(B.indexOf(b),1)
let chain=[]
for(let q of blast(b)){
recordFlame(q,b.owner);sparks(q,'#ffca66')
if(G[q]===2){award(b.owner,'blocks',q);G[q]=0;if(Math.random()<.61)I.set(q,cratePowerUp())}else I.delete(q)
let v=B.find(k=>k.q===q);if(v)chain.push(v)}
chain.forEach(boom)}
function hit(u){
if(!u.alive)return
const owner=damageOwner(u)
if(G[u.q]!==1){if((owner==null&&!arenaHit(u.q))||u.safe>t)return
if(L===6&&arenaHit(u.q))cannonHit(u)
if(u.lv[3]){u.lv[3]--;u.safe=t+1.6;sparks(u.q,'#62eaff');tone(1250,280,.33,.09);if(!u.id)tell(owner!=null?'Shield absorbed a blast':'Shield blocked the hazard');return}}
u.alive=false
u.outs++
if(timed())u.respawnAt=t+respawnDelay
if(G[u.q]!==1){
  if(owner!=null&&owner!==u.id)award(owner,'kos',u.q)
  if(L===6&&arenaHit(u.q))lastKO=t
  else knockout(u.id)
}else tone(540,55,.48,.055,'square')
sparks(u.q,colors[u.id]);if(!u.id){if(!timed()&&!multiplayer)deadline=Math.min(deadline,t+38);resetInput();until=0}}
function pickup(u){
if(!I.has(u.q)||F.has(u.q))return
let v=I.get(u.q);I.delete(u.q)
if(v===5)u.kick=true;else if(v===4)U.forEach(o=>{if(o!==u&&!ally(u.id,o.id))o.ice=t+3});else u.lv[v]=Math.min(u.lv[v]+1,[4,6,4,2][v])
sparks(u.q,colors[u.id])
pickupSound(v,u.id!==0)
if(!u.id)tell(['Speed up','Longer blast','Extra bomb','Shield charged','Rivals frozen','Bomb Kick · Walk into bombs'][v])
}
const open=q=>G[q]===0&&!B.some(b=>b.q===q)
function step(u,q,carried=false){
  if(!adj[u.q].includes(q)||G[q]!==0||U.some(v=>v.alive&&v.q===q))return false
  const bomb=B.find(b=>b.q===q)
  if(bomb&&!kickBomb(u,bomb))return false
  enterTile(u,u.q,q,carried)
  return true
}

  const dirs=[-N,-1,1,N],adj=Array.from({length:N*N},(_,q)=>dirs.map(d=>q+d).filter(k=>k>=0&&k<N*N&&dist(q,k)===1))
  if(!U){
    const end=N*N-1,mid=N>>1,bl=N*(N-1),count=s.people.length
    const spawns=teams()?[0,bl,N-1,end]:count===2?[0,end]:count===3?[0,N-1,end-mid]:
      [0,N-1,bl,end,mid,end-mid,N*mid,N*mid+N-1]
    U=s.people.map(({skin},id)=>{
      const q=spawns[id]
      return {id,skin,q,from:q,alive:true,blocks:0,kos:0,wins:0,outs:0,kick:false,
        respawnAt:0,next:0,start:0,lv:[1,1,1,0],ice:0,safe:0,cool:0,fireAck:0,tapAck:0}
    })
    deadline=timed()?Infinity:N===9?120:N===11?180:240
    G=Array.from({length:N*N},(_,q)=>{
let x=X(q),y=Y(q),a=Math.abs(x-(N>>1)),b=Math.abs(y-(N>>1)),wall=x%2&&y%2
if(L===2&&Math.max(a,b)===2&&(a*b))wall=true
if(L===2&&a+b<=3&&a*b===0)wall=false
if(L===3&&a+b<=2)wall=false
// The extra bot starts in the middle, which may otherwise be a stone pillar.
if(botCount===4&&a+b<=2&&a*b===0)wall=false
if(wall)return 1
if(U.some(u=>dist(u.q,q)<=2)||L===1&&a===(N>>1)-2||L===3&&(edge(q)===0||a+b<=2))return 0
return Math.random()<[.71,.77,.55,.78,.68,.75,.77][L]?2:0})
prepareArena()
if(L===3&&botCount!==4)I.set((N*N-1)/2,3)

  }else arena=s.arena
  function finish(left){
    s.phase='end'
    if(!timed())for(const u of left)award(u.id,'wins',u.q)
  }
  function tick(dt){
    t+=dt
    if(timed()&&t>=matchSeconds-1e-8){t=matchSeconds;finish([]);return}
    for(const [q,e] of F)if(e.end<=t)F.delete(q)
    const live=B.length
    for(const b of B)if(b.slide)slideBomb(b)
    for(const b of [...B]){
      if(!B.includes(b))continue
      if(b.end<=t)boom(b)
      else if(b.end-t<b.tick-1){b.tick--;emit('fuse',b.id)}
    }
    if(live>B.length)emit('blast',live-B.length)
    if(t>=deadline){
      G.forEach((_,q)=>{if(edge(q)===ring){G[q]=1;I.delete(q)}})
      B=B.filter(b=>G[b.q]!==1)
      ring++
      if(ring===(N>>1)-3)for(let q=0;q<N*N;q++)if(edge(q)>ring)G[q]=0
      deadline=t+9
      tone(180,60,.55,.085)
    }
    updateArena()
    for(const u of U){
      const input=inputs[u.id]||{}
      current=u.id
      if(timed()&&!u.alive&&!u.out&&u.respawnAt<=t)bringBack(u)
      hit(u)
      if(input.fire>u.fireAck){u.fireAck=input.fire;place(u)}
      if(!u.alive||u.ice>t){u.tapAck=input.tap||0;continue}
      if(u.next<=t){
        const d=input.tap>u.tapAck?input.dir:input.d
        u.tapAck=input.tap||0
        if(!slideOnIce(u)&&d>=0)step(u,u.q+dirs[d])
      }
      hit(u)
      if(u.alive)pickup(u)
    }
    const left=U.filter(u=>u.alive)
    if(timed()){
      if(U.filter(u=>!u.out).length<2)finish([])
    }else if(left.length<=1||teams()&&new Set(left.map(u=>side(u.id))).size===1)finish(left)
    else if(left.length===2&&!duel){
      duel=true;duelStart=t
      deadline=Math.min(deadline,t+(U.length===2?N*7:Math.max(36,N*3)))
    }
  }
  // Split long network intervals to preserve collisions. Avoid simulating a
  // whole unattended match in one request after every device goes to sleep.
  let dt=Math.min(5,(now-Math.max(s.stamp,s.readyAt))/1000)
  while(dt>1e-9&&s.phase==='playing'){const step=Math.min(.04,dt);tick(step);dt-=step}
  s.events=s.events.filter(e=>t-e.at<.7)
  Object.assign(s,{U,G,B,I,F,arena,t,ring,deadline,duel,duelStart,stamp:now})
}
return {advance,create,roster,limit}
})()

