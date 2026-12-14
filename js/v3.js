/* =========================================================
   Coobe Store v3 – giao diện kiểu Sapo, tăng tốc, đồng bộ có tiến trình,
   Tổng quan, Danh sách & chi tiết đơn hàng, sản phẩm, khách hàng, thanh toán cho Huyền
   ========================================================= */
(()=>{const st=document.createElement('style');st.textContent=`
:root,:root[data-theme=light]{color-scheme:light;--bg:#f0f2f5;--card:#fff;--ink:#0f1824;--mute:#6b7480;--line:#e3e6ea;--soft:#f4f6f9;--brand:#0088ff;--acc:#0088ff;--side:#182537;--ok:#0db473;--warn:#e88a00;--bad:#ee4747;--sh:0 1px 2px #0000000a}
:root[data-theme=dark]{color-scheme:dark;--bg:#0e141b;--card:#161e27;--ink:#e6ebf0;--mute:#8d99a6;--line:#26313d;--soft:#1c2631;--brand:#3aa0ff;--acc:#3aa0ff;--side:#0b121a;--ok:#33cc8a;--warn:#ffb340;--bad:#ff6b6b}
body{font-size:14px;background:var(--bg)!important;line-height:1.45}
.card{border-radius:8px;padding:16px 18px;box-shadow:var(--sh)}
.btn{border-radius:6px;min-height:36px;padding:6px 14px;font-weight:600}.btn.s{min-height:30px;padding:3px 10px;font-size:13px}
.btn.a,.btn.p{background:var(--brand);border-color:var(--brand)}.btn.o{background:#fff;border-color:var(--brand);color:var(--brand)}
input,select,textarea{border-radius:6px;font-size:14px;padding:8px 11px}
.shell{grid-template-columns:232px minmax(0,1fr)}
.side{background:var(--side)!important;padding:0 0 30px;scrollbar-width:thin}
.side .logo{padding:14px 16px;font-size:19px}.side .logo i{background:var(--brand);border-radius:8px;width:30px;height:30px}
.nv{display:flex;align-items:center;gap:10px;padding:9px 16px;color:#c9d3df;text-decoration:none;font-weight:500;cursor:pointer;border:0;background:none;width:100%;font:inherit;font-size:14px;text-align:left}
.nv:hover{background:#ffffff0f;color:#fff}.nv svg{width:18px;height:18px;flex:none;opacity:.85}.nv .cv{margin-left:auto;width:14px;height:14px;transition:transform .15s}.nv.open .cv{transform:rotate(90deg)}
.nv.on{background:#0088ff;color:#fff}.nv.par{color:#fff}
.nsub{display:none}.nsub.open{display:block}.nsub a{display:flex;align-items:center;padding:7px 16px 7px 44px;color:#aebccb;text-decoration:none;font-size:13.5px}
.nsub a:hover{color:#fff}.nsub a.on{color:#5cb3ff;font-weight:700}
.side .bd{margin-left:auto;background:#ff4d4f;color:#fff;font-size:11px;font-weight:700;border-radius:99px;padding:0 6px;line-height:17px}
.side .who{margin:0 12px 8px;border-radius:8px}
.top{background:var(--card)!important;backdrop-filter:none;padding:8px 20px;min-height:56px}
.top .me{display:flex;align-items:center;gap:8px;font-weight:600;white-space:nowrap}.top .me i{width:32px;height:32px;border-radius:50%;background:var(--brand);color:#fff;display:grid;place-items:center;font-style:normal}
main{padding:18px clamp(12px,2vw,28px) 60px;max-width:1500px}
.ph{margin-bottom:14px;align-items:center}.ph h1{font-size:22px;font-weight:700}
.kpi{border-radius:8px;padding:14px 16px;box-shadow:var(--sh)}.kpi::before{display:none}.kpi b{font-size:22px}.kpi.hot{background:var(--card);color:var(--ink);border-color:var(--line);box-shadow:inset 3px 0 0 var(--brand)}.kpi.hot span,.kpi.hot small{color:var(--mute)}
th{background:#f7f8fa;color:#4b5563;font-size:13px;font-weight:600;padding:10px}td{padding:10px;font-size:14px}:root[data-theme=dark] th{background:#1b2530;color:#aab5c1}
.tabs{background:var(--card);border:1px solid var(--line);border-bottom:0;border-radius:8px 8px 0 0;margin:0;padding:0 8px}.tabs button{padding:12px 14px;font-weight:500}.tabs button.on{color:var(--brand);border-color:var(--brand);font-weight:600}
.tabs+.card,.tabs+.ol{border-radius:0 0 8px 8px}
.pill{display:inline-flex;align-items:center;gap:5px;padding:2px 10px;border-radius:99px;font-size:12.5px;font-weight:500;border:1px solid;white-space:nowrap}
.pill::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.pill.y{color:#e88a00;border-color:#ffd591;background:#fffbe6}.pill.g{color:#5b6470;border-color:#e3e6ea;background:#f4f6f9}.pill.gr{color:#0db473;border-color:#b7ebd2;background:#effbf5}.pill.r{color:#ee4747;border-color:#ffc9c9;background:#fff1f0}.pill.b{color:#0088ff;border-color:#b3dbff;background:#eef7ff}
:root[data-theme=dark] .pill{background:transparent}
.ol{background:var(--card);border:1px solid var(--line);padding:0}.ol .bar2{display:flex;gap:8px;flex-wrap:wrap;padding:12px;border-bottom:1px solid var(--line)}.ol .bar2 input{flex:1 1 300px}.ol .bar2 select{flex:0 1 170px}
.ol table td{vertical-align:middle}.ol tr.x td{text-decoration:line-through;color:var(--mute)}.ol a.code{font-weight:600;text-decoration:none}
.ol .exp{background:var(--soft)}.ol .exp td{padding:8px 14px}.cb{width:16px;height:16px}
.bulk{position:sticky;top:56px;z-index:4;background:#e6f3ff;border:1px solid #b3dbff;border-radius:8px;padding:8px 12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px}:root[data-theme=dark] .bulk{background:#13283d;border-color:#1f4a73}
.pager{display:flex;gap:6px;justify-content:flex-end;align-items:center;padding:10px 12px;border-top:1px solid var(--line)}.pager button{min-width:32px;height:32px;border:1px solid var(--line);background:var(--card);border-radius:6px;cursor:pointer}.pager button.on{background:var(--brand);color:#fff;border-color:var(--brand)}
.dash{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:16px}@media(max-width:1100px){.dash{grid-template-columns:1fr}}
.kr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}@media(max-width:700px){.kr{grid-template-columns:repeat(2,1fr)}}
.kr>div{background:var(--soft);border-radius:8px;padding:12px 14px}.kr span{font-size:13px;color:var(--mute)}.kr b{display:block;font-size:21px;margin-top:2px}.up{color:var(--ok);font-size:12px;font-weight:600}.dn{color:var(--bad);font-size:12px;font-weight:600}
.todo a{display:flex;justify-content:space-between;padding:10px 2px;border-bottom:1px solid var(--line);text-decoration:none;color:var(--ink)}.todo a:hover{color:var(--brand)}.todo a b{font-size:16px}.todo a b.hot{color:var(--bad)}
.ch2 rect:hover{opacity:.8}
.det{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:16px;align-items:start}@media(max-width:1000px){.det{grid-template-columns:1fr}}
.det h3{font-size:16px;margin-bottom:10px}.kv{display:grid;grid-template-columns:120px 1fr;gap:6px 10px;font-size:14px}.kv span{color:var(--mute)}
.tline{display:flex;gap:0;overflow-x:auto;margin-top:6px}.tline div{flex:1 0 110px;text-align:center;font-size:12.5px;color:var(--mute);position:relative;padding-top:26px}.tline div::before{content:"";position:absolute;top:6px;left:50%;margin-left:-8px;width:16px;height:16px;border-radius:50%;background:var(--line)}.tline div::after{content:"";position:absolute;top:13px;left:-50%;width:100%;height:2px;background:var(--line)}.tline div:first-child::after{display:none}.tline div.on{color:var(--ink);font-weight:600}.tline div.on::before{background:var(--ok)}.tline div.on::after{background:var(--ok)}
.plist{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}.pitem{background:var(--card);border:1px solid var(--line);border-radius:8px;overflow:hidden;cursor:pointer;transition:box-shadow .15s}.pitem:hover{box-shadow:0 6px 20px #0002}
.pitem img,.pitem .noimg{width:100%;aspect-ratio:1;object-fit:cover;background:var(--soft);display:grid;place-items:center;color:var(--mute)}.pitem .pb{padding:10px 12px}.pitem .pn{font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:40px}
#syncp{position:fixed;right:16px;bottom:16px;z-index:70;width:min(380px,92vw);background:var(--card);border:1px solid var(--line);border-radius:10px;box-shadow:0 10px 30px #0003;padding:14px 16px}#syncp .pb2{height:8px;background:var(--soft);border-radius:99px;overflow:hidden;margin:10px 0 6px}#syncp .pb2 i{display:block;height:100%;background:var(--brand);transition:width .3s}#syncp.err{border-color:var(--bad)}#syncp.err .pb2 i{background:var(--bad)}

.proof{max-width:100%;max-height:340px;border-radius:8px;border:1px solid var(--line)}
@media(max-width:920px){.shell{grid-template-columns:1fr}}
`;document.head.appendChild(st)})();

/* ---------- tăng tốc ---------- */
boot=async function(){
 if(!local.theme)local.theme='light';document.documentElement.dataset.theme=local.theme;
 if(!window.firebase){$('#app').innerHTML='<div class="empty">Không tải được Firebase. Kiểm tra mạng rồi tải lại trang.</div>';return}
 firebase.initializeApp(FB_CFG);DB=firebase.firestore();
 try{if(DB.enablePersistence)await DB.enablePersistence({synchronizeTabs:true})}catch(e){}
 AUTH=firebase.auth();try{await AUTH.setPersistence(firebase.auth.Auth.Persistence.LOCAL)}catch(e){}
 mode='db';
 DB.doc('meta/main').onSnapshot(s=>{if(s.exists){const d=JSON.parse(JSON.stringify(s.data()));const m=Object.assign(defaults(),d.settings||{});if(busy)pendMeta=m;else{S.settings=m;synced.meta=JSON.stringify({settings:m})}}scheduleRender()},e=>console.warn(e));
 DB.doc('meta/setup').onSnapshot(s=>{hasSetup=s.exists;scheduleRender()},e=>{hasSetup=true;scheduleRender()});
 AUTH.onAuthStateChanged(user=>{if(user){authUid=user.uid;subscribe(user.uid)}else{authUid=null;stopAll();roleNow=null}$('#app').innerHTML='';rerender()})};
