const B="#094C8D",R="#BE1014",Y="#FFBE00",C="#279FD5",G="#028430",P="#F178AF";
const S=s=>s.split(",");
const BU="Flinders Street,Richmond,East Richmond,Burnley",
HB="Flinders Street,Jolimont,West Richmond,North Richmond,Collingwood,Victoria Park,Clifton Hill",
NM="Flinders Street,Southern Cross,North Melbourne",
DG="Flinders Street,Richmond,South Yarra,Hawksburn,Toorak,Armadale,Malvern,Caulfield",
DD=DG+",Carnegie,Murrumbeena,Hughesdale,Oakleigh,Huntingdale,Clayton,Westall,Springvale,Sandown Park,Noble Park,Yarraman,Dandenong",
WB=NM+",South Kensington,Footscray,Seddon,Yarraville,Spotswood,Newport",
CAM=BU+",Hawthorn,Glenferrie,Auburn,Camberwell",
RW=CAM+",East Camberwell,Canterbury,Chatham,Union,Box Hill,Laburnum,Blackburn,Nunawading,Mitcham,Heatherdale,Ringwood",
SK="Flinders Street,Richmond,South Yarra,Prahran,Windsor,Balaclava,Ripponlea,Elsternwick";
const LINES=[
{n:"Alamein",c:B,s:CAM+",Riversdale,Willison,Hartwell,Burwood,Ashburton,Alamein"},
{n:"Belgrave",c:B,s:RW+",Heathmont,Bayswater,Boronia,Ferntree Gully,Upper Ferntree Gully,Upwey,Tecoma,Belgrave"},
{n:"Lilydale",c:B,s:RW+",Ringwood East,Croydon,Mooroolbark,Lilydale"},
{n:"Glen Waverley",c:B,s:BU+",Heyington,Kooyong,Tooronga,Gardiner,Glen Iris,Darling,East Malvern,Holmesglen,Jordanville,Mount Waverley,Syndal,Glen Waverley"},
{n:"Hurstbridge",c:R,s:HB+",Westgarth,Dennis,Fairfield,Alphington,Darebin,Ivanhoe,Eaglemont,Heidelberg,Rosanna,Macleod,Watsonia,Greensborough,Montmorency,Eltham,Diamond Creek,Wattle Glen,Hurstbridge"},
{n:"Mernda",c:R,s:HB+",Rushall,Merri,Northcote,Croxton,Thornbury,Bell,Preston,Regent,Reservoir,Ruthven,Keon Park,Thomastown,Lalor,Epping,South Morang,Middle Gorge,Hawkstowe,Mernda"},
{n:"Craigieburn",c:Y,s:NM+",Kensington,Newmarket,Ascot Vale,Moonee Ponds,Essendon,Glenbervie,Strathmore,Pascoe Vale,Oak Park,Glenroy,Jacana,Broadmeadows,Coolaroo,Roxburgh Park,Craigieburn"},
{n:"Sunbury",c:Y,s:NM+",Footscray,Middle Footscray,West Footscray,Tottenham,Sunshine,Albion,Ginifer,St Albans,Keilor Plains,Watergardens,Diggers Rest,Sunbury"},
{n:"Upfield",c:Y,s:NM+",Macaulay,Flemington Bridge,Royal Park,Jewell,Brunswick,Anstey,Moreland,Coburg,Batman,Merlynston,Fawkner,Gowrie,Upfield"},
{n:"Pakenham",c:C,s:DD+",Hallam,Narre Warren,Berwick,Beaconsfield,Officer,Cardinia Road,Pakenham"},
{n:"Cranbourne",c:C,s:DD+",Lyndhurst,Lynbrook,Merinda Park,Cranbourne"},
{n:"Frankston",c:G,s:DG+",Glenhuntly,Ormond,McKinnon,Bentleigh,Patterson,Moorabbin,Highett,Southland,Cheltenham,Mentone,Parkdale,Mordialloc,Aspendale,Edithvale,Chelsea,Bonbeach,Carrum,Seaford,Kananook,Frankston"},
{n:"Werribee",c:G,s:WB+",Seaholme,Altona,Westona,Laverton,Aircraft,Williams Landing,Hoppers Crossing,Werribee"},
{n:"Williamstown",c:G,s:WB+",North Williamstown,Williamstown Beach,Williamstown"},
{n:"Sandringham",c:P,s:SK+",Gardenvale,North Brighton,Middle Brighton,Brighton Beach,Hampton,Sandringham"}
].map(l=>({...l,s:S(l.s),tc:l.c===Y||l.c===P||l.c===C?"#111":"#fff"}));
const ANG={Alamein:0,Belgrave:20,Lilydale:-15,"Glen Waverley":40,Hurstbridge:-60,Mernda:-80,Craigieburn:-110,Sunbury:-145,Upfield:-100,Pakenham:55,Cranbourne:70,Frankston:100,Werribee:160,Williamstown:140,Sandringham:85};
LINES.forEach(l=>l.a=ANG[l.n]);
const FACTS={Alamein:"The Alamein line is named after the suburb of Alamein, which was itself named for the WWII Battle of El Alamein in Egypt.",
Belgrave:"Belgrave station sits right next to Puffing Billy, the heritage steam railway that chugs into the Dandenong Ranges.",
Lilydale:"The Lilydale line is the gateway to the Yarra Valley, one of Victoria’s most famous wine regions.",
"Glen Waverley":"Holmesglen station sits right beside the Holmesglen TAFE campus it serves.",
Hurstbridge:"Eltham, on the Hurstbridge line, is famous for its mudbrick houses and artistic community.",
Mernda:"The Mernda extension opened in 2018 and added three stations: Middle Gorge, Hawkstowe and Mernda.",
Craigieburn:"Moonee Ponds, on the Craigieburn line, is the fictional suburban home of Dame Edna Everage.",
Sunbury:"Rupertswood mansion in Sunbury is where the legend of the Ashes cricket trophy began in 1882.",
Upfield:"The Upfield line runs alongside the Upfield bike path, a popular route for cyclists heading into the city.",
Pakenham:"Pakenham is the last Metro stop on its line, but V/Line trains continue on into Gippsland.",
Cranbourne:"Cranbourne is home to the Australian Garden, part of the Royal Botanic Gardens Cranbourne.",
Frankston:"Caulfield station, on the way to Frankston, sits beside Caulfield Racecourse, home of the Caulfield Cup.",
Werribee:"Werribee is home to Werribee Open Range Zoo and the grand Werribee Park Mansion.",
Williamstown:"Williamstown was named after King William IV and is one of Melbourne’s oldest seaside settlements.",
Sandringham:"Ripponlea station is named for Ripponlea, the grand 19th-century estate that is now open to visitors."};
const WX=[["sunny","☀️ Sunny"],["cloudy","☁️ Cloudy"],["windy","💨 Windy"],["rain","🌧️ Showers"],["storm","⛈️ Storm"],["fog","🌫️ Foggy"]];
const $=id=>document.getElementById(id),GAP=150;
let score=0,streak=0,stErr=false,amb=[],thT,thI,nbuf,mode="learn",dir="out",L,st,idx,t0,typed,good,hints,timer,prev,revealed,over,sl,sp,pb,pd,total,cp,mv,wasMv,last=0,chug=0,combo=0,wxk="sunny",raf;
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
/* 8-bit sound */
let ac,muted=false;
function init(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}}
function tone(f,d,type="square",v=.05,t=0,to){if(muted||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.linearRampToValueAtTime(to,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+d+.03)}
function noise(d,v=.04){if(muted||!ac)return;const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=v;s.buffer=b;s.connect(g);g.connect(ac.destination);s.start()}
const sfx={key:()=>tone(520+Math.min(combo,14)*38,.05),err:()=>tone(130,.16,"sawtooth",.07,0,70),hint:()=>tone(330,.12,"triangle",.07,0,220),
 depart:()=>{tone(220,.12,"square",.05,0,440);noise(.2)},arrive:()=>{tone(784,.08);tone(1175,.16,"square",.05,.09)},
 streak:()=>[659,784,988,1319].forEach((f,i)=>tone(f,.07,"square",.06,i*.06)),wx:()=>[392,494,587,494].forEach((f,i)=>tone(f,.1,"triangle",.07,i*.08)),done:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.14,"square",.05,i*.11))};
