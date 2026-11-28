const article=document.querySelector('.article-body');
if(article){
 for(const table of article.querySelectorAll('table')){if(table.parentElement.classList.contains('table-wrap'))continue;const wrap=document.createElement('div');wrap.className='table-wrap';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Scrollable comparison table');table.before(wrap);wrap.append(table)}
 for(const node of article.querySelectorAll('blockquote,pre')){if(node.closest('.prompt-box')?.querySelector('.copy-for'))continue;const text=node.innerText.trim();const button=document.createElement('button');button.type='button';button.className='copy-prompt';button.textContent=node.tagName==='PRE'?'复制代码':'复制提示词';const original=button.textContent;button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(text);button.textContent='已复制 ✓'}catch{button.textContent='选择文本以复制'}setTimeout(()=>button.textContent=original,1800)});node.append(button)}
}
const progress=document.querySelector('.reading-progress');if(progress){function update(){const length=document.documentElement.scrollHeight-innerHeight;progress.style.width=(length>0?Math.max(0,Math.min(100,scrollY/length*100)):0)+'%'}addEventListener('scroll',update,{passive:true});update()}
// Hub groups with a "Show all N guides" button: collapsed to the first cards once the script runs (no script, no collapse).
const hubGroups=[...document.querySelectorAll('.hub-group[data-collapse]')];
for(const g of hubGroups){const b=g.querySelector('.hub-more');if(!b)continue;g.classList.add('is-collapsed');b.hidden=false;b.addEventListener('click',()=>{g.classList.remove('is-collapsed');g.dataset.open='1';b.hidden=true})}
const search=document.querySelector('#guide-search');if(search){let category='all';const cards=[...document.querySelectorAll('#guide-grid .guide-card')],buttons=[...document.querySelectorAll('[data-filter]')];function filter(){const query=search.value.toLowerCase().trim();let count=0;for(const card of cards){const match=(category==='all'||card.dataset.category===category)&&card.dataset.search.includes(query);card.hidden=!match;if(match)count++}document.querySelector('.search-status').textContent=count+' guide'+(count===1?'':'s');document.querySelector('.empty-results').hidden=count>0;for(const g of hubGroups){const open=query||category!=='all'||g.dataset.open;g.classList.toggle('is-collapsed',!open);const b=g.querySelector('.hub-more');if(b)b.hidden=!!open}}search.addEventListener('input',filter);for(const button of buttons)button.addEventListener('click',()=>{category=button.dataset.filter;for(const b of buttons){const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))}filter()})}

// Keep category headings out of empty filtered groups.
const libraryGrid=document.querySelector('#guide-grid');
if(libraryGrid){const syncGroups=()=>{for(const group of libraryGrid.querySelectorAll('.hub-group')){const hide=![...group.querySelectorAll('.guide-card')].some(card=>!card.hidden);if(group.hidden!==hide)group.hidden=hide}};new MutationObserver(syncGroups).observe(libraryGrid,{subtree:true,attributes:true,attributeFilter:['hidden']});}
for(const b of document.querySelectorAll('.tt-play')){b.addEventListener('click',()=>{const id=b.dataset.id;if(!/^\d+$/.test(id))return;const f=document.createElement('iframe');f.src='https://www.tiktok.com/player/v1/'+id+'?description=1&music_info=1&autoplay=1';f.title=b.getAttribute('aria-label')||'TikTok video';f.allow='autoplay; fullscreen; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.loading='lazy';b.replaceWith(f)},{once:true})}

const track=(name,params)=>{try{window.gtag&&gtag('event',name,params)}catch{}};
for(const a of document.querySelectorAll('[data-cta]')){a.addEventListener('click',()=>track('cta_click',{where:a.dataset.cta,page:location.pathname}))}
// citable statistics and infographic embeds: copy buttons
function tokCopy(btn,text,label){const done=()=>{btn.classList.add('done');const t=btn.textContent;btn.textContent='已复制';setTimeout(()=>{btn.textContent=t;btn.classList.remove('done')},1600)};
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,()=>{})}
 track(label,{page:location.pathname})}
// F-13: setup pages copy the prompt for the reader's own AI
for(const b of document.querySelectorAll('.copy-for'))b.addEventListener('click',()=>tokCopy(b,b.dataset.copy,'connect_prompt_copied'));
for(const b of document.querySelectorAll('.cite-btn'))b.addEventListener('click',()=>tokCopy(b,b.dataset.cite,'stat_cited'));
for(const b of document.querySelectorAll('.copy-embed'))b.addEventListener('click',()=>{const ta=b.closest('.embed-box').querySelector('textarea');ta.select();tokCopy(b,ta.value,'infographic_embed_copied')});
// Wide tables and charts on phones: when a scroll box is wider than the screen, mark it so CSS shows a fade edge and a "Swipe" hint.
(()=>{const sel='.ls-table-wrap,.table-wrap,.pg-tablewrap,figure.ls-card,.article-body figure,.ls-chart,.sa-figure,main pre';
 // The hint sits above the box the reader sees: a framed scroller (a bordered parent that clips) gets it outside the frame. Code blocks get the fade only.
 const frame=el=>{const p=el.parentElement;return p&&p.children.length===1&&getComputedStyle(p).overflow==='hidden'&&parseFloat(getComputedStyle(p).borderTopWidth)>0?p:el};
 const mark=()=>{for(const el of document.querySelectorAll(sel)){const over=el.scrollWidth>el.clientWidth+8&&getComputedStyle(el).overflowX!=='visible';el.classList.toggle('tc-scrolls',over);if(el._tcHint)el._tcHint.hidden=!over;
  if(over&&!el.dataset.tcHint){el.dataset.tcHint='1';let h=null;const f=frame(el),near=[f.previousElementSibling,f.nextElementSibling].some(x=>x&&/swipe|scroll sideways/i.test(x.textContent||''));if(el.tagName!=='PRE'&&!near){h=document.createElement('span');h.className='tc-swipe';h.setAttribute('aria-hidden','true');h.textContent='Swipe to see more →';f.before(h);el._tcHint=h}
   el.addEventListener('scroll',()=>{const end=el.scrollLeft+el.clientWidth>=el.scrollWidth-8;el.classList.toggle('tc-scrolled',end);h?.classList.toggle('tc-scrolled',end)},{passive:true})}}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mark);else mark();
 let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(mark,200)});addEventListener('load',mark);
 // charts drawn later by tool modules
 if('MutationObserver' in window){let q;new MutationObserver(()=>{clearTimeout(q);q=setTimeout(mark,250)}).observe(document.querySelector('main')||document.body,{childList:true,subtree:true})}})();