(()=>{const o=scheduleRender;let t=0;scheduleRender=function(){clearTimeout(t);t=setTimeout(o,60)}})();
sync=function(){return chain=chain.then(async()=>{const ops=[];
 for(const c of COLS){if(!parts[c])continue;const prev=synced[c]=synced[c]||{},cur={};for(const it of S[c])cur[it.id]=JSON.stringify(it);
  for(const id in cur)if(cur[id]!==prev[id])ops.push(['s',c,id,cur[id]]);for(const id in prev)if(!(id in cur))ops.push(['d',c,id])}
 if(isAdmin()){const m=JSON.stringify({settings:S.settings});if(m!==synced.meta)ops.push(['s','meta','main',m])}
 if(!ops.length)return;
 const mark=o=>{if(o[1]==='meta')synced.meta=o[3];else if(o[0]==='s')synced[o[1]][o[2]]=o[3];else delete synced[o[1]][o[2]]};
 if(!DB.batch){for(const o of ops){if(o[0]==='s')await DB.doc(o[1]+'/'+o[2]).set(JSON.parse(o[3]));else await DB.doc(o[1]+'/'+o[2]).delete();mark(o)}return}
 let b=DB.batch(),n=0,bytes=0,grp=[];const flush=async()=>{if(!n)return;await b.commit();grp.forEach(mark);b=DB.batch();n=0;bytes=0;grp=[]};
 for(const o of ops){const sz=o[3]?o[3].length:50;if(n>=400||bytes+sz>4e6)await flush();const ref=DB.doc(o[1]+'/'+o[2]);if(o[0]==='s')b.set(ref,JSON.parse(o[3]));else b.delete(ref);n++;bytes+=sz;grp.push(o)}
 await flush()})};
const updBell=()=>{const un=S.notifs.filter(n=>myN(n)&&!n.read).length,b=document.querySelector('[data-act=bell]');if(b)b.innerHTML=svg('bell')+(un?`<span class="n">${un}</span>`:'')};
rerender=function(){needRender=false;const sh=$('#shell');if(sh&&me()&&roleNow&&roleNow!=='none'){const sd=sh.querySelector('.side'),t=sd.scrollTop;sd.innerHTML=navHTML();sd.scrollTop=t;updBell();route()}else{$('#app').innerHTML='';route()}};

/* ---------- menu kiểu Sapo ---------- */
const NAV=[
 ['Tổng quan','home','tong-quan'],
 ['Đơn hàng','list',0,[['Danh sách đơn hàng','don-hang~all'],['Chờ xác nhận','don-hang~xacnhan'],['Chờ xử lý','don-hang~xuly'],['In & đóng gói','don-hang~donggoi'],['Bàn giao kiện hàng','ban-giao'],['Quét đóng gói / kiểm hàng','dong-goi'],['Hàng hoàn / trả hàng','hoan']]],
 ['Vận chuyển','truck',0,[['Giám sát vận chuyển','van-chuyen'],['Khiếu nại ĐVVC','cskh~ship']]],
 ['Sản phẩm','box',0,[['Danh sách sản phẩm','danh-muc'],['Tồn kho & dự báo nhập','san-pham'],['Hàng tồn lâu','ton-lau'],['Tồn trên sàn','gian-hang']]],
 ['Nhập hàng Trung Quốc','cart',0,[['Đơn nhập (PO)','po'],['Hàng cần mua','can-mua'],['Thanh toán cho Huyền','thanh-toan'],['Quỹ tệ','quy-te'],['Nhập PO từ Excel','nhap-excel'],['Khiếu nại xưởng','khieu-nai'],['Xưởng & lead time','xuong'],['NCC & đơn nhập Sapo','ncc']]],
 ['Khách hàng','users','khach-hang'],
 ['Chăm sóc khách hàng','alert',0,[['Đánh giá 1–3 sao','cskh~review'],['Mẫu tin nhắn','cskh~tpl']]],
 ['Khuyến mại','money','khuyen-mai'],
 ['Bảo hành & kỹ thuật','tool','bao-hanh'],
 ['Marketing','search',0,[['Nghiên cứu xu hướng','xu-huong'],['Nội dung & video','noi-dung'],['KOC / Affiliate','koc'],['Quảng cáo ROAS/CIR','quang-cao'],['Livestream','livestream']]],
 ['Tài chính','yuan',0,[['Sổ quỹ','so-quy'],['Đối soát sàn','doi-soat'],['Lãi lỗ & thuế','lai-lo'],['Hoá đơn điện tử','hoa-don'],['Chấm công & lương','cham-cong']]],
 ['Báo cáo','chart','bao-cao'],
 ['Giao việc','check','viec'],
 ['Cấu hình','gear',0,[['Nhân sự','nhan-su'],['Việc định kỳ','mau-viec'],['Cài đặt','cai-dat'],['Tài khoản của tôi','toi']]]];
const chev='<svg class="cv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 6l6 6-6 6"/></svg>';
const pgOf=h=>PAGES[h.split('~')[0]];
const curH=()=>location.hash.slice(1)||home();
const isOn=h=>{const c=curH(),[p,a]=h.split('~'),[cp,ca]=c.split('~');const P=PAGES[cp];return h===c||(!a&&(p===cp||(P&&P.nav===p)))||(p===cp&&a&&a===ca)||(p==='don-hang'&&cp==='don'&&a==='all')||(p==='danh-muc'&&cp==='sp')||(p==='khach-hang'&&cp==='kh')};
const bdg=h=>{const p=pgOf(h);if(!p||!p.badge||h.includes('~'))return 0;try{return p.badge()}catch(e){return 0}};
function navHTML(){const u=me();local.navOpen=local.navOpen||{};
 return `<a class="logo" href="#tong-quan"><i>C</i>Coobe Store</a>`+NAV.map(([t,ic,h,sub],gi)=>{
  if(!sub){const p=pgOf(h);if(!canSee(p))return '';const b=bdg(h);return `<a class="nv ${isOn(h)?'on':''}" href="#${h}">${svg(ic)}${t}${b?`<span class="bd">${b}</span>`:''}</a>`}
  const items=sub.filter(([,hh])=>canSee(pgOf(hh)));if(!items.length)return '';
  const act=items.some(([,hh])=>isOn(hh)),open=local.navOpen[gi]??act,tot=items.reduce((s,[,hh])=>s+bdg(hh),0);
  return `<button class="nv par ${open?'open':''}" data-act="navg" data-v="${gi}">${svg(ic)}${t}${tot&&!open?`<span class="bd">${tot}</span>`:''}${chev}</button><div class="nsub ${open?'open':''}">${items.map(([tt,hh])=>{const b=bdg(hh);return `<a href="#${hh}" class="${isOn(hh)?'on':''}">${tt}${b?`<span class="bd">${b}</span>`:''}</a>`}).join('')}</div>`}).join('')}
A.navg=e=>{const gi=e.dataset.v,sd=document.querySelector('.side');local.navOpen=local.navOpen||{};const was=e.classList.contains('open');local.navOpen[gi]=!was;saveLocal();e.classList.toggle('open');e.nextElementSibling.classList.toggle('open')};
shell=function(){const u=me(),un=S.notifs.filter(n=>myN(n)&&!n.read).length;
 return `<div class="shell" id="shell"><nav class="side" aria-label="Menu chính">${navHTML()}</nav>
 <div><header class="top"><button class="icon menu-btn" data-act="menu" aria-label="Mở menu">${svg('menu')}</button>
  ${role()!=='mkt'?`<form data-form="paste" role="search"><input name="u" placeholder="Dán link 1688 / Taobao / Tmall để xem phân loại và lên đơn…" aria-label="Dán link sản phẩm" autocomplete="off"><button class="btn a">Xem</button></form>`:'<div class="grow"></div>'}
  <span class="small mute rate" style="white-space:nowrap">¥1 = <b style="color:var(--brand)">${S.settings.rate.toLocaleString('vi-VN')}đ</b></span>
  <button class="btn s o" data-act="sapo_sync" title="Đồng bộ Sapo">${svg('down')}Đồng bộ Sapo</button>
  <div style="position:relative"><button class="icon" data-act="bell" aria-label="Thông báo">${svg('bell')}${un?`<span class="n">${un}</span>`:''}</button><div id="drop"></div></div>
  <button class="icon" data-act="theme" aria-label="Sáng / tối">${svg('moon')}</button>
  <a class="me" href="#toi"><i>${esc((u.name||'?').trim().split(' ').pop()[0]||'?')}</i><span class="rate">${esc(u.name)}</span></a>
  <button class="icon" data-act="logout" aria-label="Đăng xuất">${svg('out')}</button>
 </header><main id="view"></main></div></div>`};
(()=>{const o=route;route=function(){o();const sd=document.querySelector('.side');if(sd&&!sd.querySelector('.nv'))sd.innerHTML=navHTML();
 document.querySelectorAll('.side a').forEach(a=>{const h=(a.getAttribute('href')||'').slice(1);if(h&&!a.classList.contains('logo'))a.classList.toggle('on',isOn(h))})}})();
window.addEventListener('hashchange',()=>{const sd=document.querySelector('.side');if(sd){const t=sd.scrollTop;sd.innerHTML=navHTML();sd.scrollTop=t}});

/* ---------- đồng bộ Sapo có tiến trình ---------- */
let syncUI=null,syncTO=0;
function syncPanel(){let el=$('#syncp');if(!syncUI){if(el)el.remove();return}if(!el){el=document.createElement('div');el.id='syncp';document.body.append(el)}
 el.className=syncUI.err?'err':'';el.innerHTML=`<div class="row"><b class="grow">${syncUI.err?'⚠ Đồng bộ Sapo lỗi':syncUI.done?'✔ Đồng bộ Sapo xong':'⟳ Đang đồng bộ Sapo'}</b><button class="btn s g" data-act="syncx">✕</button></div><div class="pb2"><i style="width:${syncUI.err?100:Math.round(syncUI.pct||0)}%"></i></div><div class="small">${esc(syncUI.err||syncUI.text||'')}</div>${syncUI.err?`<div class="row" style="margin-top:8px"><button class="btn s a" data-act="sapo_sync">Thử lại</button><a class="btn s" href="https://${esc(sapoStores()[0]||'coobestore')}.mysapo.net/admin" target="_blank" rel="noopener">Mở Sapo đăng nhập</a></div>`:''}${!syncUI.done&&!syncUI.err?`<div class="small mute" style="margin-top:4px">${Math.round((Date.now()-syncUI.t0)/1000)} giây · có thể tiếp tục dùng app</div>`:''}`}
