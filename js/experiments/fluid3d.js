MathRoom.register({id:'fluid3d',title:'유체 3D',description:'공간 전체의 흐름',create(host){
  const U=MathRoom.ui,c=U.load('fluid3d',{nu:.003,force:.7,initial:0,lift:.65,resolution:'18',arrows:true,trails:true,view:'dye',radius:Math.sqrt(.065),strain:0,amplitude:0,frequency:1,preset:'basic'});
  const L=U.layout(host,{kicker:'04 / NAVIER–STOKES · 3D',title:'유체는 공간 전체에서 움직입니다',intro:'점성, 외력, 초기 흐름을 바꿔 보세요. 각 점은 계산된 3차원 속도를 따라 이동하는 색소 추적점입니다.',visualTitle:'3차원 유체 · 정육면체 내부',tag:'3D VOLUME'});
  U.formula(L.controls,'∂u/∂t + (u·∇)u = −∇p + ν∇²u + f\n∇·u = 0 · u = (uₓ, uᵧ, u𝓏)');
  let fluid,scene,particles,geometry,colors,playback,arrows=[],trails=[],history=[],frame=0,reason='';const count=1800;
  const historyStats=[];let historyPlots=[],lastRecord=0;
  const changed=()=>{U.save('fluid3d',c);reset();};
  const presets={basic:{nu:.003,force:.7,initial:0,lift:.65,radius:.255,strain:0,amplitude:0,frequency:1},stretch:{nu:.001,force:.7,initial:0,lift:0,radius:.255,strain:4,amplitude:0,frequency:1},oscillate:{nu:.001,force:.7,initial:0,lift:0,radius:.255,strain:4,amplitude:.7,frequency:1},decay:{nu:.02,force:0,initial:1,lift:0,radius:.255,strain:0,amplitude:0,frequency:1}};
  const preset=U.select(L.fields,c,'preset','개념 실험 선택',[['basic','기본 · 회전시키기'],['stretch','회전 + 축 방향 늘이기'],['oscillate','늘이기 + 외력 시간 진동'],['decay','외력 없이 점성으로 감쇠']],()=>{Object.assign(c,presets[c.preset]);for(const key of ['nu','force','initial','lift','radius','strain','amplitude','frequency']){const input=L.fields.querySelector('#param-'+key);input.value=c[key];input.parentElement.querySelector('input[type=range]').value=c[key];}changed();});preset.wrap.classList.add('full');
  U.range(L.fields,c,'nu','점성 ν',0,.04,.0005,changed);U.range(L.fields,c,'force','회전 외력 F',0,2,.05,changed);U.range(L.fields,c,'lift','깊이(z) 방향 외력 비율',0,1.5,.05,changed);U.range(L.fields,c,'initial','초기 흐름 U₀ · 0 = 정지',0,2,.1,changed);
  U.range(L.fields,c,'radius','외력이 작용하는 소용돌이 폭 R',.16,.4,.005,changed);
  U.range(L.fields,c,'strain','축 방향 늘이기 외력 S',0,6,.1,changed);
  U.range(L.fields,c,'amplitude','회전 외력의 시간 진동 비율 A',0,1,.05,changed);
  U.range(L.fields,c,'frequency','시간 진동 빈도 f · 단위시간당 횟수',0,3,.1,changed);
  U.select(L.fields,c,'resolution','공간 격자',[['14','14³ · 가볍게'],['18','18³ · 기본'],['24','24³ · 더 촘촘하게']],changed);
  U.select(L.fields,c,'view','점의 색',[['dye','두 색소 구분'],['speed','속도 · 파랑 → 주황']],()=>{U.save('fluid3d',c);draw();});
  U.check(L.fields,c,'arrows','속도 화살표',()=>{U.save('fluid3d',c);draw();});U.check(L.fields,c,'trails','추적점 이동 경로',()=>{U.save('fluid3d',c);draw();});
  U.help(L.controls,'점성과 외력을 구분해 보세요','F = 0, U₀ = 1로 두면 이미 돌던 유체가 점성 때문에 약해집니다. U₀ = 0, F > 0이면 정지한 유체가 외력으로 움직이기 시작합니다.');
  playback=U.playback(L.visual,step,reset,.02);L.stage.classList.add('three-stage');L.visual.append(L.stage);
  const metrics=U.metrics(L.visual,['최대 속도 |u|','전체 운동 에너지 E','최대 와도 |∇×u|']);
  const status=U.el('div','status');status.setAttribute('role','status');L.visual.append(status);
  U.caption(L.visual,'무차원 학습용 근사 · 벽 통과 없음 / 접선 방향 미끄러짐 · 색소 추적점은 분자나 물 표면이 아닙니다.');
  U.lesson(L.workspace,'3차원이라는 뜻','x·y·z 위치마다 세 방향 속도를 계산합니다. 깊이 방향 외력 비율을 바꾸고 카메라를 회전해 비교하세요. 이 작은 격자의 시뮬레이션으로 3차원 특이점의 존재를 판정할 수는 없습니다.');
  const learning=U.el('div','lesson');learning.append(U.el('strong','','소용돌이·진동 개념 실험'),U.el('p','','S는 중심 부근을 옆에서 모으고 축을 따라 벌리는 매끄러운 외력을 조절합니다. A와 f는 회전 외력 F·[1 + A·sin(2πft)]의 시간 변화를 정합니다. 논문의 공간 진동·다중 스케일 상쇄를 재현한 것은 아닙니다. 최대 속도, 에너지, 와도는 서로 다른 양입니다.'));L.workspace.append(learning);
  const charts=U.el('div','flow-history');L.workspace.append(charts);
  for(const [key,label]of [['maxSpeed','최대 속도'],['energy','전체 운동 에너지'],['maxVorticity','최대 와도']]){const panel=U.el('div','flow-history-panel');panel.append(U.el('h3','',label));const plot=U.el('div','plot-stage');panel.append(plot);charts.append(panel);historyPlots.push({key,label,plot});}
  try{scene=new MathRoom.SceneView(L.stage);}catch(e){L.stage.textContent='3D 화면을 시작하지 못했습니다. Chrome 또는 Edge의 그래픽 가속 설정을 확인하세요. '+e.message;status.textContent='2D 실험은 계속 사용할 수 있습니다.';playback.bar.hidden=true;return {destroy(){},resize(){},update(){}};}
  particles=new Float32Array(count*3);colors=new Float32Array(count*3);geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(particles,3));geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
  const textureCanvas=document.createElement('canvas');textureCanvas.width=textureCanvas.height=32;const tc=textureCanvas.getContext('2d'),g=tc.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');tc.fillStyle=g;tc.fillRect(0,0,32,32);
  const material=new THREE.PointsMaterial({size:.025,vertexColors:true,transparent:true,opacity:.95,depthWrite:false,map:new THREE.CanvasTexture(textureCanvas)});const points=new THREE.Points(geometry,material);points.frustumCulled=false;scene.scene.add(points);
  for(let z=.2;z<=.81;z+=.3)for(let y=.2;y<=.81;y+=.3)for(let x=.2;x<=.81;x+=.3){const arrow=new THREE.ArrowHelper(new THREE.Vector3(1,0,0),new THREE.Vector3(x-.5,y-.5,z-.5),.03,0x89a3c3,.013,.009);arrow.userData.sample=[x,y,z];scene.scene.add(arrow);arrows.push(arrow);}
  for(let n=0;n<12;n++){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(300),3));geo.setDrawRange(0,0);const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:n%2?0xf6ac69:0x6cc6ff,transparent:true,opacity:.48}));line.frustumCulled=false;scene.scene.add(line);trails.push(line);}
  function reset(){if(!scene)return;playback.set(false);reason='';fluid=new MathRoom.models.Fluid3D(Number(c.resolution),c.initial);historyStats.length=0;historyStats.push({t:0,...fluid.stats()});lastRecord=0;history=Array.from({length:12},()=>[]);let seed=8241;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};for(let i=0;i<count;i++){let x,y,z;do{x=rand()*2-1;y=rand()*2-1;z=rand()*2-1;}while(x*x+y*y+z*z>1);particles[3*i]=(i%2?.18:-.18)+x*.13;particles[3*i+1]=y*.16;particles[3*i+2]=(i%2?.08:-.12)+z*.17;}geometry.attributes.position.needsUpdate=true;frame=0;draw(true);drawHistory();}
  function step(dt){if(!fluid||reason)return;fluid.step(c.nu,c.force,c.lift,dt,c);const stats=fluid.stats();if(!Number.isFinite(stats.energy)||stats.maxSpeed>30){reason='계산 범위를 벗어나 중단했습니다. 이것은 특이점의 증거가 아닙니다.';playback.set(false);status.textContent=reason;return;}
    if(fluid.time-lastRecord>=.099){historyStats.push({t:fluid.time,...stats});if(historyStats.length>601)historyStats.shift();lastRecord=fluid.time;drawHistory();}
    for(let n=0;n<count;n++){const i=n*3,x=particles[i]+.5,y=particles[i+1]+.5,z=particles[i+2]+.5,a=fluid.sample(x,y,z),b=fluid.sample(x+.5*dt*a[0],y+.5*dt*a[1],z+.5*dt*a[2]);for(let d=0;d<3;d++)particles[i+d]=Math.max(-.495,Math.min(.495,particles[i+d]+dt*b[d]));}
    frame++;if(frame%2===0)for(let n=0;n<12;n++){const i=n*137*3;history[n].push(new THREE.Vector3(particles[i],particles[i+1],particles[i+2]));if(history[n].length>100)history[n].shift();}draw();
  }
  function draw(announce=false){if(!fluid||!scene)return;geometry.attributes.position.needsUpdate=true;const blue=new THREE.Color(0x57bfff),orange=new THREE.Color(0xffac69);
    for(let n=0;n<count;n++){let color;if(c.view==='speed'){const p=fluid.sample(particles[n*3]+.5,particles[n*3+1]+.5,particles[n*3+2]+.5),speed=Math.hypot(...p);color=blue.clone().lerp(orange,Math.min(1,speed/1.2));}else color=n%2?orange:blue;colors[n*3]=color.r;colors[n*3+1]=color.g;colors[n*3+2]=color.b;}geometry.attributes.color.needsUpdate=true;
    for(const a of arrows){const v=fluid.sample(...a.userData.sample),s=Math.hypot(...v);a.visible=c.arrows&&s>.004;if(a.visible){a.setDirection(new THREE.Vector3(...v).normalize());a.setLength(Math.min(.16,s*.17),.015,.01);}}
    trails.forEach((line,n)=>{line.visible=c.trails;const attr=line.geometry.attributes.position;history[n].forEach((p,i)=>attr.setXYZ(i,p.x,p.y,p.z));attr.needsUpdate=true;line.geometry.setDrawRange(0,history[n].length);});scene.draw();playback.clock.textContent='t = '+fluid.time.toFixed(2);const st=fluid.stats();metrics[0].textContent=U.fmt(st.maxSpeed);metrics[1].textContent=U.fmt(st.energy,5);metrics[2].textContent=U.fmt(st.maxVorticity);
    if(announce)status.textContent=`격자 ${fluid.N}³ · R당 격자 수 ${(c.radius*fluid.N).toFixed(1)} · 조건 변경 시 처음부터 · 논문 해법의 재현이 아닌 개념 실험`;
  }
  function drawHistory(){for(const {key,label,plot}of historyPlots){const data=historyStats.length?historyStats:[{t:0,[key]:0}];const end=Math.max(.1,data.at(-1).t),chart=U.chart(plot,[Math.min(0,data[0].t),end],U.extent(data.map(d=>d[key])),'시간 t',label,200);chart.group.append('path').datum(data).attr('fill','none').attr('stroke','#2469dd').attr('stroke-width',1.7).attr('d',d3.line().x(d=>chart.x(d.t)).y(d=>chart.y(d[key])));}}
  reset();return {update:dt=>playback.tick(dt),resize:()=>{scene.resize();drawHistory();},destroy(){playback.set(false);scene.dispose();},inspect:()=>({time:fluid.time,config:{...c},...fluid.stats(),history:historyStats.slice(),positions:[...particles.slice(0,18)]})};
}});
