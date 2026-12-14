/* =========================================================
   Coobe Store v5 – xem đơn cũ tới 90 ngày (lấy thẳng từ Sapo), sửa tiền đơn hàng,
   Marketing dùng số liệu thật, Nhân sự chi tiết, gọn menu
   ========================================================= */
(()=>{const st=document.createElement('style');st.textContent=`
.mtx td,.mtx th{text-align:center}.mtx td:first-child,.mtx th:first-child{text-align:left}.ok2{color:var(--ok);font-weight:700}.no2{color:#c0c6cf}
.av2{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:800;flex:none}
.prow{display:flex;gap:10px;align-items:center}.inshift{display:inline-flex;align-items:center;gap:5px;color:var(--ok);font-weight:600;font-size:13px}.inshift::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--ok)}
.bars7{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;align-items:end;height:90px}.bars7 div{background:var(--brand);border-radius:4px 4px 0 0;min-height:2px}.bars7l{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;font-size:11px;color:var(--mute);text-align:center}
.prow b{white-space:nowrap}.nsT table.st{min-width:980px}.mask{font-size:12px;color:var(--mute);margin-top:6px}
`;document.head.appendChild(st)})();
const ROLECOL={admin:'#0088ff',mua:'#e88a00',kho:'#0db473',mkt:'#7a5af8'};

/* ---------- tiền hàng trong đơn: giá gốc − giảm giá = khách trả ---------- */
(()=>{const mo=MAP.orders;MAP.orders=(r,st)=>{const o=mo(r,st),g=sum(o.it||[],i=>i[1]*i[2]);if(g)o.sub=g;return o};spCache={}})();

/* ---------- đơn cũ hơn 14 ngày: lấy thẳng từ Sapo khi cần (chỉ xem, không lưu lên máy chủ) ---------- */
let HIST=[],HISTR=null;
const _SPv5=SP;SP=function(ds){const v=_SPv5(ds);if(ds!=='orders'||!HIST.length)return v;const k=HIST.length+'_'+v.length+'_'+((spCache.orders&&spCache.orders.key)||'');
 if(spCache._ho&&spCache._ho.k===k)return spCache._ho.v;const ids=new Set(v.map(o=>o.i));const m=v.concat(HIST.filter(o=>!ids.has(o.i)));spCache._ho={k,v:m};return m};
const extVer=()=>(document.documentElement.dataset.coobeVer||'0').split('.').map(Number);
async function loadHist(days){
 if(!hasExt()){syncUI={err:'Cần tiện ích Coobe Store trên trình duyệt này để lấy đơn cũ từ Sapo.',t0:Date.now()};return syncPanel()}
 const v=extVer();if(v[0]===1&&v[1]<8){syncUI={err:'Xem đơn cũ hơn 14 ngày cần tiện ích bản 1.8 – gỡ bản cũ, cài Coobe-Store-tien-ich-1.8.zip rồi tải lại trang.',t0:Date.now()};return syncPanel()}
 const from=dAgo(days-1),to=dAgo(14);if(HISTR&&HISTR.from<=from)return;
 const got=[];
 for(const st of sapoStores()){const nonce='h'+uid();syncUI={t0:Date.now(),text:`Đang lấy đơn ${fd(from)} – ${fd(to)} từ Sapo…`,pct:2};syncPanel();
  const res=await new Promise(ok=>{let tm;const on=ev=>{const d=ev.data;if(ev.source!==window||!d||d.nonce!==nonce)return;
    if(d.type==='COOBE_PROGRESS'){syncUI=Object.assign(syncUI||{t0:Date.now()},{text:'Đơn cũ · '+d.text,pct:d.pct});syncPanel()}
    if(d.type==='COOBE_PRODUCT'){clearTimeout(tm);window.removeEventListener('message',on);ok(d.product||{})}};
   window.addEventListener('message',on);window.postMessage({type:'COOBE_SAPO',store:st,q:{from,to},nonce},location.origin);tm=setTimeout(()=>{window.removeEventListener('message',on);ok({error:'Quá 7 phút chưa nhận được dữ liệu'})},420000)});
  if(res.error||!res.data){syncUI={err:res.error||'Không nhận được dữ liệu',t0:Date.now()};return syncPanel()}
  (res.data.orders||[]).forEach(r=>got.push(MAP.orders(r,st)))}
 HIST=got;HISTR={from,to};spCache={};
 syncUI={done:1,pct:100,t0:Date.now(),text:`Đã lấy ${num(got.length)} đơn từ ${fd(from)} đến ${fd(to)}. Chỉ xem trên máy này, không lưu lên máy chủ.`};syncPanel();setTimeout(()=>{if(syncUI&&syncUI.done){syncUI=null;syncPanel()}},7000);rerender()}