A.syncx=()=>{syncUI=null;syncPanel()};
setInterval(()=>{if(syncUI&&!syncUI.done&&!syncUI.err)syncPanel()},1000);
const verOk=()=>{const v=(document.documentElement.dataset.coobeVer||'0').split('.').map(Number);return v[0]>1||(v[0]===1&&v[1]>=6)};
sapoSync=function(auto){
 if(!hasExt()){if(auto)return;syncUI={err:'Chưa có tiện ích Coobe Store trên trình duyệt này. Cài "Coobe-Store-tien-ich-1.6.zip" (chrome://extensions → Tải tiện ích đã giải nén), rồi tải lại trang này.',t0:Date.now()};return syncPanel()}
 if(!verOk()){if(auto)return;syncUI={err:`Tiện ích đang là bản ${document.documentElement.dataset.coobeVer||'cũ'} – cần bản 1.6. Gỡ bản cũ, cài Coobe-Store-tien-ich-1.6.zip rồi tải lại trang.`,t0:Date.now()};return syncPanel()}
 if(sapoBusy){if(!auto){syncUI=syncUI||{t0:Date.now(),text:'Đang chạy…',pct:1};syncPanel()}return}
 const st=sapoStores();if(!st.length)return toast('Điền tên cửa hàng Sapo trong Cài đặt',true);
 sapoQ=st.slice();sapoBusy={res:[],auto};syncUI={t0:Date.now(),text:'Đang mở Sapo ở tab nền…',pct:1};syncPanel();
 clearTimeout(syncTO);syncTO=setTimeout(()=>{if(sapoBusy){sapoBusy=null;syncUI={err:'Quá 7 phút không nhận được dữ liệu. Kiểm tra: đã đăng nhập Sapo trên trình duyệt này chưa, tab Sapo nền có bị đóng không, rồi bấm Thử lại.',t0:Date.now()};syncPanel()}},420000);
 sapoNext()};
window.addEventListener('message',ev=>{const d=ev.data;if(ev.source!==window||!d)return;
 if(d.type==='COOBE_PROGRESS'&&sapoBusy&&d.nonce===sapoBusy.nonce){syncUI=Object.assign(syncUI||{t0:Date.now()},{text:(sapoStores().length>1?sapoBusy.store+': ':'')+d.text,pct:d.pct});syncPanel()}
 if(d.type==='COOBE_PRODUCT'&&sapoBusy&&d.nonce===sapoBusy.nonce&&d.product&&d.product.error){syncUI={err:d.product.error,t0:Date.now()};setTimeout(syncPanel,50)}});
(()=>{const o=sapoApply;sapoApply=function(){const R=sapoBusy?sapoBusy.res.slice():[];clearTimeout(syncTO);o();spCache={};
 if(R.length){const x=R.find(d=>d.x)?.x;syncUI={done:1,pct:100,t0:Date.now(),text:`Đã lấy ${num(sum(R,d=>d.x?d.x.orders.length:0))} đơn 14 ngày, ${num(sum(R,d=>d.nOrders))} đơn 30 ngày, ${num(sum(R,d=>d.x?d.x.prods.length:0))} sản phẩm${x&&x.customers.length?', '+num(sum(R,d=>d.x?d.x.customers.length:0))+' khách':''}.`};syncPanel();setTimeout(()=>{if(syncUI&&syncUI.done){syncUI=null;syncPanel()}},8000)}
 else if(syncUI&&!syncUI.err){syncUI=null;syncPanel()}}})();

/* ---------- nhãn trạng thái kiểu Sapo ---------- */
(()=>{const mo=MAP.orders;MAP.orders=(r,st)=>Object.assign(mo(r,st),{ad:r[25]||'',wd:r[26]||'',dis:r[27]||0,shp:r[28]||0,sub:r[29]||0,cid:r[30]||0,ref:r[31]||'',xo:r[32]||'',co:r[33]||'',gw:r[34]||'',tg:r[35]||''});
 const mc=MAP.customers;MAP.customers=(r,st)=>Object.assign(mc(r,st),{e:r[9]||'',note:r[10]||''});const mp=MAP.prods;MAP.prods=(r,st)=>Object.assign(mp(r,st),{vid:r[14]||0,g:r[15]||0});spCache={}})();
const FIN={paid:['Đã thanh toán','g'],pending:['Chưa thanh toán','y'],refunded:['Đã hoàn tiền','g'],partially_refunded:['Hoàn tiền 1 phần','y'],partially_paid:['Thanh toán 1 phần','y'],authorized:['Đã xác thực','g'],voided:['Đã huỷ','g']};
const finP=o=>{const f=FIN[o.fin]||[o.fin||'—','g'];return `<span class="pill ${f[1]}">${f[0]}</span>`};
const procP=o=>{const s=ost(o);if(s==='huy')return '<span class="pill g">Đã huỷ</span>';const done=o.fo||o.ss||['bangiao','danggiao','dagiao'].includes(s);return `<span class="pill ${done?'g':'y'}">${done?'Đã xử lý':'Chưa xử lý'}</span>`};
const PILL={xacnhan:'y',xuly:'y',donggoi:'b',bangiao:'b',danggiao:'b',dagiao:'gr',hoan:'r',huy:'g'};
const stP=o=>{const s=ost(o);return `<span class="pill ${PILL[s]}">${OSTL[s][1]}</span>`};
const shipSvc=o=>esc(o.tc||'—');
const pMap=()=>{const k='pm'+(spCache.prods?.key||'');if(spCache._pm&&spCache._pm.k===k)return spCache._pm.v;const v={};SP('prods').forEach(p=>{if(p.sku)v[p.sku]=p});spCache._pm={k,v};return v};

/* ---------- TỔNG QUAN kiểu Sapo ---------- */
let dPer='today';
function ordRange(per){const d0=new Date();d0.setHours(0,0,0,0);const t=d0.getTime(),D=864e5;
 return {today:[t,t+D,t-D,t],yest:[t-D,t,t-2*D,t-D],d7:[t-6*D,t+D,t-13*D,t-6*D]}[per]}
function ordStats(a,b){const L=SP('orders').filter(o=>{const x=new Date(o.t).getTime();return x>=a&&x<b});const ok=L.filter(o=>!o.x);
 return {n:L.length,ok:ok.length,rev:sum(ok,o=>o.tot),qty:sum(ok,o=>sum(o.it,i=>i[1])),x:L.length-ok.length,L,okL:ok}}
