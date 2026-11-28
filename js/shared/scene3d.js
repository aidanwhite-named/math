(() => {
class SceneView {
  // options: frame (box/grid/axes), labels [[text,[x,y,z],className?]], ariaLabel, distance
  constructor(host,options={}) {
    const o={frame:true,ariaLabel:'마우스나 터치로 회전할 수 있는 3차원 유체',distance:2.8,labels:[['x',[-.2,-.5,-.5]],['y',[-.5,-.2,-.5]],['z',[-.5,-.5,-.2]]],...options};
    if(!window.THREE)throw new Error('3D 라이브러리를 불러올 수 없습니다. vendor 폴더를 확인하세요.');
    this.host=host;this.abort=new AbortController();this.scene=new THREE.Scene();
    this.camera=new THREE.PerspectiveCamera(42,1,.01,30);this.camera.up.set(0,0,1);
    this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.renderer.setClearColor(0x0e1928);host.append(this.renderer.domElement);
    this.renderer.domElement.setAttribute('aria-label',o.ariaLabel);this.renderer.domElement.setAttribute('role','img');
    this.azimuth=-.9;this.elevation=.48;this.distance=o.distance;
    if(o.frame){const box=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1,1,1)),new THREE.LineBasicMaterial({color:0x405a79,transparent:true,opacity:.7}));this.scene.add(box);
    const grid=new THREE.GridHelper(1,8,0x30465f,0x1e3046);grid.rotation.x=Math.PI/2;grid.position.z=-.5;this.scene.add(grid);
    const axes=new THREE.AxesHelper(.23);axes.position.set(-.5,-.5,-.5);this.scene.add(axes);}
    this.axisLabels=[];for(const [label,point,cls]of o.labels){const el=document.createElement('span');el.className='axis-label'+(cls?' '+cls:'');el.textContent=label;host.append(el);this.axisLabels.push({el,point:new THREE.Vector3(...point)});}
    const hint=document.createElement('div');hint.className='scene-hint';hint.textContent='드래그로 회전 · 휠 / + −로 확대';host.append(hint);
    const position=document.createElement('div');position.className='camera-controls-position';const controls=document.createElement('div');controls.className='camera-controls';position.append(controls);
    for(const [name,fn] of [['정면',()=>{this.azimuth=-Math.PI/2;this.elevation=0;}],['위에서',()=>{this.azimuth=-Math.PI/2;this.elevation=Math.PI/2-.001;}],['입체',()=>{this.azimuth=-.9;this.elevation=.48;}],['+',()=>this.distance=Math.max(1.1,this.distance*.85)],['−',()=>this.distance=Math.min(4,this.distance/ .85)]])controls.append(MathRoom.ui.button(name,()=>{fn();this.draw();}));host.append(position);
    const canvas=this.renderer.domElement;let drag=null;
    canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,az:this.azimuth,el:this.elevation};canvas.setPointerCapture(e.pointerId);},{signal:this.abort.signal});
    canvas.addEventListener('pointermove',e=>{if(!drag)return;this.azimuth=drag.az-(e.clientX-drag.x)*.008;this.elevation=Math.max(-1.45,Math.min(1.5,drag.el+(e.clientY-drag.y)*.006));this.draw();},{signal:this.abort.signal});
    canvas.addEventListener('pointerup',()=>drag=null,{signal:this.abort.signal});canvas.addEventListener('pointercancel',()=>drag=null,{signal:this.abort.signal});
    canvas.addEventListener('wheel',e=>{e.preventDefault();this.distance=Math.max(1.1,Math.min(4,this.distance*Math.exp(e.deltaY*.001)));this.draw();},{passive:false,signal:this.abort.signal});
    this.resize();
  }
  resize(){const width=this.host.clientWidth,height=this.host.clientHeight;if(!width||!height)return;this.renderer.setSize(width,height,false);this.camera.aspect=width/height;this.camera.updateProjectionMatrix();this.draw();}
  draw(){this.camera.position.set(this.distance*Math.cos(this.elevation)*Math.cos(this.azimuth),this.distance*Math.cos(this.elevation)*Math.sin(this.azimuth),this.distance*Math.sin(this.elevation));this.camera.lookAt(0,0,0);this.renderer.render(this.scene,this.camera);const w=this.host.clientWidth,h=this.host.clientHeight;for(const {el,point} of this.axisLabels){const p=point.clone().project(this.camera);el.style.left=((p.x+1)*w/2)+'px';el.style.top=((-p.y+1)*h/2)+'px';}}
  dispose(){this.abort.abort();this.scene.traverse(o=>{o.geometry?.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){m?.map?.dispose();m?.dispose();}});this.renderer.dispose();this.renderer.forceContextLoss();}
}
MathRoom.SceneView=SceneView;
})();
