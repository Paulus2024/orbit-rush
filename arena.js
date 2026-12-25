// Static artwork is drawn only on resize. All coordinates are CSS pixels.
const Arena=(()=>{
  const sky=document.getElementById('sky').getContext('2d')
  const c=document.getElementById('orbit').getContext('2d')
  const tau=2*Math.PI
  let w,h,r
  function resize(){
    w=innerWidth; h=innerHeight; r=Math.min(w*.412,h*.248)
    const d=Math.min(devicePixelRatio,2)
    for(const ctx of [sky,c]){
      ctx.canvas.width=w*d
      ctx.canvas.height=h*d
      ctx.setTransform(d,0,0,d,0,0)
    }
    const bg=sky.createLinearGradient(0,0,0,h)
    ;['#050b20','#112554','#524c9e','#ff9e88','#15193b'].forEach((s,i)=>bg.addColorStop([0,.38,.64,.79,1][i],s))
    sky.fillStyle=bg;sky.fillRect(0,0,w,h)
    let seed=2026
    const random=()=>((seed=seed*16807%2147483647)/2147483647)
    for(let i=0;i<260;i++){
      sky.fillStyle='rgba(215,240,255,'+random()+')'
      let x=random()*w,y=random()*h*.72,z=random()*1.8
      sky.fillRect(x,y,z,z)
      if(i%24===0){sky.fillRect(x-3,y,7,1);sky.fillRect(x,y-3,1,7)}
    }
    sky.save()
    sky.translate(w<h ? .91*w : .83*w,w<h ? .19*h : .32*h);sky.rotate(-.31)
    let m=Math.min(w*.057,h*.094)
    const moon=sky.createLinearGradient(0,-m,0,m)
    moon.addColorStop(0,'#ffe3c7');moon.addColorStop(.62,'#e598b8');moon.addColorStop(1,'#ac74b164')
    sky.fillStyle=moon;sky.beginPath();sky.arc(0,0,m,0,tau);sky.fill()
    sky.strokeStyle='#ffdbbb99';sky.lineWidth=m*.06;sky.beginPath();sky.ellipse(0,0,m*1.8,m*.21,0,-.91,Math.PI+.91);sky.stroke()
    sky.restore()
    for(let j=0;j<4;j++){
      sky.fillStyle=['#514884','#313572','#192651','#0a122f'][j];sky.beginPath();sky.moveTo(0,h)
      for(let i=0;i<=82;i++){
        const x=i/82,y=.806+.047*j-.18*Math.abs(2*x-1)+.042*Math.sin(i*.46+j*7)+.025*random()
        sky.lineTo(x*w,y*h)
      }
      sky.lineTo(w,h);sky.fill()
    }
    const fade=sky.createLinearGradient(0,h*.7,0,h)
    fade.addColorStop(0,'#060c2400');fade.addColorStop(.42,'#060c24bb');fade.addColorStop(1,'#060c24')
    sky.fillStyle=fade;sky.fillRect(0,h*.7,w,h*.3)
  }
  addEventListener('resize',resize);resize()
  function arc(radius,a,b,color,size){
    c.beginPath();c.arc(0,0,radius,a,b);c.strokeStyle=color;c.lineWidth=size;c.stroke()
  }
  function draw(t,run,ms,marker){
    c.clearRect(0,0,w,h);c.save();c.translate(w/2,h*.468)
    c.fillStyle='#07112beb';c.beginPath();c.arc(0,0,r*.93,0,tau);c.fill()
    arc(r,0,tau,'#7792ce66',r*.085)
    for(let i=0;i<90;i++)arc(r*1.11,i*tau/90,i*tau/90+.008,'#d9efff99',r*(i%5?.016:.05))
    const a=run?Orbit.angle(ms):t*.0016
    const gate=run?.gate
    if(!run || (gate && ms>=gate.open)){
      const start=gate?Orbit.angle(gate.at-gate.window):-1.23
      const end=gate?Orbit.angle(gate.at+gate.window):-.39
      const mid=gate?Orbit.angle(gate.at):-.81
      c.shadowColor='#beff46';c.shadowBlur=14
      arc(r,start,end,'#dcff58',r*.112);c.shadowBlur=0
      arc(r,mid-(end-start)/8,mid+(end-start)/8,'#325320',r*.054)
      if(gate && Number.isFinite(marker)){
        c.save();c.rotate(Orbit.angle(gate.at+marker));c.translate(r*1.11,0);c.rotate(Math.PI/4)
        c.fillStyle='#ffba48';c.strokeStyle='#26154c';c.lineWidth=2
        c.fillRect(-6,-6,12,12);c.strokeRect(-6,-6,12,12);c.restore()
      }
    }
    if(run){
      arc(r*.89,-Math.PI/2,tau*(1-ms/30000)-Math.PI/2,ms>25000?'#ff9e91':'#80eaff',2)
      const outcome=run.log.at(-1)
      if(outcome && ms-outcome.time<400 && ms>=outcome.time){
        const u=(ms-outcome.time)/400
        c.save();c.rotate(Orbit.angle(outcome.at));c.translate(r,0);c.globalAlpha=1-u
        for(let i=0;i<14;i++){
          c.rotate(tau/14);c.fillStyle=outcome.value?'#deff61':'#ff8391'
          c.fillRect(r*.28*u,0,r*.085,3)
        }
        c.restore()
      }
    }
    for(let i=36;i>0;i--)arc(r,a-i*.022,a-i*.022+.024,'rgba(92,224,255,'+(1-i/36)+')',r*.09*(1-i/38))
    c.rotate(a);c.shadowBlur=18;c.shadowColor='#63edff';c.fillStyle='#fff'
    c.beginPath();c.arc(r,0,r*.058,0,tau);c.fill();c.restore()
  }
  return {draw}
})()
