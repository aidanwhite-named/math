/* A single navigation entry, with separate direct-function and ODE modes. */
MathRoom.register({id:'ode',title:'함수·방정식',description:'다항식 · 삼각함수 · 변화율',create(host){
  const U=MathRoom.ui,state=U.load('graph-mode',{mode:'function'});host.replaceChildren();
  const chooser=U.el('div','graph-mode'),content=U.el('div');host.append(chooser,content);
  let active;
  const control=U.select(chooser,state,'mode','그래프 방식',[['function','함수 그래프 · y = f(x)'],['ode','변화율 실험 · dx/dt = f(t,x)']],()=>{U.save('graph-mode',state);show();});
  function show(){active?.destroy();content.replaceChildren();active=state.mode==='ode'?MathRoom.createODE(content):MathRoom.createFunctions(content);requestAnimationFrame(()=>active.resize());}
  show();return {update:dt=>active.update(dt),resize:()=>active.resize(),destroy:()=>active.destroy(),inspect:()=>({mode:state.mode,...active.inspect()})};
}});
