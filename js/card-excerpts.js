(function(global){'use strict';
 function fitWords(words,measure,continued=false){
  const text=count=>count?words.slice(0,count).join(' ')+(count<words.length||continued?'…':''):'';
  let low=0,high=Math.min(32,words.length);
  // Bound the search near the visible capacity, even for very long publications.
  while(high>low&&measure(text(high))){low=high;if(low===words.length)return{text:text(low),count:low};high=Math.min(words.length,high*2);}
  while(low<high){const mid=Math.ceil((low+high)/2);if(measure(text(mid)))low=mid;else high=mid-1;}
  return {text:text(low),count:low};
 }
 function fitSlot(slot){
  const output=slot.querySelector('[data-excerpt-text]'),source=slot.querySelector('[data-excerpt-source]');
  if(!output||!source)return;
  const bounds=slot.getBoundingClientRect();
  // Pagination, collapsed blocks and not-yet-laid-out frames must retain their fallback.
  if(bounds.width<=0||bounds.height<=0)return;
  const entry=global.USACardExcerptSources?.[source.dataset?.excerptKey];
  const words=(entry?.text||source.content.textContent).trim().split(/\s+/u).filter(Boolean);
  const continued=entry?Boolean(entry.continued):slot.hasAttribute('data-excerpt-continued');
  output.style.maxHeight='none';
  const result=fitWords(words,text=>{output.textContent=text;return output.getBoundingClientRect().height<=bounds.height+.25;},continued);
  output.textContent=result.text;output.style.maxHeight='';
  return result;
 }
 const api={fitWords,fitSlot};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 if(!global.document)return;
 if(global.USACardExcerpts){global.USACardExcerpts.refresh();return;}
 const slots=new Set();let queued=false;
 function refresh(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;slots.forEach(slot=>{if(slot.isConnected)fitSlot(slot);else slots.delete(slot);});});}}
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(refresh):null;
 function register(root){
  const found=[...(root.matches?.('[data-fit-excerpt]')?[root]:[]),...root.querySelectorAll('[data-fit-excerpt]')];
  for(const slot of found)if(!slots.has(slot)){slots.add(slot);observer?.observe(slot);}
 }
 register(document);global.USACardExcerpts={...api,refresh};
 if(typeof MutationObserver==='function')new MutationObserver(records=>{
  let changed=false;
  for(const record of records){
   if(record.type==='attributes'){changed=true;continue;}
   for(const node of record.addedNodes)if(node.nodeType===1&&(node.matches?.('[data-fit-excerpt]')||node.querySelector?.('[data-fit-excerpt]'))){register(node);changed=true;}
  }
  if(changed)refresh();
 }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open']});
 for(const event of ['resize','pageshow'])global.addEventListener(event,refresh,{passive:true});
 document.addEventListener('load',event=>{if(event.target.tagName==='IMG')refresh();},true);
 document.addEventListener('visibilitychange',refresh);
 document.fonts?.ready.then(refresh);document.fonts?.addEventListener?.('loadingdone',refresh);
 refresh();
})(globalThis);
