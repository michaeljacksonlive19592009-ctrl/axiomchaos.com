(()=>{'use strict';const root=globalThis.document.querySelector('.star-document.star-prince');if(!root)return;root.classList.add('star-enhanced');const host=globalThis.document;const docRoot=new Proxy(host.documentElement,{get(t,k){if(k==='classList')return root.classList;const v=Reflect.get(t,k,t);return typeof v==='function'?v.bind(t):v}});const scoped=new Proxy(host,{get(t,k){if(k==='body')return root;if(k==='documentElement')return docRoot;if(k==='querySelector')return s=>root.querySelector(s);if(k==='querySelectorAll')return s=>root.querySelectorAll(s);if(k==='getElementById')return id=>[...root.querySelectorAll('[id]')].find(x=>x.id===id)||null;const v=Reflect.get(t,k,t);return typeof v==='function'?v.bind(t):v}});try{(function(document){

  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}
    });
  },{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

})(scoped);}catch(error){root.classList.add('star-static');console.error('STARS enhancement unavailable',error);}})();