// The page's own call to action, floated (owner, 27 Oct 2026: "floaty... cleanly and elegantly"). The page marks its
// one contextual button with data-float-cta (the guide hero ask, or a free tool's next step). Once the visitor has
// scrolled past it, a slim pill keeps it in reach; it steps aside while the original or the closing screen is on
// screen, and its close keeps it away for the rest of the visit. The pill reads the original's link at click time,
// so a tool's link with the visitor's input filled in (tools.js syncChat) is the one that opens. data-float-href
// sends the pill somewhere else (the /connect/ pages: the hero tries the question in chat, the pill connects your AI).
(()=>{
 const src=document.querySelector('a[data-float-cta]');
 if(!src||!('IntersectionObserver' in window))return;
 try{if(sessionStorage.getItem('tc_float_off'))return}catch{}
 const bar=document.createElement('div');bar.className='tc-float';bar.setAttribute('role','region');bar.setAttribute('aria-label','Next step');bar.inert=true;
 const text=document.createElement('span');text.className='tc-float-t';text.textContent=src.dataset.floatCta;
 const go=document.createElement('a');go.className='tc-btn';go.dataset.cta=(src.dataset.cta||'cta')+'-float';const dest=()=>src.dataset.floatHref||src.href;go.href=dest();
 go.append((src.dataset.floatBtn||src.textContent.replace('→','').trim())+' ');const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='→';go.append(arrow);
 const x=document.createElement('button');x.type='button';x.className='tc-float-x';x.setAttribute('aria-label','Close');x.textContent='×';
 if(src.dataset.floatBuddy){const b=document.createElement('img');b.className='tc-float-buddy';b.alt='';b.decoding='async';b.src='/assets/mascots/buddy-'+src.dataset.floatBuddy+'.webp';bar.classList.add('has-buddy');bar.append(b)}
 bar.append(text,go,x);document.body.append(bar);
 const fresh=()=>{go.href=dest()};go.addEventListener('pointerdown',fresh);go.addEventListener('click',fresh);go.addEventListener('focus',fresh);
 let above=false,srcOn=true,closeOn=false;
 const paint=()=>{const on=above&&!srcOn&&!closeOn;bar.classList.toggle('on',on);bar.inert=!on};
 const io=new IntersectionObserver(es=>{for(const e of es){if(e.target===src){srcOn=e.isIntersecting;above=!e.isIntersecting&&e.boundingClientRect.top<0}else closeOn=e.isIntersecting}paint()});
 io.observe(src);const close=document.querySelector('.tc-close');if(close)io.observe(close);
 x.addEventListener('click',()=>{try{sessionStorage.setItem('tc_float_off','1')}catch{}try{window.TokAnalytics&&window.TokAnalytics.capture('float_cta_closed',{placement:src.dataset.cta||''})}catch{}io.disconnect();bar.remove()});
})();