const pct=(a,b)=>b?Math.round((a-b)/b*100):null;const delta=(a,b)=>{const p=pct(a,b);return p==null?'':`<span class="${p>=0?'up':'dn'}">${p>=0?'▲':'▼'} ${Math.abs(p)}%</span>`};
function revChart(){const all=SP('orders'),days=[];const d0=new Date();d0.setHours(0,0,0,0);
 for(let i=13;i>=0;i--){const a=d0.getTime()-i*864e5;days.push({a,lab:fd(a).slice(0,5),ch:{}})}
 all.forEach(o=>{if(o.x)return;const x=new Date(o.t).getTime();const d=days.find(z=>x>=z.a&&x<z.a+864e5);if(d)d.ch[o.s]=(d.ch[o.s]||0)+o.tot});
 const tot=d=>sum(Object.values(d.ch),v=>v),mx=Math.max(...days.map(tot),1),W=700,H=220,bw=W/days.length,col={shopee:'#ee4d2d',tiktokshop:'#1f2937',pos:'#0088ff',lazada:'#3b47d6'};
 const chs=[...new Set(all.map(o=>o.s))];
 return `<svg class="ch2" viewBox="0 0 ${W} ${H+28}" width="100%" role="img" aria-label="Doanh thu 14 ngày">${[.25,.5,.75,1].map(f=>`<line x1="0" x2="${W}" y1="${H-H*f}" y2="${H-H*f}" stroke="var(--line)"/><text x="2" y="${H-H*f-3}" font-size="10" fill="var(--mute)">${num(mx*f/1e6)}tr</text>`).join('')}
 ${days.map((d,i)=>{let y=H;return chs.map(c=>{const v=d.ch[c]||0,h=v/mx*(H-10);y-=h;return h?`<rect x="${i*bw+bw*.18}" y="${y}" width="${bw*.64}" height="${h}" fill="${col[c]||'#9aa5b1'}" rx="2"><title>${d.lab} · ${chn(c)}: ${vnd(v)}</title></rect>`:''}).join('')+`<text x="${i*bw+bw/2}" y="${H+16}" font-size="10.5" text-anchor="middle" fill="var(--mute)">${d.lab}</text>`}).join('')}</svg>
 <div class="row small" style="gap:14px">${chs.map(c=>`<span><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${col[c]||'#9aa5b1'};margin-right:5px"></i>${esc(chn(c))}</span>`).join('')}</div>`}
PAGES['tong-quan'].render=function(){
 const u=me(),r=role(),adm=r==='admin',has=SP('orders').length>0,rg=ordRange(dPer),cur=ordStats(rg[0],rg[1]),prev=ordStats(rg[2],rg[3]);
 const all=SP('orders'),c=k=>all.filter(o=>ost(o)===k).length,t0=today();
 const myTasks=S.tasks.filter(t=>t.status!=='done'&&t.assignee===u.id),late=myTasks.filter(t=>t.due&&t.due<t0);
 const top={};cur.okL.forEach(o=>o.it.forEach(i=>{const k=i[0]||i[3];const x=top[k]=top[k]||{q:0,r:0,n:i[3]};x.q+=i[1];x.r+=i[1]*i[2]}));
 const tops=Object.entries(top).sort((a,b)=>b[1].q-a[1].q).slice(0,6),pm=pMap();
 const sp=SP('prods'),het=sp.filter(p=>p.stock<=0&&!p.combo&&p.status==='active').length,need=S.products.filter(p=>['het','can'].includes(fc(p).st)).length;
 const myTs=S.ts.find(x=>x.userId===u.id&&x.date===t0&&!x.out),h=new Date().getHours();
 const per=`<select data-act="dper" style="width:auto">${[['today','Hôm nay'],['yest','Hôm qua'],['d7','7 ngày qua']].map(([v,l])=>`<option value="${v}" ${dPer===v?'selected':''}>${l}</option>`).join('')}</select>`;
 const todo=[['Chờ xác nhận','xacnhan'],['Chờ xử lý','xuly'],['Chờ đóng gói','donggoi'],['Chờ bàn giao','bangiao'],['Đang giao','danggiao'],['Hoàn / trả hàng','hoan']];
 return `<div class="ph"><div><h1>${h<11?'Chào buổi sáng':h<14?'Chào buổi trưa':h<18?'Chào buổi chiều':'Chào buổi tối'}, ${esc(u.name.split(' ').pop())}</h1><div class="small mute">${fd(Date.now())} · ${has?'Sapo cập nhật '+fdt(spAt()):'chưa đồng bộ Sapo'}</div></div><div class="row">${myTs?`<span class="small mute">Vào ca ${myTs.in}</span><button class="btn s" data-act="ts_out" data-id="${myTs.id}">Kết thúc ca</button>`:`<button class="btn s o" data-act="ts_in">${svg('clock')}Chấm công vào ca</button>`}</div></div>
 ${has?'':`<div class="card warn" style="margin-bottom:16px"><b>Chưa có dữ liệu Sapo.</b> Bấm <b>Đồng bộ Sapo</b> ở thanh trên cùng (cần tiện ích Coobe Store 1.6, trình duyệt đã đăng nhập Sapo). Lần đầu mất 1–2 phút, có thanh tiến trình ở góc phải.</div>`}
 <div class="dash"><div style="display:grid;gap:16px;align-content:start">
 ${adm?`<div class="card"><div class="row" style="margin-bottom:12px"><h3 class="grow">Kết quả kinh doanh</h3>${per}</div><div class="kr">
  <div><span>Doanh thu</span><b>${vnd(cur.rev)}</b>${delta(cur.rev,prev.rev)}</div><div><span>Tổng đơn</span><b>${num(cur.n)}</b>${delta(cur.n,prev.n)}</div><div><span>Giá trị TB đơn</span><b>${vnd(cur.ok?cur.rev/cur.ok:0)}</b>${delta(cur.ok?cur.rev/cur.ok:0,prev.ok?prev.rev/prev.ok:0)}</div><div><span>Số lượng hàng bán</span><b>${num(cur.qty)}</b>${delta(cur.qty,prev.qty)}</div></div>
  <div class="small mute" style="margin-top:8px">So với ${dPer==='today'?'hôm qua':dPer==='yest'?'hôm kia':'7 ngày trước đó'} · ${cur.x} đơn huỷ</div></div>`:''}
 <div class="card"><h3 style="margin-bottom:6px">Đơn hàng cần xử lý</h3><div class="grid g3" style="gap:0 20px" ><div class="todo">${todo.slice(0,3).map(([l,k])=>`<a href="#don-hang~${k}"><span>${l}</span><b class="${c(k)&&k!=='danggiao'?'hot':''}">${c(k)}</b></a>`).join('')}</div><div class="todo">${todo.slice(3).map(([l,k])=>`<a href="#${k==='bangiao'?'ban-giao':'don-hang~'+k}"><span>${l}</span><b>${c(k)}</b></a>`).join('')}</div>
  <div class="todo"><a href="#don-hang~tre"><span>Sắp / trễ hạn bàn giao</span><b class="${all.filter(o=>lateShip(o)||soonShip(o)).length?'hot':''}">${all.filter(o=>lateShip(o)||soonShip(o)).length}</b></a><a href="#van-chuyen"><span>Giao quá hạn</span><b class="${all.filter(overdue).length?'hot':''}">${all.filter(overdue).length}</b></a><a href="#hoan"><span>Hàng hoàn chưa nhập Sapo</span><b>${S.rma.filter(x=>!x.sapo&&x.status!=='Xong').length}</b></a></div></div></div>
 ${adm?`<div class="card"><div class="row" style="margin-bottom:8px"><h3 class="grow">Biểu đồ doanh thu 14 ngày</h3><a class="small" href="#bao-cao">Báo cáo chi tiết ›</a></div>${has?revChart():'<div class="empty">Chưa có dữ liệu</div>'}</div>`:''}
 <div class="card" style="padding:4px 10px"><div class="row" style="padding:10px 6px"><h3 class="grow">Sản phẩm bán chạy · ${dPer==='today'?'hôm nay':dPer==='yest'?'hôm qua':'7 ngày'}</h3><a class="small" href="#danh-muc">Tất cả sản phẩm ›</a></div>${tops.length?`<table><tbody>${tops.map(([k,v],i)=>{const p=pm[k];return `<tr class="click" data-act="sp_open" data-v="${esc(k)}"><td style="width:30px">${i+1}</td><td style="width:56px">${thumb(p&&p.img,'')}</td><td><b>${esc(v.n)}</b><div class="small mute">${esc(k)}</div></td><td class="right"><b>${num(v.q)}</b> sp</td>${adm?`<td class="right num">${vnd(v.r)}</td>`:''}<td class="right small mute">tồn ${p?num(p.stock):'—'}</td></tr>`}).join('')}</tbody></table>`:'<div class="empty">Chưa có đơn trong khoảng này.</div>'}</div>
 </div><div style="display:grid;gap:16px;align-content:start">
 <div class="card"><h3 style="margin-bottom:6px">Việc của tôi</h3><div class="todo"><a href="#viec"><span>Đang chờ làm</span><b>${myTasks.length}</b></a><a href="#viec"><span>Quá hạn</span><b class="${late.length?'hot':''}">${late.length}</b></a></div>${myTasks.slice(0,5).map(t=>`<div class="small" style="padding:6px 0;border-bottom:1px solid var(--line)">${t.due&&t.due<t0?'🔴 ':'• '}${esc(t.title)}</div>`).join('')}</div>
 ${r!=='mkt'?`<div class="card"><h3 style="margin-bottom:6px">Kho & nhập hàng</h3><div class="todo"><a href="#gian-hang"><span>Hết hàng đang bán</span><b class="${het?'hot':''}">${het}</b></a><a href="#san-pham"><span>SKU cần nhập</span><b>${need}</b></a><a href="#po"><span>PO đang về</span><b>${S.orders.filter(o=>pst(o)>=1&&pst(o)<=7).length}</b></a><a href="#thanh-toan"><span>Chờ Huyền thanh toán</span><b>${payList().filter(p=>p.status==='Chờ thanh toán').length}</b></a><a href="#bao-hanh"><span>Đang bảo hành</span><b>${S.war.filter(w=>!['Đã trả khách','Huỷ'].includes(w.status)).length}</b></a></div></div>`:''}
 <div class="card"><h3 style="margin-bottom:6px">Chăm sóc & marketing</h3><div class="todo"><a href="#cskh~review"><span>Đánh giá xấu đang xử lý</span><b>${openOf('review').length}</b></a><a href="#cskh~ship"><span>Khiếu nại ĐVVC mở</span><b>${openOf('ship').length}</b></a><a href="#noi-dung"><span>Video đang làm</span><b>${mkList('video').filter(x=>x.status!=='Đã đăng').length}</b></a><a href="#khuyen-mai"><span>Khuyến mãi đang chạy</span><b>${mkList('promo').filter(x=>x.status==='Đang chạy').length}</b></a></div></div>
 </div></div>`};
A.ch_dper=e=>{dPer=e.value;rerender()};

/* ---------- DANH SÁCH ĐƠN HÀNG kiểu Sapo ---------- */
let oPage=1,oSel={},oExp={},oFin='',oSize=50;
PAGES['don-hang'].render=function(arg){if(arg&&arg!==oTab){oTab=arg;oPage=1;oSel={}}
 const all=SP('orders');if(!all.length)return head('Danh sách đơn hàng','Đơn hàng',syncBar())+noData('đơn hàng');
 const base=oFilter(all).filter(o=>!oFin||o.fin===oFin),cnt=k=>base.filter(o=>ost(o)===k).length;
 let L=oTab==='all'?base:oTab==='tre'?base.filter(o=>lateShip(o)||soonShip(o)):base.filter(o=>ost(o)===oTab);L.sort((a,b)=>b.t.localeCompare(a.t));
 const pages=Math.max(1,Math.ceil(L.length/oSize));if(oPage>pages)oPage=pages;const P=L.slice((oPage-1)*oSize,oPage*oSize),nSel=Object.keys(oSel).length;
 const chs=[...new Set(all.map(o=>o.s))],cas=[...new Set(all.map(carr))].sort();
 const tl=[['all','Tất cả',base.length],...OST.map(([k,l])=>[k,l,cnt(k)]),['tre','⚠ Hạn giao',base.filter(o=>lateShip(o)||soonShip(o)).length]];
 const pg=()=>{const b=[];for(let i=1;i<=pages;i++)if(i<=2||i>pages-2||Math.abs(i-oPage)<=2)b.push(i);else if(b[b.length-1]!=='…')b.push('…');return b.map(i=>i==='…'?'<span class="mute">…</span>':`<button class="${i===oPage?'on':''}" data-act="opg" data-v="${i}">${i}</button>`).join('')};
 return head('Danh sách đơn hàng','Đơn hàng · dữ liệu Sapo 14 ngày',`${syncBar()}<button class="btn" data-act="o_xls">Xuất file</button><button class="btn" data-act="o_pick">${svg('list')}Phiếu soạn hàng</button>`)+
 (nSel?`<div class="bulk"><b>Đã chọn ${nSel} đơn</b><button class="btn s a" data-act="ob_pick">In phiếu soạn hàng</button><button class="btn s" data-act="ob_print">In danh sách đơn</button><button class="btn s" data-act="ob_pack">Đánh dấu đã đóng gói</button><button class="btn s" data-act="ob_hand">Đánh dấu đã bàn giao</button><button class="btn s" data-act="ob_xls">Xuất Excel</button><button class="btn s g" data-act="ob_clr">Bỏ chọn</button></div>`:'')+
 tabs(oTab,tl,'otab2')+`<div class="ol"><div class="bar2"><input placeholder="Tìm theo mã đơn hàng, vận đơn, tên / SĐT khách hàng, SKU" value="${esc(oQ)}" data-act="oq" aria-label="Tìm đơn">
 <select data-act="och" aria-label="Kênh bán hàng"><option value="">Kênh bán hàng</option>${chs.map(c=>`<option value="${esc(c)}" ${oCh===c?'selected':''}>${esc(chn(c))}</option>`).join('')}</select>
 <select data-act="oday" aria-label="Ngày đặt hàng">${[['1','Hôm nay'],['3','3 ngày'],['7','7 ngày'],['14','14 ngày']].map(([v,l])=>`<option value="${v}" ${oDay===v?'selected':''}>Ngày đặt: ${l}</option>`).join('')}</select>
 <select data-act="ofin" aria-label="Thanh toán"><option value="">Trạng thái thanh toán</option>${Object.entries(FIN).map(([k,v])=>`<option value="${k}" ${oFin===k?'selected':''}>${v[0]}</option>`).join('')}</select>
 <select data-act="oca" aria-label="Đơn vị vận chuyển"><option value="">Đơn vị vận chuyển</option>${cas.map(c=>`<option ${oCa===c?'selected':''}>${esc(c)}</option>`).join('')}</select></div>
 ${P.length?`<div class="scroll"><table><thead><tr><th style="width:30px"></th><th style="width:30px"><input type="checkbox" class="cb" data-act="osall" ${P.every(o=>oSel[o.i])?'checked':''} aria-label="Chọn trang"></th><th>Mã đơn hàng</th><th>Ngày đặt hàng</th><th>Khách hàng</th><th>Nguồn đơn</th><th class="right">Thành tiền</th><th>Thanh toán</th><th>Xử lý</th><th>Trạng thái</th><th>Dịch vụ vận chuyển</th></tr></thead><tbody>
 ${P.map(o=>`<tr class="click ${o.x?'x':''}" data-act="o_go" data-id="${o.i}"><td><button class="btn s g" data-act="oexp" data-id="${o.i}" aria-label="Xem nhanh sản phẩm">${oExp[o.i]?'▾':'»'}</button></td><td><input type="checkbox" class="cb" data-act="osel" data-id="${o.i}" ${oSel[o.i]?'checked':''} aria-label="Chọn đơn ${esc(o.c)}"></td>
 <td><a class="code" href="#don~${o.i}">${esc(o.c)}</a>${lateShip(o)?' <span class="pill r">trễ hạn</span>':soonShip(o)?' <span class="pill y">sắp hết hạn</span>':''}</td><td>${fdt(o.t)}</td><td>${esc(o.cn)}</td><td>${esc(chn(o.s))}</td><td class="right num">${vnd(o.tot)}</td><td>${finP(o)}</td><td>${procP(o)}</td><td>${stP(o)}</td><td>${shipSvc(o)}</td></tr>
 ${oExp[o.i]?`<tr class="exp"><td></td><td colspan="10">${o.it.map(i=>{const p=pMap()[i[0]];return `<div class="row" style="gap:10px;padding:4px 0">${thumb(p&&p.img,'')}<div class="grow"><b>${esc(i[3])}</b><div class="small mute">${esc(i[0])}</div></div><span>${vnd(i[2])} × <b>${i[1]}</b></span></div>`}).join('')}<div class="small mute">${esc(carr(o))} · ${esc(o.tn||'chưa có vận đơn')} · ${esc([o.dt,o.pv].filter(Boolean).join(', '))}</div></td></tr>`:''}`).join('')}</tbody></table></div>
 <div class="pager"><span class="small mute grow">Hiển thị ${(oPage-1)*oSize+1}–${Math.min(oPage*oSize,L.length)} / ${num(L.length)} đơn</span><select data-act="osize" style="width:auto">${[20,50,100].map(n=>`<option ${oSize===n?'selected':''}>${n}</option>`).join('')}</select>${pg()}</div>`:'<div class="empty">Không có đơn nào ở mục này.</div>'}</div>`};
A.otab2=e=>{go('don-hang~'+e.dataset.v)};A.opg=e=>{oPage=+e.dataset.v;rerender();window.scrollTo(0,0)};A.ch_osize=e=>{oSize=+e.value;oPage=1;rerender()};A.ch_ofin=e=>{oFin=e.value;oPage=1;rerender()};
A.oexp=e=>{const k=e.dataset.id;if(oExp[k])delete oExp[k];else oExp[k]=1;rerender()};
A.ch_osel=e=>{if(e.checked)oSel[e.dataset.id]=1;else delete oSel[e.dataset.id];rerender()};
A.ch_osall=e=>{document.querySelectorAll('[data-act=osel]').forEach(c=>{if(e.checked)oSel[c.dataset.id]=1;else delete oSel[c.dataset.id]});rerender()};
A.ob_clr=()=>{oSel={};rerender()};
A.o_go=e=>go('don~'+e.dataset.id);
const selOrders=()=>SP('orders').filter(o=>oSel[o.i]);
A.ob_pick=()=>{const L=selOrders(),m={};L.forEach(o=>o.it.forEach(i=>{const k=i[0]||i[3];const x=m[k]=m[k]||{sku:i[0],name:i[3],q:0,o:new Set()};x.q+=i[1];x.o.add(o.c)}));window._pick={title:'Phiếu soạn hàng '+fdt(Date.now()),rows:Object.values(m).sort((a,b)=>b.q-a.q),n:L.length};A.o_pickprint()};
A.ob_print=()=>{const L=selOrders();printHTML('Danh sách đơn',`<h1>Danh sách ${L.length} đơn – ${fdt(Date.now())}</h1><table><thead><tr><th>#</th><th>Mã đơn</th><th>Kênh</th><th>Khách</th><th>Sản phẩm</th><th class="r">Tổng</th><th>Vận đơn</th></tr></thead><tbody>${L.map((o,i)=>`<tr><td>${i+1}</td><td><b>${esc(o.c)}</b></td><td>${esc(chn(o.s))}</td><td>${esc(o.cn)}<br>${esc(o.cp)}</td><td>${o.it.map(x=>esc((x[0]||x[3])+' ×'+x[1])).join('<br>')}</td><td class="r">${vnd(o.tot)}</td><td>${esc(carr(o))}<br><b>${esc(o.tn)}</b></td></tr>`).join('')}</tbody></table>`)};
A.ob_pack=()=>{selOrders().forEach(o=>kvSet(o.c,{packAt:Date.now(),packBy:authUid,carrier:carr(o),date:today()}));oSel={};refresh();toast('Đã đánh dấu đóng gói')};
A.ob_hand=()=>{selOrders().forEach(o=>kvSet(o.c,{handAt:Date.now(),handBy:authUid,carrier:carr(o),date:today()}));oSel={};refresh();toast('Đã đánh dấu bàn giao')};
A.ob_xls=()=>{const L=selOrders();xlsxOut('don-chon-'+today()+'.xlsx',[['Mã đơn','Ngày','Kênh','Khách','SĐT','Địa chỉ','SKU x SL','Tổng','Thanh toán','ĐVVC','Vận đơn','Trạng thái'],...L.map(o=>[o.c,fdt(o.t),chn(o.s),o.cn,o.cp,[o.ad,o.wd,o.dt,o.pv].filter(Boolean).join(', '),itemsTxt(o),o.tot,(FIN[o.fin]||[o.fin])[0],carr(o),o.tn,OSTL[ost(o)][1]])],[14,12,11,20,12,40,40,11,14,14,18,13])};
/* nút xem đơn trong các trang khác mở trang chi tiết */
A.o_view=e=>{closeModal();go('don~'+e.dataset.id)};

/* ---------- CHI TIẾT ĐƠN HÀNG ---------- */
page('don',{t:'Chi tiết đơn',hidden:true,nav:'don-hang',roles:['admin','kho'],render(id){
 const all=SP('orders'),o=all.find(x=>String(x.i)===String(id));if(!o)return head('Không tìm thấy đơn','<a href="#don-hang~all">Đơn hàng</a>')+'<div class="card empty">Đơn không có trong dữ liệu 14 ngày gần nhất. Bấm Đồng bộ Sapo hoặc mở trên Sapo.</div>';
 const k=kvOf(o.c)||{},pm=pMap(),list=curOrders().sort((a,b)=>b.t.localeCompare(a.t)),ix=list.findIndex(x=>x.i===o.i),pv=list[ix-1],nx=list[ix+1];
 const cust=SP('customers').find(c=>(o.cid&&c.id===o.cid)||(o.cp&&c.p===o.cp));const same=o.cp?all.filter(x=>x.cp===o.cp&&x.i!==o.i):[];
 const ec=S.settings.ecombox?S.settings.ecombox.replace('{code}',encodeURIComponent(o.c)).replace('{tracking}',encodeURIComponent(o.tn||'')):'';
 const tl=[['Đặt hàng',o.t],['Xác nhận',o.co],['Tạo vận đơn',o.fo],['Đóng gói',o.pk||(k.packAt?new Date(k.packAt).toISOString():'')],['Bàn giao ĐVVC',o.ho||(k.handAt?new Date(k.handAt).toISOString():'')],['Giao thành công',o.dl]];
 const rma=S.rma.find(x=>x.code===o.c),claim=S.cs.find(x=>x.kind==='ship'&&x.code===o.c),war=S.war.find(x=>x.order===o.c);
 return `<div class="ph"><div><div class="crumb"><a href="#don-hang~${oTab}">‹ Danh sách đơn hàng</a></div><h1>${esc(o.c)} <span style="font-size:14px">${stP(o)} ${finP(o)} ${procP(o)}</span></h1><div class="small mute">${fdt(o.t)} · ${esc(chn(o.s))}${o.ref?' · mã sàn '+esc(o.ref):''}</div></div>
 <div class="row">${pv?`<a class="btn s" href="#don~${pv.i}" title="Đơn trước">‹</a>`:''}${nx?`<a class="btn s" href="#don~${nx.i}" title="Đơn sau">›</a>`:''}<a class="btn" href="${sapoUrl(o.st,'orders/'+o.i)}" target="_blank" rel="noopener">Mở trên Sapo ↗</a><button class="btn" data-act="od_print" data-id="${o.i}">In phiếu</button>${ec?`<a class="btn" href="${esc(ec)}" target="_blank" rel="noopener">Video ecombox ↗</a>`:''}</div></div>
 ${lateShip(o)?'<div class="card warn" style="margin-bottom:12px"><b>Đơn đã quá hạn bàn giao cho ĐVVC</b> – sàn có thể phạt / tự huỷ.</div>':''}${o.x?`<div class="card warn" style="margin-bottom:12px"><b>Đơn đã huỷ</b>${o.xo?' lúc '+fdt(o.xo):''}${o.xr?' – lý do: '+esc(o.xr):''}</div>`:''}
 <div class="det"><div style="display:grid;gap:16px">
 <div class="card"><div class="row" style="margin-bottom:8px"><h3 class="grow" style="margin:0">Sản phẩm (${o.it.length})</h3>${procP(o)}</div><table><thead><tr><th></th><th>Sản phẩm</th><th class="right">Đơn giá</th><th class="right">SL</th><th class="right">Thành tiền</th><th class="right">Tồn</th></tr></thead><tbody>${o.it.map(i=>{const p=pm[i[0]];return `<tr class="click" data-act="sp_open" data-v="${esc(i[0])}"><td style="width:56px">${thumb(p&&p.img,'')}</td><td><b>${esc(i[3])}</b><div class="small mute">${esc(i[0])}${p&&p.vt?' · '+esc(p.vt):''}</div></td><td class="right num">${vnd(i[2])}</td><td class="right"><b>${i[1]}</b></td><td class="right num">${vnd(i[1]*i[2])}</td><td class="right small">${p?num(p.stock):'—'}</td></tr>`}).join('')}</tbody></table></div>
 <div class="card"><div class="row" style="margin-bottom:8px"><h3 class="grow" style="margin:0">Thanh toán</h3>${finP(o)}</div><div class="kv"><span>Tổng tiền hàng</span><b class="right num">${vnd(o.sub||sum(o.it,i=>i[1]*i[2]))}</b><span>Giảm giá</span><span class="right num">${o.dis?'−'+vnd(o.dis):'0đ'}</span><span>Phí giao hàng</span><span class="right num">${vnd(o.shp)}</span><span><b>Khách phải trả</b></span><b class="right num" style="font-size:17px">${vnd(o.tot)}</b><span>Phương thức</span><span class="right">${esc(o.gw||'—')}</span><span>Hoá đơn</span><span class="right">${o.iss==='issued'?'<span class="pill gr">Đã xuất HĐ</span>':'<span class="pill g">Chưa xuất HĐ</span>'}</span></div></div>
 <div class="card"><div class="row"><h3 class="grow" style="margin:0">Đóng gói & giao hàng</h3>${stP(o)}</div><div class="tline">${tl.map(([l,t])=>`<div class="${t?'on':''}">${l}<br><span class="mute" style="font-weight:400">${t?fdt(t):''}</span></div>`).join('')}</div>
 <div class="kv" style="margin-top:14px"><span>Đơn vị vận chuyển</span><span><b>${esc(carr(o))}</b> <span class="mute">(${esc(o.tc||'—')})</span></span><span>Mã vận đơn</span><span><b>${esc(o.tn||'—')}</b> ${o.tn?`<button class="btn s g" data-act="copy" data-v="${esc(o.tn)}">Sao chép</button>`:''}</span>${o.dd?`<span>Hạn bàn giao</span><span>${fdt(o.dd)} ${lateShip(o)?'<span class="pill r">trễ</span>':soonShip(o)?'<span class="pill y">sắp hết hạn</span>':''}</span>`:''}${k.packAt?`<span>Quét đóng gói</span><span>${fdt(k.packAt)} · ${esc(uname(k.packBy))}</span>`:''}${k.handAt?`<span>Quét bàn giao</span><span>${fdt(k.handAt)} · ${esc(uname(k.handBy))}</span>`:''}</div>
 <div class="row" style="margin-top:12px"><button class="btn s" data-act="od_pack" data-id="${o.i}">Đánh dấu đã đóng gói</button><button class="btn s" data-act="od_hand" data-id="${o.i}">Đánh dấu đã bàn giao</button></div></div>
 </div><div style="display:grid;gap:16px">
 <div class="card"><h3>Khách hàng</h3><div><b style="font-size:15px">${cust?`<a href="#kh~${cust.id}">${esc(o.cn)}</a>`:esc(o.cn)}</b></div><div>${esc(o.cp)} ${o.cp?`<button class="btn s g" data-act="copy" data-v="${esc(o.cp)}">Sao chép</button>`:''}</div>${cust?`<div class="small mute" style="margin-top:6px">${cust.oc} đơn · đã chi ${vnd(cust.ts)} · <span class="pill ${seg(cust)==='VIP'?'y':'g'}">${seg(cust)}</span></div>`:''}${same.length?`<div class="small" style="margin-top:6px">${same.length} đơn khác trong 14 ngày: ${same.slice(0,4).map(x=>`<a href="#don~${x.i}">${esc(x.c)}</a>`).join(', ')}</div>`:''}</div>
 <div class="card"><h3>Địa chỉ giao hàng</h3><div>${esc(o.cn)} · ${esc(o.cp)}</div><div class="mute">${esc([o.ad,o.wd,o.dt,o.pv].filter(Boolean).join(', ')||'—')}</div></div>
 <div class="card"><h3>Ghi chú</h3><div>${o.n?esc(o.n):'<span class="mute">Không có ghi chú</span>'}</div>${o.tg?`<div class="small mute" style="margin-top:6px">Tag: ${esc(o.tg)}</div>`:''}</div>
 <div class="card"><h3>Xử lý sau bán</h3><div class="grid" style="gap:8px">
  ${rma?`<a class="btn s" href="#hoan">Phiếu hoàn: ${esc(rma.cond)} · ${esc(rma.status)}</a>`:`<button class="btn s" data-act="o_rma" data-id="${o.i}">Tạo phiếu hàng hoàn</button>`}
  ${claim?`<a class="btn s" href="#cskh~ship">Khiếu nại ĐVVC: ${esc(claim.status)}</a>`:`<button class="btn s" data-act="o_ship" data-id="${o.i}">Khiếu nại vận chuyển</button>`}
  ${war?`<a class="btn s" href="#bao-hanh">Bảo hành: ${esc(war.status)}</a>`:`<button class="btn s" data-act="o_war" data-id="${o.i}">Nhận bảo hành</button>`}
  <button class="btn s" data-act="od_review" data-id="${o.i}">Ghi đánh giá xấu</button><button class="btn s" data-act="od_inv" data-id="${o.i}">Yêu cầu xuất hoá đơn</button></div></div>
 </div></div>`}});
const oById=id=>SP('orders').find(x=>String(x.i)===String(id));
A.od_pack=e=>{const o=oById(e.dataset.id);kvSet(o.c,{packAt:Date.now(),packBy:authUid,carrier:carr(o),date:today()});refresh();toast('Đã đánh dấu đóng gói')};
A.od_hand=e=>{const o=oById(e.dataset.id);kvSet(o.c,{handAt:Date.now(),handBy:authUid,carrier:carr(o),date:today()});refresh();toast('Đã đánh dấu bàn giao')};
A.od_review=e=>{const o=oById(e.dataset.id);mkEdit('review',null,{code:o.c,plat:chn(o.s),cust:o.cn,sku:o.it[0]?.[0]||''})};
A.od_inv=e=>{const o=oById(e.dataset.id);mkEdit('inv',null,{code:o.c,type:'Xuất mới (khách yêu cầu)',buyer:o.cn,amount:o.tot,status:'Chờ xuất'})};
A.od_print=e=>{const o=oById(e.dataset.id);printHTML('Đơn '+o.c,`<h1>Đơn hàng ${esc(o.c)}</h1><div class="m">${fdt(o.t)} · ${esc(chn(o.s))} · ${esc(carr(o))} ${esc(o.tn)}</div><p><b>${esc(o.cn)}</b> – ${esc(o.cp)}<br>${esc([o.ad,o.wd,o.dt,o.pv].filter(Boolean).join(', '))}</p><table><thead><tr><th>SKU</th><th>Sản phẩm</th><th class="r">SL</th><th class="r">Đơn giá</th><th class="r">Thành tiền</th></tr></thead><tbody>${o.it.map(i=>`<tr><td>${esc(i[0])}</td><td>${esc(i[3])}</td><td class="r">${i[1]}</td><td class="r">${vnd(i[2])}</td><td class="r">${vnd(i[1]*i[2])}</td></tr>`).join('')}</tbody></table><p style="text-align:right">Giảm giá: ${vnd(o.dis)} · Phí ship: ${vnd(o.shp)} · <b>Tổng: ${vnd(o.tot)}</b></p>${o.n?'<p>Ghi chú: '+esc(o.n)+'</p>':''}`)};

/* ---------- SẢN PHẨM: danh sách theo sản phẩm + chi tiết ---------- */
let plQ='',plType='',plSt='',plSort='sold',plLim=60;
function soldMap(){const m={};SP('agg').forEach(a=>Object.entries(a.sku).forEach(([k,v])=>{const s=m[k]=m[k]||[0,0];s[0]+=v[0];s[1]+=v[1]}));return m}
function prodGroups(){const g={};SP('prods').forEach(p=>{const k=p.st+'_'+p.pid;const x=g[k]=g[k]||{k,pid:p.pid,st:p.st,name:p.name,img:'',type:p.type,vendor:p.vendor,status:p.status,created:p.created,v:[]};x.v.push(p);if(!x.img&&p.img)x.img=p.img});return Object.values(g)}
PAGES['danh-muc'].render=function(){
 const G=prodGroups();if(!G.length)return head('Danh sách sản phẩm','Sản phẩm',syncBar())+noData('sản phẩm');
 const sold=soldMap(),q=plQ.trim().toLowerCase(),types=[...new Set(G.map(p=>p.type).filter(Boolean))].sort();
 G.forEach(g=>{g.stock=sum(g.v.filter(v=>!v.combo),v=>v.stock);g.sold=sum(g.v,v=>(sold[v.sku]||[0])[0]);g.rev=sum(g.v,v=>(sold[v.sku]||[0,0])[1]);g.pmin=Math.min(...g.v.map(v=>v.price));g.pmax=Math.max(...g.v.map(v=>v.price));g.combo=g.v.every(v=>v.combo);g.out=g.v.filter(v=>!v.combo&&v.stock<=0).length});
 let L=G.filter(g=>(!q||(g.name+' '+g.v.map(v=>v.sku+' '+v.vt+' '+v.bar).join(' ')).toLowerCase().includes(q))&&(!plType||g.type===plType)&&(!plSt||(plSt==='het'?g.out>0:plSt==='ngung'?g.status!=='active':plSt==='combo'?g.combo:plSt==='ban'?g.status==='active':true)));
 L.sort((a,b)=>plSort==='sold'?b.sold-a.sold:plSort==='rev'?b.rev-a.rev:plSort==='stock'?b.stock-a.stock:plSort==='price'?b.pmax-a.pmax:String(b.created).localeCompare(a.created));
 return head('Danh sách sản phẩm','Sản phẩm · '+G.length+' sản phẩm, '+SP('prods').length+' phiên bản',`${syncBar()}<button class="btn" data-act="pg_xls">Xuất file</button><a class="btn" href="#san-pham">Tồn kho & dự báo</a>`)+
 `<div class="grid g4" style="margin-bottom:14px">${kpi('Sản phẩm đang bán',G.filter(g=>g.status==='active').length,'','',true)}${kpi('Phiên bản hết hàng',sum(G.filter(g=>g.status==='active'),g=>g.out),'','gian-hang')}${kpi('Tổng tồn',num(sum(G,g=>g.stock)),'sản phẩm')}${kpi('Bán 30 ngày',num(sum(G,g=>g.sold)),vnd(sum(G,g=>g.rev)))}</div>
 <div class="filters"><input placeholder="Tìm tên, SKU, mã vạch…" value="${esc(plQ)}" data-act="plq" aria-label="Tìm sản phẩm"><select data-act="pltype" aria-label="Loại"><option value="">Loại sản phẩm</option>${types.map(t=>`<option ${plType===t?'selected':''}>${esc(t)}</option>`).join('')}</select>
 <select data-act="plst" aria-label="Trạng thái">${[['','Mọi trạng thái'],['ban','Đang bán'],['het','Có phiên bản hết hàng'],['combo','Combo'],['ngung','Ngừng bán']].map(([v,l])=>`<option value="${v}" ${plSt===v?'selected':''}>${l}</option>`).join('')}</select>
 <select data-act="plsort" aria-label="Sắp xếp">${[['sold','Bán chạy nhất'],['rev','Doanh thu cao'],['stock','Tồn nhiều'],['price','Giá cao'],['new','Mới tạo']].map(([v,l])=>`<option value="${v}" ${plSort===v?'selected':''}>${l}</option>`).join('')}</select></div>
 <div class="plist">${L.slice(0,plLim).map(g=>`<div class="pitem" data-act="sp_open" data-v="${esc(g.v[0].sku)}">${g.img?`<img src="${esc(g.img)}" alt="" loading="lazy">`:'<div class="noimg">Coobe</div>'}<div class="pb"><div class="pn">${esc(g.name)}</div><div class="small mute">${g.v.length} phiên bản${g.type?' · '+esc(g.type):''}</div><div style="margin:6px 0"><b class="num">${g.pmin===g.pmax?vnd(g.pmin):vnd(g.pmin)+' – '+vnd(g.pmax)}</b></div><div class="row" style="gap:6px">${g.combo?'<span class="pill g">combo</span>':`<span class="pill ${g.stock<=0?'r':g.out?'y':'gr'}">tồn ${num(g.stock)}${g.out?' · '+g.out+' hết':''}</span>`}<span class="pill b">bán ${num(g.sold)}/30n</span>${g.status!=='active'?'<span class="pill g">ngừng</span>':''}</div></div></div>`).join('')}</div>
 ${L.length>plLim?`<div class="row" style="justify-content:center;padding:14px"><button class="btn" data-act="pl_more">Xem thêm (${L.length-plLim})</button></div>`:''}`};
A.ch_plq=e=>{plQ=e.value;plLim=60;rerender()};A.ch_pltype=e=>{plType=e.value;rerender()};A.ch_plst=e=>{plSt=e.value;rerender()};A.ch_plsort=e=>{plSort=e.value;rerender()};A.pl_more=()=>{plLim+=120;rerender()};
A.sp_open=e=>{const v=e.dataset.v;if(v)go('sp~'+encodeURIComponent(v))};
page('sp',{t:'Chi tiết sản phẩm',hidden:true,nav:'danh-muc',roles:['admin','kho','mkt','mua'],render(a){
 const sku=decodeURIComponent(a||''),all=SP('prods'),p=all.find(x=>x.sku===sku);
 if(!p)return head('Không tìm thấy sản phẩm','<a href="#danh-muc">‹ Sản phẩm</a>')+`<div class="card empty">Không có SKU <b>${esc(sku)}</b> trong dữ liệu Sapo.</div>`;
 const vars=all.filter(x=>x.st===p.st&&x.pid===p.pid),sold=soldMap(),skus=new Set(vars.map(v=>v.sku)),ords=SP('orders').filter(o=>!o.x&&o.it.some(i=>skus.has(i[0]))).sort((a,b)=>b.t.localeCompare(a.t));
 const imgs=[...new Set(vars.map(v=>v.img).filter(Boolean))],tq=sum(vars,v=>(sold[v.sku]||[0])[0]),tr=sum(vars,v=>(sold[v.sku]||[0,0])[1]),loc=S.products.find(x=>x.sku===sku),f=loc&&fc(loc);
 const pos=S.orders.filter(o=>pst(o)<11&&o.items.some(i=>skus.has(i.sku)));
 return `<div class="ph"><div><div class="crumb"><a href="#danh-muc">‹ Danh sách sản phẩm</a></div><h1>${esc(p.name)}</h1><div class="small mute">${esc(p.type||'')}${p.vendor?' · '+esc(p.vendor):''} · tạo ${fd(p.created)}</div></div><div class="row"><a class="btn" href="${sapoUrl(p.st,'products/'+p.pid)}" target="_blank" rel="noopener">Mở trên Sapo ↗</a>${isAdmin()?`<button class="btn a" data-act="sp_po" data-v="${esc(sku)}">Tạo PO nhập hàng</button>`:''}</div></div>
 <div class="det"><div style="display:grid;gap:16px">
 <div class="card"><h3>Phiên bản (${vars.length})</h3><div class="scroll"><table><thead><tr><th></th><th>Phiên bản / SKU</th><th class="right">Giá bán</th><th class="right">Tồn kho</th><th class="right">Bán 30 ngày</th><th class="right">Doanh thu 30n</th><th>Mã vạch</th></tr></thead><tbody>${vars.map(v=>{const s=sold[v.sku]||[0,0];return `<tr style="${v.sku===sku?'background:var(--soft)':''}"><td style="width:56px">${thumb(v.img,'')}</td><td><b>${esc(v.vt||'Mặc định')}</b><div class="small mute">${esc(v.sku)}</div></td><td class="right num">${vnd(v.price)}${v.cmp>v.price?`<div class="small mute"><s>${vnd(v.cmp)}</s></div>`:''}</td><td class="right">${v.combo?'<span class="pill g">combo</span>':`<span class="pill ${v.stock<=0?'r':v.stock<=5?'y':'gr'}">${num(v.stock)}</span>`}</td><td class="right">${num(s[0])}</td><td class="right num">${vnd(s[1])}</td><td class="small">${esc(v.bar||'—')}</td></tr>`}).join('')}</tbody><tfoot><tr><td colspan="3">Tổng</td><td class="right">${num(sum(vars.filter(v=>!v.combo),v=>v.stock))}</td><td class="right">${num(tq)}</td><td class="right num">${vnd(tr)}</td><td></td></tr></tfoot></table></div></div>
 <div class="card" style="padding:4px 10px"><h3 style="margin:12px 6px">Đơn hàng có sản phẩm này (14 ngày · ${ords.length})</h3>${ords.length?`<table><tbody>${ords.slice(0,40).map(o=>`<tr class="click" data-act="o_go" data-id="${o.i}"><td><a class="code" href="#don~${o.i}">${esc(o.c)}</a></td><td>${fdt(o.t)}</td><td>${esc(o.cn)}</td><td>${esc(chn(o.s))}</td><td class="right">${o.it.filter(i=>skus.has(i[0])).map(i=>'×'+i[1]).join(' ')}</td><td>${stP(o)}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">Không có đơn.</div>'}</div>
 </div><div style="display:grid;gap:16px">
 <div class="card">${imgs.length?`<img src="${esc(imgs[0])}" alt="" style="width:100%;border-radius:8px;aspect-ratio:1;object-fit:cover"><div class="row" style="gap:6px;margin-top:8px">${imgs.slice(1,8).map(i=>`<img src="${esc(i)}" alt="" style="width:52px;height:52px;border-radius:6px;object-fit:cover">`).join('')}</div>`:'<div class="empty">Chưa có ảnh</div>'}</div>
 <div class="card"><h3>Dự báo nhập hàng</h3>${f?`<div class="kv"><span>Bán / ngày</span><b>${f.d.toFixed(1)}</b><span>Còn đủ bán</span><b>${f.left===Infinity?'—':Math.floor(f.left)+' ngày'}</b><span>Đang về (PO)</span><b>${f.oo||0}</b><span>Gợi ý nhập</span><b style="color:var(--brand)">${f.need||0}</b><span>Trạng thái</span><span>${FST[f.st][0]}</span></div>${loc.link?`<a class="btn s" style="margin-top:10px" href="${esc(loc.link)}" target="_blank" rel="noopener">Link 1688 ↗</a>`:''}<button class="btn s" style="margin-top:10px" data-act="pedit" data-id="${loc.id}">Sửa link 1688 / xưởng</button>`:'<p class="small mute">Chưa có trong danh sách dự báo – đồng bộ Sapo để tự thêm.</p>'}</div>
 <div class="card"><h3>PO nhập hàng</h3>${pos.length?pos.map(o=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><a href="#po~${o.id}" class="grow">${o.code}</a>${pchip(o)}</div>`).join(''):'<p class="small mute">Chưa có PO nào cho sản phẩm này.</p>'}</div>
 </div></div>`}});
A.sp_po=e=>{const p=S.products.find(x=>x.sku===e.dataset.v);if(p){pSel={[p.id]:1};A.p2po()}else{const o=newPO({name:'Nhập '+e.dataset.v,items:[{id:uid(),sku:e.dataset.v,title:e.dataset.v,variant:'',qty:1,price:null,target:null,link:''}]});refresh();go('po~'+o.id)}};

/* ---------- KHÁCH HÀNG: chi tiết ---------- */
A.c_view=e=>go('kh~'+e.dataset.id);
page('kh',{t:'Chi tiết khách hàng',hidden:true,nav:'khach-hang',roles:['admin'],render(id){
 const c=SP('customers').find(x=>String(x.id)===String(id));if(!c)return head('Không tìm thấy khách','<a href="#khach-hang">‹ Khách hàng</a>')+'<div class="card empty">Không có khách này.</div>';
 const os=SP('orders').filter(o=>(o.cid&&o.cid===c.id)||(c.p&&o.cp===c.p)).sort((a,b)=>b.t.localeCompare(a.t)),war=S.war.filter(w=>c.p&&w.phone===c.p),rv=mkList('review').filter(r=>os.some(o=>o.c===r.code));
 return `<div class="ph"><div><div class="crumb"><a href="#khach-hang">‹ Khách hàng</a></div><h1>${esc(c.n||'Khách hàng')} <span class="pill ${seg(c)==='VIP'?'y':'g'}">${seg(c)}</span></h1><div class="small mute">Khách từ ${fd(c.t)}</div></div><a class="btn" href="${sapoUrl(c.st,'customers/'+c.id)}" target="_blank" rel="noopener">Mở trên Sapo ↗</a></div>
 <div class="grid g4" style="margin-bottom:16px">${kpi('Tổng chi tiêu',vnd(c.ts),'','',true)}${kpi('Số đơn',c.oc,'')}${kpi('Giá trị TB đơn',vnd(c.oc?c.ts/c.oc:0),'')}${kpi('Đơn gần nhất',esc(c.lo||'—'),'')}</div>
 <div class="det"><div class="card" style="padding:4px 10px"><h3 style="margin:12px 6px">Đơn hàng 14 ngày gần nhất (${os.length})</h3>${os.length?`<table><tbody>${os.map(o=>`<tr class="click" data-act="o_go" data-id="${o.i}"><td><a class="code" href="#don~${o.i}">${esc(o.c)}</a></td><td>${fdt(o.t)}</td><td class="small">${esc(itemsTxt(o))}</td><td class="right num">${vnd(o.tot)}</td><td>${stP(o)}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">Không có đơn trong 14 ngày.</div>'}</div>
 <div style="display:grid;gap:16px"><div class="card"><h3>Liên hệ</h3><div class="kv"><span>SĐT</span><span>${esc(c.p||'—')} ${c.p?`<button class="btn s g" data-act="copy" data-v="${esc(c.p)}">Sao chép</button>`:''}</span><span>Email</span><span>${esc(c.e||'—')}</span><span>Tỉnh</span><span>${esc(c.pv||'—')}</span><span>Tag</span><span>${esc(c.tg||'—')}</span></div>${c.note?`<div class="note">${esc(c.note)}</div>`:''}</div>
 <div class="card"><h3>Hậu mãi</h3><div class="small">${war.length} phiếu bảo hành · ${rv.length} đánh giá xấu</div>${war.map(w=>`<div class="small">• ${esc(w.sku)} – ${esc(w.status)}</div>`).join('')}</div></div></div>`}});

/* ---------- THANH TOÁN CHO HUYỀN ---------- */
const payList=()=>S.mk.filter(x=>x.kind==='pay');
const PAYST=['Chờ thanh toán','Đã thanh toán','Đã đối chiếu','Huỷ'];
const PAYM=['1688 – thanh toán trên đơn','Alipay','WeChat Pay','Chuyển khoản ngân hàng TQ','Tiền mặt','Khác'];
let payTab='Chờ thanh toán';
page('thanh-toan',{t:'Thanh toán cho Huyền',icon:'yuan',group:'Nhập hàng',roles:['admin','mua'],badge:()=>payList().filter(p=>p.status==='Chờ thanh toán').length,render(){
 const L=payList().sort((a,b)=>b.created-a.created),bal=sum(S.fund,f=>f.cny),wait=L.filter(p=>p.status==='Chờ thanh toán'),wsum=sum(wait,p=>p.cny),adm=isAdmin();
 const rows=payTab==='all'?L:L.filter(p=>p.status===payTab);
 return head('Thanh toán cho Huyền','Nhập hàng Trung Quốc · yêu cầu → Huyền thanh toán → gửi bill → đối chiếu',adm?`<button class="btn a" data-act="pay_new">${svg('plus')}Gửi yêu cầu thanh toán</button><button class="btn" data-act="fund" data-v="in">Chuyển tệ cho Huyền</button>`:'')+
 `<div class="grid g4" style="margin-bottom:14px">${kpi('Chờ Huyền thanh toán',wait.length,cny(wsum),'',wait.length>0)}${kpi('Quỹ tệ Huyền đang giữ',cny(bal),'≈ '+vnd(bal*S.settings.rate),'quy-te')}${kpi('Cần chuyển thêm',cny(Math.max(0,wsum-bal)),wsum>bal?'quỹ đang thiếu so với yêu cầu chờ':'quỹ đủ')}${kpi('Đã thanh toán tháng này',cny(sum(L.filter(p=>p.paidAt&&ym(p.paidAt)===ym(Date.now())),p=>p.paid||p.cny)),'')}</div>
 ${tabs(payTab,[...PAYST.map(s=>[s,s,L.filter(p=>p.status===s).length]),['all','Tất cả',L.length]],'paytab')}
 <div class="ol">${rows.length?`<div class="scroll"><table><thead><tr><th>Yêu cầu</th><th>PO</th><th>Người nhận tiền</th><th>Hình thức</th><th class="right">Số tệ</th><th>Hạn</th><th>Trạng thái</th><th></th></tr></thead><tbody>${rows.map(p=>{const o=p.po&&S.orders.find(x=>x.id===p.po);return `<tr class="click" data-act="pay_view" data-id="${p.id}"><td><b>${esc(p.title)}</b><div class="small mute">${fdt(p.created)} · ${esc(uname(p.by))}</div></td><td>${o?`<a href="#po~${o.id}" onclick="event.stopPropagation()">${o.code}</a>`:'—'}</td><td>${esc(p.payee||'—')}</td><td class="small">${esc(p.method||'')}</td><td class="right num"><b>${cny(p.cny)}</b>${p.paid&&p.paid!==p.cny?`<div class="small mute">trả ${cny(p.paid)}</div>`:''}</td><td>${p.due?fd(p.due):'—'}${p.due&&p.due<today()&&p.status==='Chờ thanh toán'?' <span class="pill r">trễ</span>':''}</td><td><span class="pill ${p.status==='Chờ thanh toán'?'y':p.status==='Huỷ'?'g':'gr'}">${esc(p.status)}</span>${p.proof?' 🧾':''}</td><td>${p.status==='Chờ thanh toán'?`<button class="btn s a" data-act="pay_done" data-id="${p.id}">Đã thanh toán</button>`:p.status==='Đã thanh toán'&&adm?`<button class="btn s" data-act="pay_ok" data-id="${p.id}">Đối chiếu</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Không có yêu cầu nào ở mục này.</div>'}</div>`}});
A.paytab=e=>{payTab=e.dataset.v;rerender()};
A.pay_new=e=>{const po=e.dataset.po?S.orders.find(x=>x.id===e.dataset.po):null,ops=S.orders.filter(o=>pst(o)>=0&&pst(o)<=3);
 modal('Gửi yêu cầu thanh toán cho Huyền',`<div class="grid g2" style="gap:0 12px"><label style="grid-column:1/-1">Nội dung<input name="title" required value="${esc(po?'Thanh toán '+po.code+' '+(po.name||''):'')}"></label>
 <label>Gắn với PO<select name="po"><option value="">— Không —</option>${ops.map(o=>`<option value="${o.id}" ${po&&po.id===o.id?'selected':''}>${o.code} · ${esc(o.name||'')} · ${cny(poCny(o))}</option>`).join('')}</select></label><label>Số tiền (¥)<input name="cny" type="number" step="0.01" min="0.01" required value="${po?(+poCny(po).toFixed(2)):''}"></label>
 <label>Hình thức<select name="method">${PAYM.map(m=>`<option>${m}</option>`).join('')}</select></label><label>Người nhận tiền / shop<input name="payee" value="${esc(po?.shop||'')}"></label>
 <label style="grid-column:1/-1">Thông tin nhận tiền (tài khoản Alipay, link đơn 1688, mã QR…)<textarea name="info" rows="2"></textarea></label>
 <label>Hạn thanh toán<input name="due" type="date" value="${today()}"></label><label>Ghi chú<input name="note"></label></div><p class="small mute">Huyền nhận thông báo, tự thanh toán trên 1688 / Alipay rồi bấm "Đã thanh toán", nhập mã giao dịch và ảnh bill. App không tự trả tiền.</p>`,d=>{
  const p={id:'pay_'+uid(),kind:'pay',title:d.title,po:d.po,cny:n2(d.cny),method:d.method,payee:d.payee,info:d.info,due:d.due,note:d.note,status:'Chờ thanh toán',created:Date.now(),by:authUid};S.mk.push(p);
  const hu=byName('Huyền');if(hu&&!hu.noLogin)notify(hu.id,`Yêu cầu thanh toán ${cny(p.cny)}: ${p.title}`,'thanh-toan');else notifyRole('mua',`Yêu cầu thanh toán ${cny(p.cny)}: ${p.title}`,'thanh-toan');closeModal();refresh();toast('Đã gửi yêu cầu cho Huyền')},'Gửi Huyền',{wide:true})};
function imgToData(file,max=1100){return new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);let q=.75,d=c.toDataURL('image/jpeg',q);while(d.length>600000&&q>.3){q-=.1;d=c.toDataURL('image/jpeg',q)}res(d)};im.onerror=rej;im.src=fr.result};fr.onerror=rej;fr.readAsDataURL(file)})}
let payImg='';
A.pay_done=e=>{const p=payList().find(x=>x.id===e.dataset.id);payImg='';
 modal('Xác nhận đã thanh toán',`<p><b>${esc(p.title)}</b> · ${cny(p.cny)} · ${esc(p.method)} · ${esc(p.payee||'')}</p>${p.info?`<div class="note">${esc(p.info)}</div>`:''}<div class="grid g2" style="gap:0 12px"><label>Số tiền thực trả (¥)<input name="paid" type="number" step="0.01" required value="${p.cny}"></label><label>Mã giao dịch / mã đơn 1688<input name="txn" required></label></div>
 <label>Ảnh bill / chụp màn hình thanh toán<input type="file" accept="image/*" data-act="payimg"></label><div id="payprev"></div><label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" name="fund" checked style="width:18px;height:18px">Trừ vào quỹ tệ</label>`,d=>{
  Object.assign(p,{status:'Đã thanh toán',paid:n2(d.paid),txn:d.txn,proof:payImg||p.proof||'',paidAt:Date.now(),paidBy:authUid});
  if(d.fund){S.fund.push({id:uid(),cny:-(p.paid||p.cny),rate:S.settings.rate,note:'Thanh toán: '+p.title,orderId:p.po||'',t:Date.now(),by:authUid});p.funded=true}
  const o=p.po&&S.orders.find(x=>x.id===p.po);if(o){o.paidCny=(+o.paidCny||0)+(p.paid||p.cny);if(!o.buy1688)o.buy1688=d.txn;if(pst(o)<3)setPO(o,3,'Đã thanh toán '+cny(p.paid||p.cny))}
  notifyRole('admin',`${uname(authUid)} đã thanh toán ${cny(p.paid||p.cny)}: ${p.title}`,'thanh-toan');closeModal();refresh();toast('Đã ghi nhận thanh toán')},'Xác nhận đã thanh toán')};
