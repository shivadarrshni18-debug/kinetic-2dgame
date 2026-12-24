(() => {
  'use strict';
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);
  const W = canvas.width, H = canvas.height;
  const state = {mode:'ready',stage:1,steps:0,speed:0,angle:0,needle:0,water:0,time:90,gust:0,gustTimer:8,stepHold:0,score:0,particles:[],last:0,keys:{left:false,right:false,brake:false},messageTimer:0};
  const band = {min:0.38,max:0.62};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const rand=(a,b)=>a+Math.random()*(b-a);
  function toast(message){$('toast').textContent=message;$('toast').classList.add('show');state.messageTimer=1.8}
  function start(){Object.assign(state,{mode:'playing',stage:1,steps:0,speed:0,angle:0,needle:.12,water:0,time:90,gust:0,gustTimer:8,stepHold:0,score:0,particles:[]});$('overlay').classList.add('hidden');$('statusText').textContent='INSTRUMENT ONLINE';toast('WIND IS FAVORABLE — BUILD MOMENTUM');}
  function nextStage(){if(state.stage===1){state.stage=2;state.steps=0;state.time=90;state.speed=0;state.water=0;state.gustTimer=5;toast('STAGE 01 COMPLETE — HIGH-PRESSURE FINALE');}else{state.mode='won';$('statusText').textContent='EXPEDITION COMPLETE';showEnd('READING SECURED','Both shafts measured. The observatory is safe.');}}
  function showEnd(title,copy){$('overlay').innerHTML='<div class="overlay-card"><div class="overlay-kicker">FIELD REPORT / '+(state.mode==='won'?'SUCCESS':'INTERRUPTED')+'</div><h2>'+title+'</h2><p>'+copy+'</p><p class="manual-controls">FINAL SCORE &nbsp; '+state.score.toString().padStart(4,'0')+'</p><button id="restartBtn" class="primary-btn">RESTART EXPEDITION <span>↻</span></button></div>';$('overlay').classList.remove('hidden');$('restartBtn').addEventListener('click',start);}
  function fail(reason){if(state.mode!=='playing')return;state.mode='lost';$('statusText').textContent='INSTRUMENT STALLED';showEnd('SIGNAL LOST',reason+' Reset the instrument and try again.');}
  function input(){if(state.mode!=='playing')return;const left=state.keys.left||state.keys.right?((state.keys.right?1:0)-(state.keys.left?1:0)):0;if(left){state.speed=clamp(state.speed+left*.72,0,100);state.angle+=left*.08;}else state.speed=Math.max(0,state.speed-(state.keys.brake?2.4:.34));}
  function update(dt){if(state.mode!=='playing')return;state.time-=dt;if(state.time<=0){fail('The measurement window expired.');return;}input();state.gustTimer-=dt;if(state.gustTimer<=0){state.gust=state.stage===2?rand(1.5,3.2):rand(1,2.4);state.gustTimer=state.stage===2?rand(6,9):rand(8,12);toast('GUST WARNING — STABILIZE THE NEEDLE');}state.gust=Math.max(0,state.gust-dt);state.water=Math.min(1,state.water+dt/(state.stage===1?32:22));state.needle=clamp(.15+state.speed/125+(state.gust?Math.sin(performance.now()/130)*.14:Math.sin(performance.now()/420)*.025),0,1);
    if(state.speed>38&&state.needle>=band.min&&state.needle<=band.max){state.stepHold+=dt;if(state.stepHold>=1.25){state.steps++;state.score+=100+Math.round(state.speed);state.stepHold=0;state.speed=Math.max(22,state.speed-8);toast('ELEVATION LOCKED — STEP '+state.steps+'/3');if(state.steps>=3)nextStage();}}
    else state.stepHold=Math.max(0,state.stepHold-dt*.7);
    if(state.water>.72&&state.speed<17)fail('The lower control lever was submerged.');
    if(state.gust>1.1&&state.speed<22)state.speed=Math.max(0,state.speed-dt*8);
    if(state.messageTimer>0){state.messageTimer-=dt;if(state.messageTimer<=0)$('toast').classList.remove('show');}
    $('stageLabel').innerHTML=String(state.stage).padStart(2,'0')+' <span>/ 02</span>';$('heightLabel').innerHTML=state.steps+' <span>/ 3 STEPS</span>';$('waterLabel').textContent=state.water<.34?'LOW':state.water<.68?'RISING':'HIGH';$('timeLabel').textContent=state.time.toFixed(1);$('statusText').textContent=state.gust>0?'GUST ACTIVE':state.speed>38?'HOLD CALIBRATION':'BUILD CRANK MOMENTUM';
  }
  function line(x1,y1,x2,y2,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
  function draw(){ctx.clearRect(0,0,W,H);const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#10283a');sky.addColorStop(1,'#071522');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='#1b3545';ctx.lineWidth=1;for(let x=0;x<W;x+=40)line(x,0,x,H,'#142b3b');for(let y=0;y<H;y+=40)line(0,y,W,y,'#142b3b');
    // Distant observatory silhouette
    ctx.fillStyle='#0b1c29';ctx.fillRect(70,110,820,370);ctx.fillStyle='#132d3d';ctx.fillRect(105,135,750,330);
    ctx.fillStyle='#183849';ctx.fillRect(140,165,180,300);ctx.fillRect(640,165,180,300);
    // Central measuring shaft
    ctx.fillStyle='#07131e';ctx.fillRect(420,105,120,370);ctx.strokeStyle='#456071';ctx.lineWidth=3;ctx.strokeRect(420,105,120,370);
    for(let i=0;i<7;i++){const y=145+i*45;line(425,y,535,y,'#294657');ctx.fillStyle='#7f9ba5';ctx.font='10px DM Mono';ctx.fillText('+'+(i*5)+'m',548,y+3)}
    // Vertical tube and floating indicator
    ctx.fillStyle='#06101a';ctx.fillRect(468,145,24,290);ctx.strokeStyle='#78919b';ctx.strokeRect(468,145,24,290);
    const lift=state.steps*72+state.speed*.24;ctx.fillStyle='#e6b85c';ctx.fillRect(471,415-lift,18,8);ctx.fillStyle='#e6b85c';ctx.beginPath();ctx.arc(480,419-lift,7,0,Math.PI*2);ctx.fill();
    // Water basin
    const waterY=H-74-state.water*170;ctx.fillStyle='#102f43';ctx.fillRect(0,waterY,W,H-waterY);ctx.fillStyle='#27647a';ctx.fillRect(0,waterY,W,3);for(let x=0;x<W;x+=45){const wave=Math.sin(performance.now()/450+x)*3;line(x,waterY+9+wave,x+22,waterY+9+wave,'#34788a',1)}
    // Gust streaks
    if(state.gust>0){ctx.strokeStyle='#8bb9b8';ctx.globalAlpha=.45;for(let i=0;i<12;i++){const x=(i*97+performance.now()*.35)%W;line(x,70+i*23,x+rand(22,55),65+i*23,'#9ac8c1',1.5)}ctx.globalAlpha=1}
    // Flywheel
    const cx=230,cy=315;ctx.strokeStyle='#78909a';ctx.lineWidth=10;ctx.beginPath();ctx.arc(cx,cy,76,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#e6b85c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,76,state.angle,state.angle+Math.PI*1.2);ctx.stroke();for(let i=0;i<8;i++){const a=state.angle+i*Math.PI/4;line(cx,cy,cx+Math.cos(a)*67,cy+Math.sin(a)*67,'#597583',4)}ctx.fillStyle='#d7b66e';ctx.beginPath();ctx.arc(cx,cy,13,0,Math.PI*2);ctx.fill();line(cx,cy,cx+Math.cos(state.angle)*95,cy+Math.sin(state.angle)*95,'#e6b85c',7);
    // Calibration gauge
    const gx=730,gy=260;ctx.fillStyle='#08131e';ctx.fillRect(gx-95,gy-100,190,210);ctx.strokeStyle='#456071';ctx.strokeRect(gx-95,gy-100,190,210);ctx.fillStyle='#9a7840';ctx.font='11px DM Mono';ctx.fillText('CALIBRATION',gx-48,gy-75);ctx.fillStyle='#213a48';ctx.fillRect(gx-60,gy-48,120,120);ctx.fillStyle='#a37f3e';ctx.fillRect(gx-60,gy+(-48+120*(1-band.max)),120,120*(band.max-band.min));ctx.strokeStyle='#e6b85c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(gx-72,gy+72-state.needle*120);ctx.lineTo(gx+72,gy+72-state.needle*120);ctx.stroke();ctx.fillStyle='#e9e4d5';ctx.font='10px DM Mono';ctx.fillText('HOLD IN GOLD BAND',gx-58,gy+91);
    // Progress / crank meter
    ctx.fillStyle='#1c3444';ctx.fillRect(120,485,720,12);ctx.fillStyle='#e6b85c';ctx.fillRect(120,485,720*state.speed/100,12);ctx.fillStyle='#9babb0';ctx.font='10px DM Mono';ctx.fillText('FLYWHEEL MOMENTUM',120,475);ctx.fillText(Math.round(state.speed)+'%',810,475);
    for(let i=0;i<3;i++){ctx.fillStyle=i<state.steps?'#e6b85c':'#2d4553';ctx.beginPath();ctx.arc(440+i*40,530,7,0,Math.PI*2);ctx.fill()}
    if(state.stepHold>0){ctx.fillStyle='#7dd6bb';ctx.fillRect(430,545,100*clamp(state.stepHold/1.25,0,1),4)}
    ctx.fillStyle='#8da3aa';ctx.font='10px DM Mono';ctx.fillText('LOWER CONTROL LEVER',80,waterY-12);ctx.fillText('WIND / '+(state.gust>0?'GUSTING':'STEADY'),760,70);
  }
  function loop(t){const dt=Math.min((t-state.last)/1000||0,.04);state.last=t;update(dt);draw();requestAnimationFrame(loop)}
  $('startBtn').addEventListener('click',start);
  window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight',' ','a','A','d','D'].includes(e.key))e.preventDefault();if(e.key==='ArrowLeft'||e.key.toLowerCase()==='a')state.keys.left=true;if(e.key==='ArrowRight'||e.key.toLowerCase()==='d')state.keys.right=true;if(e.key===' ')state.keys.brake=true;if(e.key==='Enter'&&state.mode!=='playing')start()});
  window.addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key.toLowerCase()==='a')state.keys.left=false;if(e.key==='ArrowRight'||e.key.toLowerCase()==='d')state.keys.right=false;if(e.key===' ')state.keys.brake=false});
  function holdButton(id,key){const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();state.keys[key]=true;el.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,()=>state.keys[key]=false))}
  holdButton('leftBtn','left');holdButton('rightBtn','right');holdButton('brakeBtn','brake');
  document.addEventListener('visibilitychange',()=>{if(document.hidden){state.keys.left=state.keys.right=state.keys.brake=false}});
  requestAnimationFrame(loop);
})();