A.ch_oday=e=>{oDay=e.value;oPage=1;rerender();if(+e.value>14)loadHist(+e.value)};
(()=>{const P=PAGES['don-hang'],R=P.render;P.render=a=>{let h=R(a);
 const opts=[['1','Hôm nay'],['3','3 ngày'],['7','7 ngày'],['14','14 ngày'],['30','30 ngày'],['60','60 ngày'],['90','90 ngày']];
 h=h.replace(/<select data-act="oday"[\s\S]*?<\/select>/,`<select data-act="oday" aria-label="Ngày đặt hàng">${opts.map(([v,l])=>`<option value="${v}" ${oDay===v?'selected':''}>Ngày đặt: ${l}</option>`).join('')}</select>`);
 if(+oDay>14&&!(HISTR&&HISTR.from<=dAgo(+oDay-1)))h=h.replace('<div class="small mute" style="padding:8px 12px',`<div class="note" style="margin:8px 12px">Đơn cũ hơn 14 ngày chưa tải. <button class="btn s a" data-act="hist_go">Lấy đơn ${oDay} ngày từ Sapo</button></div><div class="small mute" style="padding:8px 12px`);
 return h}})();
A.hist_go=()=>loadHist(+oDay);

/* ---------- chi tiết đơn: giải thích thông tin bị che ---------- */
(()=>{const P=PAGES['don'],R=P.render;P.render=a=>{const h=R(a),o=SP('orders').find(x=>String(x.i)===String(a));if(!o||!/\*/.test((o.cn||'')+(o.cp||'')+(o.ad||'')))return h;
 return h.replace('<h3>Khách hàng</h3>','<h3>Khách hàng</h3><div class="mask">🔒 '+esc(chn(o.s))+' tự che tên, SĐT, địa chỉ người mua với người bán (Sapo cũng chỉ nhận bản đã che). Thông tin đầy đủ chỉ in trên phiếu giao hàng của sàn.</div>')}})();

/* ---------- MARKETING: số liệu thật từ Sapo ---------- */
function skuStats(){const R=REP(),m={},pm=pMap();const add=(k,arr,f)=>arr.forEach(r=>{const x=m[r[0]]=m[r[0]]||{sku:r[0],n:r[1],vt:r[2],q7:0,q30:0,q90:0,net30:0,gp30:0,ret30:0};f(x,r)});
 add('s7',R.s7,(x,r)=>x.q7=+r[4]||0);add('s30',R.s30,(x,r)=>{x.q30=+r[4]||0;x.net30=+r[3]||0;x.gp30=+r[6]||0;x.ret30=Math.abs(+r[5]||0)});add('s90',R.s90,(x,r)=>x.q90=+r[4]||0);
 SP('prods').forEach(p=>{if(p.combo||!p.sku)return;const x=m[p.sku]=m[p.sku]||{sku:p.sku,n:p.name,vt:p.vt,q7:0,q30:0,q90:0,net30:0,gp30:0,ret30:0};x.stock=p.stock;x.price=p.price;x.img=p.img;x.active=p.status==='active'});
 return Object.values(m).map(x=>{const v7=x.q7/7,v30=x.q30/30;x.v7=v7;x.trend=v30?Math.round((v7-v30)/v30*100):(x.q7?100:0);x.days=v7||v30?Math.floor((x.stock||0)/Math.max(v7,v30)):null;x.rr=x.q30+x.ret30?x.ret30/(x.q30+x.ret30)*100:0;x.val=Math.max(0,x.stock||0)*(x.price||0);x.img=x.img||(pm[x.sku]||{}).img;x._go='sp~'+encodeURIComponent(x.sku);return x})}
