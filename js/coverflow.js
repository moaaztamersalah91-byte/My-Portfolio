/* Coverflow: one centered main card, dimmed cards on both sides.
   Wheel / swipe / arrows flip cards instead of scrolling the page;
   at the first / last card the page scrolls normally again. */
(function(){
  ['featuredGrid','projectGrid'].forEach(id=>{const g=document.getElementById(id);if(g)init(g)});
  function init(grid){
    const wrap=document.createElement('div');wrap.className='cf';
    grid.parentNode.insertBefore(wrap,grid);wrap.appendChild(grid);
    grid.classList.add('cf-track');
    const ctrl=document.createElement('div');ctrl.className='cf-controls';
    ctrl.innerHTML='<button type="button" class="cf-btn" data-d="-1" aria-label="Previous">←</button><span class="cf-count" aria-live="polite"></span><button type="button" class="cf-btn" data-d="1" aria-label="Next">→</button>';
    wrap.appendChild(ctrl);
    const prev=ctrl.children[0],next=ctrl.children[2],count=ctrl.children[1];
    let i=0,n=0,lastN=-1,lock=0,lastStep=0,tx=0,ty=0,snapped=false,released=false,snapUntil=0;
    const cards=()=>[...grid.querySelectorAll('.project-card')];
    const dirSign=()=>document.documentElement.dir==='rtl'?-1:1;
    function render(){
      const cs=cards();n=cs.length;
      if(n!==lastN){i=0;lastN=n}
      i=Math.max(0,Math.min(i,Math.max(n-1,0)));
      wrap.style.setProperty('--cfd',dirSign());
      wrap.hidden=false;ctrl.style.display=n?'':'none';
      cs.forEach((c,k)=>{
        const o=k-i;
        c.style.setProperty('--o',o);c.style.setProperty('--ao',Math.abs(o));
        c.classList.toggle('is-active',o===0);c.classList.toggle('cf-far',Math.abs(o)>3);
        c.querySelectorAll('img').forEach(im=>{im.loading='eager';im.decoding='async'});
        c.setAttribute('aria-hidden',o===0?'false':'true');
        c.querySelectorAll('a').forEach(a=>a.tabIndex=o===0?0:-1);
      });
      count.textContent=n?String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0'):'';
      prev.disabled=i<=0;next.disabled=i>=n-1;
    }
    function go(d){const t=Math.max(0,Math.min(i+d,n-1));if(t!==i){i=t;render()}}
    const HEADER=72;
    function center(){const r=wrap.getBoundingClientRect();return r.top+r.height/2}
    function target(){return HEADER+(innerHeight-HEADER)/2}
    function inZone(){
      const r=wrap.getBoundingClientRect(),vh=innerHeight,c=center();
      return r.height>0&&c>vh*.12&&c<vh*.88;
    }
    new MutationObserver(render).observe(grid,{childList:true});
    new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['dir']});
    ctrl.addEventListener('click',e=>{const b=e.target.closest('.cf-btn');if(b)go(+b.dataset.d)});
    grid.addEventListener('click',e=>{
      const c=e.target.closest('.project-card');if(!c)return;
      const k=cards().indexOf(c);
      if(k!==i){e.preventDefault();e.stopPropagation();i=k;render()}
    },true);
    addEventListener('wheel',e=>{
      if(e.ctrlKey||!n)return;
      if(!inZone()){snapped=released=false;return}
      const now=Date.now();
      if(released)return;
      /* 1) bring the cards to the middle of the screen first */
      if(!snapped){
        e.preventDefault();
        snapped=true;snapUntil=now+650;
        scrollTo({top:scrollY+(center()-target()),behavior:'smooth'});
        return;
      }
      if(now<snapUntil){e.preventDefault();return}
      /* 2) then flip cards with the wheel */
      const horiz=Math.abs(e.deltaX)>Math.abs(e.deltaY);
      const dy=horiz?e.deltaX*dirSign():e.deltaY;
      if(Math.abs(dy)<2)return;
      const dir=Math.sign(dy);
      const can=(dir>0&&i<n-1)||(dir<0&&i>0);
      if(can){
        e.preventDefault();
        if(now-lock<600)return;
        lock=now;lastStep=now;go(dir);
      }else if(now-lastStep<650){e.preventDefault()}   /* swallow trackpad inertia */
      else{released=true}                               /* first/last card: let the page scroll on */
    },{passive:false});
    addEventListener('keydown',e=>{
      if(!n||!inZone()||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
      if(e.key==='ArrowRight'){e.preventDefault();go(dirSign())}
      else if(e.key==='ArrowLeft'){e.preventDefault();go(-dirSign())}
    });
    grid.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
    grid.addEventListener('touchend',e=>{
      const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;
      if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.2)go((dx<0?1:-1)*dirSign());
    },{passive:true});
    render();
  }
})();
