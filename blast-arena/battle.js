// Kick moves the live bomb, never its original timer or capacity slot.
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
function paintBomb(b){
  const back=b.slide?Math.max(0,Math.min(1,(b.moveAt-t)/slideTime)):0
  const x=32+64*X(b.q)
  const y=32+64*Y(b.q)
  if(!b.slide){drawBomb(c,x,y,(b.end-t)/3,t);return}
  const dx=X(b.q)-X(b.prev),dy=Y(b.q)-Y(b.prev)
  const px=32+64*(X(b.q)-dx*back),py=y-64*dy*back
  for(let i=1;i<=3;i++)ball(px-i*13*dx,py+6-i*13*dy,8-i*2,'#ffde78af')
  drawBomb(c,px,py,(b.end-t)/3,t)
}

const profiles=[
  {style:'Hunter',   chase:17,dig:6, loot:9,  caution:.07,cool:1.05},
  {style:'Demolition',chase:9,dig:14,loot:13, caution:.12,cool:1.6},
  {style:'Defender', chase:8, dig:8, loot:16, caution:.38,cool:1.9},
  {style:'Trapper',  chase:14,dig:9, loot:10, caution:.21,cool:1.25},
  {style:'Wildcard', chase:13,dig:10,loot:11, caution:.04,cool:1.15}
]
function stride(u){
  return (u.id?[.49,.405,.335][skill]:.31)-.04*(u.lv[0]-1)
}
// Forecast the resting tile of a sliding bomb, including ignition by existing fire.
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
function bot(u){
  const archetype=u.skin,p=profiles[archetype]
  const strideTime=stride(u),margin=p.caution+[.04,.08,.14][skill]
  const others=U.filter(v=>v!==u&&v.alive)
  const rivals=others.filter(v=>!ally(u.id,v.id))
  const obscured=sandstorm()
  const foes=obscured?rivals.filter(v=>dist(u.q,v.q)<=3):rivals
  u.next=t+.16
  if(!rivals.length&&!timed())return
  const occupied=new Set(others.map(v=>v.q))
  const exits=q=>adj[q].filter(k=>open(k)&&!occupied.has(k)&&!F.has(k)).length
  // Bots always account for their own bombs. Read distant threats with a
  // difficulty-dependent reaction window instead of instant perfect knowledge.
  const noticed=B.filter(b=>b.owner===u.id||b.end-t<[.84,1.15,2.05][skill]||dist(u.q,b.q)<2)
  // Easy and Normal see a moving bomb at its current position. Hard predicts its landing.
  const risk=forecast(skill===2?noticed:noticed.map(b=>b.slide?{...b,slide:0}:b))
  // Project forced movement for escape paths as well as attacks. The first
  // command remains the adjacent entry square, even when the exit is far away.
  function travel(q,k,threat,by){
    if(!open(k)||occupied.has(k)||F.has(k))return null
    const dir=k-q
    let end=gateExit(k),cost=1
    if(by>=(threat.get(k)??Infinity)||by>=(threat.get(end)??Infinity))return null
    while(arena.ice.has(end)){
      const next=end+dir
      if(!adj[end].includes(next)||!open(next)||occupied.has(next))break
      cost+=.57
      if(F.has(next)||by+(cost-1)*strideTime>=(threat.get(next)??Infinity))return null
      end=next
    }
    return {end,cost}
  }
  function routeToSafety(threat){
    const queue=[{q:u.q,n:0}],seen=new Set([u.q])
    let best=null
    for(const {q,n,first} of queue){
      if(best&&n>best.n+1)break
      if(n&&!threat.has(q)){
        const value=exits(q)*(archetype===2?1.4:.7)-n*1.65
        if(!best||value>best.value)best={first,n,value}
        continue
      }
      for(const k of adj[q]){
        const path=travel(q,k,threat,t+(n+1)*strideTime+margin)
        if(!path||seen.has(path.end))continue
        seen.add(path.end);queue.push({q:path.end,n:n+path.cost,first:n?first:k})
      }
    }
    return best
  }
  // Look for a clear kick into a rival, or a way to deflect a threatening bomb.
  if(u.kick&&!(u.kickAfter>t))for(const b of B){
    if(!adj[u.q].includes(b.q)||occupied.has(b.q)||F.has(b.q))continue
    const landing=project(b,b.q-u.q,t)
    if(landing.q===b.q)continue
    const area=blast(landing)
    const attack=foes.some(v=>area.includes(v.q))
    // Save a kick for an incoming threat or a shot. Don't chase a fresh bomb across the map.
    if(!attack&&(!risk.has(u.q)||b.end-t>1.35))continue
    if(b.owner===u.id&&b.end-t>1.8)continue
    const after=forecast(B.map(bomb=>bomb===b?{...landing,slide:0}:bomb))
    if((after.get(b.q)??Infinity)>t+strideTime*2+margin&&step(u,b.q)){
      u.kickAfter=t+[2.8,2.1,1.45][skill]
      return
    }
  }
  if(risk.has(u.q)){
    // Trap an approaching rival by leaving a parting bomb while escaping.
    if(u.lv[2]>1&&t>=u.cool&&skill>0&&foes.some(v=>dist(v.q,u.q)<=2)){
      const escape=routeToSafety(forecast([...B,{q:u.q,r:u.lv[1],end:t+3}]))
      if(escape&&place(u)){u.cool=t+p.cool;step(u,escape.first);return}
    }
    const path=routeToSafety(risk)
    if(path&&step(u,path.first))return
    // Even if boxed in, favour the tile that buys the most time.
    const candidates=adj[u.q].filter(k=>open(k)&&!F.has(k)&&!occupied.has(k)&&!arenaHit(k))
    candidates.sort((a,b)=>(risk.get(b)??Infinity)-(risk.get(a)??Infinity))
    if(candidates.length&&(risk.get(candidates[0])??Infinity)>risk.get(u.q)){
      step(u,candidates[0]);return
    }
    return
  }
  const area=blast({q:u.q,r:u.lv[1]})
  const attack=foes.some(v=>area.includes(v.q))
  const crate=area.some(q=>G[q]===2)
  const canChain=(archetype===3||skill===2)&&B.some(b=>area.includes(b.q)&&b.end-t>1.15)
  const trap=(archetype===3||duel||skill===2)&&foes.some(v=>adj[v.q].some(q=>area.includes(q))&&exits(v.q)<=2)
  if((attack||crate||trap||canChain)&&t>=u.cool&&B.filter(b=>b.id===u.id).length<u.lv[2]){
    const threat=forecast([...B,{q:u.q,r:u.lv[1],end:t+3}])
    const escape=routeToSafety(threat)
    if(escape&&place(u)){
      u.cool=t+(attack||trap?p.cool:archetype===1?1.55:2.3)
      step(u,escape.first)
      return
    }
  }
  // Compare reachable destinations, valuing cover, loot and attack lines by fighter.
  const targets=foes.map(v=>({q:v.q,score:skill===2?matchRow(v).points:0,
    next:2*v.q-v.from}))
  const lead=Math.max(...targets.map(v=>v.score))
  const search=[{q:u.q,n:0}],seen=new Set([u.q])
  let best=-Infinity,choice=-1
  for(const {q,n,first} of search){
    if(n){
      let value=-n*1.22
      const loot=obscured&&dist(u.q,q)>3?undefined:I.get(q),ways=exits(q)
      if(loot!==undefined){
        const useful=loot===5?!u.kick:loot===4||u.lv[loot]<[4,6,4,2][loot]
        if(useful)value+=p.loot+(archetype===2&&loot===3?10:0)
      }
      const boxes=adj[q].filter(k=>G[k]===2).length
      if(boxes)value+=p.dig+(boxes-1)*(archetype===1?4:1.5)
      if(archetype===2)value+=ways*1.2
      if(archetype===4)value+=Math.random()*3
      if(u.kick&&B.some(b=>b.end-t<1.8&&adj[q].includes(b.q)&&foes.some(v=>blast(project(b,b.q-q,t)).includes(v.q))))value+=19
      let attackValue=0
      for(const v of targets){
        const range=dist(q,v.q)
        const lined=(X(q)===X(v.q)||Y(q)===Y(v.q))&&range<=u.lv[1]&&blast({q,r:u.lv[1]}).includes(v.q)
        const anticipate=(archetype===3||skill===2)&&adj[v.q].includes(v.next)&&dist(q,v.next)===1
        const bonus=(v.score===lead&&lead>0?3:0)+(anticipate?4:0)
        attackValue=Math.max(attackValue,lined?p.chase+bonus+(duel?14:5):(timed()?Math.max(0,N*2-range)*.8:Math.max(0,6-range)))
      }
      value+=attackValue
      if(ways===0&&!attackValue)value-=4
      if(deadline-t<8&&edge(q)<=ring)value-=9
      if(q===u.from)value-=1.5
      if(!risk.has(q)&&value>best){choice=first;best=value}
    }
    for(const k of adj[q]){
      const path=travel(q,k,risk,t+(n+2)*strideTime+margin)
      if(!path||seen.has(path.end))continue
      seen.add(path.end);search.push({q:path.end,first:n?first:k,n:n+path.cost})
    }
  }
  if(choice!==-1)step(u,choice)
}
