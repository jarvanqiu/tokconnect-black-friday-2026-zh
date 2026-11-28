/* Phone tables (audit, 2 Nov 2026). Runs after guides.js. The served HTML never changes: everything here is classes, labels and
   a few buttons added in the browser, and only under 600px (the CSS for each class lives in a phone media query in guides.css).
   1. columns marked data-priority="low" on their header hide; known wide tables get their low columns by header text
   2. long text in a number cell wraps and left-aligns instead of running off to the right
   3. a table that still overflows tightens its type, then (header row, no merged cells, 9 or fewer columns) becomes one
      card per row with label and value on a line, otherwise it scrolls with the first column pinned
   4. tables over 24 rows show 15 on a phone with "Show all N" (data-rows-phone="N" or "all" overrides); all rows stay in the HTML
   5. [data-collapse-phone] folds a section behind a button on phones (open when the URL hash points inside it)
   6. figures that scroll sideways without a hint get the same "Swipe" hint tables get
   Opt out of 3 with data-tcx="off" on the table. */
(()=>{
 const MQ=matchMedia('(max-width:600px)');
 const SCOPE='.article-body table,main.bespoke table,main.trends-ls table,.table-wrap table,.ls-table-wrap table,.ls-table';
 const SKIP='.pg-table,.apid-table,.calc table,[data-tcx="off"],.fee-lines,.cv-bars';
 const WRAPS='.table-wrap,.ls-table-wrap,.rp-tablewrap,.pg-tablewrap';
 const MAX_STACK_COLS=9, ROW_LIMIT=24, ROW_SHOW=15, LONG_NUM=24;
 // known wide tables: keep the first column plus these; every other column is low priority on a phone
 const KEEP_SETS=[{need:['7天销售额','较前一周'],keep:['7天销售额','较前一周']},
  // 11-column search tables (round 2): on a phone the search, the change and the typical day (report) or the 18-24 and 35+ shares (Gen Z) are the cards
  {need:['q3 typical day','july to sept'],keep:['search','q3 typical day','july to sept']},
  {need:['18\u201324','panel size'],keep:['search','18\u201324','35+']}];
 const txt=el=>(el.textContent||'').replace(/\s+/g,' ').trim();
 const lc=s=>s.toLowerCase();
 const tables=new Set();

 function scrollerOf(t){for(let p=t.parentElement;p&&p!==document.body;p=p.parentElement){const o=getComputedStyle(p).overflowX;if(o==='auto'||o==='scroll')return p}return null}
 function opaque(c){const m=c&&c.match(/rgba?\(([^)]+)\)/);if(!m)return false;const v=m[1].split(/[ ,\/]+/).filter(Boolean);return v.length<4||parseFloat(v[3])>0.95}
 function bgAround(el){for(let p=el;p&&p!==document.documentElement;p=p.parentElement){const c=getComputedStyle(p).backgroundColor;if(opaque(c))return c}return '#fff'}

 const span=c=>+(c.getAttribute('colspan')||1);
 function setup(t){
  if(t._tcx)return t._tcx;
  const s=t._tcx={ok:false};
  const head=t.tHead&&t.tHead.rows[0]?t.tHead.rows[0]:(t.rows[0]&&[...t.rows[0].cells].every(c=>c.tagName==='TH')?t.rows[0]:null);
  const body=[...t.tBodies].flatMap(b=>[...b.rows]).filter(r=>r!==head);
  s.body=body;
  if(!body.length)return s;
  const n=head?head.cells.length:0;
  s.n=n;
  // a body row that is one cell spanning the table (a group heading) is not data: it stays a heading between the cards
  const group=r=>r.cells.length===1&&n>1&&+(r.cells[0].getAttribute('colspan')||1)>=n&&!r.cells[0].hasAttribute('rowspan');
  s.groups=body.filter(group);
  for(const r of s.groups)r.classList.add('tcx-group');
  s.data=body.filter(r=>!group(r));
  const sum=r=>[...r.cells].reduce((a,c)=>a+span(c),0);
  const hasSpans=!!t.querySelector('[colspan]:not([colspan="1"]),[rowspan]:not([rowspan="1"])');
  s.labels=head?[...head.cells].map(txt):[];
  // cells may span several columns (a note across the last three); they sit at the column they start in
  s.aligned=!!head&&!head.querySelector('[colspan],[rowspan]')&&s.data.every(r=>sum(r)===n&&![...r.cells].some(c=>c.hasAttribute('rowspan')&&c.rowSpan>1));
  s.merged=hasSpans&&!s.aligned;
  for(const r of s.data){let o=0;r._tcxCols=[];for(const c of r.cells){r._tcxCols[o]=c;o+=span(c)}}
  // low-priority columns: marked in the markup, spark-only columns, and the known wide tables
  const low=new Set();
  if(s.aligned){
   [...head.cells].forEach((th,i)=>{if(th.getAttribute('data-priority')==='low')low.add(i)});
   for(let i=0;i<n;i++){if(s.data.every(r=>{const c=r._tcxCols[i];return !c||(!txt(c)&&c.querySelector('svg'))}))low.add(i)}
   const labs=s.labels.map(lc);
   for(const set of KEEP_SETS){if(set.need.every(k=>labs.includes(k)))labs.forEach((l,i)=>{if(i>0&&!set.keep.includes(l))low.add(i)})}
   for(const i of low){head.cells[i].classList.add('tcx-low');for(const r of s.data){const c=r._tcxCols[i];if(c&&span(c)===1)c.classList.add('tcx-low')}}
  }
  s.low=low;
  // rank column (#, Rank) and the title cell of each card
  const l0=lc(s.labels[0]||'');
  s.rank=s.aligned&&(l0==='#'||l0==='rank'||l0==='no.'||(l0===''&&s.data.every(r=>/^\d{1,3}$/.test(txt(r._tcxCols[0]||r.cells[0])))))&&!low.has(0);
  s.title=s.rank?1:0;
  while(s.aligned&&low.has(s.title)&&s.title<n-1)s.title++;
  // long text sitting in a number cell
  for(const r of s.data)for(const c of r.cells)if(c.classList.contains('num')&&txt(c).length>LONG_NUM)c.classList.add('tcx-long');
  s.ok=true;
  s.visible=n-low.size;
  s.canStack=s.aligned&&n>0&&s.visible<=MAX_STACK_COLS&&s.visible>=2&&s.labels.every((l,i)=>l||low.has(i)||i===s.title);
  s.bg=null;
  return s;
 }

 function label(t,s){
  if(t._tcxLabelled)return;t._tcxLabelled=true;
  for(const r of s.data){r._tcxCols.forEach((c,i)=>{
   if(!c||s.low.has(i))return;
   const lab=s.labels[i];
   if(lab&&!(s.rank&&i===0))c.setAttribute('data-label',lab);
   if(s.rank&&i===0)c.classList.add('tcx-rank');
   if(i===s.title){c.classList.add('tcx-title');if(s.rank)c.setAttribute('data-rank',txt(r._tcxCols[0]))}
   else if(!(s.rank&&i===0)&&(txt(c).length>18||span(c)>1||c.querySelector('ul,ol,p,br,div,table')))c.classList.add('tcx-wide');
  })}
 }

 // the colours the pinned column and the cards paint with (read once, from the table itself)
 function paint(t,s){
  if(s.bg)return;s.bg=1;
  const cs=getComputedStyle,td=s.data[0]&&s.data[0].cells[0],th=t.querySelector('th');
  const bg=td?bgAround(td):'#fff';
  t.style.setProperty('--tcx-bg',bg);
  const alt=s.data[1]?cs(s.data[1].cells[0]).backgroundColor:'';
  t.style.setProperty('--tcx-bg-alt',opaque(alt)?alt:bg);
  if(th){const hb=cs(th).backgroundColor;if(opaque(hb))t.style.setProperty('--tcx-hbg',hb)}
 }

 function fits(t){
  const box=scrollerOf(t);
  const avail=box?box.clientWidth:(t.parentElement?t.parentElement.getBoundingClientRect().width:document.documentElement.clientWidth);
  return t.scrollWidth<=avail+1&&t.getBoundingClientRect().width<=avail+1;
 }

 // a tightened table is only kept when its text columns stay wide enough to read (no one word per line)
 function readable(t,s){
  if(!s.aligned)return true;
  const head=t.tHead&&t.tHead.rows[0]?t.tHead.rows[0]:t.rows[0];
  return [...head.cells].every((th,i)=>s.low.has(i)||th.classList.contains('num')||(s.rank&&i===0)||th.getBoundingClientRect().width>=96||!s.data.some(r=>txt(r.cells[i]).length>12));
 }

 // a table that fits only because every text column is squeezed to a few words per line (round 2: the content calendar) reads better as cards
 function cramped(t,s){
  if(!s.aligned||s.merged||s.visible<4||s.canStack===false)return false;
  const head=t.tHead&&t.tHead.rows[0]?t.tHead.rows[0]:t.rows[0];
  return [...head.cells].some((th,i)=>!s.low.has(i)&&!th.classList.contains('num')&&!(s.rank&&i===0)&&th.getBoundingClientRect().width<96&&s.data.some(r=>txt(r._tcxCols[i]||r.cells[0]).length>24));
 }

 function apply(t){
  if(!t.getClientRects().length)return; // hidden (closed details, folded section): measured again when it opens
  const s=setup(t);if(!s.ok)return;
  const wrap=t.closest(WRAPS);
  t.classList.remove('tcx-tight','tcx-stack','tcx-pin','tcx-has-rank');
  if(wrap)wrap.classList.remove('tcx-wrap-stack');
  rows(t,s);
  if(!MQ.matches)return;
  if(fits(t)&&!cramped(t,s))return;
  t.classList.add('tcx-tight');
  if(fits(t)&&readable(t,s))return;
  t.classList.remove('tcx-tight');
  paint(t,s);
  if(s.canStack&&t.getAttribute('data-tcx')!=='off'){
   label(t,s);
   t.classList.add('tcx-stack');
   if(s.rank)t.classList.add('tcx-has-rank');
   if(wrap)wrap.classList.add('tcx-wrap-stack');
   return;
  }
  t.classList.add('tcx-pin');
 }

 // long tables: first rows on a phone, a button for the rest
 function rows(t,s){
  if(t._tcxRows)return;
  const attr=t.getAttribute('data-rows-phone');
  const limit=attr==='all'?0:(parseInt(attr,10)||(s.data.length>ROW_LIMIT?ROW_SHOW:0));
  if(!limit||s.data.length<=limit+2||s.merged||t.tFoot)return;
  t._tcxRows=1;
  let k=0;for(const r of s.body){if(!r.classList.contains('tcx-group'))k++;if(k>limit)r.classList.add('tcx-hide')}
  const b=document.createElement('button');b.type='button';b.className='tcx-showall';b.textContent='显示全部 '+s.data.length;
  const at=t.closest(WRAPS)||t;at.after(b);
  const open=()=>{t.classList.add('tcx-all');b.remove()};
  b.addEventListener('click',open);
  const h=location.hash&&location.hash.length>1?document.getElementById(decodeURIComponent(location.hash.slice(1))):null;
  if(h&&t.contains(h))open();
 }

 // sections folded on phones
 function collapse(){
  let n=0;
  for(const el of document.querySelectorAll('[data-collapse-phone]')){
   if(el._tcxBtn)continue;
   const v=el.getAttribute('data-collapse-phone');
   const named=v&&v!=='true'&&v!=='1'?v:'';
   const what=el.matches('table,.table-wrap,.ls-table-wrap,.rp-tablewrap')||el.querySelector('table')?'table':'section';
   const b=document.createElement('button');b.type='button';b.className='tcx-toggle';
   if(!el.id)el.id='tcx-fold-'+(++n);
   b.setAttribute('aria-controls',el.id);
   const set=open=>{b.setAttribute('aria-expanded',open?'true':'false');b.textContent=named||(open?'Hide ':'Show ')+what;el.classList.toggle('tcx-collapsed',!open)};
   b.addEventListener('click',()=>{set(b.getAttribute('aria-expanded')!=='true');for(const t of el.querySelectorAll('table'))if(tables.has(t))apply(t);window.dispatchEvent(new Event('resize'))});
   const prev=el.previousElementSibling;
   el.before(b);el._tcxBtn=b;
   const hash=location.hash.length>1?decodeURIComponent(location.hash.slice(1)):'';
   const target=hash?document.getElementById(hash):null;
   set(el.hasAttribute('data-collapse-open')||!!(target&&(el===target||el.contains(target)||(prev&&prev.contains&&prev.contains(target)))));
   el._tcxSet=set;
  }
 }
 document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.tagName==='DETAILS'&&d.open)for(const t of tables)if(d.contains(t))apply(t)},true);
 addEventListener('hashchange',()=>{const h=location.hash.length>1?document.getElementById(decodeURIComponent(location.hash.slice(1))):null;if(!h)return;
  for(const el of document.querySelectorAll('[data-collapse-phone]'))if(el._tcxSet&&(el===h||el.contains(h))){el._tcxSet(true);for(const t of el.querySelectorAll('table'))if(tables.has(t))apply(t)}});

 // sideways-scrolling figures outside the guide body (report, Black Friday, gifts) get the same hint tables get
 function figureHints(){
  for(const f of document.querySelectorAll('main figure')){
   if(f._tcxHint||f.closest('.article-body'))continue;
   const o=getComputedStyle(f).overflowX;const over=(o==='auto'||o==='scroll')&&f.scrollWidth>f.clientWidth+8;
   const prev=f.previousElementSibling;
   if(f._tcxHintEl){f._tcxHintEl.hidden=!over||!MQ.matches;continue}
   if(!over)continue;
   if(prev&&prev.classList&&prev.classList.contains('tc-swipe'))continue;
   const h=document.createElement('span');h.className='tc-swipe';h.setAttribute('aria-hidden','true');h.textContent='Swipe to see more →';f.before(h);f._tcxHintEl=h;
   f.addEventListener('scroll',()=>h.classList.toggle('tc-scrolled',f.scrollLeft+f.clientWidth>=f.scrollWidth-8),{passive:true});
  }
 }

 function run(){
  for(const t of document.querySelectorAll(SCOPE)){if(t.tagName!=='TABLE'||t.matches(SKIP)||t.closest(SKIP))continue;tables.add(t)}
  collapse();
  for(const t of tables)if(t.isConnected)apply(t);
  figureHints();
  // let guides.js re-check which boxes still scroll (and drop the Swipe hint from tables that no longer do)
  clearTimeout(run._t);run._t=setTimeout(()=>window.dispatchEvent(new Event('resize')),30);
 }
 let lastW=innerWidth,tm;
 const again=()=>{clearTimeout(tm);tm=setTimeout(()=>{if(innerWidth===lastW&&!run._force)return;lastW=innerWidth;run._force=false;for(const t of tables)if(t.isConnected)apply(t);figureHints()},180)};
 if(MQ.addEventListener)MQ.addEventListener('change',()=>{run._force=true;again()});
 addEventListener('resize',again);
 const go=()=>{run();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{run._force=true;again()})};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
 addEventListener('load',()=>{run._force=true;again()});
})();
