/* Review mode. Open the page with ?review at the end of the address (e.g. index.html?review).
   Click anything to leave a comment. "Copy all" puts the list on your clipboard to paste into chat.
   Comments stay in this browser only. Remove the script tag from index.html before the site goes public. */
(function(){
 if(!/[?&]review\b/.test(location.search)) return;
 var KEY='eshoonya-review-'+location.pathname.split('/').pop();
 var notes=[]; try{notes=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(notes))}catch(e){}}

 var css=document.createElement('style');
 css.textContent=
 '.rv-hover{outline:2px dashed #12A3CC!important;outline-offset:3px!important;cursor:crosshair!important}'+
 '.rv-has{outline:2px solid #5CC6DD!important;outline-offset:3px!important}'+
 '#rv-bar{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:99999;background:#070B22;color:#F2FAFB;border:1px solid #12A3CC;border-radius:999px;padding:10px 12px 10px 20px;display:flex;gap:10px;align-items:center;font:500 14px DM Sans,Arial,sans-serif;box-shadow:0 8px 30px rgba(7,11,34,.45)}'+
 '#rv-bar button{font:500 14px DM Sans,Arial,sans-serif;border:0;border-radius:999px;padding:10px 16px;cursor:pointer;background:#12A3CC;color:#070B22}'+
 '#rv-bar button.g{background:transparent;color:#B2E3EC;border:1px solid #163A74}'+
 '#rv-pop{position:absolute;z-index:99999;width:320px;max-width:calc(100vw - 24px);background:#fff;border:1px solid #12A3CC;border-radius:16px;padding:14px;box-shadow:0 12px 40px rgba(7,11,34,.35);font:400 14px DM Sans,Arial,sans-serif;color:#0D1537}'+
 '#rv-pop b{display:block;font-size:12px;letter-spacing:.06em;color:#1459A0;margin-bottom:8px}'+
 '#rv-pop textarea{width:100%;height:92px;border:1px solid #B2E3EC;border-radius:10px;padding:10px;font:400 15px DM Sans,Arial,sans-serif;color:#0D1537;resize:vertical}'+
 '#rv-pop .row{display:flex;gap:8px;margin-top:10px;justify-content:flex-end}'+
 '#rv-pop button{font:500 14px DM Sans,Arial,sans-serif;border:0;border-radius:999px;padding:9px 16px;cursor:pointer;background:#131E4E;color:#F2FAFB}'+
 '#rv-pop button.g{background:#DFF3F6;color:#163A74}'+
 '.rv-badge{position:absolute;z-index:99998;min-width:24px;height:24px;border-radius:12px;background:#12A3CC;color:#070B22;font:700 12px DM Sans,Arial,sans-serif;display:flex;align-items:center;justify-content:center;padding:0 6px;cursor:pointer}';
 document.head.appendChild(css);

 var bar=document.createElement('div'); bar.id='rv-bar';
 bar.innerHTML='<span id="rv-count"></span><button id="rv-copy">Copy all</button><button class="g" id="rv-clear">Clear</button><button class="g" id="rv-exit">Exit</button>';
 document.body.appendChild(bar);
 var pop=null, hov=null, cur=null;

 function ui(el){return el.closest&&(el.closest('#rv-bar')||el.closest('#rv-pop')||el.closest('.rv-badge'))}
 var SEL='h1,h2,h3,p,li,summary,a,button,img,input,label,.chip,.link,.card,.pill,.tag,.base,.embed,.panel,.portrait,section,footer,header';
 function pick(t){return t.closest(SEL)}
 function label(el){
  var sec=el.closest('section,footer,header'); var s=sec?(sec.id||sec.className.split(' ')[0]||sec.tagName.toLowerCase()):'page';
  if(el.closest('header'))s='nav'; if(el.closest('footer'))s='footer';
  var txt=(el.getAttribute('alt')||el.innerText||el.value||'').replace(/\s+/g,' ').trim().slice(0,70);
  return {section:s,tag:el.tagName.toLowerCase(),text:txt};
 }
 function path(el){var p=[];while(el&&el!==document.body){var i=1,s=el;while((s=s.previousElementSibling))i++;p.unshift(el.tagName+':'+i);el=el.parentElement}return p.join('>')}
 function update(){
  document.getElementById('rv-count').textContent='Review mode: '+notes.length+' comment'+(notes.length===1?'':'s')+', click anything';
  document.querySelectorAll('.rv-badge').forEach(function(b){b.remove()});
  document.querySelectorAll('.rv-has').forEach(function(e){e.classList.remove('rv-has')});
  notes.forEach(function(n,i){
   var el=document.querySelector(cssPath(n.path)); if(!el)return; el.classList.add('rv-has');
   var r=el.getBoundingClientRect(); var b=document.createElement('div'); b.className='rv-badge'; b.textContent=i+1;
   b.style.left=(r.left+scrollX-8)+'px'; b.style.top=(r.top+scrollY-12)+'px';
   b.onclick=function(ev){ev.stopPropagation();open(el)}; document.body.appendChild(b);
  });
 }
 function cssPath(p){return 'body>'+p.split('>').map(function(x){var a=x.split(':');return a[0].toLowerCase()+':nth-child('+a[1]+')'}).join('>')}
 function close(){if(pop){pop.remove();pop=null;cur=null}}
 function open(el){
  close(); cur=el; var pth=path(el); var ex=notes.filter(function(n){return n.path===pth})[0]; var l=label(el);
  pop=document.createElement('div'); pop.id='rv-pop';
  pop.innerHTML='<b>'+l.section.toUpperCase()+' > '+l.tag+(l.text?' > '+l.text.slice(0,32).replace(/</g,'&lt;'):'')+'</b><textarea placeholder="What should change here?"></textarea><div class="row">'+(ex?'<button class="g" data-a="del">Delete</button>':'')+'<button class="g" data-a="x">Cancel</button><button data-a="ok">Save</button></div>';
  document.body.appendChild(pop);
  var r=el.getBoundingClientRect(); var top=r.bottom+scrollY+10, left=Math.min(Math.max(12,r.left+scrollX),scrollX+innerWidth-336);
  if(r.bottom>innerHeight-220) top=Math.max(scrollY+12,r.top+scrollY-210);
  pop.style.top=top+'px'; pop.style.left=left+'px';
  var ta=pop.querySelector('textarea'); ta.value=ex?ex.comment:''; ta.focus();
  pop.onclick=function(ev){var a=ev.target.getAttribute&&ev.target.getAttribute('data-a'); if(!a)return;
   if(a==='x')return close();
   notes=notes.filter(function(n){return n.path!==pth});
   if(a==='ok'&&ta.value.trim()) notes.push({path:pth,section:l.section,tag:l.tag,text:l.text,comment:ta.value.trim()});
   save(); close(); update();};
 }
 document.addEventListener('mouseover',function(e){if(ui(e.target))return; var t=pick(e.target); if(hov)hov.classList.remove('rv-hover'); hov=t; if(t)t.classList.add('rv-hover')},true);
 document.addEventListener('click',function(e){
  if(ui(e.target))return;
  if(pop&&!pop.contains(e.target)){}
  var t=pick(e.target); if(!t)return; e.preventDefault(); e.stopPropagation(); open(t);
 },true);
 document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
 window.addEventListener('resize',update);
 document.getElementById('rv-copy').onclick=function(){
  if(!notes.length){this.textContent='Nothing yet';var b=this;setTimeout(function(){b.textContent='Copy all'},1400);return}
  var out='Site review comments ('+notes.length+')\n\n'+notes.map(function(n,i){return (i+1)+'. ['+n.section+' > '+n.tag+'] "'+n.text+'"\n   Change: '+n.comment}).join('\n\n');
  var done=function(){var b=document.getElementById('rv-copy');b.textContent='Copied';setTimeout(function(){b.textContent='Copy all'},1400)};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(out).then(done,function(){fb(out);done()})}else{fb(out);done()}
 };
 function fb(t){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove()}
 document.getElementById('rv-clear').onclick=function(){if(notes.length&&confirm('Delete all '+notes.length+' comments?')){notes=[];save();update()}};
 document.getElementById('rv-exit').onclick=function(){location.href=location.pathname};
 document.querySelectorAll('.reveal').forEach(function(e){e.classList.add('in')});
 update();
})();