$("mute").onclick=()=>{muted=!muted;$("mute").textContent=muted?"🔇 Muted":"🔊 Sound";init();if(muted)stopAmb();else if(L&&!over)ambient(wxk)};
function stopAmb(){amb.forEach(n=>{try{n.stop()}catch(e){}});amb=[];clearTimeout(thT);clearInterval(thI)}
function nb(){if(!nbuf){const n=ac.sampleRate*2,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;nbuf=b}return nbuf}
function thunder(){if(muted||!ac)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=nb();f.type="lowpass";f.frequency.value=160;g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+1.6);s.connect(f);f.connect(g);g.connect(ac.destination);s.start(t);s.stop(t+1.7)}
function ambient(k){stopAmb();const sp={rain:["highpass",3500,.8,.05],storm:["highpass",2500,.7,.07],windy:["bandpass",600,1.2,.07],fog:["bandpass",250,.5,.025]}[k];if(!sp||!ac||muted)return;
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb();s.loop=true;f.type=sp[0];f.frequency.value=sp[1];f.Q.value=sp[2];g.gain.value=sp[3];s.connect(f);f.connect(g);g.connect(ac.destination);s.start();amb.push(s);
 if(k==="windy"){const o=ac.createOscillator(),og=ac.createGain();o.frequency.value=.3;og.gain.value=.05;o.connect(og);og.connect(g.gain);o.start();amb.push(o)}
 if(k==="storm")thT=setTimeout(()=>{thunder();thI=setInterval(thunder,5000)},4700)}