A.ch_payimg=async e=>{const f=e.files[0];if(!f)return;try{payImg=await imgToData(f);$('#payprev').innerHTML=`<img class="proof" src="${payImg}" alt="Bill">`}catch(x){toast('Không đọc được ảnh',true)}};
A.pay_ok=e=>{const p=payList().find(x=>x.id===e.dataset.id);p.status='Đã đối chiếu';p.okAt=Date.now();refresh();toast('Đã đối chiếu')};
A.pay_view=e=>{const p=payList().find(x=>x.id===e.dataset.id),o=p.po&&S.orders.find(x=>x.id===p.po);
 modal(p.title,`<div class="kv"><span>Số tiền</span><b>${cny(p.cny)} ≈ ${vnd(p.cny*S.settings.rate)}</b><span>Hình thức</span><span>${esc(p.method)}</span><span>Người nhận</span><span>${esc(p.payee||'—')}</span><span>PO</span><span>${o?`<a href="#po~${o.id}">${o.code}</a>`:'—'}</span><span>Hạn</span><span>${p.due?fd(p.due):'—'}</span><span>Trạng thái</span><span>${esc(p.status)}</span>${p.paidAt?`<span>Đã trả</span><span>${cny(p.paid)} · ${fdt(p.paidAt)} · ${esc(uname(p.paidBy))}</span><span>Mã giao dịch</span><span>${esc(p.txn||'')}</span>`:''}</div>${p.info?`<div class="note">${esc(p.info)}</div>`:''}${p.note?`<p class="small">${esc(p.note)}</p>`:''}${p.proof?`<img class="proof" src="${p.proof}" alt="Bill thanh toán">`:''}`,null,'',{extra:`${p.status==='Chờ thanh toán'?`<button type="button" class="btn a" data-act="pay_done" data-id="${p.id}">Đã thanh toán</button>`:''}${isAdmin()&&p.status!=='Huỷ'?`<button type="button" class="btn d" data-act="pay_cancel" data-id="${p.id}">Huỷ yêu cầu</button>`:''}`})};
