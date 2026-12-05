(()=>{'use strict';const targetOrigin=location.protocol==='file:'?'*':location.origin;let last='',scheduled=false;function measure(){scheduled=false;const body=document.body,part=body.dataset.axiomChromePart,visible=body.querySelector(part==='header'?'.owner-header':'.owner-footer'),passport=body.querySelector('.publisher-passport');const open=Boolean(body.querySelector('dialog[open],details[data-menu][open]'));let height=Math.max(visible?.getBoundingClientRect().bottom||0,passport?.getBoundingClientRect().bottom||0)+scrollY;const state=JSON.stringify({protocol:'axiom-chrome-v1',height:Math.ceil(height+2),overlay:open});if(state!==last){last=state;parent.postMessage(JSON.parse(state),targetOrigin)}}function request(){if(!scheduled){scheduled=true;requestAnimationFrame(measure)}}if(typeof ResizeObserver!=='undefined')new ResizeObserver(request).observe(document.body);new MutationObserver(request).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open','class'],childList:true});window.addEventListener('resize',request);window.addEventListener('load',request);document.addEventListener?.('load',request,true);window.addEventListener('message',e=>{if((e.origin===location.origin||(location.protocol==='file:'&&['null','file://'].includes(e.origin)))&&e.source===parent&&e.data?.protocol==='axiom-host-v1'){last='';request()}});document.fonts?.ready.then(request);request();
// Some desktop browsers retain wheel input in a non-scrolling embedded document.
// Keep native touch scrolling and nested menus; bridge only otherwise unused wheel input.
window.addEventListener('wheel',event=>{
 if(event.ctrlKey||!event.cancelable||Math.abs(event.deltaX||0)>Math.abs(event.deltaY||0))return;
 if(document.body.querySelector('dialog[open],details[data-menu][open]'))return;
 let node=event.target;
 while(node&&node!==document.body&&node!==document.documentElement){
  if(node.nodeType===1){const overflow=getComputedStyle(node).overflowY;
   if(/^(auto|scroll)$/.test(overflow)&&node.scrollHeight>node.clientHeight+1&&((event.deltaY>0&&node.scrollTop+node.clientHeight<node.scrollHeight-1)||(event.deltaY<0&&node.scrollTop>0)))return;
  }
  node=node.parentElement;
 }
 const unit=event.deltaMode===1?16:event.deltaMode===2?window.innerHeight:1;
 const deltaY=event.deltaY*unit;if(!Number.isFinite(deltaY)||!deltaY)return;
 event.preventDefault();parent.postMessage({protocol:'axiom-scroll-v1',deltaY},targetOrigin);
},{passive:false});
})();
