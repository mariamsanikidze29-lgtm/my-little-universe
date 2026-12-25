/* A ✕ button on every window that opens */
(function(){
function add(box,cls,fn){const b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label','Close');b.textContent='✕';if(fn)b.addEventListener('click',fn);box.prepend(b);return b}
function scan(){
 document.querySelectorAll('dialog[open]').forEach(d=>{if(d.querySelector('.xclose,.mxx'))return;
  const b=add(d,'xclose',e=>{e.preventDefault();d.close()});
  if(document.activeElement===b)(d.querySelector('input:not([type=file]):not([type=hidden]),textarea,select')||d.querySelector('button:not(.xclose)'))?.focus()});
 const m=document.querySelector('#lang .lang-menu');if(m&&!m.querySelector('.xlang'))add(m,'xlang')}
new MutationObserver(scan).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});scan();
})();
