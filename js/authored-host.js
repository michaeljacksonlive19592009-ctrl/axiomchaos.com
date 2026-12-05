(()=>{'use strict';const targetOrigin=location.protocol==='file:'?'*':location.origin;const frames=[...document.querySelectorAll('iframe[data-axiom-chrome]')],spacers=new Map(),overlays=new WeakSet();window.addEventListener('message',event=>{if(!(event.origin===location.origin||(location.protocol==='file:'&&['null','file://'].includes(event.origin)))||!event.data)return;const frame=frames.find(x=>x.contentWindow===event.source);if(!frame)return;if(event.data.protocol==='axiom-scroll-v1'){const dy=Number(event.data.deltaY);if(Number.isFinite(dy)&&Math.abs(dy)<=100000)window.scrollBy({top:dy,left:0,behavior:'instant'});return;}if(event.data.protocol!=='axiom-chrome-v1')return;const base=Number(event.data.height);if(!Number.isFinite(base)||base<0)return;if(event.data.overlay){overlays.add(frame);if(!spacers.has(frame)){const spacer=document.createElement('div');spacer.setAttribute('data-axiom-chrome-spacer','');spacer.style.cssText='all:initial!important;display:block!important;height:'+frame.getBoundingClientRect().height+'px!important;';frame.before(spacer);spacers.set(frame,spacer)}for(const [key,value]of Object.entries({position:'fixed',top:'0',left:'0','z-index':'2147483000',height:innerHeight+'px','block-size':innerHeight+'px'}))frame.style.setProperty(key,value,'important')}else{overlays.delete(frame);spacers.get(frame)?.remove();spacers.delete(frame);frame.style.setProperty('position','relative','important');frame.style.removeProperty('top');frame.style.removeProperty('left');frame.style.setProperty('z-index',frame.dataset.axiomChrome==='header'?'100000':'1','important');frame.style.setProperty('height',Math.ceil(Math.max(1,base))+'px','important');frame.style.setProperty('block-size',Math.ceil(Math.max(1,base))+'px','important')}});frames.forEach(frame=>{
// Do not reset height/block-size through the broad `all:initial!important` shorthand.
frame.style.removeProperty('all');
for(const [key,value]of Object.entries({display:'block',width:'100%',border:'0','box-sizing':'border-box','max-height':'none'}))frame.style.setProperty(key,value,'important');
const watched=new WeakSet();
function measureDirect(){
 if(overlays.has(frame))return;
 try{
  const doc=frame.contentDocument;if(!doc?.body)return;
  const footer=frame.dataset.axiomChrome==='footer';
  const visible=doc.querySelector(footer?'.owner-footer':'.owner-header');
  if(!visible)return;
  const passport=doc.querySelector('.publisher-passport');
  const height=Math.ceil(Math.max(visible.getBoundingClientRect().bottom,passport?.getBoundingClientRect().bottom||0)+(doc.defaultView?.scrollY||0)+2);
  if(Number.isFinite(height)&&height>2){frame.style.setProperty('height',height+'px','important');frame.style.setProperty('block-size',height+'px','important');}
  if(!watched.has(doc)){
   watched.add(doc);
   if(typeof ResizeObserver!=='undefined')new ResizeObserver(measureDirect).observe(doc.body);
   doc.addEventListener('load',measureDirect,true);doc.fonts?.ready.then(measureDirect);
   window.addEventListener('resize',measureDirect);
  }
 }catch(_){/* file:// can deny direct access; the message bridge remains active. */}
}
const handshake=()=>frame.contentWindow.postMessage({protocol:'axiom-host-v1',viewport:innerHeight},targetOrigin);frame.addEventListener('load',()=>{handshake();measureDirect();});handshake();measureDirect();});})();