let xhTab='up';
const pcol=[{k:'img',l:'',f:v=>thumb(v,''),x:()=>''},{k:'n',l:'Sản phẩm',f:(v,r)=>`<b>${esc(v)}</b><div class="small mute">${esc(r.vt||'')} · ${esc(r.sku)}</div>`,x:(v,r)=>v+(r.vt?' – '+r.vt:'')}];
PAGES['xu-huong'].render=function(){
 if(!hasRep())return head('Phân tích sản phẩm','Marketing')+`<div class="card empty"><b>Chưa có số liệu bán hàng từ Sapo.</b><p>Quản trị bấm <b>Đồng bộ Sapo</b> (tiện ích 1.7 trở lên) là trang này tự có dữ liệu.</p></div>`;
 const all=skuStats();
 const G={up:['🔥 Đang lên',all.filter(x=>x.q7>=5&&x.trend>=30),'trend','Bán 7 ngày gần đây nhanh hơn trung bình 30 ngày ≥ 30% → đẩy quảng cáo, làm thêm video, kiểm tra tồn.'],
  down:['📉 Đang giảm',all.filter(x=>x.q30>=10&&x.trend<=-30),'trend','Bán chậm lại ≥ 30% so với trung bình tháng → kiểm tra giá đối thủ, đánh giá xấu, hết hàng phân loại.'],
  slow:['🐢 Tồn nhiều bán chậm',all.filter(x=>(x.stock||0)>0&&x.q30<=2&&x.active!==false),'val','Còn hàng nhưng 30 ngày bán ≤ 2 → xả kho, combo, giảm giá, video xả kho.'],
  ret:['↩️ Trả hàng nhiều',all.filter(x=>x.q30>=5&&x.rr>=8),'rr','Tỷ lệ trả ≥ 8% → xem lại mô tả, ảnh, chất lượng, đóng gói.'],
  out:['⏳ Sắp hết hàng',all.filter(x=>x.days!=null&&x.days<10&&x.q30>=3),'days','Còn bán được dưới 10 ngày → lên PO nhập gấp.']};
 const [t,rows,sk,tip]=G[xhTab];
 const cols=[...pcol,{k:'q7',l:'Bán 7n',num:1,sum:1,f:num},{k:'q30',l:'Bán 30n',num:1,sum:1,f:num},{k:'q90',l:'Bán 90n',num:1,sum:1,f:num},{k:'trend',l:'Xu hướng',num:1,f:v=>`<b style="color:${v>=0?'var(--ok)':'var(--bad)'}">${v>=0?'▲':'▼'} ${Math.abs(v)}%</b>`,x:v=>v+'%'},{k:'net30',l:'DT thuần 30n',num:1,sum:1,f:vnd},{k:'gp30',l:'Lãi gộp 30n',num:1,sum:1,f:vnd},{k:'rr',l:'% trả',num:1,f:v=>num(v)+'%'},{k:'stock',l:'Tồn',num:1,sum:1,f:v=>v==null?'—':num(v)},{k:'days',l:'Đủ bán',num:1,f:v=>v==null?'—':v+' ngày'},{k:'val',l:'Giá trị tồn',num:1,sum:1,f:vnd},
  {k:'act',l:'Việc',f:(v,r)=>`<span onclick="event.stopPropagation()"><button class="btn s" data-act="xh_video" data-v="${esc(r.sku)}" title="Tạo việc quay video">🎬</button> <button class="btn s" data-act="xh_task" data-v="${esc(r.sku)}" data-t="${xhTab}" title="Giao việc">✓</button></span>`,x:()=>''}];
 return head('Phân tích sản phẩm','Marketing · tự tính từ báo cáo bán hàng Sapo',xbtn('xh'))+
 `<div class="grid g4" style="margin-bottom:14px">${Object.entries(G).slice(0,4).map(([k,[l,r]])=>`<a class="kpi ${xhTab===k?'hot':''}" href="#" data-act="xht" data-v="${k}"><span>${l}</span><b>${r.length}</b><small>sản phẩm</small></a>`).join('')}</div>
 ${tabs(xhTab,Object.entries(G).map(([k,[l,r]])=>[k,l,r.length]),'xht')}<div class="card" style="border-radius:0 0 8px 8px;padding:4px 10px"><p class="small mute" style="margin:10px 4px">${tip}</p>${stable('xh',cols,rows,{total:1,def:{k:sk,d:sk==='days'?1:-1},limit:TL.xh||100,name:'Phân tích sản phẩm – '+t.replace(/^\S+ /,'')})}</div>`};
