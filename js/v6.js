/* =========================================================
   Coobe Store v6 – tự đồng bộ Sapo vài phút một lần (không mở tab), lịch sử đơn hàng như Sapo
   ========================================================= */
(()=>{const st=document.createElement('style');st.textContent=`
#livesync{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--mute);white-space:nowrap}#livesync i{width:8px;height:8px;border-radius:50%;background:var(--ok);display:inline-block}#livesync.run i{background:var(--warn);animation:blink 1s infinite}#livesync.err i{background:var(--bad)}
@keyframes blink{50%{opacity:.3}}
.evd{font-size:13px;font-weight:700;color:var(--mute);margin:10px 0 4px}.evl{position:relative;padding-left:18px}.evl::before{content:"";position:absolute;left:5px;top:6px;bottom:6px;width:2px;background:#b3dbff}
.evi{display:grid;grid-template-columns:52px 130px 1fr;gap:10px;padding:6px 0;position:relative;font-size:14px}.evi::before{content:"";position:absolute;left:-17px;top:11px;width:10px;height:10px;border-radius:50%;background:var(--brand)}.evi.app::before{background:var(--ok)}
.evi span:first-child{color:var(--mute)}@media(max-width:700px){.evi{grid-template-columns:44px 1fr}.evi span:nth-child(2){display:none}}
`;document.head.appendChild(st)})();

/* ---------- tự đồng bộ nhanh ---------- */
const LITE_MS=3*60e3;let liteBusy=false,liteAt=0,liteErr='';
const extOk=n=>{const v=extVer();return hasExt()&&(v[0]>1||(v[0]===1&&v[1]>=n))};
function liveTag(){let el=$('#livesync');if(!el){const b=document.querySelector('.top [data-act=sapo_sync]');if(!b||!extOk(9)||!(isAdmin()||role()==='kho'))return;el=document.createElement('span');el.id='livesync';el.dataset.act='sapo_full';el.style.cursor='pointer';b.before(el)}el.className=liteBusy?'run':liteErr?'err':'';
 el.innerHTML=`<i></i>${liteBusy?'Đang cập nhật…':liteErr?'Lỗi tự đồng bộ':liteAt?'Tự cập nhật '+new Date(liteAt).toTimeString().slice(0,5):'Tự đồng bộ bật'}`;el.title=liteErr||'Tự lấy đơn mới, tồn kho, doanh thu từ Sapo mỗi 3 phút khi app đang mở. Bấm để đồng bộ đầy đủ (khách hàng, khuyến mại, NCC).';}
(()=>{const o=shell;shell=function(){const h=o();return extOk(9)&&(isAdmin()||role()==='kho')?h.replace('<button class="btn s o" data-act="sapo_sync"','<span id="livesync" data-act="sapo_full" style="cursor:pointer"></span><button class="btn s o" data-act="sapo_sync"'):h}})();
function askSapo(store,q){return new Promise(ok=>{const nonce='l'+uid();let tm;const on=ev=>{const d=ev.data;if(ev.source!==window||!d||d.nonce!==nonce||d.type!=='COOBE_PRODUCT')return;clearTimeout(tm);window.removeEventListener('message',on);ok(d.product||{})};
 window.addEventListener('message',on);window.postMessage({type:'COOBE_SAPO',store,q,nonce},location.origin);tm=setTimeout(()=>{window.removeEventListener('message',on);ok({error:'Quá thời gian'})},240000)})}
function rowsOf(store,ds){const out=[];S.sp.filter(d=>d.store===store&&d.ds===ds).sort((a,b)=>a.i-b.i).forEach(d=>{try{JSON.parse(d.j).forEach(r=>out.push(r))}catch(e){}});return out}
async function sapoLite(manual){
 if(liteBusy||sapoBusy||!me()||!(isAdmin()||role()==='kho')||!extOk(9))return;
 const lk=S.sp.find(d=>d.id==='_lock');if(!manual&&lk&&lk.by!==authUid&&Date.now()-lk.at<LITE_MS*0.8){liteAt=lk.at;liteTagSafe();return}
 liteBusy=true;liteErr='';liteTagSafe();const now=Date.now();
 try{for(const st of sapoStores()){
  const last=Math.max(0,...S.sp.filter(d=>d.store===st&&d.ds==='orders').map(d=>d.at||0)),since=Math.max(now-14*864e5,(last||now-864e5)-5*60e3);
  const res=await askSapo(st,{lite:since});if(res.error||!res.data){liteErr=res.error||'Không nhận được dữ liệu';continue}
  const d=res.data,keep=now-14*864e5,m=new Map(rowsOf(st,'orders').map(r=>[r[0],r]));(d.upd||[]).forEach(r=>m.set(r[0],r));
  const rows=[...m.values()].filter(r=>new Date(r[3]).getTime()>=keep).sort((a,b)=>String(a[3]).localeCompare(String(b[3])));
  putDS(st,'orders',rows,d.at);if(d.prods&&d.prods.length)putDS(st,'prods',d.prods,d.at);if(d.rep&&isAdmin())putDS(st,'rep',[d.rep],d.at);
  const nw=(d.upd||[]).filter(r=>new Date(r[3]).getTime()>=(last||now));
  (d.products||[]).forEach(x=>{const p=S.products.find(y=>y.sku===x.sku);if(p&&p.stock!==x.stock){p.stock=x.stock;p.updated=now}});
  if(nw.length&&!manual&&isAdmin()&&document.visibilityState!=='visible')document.title=`(${nw.length}) Coobe Store`;}
  S.sp=S.sp.filter(x=>x.id!=='_lock');S.sp.push({id:'_lock',store:'_',ds:'lock',i:0,n:1,at:now,by:authUid,j:'[]'});
  spCache={};liteAt=now;refresh()}
 catch(e){liteErr=String(e.message||e)}
 liteBusy=false;liteTagSafe();if(manual)toast(liteErr?'Lỗi: '+liteErr:'Đã cập nhật đơn mới, tồn kho, doanh thu',!!liteErr)}
