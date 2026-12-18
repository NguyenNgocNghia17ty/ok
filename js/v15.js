/* =========================================================
   Coobe Store v15 – tự cập nhật: gõ tìm là tự tìm trên TikToday / Kalodata, mở trang là tự lấy dữ liệu,
   dán link 1688 là tự xem, giữ con trỏ khi trang vẽ lại
   ========================================================= */
(()=>{const st=document.createElement('style');st.textContent=`
.autobar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13px;color:var(--mute)}
.autobar .dot{width:8px;height:8px;border-radius:50%;background:var(--ok);display:inline-block}.autobar .dot.run{background:var(--brand);animation:apl 1s infinite}
@keyframes apl{50%{opacity:.3}}
.srchint{font-size:12px;color:var(--mute);margin-top:4px}.srchint b{color:var(--brand)}
`;document.head.appendChild(st)})();

/* ---------- giữ con trỏ / chữ đang gõ khi trang vẽ lại ---------- */
(()=>{const o=rerender;rerender=function(){const a=document.activeElement;let k=null;
 if(a&&a.closest&&a.closest('#view, .top')&&/INPUT|TEXTAREA/.test(a.tagName)&&a.type!=='checkbox'){k={id:a.id,act:a.dataset.act,name:a.name,v:a.value,s:a.selectionStart,e:a.selectionEnd}}
 o.apply(this,arguments);auPh();if(!k)return;
 const n=(k.id&&document.getElementById(k.id))||(k.act&&document.querySelector(`#view [data-act="${k.act}"]`))||(k.name&&document.querySelector(`#view [name="${k.name}"]`));
 if(n&&/INPUT|TEXTAREA/.test(n.tagName)){if(n.value!==k.v)n.value=k.v;n.focus();try{n.setSelectionRange(k.s,k.e)}catch(x){}}}})();

function auPh(){const a=document.querySelector('#view [data-act="ttq"]'),b=document.querySelector('#view [data-act="kbq"]');
 if(a)a.placeholder='Gõ tên sản phẩm, mẫu, shop… – tự tìm trên TikToday & Kalodata nếu chưa có';if(b)b.placeholder='Gõ tên KOC hoặc sản phẩm… – tự tìm thêm nếu chưa có';}
window.addEventListener('hashchange',()=>setTimeout(auPh,50));
/* ---------- hàng đợi tìm / cập nhật ở nền ---------- */
const AU={busy:false,kw:'',q:[],msg:''};
const auExt=()=>(typeof ttOk==='function'&&ttOk())||(typeof kdOk==='function'&&kdOk());
const kwKey=k=>norm(k).replace(/\s+/g,' ').trim();
function kwDone(k){const m=local.kwDone||{};return m[kwKey(k)]&&Date.now()-m[kwKey(k)]<20*3600e3}
function auPaint(){document.querySelectorAll('.autobar').forEach(el=>el.outerHTML=autoBar())}
function autoBar(){const tAt=typeof TTD==='function'?TTD().at:0,last=Math.max(tAt||0,+local.mktAuto||0);
 return `<div class="autobar">${AU.busy?`<span class="dot run"></span><span>Đang tự tìm <b>“${esc(AU.kw)}”</b> trên ${[ttOk()&&'TikToday',kdOk()&&'Kalodata'].filter(Boolean).join(' & ')} ở tab nền… <span class="kdprog" id="ttprog">${esc(AU.msg)}</span>${AU.q.length?` · còn ${AU.q.length} từ khoá chờ`:''}</span>`
  :auExt()?`<span class="dot"></span><span>Tự cập nhật đang bật: mỗi ngày 1 lần + khi bạn gõ tìm. ${last?'Lần gần nhất '+fdt(last)+'.':''}</span>`:`<span class="dot" style="background:var(--warn)"></span><span>Chrome này chưa có tiện ích Coobe Store 2.2 – chưa tự cập nhật được.</span>`}
  <span class="grow"></span>${auExt()?`<button class="btn s" data-act="tt_kw">Từ khoá theo dõi (${ttKw().length})</button><button class="btn s a" data-act="au_now" ${AU.busy?'disabled':''}>Cập nhật ngay</button>`:''}</div>`}
async function runKw(list,label){if(!auExt())return;AU.q.push({list,label});if(AU.busy)return auPaint();
 while(AU.q.length){const j=AU.q.shift();AU.busy=true;AU.kw=j.label;AU.msg='';auPaint();const save0=local.ttKw;
  try{local.ttKw=j.list;if(ttOk()&&!ttBusy)await A.tt_run();if(kdOk()&&!kdBusy)await A.kd_run()}catch(e){toast('Tự cập nhật lỗi: '+(e.message||e),true)}
  finally{local.ttKw=save0;const m=local.kwDone=local.kwDone||{};j.list.forEach(k=>m[kwKey(k)]=Date.now());Object.keys(m).forEach(k=>{if(Date.now()-m[k]>7*864e5)delete m[k]});saveLocal()}}
 AU.busy=false;AU.kw='';try{pinSnap()}catch(e){}rerender()}
