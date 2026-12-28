'use strict'
const $=id=>document.getElementById(id)
const spectator=location.hash==='#scores'
const trial=new URLSearchParams(location.search).has('trial')
const key=trial?'orbit-trial':'orbit-rush-27-v1'
function trialEvent(event,stats={}){
  if(trial && parent!==window)parent.postMessage({event,...stats},location.origin==='null'?'*':location.origin)
}
const today=()=>new Date().toDateString()
const fmt=n=>n.toLocaleString('en-US')
const signed=n=>(n>0?'+':'')+n
let day,records=[],stored=true,mode,start,reset,run,pilot,ghost,context,sound=true,liveAt=0
let channel
if(trial){stored=false;$('show').hidden=true}
else try{ channel=new BroadcastChannel(key) }catch{}
function beep(hz,duration=.1){
  if(!sound||!window.AudioContext)return
  try{
    context??=new AudioContext()
    if(context.state==='suspended')context.resume()
    const osc=context.createOscillator(),gain=context.createGain(),t=context.currentTime
    osc.frequency.value=hz;osc.frequency.exponentialRampToValueAtTime(hz*1.45,t+duration)
    gain.gain.setValueAtTime(.065,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
    osc.connect(gain).connect(context.destination);osc.start();osc.stop(t+duration)
  }catch{sound=false;syncAudio()}
}
function syncAudio(){
  $('sound').textContent=sound?'Sound on':'Sound off'
  $('sound').setAttribute('aria-pressed',String(sound))
}
$('sound').onclick=()=>{sound=!sound;syncAudio();beep(490)}
function load(){
  if(day!==today()){records=[];day=today()}
  if(stored)try{
    const data=JSON.parse(localStorage.getItem(key)||'[]')
    if(Array.isArray(data))records=data.filter(row=>row?.day===day && Number.isSafeInteger(row.id) &&
      Number.isFinite(row.score) && Array.isArray(row.splits) && row.splits.length===27 && row.splits.every(Number.isFinite))
  }catch{stored=false}
  render()
}
function render(){
  recap()
  const ranking=records.slice().sort((a,b)=>b.score-a.score || a.id-b.id)
  $('best').textContent='Daily best / '+fmt(ranking[0]?.score||0)
  $('status').textContent=stored||trial?'Space / Click / Tap':'Memory only'
  const list=document.querySelector('ol');list.replaceChildren()
  if(!ranking.length)list.textContent='Be the first pilot to finish a run.'
  ranking.slice(0,10).forEach((v,i)=>{
    const row=document.createElement('li'),value=document.createElement('span')
    row.textContent=(i+1)+'.  Pilot '+v.id
    value.textContent=fmt(v.score);row.append(value);list.append(row)
  })
  return ranking[0]
}
// Each increase in the cumulative score represents exactly one successful gate.
// This also lets the booth count runs saved before the recap was introduced.
function stageHits(row){
  const hits=[0,0,0]
  row.splits.forEach((points,i)=>{
    if(points>(row.splits[i-1]??0))hits[Math.floor(i/9)]++
  })
  return hits
}
function recap(){
  const total=records.length
  const counts=[0,0,0]
  for(const row of records)stageHits(row).forEach((hits,i)=>counts[i]+=hits)
  $('runs').textContent=total+' run'+(total===1?'':'s')+' today · Gate hit rate'
  document.querySelectorAll('#recap progress').forEach((bar,i)=>{
    const rate=total?Math.round(100*counts[i]/(total*9)):0
    $('rate'+i).textContent=total?rate+'%':'—'
    bar.value=rate
  })
  $('exportRuns').disabled=!total
  $('exportRuns').hidden=spectator
}
$('exportRuns').onclick=()=>{
  load()
  if(!records.length)return
  const lines=['pilot,score,opening_hits,pressure_hits,clutch_hits,total_hits']
  for(const row of records){
    const hits=stageHits(row)
    lines.push([row.id,row.score,...hits,hits.reduce((a,b)=>a+b,0)].join(','))
  }
  const anchor=document.createElement('a')
  anchor.href=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}))
  anchor.download='orbit-rush-'+day.replaceAll(' ','-')+'.csv'
  anchor.click()
  setTimeout(()=>URL.revokeObjectURL(anchor.href),5000)
}
function publish(line){
  channel?.postMessage({line,day})
  if(screenWindow && !screenWindow.closed)screenWindow.postMessage({orbit:key,line,day},'*')
}
let screenWindow
function receive(data){
  if(!spectator||data?.day!==today())return
  $('live').textContent=data.line
  liveAt=performance.now()
  if(data.line.startsWith('Final'))load()
}
if(channel)channel.onmessage=e=>receive(e.data)
onmessage=e=>{if(e.source===opener && e.data?.orbit===key)receive(e.data)}
onstorage=e=>{if(e.key===key)load()}
load()
function center(label,title,detail){
  $('label').textContent=label
  $('title').innerHTML=title
  $('detail').textContent=detail
}
function ready(){
  mode='ready';run=null
  $('intro').hidden=false;$('hud').hidden=$('track').hidden=$('delta').hidden=true
  center('One button','ORBIT<br><i>RUSH</i>','30 sec · 27 gates')
  $('action').textContent='Start run →'
  $('hint').innerHTML='Tap when the comet enters the <span class="lime">green arc</span>.'
  $('show').disabled=false
}
function begin(t){
  trialEvent('started')
  load();ghost=render()
  pilot=1+(records.at(-1)?.id||0)
  mode='play';start=t;run=new Orbit.Run()
  $('intro').hidden=$('show').disabled=true
  $('hud').hidden=$('track').hidden=$('delta').hidden=false
  $('track').replaceChildren(...Array.from({length:27},()=>document.createElement('span')))
  $('hint').textContent=ghost?.marks?'◆ Best tap · Dark center scores double.':'One tap per gate. Dark center scores double.'
  $('action').textContent='Hit • Space'
  beep(420);feedback(0)
}
function feedback(ms){
  const x=run.log.at(-1),n=run.log.length
  if(x){
    for(let i=0;i<n;i++)$('track').children[i].className=run.log[i].label.toLowerCase()
    beep(!x.value?130:x.label==='Perfect'?960:660)
    center('Stage '+(1+Math.floor((n-1)/9))+' / 3',x.value?'<i>+'+x.value+'</i>':x.label,
      x.offset===null?'Gate passed':x.label+'  '+signed(x.offset)+' ms')
  }else center('Stage 1 / 3','GO','Follow the comet')
  $('points').textContent=fmt(run.score)
  $('chain').textContent=run.combo+'×'
  $('delta').textContent=ghost && n?'vs #1  '+signed(run.score-ghost.splits[n-1]):'Pilot '+pilot
  publish('LIVE  •  Pilot '+pilot+'  /  '+fmt(run.score)+' pts  /  '+n+' of 27')
}
function finish(t){
  mode='result';reset=t+12000
  if(trial){
    reset=Infinity
    $('action').hidden=true
    trialEvent('finished',{hits:run.hits,score:run.score})
  }
  load()
  pilot=(records.at(-1)?.id||0)+1
  const row={id:pilot,day,score:run.score,splits:run.log.map(x=>x.total),marks:run.log.map(x=>x.value?x.offset:null)}
  records.push(row)
  if(stored)try{localStorage.setItem(key,JSON.stringify(records))}catch{stored=false}
  render()
  const rank=records.filter(v=>v.score>run.score || (v.score===run.score && v.id<pilot)).length+1
  $('time').textContent='0.0';$('chain').textContent=run.longest+'×'
  $('chain').previousElementSibling.textContent='Best combo'
  center('Pilot '+pilot+' • Rank #'+rank,fmt(run.score),run.hits+(run.hits===1?' hit / ':' hits / ')+run.perfect+' perfect')
  const bias=run.median
  $('delta').textContent=bias===null?'No hits':'Median '+signed(bias)+' ms'
  $('hint').textContent=run.hits<4?'Wait for the green arc.':Math.abs(bias)<20?'On target! Keep that rhythm.':bias<0?'Early taps. Wait a little longer.':'Late taps. Try a little sooner.'
  $('action').textContent='Next pilot →';$('show').disabled=false
  publish('Final  •  Pilot '+pilot+'  /  '+fmt(run.score)+' pts  /  #'+rank)
  beep(540,.35)
}
function update(t,tap=false){
  const ms=Math.max(0,t-start),n=run.log.length
  if(tap && ms<30000)run.tap(ms)
  else run.advance(ms)
  if(run.log.length!==n)feedback(ms)
  if(ms>=30000)return finish(t)
  const time=((30000-ms)/1000).toFixed(1)
  if($('time').textContent!==time)$('time').textContent=time
  const x=run.log.at(-1)
  if(run.gate && x && ms-x.time>410 && $('detail').textContent!=='Aim for the center'){
    center('Stage '+(1+run.gate.stage)+' / 3',String(run.log.length+1).padStart(2,'0'),'Aim for the center')
  }
}
function input(){
  const t=performance.now()
  if(!$('board').hidden)return
  if(mode==='ready'){
    $('chain').previousElementSibling.textContent='Combo'
    begin(t);update(t)
  }else if(mode==='result'){
    if(!trial && t>reset-11200)ready()
  }else update(t,true)
}
$('action').onclick=e=>{if(mode!=='play'||e.detail===0)input()}
document.querySelector('main').onpointerdown=e=>{
  if(mode==='play' && e.isPrimary && e.button===0){e.preventDefault();input()}
}
onkeydown=e=>{
  if(e.code==='Space' && $('board').hidden){e.preventDefault();if(!e.repeat)input()}
  if(e.key==='Escape'&&!spectator)$('board').hidden=true
}
$('show').onclick=()=>{if(mode!=='play')$('board').hidden=false}
$('back').onclick=()=>{$('board').hidden=true}
$('screen').onclick=()=>{
  screenWindow=window.open(location.href.split('#')[0]+'#scores','orbitScores')
  $('notice').textContent=screenWindow?'Move the new window to the second display.':'Allow pop-ups to open the spectator display.'
}
ready()
if(spectator){
  $('board').hidden=false;$('back').hidden=$('screen').hidden=true
  document.querySelector('main').hidden=document.querySelector('header').hidden=true
}
setInterval(()=>{
  if(today()!==day)load()
  if(spectator && performance.now()-liveAt>12500)$('live').textContent='Waiting for the next pilot'
},1000)
function frame(t){
  if(mode==='play')update(t)
  if(mode==='result' && t>=reset)ready()
  if($('board').hidden)Arena.draw(t,mode==='play'?run:null,t-start,ghost?.marks?.[run?.log.length])
  requestAnimationFrame(frame)
}
if(!spectator)requestAnimationFrame(frame)

