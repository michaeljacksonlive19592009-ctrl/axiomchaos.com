(()=>{'use strict';const root=globalThis.document.querySelector('.star-document.star-elon-musk');if(!root)return;root.classList.add('star-enhanced');const host=globalThis.document;const docRoot=new Proxy(host.documentElement,{get(t,k){if(k==='classList')return root.classList;const v=Reflect.get(t,k,t);return typeof v==='function'?v.bind(t):v}});const scoped=new Proxy(host,{get(t,k){if(k==='body')return root;if(k==='documentElement')return docRoot;if(k==='querySelector')return s=>root.querySelector(s);if(k==='querySelectorAll')return s=>root.querySelectorAll(s);if(k==='getElementById')return id=>[...root.querySelectorAll('[id]')].find(x=>x.id===id)||null;const v=Reflect.get(t,k,t);return typeof v==='function'?v.bind(t):v}});try{(function(document){

  /* ====== STARFIELD ====== */
  const canvas = document.getElementById('starfield');
  const ctx = canvas.getContext('2d');
  let stars = [];
  function resize(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.floor((canvas.width * canvas.height) / 4000);
    stars = Array.from({length:count},()=>({
      x:Math.random()*canvas.width,
      y:Math.random()*canvas.height,
      r:Math.random()*1.4+.2,
      a:Math.random(),
      s:Math.random()*.015+.003,
      d:Math.random()>.5?1:-1,
      hue:Math.random()>.85 ? (Math.random()>.5?'gold':'blue') : 'white'
    }));
  }
  resize();
  window.addEventListener('resize',resize);
  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    stars.forEach(s=>{
      s.a += s.s*s.d;
      if(s.a>=1){s.a=1;s.d=-1}
      if(s.a<=.1){s.a=.1;s.d=1}
      let color = s.hue==='gold' ? `rgba(245,217,138,${s.a})`
                : s.hue==='blue' ? `rgba(122,184,255,${s.a})`
                : `rgba(255,255,255,${s.a})`;
      ctx.beginPath();
      ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
      ctx.fillStyle = color;
      ctx.shadowBlur = s.r*4;
      ctx.shadowColor = color;
      ctx.fill();
    });
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)requestAnimationFrame(draw);
  }
  draw();

  /* ====== TYPED TEXT ====== */
  const phrases = [
    'architect of tomorrow',
    'engineer of the impossible',
    'the man who makes rockets reusable',
    'a bridge between biology and silicon',
    'creator of an interplanetary civilisation'
  ];
  const typed = document.getElementById('typed');
  let pi=0, ci=0, deleting=false;
  function type(){
    const current = phrases[pi];
    if(!deleting){
      typed.textContent = current.slice(0,++ci);
      if(ci===current.length){deleting=true;setTimeout(type,2200);return}
    } else {
      typed.textContent = current.slice(0,--ci);
      if(ci===0){deleting=false;pi=(pi+1)%phrases.length}
    }
    setTimeout(type, deleting?35:75);
  }
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){typed.textContent=phrases[0]}else{setTimeout(type,1500)}

  /* ====== COUNTER ====== */
  function animateCounter(el){
    const target = parseFloat(el.dataset.target || el.closest('[data-target]')?.dataset.target || el.textContent);if(!Number.isFinite(target))return;
    const duration = 2000;
    const start = performance.now();
    function step(now){
      const p = Math.min((now-start)/duration,1);
      const eased = 1-Math.pow(1-p,3);
      el.textContent = Math.floor(target*eased);
      if(p<1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }

  /* ====== REVEAL ====== */
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.classList.add('in');
        const counter = e.target.querySelector('.counter');
        if(counter && !counter.dataset.done){
          counter.dataset.done='1';
          animateCounter(counter);
        }
        io.unobserve(e.target);
      }
    });
  },{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

  /* Timeline items */
  const tio = new IntersectionObserver((entries)=>{
    entries.forEach((e,i)=>{
      if(e.isIntersecting){
        setTimeout(()=>e.target.classList.add('in'), i*80);
        tio.unobserve(e.target);
      }
    });
  },{threshold:.1});
  document.querySelectorAll('.tl-item').forEach(el=>tio.observe(el));

  /* ====== 3D TILT ON COMPANIES ====== */
  document.querySelectorAll('.company').forEach(card=>{
    card.addEventListener('mousemove',e=>{
      const r = card.getBoundingClientRect();
      const x = (e.clientX-r.left)/r.width - .5;
      const y = (e.clientY-r.top)/r.height - .5;
      card.style.transform = `translateY(-8px) rotateX(${-y*6}deg) rotateY(${x*6}deg)`;
    });
    card.addEventListener('mouseleave',()=>{
      card.style.transform = '';
    });
  });

  /* ====== PARALLAX NEBULA ====== */
  const nebula = document.querySelector('.nebula');
  window.addEventListener('scroll',()=>{
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    const y = window.scrollY;
    nebula.style.transform = `translate(${Math.sin(y*.002)*30}px, ${y*.1}px)`;
  });

})(scoped);}catch(error){root.classList.add('star-static');console.error('STARS enhancement unavailable',error);}})();