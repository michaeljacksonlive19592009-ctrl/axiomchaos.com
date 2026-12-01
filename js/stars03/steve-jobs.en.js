(()=>{'use strict';const root=globalThis.document.querySelector('.star-document.star-steve-jobs');if(!root)return;root.classList.add('star-enhanced');const host=globalThis.document;const docRoot=new Proxy(host.documentElement,{get(t,k){if(k==='classList')return root.classList;const v=Reflect.get(t,k,t);return typeof v==='function'?v.bind(t):v}});const scoped=new Proxy(host,{get(t,k){if(k==='body')return root;if(k==='documentElement')return docRoot;if(k==='querySelector')return s=>root.querySelector(s);if(k==='querySelectorAll')return s=>root.querySelectorAll(s);if(k==='getElementById')return id=>[...root.querySelectorAll('[id]')].find(x=>x.id===id)||null;const v=Reflect.get(t,k,t);return typeof v==='function'?v.bind(t):v}});try{(function(document){

(function(){
  /* флаг: JS работает — только теперь включаем reveal-анимации */
  document.documentElement.classList.add('js');

  var els = [].slice.call(document.querySelectorAll('.reveal'));

  /* показываем всё, что уже в кадре, сразу — иначе на iOS первый экран «мигает» */
  function showNow(el){ el.classList.add('in'); }

  function inView(el){
    var r = el.getBoundingClientRect();
    return r.top < window.innerHeight - 40 && r.bottom > 0;
  }

  els.forEach(function(el){ if(inView(el)) showNow(el); });

  var pending = els.filter(function(el){ return !el.classList.contains('in'); });

  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ showNow(e.target); io.unobserve(e.target); }
      });
    },{threshold:.08,rootMargin:'0px 0px -30px 0px'});
    pending.forEach(function(el){ io.observe(el); });
    /* страховка для iOS: через 3 с показываем всё, что в кадре, даже если observer промолчал */
    setTimeout(function(){
      pending.forEach(function(el){ if(!el.classList.contains('in') && inView(el)) showNow(el); });
    },3000);
  } else {
    pending.forEach(showNow); /* старые браузеры: показываем всё */
  }

  /* ===== TYPED TEXT ===== */
  var phrases = [
    'the visionary who made technology an art',
    'the man who reinvented six industries',
    'the leader who brought Apple back from the brink',
    'a Zen Buddhist in a black turtleneck',
    'founder of the most valuable company in history'
  ];
  var typed = document.getElementById('typed');
  if(typed){
    typed.innerHTML = '<b></b>';
    var target = typed.firstChild;
    var pi=0, ci=0, deleting=false;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce){ target.textContent = phrases[0]; }
    else{
      (function type(){
        var cur = phrases[pi];
        if(!deleting){
          target.textContent = cur.slice(0,++ci);
          if(ci===cur.length){deleting=true;setTimeout(type,2400);return}
        } else {
          target.textContent = cur.slice(0,--ci);
          if(ci===0){deleting=false;pi=(pi+1)%phrases.length}
        }
        setTimeout(type, deleting?30:70);
      })();
    }
  }

  /* никаких параллаксов и 3D-трансформаций — они и были источником лагов на iPhone */
})();

})(scoped);}catch(error){root.classList.add('star-static');console.error('STARS enhancement unavailable',error);}})();