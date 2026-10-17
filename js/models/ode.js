/* Numerical model; no DOM dependencies. */
(() => {
  function compileExpression(source) {
    if (source.length > 160) throw new Error('식은 160자 이내로 입력하세요.');
    const re = /\s*(?:(\d*\.?\d+(?:[eE][+-]?\d+)?)|([a-zA-Z]+)|([+\-*/^()]))/gy;
    const tokens = []; let pos = 0;
    while (pos < source.length) {
      if (!source.slice(pos).trim()) break;
      re.lastIndex = pos; const m = re.exec(source);
      if (!m) throw new Error('숫자, t, x, a, + - * / ^, 괄호와 지원 함수를 사용하세요.');
      tokens.push(m[1] ? {number: Number(m[1])} : (m[2] || m[3])); pos = re.lastIndex;
    }
    let at = 0;
    const funs = {sin:Math.sin,cos:Math.cos,tan:Math.tan,exp:Math.exp,log:Math.log,sqrt:Math.sqrt,abs:Math.abs};
    function atom() {
      const v = tokens[at++];
      if (v && typeof v === 'object') return () => v.number;
      if (v === '(') { const f = sum(); if (tokens[at++] !== ')') throw new Error('괄호를 확인하세요.'); return f; }
      if (['t','x','a'].includes(v)) return (t,x,a) => v==='t'?t:v==='x'?x:a;
      if (v==='pi') return () => Math.PI;
      if (v==='e') return () => Math.E;
      if (Object.hasOwn(funs,v)) {
        if (tokens[at++] !== '(') throw new Error('함수에는 괄호가 필요합니다. 예: sin(t)');
        const f=sum(); if (tokens[at++] !== ')') throw new Error('괄호를 확인하세요.');
        return (t,x,a)=>funs[v](f(t,x,a));
      }
      throw new Error('식을 확인하세요. 곱셈은 2*t처럼 *를 써주세요.');
    }
    function power() { let f=atom(); if(tokens[at]==='^') { at++;const g=unary(),h=f;f=(t,x,a)=>h(t,x,a)**g(t,x,a); } return f; }
    function unary() { if(tokens[at]==='-'){at++;const f=unary();return (t,x,a)=>-f(t,x,a);}if(tokens[at]==='+'){at++;return unary();}return power(); }
    function product() { let f=unary(); while(['*','/'].includes(tokens[at])) { const op=tokens[at++],g=unary(),h=f; f=(t,x,a)=>op==='*'?h(t,x,a)*g(t,x,a):h(t,x,a)/g(t,x,a); }return f; }
    function sum(){let f=product();while(['+','-'].includes(tokens[at])){const op=tokens[at++],g=product(),h=f;f=(t,x,a)=>op==='+'?h(t,x,a)+g(t,x,a):h(t,x,a)-g(t,x,a);}return f;}
    const f=sum(); if(at!==tokens.length) throw new Error('곱셈에는 *를 써주세요. 예: 2*a*t');return f;
  }
  function rk4(f,t,x,h,a) {
    const k1=f(t,x,a),k2=f(t+h/2,x+h*k1/2,a),k3=f(t+h/2,x+h*k2/2,a),k4=f(t+h,x+h*k3,a);
    return x+h*(k1+2*k2+2*k3+k4)/6;
  }
  function solveODE(c) {
    const source={quadratic:'2*a*t',exponential:'a*x',blowup:'a*x^2',custom:c.expression}[c.equation];
    const f=compileExpression(source);
    const analytic=c.equation==='quadratic'?(t=>c.x0+c.a*t*t):c.equation==='exponential'?(t=>c.x0*Math.exp(c.a*t)):c.equation==='blowup'?(t=>c.x0/(1-c.a*c.x0*t)):null;
    const singular=c.equation==='blowup' && c.a*c.x0>0 ? 1/(c.a*c.x0):Infinity;
    const reference=[],euler=[];let cutoff=Math.min(c.horizon,singular),limit=100;
    let t=0,x=c.x0,reason='';
    const h=Math.min(.005,c.horizon/1200,c.dt/8);
    for(let n=0;n<=15000 && t<=c.horizon+1e-8;n++) {
      if(t>=singular-1e-9) {reason='singularity';cutoff=t;break;}
      const y=analytic?analytic(t):x;
      if(!Number.isFinite(y)||Math.abs(y)>limit||!Number.isFinite(f(t,y,c.a))) {reason='limit';cutoff=t;break;}
      reference.push({t,x:y});
      if(t>=c.horizon-1e-9)break;
      const step=Math.min(h,c.horizon-t);x=analytic?x:rk4(f,t,x,step,c.a);t+=step;
    }
    if(c.horizon>=singular)reason='singularity';
    t=0;x=c.x0;
    for(let n=0;n<15000&&t<=cutoff+1e-8;n++) {
      if(t>=singular-1e-9||!Number.isFinite(x)||Math.abs(x)>limit)break;
      euler.push({t,x});if(t>=cutoff-1e-9)break;
      const step=Math.min(c.dt,cutoff-t);const velocity=f(t,x,c.a);
      if(!Number.isFinite(velocity))break;x+=step*velocity;t+=step;
    }
    return {source,reference,euler,analytic,singular,reason};
  }

  function compileFunction(source) {
    const expression=source.trim().replace(/^y\s*=\s*/i,'').replace(/²/g,'^2').replace(/³/g,'^3').replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/').replace(/\*\*/g,'^');
    if (/\bt\b/.test(expression)) throw new Error('함수 그래프의 가로축 변수는 x입니다. t 대신 x를 사용하세요.');
    const compiled=compileExpression(expression);
    return {expression,evaluate:(x,a=1)=>compiled(0,x,a)};
  }
  function sampleFunction(source,min,max,a=1,count=2048) {
    if(!Number.isFinite(min)||!Number.isFinite(max)||max<=min)throw new Error('x 최댓값은 최솟값보다 커야 합니다.');
    const fn=compileFunction(source),points=[];let excluded=0;
    for(let i=0;i<=count;i++) {const x=min+(max-min)*i/count,y=fn.evaluate(x,a);const valid=Number.isFinite(y)&&Math.abs(y)<=1e6;points.push({x,y:valid?y:NaN});if(!valid)excluded++;}
    // Do not draw a line through a sampled pole or a steep sign-changing pole.
    for(let i=1;i<points.length;i++) {const p=points[i-1],q=points[i];if(!Number.isFinite(p.y)||!Number.isFinite(q.y))continue;const middle=fn.evaluate((p.x+q.x)/2,a);if(!Number.isFinite(middle)||(p.y*q.y<0&&Math.min(Math.abs(p.y),Math.abs(q.y))>10&&Math.abs(middle)>(Math.abs(p.y)+Math.abs(q.y))*.6)){points.splice(i,0,{x:(p.x+q.x)/2,y:NaN});i++;}}
    return {...fn,points,excluded};
  }
Object.assign(MathRoom.models, {compileExpression,rk4,solveODE,compileFunction,sampleFunction});
})();
