/* 3D incompressible Navier–Stokes approximation on a collocated cube grid.
 * Semi-Lagrangian advection, implicit viscosity, iterative pressure projection.
 * Free-slip, impermeable walls. Dimensionless; educational, not a CFD validator.
 */
(() => {
class Fluid3D {
  constructor(N=18,initial=0) {
    this.N=N;this.W=N+2;this.Z=this.W*this.W;this.size=this.Z*this.W;this.time=0;
    for(const name of ['u','v','w','u0','v0','w0','p','div'])this[name]=new Float64Array(this.size);
    for(let k=1;k<=N;k++)for(let j=1;j<=N;j++)for(let i=1;i<=N;i++) {
      const q=this.ix(i,j,k),x=(i-.5)/N-.5,y=(j-.5)/N-.5,z=(k-.5)/N-.5,g=Math.exp(-(x*x+y*y+z*z)/.10);
      this.u[q]=-4*initial*y*g;this.v[q]=4*initial*x*g;this.w[q]=initial*.3*g;
    }
    this.boundary(1,this.u);this.boundary(2,this.v);this.boundary(3,this.w);this.project(this.u,this.v,this.w);
  }
  ix(i,j,k){return i+this.W*j+this.Z*k;}
  boundary(b,a){
    const N=this.N,W=this.W,Z=this.Z;
    const clamp=x=>Math.max(1,Math.min(N,x));
    for(let k=0;k<W;k++)for(let j=0;j<W;j++){
      const jc=clamp(j),kc=clamp(k);
      const sx=(b===1||(b===2&&(j===0||j===N+1))||(b===3&&(k===0||k===N+1)))?-1:1;
      a[W*j+Z*k]=sx*a[1+W*jc+Z*kc];a[N+1+W*j+Z*k]=sx*a[N+W*jc+Z*kc];
    }
    for(let k=0;k<W;k++)for(let i=0;i<W;i++){
      const ic=clamp(i),kc=clamp(k),sy=(b===2||(b===1&&(i===0||i===N+1))||(b===3&&(k===0||k===N+1)))?-1:1;
      a[i+Z*k]=sy*a[ic+W+Z*kc];a[i+W*(N+1)+Z*k]=sy*a[ic+W*N+Z*kc];
    }
    for(let j=0;j<W;j++)for(let i=0;i<W;i++){
      const ic=clamp(i),jc=clamp(j),sz=(b===3||(b===1&&(i===0||i===N+1))||(b===2&&(j===0||j===N+1)))?-1:1;
      a[i+W*j]=sz*a[ic+W*jc+Z];a[i+W*j+Z*(N+1)]=sz*a[ic+W*jc+Z*N];
    }
  }
  linear(b,out,source,a,c,iterations){const {N,W,Z}=this;for(let pass=0;pass<iterations;pass++){
    for(let k=1;k<=N;k++)for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){const q=i+W*j+Z*k;out[q]=(source[q]+a*(out[q-1]+out[q+1]+out[q-W]+out[q+W]+out[q-Z]+out[q+Z]))/c;}
    this.boundary(b,out);
  }}
  diffuse(b,out,source,nu,dt){out.set(source);const a=dt*nu*this.N*this.N;if(a>0)this.linear(b,out,source,a,1+6*a,18);else this.boundary(b,out);}
  project(u,v,w){const {N,W,Z,p,div}=this;p.fill(0);
    for(let k=1;k<=N;k++)for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){const q=i+W*j+Z*k;div[q]=-.5*(u[q+1]-u[q-1]+v[q+W]-v[q-W]+w[q+Z]-w[q-Z])/N;}
    this.boundary(0,div);this.boundary(0,p);this.linear(0,p,div,1,6,32);
    for(let k=1;k<=N;k++)for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){const q=i+W*j+Z*k;u[q]-=.5*N*(p[q+1]-p[q-1]);v[q]-=.5*N*(p[q+W]-p[q-W]);w[q]-=.5*N*(p[q+Z]-p[q-Z]);}
    this.boundary(1,u);this.boundary(2,v);this.boundary(3,w);
  }
  interpolate(a,x,y,z){const {N,W,Z}=this;x=Math.max(.5,Math.min(N+.5,x));y=Math.max(.5,Math.min(N+.5,y));z=Math.max(.5,Math.min(N+.5,z));
    const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),sx=x-i,sy=y-j,sz=z-k,q=i+W*j+Z*k;
    return (1-sz)*((1-sy)*((1-sx)*a[q]+sx*a[q+1])+sy*((1-sx)*a[q+W]+sx*a[q+W+1]))+sz*((1-sy)*((1-sx)*a[q+Z]+sx*a[q+Z+1])+sy*((1-sx)*a[q+Z+W]+sx*a[q+Z+W+1]));
  }
  sample(x,y,z){const N=this.N;return [this.interpolate(this.u,x*N+.5,y*N+.5,z*N+.5),this.interpolate(this.v,x*N+.5,y*N+.5,z*N+.5),this.interpolate(this.w,x*N+.5,y*N+.5,z*N+.5)];}
  advect(b,out,source,u,v,w,dt){const {N,W,Z}=this,h=dt*N;
    for(let k=1;k<=N;k++)for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){const q=i+W*j+Z*k;out[q]=this.interpolate(source,i-h*u[q],j-h*v[q],k-h*w[q]);}this.boundary(b,out);
  }
  step(nu,force,lift,dt=.02,options={}){const {N,W,Z}=this;
    const radius=options.radius??Math.sqrt(.065),r2=radius*radius,strain=options.strain??0;
    const amplitude=options.amplitude??0,frequency=options.frequency??1;
    const drive=force*(1+amplitude*Math.sin(2*Math.PI*frequency*(this.time+dt/2)));
    for(let k=1;k<=N;k++)for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){const q=i+W*j+Z*k,x=(i-.5)/N-.5,y=(j-.5)/N-.5,z=(k-.5)/N-.5,g=Math.exp(-(x*x+y*y+z*z)/r2);
      // Curl of A=(-S*y*z*g,S*x*z*g,0): localized smooth strain,
      // approximately (-S*x,-S*y,2*S*z) near the center.
      const radial=1-2*z*z/r2,axial=1-(x*x+y*y)/r2;
      this.u[q]+=dt*(drive*(-8*y*g)-strain*x*g*radial);
      this.v[q]+=dt*(drive*(8*x*g)-strain*y*g*radial);
      this.w[q]+=dt*(drive*lift*2*g+2*strain*z*g*axial);
    }
    this.diffuse(1,this.u0,this.u,nu,dt);this.diffuse(2,this.v0,this.v,nu,dt);this.diffuse(3,this.w0,this.w,nu,dt);this.project(this.u0,this.v0,this.w0);
    this.advect(1,this.u,this.u0,this.u0,this.v0,this.w0,dt);this.advect(2,this.v,this.v0,this.u0,this.v0,this.w0,dt);this.advect(3,this.w,this.w0,this.u0,this.v0,this.w0,dt);this.project(this.u,this.v,this.w);this.time+=dt;
  }
  stats(){const {N,W,Z}=this;let energy=0,max=0,zEnergy=0,div2=0,maxVorticity=0;
    for(let k=1;k<=N;k++)for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){const q=i+W*j+Z*k,s=this.u[q]**2+this.v[q]**2+this.w[q]**2;energy+=s;zEnergy+=this.w[q]**2;max=Math.max(max,Math.sqrt(s));const d=.5*N*(this.u[q+1]-this.u[q-1]+this.v[q+W]-this.v[q-W]+this.w[q+Z]-this.w[q-Z]);div2+=d*d;}
    for(let k=1;k<=N;k++)for(let j=1;j<=N;j++)for(let i=1;i<=N;i++){const q=i+W*j+Z*k,h=.5*N;
      const wx=h*(this.w[q+W]-this.w[q-W]-this.v[q+Z]+this.v[q-Z]);
      const wy=h*(this.u[q+Z]-this.u[q-Z]-this.w[q+1]+this.w[q-1]);
      const wz=h*(this.v[q+1]-this.v[q-1]-this.u[q+W]+this.u[q-W]);maxVorticity=Math.max(maxVorticity,Math.hypot(wx,wy,wz));}
    return {energy:energy/(2*N**3),zEnergy:zEnergy/(2*N**3),maxSpeed:max,maxVorticity,divergence:Math.sqrt(div2/N**3)};
  }
}
MathRoom.models.Fluid3D=Fluid3D;
})();
