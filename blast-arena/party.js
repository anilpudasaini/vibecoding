const Party=(()=>{
const bindings=[
  ['KeyW','KeyA','KeyD','KeyS','Space'],['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','Enter'],
  ['KeyI','KeyJ','KeyL','KeyK','KeyU'],['KeyT','KeyF','KeyH','KeyG','KeyR'],
  ['Numpad8','Numpad4','Numpad6','Numpad5','Numpad0'],['KeyZ','KeyX','KeyC','KeyV','KeyB'],
  ['Digit1','Digit2','Digit3','Digit4','Digit5'],['Digit6','Digit7','Digit8','Digit9','Digit0']
]
const labels=['W A D S · Space','↑ ← → ↓ · Enter','I J L K · U','T F H G · R','Num 8465 · 0','Z X C V · B','1 2 3 4 · 5','6 7 8 9 · 0']
const item=(tag,text)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;return el}
const config=()=>({n:N,level:L,format,rounds,shuffle:$('rotate').checked})
const describe=c=>c.format+(c.rounds>1?' × '+c.rounds:'')+' · '+worlds[c.level][0]+' · '+({9:'Small',11:'Medium',15:'Large'})[c.n]
const portrait=id=>{const v=item('canvas');v.width=v.height=64;v.getContext('2d').drawImage(portraits[id],0,0);return v}
const problem=str=>$('problem').textContent=str
const solo={fight:$('fight').onclick,home:$('home').onclick,go:$('go').onclick,cancel:$('cover').oncancel,reset:$('reset').onclick,restart:$('restartAll').onclick,keys:$('keys').innerHTML}
let saved=null
const slotName=i=>'P'+(i+1)
const fighter=i=>(skin+i)%8
function setup(){
  $('botSettings').hidden=!!network
  $('capacity').hidden=!network
  if(!network)return
  if(teams())$('modeNote').textContent='Two teams of two. Last team standing wins.'
  $('capacity').textContent=teams()?'4 players · 2 vs 2':'2 – '+ArenaMatch.limit(config())+' players · '+({9:'Small',11:'Medium',15:'Large'})[N]+' arena'
  $('fight').textContent='SET UP LOCAL ▶'
}
function chooseNetwork(i){
  network=i
  for(const [k,button] of [...$('network').children].entries()){
    button.classList.toggle('picked',k===i);button.setAttribute('aria-pressed',k===i)
  }
  setup();updateRound()
  $('names').hidden=!!network
}
Array.from($('network').children).forEach((b,i)=>b.onclick=()=>chooseNetwork(i))
function pads(){
  try{return [...(navigator.getGamepads?.()||[])].filter(Boolean)}catch{return []}
}
function entries(){
  const n=+$('count').value
  const rows=[...$('entries').children]
  $('entries').replaceChildren()
  $('laptop').hidden=n<5
  for(let i=0;i<n;i++){
    const row=item('div'),name=item('input'),binding=item('select')
    row.className='assignment'
    row.style.setProperty('--pilot',palette[fighter(i)])
    name.maxLength=10;name.placeholder='P'+(i+1)
    name.value=rows[i]?.querySelector('input').value??(i?'':$('nick').value)
    name.setAttribute('aria-label','Player '+(i+1)+' name')
    binding.setAttribute('aria-label','Player '+(i+1)+' controls')
    binding.add(new Option(labels[i],'-1'))
    for(const pad of pads())binding.add(new Option('Gamepad '+(pad.index+1),pad.index))
    binding.value=rows[i]?.querySelector('select').value??'-1'
    if(!binding.value)binding.value='-1'
    row.append(portrait(fighter(i)),item('b',teams()?(i<2?'◆':'▲')+(i+1):'P'+(i+1)),name,binding)
    $('entries').append(row)
  }
}
$('count').onchange=entries
for(const event of ['gamepadconnected','gamepaddisconnected'])window.addEventListener(event,()=>{
  if($('rooms').open&&!$('oneScreen').hidden)entries()
})
function open(){
  problem('')
  $('roomType').textContent='LOCAL MULTIPLAYER'
  $('roomTitle').textContent='Share one screen'
  $('configLine').textContent=describe(config())+' · '+ArenaMatch.limit(config())+' max'
  $('count').replaceChildren()
  $('entries').replaceChildren()
  for(let i=teams()?4:2;i<=ArenaMatch.limit(config());i++)$('count').add(new Option(i,i))
  $('count').disabled=teams()
  entries()
  $('rooms').showModal()
  $('rooms').scrollTop=0
}
$('fight').onclick=()=>network?open():solo.fight()
function remember(){
  if(!saved)saved={n:N,level:L,format,rounds,buttons:$('pause').textContent}
}
function restore(){
  const prev=saved
  if(!prev)return
  closeOverlay();clearResult();multiplayer=null;mySeat=0;saved=null
  format=prev.format;N=prev.n;rounds=prev.rounds
  $('keys').classList.remove('bindings');$('keys').innerHTML=solo.keys
  $('pause').textContent=prev.buttons;$('pause').setAttribute('aria-label','Pause');$('pause').title='Pause (Esc)'
  $('go').disabled=false;$('names').classList.remove('many','six')
  $('names').hidden=!!network
  document.body.classList.remove('play','groupGame','shared')
  load(prev.level)
}
$('localStart').onclick=()=>{
  const rows=[...$('entries').children]
  const assigned=rows.map(r=>+r.querySelector('select').value)
  const chosen=assigned.filter(n=>n>=0)
  if(chosen.length!==new Set(chosen).size)return problem('Assign a separate gamepad to each player.')
  const people=ArenaMatch.roster(rows.map((row,i)=>({id:i,skin:fighter(i),
    nick:row.querySelector('input').value.toUpperCase().replace(/[^A-Z0-9 _-]/g,'').trim()||slotName(i)})))
  remember()
  const now=performance.now()
  startFrame(ArenaMatch.create(config(),people,now),assigned)
}
function disconnect(){
  $('rooms').close();restore()
}
$('back').onclick=disconnect
$('rooms').oncancel=e=>{e.preventDefault();disconnect()}
const controller=round=>({round,d:-1,dir:-1,tap:0,fire:0})
function startFrame(s,assigned){
  const now=performance.now()
  $('rooms').close();closeOverlay();clearResult();resetInput();unlock()
  mySeat=0
  const count=s.people.length
  multiplayer={shared:true,assigned,frame:s,seq:0,paused:false,
    inputs:Array.from({length:count},()=>controller(s.readyAt)),keys:Array.from({length:count},()=>[]),pad:[]}
  document.activeElement?.blur()
  document.body.classList.add('play')
  document.body.classList.add('shared')
  document.body.classList.toggle('groupGame',s.people.length>4)
  document.body.classList.remove('duel')
  $('names').hidden=false
  $('names').classList.toggle('many',s.people.length>4)
  $('names').classList.toggle('six',s.people.length<=6)
  $('names').classList.remove('five')
  N=s.cfg.n;L=s.level;W=worlds[L];format=s.cfg.format;rounds=s.cfg.rounds;route=s.route
  historyScores=s.history
  colors.splice(0,colors.length,...s.people.map(p=>palette[p.skin]))
  names.splice(0,names.length,...s.people.map(p=>p.name))
  $('map').width=$('map').height=N*64
  document.body.style.setProperty('--ink',W[3])
  $('stage').textContent=W[0]+' · '+N+'×'+N
  $('signal').hidden=true
  $('roundRecap').hidden=$('podium').hidden=true
  scoreView='split';P=[];popups=[];beat=until=0;hudKey='';speed=1;lastKO=-10;lastBlast=-1
  mode='ready';duel=false;readyLeft=4
  updateRound()
  apply(s);animate(now);hud();draw()
  window.scrollTo(0,0)
}
function effectsFor(s){
  const m=multiplayer
  for(const e of s.events){
    if(e.id<=m.seq)continue
    m.seq=e.id
    const [a,b,d]=e.args
    switch(e.kind){
      case 'tone':tone(...e.args);break
      case 'ko':knockout(a===mySeat?0:1);break
      case 'pirate':pirateImpact(a,b);break
      case 'sparks':sparks(a,typeof b==='number'?palette[b]:b);break
      case 'blast':blastSound(a);break
      case 'gain':popups.push({owner:a,points:scoreRules[b],q:d,time:t});break
      case 'fuse':if(m.shared||a===mySeat)tone(910,750,.075,.03,'square');break
      case 'pickup':
        pickupSound(a,!m.shared&&b!==mySeat)
        if(m.shared||b===mySeat)tell((m.shared?names[b]+' · ':'')+['Speed up','Longer blast','Extra bomb','Shield charged','Rivals frozen','Bomb Kick'][a])
        break
    }
  }
}
function apply(s){
  ;({G,U,B,I,F,ring,arena,deadline,t,duelStart}=s)
  const m=multiplayer
  if(!m.paused)effectsFor(s)
  if(s.phase==='end'&&mode!=='end'){
    m.paused=false
    closeOverlay()
    showResults()
  }
}
function animate(now){
  const m=multiplayer
  if(!m||mode==='end'||m.paused)return
  pollPads(m)
  const s=m.frame
  if(m.shared){
    ArenaMatch.advance(s,m.inputs,now)
    apply(s)
    if(mode==='end')return
  }
  const clock=now
  const left=Math.max(0,(s.readyAt-clock)/1000)
  if(left>0){
    const lastCount=Math.ceil(readyLeft)
    readyLeft=left
    if(lastCount!==Math.ceil(left))showCount()
  }else{
    if(mode==='ready'){
      mode='run';readyLeft=0
      signal('launch','','BLAST!');restartMusic()
      if(!s.duel)jingle([523,784,1046])
    }
    t=s.t
    if(s.duel&&!duel){
      duel=true;beat=0;document.body.classList.add('duel')
      signal('showdown',U.filter(u=>u.alive).map(u=>names[u.id]).join(' vs '),'FINAL DUEL')
      tone(165,82,.30,.1,'triangle');jingle([587,880,1175],.035);restartMusic()
    }
    if(duel?t-duelStart>1.15:t>.48)$('signal').hidden=true
    tune()
  }
  P=P.filter(p=>t-p.time<.42);popups=popups.filter(p=>t-p.time<.87)
  if(now-ui>90){
    hud();ui=now
    if(m.shared){
      const stats=$('stats'),clock=stats.querySelector('time')
      stats.replaceChildren()
      for(const u of U){
        const v=item('span','P'+(u.id+1)+' '+(!u.alive?(timed()?Math.max(1,Math.ceil(u.respawnAt-t))+'s':'×'):
          '💣'+(u.lv[2]-B.filter(b=>b.id===u.id).length)+' 🔥'+u.lv[1]+(u.kick?' 🥾':'')+(u.lv[3]?' 🛡':'')))
        v.style.color=colors[u.id];stats.append(v)
      }
      stats.append(clock)
      if(mode==='run'&&t>=until)$('status').textContent=arenaAlert()||'♫ '+(duel?'Final Duel':W[2])
    }
  }
  draw()
}
function stopInputs(){
  resetInput()
  const m=multiplayer
  m.keys.forEach((k,i)=>{k.length=0;m.inputs[i].d=-1})
}
function blur(){
  if(!multiplayer)return
  stopInputs()
  if(multiplayer.shared&&['run','ready'].includes(mode))menu()
}
function press(i,d){
  const input=multiplayer.inputs[i]
  if(input.d===d)return
  input.d=d
  if(d>=0){input.tap++;input.dir=d}
}
function fire(i=0){
  if(!multiplayer||mode!=='run')return
  multiplayer.inputs[i].fire++
}
function touch(d){press(0,d)}
function key(e,down){
  const m=multiplayer
  if(!m||!['ready','run'].includes(mode)||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.code==='Escape'&&down&&!e.repeat){e.preventDefault();menu();return}
  const code=m.shared?({KeyY:'Numpad8',KeyN:'Numpad4',KeyM:'Numpad6',KeyO:'Numpad5',KeyP:'Numpad0'}[e.code]||e.code):e.code
  const index=m.shared?bindings.findIndex(keys=>keys.includes(code)):0
  if(index<0||m.shared&&m.assigned[index]!==-1)return
  let dir=bindings[index].indexOf(code)
  if(!m.shared&&dir<0)dir=bindings[1].indexOf(e.code)
  if(dir<0)return
  e.preventDefault()
  if(e.repeat)return
  if(dir===4){if(down)fire(index);return}
  const keys=m.keys[index]
  if(down)keys.push({code:e.code,dir})
  else m.keys[index]=keys.filter(k=>k.code!==e.code)
  press(index,m.keys[index].at(-1)?.dir??-1)
}
window.addEventListener('keydown',e=>key(e,true),true)
window.addEventListener('keyup',e=>key(e,false),true)
function pollPads(m){
  const list=pads()
  for(let i=0;i<m.inputs.length;i++){
    const pad=m.shared?list.find(p=>p.index===m.assigned[i]):list[0]
    const prev=m.pad[i]
    if(!pad){if(prev){press(i,-1);m.pad[i]=null}continue}
    const btn=j=>pad.buttons[j]?.pressed
    let d=[12,14,15,13].findIndex(btn)
    const [x,y]=pad.axes
    if(d<0&&Math.hypot(x,y)>.48)d=direction(x,y,prev?.d??-1)
    if(d!==prev?.d&&(d>=0||prev))press(i,d)
    if(btn(0)&&!prev?.fire)fire(i)
    m.pad[i]={d,fire:btn(0)}
  }
}
function menu(){
  const m=multiplayer
  if(mode==='end')return
  if(m.paused){
    closeOverlay()
    m.paused=false
    if(m.shared){
      const delta=performance.now()-m.pauseAt
      m.frame.stamp+=delta
      m.frame.readyAt+=delta
    }
    mode=m.frame.readyAt>performance.now()?'ready':'run'
    readyLeft=4
    if(mode==='run')restartMusic()
    else $('signal').hidden=false
    return
  }
  stopInputs()
  m.paused=true;m.pauseAt=performance.now()
  mode='pause'
  modal(format,'PAUSED','','RESUME')
  $('go').disabled=false
  $('home').textContent='Exit match'
  $('home').title='Exit match'
  $('reset').hidden=false
  $('keys').classList.add('bindings')
  $('keys').textContent=m.assigned.map((p,i)=>'P'+(i+1)+'  '+names[i]+'  '+(p<0?labels[i]:'Gamepad '+(p+1))).join('\n')
}
function resultButtons(){
  const more=roundNumber()<rounds
  $('go').disabled=false
  $('go').textContent=more?'NEXT ROUND ▶':'PLAY AGAIN'
  $('home').textContent='Menu'
  $('home').title='Menu'
  $('reset').hidden=!more
}
function showResults(){
  mode='end'
  const leaders=standings().filter(r=>r.rank===1),left=U.filter(u=>u.alive)
  const useScore=timed()||rounds>1&&roundNumber()===rounds
  const winners=useScore?leaders:teams()&&left.length?U.filter(u=>side(u.id)===side(left[0].id)):left
  const tied=!winners.length||!teams()&&winners.length>1
  const title=tied?(winners.length?'TIED FOR FIRST':'DRAW'):teams()?teamNames[side(winners[0].id)].toUpperCase()+' TEAM WINS':names[winners[0].id]+' WINS'
  const tag=series()?(roundNumber()===rounds?'FINAL SCORES':'ROUND '+roundNumber()+' / '+rounds):format.toUpperCase()
  const info=useScore?'Top score · '+leaders[0].points.toLocaleString()+' points':left.length?'Survival bonus · +250 points':'No survivors'
  modal(tag,title,info,'')
  resultButtons()
  resultSound(tied?'draw':multiplayer.shared||winners.some(u=>u.id===mySeat)?'win':'loss',t-lastKO<.5?.62:.08)
}
function localAgain(next=false){
  const {frame,assigned}=multiplayer
  const now=performance.now()
  startFrame(ArenaMatch.create(frame.cfg,frame.people,now,next?frame:null),assigned)
}
$('go').onclick=()=>{
  if(!multiplayer)return solo.go()
  if(mode==='pause')return menu()
  if(mode!=='end')return
  const next=roundNumber()<rounds
  localAgain(next)
}
$('home').onclick=()=>multiplayer?disconnect():solo.home()
$('reset').onclick=()=>!multiplayer?solo.reset():rounds>1?confirmReset(true):localAgain()
$('restartAll').onclick=()=>multiplayer?localAgain():solo.restart()
$('cover').oncancel=e=>{
  if(!multiplayer)return solo.cancel(e)
  e.preventDefault()
  if(!$('resetConfirm').hidden)confirmReset(false)
  else if(mode==='pause')menu()
}
return {setup,animate,menu,blur,fire,touch}
})()
