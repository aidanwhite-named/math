/* Imaginary numbers: multiplying is rotating (i = 90°), and x² + c over the complex plane hides a second parabola. */
MathRoom.register({id:'imaginary',title:'허수 · 옆방향 수',description:'i = 90° 회전 · 숨은 포물선',create(host){
  const U=MathRoom.ui,Z=MathRoom.models.complex,KEY='imaginary';
  const c=U.load(KEY,{mode:'rotation',start:2,multiplier:'i',shift:1,a:0,b:1,bars:true,surface:false});
  if(!['rotation','parabola'].includes(c.mode))c.mode='rotation';
  if(!Z.MULTIPLIERS[c.multiplier])c.multiplier='i';
  for(const [key,min,max,fallback]of [['start',.5,3,2],['shift',-2,2,1],['a',-2.5,2.5,0],['b',-2.5,2.5,1]])c[key]=Number.isFinite(c[key])?Math.max(min,Math.min(max,c[key])):fallback;
  const save=()=>U.save(KEY,c);
  let inner=null;
  function modeField(L){U.select(L.fields,c,'mode','보기 선택',[['rotation','1. 곱하기는 회전 (i = 90°)'],['parabola','2. 숨은 포물선 3D (x² + c)']],()=>{save();build();}).wrap.classList.add('full');}
  function build(){inner?.dispose();inner=c.mode==='parabola'?parabola():rotation();requestAnimationFrame(()=>inner?.resize());}

  /* ---------- 1. Multiplication as rotation on the complex plane ---------- */
  function rotation(){
    const M=Z.MULTIPLIERS,L=U.layout(host,{kicker:'IMAGINARY · ROTATION',title:'−1을 곱하면 반 바퀴, i를 곱하면 90° 회전',intro:'수직선에서 −1을 곱하면 화살표가 0을 중심으로 반 바퀴 돕니다. 두 번 곱해서 −1이 되려면 한 번에 그 절반인 90°만 돌면 됩니다. 수직선을 벗어난 그 자리가 i입니다.',visualTitle:'복소평면 위의 곱셈 = 회전',tag:'ROTATION'});
    modeField(L);
    U.formula(L.controls,'× (−1) → 0을 중심으로 180° 회전\n× i → 90° 회전\ni × i = 90° + 90° = 180° → −1');
    U.range(L.fields,c,'start','출발하는 수 +r',.5,3,.5,()=>{save();draw();});
    U.select(L.fields,c,'multiplier','곱할 수',[['-1','× (−1) · 반 바퀴 180°'],['i','× i · 90°'],['-i','× (−i) · −90°']],()=>{save();label();});
    U.help(L.controls,'두 번 곱해서 −1이 되려면?','수직선 위에서는 회전하지 않거나(× 1) 반 바퀴 돌거나(× −1) 둘 중 하나뿐입니다. 그래서 같은 수를 두 번 곱하면 늘 + 쪽으로 돌아옵니다. 한 번에 90°씩 돌면 두 번 만에 180°가 되어 −1에 도착합니다.');
    U.help(L.controls,'이렇게 해 보세요','× (−1)을 두 번 → 처음부터 → × i를 두 번 눌러 비교합니다. 이어서 × i를 두 번 더 누르면 네 번 만에 한 바퀴가 됩니다.');
    const toolbar=U.el('div','toolbar'),go=U.button('',()=>multiply(),true),again=U.button('처음부터',()=>{steps=[];shown=0;marker();});
    toolbar.append(go,again);L.stage.classList.add('rotation-stage');L.visual.append(toolbar,L.stage);
    const metrics=U.metrics(L.visual,['곱한 횟수','누적 회전','현재 값']),caption=U.caption(L.visual,'');
    U.lesson(L.workspace,'i를 네 번 곱하면 한 바퀴','1 → i → −1 → −i → 1. 90°씩 네 번 돌면 360°라서 처음 자리로 돌아옵니다. 허수는 상상 속 가짜 수가 아니라 수직선에서 90° 옆으로 비켜선 방향에 있는 수입니다. 가우스는 이 방향을 "옆방향 수"라고 불렀다면 덜 어려웠을 것이라고 아쉬워했습니다.');
    let steps=[],shown=0,g=null,disposed=false;
    const target=()=>steps.reduce((sum,k)=>sum+M[k].angle,0);
    const value=()=>steps.reduce((v,k)=>Z.mul(v,M[k].value),Z.C(c.start));
    function label(){go.textContent=`× ${M[c.multiplier].label} 곱하기`;}
    function multiply(){shown=target();steps.push(c.multiplier);marker();}
    function draw(){
      if(disposed)return;
      const width=Math.max(260,L.stage.clientWidth),height=Math.round(Math.min(460,Math.max(330,width*.6))),cx=width/2,cy=height/2,unit=(height/2-26)/3.4;
      const svg=d3.select(L.stage).selectAll('svg').data([null]).join('svg').attr('width','100%').attr('height',height).attr('viewBox',`0 0 ${width} ${height}`).attr('role','img').attr('aria-label','복소평면에서 곱셈에 따라 회전하는 화살표');svg.selectAll('*').remove();
      svg.append('defs').append('marker').attr('id','imaginary-arrow').attr('viewBox','0 0 10 10').attr('refX',8).attr('refY',5).attr('markerWidth',7).attr('markerHeight',7).attr('orient','auto-start-reverse').append('path').attr('d','M0,0 L10,5 L0,10 z').attr('fill','var(--blue)');
      const X=v=>cx+v*unit,Y=v=>cy-v*unit,text=(x,y,t,anchor='middle',cls)=>svg.append('text').attr('x',x).attr('y',y).attr('text-anchor',anchor).attr('class',cls||null).text(t);
      const span=Math.min(3.4,(width/2-12)/unit);
      for(let n=-3;n<=3;n++){if(!n)continue;if(Math.abs(n)<=span){svg.append('line').attr('x1',X(n)).attr('x2',X(n)).attr('y1',cy-4).attr('y2',cy+4).attr('stroke','var(--sub)');text(X(n),cy+18,n<0?'−'+(-n):String(n));}svg.append('line').attr('x1',cx-4).attr('x2',cx+4).attr('y1',Y(n)).attr('y2',Y(n)).attr('stroke','var(--orange)');text(cx-9,Y(n)+4,Z.format(Z.C(0,n)),'end');}
      svg.append('line').attr('x1',X(-span)).attr('x2',X(span)).attr('y1',cy).attr('y2',cy).attr('stroke','var(--sub)').attr('stroke-width',1.4);
      svg.append('line').attr('x1',cx).attr('x2',cx).attr('y1',Y(3.4)).attr('y2',Y(-3.4)).attr('stroke','var(--orange)').attr('stroke-width',1.4);
      text(X(span)-2,cy+36,'실수 · 원래 수직선','end');text(cx+10,Y(3.4)+12,'허수 · 90° 옆방향','start').attr('fill','var(--orange)');
      svg.append('circle').attr('cx',cx).attr('cy',cy).attr('r',c.start*unit).attr('fill','none').attr('stroke','var(--border)').attr('stroke-dasharray','4 4');
      for(let k=0;k<4;k++){const p=Z.polar(c.start,k*90),dx=[14,10,-14,10][k],dy=[-8,-10,-8,20][k];svg.append('circle').attr('cx',X(p.re)).attr('cy',Y(p.im)).attr('r',3).attr('fill','var(--sub)');text(X(p.re)+dx,Y(p.im)+dy,Z.format(p),k===0?'start':k===2?'end':'start','rotation-point-label');}
      const trail=svg.append('g'),arc=svg.append('path').attr('fill','none').attr('stroke','var(--orange)').attr('stroke-width',2),arcText=text(0,0,'','middle','rotation-angle-text');
      const arrow=svg.append('line').attr('x1',cx).attr('y1',cy).attr('stroke','var(--blue)').attr('stroke-width',3).attr('marker-end','url(#imaginary-arrow)');
      const point=svg.append('circle').attr('r',5.5).attr('fill','var(--blue)');
      g={X,Y,unit,cx,cy,trail,arc,arcText,arrow,point};marker();
    }
    function marker(){
      if(!g||disposed)return;
      const r=c.start,t=target(),p=Z.polar(r,shown),deg=shown*Math.PI/180;
      g.arrow.attr('x2',g.X(p.re)-Math.cos(deg)*6).attr('y2',g.Y(p.im)+Math.sin(deg)*6);g.point.attr('cx',g.X(p.re)).attr('cy',g.Y(p.im));
      g.trail.selectAll('*').remove();const done=shown===t?steps.length:steps.length-1;let sum=0;for(const k of steps.slice(0,done)){sum+=M[k].angle;const q=Z.polar(r,sum);g.trail.append('circle').attr('cx',g.X(q.re)).attr('cy',g.Y(q.im)).attr('r',4).attr('fill','none').attr('stroke','var(--blue)').attr('opacity',.45);}
      if(steps.length){const last=M[steps.at(-1)].angle,from=t-last,R=Math.max(18,r*g.unit*.38),pts=d3.range(41).map(i=>{const a=(from+(shown-from)*i/40)*Math.PI/180;return [g.cx+R*Math.cos(a),g.cy-R*Math.sin(a)];});g.arc.attr('d',d3.line()(pts));const mid=(from+shown)/2*Math.PI/180;g.arcText.attr('x',g.cx+(R+16)*Math.cos(mid)).attr('y',g.cy-(R+16)*Math.sin(mid)+4).text(shown===t?(last>0?'+':'−')+Math.abs(last)+'°':'');}else{g.arc.attr('d',null);g.arcText.text('');}
      metrics[0].textContent=`${steps.length}번`;metrics[1].textContent=`${t}°`;metrics[2].textContent=Z.format(value());
      const v=Z.format(value()),rs=Z.format(Z.C(r));let text=`+${rs}에서 출발합니다. 곱하기 버튼을 눌러 화살표가 어떻게 도는지 보세요.`;
      if(steps.length){const k=steps.at(-1),twice=steps.length>=2&&steps.at(-2)===k;text=`${steps.length}번 곱해서 누적 ${t}° 회전 → 현재 값 ${v}.`;
        if(twice&&k==='-1')text+=' (−1)을 두 번 곱하면 180° + 180° = 360°라서 다시 + 쪽으로 돌아옵니다.';
        else if(twice&&k!=='-1')text+=` ${M[k].label}를 두 번 곱하면 90° + 90° = 180°, 즉 부호가 바뀝니다. 그래서 ${k==='i'?'i':'(−i)'}² = −1입니다.`;
        else if(k!=='-1'&&Math.abs(t%180)===90)text+=' 화살표가 수직선을 벗어나 옆방향(허수축)에 도착했습니다.';
        if(t!==0&&t%360===0)text+=' 한 바퀴를 돌아 처음 자리입니다.';}
      caption.textContent=text;
    }
    label();draw();
    return {update(dt){const t=target();if(shown===t)return;const step=Math.min(Math.abs(t-shown),Math.max(0,dt)*220);shown+=Math.sign(t-shown)*step;if(Math.abs(t-shown)<1e-9)shown=t;marker();},resize:draw,dispose(){disposed=true;g=null;},inspect:()=>({mode:'rotation',config:{...c},steps:[...steps],angle:target(),shown,value:Z.format(value())})};
  }

  /* ---------- 2. x² + c over the complex input plane ---------- */
  function parabola(){
    const L=U.layout(host,{kicker:'IMAGINARY · 3D',title:'바닥에 닿지 않는 포물선도 옆길에서는 바닥을 뚫습니다',intro:'x에 넣을 수 있는 수를 가로 길(실수)과 90° 옆길(허수)로 이루어진 바닥으로 넓히고, x² + c를 계산한 값을 그 자리 위의 높이로 세웠습니다. 정면에서 시작해 카메라를 돌려 보세요.',visualTitle:'복소 바닥 위의 y = x² + c',tag:'COMPLEX PLANE 3D'});
    modeField(L);
    U.formula(L.controls,'x = a + bi (a: 가로 길, b: 옆길)\n가로 길 x = a → 높이 a² + c\n옆길 x = bi → (bi)² + c = −b² + c');
    U.range(L.fields,c,'shift','상수 c · y = x² + c',-2,2,.1,()=>{save();refresh();});
    const aInput=U.range(L.fields,c,'a','탐색 점 a (가로 길)',-2.5,2.5,.1,()=>{save();refresh();});
    const bInput=U.range(L.fields,c,'b','탐색 점 b (옆길, × i)',-2.5,2.5,.1,()=>{save();refresh();});
    U.check(L.fields,c,'bars','높이 막대 · 0, ±1, ±2, ±i, ±2i',()=>{save();refresh();});
    U.check(L.fields,c,'surface','바닥 전체의 높이 곡면 (실수부)',()=>{save();refresh();});
    U.help(L.controls,'c = −1 → 0 → 1 로 바꿔 보세요','c = −1이면 파란 포물선이 −1과 +1에서 바닥을 뚫습니다. c를 올리면 두 해가 0에서 만난 뒤 옆길로 옮겨 가고, c = 1에서는 ±i에서 주황 포물선이 바닥을 뚫습니다.');
    U.help(L.controls,'곡면은 실수부만 높이로 그립니다','두 길 밖(a와 b가 모두 0이 아닌 곳)에서는 x² + c 값에 허수부 2ab가 남습니다. 곡면이 높이 0이어도 허수부가 0이 아니면 해가 아닙니다. 해는 초록 점뿐입니다.');
    const toolbar=U.el('div','toolbar'),tourButton=U.button('▶ 정면에서 옆으로 돌려 보기',()=>startTour(),true);toolbar.append(tourButton);
    for(const [text,a,b]of [['x = 0',0,0],['x = 1',1,0],['x = 2',2,0],['x = i',0,1],['x = −i',0,-1],['x = 2i',0,2]])toolbar.append(U.button(text,()=>{c.a=a;c.b=b;for(const [input,v]of [[aInput,a],[bInput,b]]){input.slider.value=v;input.number.value=v;}save();refresh();}));
    L.stage.classList.add('three-stage');L.visual.append(toolbar,L.stage);
    U.legend(L.visual,[['가로 길 포물선 · x = a','blue'],['옆길 포물선 · x = bi','orange'],['해 · x² + c = 0','green'],['탐색 점','purple']]);
    const metrics=U.metrics(L.visual,['탐색 점 x','x² + c 값','해 · x² + c = 0']),caption=U.caption(L.visual,'');
    U.lesson(L.workspace,'정면에서는 왜 아래쪽 포물선이 안 보였을까요?','정면 카메라에는 가로 길과 높이만 보입니다. 옆길은 화면 앞뒤 방향이라서, 그 위의 포물선은 x = 0 자리의 세로선처럼 납작해집니다. 종이에 그린 그래프가 바로 이 정면 모습입니다. 카메라를 돌리면 옆길 포물선이 아래로 휘어 ±i에서 바닥을 뚫습니다. 답이 사라진 것이 아니라 종이 너머 옆길에 숨어 있었던 것입니다.');
    const T=window.THREE,K=.3,H=.09,LIM=7.5,toZ=h=>Math.max(-LIM,Math.min(LIM,h))*H,COL={real:0x5b9bff,imag:0xf0a05a,root:0x3ed6a0,probe:0xb595ff};
    let scene=null,dyn=null,rootLabels=[],tour=null,disposed=false;
    try{
      const labels=[['실수 · 가로 길',[.9,0,0]],['허수 · 옆길',[0,.9,0]],['높이 = x² + c',[0,0,.74]]];
      for(const n of [-2,-1,1,2])labels.push([Z.format(Z.C(n)),[n*K,0,0],'axis-tick'],[Z.format(Z.C(0,n)),[0,n*K,0],'axis-tick']);
      labels.push(['',[0,0,0],'root-label'],['',[0,0,0],'root-label']);
      scene=new MathRoom.SceneView(L.stage,{frame:false,distance:2.6,labels,ariaLabel:'가로 길(실수)과 옆길(허수)로 이루어진 바닥 위에 x² + c의 높이를 세운 3차원 그래프. 드래그로 회전할 수 있습니다.'});
      rootLabels=scene.axisLabels.slice(-2);
      const floor=new T.Mesh(new T.PlaneGeometry(1.6,1.6),new T.MeshBasicMaterial({color:0x6f9bd1,transparent:true,opacity:.1,side:T.DoubleSide,depthWrite:false}));scene.scene.add(floor);
      const grid=new T.GridHelper(1.5,10,0x30465f,0x22364f);grid.rotation.x=Math.PI/2;scene.scene.add(grid);
      scene.scene.add(line([[-.82,0,0],[.82,0,0]],0xc8d6e8),line([[0,-.82,0],[0,.82,0]],COL.imag,.8),line([[0,0,-.7],[0,0,.7]],0x6d84a3,.7));
      dyn=new T.Group();scene.scene.add(dyn);
      scene.azimuth=-Math.PI/2;scene.elevation=.04;
    }catch(e){scene=null;L.stage.textContent='3D 화면을 시작하지 못했습니다. Chrome 또는 Edge의 그래픽 가속 설정을 확인하세요. '+e.message;}
    function line(points,color,opacity=1){return new T.Line(new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),new T.LineBasicMaterial({color,transparent:opacity<1,opacity}));}
    function tube(points,color,radius=.008){return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),160,radius,6,false),new T.MeshBasicMaterial({color}));}
    function ball(p,color,radius=.022){const m=new T.Mesh(new T.SphereGeometry(radius,18,12),new T.MeshBasicMaterial({color}));m.position.set(...p);return m;}
    function clear(group){for(const o of [...group.children]){group.remove(o);o.traverse(x=>{x.geometry?.dispose();x.material?.dispose();});}}
    function refresh(){
      if(disposed)return;
      const s=c.shift,roots=Z.quadraticRoots(s),x=Z.C(c.a,c.b),f=Z.quadratic(x,s);
      if(scene){
        clear(dyn);
        const am=Math.min(2.5,Math.sqrt(LIM-s)),bm=Math.min(2.5,Math.sqrt(LIM+s)),N=120;
        dyn.add(tube(d3.range(N+1).map(i=>{const t=-am+2*am*i/N;return [t*K,0,toZ(t*t+s)];}),COL.real));
        dyn.add(tube(d3.range(N+1).map(i=>{const t=-bm+2*bm*i/N;return [0,t*K,toZ(-t*t+s)];}),COL.imag));
        if(c.surface){const geo=new T.PlaneGeometry(1.5,1.5,36,36),pos=geo.attributes.position;for(let i=0;i<pos.count;i++){const a=pos.getX(i)/K,b=pos.getY(i)/K;pos.setZ(i,toZ(a*a-b*b+s));}geo.computeBoundingSphere();dyn.add(new T.Mesh(geo,new T.MeshBasicMaterial({color:0x8fb3e0,wireframe:true,transparent:true,opacity:.22})));}
        if(c.bars){for(const n of [-2,-1,0,1,2]){const h=toZ(n*n+s);dyn.add(line([[n*K,0,0],[n*K,0,h]],COL.real,.75),ball([n*K,0,h],COL.real,.014));}for(const n of [-2,-1,1,2]){const h=toZ(-n*n+s);dyn.add(line([[0,n*K,0],[0,n*K,h]],COL.imag,.75),ball([0,n*K,h],COL.imag,.014));}}
        for(const r of roots)dyn.add(ball([r.re*K,r.im*K,0],COL.root,.03));
        const px=c.a*K,py=c.b*K,pz=toZ(f.re);dyn.add(line([[px,py,0],[px,py,pz]],COL.probe),ball([px,py,0],COL.probe,.012),ball([px,py,pz],COL.probe,.026));
        rootLabels.forEach((label,i)=>{const r=roots[i];label.el.hidden=!r;if(r){label.el.textContent=Z.format(r);label.point.set(r.re*K,r.im*K,.05);}});
        scene.draw();
      }
      metrics[0].textContent=Z.format(x);metrics[1].textContent=Z.format(f);metrics[2].textContent=roots.map(r=>Z.format(r)).join(', ');
      const sv=Z.format(Z.C(s)),root=Z.format(roots.at(-1));
      let text=s>1e-9?`파란 포물선은 가장 낮은 높이가 c = ${sv}라서 바닥에 닿지 않습니다. 대신 옆길의 주황 포물선이 x = ±${root}에서 바닥을 뚫습니다.`:s<-1e-9?`파란 포물선이 x = ±${root}에서 바닥을 뚫습니다. 주황 포물선은 꼭짓점이 바닥 아래(${sv})라서 닿지 않습니다.`:'두 포물선이 x = 0에서 함께 바닥에 닿습니다. 해가 하나로 겹친 중근입니다.';
      text+=f.im!==0?` 탐색 점은 두 길 밖이라 값에 허수부 ${Z.format(Z.C(0,f.im))}가 남습니다. 높이는 실수부 ${Z.format(Z.C(f.re))}만 표시합니다.`:f.re===0?` 탐색 점 x = ${Z.format(x)}는 해입니다. x² + c = 0.`:` 탐색 점 높이: ${c.a&&c.b?'('+Z.format(x)+')':Z.format(x)}² ${s<0?'−':'+'} ${Z.format(Z.C(Math.abs(s)))} = ${Z.format(f)}.`;
      caption.textContent=text;
    }
    function startTour(){if(!scene)return;tour=0;scene.azimuth=-Math.PI/2;scene.elevation=.04;scene.draw();}
    refresh();
    return {update(dt){if(tour===null||!scene)return;tour+=Math.max(0,dt)/3.2;const p=Math.max(0,Math.min(1,(tour-.25)/.75)),e=p*p*(3-2*p);scene.azimuth=-Math.PI/2+(Math.PI/2-.6)*e;scene.elevation=.04+.3*e;scene.draw();if(tour>=1)tour=null;},resize(){scene?.resize();},dispose(){disposed=true;tour=null;scene?.dispose();scene=null;},inspect:()=>({mode:'parabola',config:{...c},roots:Z.quadraticRoots(c.shift).map(r=>Z.format(r)),probe:Z.format(Z.quadratic(Z.C(c.a,c.b),c.shift)),camera:scene?{azimuth:scene.azimuth,elevation:scene.elevation}:null})};
  }

  build();
  return {update(dt){inner?.update(dt);},resize(){inner?.resize();},destroy(){save();inner?.dispose();inner=null;},inspect:()=>inner?.inspect()};
}});