function searchKw(q,force){q=String(q||'').trim();if(q.length<3||!auExt())return;if(!force&&kwDone(q))return;runKw([q.slice(0,60)],q.slice(0,60))}
A.au_q=()=>searchKw(ttQ,true);
A.au_now=()=>{local.mktAuto=Date.now();saveLocal();runKw(ttKw(),'các từ khoá theo dõi')};

/* gõ tìm → 1,5 giây sau tự tìm (nếu dữ liệu đang có ít kết quả); Enter → luôn tìm mới */
let _auT=null,_auF=null;
const fewHits=(act,q)=>{q=q.toLowerCase();if(act==='ttq'){const F=ttF.p;return TTD().p.filter(x=>qHit(q,F.title(x)+' '+F.shop(x),x._kw)).length<5}
 return KOCS().filter(x=>(x.h+' '+(x.name||'')+' '+(x.prods||[]).join(' ')).toLowerCase().includes(q)).length<5};
document.addEventListener('input',ev=>{const e=ev.target;if(!e||!e.dataset)return;const act=e.dataset.act;if(act!=='ttq'&&act!=='kbq')return;
 if(act==='ttq'){ttQ=e.value;ttLim=60}else{kbQ=e.value}
 clearTimeout(_auF);_auF=setTimeout(()=>rerender(),250);
 clearTimeout(_auT);_auT=setTimeout(()=>{const v=e.value.trim();let few=true;try{few=fewHits(act,v)}catch(x){}if(v.length>=3&&few)searchKw(v)},1800)});
document.addEventListener('keydown',ev=>{const e=ev.target;if(ev.key!=='Enter'||!e||!e.dataset||!['ttq','kbq'].includes(e.dataset.act))return;ev.preventDefault();clearTimeout(_auT);
 if(e.dataset.act==='ttq')ttQ=e.value;else kbQ=e.value;rerender();searchKw(e.value,true)});

/* mở trang thị trường / KOC / máy tính giá → tự lấy dữ liệu đã xem (im lặng), mỗi 5 phút tối đa 1 lần */
async function silentGet(){if(!auExt()||AU.busy)return;if(Date.now()-(+window._sgAt||0)<5*60e3)return;window._sgAt=Date.now();let n=0;
 try{if(ttOk()){const r=await askTT({get:1});n+=ttMerge(r.data)||0}if(kdOk()){const r=await askKD({get:1});n+=kdMerge(r.data)||0}}catch(e){}
 if(n){toast('Đã tự thêm '+n+' mục mới từ TikToday / Kalodata');refresh()}}
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1).split('~')[0];if(['thi-truong','koc-booking','tinh-gia'].includes(h))setTimeout(silentGet,400)});
setTimeout(()=>{try{if(['thi-truong','koc-booking','tinh-gia'].includes(location.hash.slice(1).split('~')[0]))silentGet()}catch(e){}},4000);

