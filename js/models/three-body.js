/* Numerical model; no DOM dependencies. */
(() => {
  class ThreeBody {
    constructor(preset='eight',delta=0,speed=1){
      this.time=0;this.reason='';this.steps=0;
      if(preset==='eight') {
        this.b=[[-.97000436,.24308753,.466203685,.43236573],[.97000436,-.24308753,.466203685,.43236573],[0,0,-.93240737,-.86473146]].map(q=>({x:q[0],y:q[1],vx:q[2]*speed,vy:q[3]*speed,m:1}));
      } else {
        const w=Math.sqrt(1/Math.sqrt(3));
        this.b=[0,1,2].map(i=>{const p=i*2*Math.PI/3,x=Math.cos(p),y=Math.sin(p);return {x,y,vx:-w*y*speed,vy:w*x*speed,m:1};});
      }
      this.b[0].x+=delta;
      this.initialEnergy=this.energy();this.energyScale=Math.max(Math.abs(this.initialEnergy),.1);
    }
    setBodies(bodies){
      if(bodies.length!==3||bodies.some(b=>!['x','y','vx','vy','m'].every(k=>Number.isFinite(b[k]))||b.m<=0))throw new Error('세 천체의 질량과 초기조건을 확인하세요.');
      this.b=bodies.map(b=>({...b}));this.time=0;this.steps=0;this.reason='';this.acceleration();
      this.initialEnergy=this.energy();this.energyScale=Math.max(Math.abs(this.initialEnergy),.1);
    }
    acceleration(){
      const a=this.b.map(()=>({x:0,y:0}));
      for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){
        const dx=this.b[j].x-this.b[i].x,dy=this.b[j].y-this.b[i].y,r2=dx*dx+dy*dy;
        if(r2<.0009)throw new Error('천체가 너무 가까워져 계산을 멈췄습니다.');
        const g=1/(r2*Math.sqrt(r2));a[i].x+=this.b[j].m*dx*g;a[i].y+=this.b[j].m*dy*g;a[j].x-=this.b[i].m*dx*g;a[j].y-=this.b[i].m*dy*g;
      }return a;
    }
    step(h=.001){
      if(this.reason)return false;
      const previous=this.b.map(b=>({...b}));
      try{
        const a=this.acceleration();for(let i=0;i<3;i++){const b=this.b[i];b.x+=b.vx*h+.5*a[i].x*h*h;b.y+=b.vy*h+.5*a[i].y*h*h;}
        const z=this.acceleration();for(let i=0;i<3;i++){const b=this.b[i];b.vx+=.5*(a[i].x+z[i].x)*h;b.vy+=.5*(a[i].y+z[i].y)*h;}
        if(this.b.some(b=>!Number.isFinite(b.x+b.y+b.vx+b.vy)||Math.hypot(b.x,b.y)>25))throw new Error('표시 범위를 벗어나 계산을 멈췄습니다.');
        if(Math.abs(this.energy()-this.initialEnergy)/this.energyScale>.03)throw new Error('에너지 오차가 기준의 3%를 넘어 계산을 멈췄습니다.');
        this.time+=h;this.steps++;return true;
      }catch(e){this.b=previous;this.reason=e.message;return false;}
    }
    energy(){let E=0;for(let i=0;i<3;i++){const b=this.b[i];E+=.5*b.m*(b.vx*b.vx+b.vy*b.vy);for(let j=i+1;j<3;j++)E-=b.m*this.b[j].m/Math.hypot(b.x-this.b[j].x,b.y-this.b[j].y);}return E;}
  }

Object.assign(MathRoom.models, {ThreeBody});
})();