function liteTagSafe(){try{liveTag()}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')document.title='Coobe Store'});
setInterval(()=>{liteTagSafe();if(Date.now()-liteAt>LITE_MS)sapoLite(false)},20000);
setTimeout(()=>sapoLite(false),8000);
/* nút Đồng bộ: có bản 1.9 thì cập nhật nhanh, giữ đồng bộ đầy đủ ở menu */
(()=>{const o=A.sapo_sync;A.sapo_sync=e=>{if(extOk(9)&&!(e&&e.dataset&&e.dataset.full)&&spAt()&&Date.now()-spAt()<6*3600e3)return sapoLite(true);return o(e)}})();
A.sapo_full=()=>sapoSync(false);

/* ---------- lịch sử đơn hàng (từ Sapo + thao tác trong app) ---------- */
const EV={},EVreq={};
async function loadEv(o){if(EVreq[o.i]||!extOk(9))return;EVreq[o.i]=1;const r=await askSapo(o.st,{ev:o.i});EV[o.i]=r.data&&r.data.events?r.data.events:{err:r.error||'Không lấy được'};if(location.hash==='#don~'+o.i)rerender()}
function evCard(o){const k=kvOf(o.c)||{},L=[];
 const sapo=EV[o.i];if(Array.isArray(sapo))sapo.forEach(e=>L.push({t:e[0],who:e[1]||'Sapo',m:e[2]}));
 if(k.packAt)L.push({t:new Date(k.packAt).toISOString(),who:uname(k.packBy),m:'Quét đóng gói trong Coobe Store',app:1});
 if(k.handAt)L.push({t:new Date(k.handAt).toISOString(),who:uname(k.handBy),m:'Quét bàn giao cho '+(k.carrier||carr(o)),app:1});
 S.rma.filter(x=>x.code===o.c).forEach(x=>L.push({t:new Date(x.created).toISOString(),who:uname(x.by)||'Coobe Store',m:'Tạo phiếu hàng hoàn: '+x.cond+' · '+x.status,app:1}));
 S.cs.filter(x=>x.code===o.c).forEach(x=>L.push({t:new Date(x.created||Date.now()).toISOString(),who:uname(x.by||x.owner)||'Coobe Store',m:(x.kind==='ship'?'Khiếu nại vận chuyển':'Ghi nhận đánh giá')+': '+(x.status||''),app:1}));
 if(!Array.isArray(sapo)){if(o.t)L.push({t:o.t,who:chn(o.s),m:'Đơn hàng được đặt từ '+chn(o.s)});if(o.co)L.push({t:o.co,who:chn(o.s),m:'Đã xác nhận đơn hàng'});if(o.fo)L.push({t:o.fo,who:o.tc||'',m:'Tạo vận đơn '+(o.tn||'')});if(o.pk)L.push({t:o.pk,who:'',m:'Đã đóng gói'});if(o.ho)L.push({t:o.ho,who:o.tc||'',m:'Bàn giao cho đơn vị vận chuyển'});if(o.dl)L.push({t:o.dl,who:o.tc||'',m:'Giao hàng thành công'});if(o.xo)L.push({t:o.xo,who:'',m:'Đơn đã huỷ'+(o.xr?': '+o.xr:'')})}
 L.sort((a,b)=>String(b.t).localeCompare(String(a.t)));const by={};L.forEach(e=>{const d=fd(ymd(new Date(e.t).getTime()));(by[d]=by[d]||[]).push(e)});
 const st=!extOk(9)?'<span class="small mute">cài tiện ích 1.9 để xem đầy đủ như Sapo</span>':sapo===undefined?'<span class="small mute">đang tải từ Sapo…</span>':sapo&&sapo.err?`<span class="small" style="color:var(--bad)">${esc(sapo.err)}</span> <button class="btn s g" data-act="ev_re" data-id="${o.i}">Thử lại</button>`:`<button class="btn s g" data-act="ev_re" data-id="${o.i}">↻ Tải lại</button>`;
 return `<div class="card"><div class="row" style="margin-bottom:4px"><h3 class="grow" style="margin:0">Lịch sử đơn hàng</h3>${st}</div>${Object.entries(by).map(([d,es])=>`<div class="evd">${d}</div><div class="evl">${es.map(e=>`<div class="evi ${e.app?'app':''}"><span>${new Date(e.t).toTimeString().slice(0,5)}</span><span><b>${esc(e.who||'')}</b></span><span>${esc(e.m)}</span></div>`).join('')}</div>`).join('')||'<div class="empty">Chưa có lịch sử.</div>'}<div class="small mute" style="margin-top:6px">● xanh dương: từ Sapo / sàn · ● xanh lá: thao tác trong Coobe Store</div></div>`}
(()=>{const P=PAGES['don'],R=P.render;P.render=a=>{const h=R(a),o=SP('orders').find(x=>String(x.i)===String(a));if(!o)return h;if(EV[o.i]===undefined&&extOk(9))setTimeout(()=>loadEv(o),50);
 return h.replace(/<\/div><div style="display:grid;gap:16px">\s*<div class="card"><h3>Khách hàng<\/h3>/,m=>evCard(o)+m)}})();
A.ev_re=e=>{const id=e.dataset.id,o=SP('orders').find(x=>String(x.i)===String(id));delete EV[id];delete EVreq[id];rerender();if(o)loadEv(o)};
