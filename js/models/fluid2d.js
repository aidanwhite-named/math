/* Numerical model; no DOM dependencies. */
(() => {
  class Fluid {
    constructor(N=48,initial=0){
      this.N=N;this.W=N+2;this.size=this.W*this.W;this.time=0;
      for(const k of ['u','v','u0','v0','p','div','d1','d2','s1','s2'])this[k]=new Float64Array(this.size);
      for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){
        const k=this.ix(i,j),x=(i-.5)/N,y=(j-.5)/N,dx=x-.5,dy=y-.5,g=Math.exp(-(dx*dx+dy*dy)/.09);
        this.u[k]=-4*initial*dy*g;this.v[k]=4*initial*dx*g;
        this.d1[k]=Math.exp(-((x-.34)**2+(y-.5)**2)/.009);this.d2[k]=Math.exp(-((x-.66)**2+(y-.5)**2)/.009);
      }
      this.boundary(1,this.u);this.boundary(2,this.v);this.project(this.u,this.v);
      this.boundary(0,this.d1);this.boundary(0,this.d2);
    }
    ix(i,j){return i+this.W*j;}
    boundary(b,x){const N=this.N,W=this.W;for(let i=1;i<=N;i++){x[this.ix(0,i)]=(b===1?-1:1)*x[this.ix(1,i)];x[this.ix(N+1,i)]=(b===1?-1:1)*x[this.ix(N,i)];x[this.ix(i,0)]=(b===2?-1:1)*x[this.ix(i,1)];x[this.ix(i,N+1)]=(b===2?-1:1)*x[this.ix(i,N)];}x[0]=.5*(x[1]+x[W]);x[N+1]=.5*(x[N]+x[N+1+W]);x[(N+1)*W]=.5*(x[N*W]+x[(N+1)*W+1]);x[(N+1)*W+N+1]=.5*(x[(N+1)*W+N]+x[N*W+N+1]);}
    linear(b,x,x0,a,c,iterations=24){const N=this.N,W=this.W;for(let n=0;n<iterations;n++){for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){const k=i+W*j;x[k]=(x0[k]+a*(x[k-1]+x[k+1]+x[k-W]+x[k+W]))/c;}this.boundary(b,x);}}
    diffuse(b,out,input,nu,dt){out.set(input);const a=dt*nu*this.N*this.N;if(a>0)this.linear(b,out,input,a,1+4*a);else this.boundary(b,out);}
    project(u,v){const N=this.N,W=this.W,p=this.p,div=this.div;p.fill(0);
      for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){const k=i+W*j;div[k]=-.5*(u[k+1]-u[k-1]+v[k+W]-v[k-W])/N;}
      this.boundary(0,div);this.boundary(0,p);this.linear(0,p,div,1,4,40);
      for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){const k=i+W*j;u[k]-=.5*N*(p[k+1]-p[k-1]);v[k]-=.5*N*(p[k+W]-p[k-W]);}
      this.boundary(1,u);this.boundary(2,v);
    }
    advect(b,out,input,u,v,dt){const N=this.N,W=this.W,h=dt*N;for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){const k=i+W*j,x=Math.max(.5,Math.min(N+.5,i-h*u[k])),y=Math.max(.5,Math.min(N+.5,j-h*v[k]));const i0=Math.floor(x),j0=Math.floor(y),sx=x-i0,sy=y-j0;out[k]=(1-sx)*((1-sy)*input[i0+W*j0]+sy*input[i0+W*(j0+1)])+sx*((1-sy)*input[i0+1+W*j0]+sy*input[i0+1+W*(j0+1)]);}this.boundary(b,out);}
    step(nu,force,kind,dt=.0125){
      const N=this.N;
      for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){
        const k=this.ix(i,j),x=(i-.5)/N,y=(j-.5)/N,dx=x-.5,dy=y-.5;
        if(kind==='swirl'){const g=Math.exp(-(dx*dx+dy*dy)/.045);this.u[k]+=dt*force*(-8*dy*g);this.v[k]+=dt*force*8*dx*g;}
        else this.v[k]-=dt*force*Math.exp(-dx*dx/.012)*Math.sin(Math.PI*y)**2;
      }
      this.diffuse(1,this.u0,this.u,nu,dt);this.diffuse(2,this.v0,this.v,nu,dt);this.project(this.u0,this.v0);
      this.advect(1,this.u,this.u0,this.u0,this.v0,dt);this.advect(2,this.v,this.v0,this.u0,this.v0,dt);this.project(this.u,this.v);
      this.diffuse(0,this.s1,this.d1,.00003,dt);this.diffuse(0,this.s2,this.d2,.00003,dt);
      this.advect(0,this.d1,this.s1,this.u,this.v,dt);this.advect(0,this.d2,this.s2,this.u,this.v,dt);this.time+=dt;
    }
    stats(){let energy=0,maxSpeed=0,div2=0;const N=this.N,W=this.W;for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){const k=this.ix(i,j),s=this.u[k]**2+this.v[k]**2;energy+=s;maxSpeed=Math.max(maxSpeed,Math.sqrt(s));const div=.5*N*(this.u[k+1]-this.u[k-1]+this.v[k+W]-this.v[k-W]);div2+=div*div;}return {energy:.5*energy/(N*N),maxSpeed,divergence:Math.sqrt(div2/(N*N))};}
  }

Object.assign(MathRoom.models, {Fluid2D:Fluid});
})();
