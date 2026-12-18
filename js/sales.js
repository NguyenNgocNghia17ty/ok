/* =========================================================
   Coobe Store – Bán hàng (dữ liệu Sapo): đơn hàng & xử lý đơn, quét đóng gói, bàn giao ĐVVC,
   giám sát vận chuyển, khách hàng, báo cáo, danh mục sản phẩm, nhà cung cấp
   ========================================================= */
GROUPS.splice(0,GROUPS.length,'Chung','Bán hàng','Nhập hàng','Kho vận','Vận hành sàn','Marketing','Tài chính','Quản trị');
['sp','kv','cs','mk'].forEach(c=>{if(!COLS.includes(c))COLS.push(c);S[c]=[]});
const _checkMe=checkMe;checkMe=function(){const before=roleNow;_checkMe();
 if(roleNow&&roleNow!=='none'&&roleNow!==before){const col=c=>DB.collection(c);
  listen('sp','x',roleNow==='admin'?col('sp'):col('sp').where('ds','in',['orders','prods','rets','agg']));
  listen('kv','x',col('kv').where('date','>=',ymd(Date.now()-21*864e5)));listen('cs','x',col('cs'));listen('mk','x',col('mk'))}};

/* ---------- lưu dữ liệu Sapo theo từng gói (chuỗi JSON, tránh giới hạn mảng lồng của Firestore) ---------- */
const CHUNK={orders:600,customers:4000,prods:700};
function putDS(store,ds,rows,at){const size=CHUNK[ds]||5000,parts=[];for(let i=0;i<Math.max(1,rows.length);i+=size)parts.push(rows.slice(i,i+size));
 S.sp=S.sp.filter(d=>!(d.store===store&&d.ds===ds));parts.forEach((p,i)=>S.sp.push({id:`${store}__${ds}__${i}`,store,ds,i,n:parts.length,at,j:JSON.stringify(p)}))}
const _sapoApply=sapoApply;sapoApply=function(){const R=sapoBusy?sapoBusy.res.slice():[];_sapoApply();
 const adm=isAdmin();R.forEach(d=>{const x=d.x;if(!x)return;const at=x.at||Date.now();
  putDS(x.store,'orders',x.orders,at);putDS(x.store,'prods',x.prods,at);putDS(x.store,'rets',x.rets,at);
  S.sp=S.sp.filter(z=>!(z.store===x.store&&z.ds==='agg'));S.sp.push({id:`${x.store}__agg__0`,store:x.store,ds:'agg',i:0,n:1,at,j:JSON.stringify(x.agg)});
  if(adm){putDS(x.store,'customers',x.customers,at);putDS(x.store,'promos',x.promos,at);putDS(x.store,'suppliers',x.suppliers,at);putDS(x.store,'pos',x.pos,at)}});
 if(R.some(d=>d.x))save();spCache={};if(R.length&&!R.some(d=>d.x))toast('Tiện ích đang là bản cũ – cài bản 1.5 để lấy đủ đơn hàng, khách hàng, khuyến mại',true)};
let spCache={};
const MAP={
 orders:(r,st)=>({st,i:r[0],c:r[1],s:r[2],t:r[3],cf:r[4]&1,x:(r[4]&2)?1:0,tot:r[5],fin:r[6],ret:r[7],iss:r[8],tc:r[9],tn:r[10],ps:r[11],ss:r[12],fo:r[13],pk:r[14],ho:r[15],dl:r[16],dd:r[17],cn:r[18],cp:r[19],pv:r[20],dt:r[21],it:r[22],n:r[23],xr:r[24]}),
 prods:(r,st)=>({st,sku:r[0],name:r[1],vt:r[2],price:r[3],cmp:r[4],stock:r[5],img:r[6],type:r[7],vendor:r[8],status:r[9],combo:r[10],bar:r[11],pid:r[12],created:r[13]}),
 customers:(r,st)=>({st,id:r[0],n:r[1],p:r[2],oc:r[3],ts:r[4],lo:r[5],pv:r[6],t:r[7],tg:r[8]}),
 promos:(r,st)=>({st,id:r[0],title:r[1],v:r[2],vt:r[3],s:r[4],e:r[5],status:r[6],used:r[7],lim:r[8]}),
 suppliers:(r,st)=>({st,id:r[0],code:r[1],n:r[2],p:r[3],e:r[4],status:r[5],pv:r[6]}),
 pos:(r,st)=>({st,id:r[0],code:r[1],sup:r[2],status:r[3],t:r[4],due:r[5],done:r[6],by:r[7],it:r[8]}),
 rets:(r,st)=>({st,id:r[0],oid:r[1],c:r[2],src:r[3],status:r[4],ss:r[5],stk:r[6],rf:r[7],q:r[8],amt:r[9],t:r[10],done:r[11]})};
function SP(ds){const docs=S.sp.filter(d=>d.ds===ds).sort((a,b)=>a.store.localeCompare(b.store)||a.i-b.i),key=docs.map(d=>d.id+d.at).join('|');
 if(spCache[ds]&&spCache[ds].key===key)return spCache[ds].v;let v=[];
 if(ds==='agg')v=docs.map(d=>({st:d.store,...JSON.parse(d.j)}));else docs.forEach(d=>{try{JSON.parse(d.j).forEach(r=>v.push(MAP[ds]?MAP[ds](r,d.store):r))}catch(e){}});
 spCache[ds]={key,v};return v}
const spAt=()=>S.sp.reduce((m,d)=>Math.max(m,d.at||0),0);
const sapoUrl=(st,path)=>`https://${st}.mysapo.net/admin/${path}`;
const noData=what=>`<div class="card empty"><div style="font-size:40px">🔗</div><b>Chưa có dữ liệu ${what} từ Sapo</b><p>Bấm <b>Đồng bộ Sapo</b> (cần tiện ích Coobe Store 1.5 trên trình duyệt đã đăng nhập Sapo).</p><button class="btn a" data-act="sapo_sync">Đồng bộ Sapo ngay</button></div>`;
const syncBar=()=>{const at=spAt();return `<span class="small mute">${at?'Sapo: '+fdt(at):'Chưa đồng bộ'}</span><button class="btn s" data-act="sapo_sync">${svg('down')}Đồng bộ</button>`};

/* ---------- trạng thái đơn như "Xử lý đơn hàng" của Sapo ---------- */
const OST=[['xacnhan','Chờ xác nhận','w'],['xuly','Chờ xử lý','w'],['donggoi','In & đóng gói',''],['bangiao','Chờ bàn giao',''],['danggiao','Đang giao',''],['dagiao','Đã giao','o'],['hoan','Hoàn / trả','b'],['huy','Đã huỷ','n']];
const OSTL=Object.fromEntries(OST.map(x=>[x[0],x]));
const kvOf=c=>S.kv.find(k=>k.id===c);
function ost(o){if(o.x)return 'huy';if(o.ret&&o.ret!=='no_return')return 'hoan';if(o.ss==='returning'||o.ss==='returned')return 'hoan';if(o.ss==='delivered')return 'dagiao';
 if(o.ss==='delivering'||o.ho)return 'danggiao';const k=kvOf(o.c);if(k&&k.handAt)return 'danggiao';if(!o.cf)return 'xacnhan';if(o.ps==='packed'||(k&&k.packAt))return 'bangiao';if(o.fo)return 'donggoi';return 'xuly'}
