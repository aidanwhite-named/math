const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),root=path.resolve(__dirname,'..');
const sandbox={console,d3:require('../vendor/d3.min.js')};sandbox.window=sandbox;vm.createContext(sandbox);
for(const file of ['shared/namespace','models/ode','shared/ui'])vm.runInContext(fs.readFileSync(path.join(root,'js',file+'.js'),'utf8'),sandbox);
const elements=new Map(),selects=new Map();let saved={},lastDomain;
function element(){return {style:{},classList:{add(){}},listeners:{},append(){},replaceChildren(){},setAttribute(){},addEventListener(type,fn){this.listeners[type]=fn;},setCustomValidity(){},reportValidity(){}};}
function selection(){return {append:selection,select:selection,attr(){return this;},datum(){return this;},on(){return this;}};}
const U=sandbox.MathRoom.ui;
Object.assign(U,{
  load:(key,defaults)=>({...defaults,...saved}),save:(key,config)=>{saved=JSON.parse(JSON.stringify(config));},
  el:element,layout:()=>Object.fromEntries(['controls','fields','workspace','stage','visual'].map(key=>[key,element()])),
  formula:element,help(){},lesson(){},caption:element,metrics:(parent,labels)=>labels.map(element),
  field:(parent,label,id)=>{const wrap=element();wrap.append=input=>{elements.set(id,input);input.wrap=wrap;};return wrap;},
  range:()=>({number:element(),slider:element()}),
  select:(parent,config,key,label,options,change)=>{const input=element();input.change=value=>{config[key]=value;change();};selects.set(key,input);return {wrap:element(),input};},
  chart:(host,xDomain,yDomain)=>{lastDomain=[...yDomain];const x=v=>v,y=v=>v;y.domain=()=>[...yDomain];return {x,y,group:selection(),svg:selection(),m:{t:0,b:0,l:0,r:0},height:390,width:600};}
});
vm.runInContext(fs.readFileSync(path.join(root,'js/experiments/functions.js'),'utf8'),sandbox);
let active=sandbox.MathRoom.createFunctions(element());
function input(id,value,event='change'){const el=elements.get(id);el.value=String(value);el.listeners[event]();}
input('function-expression','y=x^3-2*x+10','input');
const original=[...lastDomain];selects.get('ymode').change('fixed');assert.deepEqual(lastDomain,original);
input('function-expression','y=x^3-2*x+1010','input');assert.deepEqual(lastDomain,original);assert.equal(active.inspect().y,1010);
active.resize();assert.deepEqual(lastDomain,original);
active=sandbox.MathRoom.createFunctions(element());assert.deepEqual(lastDomain,original);
input('function-ymin',-300);input('function-ymax',1300);assert.deepEqual(lastDomain,[-300,1300]);
input('function-ymin',1300);assert(active.inspect().error.includes('작아야'));
input('function-ymin',-300);assert.equal(active.inspect().error,'');assert.deepEqual(lastDomain,[-300,1300]);
selects.get('ymode').change('auto');assert(lastDomain[0]>700);assert.equal(elements.get('function-ymin').wrap.style.display,'none');
console.log('Function graph checks passed: fixed range, expression changes, resize, saved settings, manual bounds, validation and auto fit.');
