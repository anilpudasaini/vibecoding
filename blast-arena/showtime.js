function makeRoute(first){
  const roundsToPlay=[first]
  let bag=[]
  while(roundsToPlay.length<rounds){
    if(!$('rotate').checked){roundsToPlay.push(first);continue}
    if(!bag.length)bag=worlds.map((_,i)=>i).filter(i=>i!==roundsToPlay.at(-1))
    const index=Math.floor(Math.random()*bag.length)
    roundsToPlay.push(bag.splice(index,1)[0])
  }
  return roundsToPlay
}
function restartMusic(){
  if(!bus)return
  bus.gain.value=music?1:0
  due=A.currentTime+.025
}
// Original four-bar chip loop. Kick and bass answer the syncopated lead.
const chaseRiff=[
  0,7,12,null,15,12,7,10, 12,null,7,5,3,5,7,null,
  8,12,15,null,19,15,12,15, 17,null,15,12,10,7,5,3,
  0,7,12,15,null,19,15,12, 22,19,null,15,17,15,12,10,
  5,8,12,17,15,12,8,5, 7,null,11,14,19,14,11,7
]
function duelTune(){
  const interval=60/152/4
  while(due<A.currentTime+.11){
    const delay=Math.max(0,due-A.currentTime),i=beat%64,note=chaseRiff[i]
    const pitch=n=>293.665*2**(n/12)
    const root=[0,0,-4,-4,-9,-9,-7,-5][i>>3]
    if(note!==null){
      const hz=pitch(note),length=chaseRiff[(i+1)%64]===null ? .245 : .145
      tone(hz,hz,length,.024,'square',delay,true)
      tone(hz/2,hz/2,length*1.2,.024,'triangle',delay+.008,true)
    }
    if(!(i%2)){
      const bass=pitch(root-12+(i%8===6?7:0))
      tone(bass,bass*.98,.19,.087,'triangle',delay,true)
    }
    if(i%8===0||i%8===5)tone(164,42,.135,.097,'sine',delay,true)
    if(i%8===4){tone(0,0,.125,.04,'sine',delay,true);tone(235,88,.11,.054,'triangle',delay,true)}
    else if(i%2)tone(0,0,.045,.013,'sine',delay,true)
    beat++;due+=interval
  }
}
function signal(type,caption,text){
  const panel=$('signal')
  panel.hidden=false
  panel.className=type
  $('eventLabel').textContent=caption
  $('eventText').textContent=text
  $('eventText').getAnimations?.().forEach(anim=>{anim.currentTime=0})
}
function showCount(){
  const num=Math.ceil(readyLeft)
  const round=rounds>1?'ROUND '+roundNumber()+' / '+rounds:format.toUpperCase()
  signal('counting',round+' · '+W[0],String(num))
  tone(440,440,.13,.054,'square')
}
function countdown(elapsed){
  const prev=Math.ceil(readyLeft)
  readyLeft=Math.max(0,readyLeft-elapsed)
  if(readyLeft>0){
    if(prev!==Math.ceil(readyLeft))showCount()
    return
  }
  mode='run'
  if(!timed()&&U.length===2)beginDuel()
  else{
    signal('launch','', 'BLAST!')
    jingle([523,784,1046])
    restartMusic()
  }
  hud()
}
function beginDuel(){
  if(duel)return
  duel=true;duelStart=t
  beat=0
  document.body.classList.add('duel')
  // Give a two-player start more time to clear crates than a late showdown.
  const limit=U.length===2?N*7:Math.max(36,N*3)
  deadline=Math.min(deadline,t+limit)
  const namesLeft=U.filter(u=>u.alive).map(u=>names[u.id]).join(' vs ')
  signal('showdown',namesLeft,'FINAL DUEL')
  tone(165,82,.3,.10,'triangle')
  jingle([587,880,1175],.035)
  restartMusic()
  hud()
}
function renderResults(){
  const podium=$('podium'),recap=$('roundRecap')
  podium.replaceChildren()
  podium.hidden=true
  recap.hidden=true
  if(mode!=='end'||roundNumber()!==rounds)return
  const winner=U.find(v=>v.wins)
  if(rounds>1){
    recap.hidden=false
    recap.textContent='R'+rounds+' · '+(winner?names[winner.id]+' survived   +250':'Draw · No survival bonus')
  }else if(!winner&&!timed())return
  const rows=standings().filter(v=>teams()?v.rank===1:v.rank<=3)
  // Put gold in the centre. Equal ranks share a pedestal height and colour.
  const gold=rows.filter(v=>v.rank===1),others=rows.slice(gold.length)
  if(others.length&&rows.length>2)gold.unshift(others.shift())
  const seats=gold.concat(others)
  podium.hidden=false
  podium.className=seats.length>3?'crowded':''
  for(const {id,rank} of seats){
    const seat=document.createElement('div')
    seat.className='place place'+rank
    seat.style.setProperty('--pilot',colors[id])
    const tag=document.createElement('span'),step=document.createElement('b')
    tag.textContent=names[id]
    step.textContent=rank
    seat.append(avatar(id),tag,step)
    podium.append(seat)
  }
  for(let i=0;i<24;i++){
    const chip=document.createElement('i')
    chip.style.left=(2+i*31%96)+'%'
    chip.style.background=palette[i%5]
    chip.style.animationDelay=(.36+(i*17%23)*.05)+'s'
    podium.append(chip)
  }
}