const ochip=o=>{const s=OSTL[ost(o)];return `<span class="chip ${s[2]}">${s[1]}</span>`};
const CH={shopee:'Shopee',tiktokshop:'TikTok Shop',lazada:'Lazada',pos:'Tại quầy',web:'Website',facebook:'Facebook',khac:'Khác'};
const chn=s=>CH[s]||s||'—';
function carr(o){const t=(o.tc||'').toLowerCase();if(/spx/.test(t))return 'SPX Express';if(/giao hàng nhanh|ghn/.test(t))return 'GHN';if(/j&t|j&amp;t/.test(t))return 'J&T Express';if(/viettel/.test(t))return 'Viettel Post';if(/grab/.test(t))return 'GrabExpress';if(/green sm|xanh sm/.test(t))return 'Xanh SM';if(/bedelivery/.test(t))return 'beDelivery';if(/ninja/.test(t))return 'Ninja Van';if(/ahamove/.test(t))return 'Ahamove';
 if(o.s==='tiktokshop')return 'TikTok Shipping';if(!o.tc)return 'Chưa có ĐVVC';return o.tc}
const city=()=>S.settings.city||'Hồ Chí Minh';
const inner=o=>(o.pv||'').includes(city());
const hrsTo=iso=>iso?(new Date(iso).getTime()-Date.now())/36e5:null;
function shipAge(o){const from=o.ho||o.fo;return from?(Date.now()-new Date(from).getTime())/864e5:0}
const overdue=o=>ost(o)==='danggiao'&&shipAge(o)>(inner(o)?2:4);
const lateShip=o=>['xuly','donggoi','bangiao','xacnhan'].includes(ost(o))&&o.dd&&hrsTo(o.dd)<0;
const soonShip=o=>['xuly','donggoi','bangiao','xacnhan'].includes(ost(o))&&o.dd&&hrsTo(o.dd)>=0&&hrsTo(o.dd)<6;
const itemsTxt=o=>o.it.map(i=>`${i[0]||i[3]} ×${i[1]}`).join(', ');
const findOrder=code=>{code=String(code||'').trim().toUpperCase().replace(/\s+/g,'');if(!code)return null;return SP('orders').find(o=>String(o.c).toUpperCase()===code||String(o.tn).toUpperCase()===code||String(o.i)===code)};
function printHTML(title,body){const w=window.open('','_blank');if(!w)return toast('Trình duyệt chặn cửa sổ in – cho phép pop-up rồi thử lại',true);
 w.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font:13px/1.45 Arial,sans-serif;margin:18px;color:#000}h1{font-size:19px;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:10px}th,td{border:1px solid #444;padding:5px 7px;text-align:left;vertical-align:top}th{background:#eee}.r{text-align:right}.sig{display:flex;justify-content:space-around;margin-top:40px;text-align:center}.sig div{width:40%}.m{color:#555}@media print{button{display:none}}</style></head><body><button id="pbtn" style="float:right;padding:8px 14px">In</button>${body}</body></html>`);w.document.close();const pb=w.document.getElementById('pbtn');if(pb)pb.onclick=()=>w.print();setTimeout(()=>{try{w.print()}catch(e){}},400)}

/* ---------- ĐƠN HÀNG ---------- */
let oTab='xuly',oQ='',oCh='',oCa='',oDay='14',oLim=150;
function oFilter(list){const q=oQ.trim().toLowerCase(),since=Date.now()-(+oDay)*864e5;
 return list.filter(o=>(!oCh||o.s===oCh)&&(!oCa||carr(o)===oCa)&&new Date(o.t).getTime()>=since&&(!q||[o.c,o.tn,o.cn,o.cp,itemsTxt(o)].join(' ').toLowerCase().includes(q)))}
page('don-hang',{t:'Đơn hàng',icon:'list',group:'Bán hàng',roles:['admin','kho'],badge:()=>SP('orders').filter(o=>['xacnhan','xuly'].includes(ost(o))).length,render(){
 const all=SP('orders');if(!all.length)return head('Đơn hàng','Bán hàng',syncBar())+noData('đơn hàng');
 const base=oFilter(all),cnt=k=>base.filter(o=>ost(o)===k).length;
 let L=oTab==='all'?base:oTab==='tre'?base.filter(o=>lateShip(o)||soonShip(o)):base.filter(o=>ost(o)===oTab);L.sort((a,b)=>b.t.localeCompare(a.t));
 const chs=[...new Set(all.map(o=>o.s))],cas=[...new Set(all.map(carr))].sort();
 return head('Đơn hàng','Bán hàng · đồng bộ từ Sapo (14 ngày gần nhất)',`${syncBar()}<button class="btn" data-act="o_pick">${svg('list')}Gom SKU để soạn hàng</button><button class="btn" data-act="o_xls">Xuất Excel</button>`)+
 `<div class="grid g4" style="margin-bottom:14px">${kpi('Cần xử lý ngay',cnt('xacnhan')+cnt('xuly'),'chờ xác nhận + chờ xử lý','',true)}${kpi('Sắp / đã trễ hạn giao',base.filter(o=>lateShip(o)||soonShip(o)).length,base.filter(lateShip).length+' đã trễ – sàn có thể phạt')}${kpi('Chờ đóng gói / bàn giao',cnt('donggoi')+' / '+cnt('bangiao'),'')}${kpi('Giao quá hạn',base.filter(overdue).length,`nội thành > 2 ngày, liên tỉnh > 4 ngày`,'van-chuyen')}</div>
 <div class="filters"><input placeholder="Tìm mã đơn, vận đơn, tên / SĐT khách, SKU…" value="${esc(oQ)}" data-act="oq" aria-label="Tìm đơn">
 <select data-act="och" aria-label="Kênh"><option value="">Mọi kênh</option>${chs.map(c=>`<option value="${esc(c)}" ${oCh===c?'selected':''}>${esc(chn(c))}</option>`).join('')}</select>
 <select data-act="oca" aria-label="Đơn vị vận chuyển"><option value="">Mọi ĐVVC</option>${cas.map(c=>`<option ${oCa===c?'selected':''}>${esc(c)}</option>`).join('')}</select>
 <select data-act="oday" aria-label="Thời gian">${[['1','Hôm nay'],['3','3 ngày'],['7','7 ngày'],['14','14 ngày']].map(([v,l])=>`<option value="${v}" ${oDay===v?'selected':''}>${l}</option>`).join('')}</select></div>
 ${tabs(oTab,[...OST.map(([k,l])=>[k,l,cnt(k)]),['tre','⚠ Hạn giao',base.filter(o=>lateShip(o)||soonShip(o)).length],['all','Tất cả',base.length]],'otab')}
 <div class="card" style="padding:4px 10px">${L.length?`<div class="scroll"><table class="stack"><thead><tr><th>Mã đơn</th><th>Kênh</th><th>Khách hàng</th><th>Sản phẩm</th><th class="right">Tổng</th><th>Vận chuyển</th><th>Hạn giao</th><th>Trạng thái</th></tr></thead><tbody>
 ${L.slice(0,oLim).map(o=>{const h=hrsTo(o.dd),k=kvOf(o.c);return `<tr class="click" data-act="o_view" data-id="${o.i}"><td><b>${esc(o.c)}</b><div class="small mute">${fdt(o.t)}</div></td><td><span class="ch ch-${esc(o.s)}">${esc(chn(o.s))}</span></td><td>${esc(o.cn)}<div class="small mute">${esc(o.pv)}</div></td><td class="small">${o.it.slice(0,3).map(i=>`<div><b>${esc(i[0]||'—')}</b> ×${i[1]}</div>`).join('')}${o.it.length>3?`<div class="mute">+${o.it.length-3} dòng</div>`:''}</td><td class="right num">${vnd(o.tot)}</td><td class="small">${esc(carr(o))}<div class="mute">${esc(o.tn||'')}</div></td>
 <td class="small">${o.dd&&['xacnhan','xuly','donggoi','bangiao'].includes(ost(o))?`<span class="chip ${h<0?'b':h<6?'w':'n'}">${h<0?'Trễ '+Math.ceil(-h)+'h':'Còn '+Math.floor(h)+'h'}</span>`:'—'}</td><td>${ochip(o)}${k&&k.packAt?' <span class="chip o">đã quét</span>':''}</td></tr>`}).join('')}</tbody></table></div>${L.length>oLim?`<div class="row" style="justify-content:center;padding:12px"><button class="btn" data-act="o_more">Xem thêm (${L.length-oLim} đơn)</button></div>`:''}`:'<div class="empty">Không có đơn nào ở mục này.</div>'}</div>`}});
A.otab=e=>{oTab=e.dataset.v;oLim=150;rerender()};A.ch_oq=e=>{oQ=e.value;rerender()};A.ch_och=e=>{oCh=e.value;rerender()};A.ch_oca=e=>{oCa=e.value;rerender()};A.ch_oday=e=>{oDay=e.value;rerender()};A.o_more=()=>{oLim+=300;rerender()};
function curOrders(){const base=oFilter(SP('orders'));return oTab==='all'?base:oTab==='tre'?base.filter(o=>lateShip(o)||soonShip(o)):base.filter(o=>ost(o)===oTab)}
A.o_view=e=>{const o=SP('orders').find(x=>String(x.i)===e.dataset.id);if(!o)return;const k=kvOf(o.c)||{};
 const tl=[['Tạo đơn',o.t],['Tạo vận đơn',o.fo],['Đóng gói (Sapo)',o.pk],['Quét đóng gói',k.packAt?new Date(k.packAt).toISOString():''],['Bàn giao ĐVVC',o.ho||(k.handAt?new Date(k.handAt).toISOString():'')],['Giao thành công',o.dl]];
 const ec=S.settings.ecombox?S.settings.ecombox.replace('{code}',encodeURIComponent(o.c)).replace('{tracking}',encodeURIComponent(o.tn||'')):'';
 modal('Đơn '+o.c,`<div class="row" style="margin-bottom:10px">${ochip(o)}<span class="ch ch-${esc(o.s)}">${esc(chn(o.s))}</span><span class="chip n">${esc(o.fin)}</span>${o.iss==='issued'?'<span class="chip o">đã xuất HĐ</span>':''}${lateShip(o)?'<span class="chip b">trễ hạn giao</span>':''}</div>
 <div class="grid g2"><div><div class="mute small">Khách hàng</div><b>${esc(o.cn)}</b> · ${esc(o.cp)}<div>${esc([o.dt,o.pv].filter(Boolean).join(', '))}</div>${o.n?`<div class="note">📝 ${esc(o.n)}</div>`:''}${o.xr?`<div class="small" style="color:var(--bad)">Lý do huỷ: ${esc(o.xr)}</div>`:''}</div>
 <div><div class="mute small">Vận chuyển</div><b>${esc(carr(o))}</b> <span class="small mute">(${esc(o.tc||'—')})</span><div>Vận đơn: <b>${esc(o.tn||'—')}</b> ${o.tn?`<button type="button" class="btn s g" data-act="copy" data-v="${esc(o.tn)}">Sao chép</button>`:''}</div>${o.dd?`<div class="small">Hạn bàn giao: ${fdt(o.dd)}</div>`:''}</div></div>
 <table style="margin-top:12px"><thead><tr><th>SKU</th><th>Sản phẩm</th><th class="right">SL</th><th class="right">Đơn giá</th></tr></thead><tbody>${o.it.map(i=>`<tr><td><b>${esc(i[0])}</b></td><td>${esc(i[3])}</td><td class="right">${i[1]}</td><td class="right num">${vnd(i[2])}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="3">Tổng thanh toán</td><td class="right num">${vnd(o.tot)}</td></tr></tfoot></table>
 <div class="steps" style="margin-top:14px">${tl.map(([l,t])=>`<div class="${t?'on':''}">${l}<br><span class="mute">${t?fdt(t):''}</span></div>`).join('')}</div>`,null,'',{wide:true,extra:`<a class="btn" href="${sapoUrl(o.st,'orders/'+o.i)}" target="_blank" rel="noopener">Mở trên Sapo ↗</a>${ec?`<a class="btn" href="${esc(ec)}" target="_blank" rel="noopener">Video ecombox ↗</a>`:''}<button type="button" class="btn" data-act="o_rma" data-id="${o.i}">Tạo phiếu hoàn</button><button type="button" class="btn" data-act="o_ship" data-id="${o.i}">Khiếu nại vận chuyển</button><button type="button" class="btn" data-act="o_war" data-id="${o.i}">Nhận bảo hành</button>`})};
A.o_rma=e=>{const o=SP('orders').find(x=>String(x.i)===e.dataset.id);closeModal();rmaFrom(o)};
function rmaFrom(o){let r=S.rma.find(x=>x.code===o.c);if(!r){r={id:uid(),code:o.c,date:today(),plat:PLATN[o.s]||chn(o.s),carrier:carr(o),items:itemsTxt(o),serial:'',video:'',cond:'Chưa kiểm',note:'',sapo:false,status:'Mới',created:Date.now(),by:authUid};S.rma.push(r);save()}A.rma_edit({dataset:{id:r.id}})}
A.o_ship=e=>{const o=SP('orders').find(x=>String(x.i)===e.dataset.id);closeModal();mkEdit('ship',null,{code:o.c,plat:chn(o.s),carrier:carr(o),tracking:o.tn,issue:overdue(o)?'Giao quá hạn':'',days:Math.floor(shipAge(o))})};
A.o_war=e=>{const o=SP('orders').find(x=>String(x.i)===e.dataset.id);closeModal();S.war.push({id:uid(),serial:'',sku:itemsTxt(o),cust:o.cn,phone:o.cp,order:o.c,issue:'',status:'Nhận máy',created:Date.now(),hist:[{t:Date.now(),s:'Nhận máy',by:authUid,note:'Từ đơn '+o.c}]});save();go('bao-hanh')};
A.o_pick=()=>{const L=curOrders();if(!L.length)return toast('Không có đơn trong danh sách đang lọc',true);const m={};L.forEach(o=>o.it.forEach(i=>{const k=i[0]||i[3];const x=m[k]=m[k]||{sku:i[0],name:i[3],q:0,o:new Set()};x.q+=i[1];x.o.add(o.c)}));
 const rows=Object.values(m).sort((a,b)=>b.q-a.q),title=`Phiếu soạn hàng – ${OSTL[oTab]?.[1]||'đang lọc'} – ${fdt(Date.now())}`;
 modal('Gom SKU để soạn hàng',`<p class="small mute">${L.length} đơn · ${rows.length} SKU · ${sum(rows,r=>r.q)} sản phẩm. Soạn theo SKU nhanh hơn soạn từng đơn.</p><div class="scroll" style="max-height:55vh"><table><thead><tr><th>SKU</th><th>Tên</th><th class="right">Tổng SL</th><th class="right">Số đơn</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${esc(r.sku)}</b></td><td class="small">${esc(r.name)}</td><td class="right"><b>${r.q}</b></td><td class="right">${r.o.size}</td></tr>`).join('')}</tbody></table></div>`,null,'',{wide:true,extra:`<button type="button" class="btn a" data-act="o_pickprint">In phiếu soạn hàng</button>`});
 window._pick={title,rows,n:L.length}};
A.o_pickprint=()=>{const p=window._pick;if(!p)return;printHTML(p.title,`<h1>${esc(p.title)}</h1><div class="m">${p.n} đơn · ${p.rows.length} SKU · ${sum(p.rows,r=>r.q)} sản phẩm</div><table><thead><tr><th>#</th><th>SKU</th><th>Tên sản phẩm</th><th class="r">Tổng SL</th><th class="r">Số đơn</th><th>✓</th></tr></thead><tbody>${p.rows.map((r,i)=>`<tr><td>${i+1}</td><td><b>${esc(r.sku)}</b></td><td>${esc(r.name)}</td><td class="r"><b>${r.q}</b></td><td class="r">${r.o.size}</td><td></td></tr>`).join('')}</tbody></table>`)};
A.o_xls=()=>{const L=curOrders();xlsxOut('don-hang-'+today()+'.xlsx',[['Mã đơn','Ngày','Kênh','Khách','SĐT','Tỉnh','SKU x SL','Tổng','ĐVVC','Vận đơn','Hạn giao','Trạng thái'],...L.map(o=>[o.c,fdt(o.t),chn(o.s),o.cn,o.cp,o.pv,itemsTxt(o),o.tot,carr(o),o.tn,o.dd?fdt(o.dd):'',OSTL[ost(o)][1]])],[14,12,11,20,12,14,40,11,14,18,12,13])};

/* ---------- QUÉT ĐÓNG GÓI / KIỂM HÀNG / NHẬN HOÀN ---------- */
let scMode='pack',scLast=null;
page('dong-goi',{t:'Quét đóng gói',icon:'box',group:'Bán hàng',roles:['admin','kho'],render(){
 const t0=today(),mine=S.kv.filter(k=>k.date===t0),packed=mine.filter(k=>k.packAt),handed=mine.filter(k=>k.handAt);
 const by={};packed.forEach(k=>by[k.packBy]=(by[k.packBy]||0)+1);
 const o=scLast&&findOrder(scLast),k=o&&kvOf(o.c);
 return head('Quét đóng gói & kiểm hàng','Bán hàng',syncBar())+
 `<div class="grid g4" style="margin-bottom:14px">${kpi('Đã đóng hôm nay',packed.length,Object.entries(by).map(([u,n])=>uname(u)+' '+n).join(' · ')||'—','',true)}${kpi('Đã bàn giao hôm nay',handed.length,'')}${kpi('Chờ đóng gói',SP('orders').filter(x=>ost(x)==='donggoi').length,'theo Sapo')}${kpi('Chờ bàn giao',SP('orders').filter(x=>ost(x)==='bangiao').length,'','ban-giao')}</div>
 ${tabs(scMode,[['pack','📦 Quét đóng gói'],['hand','🚚 Quét bàn giao'],['ret','↩ Quét nhận hàng hoàn']],'scmode')}
 <div class="card scan"><form data-form="scan" class="row" style="flex-wrap:nowrap"><input name="c" id="scanin" autocomplete="off" placeholder="${scMode==='ret'?'Quét / gõ mã đơn hoặc mã vận đơn hàng hoàn':'Quét mã vận đơn hoặc mã đơn (máy quét mã vạch gõ thẳng vào đây)'}" aria-label="Mã quét" style="font-size:20px;padding:14px 16px"><button class="btn a" style="min-height:54px">Quét</button></form>
 <p class="small mute" style="margin:8px 0 0">${scMode==='pack'?'Quét → kiểm từng sản phẩm → bấm "Đã đóng gói" (hoặc Enter). Video ecombox mở theo mã đơn nếu đã cài link.':scMode==='hand'?'Quét từng kiện khi đưa cho bưu tá → hệ thống ghi giờ bàn giao, ĐVVC. In biên bản ở mục Bàn giao ĐVVC.':'Quét kiện hoàn → tự tạo phiếu hàng hoàn (sàn, sản phẩm lấy từ đơn) → quay video đồng kiểm, phân loại tình trạng.'}</p></div>
 ${o?`<div class="card" style="margin-top:14px;border:2px solid var(--brand)"><div class="row"><h2 class="grow" style="font-size:22px">${esc(o.c)} <span class="ch ch-${esc(o.s)}">${esc(chn(o.s))}</span></h2>${ochip(o)}<b>${esc(carr(o))}</b> <span class="mute">${esc(o.tn)}</span></div>
  ${o.n?`<div class="note">📝 Ghi chú khách: ${esc(o.n)}</div>`:''}
  <div class="grid" style="gap:8px;margin:12px 0">${o.it.map((i,n)=>`<label class="checkit"><input type="checkbox" class="pkchk"><span class="qty">${i[1]}</span><span><b>${esc(i[0])}</b><br><span class="small">${esc(i[3])}</span></span></label>`).join('')}</div>
  <div class="row">${scMode==='pack'?`<button class="btn p" data-act="sc_pack" data-v="${esc(o.c)}" style="min-height:50px;font-size:17px">✔ Đã đóng gói${k&&k.packAt?' (quét lại)':''}</button>`:''}${S.settings.ecombox?`<a class="btn" target="_blank" rel="noopener" href="${esc(S.settings.ecombox.replace('{code}',encodeURIComponent(o.c)).replace('{tracking}',encodeURIComponent(o.tn||'')))}">Video ecombox ↗</a>`:''}<button class="btn" data-act="o_view" data-id="${o.i}">Chi tiết đơn</button>${k&&k.packAt?`<span class="small mute">Đã đóng lúc ${fdt(k.packAt)} bởi ${esc(uname(k.packBy))}</span>`:''}</div></div>`:scLast?`<div class="card empty" style="margin-top:14px">Không tìm thấy đơn <b>${esc(scLast)}</b> trong 14 ngày gần nhất. Bấm Đồng bộ rồi quét lại.</div>`:''}
 <div class="card" style="margin-top:14px;padding:4px 10px"><h3 style="margin:12px 6px">Lịch sử quét hôm nay</h3><table><thead><tr><th>Mã đơn</th><th>Đóng gói</th><th>Bàn giao</th><th>ĐVVC</th></tr></thead><tbody>${mine.sort((a,b)=>(b.handAt||b.packAt||0)-(a.handAt||a.packAt||0)).slice(0,60).map(k=>`<tr><td><b>${esc(k.id)}</b></td><td class="small">${k.packAt?fdt(k.packAt)+' · '+esc(uname(k.packBy)):'—'}</td><td class="small">${k.handAt?fdt(k.handAt)+' · '+esc(uname(k.handBy)):'—'}</td><td class="small">${esc(k.carrier||'')}</td></tr>`).join('')||'<tr><td colspan="4" class="empty">Chưa quét đơn nào.</td></tr>'}</tbody></table></div>
 ${isAdmin()?`<details class="card" style="margin-top:14px"><summary><b>Cài link video ecombox</b></summary><form data-form="ecombox" class="row" style="margin-top:10px"><input name="u" value="${esc(S.settings.ecombox||'')}" placeholder="VD: https://ecombox.vn/video?order={code}" class="grow"><button class="btn p">Lưu</button></form><p class="small mute">Dùng {code} cho mã đơn, {tracking} cho mã vận đơn. Mở ecombox, tìm 1 video, copy đường dẫn rồi thay mã bằng {code}.</p></details>`:''}`},
 after(){const i=$('#scanin');if(i)i.focus()}});
A.scmode=e=>{scMode=e.dataset.v;scLast=null;if(location.hash!=='#dong-goi')go('dong-goi');else rerender()};
function kvSet(code,patch){let k=S.kv.find(x=>x.id===code);if(!k){k={id:code,date:today()};S.kv.push(k)}Object.assign(k,patch);return k}
F.scan=(d,f)=>{const code=String(d.c||'').trim();if(!code)return;f.reset();const o=findOrder(code);scLast=code;
 if(!o){toast('Không thấy đơn '+code,true);beep(false);return rerender()}
 if(scMode==='hand'){if(ost(o)==='huy'){toast('Đơn '+o.c+' ĐÃ HUỶ – không giao!',true);beep(false);return rerender()}kvSet(o.c,{handAt:Date.now(),handBy:authUid,carrier:carr(o),date:today()});beep(true);toast(`Đã bàn giao ${o.c} · ${carr(o)}`);return refresh()}
 if(scMode==='ret'){beep(true);rmaFrom(o);return}
 if(ost(o)==='huy'){toast('Đơn '+o.c+' ĐÃ HUỶ – đừng đóng gói!',true);beep(false)}else beep(true);rerender()};
A.sc_pack=e=>{const o=findOrder(e.dataset.v);if(!o)return;const ok=[...document.querySelectorAll('.pkchk')].every(c=>c.checked);
 if(!ok&&!confirm('Chưa tick đủ sản phẩm. Vẫn xác nhận đã đóng gói?'))return;kvSet(o.c,{packAt:Date.now(),packBy:authUid,carrier:carr(o),date:today()});scLast=null;refresh();toast('Đã đóng gói '+o.c)};
F.ecombox=d=>{S.settings.ecombox=d.u;refresh();toast('Đã lưu link ecombox')};
function beep(ok){try{const c=new (window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.frequency.value=ok?880:220;g.gain.value=.15;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+(ok?.12:.4))}catch(e){}}

/* ---------- BÀN GIAO ĐVVC ---------- */
let bgDate='';
page('ban-giao',{t:'Bàn giao ĐVVC',icon:'truck',group:'Bán hàng',roles:['admin','kho'],badge:()=>SP('orders').filter(o=>ost(o)==='bangiao').length,render(){
 const all=SP('orders');if(!all.length)return head('Bàn giao ĐVVC','Bán hàng',syncBar())+noData('đơn hàng');
 const wait=all.filter(o=>ost(o)==='bangiao'),d=bgDate||today(),done=S.kv.filter(k=>k.handAt&&ymd(k.handAt)===d);
 const grp={};wait.forEach(o=>(grp[carr(o)]=grp[carr(o)]||[]).push(o));const gd={};done.forEach(k=>(gd[k.carrier||'Khác']=gd[k.carrier||'Khác']||[]).push(k));
 return head('Bàn giao đơn vị vận chuyển','Bán hàng',`${syncBar()}<a class="btn" href="#dong-goi" data-act="scmode" data-v="hand">Quét bàn giao</a>`)+
 `<h3 style="margin:4px 0 10px">Chờ bàn giao (đã đóng gói) · ${wait.length} kiện</h3><div class="grid g3" style="margin-bottom:22px">${Object.entries(grp).sort((a,b)=>b[1].length-a[1].length).map(([c,L])=>`<div class="card carrier"><div class="row"><b class="grow" style="font-size:17px">${esc(c)}</b><span class="big">${L.length}</span></div><div class="small mute">${L.slice(0,6).map(o=>esc(o.tn||o.c)).join(' · ')}${L.length>6?' …':''}</div><div class="row" style="margin-top:10px"><button class="btn s a" data-act="bg_print" data-v="${esc(c)}" data-k="wait">In biên bản</button><button class="btn s" data-act="bg_mark" data-v="${esc(c)}">Đánh dấu đã giao hết</button></div></div>`).join('')||'<div class="card empty">Không có kiện nào chờ bàn giao.</div>'}</div>
 <div class="row" style="margin-bottom:10px"><h3 class="grow">Đã bàn giao ngày</h3><input type="date" value="${d}" data-act="bgdate" style="max-width:180px" aria-label="Ngày"></div>
 <div class="grid g3">${Object.entries(gd).map(([c,L])=>`<div class="card carrier done"><div class="row"><b class="grow">${esc(c)}</b><span class="big">${L.length}</span></div><div class="small mute">${L.map(k=>esc(k.id)).slice(0,8).join(' · ')}</div><button class="btn s" data-act="bg_print" data-v="${esc(c)}" data-k="done" style="margin-top:10px">In lại biên bản</button></div>`).join('')||'<div class="card empty">Chưa có kiện bàn giao ngày này.</div>'}</div>`}});
A.ch_bgdate=e=>{bgDate=e.value;rerender()};
A.bg_mark=e=>{const c=e.dataset.v,L=SP('orders').filter(o=>ost(o)==='bangiao'&&carr(o)===c);modal('Xác nhận bàn giao '+c,`<p>Đánh dấu <b>${L.length}</b> kiện đã giao cho bưu tá ${esc(c)}?</p>`,()=>{L.forEach(o=>kvSet(o.c,{handAt:Date.now(),handBy:authUid,carrier:c,date:today()}));closeModal();refresh();toast('Đã bàn giao '+L.length+' kiện')},'Xác nhận')};
A.bg_print=e=>{const c=e.dataset.v;let rows;if(e.dataset.k==='wait')rows=SP('orders').filter(o=>ost(o)==='bangiao'&&carr(o)===c).map(o=>[o.c,o.tn,o.cn,sum(o.it,i=>i[1])]);
 else{const d=bgDate||today();rows=S.kv.filter(k=>k.handAt&&ymd(k.handAt)===d&&(k.carrier||'Khác')===c).map(k=>{const o=findOrder(k.id)||{};return[k.id,o.tn||'',o.cn||'',o.it?sum(o.it,i=>i[1]):'']})}
 printHTML('Biên bản bàn giao '+c,`<h1>BIÊN BẢN BÀN GIAO HÀNG HOÁ</h1><div>Bên giao: <b>Coobe Store</b> · Bên nhận: <b>${esc(c)}</b></div><div>Thời gian: ${fdt(Date.now())} · Tổng số kiện: <b>${rows.length}</b></div><table><thead><tr><th>#</th><th>Mã đơn</th><th>Mã vận đơn</th><th>Người nhận</th><th class="r">Số SP</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td><td>${esc(r[2])}</td><td class="r">${r[3]}</td></tr>`).join('')}</tbody></table><div class="sig"><div><b>Bên giao</b><br>(ký, ghi rõ họ tên)<br><br><br>${esc(uname(authUid))}</div><div><b>Bưu tá / Bên nhận</b><br>(ký, ghi rõ họ tên)</div></div>`)};

/* ---------- GIÁM SÁT VẬN CHUYỂN ---------- */
page('van-chuyen',{t:'Giám sát vận chuyển',icon:'alert',group:'Bán hàng',roles:['admin','kho'],badge:()=>SP('orders').filter(overdue).length,render(){
 const all=SP('orders');if(!all.length)return head('Giám sát vận chuyển','Bán hàng',syncBar())+noData('đơn hàng');
 const od=all.filter(overdue).sort((a,b)=>shipAge(b)-shipAge(a)),late=all.filter(lateShip),ret=all.filter(o=>o.ss==='returning'),claimed=c=>S.cs.some(x=>x.kind==='ship'&&x.code===c);
 const row=o=>`<tr class="click" data-act="o_view" data-id="${o.i}"><td><b>${esc(o.c)}</b><div class="small mute">${esc(chn(o.s))}</div></td><td>${esc(carr(o))}<div class="small mute">${esc(o.tn)}</div></td><td>${esc(o.pv)} ${inner(o)?'<span class="chip n">nội thành</span>':''}</td><td class="right"><b>${shipAge(o).toFixed(1)}</b> ngày</td><td>${claimed(o.c)?'<span class="chip o">đã khiếu nại</span>':`<button class="btn s a" data-act="o_ship" data-id="${o.i}">Khiếu nại</button>`}</td></tr>`;
 return head('Giám sát vận chuyển','Bán hàng',syncBar())+`<div class="grid g4" style="margin-bottom:14px">${kpi('Giao quá hạn',od.length,`nội thành > 2 ngày · liên tỉnh > 4 ngày`,'',od.length>0)}${kpi('Trễ hạn bàn giao',late.length,'sàn có thể phạt / huỷ')}${kpi('Đang hoàn về',ret.length,'')}${kpi('Đang giao',all.filter(o=>ost(o)==='danggiao').length,'')}</div>
 <p class="small mute">Nội thành = địa chỉ ở ${esc(city())} (đổi trong Cài đặt → Vận hành). Bấm Khiếu nại để tạo phiếu theo dõi gửi hối giao / bồi hoàn với ĐVVC.</p>
 <div class="card" style="padding:4px 10px;margin-bottom:16px"><h3 style="margin:12px 6px">Giao quá hạn</h3>${od.length?`<div class="scroll"><table class="stack"><thead><tr><th>Đơn</th><th>ĐVVC</th><th>Nơi nhận</th><th class="right">Đã đi</th><th></th></tr></thead><tbody>${od.map(row).join('')}</tbody></table></div>`:'<div class="empty">Không có đơn giao quá hạn 👍</div>'}</div>
 <div class="card" style="padding:4px 10px;margin-bottom:16px"><h3 style="margin:12px 6px">Trễ hạn bàn giao (chưa đưa cho ĐVVC)</h3>${late.length?`<table class="stack"><tbody>${late.map(o=>`<tr class="click" data-act="o_view" data-id="${o.i}"><td><b>${esc(o.c)}</b></td><td>${esc(chn(o.s))}</td><td>${ochip(o)}</td><td class="right"><span class="chip b">trễ ${Math.ceil(-hrsTo(o.dd))}h</span></td></tr>`).join('')}</tbody></table>`:'<div class="empty">Không có đơn trễ hạn.</div>'}</div>
 <div class="card" style="padding:4px 10px"><h3 style="margin:12px 6px">Đang hoàn về</h3>${ret.length?`<table class="stack"><tbody>${ret.map(row).join('')}</tbody></table>`:'<div class="empty">Không có.</div>'}</div>`}});

/* ---------- KHÁCH HÀNG ---------- */
let cQ='',cSort='ts',cSeg='',cLim=100;
const seg=c=>c.ts>=5e6||c.oc>=5?'VIP':c.oc>=2?'Quen':'Mới';
page('khach-hang',{t:'Khách hàng',icon:'users',group:'Bán hàng',roles:['admin'],render(){
 const all=SP('customers');if(!all.length)return head('Khách hàng','Bán hàng',syncBar())+noData('khách hàng');
 const q=cQ.trim().toLowerCase();let L=all.filter(c=>(!q||(c.n+' '+c.p+' '+c.lo).toLowerCase().includes(q))&&(!cSeg||seg(c)===cSeg));L.sort((a,b)=>cSort==='t'?String(b.t).localeCompare(a.t):(b[cSort]||0)-(a[cSort]||0));
 const n=k=>all.filter(c=>seg(c)===k).length;
 return head('Khách hàng','Bán hàng · '+num(all.length)+' khách từ Sapo',`${syncBar()}<button class="btn" data-act="c_xls">Xuất Excel</button>`)+
 `<div class="grid g4" style="margin-bottom:14px">${kpi('Tổng khách',num(all.length),'','',true)}${kpi('VIP',n('VIP'),'chi ≥ 5tr hoặc ≥ 5 đơn')}${kpi('Khách quen',n('Quen'),'≥ 2 đơn')}${kpi('Tổng chi tiêu',vnd(sum(all,c=>c.ts)),'TB '+vnd(sum(all,c=>c.ts)/all.length)+'/khách')}</div>
 <div class="filters"><input placeholder="Tìm tên, SĐT, mã đơn gần nhất…" value="${esc(cQ)}" data-act="cq" aria-label="Tìm khách"><select data-act="cseg" aria-label="Nhóm"><option value="">Mọi nhóm</option>${['VIP','Quen','Mới'].map(s=>`<option ${cSeg===s?'selected':''}>${s}</option>`).join('')}</select><select data-act="csort" aria-label="Sắp xếp">${[['ts','Chi tiêu nhiều nhất'],['oc','Nhiều đơn nhất'],['t','Mới nhất']].map(([v,l])=>`<option value="${v}" ${cSort===v?'selected':''}>${l}</option>`).join('')}</select></div>
 <div class="card" style="padding:4px 10px"><div class="scroll"><table class="stack"><thead><tr><th>Khách hàng</th><th>SĐT</th><th>Nhóm</th><th class="right">Số đơn</th><th class="right">Chi tiêu</th><th>Đơn gần nhất</th><th>Tỉnh</th></tr></thead><tbody>${L.slice(0,cLim).map(c=>`<tr class="click" data-act="c_view" data-id="${c.id}"><td><b>${esc(c.n||'—')}</b><div class="small mute">${c.t?fd(c.t):''}</div></td><td>${esc(c.p)}</td><td><span class="chip ${seg(c)==='VIP'?'w':seg(c)==='Quen'?'o':'n'}">${seg(c)}</span></td><td class="right">${c.oc}</td><td class="right num">${vnd(c.ts)}</td><td>${esc(c.lo)}</td><td class="small">${esc(c.pv)}</td></tr>`).join('')}</tbody></table></div>${L.length>cLim?`<div class="row" style="justify-content:center;padding:12px"><button class="btn" data-act="c_more">Xem thêm (${num(L.length-cLim)})</button></div>`:''}</div>`}});
A.ch_cq=e=>{cQ=e.value;cLim=100;rerender()};A.ch_cseg=e=>{cSeg=e.value;rerender()};A.ch_csort=e=>{cSort=e.value;rerender()};A.c_more=()=>{cLim+=300;rerender()};
A.c_view=e=>{const c=SP('customers').find(x=>String(x.id)===e.dataset.id);if(!c)return;const os=SP('orders').filter(o=>c.p&&o.cp===c.p);
 modal(c.n||'Khách hàng',`<div class="grid g3" style="margin-bottom:12px">${kpi('Số đơn',c.oc,'')}${kpi('Chi tiêu',vnd(c.ts),'')}${kpi('Nhóm',seg(c),c.tg||'')}</div><p>SĐT: <b>${esc(c.p)}</b> <button type="button" class="btn s g" data-act="copy" data-v="${esc(c.p)}">Sao chép</button> · ${esc(c.pv)} · khách từ ${fd(c.t)}</p>
 <h3>Đơn 14 ngày gần nhất</h3>${os.length?`<table><tbody>${os.map(o=>`<tr><td><b>${esc(o.c)}</b></td><td>${fdt(o.t)}</td><td class="small">${esc(itemsTxt(o))}</td><td class="right">${vnd(o.tot)}</td><td>${ochip(o)}</td></tr>`).join('')}</tbody></table>`:'<p class="mute">Không có đơn trong 14 ngày.</p>'}`,null,'',{wide:true,extra:`<a class="btn" target="_blank" rel="noopener" href="${sapoUrl(c.st,'customers/'+c.id)}">Mở trên Sapo ↗</a>`})};
A.c_xls=()=>xlsxOut('khach-hang.xlsx',[['Tên','SĐT','Nhóm','Số đơn','Chi tiêu','Đơn gần nhất','Tỉnh','Ngày tạo','Tag'],...SP('customers').map(c=>[c.n,c.p,seg(c),c.oc,c.ts,c.lo,c.pv,c.t,c.tg])],[24,13,7,8,12,14,16,11,20]);

/* ---------- BÁO CÁO ---------- */
page('bao-cao',{t:'Báo cáo bán hàng',icon:'chart',group:'Bán hàng',roles:['admin'],render(){
 const A_=SP('agg');if(!A_.length)return head('Báo cáo bán hàng','Bán hàng',syncBar())+noData('báo cáo');
 const g={sku:{},prov:{},ch:{},n:0,x:0,r:0,rev:0};A_.forEach(a=>{g.n+=a.n;g.x+=a.x;g.r+=a.r;g.rev+=a.rev;Object.entries(a.sku).forEach(([k,v])=>{const s=g.sku[k]=g.sku[k]||[0,0,0,0,v[4]];for(let i=0;i<4;i++)s[i]+=v[i]});Object.entries(a.prov).forEach(([k,v])=>{const s=g.prov[k]=g.prov[k]||[0,0];s[0]+=v[0];s[1]+=v[1]});Object.entries(a.ch).forEach(([k,v])=>{const s=g.ch[k]=g.ch[k]||[0,0,0,0];for(let i=0;i<4;i++)s[i]+=v[i]})});
 const top=Object.entries(g.sku).sort((a,b)=>b[1][1]-a[1][1]),pv=Object.entries(g.prov).sort((a,b)=>b[1][1]-a[1][1]).slice(0,12),mxp=pv[0]?.[1][1]||1,tot=g.n+g.x;
 const pmap=Object.fromEntries(SP('prods').map(p=>[p.sku,p]));
 return head('Báo cáo bán hàng 30 ngày','Bán hàng',`${syncBar()}<button class="btn" data-act="rp_xls">Xuất Excel</button>`)+
 `<div class="grid g4" style="margin-bottom:16px">${kpi('Doanh thu',vnd(g.rev),g.n+' đơn thành công','',true)}${kpi('Giá trị TB / đơn',vnd(g.n?g.rev/g.n:0),'')}${kpi('Tỷ lệ huỷ',(tot?g.x/tot*100:0).toFixed(1)+'%',g.x+' đơn huỷ')}${kpi('Tỷ lệ hoàn',(g.n?g.r/g.n*100:0).toFixed(1)+'%',g.r+' đơn hoàn / trả')}</div>
 ${salesCard()}
 <div class="grid g2" style="margin-bottom:16px"><div class="card"><h3 style="margin-bottom:10px">Theo kênh bán</h3><table><thead><tr><th>Kênh</th><th class="right">Đơn</th><th class="right">Doanh thu</th><th class="right">Huỷ</th><th class="right">Hoàn</th></tr></thead><tbody>${Object.entries(g.ch).sort((a,b)=>b[1][1]-a[1][1]).map(([k,v])=>`<tr><td><span class="ch ch-${esc(k)}">${esc(chn(k))}</span></td><td class="right">${v[0]-v[2]}</td><td class="right num">${vnd(v[1])}</td><td class="right">${v[0]?(v[2]/v[0]*100).toFixed(1):0}%</td><td class="right">${v[0]-v[2]?(v[3]/(v[0]-v[2])*100).toFixed(1):0}%</td></tr>`).join('')}</tbody></table></div>
 <div class="card"><h3 style="margin-bottom:10px">Theo tỉnh / thành</h3>${pv.map(([k,v])=>`<div class="bar"><span>${esc(k)}</span><i><b style="width:${Math.round(v[1]/mxp*100)}%"></b></i><span class="num">${v[0]} đơn · ${vnd(v[1])}</span></div>`).join('')}</div></div>
 <div class="card" style="padding:4px 10px"><h3 style="margin:12px 6px">Sản phẩm bán chạy (theo doanh thu)</h3><div class="scroll"><table><thead><tr><th>#</th><th></th><th>SKU / sản phẩm</th><th class="right">SL bán</th><th class="right">Doanh thu</th><th class="right">Số đơn</th><th class="right">Tỷ lệ hoàn</th><th class="right">Tồn</th></tr></thead><tbody>${top.slice(0,40).map(([k,v],i)=>{const p=pmap[k];return `<tr><td>${i+1}</td><td>${thumb(p&&p.img,'')}</td><td><b>${esc(k)}</b><div class="small mute">${esc(v[4])}</div></td><td class="right">${num(v[0])}</td><td class="right num">${vnd(v[1])}</td><td class="right">${v[2]}</td><td class="right ${v[0]&&v[3]/v[0]>.05?'bad':''}">${v[0]?(v[3]/v[0]*100).toFixed(1):0}%</td><td class="right">${p?num(p.stock):'—'}</td></tr>`}).join('')}</tbody></table></div></div>`}});
A.rp_xls=()=>{const m={};SP('agg').forEach(a=>Object.entries(a.sku).forEach(([k,v])=>{const s=m[k]=m[k]||[0,0,0,0,v[4]];for(let i=0;i<4;i++)s[i]+=v[i]}));xlsxOut('bao-cao-san-pham-30-ngay.xlsx',[['SKU','Tên','SL bán','Doanh thu','Số đơn','SL hoàn'],...Object.entries(m).sort((a,b)=>b[1][1]-a[1][1]).map(([k,v])=>[k,v[4],v[0],v[1],v[2],v[3]])],[22,50,9,13,8,8])};

/* ---------- DANH MỤC SẢN PHẨM (Sapo) ---------- */
let pgQ='',pgType='',pgSt='',pgView='grid',pgSort='sold',pgLim=120;
page('danh-muc',{t:'Danh mục sản phẩm',icon:'store',group:'Nhập hàng',roles:['admin','kho','mkt','mua'],render(){
 const all=SP('prods');if(!all.length)return head('Danh mục sản phẩm','Nhập hàng',syncBar())+noData('sản phẩm');
 const sold={};SP('agg').forEach(a=>Object.entries(a.sku).forEach(([k,v])=>sold[k]=(sold[k]||0)+v[0]));
 const q=pgQ.trim().toLowerCase(),types=[...new Set(all.map(p=>p.type).filter(Boolean))].sort();
 let L=all.filter(p=>(!q||(p.sku+' '+p.name+' '+p.vt+' '+p.bar).toLowerCase().includes(q))&&(!pgType||p.type===pgType)&&(!pgSt||(pgSt==='het'?p.stock<=0&&!p.combo:pgSt==='sap'?p.stock>0&&p.stock<=5:pgSt==='combo'?p.combo:pgSt==='ngung'?p.status!=='active':true)));
 L.sort((a,b)=>pgSort==='sold'?(sold[b.sku]||0)-(sold[a.sku]||0):pgSort==='stock'?b.stock-a.stock:pgSort==='price'?b.price-a.price:String(b.created).localeCompare(a.created));
 const het=all.filter(p=>p.stock<=0&&!p.combo&&p.status==='active');
 return head('Danh mục sản phẩm','Nhập hàng · '+all.length+' phiên bản từ Sapo',`${syncBar()}<button class="btn" data-act="pg_view">${pgView==='grid'?'Dạng bảng':'Dạng lưới'}</button><button class="btn" data-act="pg_xls">Xuất Excel</button>`)+
 `<div class="grid g4" style="margin-bottom:14px">${kpi('Phiên bản',all.length,all.filter(p=>p.combo).length+' combo','',true)}${kpi('Hết hàng đang bán',het.length,'cần tắt phân loại trên sàn','cskh')}${kpi('Giá trị tồn (giá bán)',vnd(sum(all.filter(p=>!p.combo&&p.stock>0),p=>p.stock*p.price)),'')}${kpi('Tổng tồn',num(sum(all.filter(p=>!p.combo&&p.stock>0),p=>p.stock)),'sản phẩm')}</div>
 <div class="filters"><input placeholder="Tìm tên, SKU, mã vạch…" value="${esc(pgQ)}" data-act="pgq" aria-label="Tìm sản phẩm"><select data-act="pgtype" aria-label="Loại"><option value="">Mọi loại</option>${types.map(t=>`<option ${pgType===t?'selected':''}>${esc(t)}</option>`).join('')}</select>
 <select data-act="pgst" aria-label="Tình trạng">${[['','Mọi tình trạng'],['het','Hết hàng'],['sap','Sắp hết (≤5)'],['combo','Combo'],['ngung','Ngừng bán']].map(([v,l])=>`<option value="${v}" ${pgSt===v?'selected':''}>${l}</option>`).join('')}</select>
 <select data-act="pgsort" aria-label="Sắp xếp">${[['sold','Bán chạy 30 ngày'],['stock','Tồn nhiều'],['price','Giá cao'],['new','Mới tạo']].map(([v,l])=>`<option value="${v}" ${pgSort===v?'selected':''}>${l}</option>`).join('')}</select></div>
 ${pgView==='grid'?`<div class="pgrid">${L.slice(0,pgLim).map(p=>`<div class="pcard">${p.img?`<img src="${esc(p.img)}" alt="" loading="lazy">`:'<div class="noimg">Coobe</div>'}<div class="pb"><div class="pn">${esc(p.name)}</div>${p.vt?`<div class="small mute">${esc(p.vt)}</div>`:''}<div class="small mute">${esc(p.sku)}</div><div class="row" style="gap:6px;margin-top:6px"><b class="num">${vnd(p.price)}</b>${p.cmp>p.price?`<s class="small mute">${vnd(p.cmp)}</s>`:''}</div><div class="row" style="gap:6px;margin-top:6px">${p.combo?'<span class="chip n">combo</span>':`<span class="chip ${p.stock<=0?'b':p.stock<=5?'w':'o'}">tồn ${num(p.stock)}</span>`}<span class="chip">bán ${sold[p.sku]||0}/30n</span>${p.status!=='active'?'<span class="chip n">ngừng</span>':''}</div></div></div>`).join('')}</div>`:
 `<div class="card" style="padding:4px 10px"><div class="scroll"><table><thead><tr><th></th><th>Sản phẩm</th><th>SKU</th><th>Loại</th><th class="right">Giá</th><th class="right">Tồn</th><th class="right">Bán 30n</th><th>TT</th></tr></thead><tbody>${L.slice(0,pgLim).map(p=>`<tr><td>${thumb(p.img,'')}</td><td><b>${esc(p.name)}</b><div class="small mute">${esc(p.vt)}</div></td><td>${esc(p.sku)}</td><td class="small">${esc(p.type)}</td><td class="right num">${vnd(p.price)}</td><td class="right">${p.combo?'combo':num(p.stock)}</td><td class="right">${sold[p.sku]||0}</td><td>${p.status==='active'?'<span class="chip o">bán</span>':'<span class="chip n">ngừng</span>'}</td></tr>`).join('')}</tbody></table></div></div>`}
 ${L.length>pgLim?`<div class="row" style="justify-content:center;padding:12px"><button class="btn" data-act="pg_more">Xem thêm (${L.length-pgLim})</button></div>`:''}`}});
A.ch_pgq=e=>{pgQ=e.value;rerender()};A.ch_pgtype=e=>{pgType=e.value;rerender()};A.ch_pgst=e=>{pgSt=e.value;rerender()};A.ch_pgsort=e=>{pgSort=e.value;rerender()};A.pg_view=()=>{pgView=pgView==='grid'?'list':'grid';rerender()};A.pg_more=()=>{pgLim+=300;rerender()};
A.pg_xls=()=>xlsxOut('danh-muc-san-pham.xlsx',[['SKU','Tên','Phiên bản','Loại','NCC','Giá bán','Giá so sánh','Tồn','Combo','Trạng thái','Mã vạch','Ảnh'],...SP('prods').map(p=>[p.sku,p.name,p.vt,p.type,p.vendor,p.price,p.cmp,p.stock,p.combo?'x':'',p.status,p.bar,p.img])],[22,45,18,14,12,10,10,7,6,9,14,40]);

/* ---------- NHÀ CUNG CẤP & ĐƠN NHẬP (Sapo) ---------- */
page('ncc',{t:'NCC & đơn nhập Sapo',icon:'truck',group:'Nhập hàng',roles:['admin'],render(){
 const su=SP('suppliers'),po=SP('pos'),rt=SP('rets');if(!su.length&&!po.length&&!rt.length)return head('Nhà cung cấp & đơn nhập Sapo','Nhập hàng',syncBar())+noData('nhà cung cấp');
 const sn=id=>su.find(s=>s.id===id)?.n||'—';
 return head('Nhà cung cấp, đơn nhập & đơn trả (Sapo)','Nhập hàng',syncBar())+
 `<div class="card" style="padding:4px 10px;margin-bottom:16px"><h3 style="margin:12px 6px">Nhà cung cấp (${su.length})</h3><table class="stack"><thead><tr><th>Mã</th><th>Tên</th><th>SĐT</th><th>Email</th><th>Tỉnh</th><th>TT</th></tr></thead><tbody>${su.map(s=>`<tr><td>${esc(s.code)}</td><td><b>${esc(s.n)}</b></td><td>${esc(s.p)}</td><td>${esc(s.e)}</td><td>${esc(s.pv)}</td><td>${esc(s.status)}</td></tr>`).join('')}</tbody></table></div>
 <div class="card" style="padding:4px 10px;margin-bottom:16px"><h3 style="margin:12px 6px">Đơn đặt hàng nhập trên Sapo (${po.length})</h3><table class="stack"><thead><tr><th>Mã</th><th>NCC</th><th>Ngày</th><th>Sản phẩm</th><th class="right">Giá trị</th><th>TT</th></tr></thead><tbody>${po.map(p=>`<tr><td><a href="${sapoUrl(p.st,'purchase_orders/'+p.id)}" target="_blank" rel="noopener"><b>${esc(p.code)}</b></a></td><td>${esc(sn(p.sup))}</td><td>${fd(p.t)}</td><td class="small">${(p.it||[]).map(i=>esc((i[0]||i[1])+' ×'+i[2])).join(', ')}</td><td class="right num">${vnd(sum(p.it||[],i=>i[2]*i[3]))}</td><td>${esc(p.status)}</td></tr>`).join('')||'<tr><td colspan="6" class="empty">Chưa có.</td></tr>'}</tbody></table></div>
 <div class="card" style="padding:4px 10px"><h3 style="margin:12px 6px">Đơn trả hàng 30 ngày (${rt.length})</h3><div class="scroll"><table class="stack"><thead><tr><th>Mã</th><th>Kênh</th><th>Ngày</th><th class="right">SL</th><th class="right">Giá trị</th><th>Trạng thái</th><th>Vận chuyển</th><th>Nhập kho</th><th>Hoàn tiền</th></tr></thead><tbody>${rt.sort((a,b)=>String(b.t).localeCompare(a.t)).slice(0,300).map(r=>`<tr><td><b>${esc(r.c)}</b></td><td>${esc(chn(r.src))}</td><td>${fd(r.t)}</td><td class="right">${r.q}</td><td class="right num">${vnd(r.amt)}</td><td>${esc(r.status)}</td><td>${esc(r.ss)}</td><td>${esc(r.stk)}</td><td>${esc(r.rf)}</td></tr>`).join('')}</tbody></table></div></div>`}});
