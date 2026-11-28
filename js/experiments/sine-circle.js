/* The rotating radius and the sine plot share the same height scale. */
MathRoom.register({id:'sine-circle',title:'원과 사인파',description:'반지름 · 회전 · 사인의 영점',create(host){
  const U=MathRoom.ui,c=U.load('sine-circle',{radius:1,angle:45,speed:45});
  for(const [key,min,max,fallback]of [['radius',.5,3,1],['angle',0,720,45],['speed',10,180,45]])c[key]=Number.isFinite(c[key])?Math.max(min,Math.min(max,c[key])):fallback;
  const L=U.layout(host,{kicker:'CIRCLE & SINE',title:'원을 도는 점의 높이가 사인파가 됩니다',intro:'원의 점과 사인파 위의 점은 같은 높이입니다. 반 바퀴(π)마다 높이가 0이 되는 순간을 살펴보세요.',visualTitle:'회전하는 원 ↔ 사인파',tag:'CIRCLE & SINE'});
  let playing=false,geometry=null,destroyed=false;
  const save=()=>U.save('sine-circle',c);
  U.formula(L.controls,'원의 점: (r cos θ, r sin θ)\n사인파: y = r sin θ\n180° = π 라디안');
  U.range(L.fields,c,'radius','반지름 r',.5,3,.1,()=>{save();draw();});
  const angle=U.range(L.fields,c,'angle','회전 각도 θ (도)',0,720,1,()=>{setPlaying(false);save();marker();});
  U.range(L.fields,c,'speed','회전 속도 (도/초)',10,180,5,save);
  U.help(L.controls,'반지름과 높이를 구분해 보세요','반지름을 키우면 원과 파동의 높이가 함께 커집니다. 눈금은 고정되어 있어 크기를 비교할 수 있습니다. 반지름이 1이면 점의 높이가 sin θ입니다.');
  U.help(L.controls,'사인과 코사인은 같은 각도 θ를 씁니다','원 안의 각도는 오른쪽 가로축에서 반시계 방향으로 잽니다. 초록색 가로 성분은 r cos θ, 주황색 세로 성분은 r sin θ입니다. 한 바퀴를 넘으면 원 안에는 이번 바퀴의 각도를 표시합니다.');
  const toolbar=U.el('div','toolbar'),play=U.button('▶ 회전 재생',()=>{if(!playing&&c.angle>=720)c.angle=0;setPlaying(!playing);marker();save();},true),reset=U.button('처음부터',()=>{setPlaying(false);c.angle=0;marker();save();});
  toolbar.append(play,reset);L.visual.append(toolbar);
  L.stage.classList.add('sine-circle-stage');L.visual.append(L.stage);
  const metrics=U.metrics(L.visual,['회전 각도 θ','원의 점 높이','사인파의 높이']);
  const caption=U.caption(L.visual,'');
  U.lesson(L.workspace,'왜 π, 2π, 3π에서 사인이 0일까요?','원 위 점은 반 바퀴마다 가로축을 지납니다. 그때 세로 좌표가 0이므로 사인파도 가로축을 지납니다. 반 바퀴는 π 라디안이어서 영점은 0, ±π, ±2π, …입니다. 사인파의 가로축은 원의 가로 좌표가 아니라 회전한 각도입니다.');
  function setPlaying(value){playing=value;play.textContent=playing?'Ⅱ 일시정지':'▶ 회전 재생';play.setAttribute('aria-pressed',String(playing));}
  function draw(){
    if(destroyed)return;
    const width=Math.max(260,L.stage.clientWidth),stacked=width<640,height=stacked?610:350;
    const svg=d3.select(L.stage).selectAll('svg').data([null]).join('svg').attr('width','100%').attr('height',height).attr('viewBox',`0 0 ${width} ${height}`).attr('role','img').attr('aria-label','회전하는 원 위 점의 세로 좌표와 사인파의 높이가 함께 변하는 그래프');svg.selectAll('*').remove();
    const cx=stacked?width/2:138,cy=stacked?155:170;
    const left=stacked?64:308,right=width-24,middle=stacked?440:cy,top=middle-112,bottom=middle+112;
    const x=d3.scaleLinear().domain([0,4*Math.PI]).range([left,right]),y=d3.scaleLinear().domain([-3.3,3.3]).range([bottom,top]);
    // Use exactly the plot's units per pixel for both views.
    const unit=(bottom-top)/6.6;
    const line=(x1,y1,x2,y2,color='var(--border)')=>svg.append('line').attr('x1',x1).attr('y1',y1).attr('x2',x2).attr('y2',y2).attr('stroke',color);
    const text=(tx,ty,value,anchor='middle')=>svg.append('text').attr('x',tx).attr('y',ty).attr('text-anchor',anchor).text(value);
    text(cx,stacked?25:32,'원 위의 점');
    line(cx-3.3*unit,cy,cx+3.3*unit,cy);line(cx,cy-3.3*unit,cx,cy+3.3*unit);
    text(cx+3.3*unit,cy+18,'가로','end');text(cx+8,cy-3.3*unit+14,'높이','start');
    svg.append('circle').attr('cx',cx).attr('cy',cy).attr('r',c.radius*unit).attr('fill','none').attr('stroke','var(--sub)').attr('stroke-width',1.5);
    const componentLabel=text(cx,cy+132,'').attr('class','circle-components');
    for(const v of [-3,-1,0,1,3]){line(left,y(v),right,y(v));text(left-10,y(v)+4,String(v),'end');}
    line(left,y(0),right,y(0),'var(--sub)');line(left,top,left,bottom,'var(--sub)');
    const ticks=right-left<300?[0,2,4]:[0,1,2,3,4];
    for(const n of ticks){const tx=x(n*Math.PI);line(tx,bottom,tx,bottom+5);text(tx,bottom+22,n===0?'0':n===1?'π':`${n}π`,n===0?'start':n===4?'end':'middle');}
    text((left+right)/2,bottom+40,'각도 θ (라디안)');
    text(left-42,middle,'높이 y').attr('transform',`rotate(-90 ${left-42} ${middle})`);
    text((left+right)/2,top-18,'사인파 · y = r sin θ');
    const points=d3.range(481).map(i=>({theta:i*4*Math.PI/480,height:c.radius*Math.sin(i*4*Math.PI/480)}));
    svg.append('path').datum(points).attr('d',d3.line().x(p=>x(p.theta)).y(p=>y(p.height))).attr('fill','none').attr('stroke','var(--blue)').attr('stroke-width',2.3);
    for(let n=0;n<=4;n++)svg.append('circle').attr('cx',x(n*Math.PI)).attr('cy',y(0)).attr('r',3).attr('fill','var(--sub)');
    const radius=svg.append('line').attr('x1',cx).attr('y1',cy).attr('stroke','var(--blue)').attr('stroke-width',2);
    const circleWidth=svg.append('line').attr('x1',cx).attr('y1',cy).attr('y2',cy).attr('stroke','var(--green)').attr('stroke-width',3);
    const circleHeight=svg.append('line').attr('stroke','var(--orange)').attr('stroke-width',2.5);
    const angleArc=svg.append('path').attr('class','circle-angle-arc').attr('fill','none').attr('stroke','var(--blue)').attr('stroke-width',1.5);
    const angleText=text(cx,cy+c.radius*unit*.55,'').attr('class','circle-angle-text');
    const guide=svg.append('line').attr('stroke','var(--orange)').attr('stroke-dasharray','5 4');
    const waveHeight=svg.append('line').attr('y1',y(0)).attr('stroke','var(--orange)').attr('stroke-width',2.5);
    const circlePoint=svg.append('circle').attr('r',5).attr('fill','var(--blue)'),wavePoint=svg.append('circle').attr('r',5).attr('fill','var(--blue)');
    svg.append('rect').attr('x',left).attr('y',top).attr('width',right-left).attr('height',bottom-top).attr('fill','transparent').attr('class','sine-circle-hit').on('click',function(event){const [px]=d3.pointer(event,this);c.angle=Math.max(0,Math.min(720,x.invert(px)*180/Math.PI));setPlaying(false);marker();save();});
    geometry={cx,cy,unit,x,y,left,right,stacked,radius,circleWidth,circleHeight,angleArc,angleText,componentLabel,guide,waveHeight,circlePoint,wavePoint};marker();
  }
  function values(){const theta=c.angle*Math.PI/180,raw=c.radius*Math.sin(theta);return {theta,height:Math.abs(raw)<1e-12?0:raw,circleX:c.radius*Math.cos(theta)};}
  function marker(){
    if(!geometry||destroyed)return;
    const v=values(),g=geometry,px=g.cx+v.circleX*g.unit,py=g.cy-v.height*g.unit,qx=g.x(v.theta),qy=g.y(v.height);
    g.radius.attr('x2',px).attr('y2',py);g.circleHeight.attr('x1',px).attr('x2',px).attr('y1',g.cy).attr('y2',py);
    g.circleWidth.attr('x2',px);
    const localDegrees=c.angle>0&&c.angle%360===0?360:c.angle%360,t=localDegrees*Math.PI/180,ar=c.radius*g.unit*.32;
    const arc=localDegrees===0?'':localDegrees===360?`M ${g.cx+ar} ${g.cy} A ${ar} ${ar} 0 1 0 ${g.cx-ar} ${g.cy} A ${ar} ${ar} 0 1 0 ${g.cx+ar} ${g.cy}`:`M ${g.cx+ar} ${g.cy} A ${ar} ${ar} 0 ${localDegrees>180?1:0} 0 ${g.cx+ar*Math.cos(t)} ${g.cy-ar*Math.sin(t)}`;
    const labelDistance=c.radius*g.unit>=30?c.radius*g.unit*.5:0;
    g.angleArc.attr('d',arc);g.angleText.attr('x',g.cx+labelDistance*Math.cos(t/2)).attr('y',g.cy-labelDistance*Math.sin(t/2)+4).text(`${U.fmt(localDegrees,0)}°`);
    g.componentLabel.text(`r = ${U.fmt(c.radius)} · cos θ = ${U.fmt(Math.cos(v.theta))} · sin θ = ${U.fmt(Math.sin(v.theta))}`);
    g.circlePoint.attr('cx',px).attr('cy',py);g.wavePoint.attr('cx',qx).attr('cy',qy);
    g.waveHeight.attr('x1',qx).attr('x2',qx).attr('y2',qy);
    g.guide.attr('x1',g.stacked?g.left:px).attr('y1',g.stacked?qy:py).attr('x2',g.stacked?g.right:qx).attr('y2',qy);
    for(const input of [angle.slider,angle.number])input.value=Number(c.angle.toFixed(2));
    metrics[0].textContent=`${U.fmt(c.angle,1)}° / ${U.fmt(c.angle/180,2)}π`;metrics[1].textContent=U.fmt(v.height);metrics[2].textContent=U.fmt(v.height);
    caption.textContent=v.height===0?'현재 점은 가로축 위에 있습니다. 원의 점과 사인파의 높이가 모두 0입니다.':'초록색 가로 성분 = r cos θ · 주황색 세로 성분 = r sin θ. 사인과 코사인은 원 안에 표시된 같은 각도를 사용합니다.';
  }
  setPlaying(false);draw();
  return {update(dt){if(!playing||destroyed)return;c.angle=Math.min(720,c.angle+Math.max(0,dt)*c.speed);marker();if(c.angle>=720){setPlaying(false);save();}},resize:draw,destroy(){setPlaying(false);save();destroyed=true;geometry=null;},inspect:()=>({mode:'sine-circle',config:{...c},playing,...values()})};
}});