/* gọn thanh nút: thay các nút thủ công bằng thanh "tự cập nhật" */
(()=>{const fix=(id,re)=>{const P=PAGES[id];if(!P)return;const R=P.render;P.render=a=>{let h=R(a);if(typeof h!=='string')return h;
  h=h.replace(re,autoBar());
  if(id==='thi-truong'&&ttQ.trim()){const q=esc(ttQ.trim());h=h.replace('<div class="empty">Không có sản phẩm khớp bộ lọc.</div>',`<div class="empty">${AU.busy?`<b>Đang tìm “${q}” trên TikToday & Kalodata…</b><br>Tiến độ % hiện ở góc phải dưới; kết quả tự hiện ở đây khi xong.`:kwDone(ttQ)?`Đã tìm “${q}” trên TikToday & Kalodata nhưng chưa có sản phẩm khớp.<br>Thử từ khoá ngắn hơn (VD tên hãng + loại: “aula chuột”), hoặc <button class="lnk" data-act="au_q">tìm lại ngay</button>.`:auExt()?`Chưa có “${q}” trong dữ liệu. <button class="btn s a" data-act="au_q">🔍 Tìm “${q}” trên TikToday & Kalodata</button><div class="small mute" style="margin-top:6px">(hoặc nhấn Enter · mở tab nền, mất khoảng 1–2 phút)</div>`:'Không có sản phẩm khớp.'}</div>`)}
  h=h.replace(/(<input placeholder=")Tìm…(" value="[^"]*" data-act="ttq")/,'$1Gõ tên sản phẩm, mẫu, shop… (tự tìm trên TikToday & Kalodata nếu chưa có)$2');
  h=h.replace(/(<input[^>]*data-act="kbq"[^>]*placeholder=")[^"]*"/,'$1Gõ tên KOC hoặc sản phẩm… (tự tìm thêm nếu chưa có)"').replace(/(<input[^>]*placeholder=")[^"]*("[^>]*data-act="kbq")/,'$1Gõ tên KOC hoặc sản phẩm… (tự tìm thêm nếu chưa có)$2');
  return h}};
 fix('thi-truong',/<div class="row" style="flex-wrap:wrap;gap:8px">(?:<span class="small mute">Cập nhật[^<]*<\/span>)?<button class="btn" data-act="tt_kw">[\s\S]*?Mở TikToday ↗<\/a>(?:<button[^>]*kd_run[^>]*>[^<]*<\/button>)?<\/div>/);
 fix('koc-booking',/<div class="row" style="flex-wrap:wrap;gap:8px">(?:<span class="small mute">Kalodata[^<]*<\/span>)?<button class="btn" data-act="tt_kw">[\s\S]*?<\/button><\/div>/)})();

/* tự cập nhật mỗi ngày thay vì mỗi tuần */
setInterval(()=>{try{if(!me()||!['admin','mkt'].includes(role())||AU.busy||!auExt())return;if(Date.now()-(+local.mktAuto||0)<20*3600e3)return;
 const hr=new Date().getHours();if(hr<8||hr>22)return;local.mktAuto=Date.now();saveLocal();runKw(ttKw(),'các từ khoá theo dõi (hằng ngày)')}catch(e){}},90000);

/* dán link 1688 / Taobao vào ô trên cùng → tự bấm Xem */
document.addEventListener('paste',ev=>{const e=ev.target;if(!e||e.name!=='u'||!e.closest('form[data-form="paste"]'))return;
 setTimeout(()=>{if(/https?:\/\/\S*(1688|taobao|tmall)\./i.test(e.value)){const f=e.closest('form');f.requestSubmit?f.requestSubmit():f.querySelector('button').click()}},60)});

/* hiện trạng thái tiện ích đúng sau khi tiện ích báo phiên bản */
setInterval(()=>{try{if(!document.querySelector('.autobar'))return;const k=auExt()+'|'+AU.busy;if(k!==window._auLast){window._auLast=k;auPaint()}}catch(e){}},1500);

/* lọc sản phẩm ngoài ngành (Kalodata đôi khi trả về hàng mỹ phẩm, gia dụng…) */
const GAMEV=['ban phim','phim co','keycap','key cap','switch','chuot','mouse','lot chuot','tai nghe','headphone','headset','earbud','gaming','game','tay cam','gamepad','controller','ke tay','hub','micro','webcam','loa ','den led','arm man hinh','gia do man','ban di','mousepad','pad chuot','keyboard','kit ban phim','mach ban phim','stabilizer','cap ban phim','cap xoan','day cap','phu kien may tinh','numpad','macro','esports','rapid trigger','hall effect'];
let showOff=false;
const inNiche=x=>{const t=' '+norm(ttF.p.title(x))+' ';if(GAMEV.some(w=>t.includes(w))||(typeof coobeMatch==='function'&&!!coobeMatch(ttF.p.title(x))))return true;
 return false};
(()=>{const o=TTD;window._ttdRaw=()=>o();TTD=function(){const D=o.apply(this,arguments);if(showOff||((typeof ttQ==='string'&&ttQ.trim().length>=2||typeof ttKwSel==='string'&&ttKwSel&&!ttKw().map(kwKey).includes(kwKey(ttKwSel)))&&location.hash.startsWith('#thi-truong')))return D;const k=D.p.length+'_'+(D.at||0);
 if(!window._nicheC||window._nicheC.k!==k){const p=D.p.filter(inNiche);window._nicheC={k,v:Object.assign({},D,{p,off:D.p.length-p.length})}}return window._nicheC.v}})();
A.au_off=()=>{showOff=!showOff;window._nicheC=null;rerender()};
(()=>{const P=PAGES['thi-truong'],R=P.render;P.render=a=>{let h=R(a);if(typeof h!=='string')return h;const D=TTD(),off=showOff?o0():(D.off||0);
 function o0(){return 0}
 if(off||showOff)h=h.replace('<div class="grid g4" style="margin-bottom:14px">',`<div class="small mute" style="margin:-4px 0 10px">${showOff?'Đang hiện cả sản phẩm ngoài ngành.':`Đã ẩn ${off} sản phẩm ngoài ngành gaming (mỹ phẩm, gia dụng…).`} <button class="lnk" data-act="au_off">${showOff?'Ẩn lại':'Hiện tất cả'}</button></div><div class="grid g4" style="margin-bottom:14px">`);return h}})();