A.xht=e=>{xhTab=e.dataset.v;TS.xh=null;rerender()};
A.xh_video=e=>{const s=skuStats().find(x=>x.sku===e.dataset.v)||{};mkEdit('video',null,{title:'Video '+(s.n||e.dataset.v)+(s.vt?' – '+s.vt:''),sku:e.dataset.v,type:xhTab==='slow'?'Video xả kho':'Review',status:KINDS.video.f.find(f=>f[0]==='status')[3][0]})};
A.xh_task=e=>{const s=skuStats().find(x=>x.sku===e.dataset.v)||{},t=e.dataset.t,ttl={up:'Đẩy bán (đang lên)',down:'Kiểm tra vì sao giảm',slow:'Lên phương án xả kho',ret:'Xem lại lý do trả hàng',out:'Lên PO nhập gấp'}[t]+': '+(s.n||'')+(s.vt?' – '+s.vt:'');
 modal('Giao việc',`<label>Việc<input name="title" required value="${esc(ttl)}"></label><div class="grid g2" style="gap:0 12px"><label>Người làm<select name="who">${staffList().map(u=>`<option value="${u.id}" ${(t==='out'&&u.role==='mua')||(t!=='out'&&u.role==='mkt')?'selected':''}>${esc(u.name)}</option>`).join('')}</select></label><label>Hạn<input name="due" type="date" value="${ymd(Date.now()+2*864e5)}"></label></div>`,d=>{S.tasks.push({id:uid(),title:d.title,group:'Marketing',assignee:d.who,due:d.due,status:'todo',created:Date.now(),by:authUid,sku:e.dataset.v});notify(d.who,'Việc mới: '+d.title,'viec');closeModal();refresh();toast('Đã giao việc')},'Giao')};
/* video: gợi ý SKU bán chạy chưa có video */
(()=>{const P=PAGES['noi-dung'],R=P.render;P.render=a=>{const h=R(a);if(!hasRep())return h;const has=new Set(mkList('video').map(x=>x.sku).filter(Boolean)),sug=skuStats().filter(x=>!has.has(x.sku)&&x.q30>0).sort((a,b)=>b.q30-a.q30).slice(0,8);if(!sug.length)return h;
 const card=`<div class="card" style="margin-bottom:14px"><div class="row" style="margin-bottom:8px"><h3 class="grow">Gợi ý: sản phẩm bán chạy chưa có video</h3><span class="small mute">theo số bán 30 ngày</span></div><div class="plist" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr))">${sug.map(x=>`<div class="pitem" style="cursor:default">${x.img?`<img src="${esc(x.img)}" alt="" loading="lazy">`:'<div class="noimg">Coobe</div>'}<div class="pb"><div class="pn">${esc(x.n)}</div><div class="small mute">${esc(x.vt||'')} · bán ${num(x.q30)}/30n</div><button class="btn s a" style="margin-top:6px;width:100%" data-act="xh_video" data-v="${esc(x.sku)}">🎬 Tạo việc quay</button></div></div>`).join('')}</div></div>`;
 return h.replace('<div class="grid g4" style="margin-bottom:14px">',card+'<div class="grid g4" style="margin-bottom:14px">')}})();
