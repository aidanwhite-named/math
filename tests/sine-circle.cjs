const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');let saved={},stage,nodes=[];
const controls=new Map(),buttons=new Map();
function element(){return {clientWidth:900,classList:{add(){}},append(){},setAttribute(){}};}
function selection(tag){const node={tag,attrs:{}};nodes.push(node);return {node,selectAll:()=>selection('selection'),data(){return this;},join:()=>selection('svg'),append:selection,remove(){return this;},datum(value){node.data=value;return this;},attr(key,value){node.attrs[key]=value;return this;},text(value){node.text=value;return this;},on(key,fn){node[key]=fn;return this;}};}
const d3={...require('../vendor/d3.min.js'),select:()=>selection('root')};
const U={load:(key,defaults)=>({...defaults,...saved}),save:(key,c)=>saved=JSON.parse(JSON.stringify(c)),
  layout:()=>{stage=element();return {controls:element(),fields:element(),visual:element(),workspace:element(),stage};},
  el:element,formula(){},help(){},lesson(){},caption:()=>({}),metrics:()=>[{},{},{}],fmt:(v,d=3)=>String(Number(v.toFixed(d))),
  range:(parent,c,key,label,min,max,step,change)=>{const input={slider:{},number:{},change(value){c[key]=value;change();}};controls.set(key,input);return input;},
  button:(label,click)=>{const b={...element(),click};buttons.set(label,b);return b;}};
const s={MathRoom:{ui:U,register:def=>s.def=def},d3};vm.createContext(s);vm.runInContext(fs.readFileSync(path.join(root,'js/experiments/sine-circle.js'),'utf8'),s);
let active=s.def.create(element());const near=(a,b)=>assert(Math.abs(a-b)<1e-10);
near(active.inspect().height,Math.SQRT1_2);
controls.get('radius').change(2);controls.get('angle').change(90);near(active.inspect().height,2);near(active.inspect().circleX,0);
for(const angle of [0,180,360,540,720]){controls.get('angle').change(angle);assert.equal(active.inspect().height,0);}
controls.get('angle').change(45);nodes=[];active.resize();
let dots=nodes.filter(n=>n.tag==='circle').slice(-2);near(dots[0].attrs.cy,dots[1].attrs.cy);
const arcNode=nodes.find(n=>n.attrs.class==='circle-angle-arc'),angleNode=nodes.find(n=>n.attrs.class==='circle-angle-text');
for(const [angle,label]of [[0,'0°'],[90,'90°'],[270,'270°'],[360,'360°'],[405,'45°'],[720,'360°']]){
  controls.get('angle').change(angle);assert.equal(angleNode.text,label);assert(!String(arcNode.attrs.d).includes('NaN'));if(angle===0)assert.equal(arcNode.attrs.d,'');if(angle===360)assert.equal((arcNode.attrs.d.match(/ A /g)||[]).length,2);
}
controls.get('angle').change(45);
buttons.get('▶ 회전 재생').click();active.update(1);near(active.inspect().config.angle,90);assert(active.inspect().playing);
buttons.get('▶ 회전 재생').click();active.update(1);near(active.inspect().config.angle,90);
controls.get('angle').change(719);buttons.get('▶ 회전 재생').click();active.update(1);assert.equal(active.inspect().config.angle,720);assert(!active.inspect().playing);
buttons.get('▶ 회전 재생').click();active.update(1);near(active.inspect().config.angle,45);
buttons.get('처음부터').click();assert.equal(active.inspect().config.angle,0);assert(!active.inspect().playing);
stage.clientWidth=280;nodes=[];active.resize();assert.equal(nodes.find(n=>n.tag==='svg').attrs.height,610);
controls.get('angle').change(270);active.destroy();active.update(2);assert.equal(active.inspect().config.angle,270);
active=s.def.create(element());assert.equal(active.inspect().config.radius,2);assert.equal(active.inspect().config.angle,270);near(active.inspect().height,-2);
console.log('Sine circle checks passed: radius/angle linkage, shared height scale, zeros, playback, pause, end/restart, reset, narrow layout, persistence and cleanup.');