A.pay_cancel=e=>{const p=payList().find(x=>x.id===e.dataset.id);if(p.funded){S.fund.push({id:uid(),cny:+(p.paid||p.cny),rate:S.settings.rate,note:'Hoàn quỹ do huỷ: '+p.title,t:Date.now(),by:authUid});p.funded=false}p.status='Huỷ';closeModal();refresh()};
/* nút trên PO */
(()=>{const o=poDetail;poDetail=function(id){const h=o(id),po=S.orders.find(x=>x.id===id);if(!po||!isAdmin())return h;const pays=payList().filter(p=>p.po===id);
 return h.replace('</h1></div><div class="row">',`</h1>${pays.length?`<div class="small">${pays.map(p=>`<span class="pill ${p.status==='Chờ thanh toán'?'y':'gr'}">${cny(p.cny)} · ${esc(p.status)}</span>`).join(' ')}</div>`:''}</div><div class="row"><button class="btn a" data-act="pay_new" data-po="${id}">Gửi Huyền thanh toán</button>`)}})();
/* trang cần mua của Huyền hiện yêu cầu thanh toán */
(()=>{const P=PAGES['can-mua'],R=P.render;P.render=a=>{const w=payList().filter(p=>p.status==='Chờ thanh toán');return (w.length?`<div class="card warn" style="margin-bottom:14px"><b>${w.length} yêu cầu thanh toán đang chờ (${cny(sum(w,p=>p.cny))})</b> <a href="#thanh-toan">Mở danh sách ›</a></div>`:'')+R(a)}})();

/* ---------- các tab theo menu ---------- */
(()=>{const P=PAGES['cskh'],R=P.render;P.render=a=>{if(a&&['review','ship','tpl'].includes(a))csTab=a;return R()}})();
A.cstab=e=>go('cskh~'+e.dataset.v);