/* chi phí sàn & quảng cáo: số thật từ Sapo + phần nhập chi phí ads */
(()=>{const P=PAGES['quang-cao'],R=P.render;P.render=a=>{const h=R(a);if(!hasRep()||!isAdmin())return h;const Rp=REP();
 const rows=Rp.fee.map(r=>({ch:chv(r[0]),net:+r[10]||0,aff:+r[5]||0,vc:+r[6]||0,sv:+r[4]||0,ff:+r[3]||0,mk:+r[1]||0,op:+r[11]||0})).filter(r=>r.net||r.mk);rows.forEach(r=>{r.pct=r.net?r.mk/r.net*100:0;r.mpct=r.net?(r.aff+r.vc)/r.net*100:0});
 const card=`<div class="card" style="padding:4px 10px;margin-bottom:16px"><div class="row" style="padding:10px 6px"><h3 class="grow">Chi phí sàn & marketing 30 ngày (tự lấy từ Sapo)</h3>${xbtn('qc_fee')}</div>${stable('qc_fee',[{k:'ch',l:'Kênh'},{k:'net',l:'DT thuần',num:1,sum:1,f:vnd},{k:'aff',l:'Phí affiliate / KOC',num:1,sum:1,f:vnd},{k:'vc',l:'Voucher & KM',num:1,sum:1,f:vnd},{k:'mpct',l:'% marketing / DT',num:1,f:v=>num(v)+'%'},{k:'sv',l:'Phí dịch vụ',num:1,sum:1,f:vnd},{k:'ff',l:'Phí cố định',num:1,sum:1,f:vnd},{k:'mk',l:'Tổng phí sàn',num:1,sum:1,f:vnd},{k:'pct',l:'% phí / DT',num:1,f:v=>num(v)+'%'},{k:'op',l:'Lợi nhuận ĐH',num:1,sum:1,f:vnd}],rows,{total:1,def:{k:'net',d:-1},name:'Chi phí sàn và marketing 30 ngày'})}<p class="small mute" style="margin:6px">Tiền chạy quảng cáo (Shopee Ads, TikTok Ads, GMV Max) chưa có trong Sapo – sẽ tự lấy khi kết nối tài khoản Shopee / TikTok Shop, tạm thời nhập theo ngày ở bảng dưới.</p></div>`;
 return h.replace(/(<div class="ph">[\s\S]*?<\/div><\/div>)/,'$1'+card)}})();
/* KOC: phí affiliate thật */
(()=>{const P=PAGES['koc'],R=P.render;P.render=a=>{const h=R(a);if(!hasRep()||!isAdmin())return h;const f=REP().fee,aff=sum(f,r=>+r[5]||0),net=sum(f,r=>+r[10]||0);
 return h.replace(/(<div class="ph">[\s\S]*?<\/div><\/div>)/,'$1'+`<div class="grid g3" style="margin-bottom:14px">${kpi('Phí affiliate 30 ngày (Sapo)',vnd(aff),net?num(aff/net*100)+'% doanh thu thuần':'','',true)}${f.filter(r=>+r[5]).map(r=>kpi('Affiliate '+chv(r[0]),vnd(+r[5]),'')).join('')}</div>`)}})();

/* ---------- NHÂN SỰ chi tiết ---------- */
const MODS=[['Tổng quan & báo cáo doanh thu',{admin:1}],['Đơn hàng, đóng gói, bàn giao',{admin:1,kho:1}],['Hàng hoàn, bảo hành',{admin:1,kho:1}],['Sản phẩm, tồn kho',{admin:1,kho:1,mua:1,mkt:1}],['Nhập hàng TQ, PO, quỹ tệ',{admin:1,mua:1}],['Thanh toán cho Huyền',{admin:1,mua:1}],['Khách hàng',{admin:1}],['CSKH, khiếu nại ĐVVC',{admin:1,kho:1,mkt:1}],['Marketing, video, KOC',{admin:1,mkt:1}],['Sổ quỹ, lãi lỗ, đối soát',{admin:1}],['Giao việc (việc của mình)',{admin:1,kho:1,mua:1,mkt:1}],['Chấm công (của mình)',{admin:1,kho:1,mua:1,mkt:1}],['Nhân sự, lương, cài đặt',{admin:1}]];
function perf(u,days=7){const since=Date.now()-days*864e5;
 if(u.role==='kho'){const p=S.kv.filter(k=>k.packBy===u.id&&k.packAt>=since).length,h=S.kv.filter(k=>k.handBy===u.id&&k.handAt>=since).length;return {v:p,l:`${num(p)} đơn đóng gói · ${num(h)} bàn giao`,unit:'đơn đóng gói'}}
 if(u.role==='mua'){const p=payList().filter(x=>x.paidBy===u.id&&x.paidAt>=since).length;const po=S.orders.filter(o=>(o.hist||[]).some(x=>x.by===u.id&&x.t>=since)).length;return {v:p+po,l:`${num(po)} PO cập nhật · ${num(p)} lần thanh toán`,unit:'việc mua'}}
 if(u.role==='mkt'){const v=mkList('video').filter(x=>[x.writer,x.shooter,x.editor].includes(u.id)&&x.status==='Đã đăng'&&(x.updated||x.created)>=since).length;return {v,l:`${num(v)} video đã đăng`,unit:'video'}}
 return {v:0,l:'—',unit:''}}
