(() => {
 const order=['ode','sine-circle','imaginary','three','fluid2d','fluid3d'];MathRoom.experiments.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
 const nav=document.getElementById('experiments'),host=document.getElementById('experiment-host');let current,last=0;
 const buttons=[];for(const [i,def] of MathRoom.experiments.entries()){const b=document.createElement('button');b.type='button';b.className='nav-item';b.dataset.experiment=def.id;const num=MathRoom.ui.el('span','nav-num',String(i+1).padStart(2,'0')),labels=MathRoom.ui.el('span');labels.append(MathRoom.ui.el('span','nav-name',def.title),MathRoom.ui.el('span','nav-desc',def.description));b.append(num,labels);b.addEventListener('click',()=>open(def.id));nav.append(b);buttons.push(b);}
 function open(id){const def=MathRoom.experiments.find(e=>e.id===id)||MathRoom.experiments[0];current?.destroy();for(const b of buttons)b.setAttribute('aria-current',b.dataset.experiment===def.id);current=def.create(host);MathRoom.active=current;MathRoom.activeId=def.id;history.replaceState(null,'','#'+def.id);requestAnimationFrame(()=>current.resize());}
 function frame(now){requestAnimationFrame(frame);const delta=last?Math.min((now-last)/1000,.1):0;last=now;if(!document.hidden)current?.update(delta);}
 let pending;const observer=new ResizeObserver(()=>{clearTimeout(pending);pending=setTimeout(()=>current?.resize(),80);});observer.observe(host);
 open(location.hash.slice(1)||'fluid3d');requestAnimationFrame(frame);
})();