const fmt=ms=>{const s=Math.floor(ms/1000);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
function seg(id,fn){$(id).onclick=e=>{const b=e.target.closest("button");if(!b)return;[...$(id).children].forEach(x=>x.classList.toggle("on",x===b));fn(b.dataset.v);buildMenu()}}
seg("modeSeg",v=>mode=v);seg("dirSeg",v=>dir=v);
function buildMenu(){
 $("lines").innerHTML="";
 LINES.forEach((l,i)=>{const b=document.createElement("button");b.className="chip";b.style.setProperty("--c",l.c);
  const best=store.get("mt-"+l.n+mode+dir);
  b.innerHTML=`<i></i><span><b>${l.n}</b><small>${l.s.length} stations</small>${best?`<span class="best">Best ${fmt(+best)}</span>`:""}</span>`;
  b.onclick=()=>{init();tone(660,.08);tone(880,.1,"square",.05,.08);start(i)};$("lines").appendChild(b)})}
function setWx(k){wxk=k;ambient(k);$("stage").className="stage w-"+k;$("wxb").textContent=WX.find(w=>w[0]===k)[1]}
function build(){
 const n=st.length,seed=[...L.n].reduce((a,c)=>a+c.charCodeAt(0),0),base=L.a*Math.PI/180;
 let pts=[[0,0]],x=0,y=0;
 for(let k=1;k<n;k++){const a=base+.6*Math.sin(k*.42+seed)+.35*Math.sin(k*.17+seed*2.3);x+=Math.cos(a)*GAP;y+=Math.sin(a)*GAP;pts.push([x,y])}
 if(dir==="in")pts.reverse();
 const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let d=`M${pts[0]}L${m(pts[0],pts[1])}`;
 for(let k=1;k<n-1;k++)d+=`Q${pts[k]} ${m(pts[k],pts[k+1])}`;d+=`L${pts[n-1]}`;
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
 svg.innerHTML=`<path d="${d}" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="16" stroke-dasharray="2 9"/><path id="pb" d="${d}" fill="none" stroke="${L.c}" stroke-opacity=".35" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path id="pd" d="${d}" fill="none" stroke="${L.c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><g id="sg"></g><g id="trg"></g>`;
 $("world").innerHTML="";$("world").appendChild(svg);
 pb=$("pb");pd=$("pd");total=pb.getTotalLength();pd.style.strokeDasharray=total+" "+total;
 sl=[];sp=[];let h="";
 for(let k=0;k<n;k++){const l=total*k/(n-1);sl.push(l);const p=pb.getPointAtLength(l),q=pb.getPointAtLength(Math.min(total,l+2)),r=pb.getPointAtLength(Math.max(0,l-2));sp.push(p);
  let tx=q.x-r.x,ty=q.y-r.y,tl=Math.hypot(tx,ty)||1,nx=-ty/tl,ny=tx/tl;if(ny>0){nx=-nx;ny=-ny}
  h+=`<g class="st" id="s${k}" style="--c:${L.c}"><rect x="${p.x-8}" y="${p.y-8}" width="16" height="16" stroke="${L.c}"/><text class="lab" id="l${k}" x="${p.x+nx*16}" y="${p.y+ny*16+4}" text-anchor="${nx>.3?"start":nx<-.3?"end":"middle"}"></text></g>`}
 $("sg").innerHTML=h;
 let c="";for(let i=0;i<3;i++){const x=-38+i*26;c+=`<rect x="${x-2}" y="-10" width="28" height="20" fill="#2b2f3a"/><rect x="${x}" y="-8" width="24" height="16" fill="#dfe3e8"/><rect x="${x}" y="-8" width="24" height="3" fill="${L.c}"/><rect x="${x}" y="1" width="24" height="3" fill="#1c3f94"/><rect x="${x+9}" y="-2" width="6" height="3" fill="#2b2f3a"/>`}
 $("trg").innerHTML=`<g id="tr">${c}<rect x="38" y="-8" width="6" height="16" fill="#2b2f3a"/><rect x="38" y="-6" width="4" height="12" fill="#ffc928"/><rect x="42" y="-5" width="2" height="2" fill="#fff"/><rect x="42" y="3" width="2" height="2" fill="#fff"/></g>`}
function labels(){st.forEach((n,k)=>{const e=$("s"+k);e.classList.toggle("vis",k<=idx);e.classList.toggle("nxt",k===idx+1);
 $("l"+k).textContent=(k<=idx||mode==="learn")?n:(k===idx+1?"?":"")})}
function render(){
 const p=pb.getPointAtLength(cp),q=pb.getPointAtLength(Math.min(total,cp+2)),r=pb.getPointAtLength(Math.max(0,cp-2));
 let ang=Math.atan2(q.y-r.y,q.x-r.x)*180/Math.PI;if(!isFinite(ang))ang=0;
 $("tr").setAttribute("transform",`translate(${p.x} ${p.y}) rotate(${ang})`);
 const sg=$("stage"),cx=sg.clientWidth/2-p.x,cy=sg.clientHeight/2-p.y;
 $("world").style.transform=`translate(${cx}px,${cy}px)`;$("map").style.backgroundPosition=`${cx}px ${cy}px`;
 pd.style.strokeDashoffset=total-cp}
function loop(ts){
 const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 if(L){const d=sl[idx]-cp;
  if(Math.abs(d)>.4){cp+=Math.sign(d)*Math.min(Math.abs(d),Math.max(Math.abs(d)*3,80)*dt);mv=true;chug+=dt;if(chug>.22){chug=0;noise(.07,.03)}}
  else{cp=sl[idx];mv=false}
  if(wasMv&&!mv&&!over)sfx.arrive();wasMv=mv;render()}
 raf=requestAnimationFrame(loop)}
function start(i){
 L=LINES[i];st=dir==="out"?[...L.s]:[...L.s].reverse();idx=0;typed=good=hints=combo=score=streak=0;stErr=false;t0=0;prev=0;revealed=false;over=false;mv=wasMv=false;clearInterval(timer);
 $("menu").style.display="none";$("game").style.display="block";$("end").style.display="none";
 const g=$("game");g.style.setProperty("--c",L.c);g.style.setProperty("--tc",L.tc);
 const bd=$("badge");bd.style.setProperty("--c",L.c);bd.style.setProperty("--tc",L.tc);bd.textContent=L.n+" line";
 build();cp=0;labels();setWx(WX[Math.random()*WX.length|0][0]);
 cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
 $("inp").value="";$("inp").style.borderColor=L.c;$("inp").focus();draw();stats()}
const tgt=()=>st[idx+1],mult=()=>1+Math.min(4,Math.floor(streak/3));
function pop(t,big){const d=document.createElement("div");d.className="pop";d.textContent=t;if(big)d.style.top="110px";$("stage").appendChild(d);setTimeout(()=>d.remove(),1200)}
function draw(){
 const t=tgt(),v=$("inp").value;let h="";
 [...t].forEach((ch,i)=>{
  if(i<v.length){const ok=v[i]===ch;h+=`<span class="${ok?"ok":"bad"}">${ok?ch:(ch===" "?"␣":ch)}</span>`}
  else if(mode==="learn"||revealed)h+=`<span class="rest">${ch}</span>`;
  else h+=`<span class="rest">${i===0?ch:(ch===" "?" ":"_")}</span>`});
 $("prompt").innerHTML=h;
 $("hint").textContent=mode==="learn"?"Next station:":(revealed?"Hint used — type it to continue":"Next station (from memory — Tab for a hint):")}
function stats(){
 const el=t0?performance.now()-t0:0,m=el/60000;
 $("sT").textContent=fmt(el);$("sW").textContent=m>.02?Math.round(good/5/m):0;
 $("sA").textContent=typed?Math.round(good/typed*100)+"%":"100%";$("sP").textContent=idx+"/"+(st.length-1);$("sS").textContent=score;$("sK").textContent="x"+mult()+" · "+streak;
 $("bar").style.width=idx/(st.length-1)*100+"%"}
$("inp").addEventListener("input",()=>{
 if(over)return;init();const i=$("inp"),v=i.value,t=tgt();
 if(!t0){t0=performance.now();timer=setInterval(stats,250)}
 if(v.length>prev){typed++;if(t.startsWith(v)){good++;combo++;sfx.key()}else{combo=0;stErr=true;sfx.err();i.classList.remove("shake");void i.offsetWidth;i.classList.add("shake")}}
 prev=v.length;draw();
 if(v===t)advance();stats()});
$("inp").addEventListener("keydown",e=>{
 if(e.key==="Tab"){e.preventDefault();if(mode==="recall"&&!revealed){revealed=true;hints++;sfx.hint();draw()}}
 if(e.key==="Escape")menu()});
function advance(){
 const w=tgt(),bad=stErr||revealed,om=mult();streak=bad?0:streak+1;const m=mult(),pts=Math.round((w.length*10+(bad?0:50))*m);
 score+=pts;pop("+"+pts+(m>1?" x"+m:""));if(m>om){pop("🔥 STREAK x"+m+"!",1);sfx.streak()}
 stErr=false;idx++;prev=0;revealed=false;$("inp").value="";labels();
 if(idx>=st.length-1){over=true;return setTimeout(()=>{sfx.done();finish()},900)}
 sfx.depart();
 if(idx%4===0){let k;do{k=WX[Math.random()*WX.length|0][0]}while(k===wxk);setWx(k);setTimeout(sfx.wx,250)}
 draw()}
function finish(){
 stopAmb();clearInterval(timer);stats();
 const el=performance.now()-t0,m=el/60000,wpm=Math.round(good/5/m),acc=typed?Math.round(good/typed*100):100,key="mt-"+L.n+mode+dir,old=+store.get(key);
 const nb=!old||el<old;if(nb)store.set(key,String(Math.round(el)));
 const e=$("end");e.style.display="block";e.style.setProperty("--c",L.c);e.style.setProperty("--tc",L.tc);
 const rk=acc>=97&&wpm>=50?"Network Legend":acc>=95?"Station Master":acc>=90?"Senior Driver":acc>=80?"Conductor":"Trainee Driver";
 e.innerHTML=`<div class="conf" id="conf"></div><h2>🏁 ${st[st.length-1]} — all stations reached!</h2><div class="rank">${rk}</div><div>${nb?"🎉 New personal best on this line!":"Best: "+fmt(old)}</div>
 <div class="res"><div><b>${score}</b><span>SCORE</span></div><div><b>${fmt(el)}</b><span>TIME</span></div><div><b>${wpm}</b><span>WPM</span></div><div><b>${acc}%</b><span>ACCURACY</span></div><div><b>${hints}</b><span>HINTS</span></div></div>
 <div class="ticket"><b>🎫 Did you know?</b><p style="margin:8px 0 0">${FACTS[L.n]}</p><p style="margin:8px 0 0;color:var(--mut)">Flinders Street Station opened in 1854, and “meet me under the clocks” has been Melburnians’ catch-up line ever since.</p></div>
 <button class="primary" style="--c:${L.c};--tc:${L.tc}" id="again">Run it again</button><button class="ghost" id="other">Choose another line</button>`;
 const cf=$("conf"),cl=[L.c,"#FFBE00","#fff","#BE1014","#279FD5","#028430"];
 for(let i=0;i<70;i++){const q=document.createElement("i");q.style.cssText=`left:${Math.random()*100}%;background:${cl[i%6]};animation-duration:${2+Math.random()*2}s;animation-delay:${Math.random()}s`;cf.appendChild(q)}
 $("again").onclick=()=>start(LINES.indexOf(L));$("other").onclick=menu;$("inp").blur();e.scrollIntoView({behavior:"smooth",block:"center"})}
function menu(){stopAmb();clearInterval(timer);cancelAnimationFrame(raf);L=null;over=true;$("game").style.display="none";$("menu").style.display="block";buildMenu()}
$("back").onclick=menu;
function enter(){const sp=$("splash");if(!sp||sp.classList.contains("out"))return;init();[523,659,784,1047].forEach((f,i)=>tone(f,.1,"square",.06,i*.09));sp.classList.add("out");setTimeout(()=>sp.remove(),600)}
$("splash").addEventListener("pointerdown",enter);addEventListener("keydown",enter);
buildMenu();