const tstat=u=>{const T=S.tasks.filter(t=>t.assignee===u.id),t0=today(),open=T.filter(t=>t.status!=='done'),late=open.filter(t=>t.due&&t.due<t0),d30=T.filter(t=>t.status==='done'&&(t.doneAt||0)>=Date.now()-30*864e5),due30=T.filter(t=>t.due&&t.due>=dAgo(29)&&t.due<=t0);
 return {open:open.length,late:late.length,done:d30.length,rate:due30.length?Math.round(due30.filter(t=>t.status==='done').length/due30.length*100):null,T}};
const avatar=(u,z=38)=>`<span class="av2" style="width:${z}px;height:${z}px;font-size:${Math.round(z/2.6)}px;background:${ROLECOL[u.role]||'#9aa5b1'}">${esc((u.name||'?').trim().split(' ').pop()[0]||'?')}</span>`;
const _nsOld=PAGES['nhan-su'].render;let nsShowOld=false;
PAGES['nhan-su'].render=function(a){if(!isAdmin())return _nsOld(a);
 const L=S.users.filter(u=>ROLES.includes(u.role)&&!/\(tài khoản cũ\)/.test(u.name||'')&&!u.locked),t0=today(),m=ym(Date.now());
 const inS=L.filter(u=>S.ts.some(x=>x.userId===u.id&&x.date===t0&&!x.out)),lateAll=sum(L,u=>tstat(u).late),fund=sum(L.filter(u=>!u.noLogin),u=>pay(u,m).total);
 const rows=L.map(u=>{const s=tstat(u),p=perf(u),tsx=S.ts.find(x=>x.userId===u.id&&x.date===t0),pm=pay(u,m);return {u,name:u.name,role:ROLE[u.role],open:s.open,late:s.late,done:s.done,rate:s.rate,pv:p.v,pl:p.l,days:pm.days,h:pm.h,sal:pm.total,today:tsx?(tsx.out?'Đã về '+tsx.out:'Trong ca từ '+tsx.in):'',_go:'ns~'+u.id}});
 return head('Nhân sự','Cấu hình · '+L.length+' người',`<button class="btn" data-act="u_new">${svg('plus')}Thêm người</button><a class="btn" href="#cham-cong">Chấm công & lương</a><a class="btn" href="#viec">Giao việc</a>`)+
 `<div class="grid g4" style="margin-bottom:16px">${kpi('Nhân sự',L.length,Object.entries(ROLE).map(([k,v])=>L.filter(u=>u.role===k).length+' '+v.toLowerCase()).join(' · '),'',true)}${kpi('Đang trong ca',inS.length,inS.map(u=>u.name.split(' ').pop()).join(', ')||'chưa ai vào ca')}${kpi('Việc quá hạn',lateAll,'của cả đội','viec')}${kpi('Quỹ lương tạm tính '+m.slice(5)+'/'+m.slice(0,4),vnd(fund),'theo công đã chấm','cham-cong')}</div>
 ${ACC().some(x=>!accOf(x))?accCard():''}
 <div class="card nsT" style="padding:4px 10px;margin-bottom:16px"><div class="row" style="padding:10px 6px"><h3 class="grow">Đội ngũ</h3><span class="small mute">bấm vào một người để xem chi tiết · bấm tiêu đề cột để sắp xếp</span></div>
 ${stable('ns_team',[{k:'name',l:'Người',f:(v,r)=>`<div class="prow">${avatar(r.u)}<div><b>${esc(v)}</b><div class="small mute">${r.u.user?'@'+esc(r.u.user):'chưa có tài khoản'}${r.u.mustPwd?' · <span style="color:var(--warn)">chưa đổi mật khẩu</span>':''}</div></div></div>`,x:v=>v},{k:'role',l:'Vai trò',f:(v,r)=>`<span class="pill" style="color:${ROLECOL[r.u.role]};border-color:${ROLECOL[r.u.role]}55">${esc(v)}</span><div class="small mute" style="max-width:280px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden" title="${esc(r.u.duty||'')}">${esc(r.u.duty||'')}</div>`},{k:'today',l:'Hôm nay',f:v=>v?(v.startsWith('Trong')?`<span class="inshift">${esc(v)}</span>`:`<span class="small">${esc(v)}</span>`):'<span class="small mute">chưa vào ca</span>'},{k:'open',l:'Việc đang làm',num:1,f:(v,r)=>`${num(v)}${r.late?` <span class="pill r">${r.late} trễ</span>`:''}`},{k:'rate',l:'Đúng hạn 30n',num:1,f:v=>v==null?'—':`<b style="color:${v>=80?'var(--ok)':v>=50?'var(--warn)':'var(--bad)'}">${v}%</b>`},{k:'pv',l:'Năng suất 7 ngày',num:1,f:(v,r)=>`<span class="small">${esc(r.pl)}</span>`},{k:'days',l:'Công tháng',num:1,f:(v,r)=>`${v} ngày<div class="small mute">${r.h.toFixed(1)} giờ</div>`},{k:'sal',l:'Lương tạm tính',num:1,sum:1,f:vnd}],rows,{def:{k:'name',d:1},name:'Đội ngũ'})}</div>
 <div class="grid g2"><div class="card" style="padding:4px 10px"><h3 style="margin:12px 6px">Quyền theo vai trò</h3><table class="mtx"><thead><tr><th>Chức năng</th>${ROLES.map(r=>`<th>${ROLE[r]}</th>`).join('')}</tr></thead><tbody>${MODS.map(([l,o])=>`<tr><td class="small">${l}</td>${ROLES.map(r=>`<td>${o[r]?'<span class="ok2">✓</span>':'<span class="no2">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
 <div class="card"><h3>Tài khoản & quyền</h3><p class="small mute">Đổi vai trò, khoá tài khoản, tài khoản cũ.</p><button class="btn s" data-act="ns_old">${nsShowOld?'Ẩn':'Mở'} quản lý tài khoản</button></div></div>
 ${nsShowOld?`<div style="margin-top:16px">${_nsOld(a).replace(/<div class="ph">[\s\S]*?<\/div><\/div>/,'')}</div>`:''}`};
A.ns_old=()=>{nsShowOld=!nsShowOld;rerender()};
page('ns',{t:'Hồ sơ nhân sự',hidden:true,nav:'nhan-su',roles:['admin'],render(id){const u=S.users.find(x=>x.id===id);if(!u)return head('Không tìm thấy','<a href="#nhan-su">‹ Nhân sự</a>');
 const s=tstat(u),m=ym(Date.now()),pm=pay(u,m),t0=today(),ts=S.ts.filter(x=>x.userId===u.id&&x.date.startsWith(m)).sort((a,b)=>b.date.localeCompare(a.date));
 const dd=[...Array(7)].map((_,i)=>dAgo(6-i)),bars=dd.map(d=>{const a=new Date(d+'T00:00:00').getTime(),b=a+864e5;return u.role==='kho'?S.kv.filter(k=>k.packBy===u.id&&k.packAt>=a&&k.packAt<b).length:S.tasks.filter(t=>t.assignee===u.id&&t.status==='done'&&t.doneAt>=a&&t.doneAt<b).length}),mx=Math.max(1,...bars);
 const open=s.T.filter(t=>t.status!=='done').sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'));
 return `<div class="ph"><div><div class="crumb"><a href="#nhan-su">‹ Nhân sự</a></div><div class="prow">${avatar(u,52)}<div><h1>${esc(u.name)}</h1><div class="small mute">${ROLE[u.role]}${u.user?' · @'+esc(u.user):''}${u.phone?' · '+esc(u.phone):''}</div></div></div></div>
 <div class="row"><button class="btn" data-act="u_duty" data-id="${u.id}">Sửa hồ sơ & vai trò</button><button class="btn" data-act="pay_edit" data-id="${u.id}">Lương / KPI</button><button class="btn a" data-act="ns_task" data-id="${u.id}">${svg('plus')}Giao việc</button></div></div>
 <div class="grid g4" style="margin-bottom:16px">${kpi('Việc đang làm',s.open,s.late?s.late+' quá hạn':'không trễ','',s.late>0)}${kpi('Hoàn thành 30 ngày',s.done,s.rate==null?'':'đúng hạn '+s.rate+'%')}${kpi('Công tháng này',pm.days+' ngày',pm.h.toFixed(1)+' giờ')}${kpi('Lương tạm tính',vnd(pm.total),u.payType==='hour'?vnd(u.rate)+'/giờ':vnd(u.salary)+'/tháng')}</div>
 <div class="det"><div style="display:grid;gap:16px">
 <div class="card" style="padding:4px 10px"><div class="row" style="padding:10px 6px"><h3 class="grow">Việc đang làm (${open.length})</h3><a class="small" href="#viec">Bảng việc ›</a></div>${open.length?`<table><tbody>${open.map(t=>`<tr><td>${t.due&&t.due<t0?'🔴':'⚪'}</td><td><b>${esc(t.title)}</b><div class="small mute">${esc(t.group||'')}${t.by==='auto'?' · việc định kỳ':''}</div></td><td class="small">${t.due?'hạn '+fd(t.due):''}</td><td><button class="btn s" data-act="ns_done" data-id="${t.id}">Xong</button></td></tr>`).join('')}</tbody></table>`:'<div class="empty">Không có việc tồn.</div>'}</div>
 <div class="card" style="padding:4px 10px"><h3 style="margin:12px 6px">Chấm công tháng ${m.slice(5)}/${m.slice(0,4)}</h3>${ts.length?`<table><tbody>${ts.map(x=>`<tr><td>${fd(x.date)}</td><td>${x.in||'—'} → ${x.out||'<span class="inshift">đang làm</span>'}</td><td class="right num">${hrs(x).toFixed(2)} giờ</td><td class="small mute">${esc(x.note||'')}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">Chưa có công.</div>'}</div>
 </div><div style="display:grid;gap:16px">
 <div class="card"><h3>Phụ trách</h3><p>${esc(u.duty||'Chưa ghi')}</p></div>
 <div class="card"><h3>${u.role==='kho'?'Đơn đóng gói':'Việc hoàn thành'} 7 ngày</h3><div class="bars7">${bars.map((v,i)=>`<div style="height:${v/mx*100}%" title="${fd(dd[i])}: ${v}"></div>`).join('')}</div><div class="bars7l">${dd.map(d=>`<span>${fd(d).slice(0,5)}</span>`).join('')}</div><p class="small mute" style="margin-top:8px">${esc(perf(u).l)}</p></div>
 <div class="card"><h3>Quyền truy cập</h3>${MODS.map(([l,o])=>`<div class="small" style="padding:3px 0">${o[u.role]?'<span class="ok2">✓</span>':'<span class="no2">—</span>'} ${l}</div>`).join('')}</div>
 </div></div>`}});
A.ns_done=e=>{setTask(e.dataset.id,'done');refresh()};
A.ns_task=e=>{const id=e.dataset.id;modal('Giao việc cho '+uname(id),`<label>Việc<input name="title" required></label><div class="grid g2" style="gap:0 12px"><label>Hạn<input name="due" type="date" value="${ymd(Date.now()+864e5)}"></label><label>Nhóm<input name="group" value="Khác"></label></div><label>Ghi chú<textarea name="note" rows="2"></textarea></label>`,d=>{S.tasks.push({id:uid(),title:d.title,group:d.group,note:d.note,assignee:id,due:d.due,status:'todo',created:Date.now(),by:authUid});notify(id,'Việc mới: '+d.title,'viec');closeModal();refresh();toast('Đã giao')},'Giao việc')};

/* ---------- gọn menu: bỏ mục nhập tay ít dùng ---------- */
(()=>{const g=NAV.find(x=>x[0]==='Marketing');if(g)g[3]=[['Phân tích sản phẩm','xu-huong'],['Video & nội dung','noi-dung'],['Chi phí sàn & quảng cáo','quang-cao'],['KOC / Affiliate','koc']];
 const f=NAV.find(x=>x[0]==='Tài chính');if(f)f[3]=f[3].filter(x=>x[1]!=='hoa-don');
 const c=NAV.find(x=>x[0]==='Cấu hình');if(c)c[3]=c[3].map(x=>x[1]==='nhan-su'?['Nhân sự & phân quyền','nhan-su']:x);
 PAGES['xu-huong'].t='Phân tích sản phẩm'})();
