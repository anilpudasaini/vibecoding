// Tile features are rebuilt with the board. Timers use the round clock, so
// pausing, spectating at 2x and restarting a series work like bomb fuses.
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
function pirateImpact(rate,volume){
  if(!A||!effects)return
  if(clip('cannon',rate,volume))return
  // Ship's bell and a wooden thump while the sample is still loading.
  tone(195,49,.19,volume*.21)
  tone(0,0,.18,volume*.12)
  for(const delay of [.12,.29]){
    tone(1175*rate,1175*rate,.38,volume*.115,'sine',delay)
    tone(2751*rate,2751*rate,.18,volume*.04,'sine',delay)
  }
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
function arenaAlert(){
  if(L===3&&!G[arena.pads[0]]){
    const left=portalPeriod-t%portalPeriod
    if(left<=3)return 'Portals switch in '+Math.ceil(left)+'s'
    if(t>=portalPeriod&&left>portalPeriod-1.3)return 'Portals switched!'
  }
  const e=arena.event
  if(!e)return ''
  if(t<e.start)return ({2:'Lava eruption',4:'Sandstorm',5:'Lasers fire',6:'Cannon fire'})[L]+' in '+Math.ceil(e.start-t)+'s'
  return ({2:'Avoid the lava!',4:'Sandstorm · Low visibility',5:'Lasers firing!',6:'Dodge the cannonballs!'})[L]
}

// All marks fit the 64-unit tile. Warnings use both a shape and a colour.
function drawTerrain(q){
  const x=X(q),y=Y(q),h=arena.danger.get(q)
  const warning=h&&t<h.at,live=arenaHit(q)
  if(L===1&&arena.ice.has(q)){
    box(1,1,62,62,'#266997',5)
    box(3,2,58,56,'#49b6d9',5)
    box(5,5,54,49,'#60c9e5',5)
    line(8,30,30,8,'#d9fbff',5)
    line(10,43,44,9,'#a0efff',3)
    line(35,51,53,33,'#c5f8ff',4)
    box(5,53,54,4,'#b4f5ff',1)
  }else if(L===2&&arena.vents.includes(q)){
    box(3,3,58,58,live?'#ff5e19':warning?'#ffce5c':'#833b36',10)
    box(7,7,50,50,live?'#ff941c':'#210f18',9)
    for(let i=0;i<3;i++){
      const y=16+i*15
      const col=live?'#fff1a0':warning?'#ff9327':'#cd5030'
      line(12,y,25,y+5,col,5)
      line(25,y+5,39,y-2,col,5)
      line(39,y-2,52,y+4,col,5)
    }
    if(live)for(let i=0;i<5;i++){
      const f=(t*1.4+i*.21)%1
      ball(11+i*10,55-50*f,7-4*f,i%2?'#fffbd0':'#ffc52b')
    }
  }else if(L===3&&arena.gates.has(q)){
    drawPortal(arena.gates.get(q).id)
  }else if(L===4){
    for(let j=0;j<3;j++){
      const a=5+(q*11+j*19)%44,b=7+(q*19+j*11)%50
      box(a,b,5+(q+j)%9,3,'#ffcc7038',1)
    }
    if(q%5===0){
      line(7,28,29,20,'#e4a25555',3)
      line(29,20,54,27,'#e4a25555',3)
      line(21,31,32,27,'#e4a25555',2)
    }
  }else if(L===5){
    drawLaserTrack(x,y)
  }else if(L===6&&arena.lanes.includes(y)){
    box(0,3,64,58,warning?'#614430':'#114566',0)
    for(const i of [12,49]){
      const a=3+6*Math.sin(t*2+i)
      line(a,i,a+16,i-3,'#78cdf980',3)
      line(a+16,i-3,a+32,i,'#78cdf980',3)
    }
    const shot=arena.event?.shots.find(s=>s.y===y)
    if(warning){
      const d=shot.d
      line(0,32,64,32,'#ff9246',3)
      line(32-6*d,22,32+6*d,32,'#ffe670',5)
      line(32-6*d,42,32+6*d,32,'#ffe670',5)
    }
    if(x===ring||x===N-ring-1){
      const armed=warning&&shot.x===x
      c.save();c.translate(x===ring?0:64,32);c.scale(x===ring?1:-1,1)
      box(-2,-18,24,36,armed?'#ffc656':'#b6773b',4)
      box(-2,-12,34,24,'#0a1025',5)
      box(1,-9,27,6,'#63708c',2)
      box(24,-16,10,32,armed?'#ffe876':'#96afc3',2)
      c.restore()
    }
  }
  if(warning&&L===2){
    ball(32,32,17,'#251421')
    box(28,19,8,16,'#fff37a',2)
    box(28,38,8,7,'#fff37a',2)
    const f=Math.min(1,(h.at-t)/warningTime)
    box(4,56,56*f,5,'#fff477',1)
  }
}
// Keep the warning visible above a pickup, bomb or fighter. Mark the
// corners so the centre stays readable even on a small screen.
function drawArenaOverlay(){
  const e=arena.event
  if(!e)return
  for(const [q,h] of arena.danger){
    if(G[q]||t>=h.end)continue
    if(!I.has(q)&&!B.some(b=>b.q===q)&&!U.some(u=>u.alive&&u.q===q))continue
    const live=t>=h.at
    const color=live?(L===5?'#ffc4ec':'#fff2a7'):'#ffdc41'
    c.save()
    c.translate(32+64*X(q),32+64*Y(q))
    for(let i=0;i<4;i++){
      c.rotate(Math.PI/2)
      for(let width of [9,5]){
        const ink=width===9?'#160f26':color
        line(-29,-29,-10,-29,ink,width)
        line(-29,-29,-29,-10,ink,width)
      }
    }
    ball(20,18,13,'#1b1425')
    ball(20,18,11,color)
    box(18,10,4,10,'#19132c',1)
    box(18,22,4,4,'#19132c',1)
    c.restore()
  }
  if(L===5){if(t>=e.start)drawLaserBlast();return}
  if(t<e.start)return
  if(L===6)for(const {x,y,d,velocity,duration} of e.shots){
    const elapsed=t-e.start
    if(elapsed>=duration)continue
    const px=64*(x+.5+d*(velocity*elapsed-.5)),py=64*y+32
    if(G[y*N+Math.floor(px/64)]!==0)continue
    c.save();c.translate(px,py);c.scale(d,1)
    for(let i=1;i<=4;i++)ball(-i*13,Math.sin(i+t*12)*4,14-2*i,i<3?'#ff9936':'#fff8cb99')
    ball(0,0,22,'#ffda73')
    ball(0,0,19,'#070b19')
    ball(-2,-3,15,'#2d3953')
    ball(5,-9,5,'#eaf8ff')
    c.restore()
  }
  if(L!==4)return
  const p=multiplayer?.shared?{alive:false}:U[mySeat],w=N*64
  c.save()
  c.globalAlpha=Math.max(0,Math.min(1,(t-e.start)*3,(e.end-t)*3))
  if(p.alive){
    const f=Math.min(1,(t-p.start)/Math.max(.01,p.next-p.start)*1.25)
    const x=32+64*(X(p.from)*(1-f)+X(p.q)*f)
    const y=32+64*(Y(p.from)*(1-f)+Y(p.q)*f)
    const fog=c.createRadialGradient(x,y,95,x,y,255)
    fog.addColorStop(0,'#ebb8570a')
    fog.addColorStop(.60,'#c1874490')
    fog.addColorStop(1,'#bd8446be')
    c.fillStyle=fog
  }else c.fillStyle='#d08c4838'
  c.fillRect(0,0,w,w)
  // Broad moving dust bands are deliberately softer than the sand grains.
  for(let i=0;i<6;i++){
    const y=(i*w/6+t*29)%(w+140)-70
    c.beginPath()
    c.moveTo(-30,y)
    c.bezierCurveTo(w*.35,y-60,w*.63,y+70,w+30,y-10)
    c.strokeStyle='#ffd6911a'
    c.lineWidth=24+10*Math.sin(t+i)
    c.stroke()
  }
  for(let i=0;i<N*10;i++){
    const x=(i*193+t*(285+43*(i%6)))%(w+80)-80
    const y=(i*131+t*33)%w
    line(x,y,x+11+(i%8)*6,y+3,i%3?'#ffdf955c':'#ffd97699',i%4+1)
  }
  c.restore()
}

function drawPortal(id){
  const color=portalColors[id],left=portalPeriod-t%portalPeriod
  const countdown=left<3
  c.save()
  c.translate(32,32)
  ball(0,0,31,color+'35')
  ball(0,0,27,'#0c0a22')
  c.lineCap='round'
  for(let i=0;i<3;i++){
    const a=t*(id?-1:1)*2+i*2*Math.PI/3
    c.beginPath()
    c.arc(0,0,25,a,a+1.47)
    c.lineWidth=5
    c.strokeStyle=color
    c.stroke()
    ball(25*Math.cos(a),25*Math.sin(a),2.8,'#fff')
  }
  if(countdown){
    c.beginPath()
    c.arc(0,0,30,-Math.PI/2,-Math.PI/2+2*Math.PI*left/3)
    c.strokeStyle='#fff67c'
    c.lineWidth=4
    c.stroke()
  }
  if(id){
    // A nested diamond stays distinct from the spiral without colour.
    for(let i=0;i<4;i++){
      line(0,-17,14,0,color,5)
      c.rotate(Math.PI/2)
    }
    c.rotate(Math.PI/4)
    box(-5,-5,10,10,'#fff3fe',1)
  }else{
    c.rotate(-t*1.9)
    c.beginPath()
    for(let i=0;i<=45;i++){
      const a=i*.21,r=1.5+i*.34
      c.lineTo(Math.cos(a)*r,Math.sin(a)*r)
    }
    c.lineWidth=5
    c.strokeStyle=color
    c.stroke()
    ball(0,0,3,'white')
  }
  c.restore()
}

// Rotate the same emitter artwork for all four ends of the cross.
function drawLaserTrack(x,y){
  const {row,col}=arena.laser
  if(row<ring||row>=N-ring||x!==col&&y!==row)return
  const e=arena.event
  const progress=e?Math.min(1,1-(e.start-t)/laserCharge):0
  const color=e?'#ff579e':'#50e2f6'
  if(e)box(0,0,64,64,'#801c4db0',0)
  function rail(i,vertical){
    c.save()
    c.translate(32,32)
    if(vertical)c.rotate(Math.PI/2)
    for(const d of [-1,1]){
      line(-32,d*19,32,d*19,e?'#ff809e':'#397186',3)
      box(-5,d*19-2,10,4,color,1)
    }
    if(e){
      line(-32,0,32,0,'#ff4e86',3+progress*8)
      line(-32,0,32,0,'#ffe0b6',2+progress*2)
      for(let j=0;j<2;j++){
        const a=(t*72+j*32)%64-32
        box(a-4,-4,8,8,'#fff8bb',1)
      }
    }
    if(i===ring||i===N-ring-1){
      if(i!==ring)c.rotate(Math.PI)
      box(-32,-26,22,52,'#071127',3)
      for(const side of [-1,1]){
        box(-32,side*17-8,31,16,'#6787af',3)
        box(-32,side*17-4,27,8,color,2)
      }
      ball(-14,0,16,'#081023')
      ball(-14,0,10+progress*4,color)
      ball(-14,0,5+progress*4,'#fff')
    }
    c.restore()
  }
  if(y===row)rail(x,false)
  if(x===col)rail(y,true)
  if(e&&t<e.start&&x!==ring&&x!==N-ring-1&&y!==ring&&y!==N-ring-1){
    ball(32,32,13,'#2d0c2b')
    box(29,22,6,12,'#ffe068',1)
    box(29,37,6,5,'#ffe068',1)
    box(5,56,54*progress,5,'#ffe068',1)
  }
}
function drawLaserBlast(){
  const {row,col}=arena.laser
  if(row<ring||row>=N-ring)return
  const x=64*col+32,y=64*row+32,a=ring*64,b=(N-ring)*64
  const strength=1-(t-arena.event.start)/laserDuration
  for(const [width,color] of [[62,'#fa13664a'],[44,'#fe267dbe'],[29,'#ff80bc'],[16,'#fffdf6']]){
    const w=width*(.68+.32*strength)
    line(a,y,b,y,color,w)
    line(x,a,x,b,color,w)
  }
  ball(x,y,27+strength*9,'#fff5f6')
  for(let i=0;i<18;i++){
    const k=(i*61+t*432)%(b-a)
    const offset=(i%2?-1:1)*(11+8*Math.cos(t*11+i))
    box(a+k,y+offset,6,4,'#ffefbc',1)
    box(x+offset,a+k,4,6,'#ffefbc',1)
  }
}
