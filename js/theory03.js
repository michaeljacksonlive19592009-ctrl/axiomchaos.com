(()=>{'use strict';
 const atlas=document.querySelector('.ttx-atlas');if(!atlas)return;
 const button=atlas.querySelector('.ttx-menu-toggle'),sidebar=atlas.querySelector('.ttx-sidebar');
 button?.addEventListener('click',()=>{const open=button.getAttribute('aria-expanded')!=='true';button.setAttribute('aria-expanded',String(open));sidebar.classList.toggle('ttx-open',open)});
 const routeData=document.getElementById('theory-routes');if(!routeData)return;
 const originalURL=location.href;
 const pathKey=url=>url.pathname.replace(/\/index\.html$/,'').replace(/\/$/,'')||'/';
 const allowed=new Set(JSON.parse(routeData.textContent).map(href=>pathKey(new URL(href,originalURL))));
 let activeURL=new URL(originalURL),sequence=0,controller=null;
 const isTheory=url=>url.origin===location.origin&&allowed.has(pathKey(url));
 function closeMobile(){sidebar.classList.remove('ttx-open');button?.setAttribute('aria-expanded','false')}
 function markCurrent(url){
  atlas.querySelectorAll('.ttx-links a,.ttx-topbar nav a').forEach(a=>{
   const current=pathKey(new URL(a.href,originalURL))===pathKey(url);
   if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
 }
 function rebase(root,url){
  root.querySelectorAll('[href],[src]').forEach(el=>{
   for(const attr of ['href','src']){const value=el.getAttribute(attr);if(value&&!/^(?:data:|mailto:|tel:|javascript:)/i.test(value))el.setAttribute(attr,new URL(value,url).href)}
  });
 }
 function scrollReading(url){
  const reading=atlas.querySelector('.ttx-reading');let target=reading;
  if(url.hash){try{const found=document.getElementById(decodeURIComponent(url.hash.slice(1)));if(found&&reading.contains(found))target=found}catch{}}
  const header=document.querySelector('.owner-header');
  window.scrollTo({top:Math.max(0,target.getBoundingClientRect().top+window.scrollY-(header?.getBoundingClientRect().height||0)-20),behavior:'auto'});
 }
 function recordURL(url){
  // Retain the original shell pathname, as in the supplied atlas: its relative global links remain valid.
  const state=new URL(originalURL);state.hash='ttx='+encodeURIComponent(url.pathname+url.search+url.hash);
  history.replaceState(null,'',state.href);
 }
 function syncPageMetadata(parsed,url){
  document.title=parsed.title;
  for(const selector of ['link[rel="canonical"]','meta[name="description"]']){
   const source=parsed.querySelector(selector),target=document.querySelector(selector);if(!source||!target)continue;
   if(source.tagName==='LINK')target.setAttribute('href',new URL(source.getAttribute('href'),url).href);else target.setAttribute('content',source.getAttribute('content')||'');
  }
  parsed.querySelectorAll('link[rel="alternate"][hreflang]').forEach(source=>{
   const target=document.querySelector('link[rel="alternate"][hreflang="'+source.getAttribute('hreflang')+'"]');
   if(target)target.setAttribute('href',new URL(source.getAttribute('href'),url).href);
  });
  const sourceSchema=parsed.querySelector('script[type="application/ld+json"]'),schema=document.querySelector('script[type="application/ld+json"]');if(sourceSchema&&schema)schema.textContent=sourceSchema.textContent;
  const translated=parsed.querySelector('.usa-languages a');
  if(translated)document.querySelectorAll('.usa-languages a').forEach(a=>a.setAttribute('href',new URL(translated.getAttribute('href'),url).href));
 }
 async function openPage(url,{record=true}={}){
  const request=++sequence;controller?.abort();controller=typeof AbortController==='function'?new AbortController():null;
  if(pathKey(url)===pathKey(activeURL)){atlas.removeAttribute('aria-busy');activeURL=url;markCurrent(url);closeMobile();if(record)recordURL(url);scrollReading(url);return}
  atlas.setAttribute('aria-busy','true');
  try{
   const response=await fetch(url.href,{signal:controller?.signal});if(!response.ok)throw Error('Theory page unavailable');
   const parsed=new DOMParser().parseFromString(await response.text(),'text/html');
   const next=parsed.querySelector('.ttx-reading');if(!next)throw Error('Theory page has no reading panel');
   if(request!==sequence)return;
   rebase(next,url);
   // Only replace the reading panel. Native details and sidebar scroll position are preserved.
   atlas.querySelector('.ttx-reading').replaceWith(document.importNode(next,true));
   activeURL=url;syncPageMetadata(parsed,url);markCurrent(url);closeMobile();if(record)recordURL(url);scrollReading(url);
  }catch(error){
   if(request===sequence&&error.name!=='AbortError')location.assign(url.href);
  }finally{if(request===sequence)atlas.removeAttribute('aria-busy')}
 }
 atlas.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest('a[href]');if(!link||!atlas.contains(link)||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
  const url=new URL(link.href,originalURL);if(!isTheory(url))return;
  event.preventDefault();openPage(url);
 });
 function restoreHash(){
  if(!location.hash.startsWith('#ttx='))return;
  try{const url=new URL(decodeURIComponent(location.hash.slice(5)),originalURL);if(isTheory(url))openPage(url,{record:false})}catch{}
 }
 markCurrent(activeURL);restoreHash();window.addEventListener('hashchange',restoreHash);
})();
