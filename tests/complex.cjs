const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),sandbox={};sandbox.window=sandbox;vm.createContext(sandbox);
for(const file of ['shared/namespace','models/complex'])vm.runInContext(fs.readFileSync(path.join(root,'js',file+'.js'),'utf8'),sandbox,{filename:file});
const Z=sandbox.MathRoom.models.complex,{C,mul,polar,quadratic,quadraticRoots,format,MULTIPLIERS:M}=Z;
const same=(z,re,im)=>{assert(Math.abs(z.re-re)<1e-12&&Math.abs(z.im-im)<1e-12,`${format(z)} != ${re} + ${im}i`);};

// i × i = −1, and four quarter turns return to the start.
same(mul(C(0,1),C(0,1)),-1,0);
let v=C(2);const seen=[];for(let k=0;k<4;k++){v=mul(v,M.i.value);seen.push(format(v));}
assert.deepEqual(seen,['2i','−2','−2i','2']);
// × (−1) twice is a full turn: 2 → −2 → 2.
same(mul(mul(C(2),M['-1'].value),M['-1'].value),2,0);
// Each multiplier's value is the point reached by rotating 1 by its angle.
for(const m of Object.values(M)){const p=polar(1,m.angle);same(p,m.value.re,m.value.im);}
same(polar(3,90),0,3);same(polar(1.5,-90),0,-1.5);

// The video's walk along x² + 1.
for(const [x,height] of [[C(0),1],[C(1),2],[C(-1),2],[C(2),5],[C(0,1),0],[C(0,-1),0],[C(0,2),-3]])same(quadratic(x,1),height,0);
// Off the two axes the value keeps an imaginary part 2ab.
same(quadratic(C(1,1),1),1,2);
// Roots move from the real axis to the imaginary axis as c passes 0.
assert.deepEqual([...quadraticRoots(-1).map(z=>format(z))],['−1','1']);
assert.deepEqual([...quadraticRoots(0).map(z=>format(z))],['0']);
assert.deepEqual([...quadraticRoots(1).map(z=>format(z))],['−i','i']);
assert.deepEqual([...quadraticRoots(4).map(z=>format(z))],['−2i','2i']);
for(const c of [-2,-.3,.5,2])for(const r of quadraticRoots(c))same(quadratic(r,c),0,0);

assert.equal(format(C(1,-2)),'1 − 2i');assert.equal(format(C(-0.5,1)),'−0.5 + i');assert.equal(format(C(-1e-15,0)),'0');assert.equal(format(C(0,-1)),'−i');
console.log('complex model tests passed');
