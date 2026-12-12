/* Keep ordinary directory URLs online and direct index files for file:// preview. */
(()=>{'use strict';if(location.protocol!=='file:')return;
document.addEventListener('click',event=>{const link=(event.composedPath?.()||[event.target]).find(el=>el.matches?.('a[href]'));if(!link)return;const url=new URL(link.href,document.baseURI);if(url.protocol==='file:'&&url.pathname.endsWith('/')){url.pathname+='index.html';link.href=url.href;}},true);
})();
