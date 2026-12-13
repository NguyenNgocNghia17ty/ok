/* =========================================================
   Vận hành: tổng quan, hàng hoàn / RMA, bảo hành theo serial, giao việc
   ========================================================= */
page('tong-quan',{t:'Tổng quan',icon:'home',group:'Chung',roles:['admin','kho','mua','mkt'],render(){
 const u=me(),r=role(),t0=today();
 const myTasks=S.tasks.filter(t=>t.status!=='done'&&(t.assignee===u.id||(!t.assignee&&r==='admin')));
 const late=myTasks.filter(t=>t.due&&t.due<t0);
 const prods=S.products.map(p=>({p,f:fc(p)}));
 const need=prods.filter(x=>['het','can'].includes(x.f.st)).sort((a,b)=>a.f.left-b.f.left);
 const rmaOpen=S.rma.filter(x=>x.status!=='Xong'),warOpen=S.war.filter(x=>!['Đã trả khách','Huỷ'].includes(x.status));
 const myTs=S.ts.find(x=>x.userId===u.id&&x.date===t0&&!x.out);
 const h=new Date().getHours(),hi=h<11?'Chào buổi sáng':h<14?'Chào buổi trưa':h<18?'Chào buổi chiều':'Chào buổi tối';
 let k='';
 if(r==='admin'||r==='kho')k+=kpi('Cần nhập hàng',need.length,'SKU hết / sắp hết','san-pham',need.length>0);
 if(r!=='mkt')k+=kpi('PO đang về',S.orders.filter(o=>pst(o)>=1&&pst(o)<=7).length,S.orders.filter(poLate).length+' PO trễ','po');
 if(r==='admin'||r==='kho')k+=kpi('Hàng hoàn chờ xử lý',rmaOpen.length,rmaOpen.filter(x=>!x.sapo).length+' chưa nhập hoàn Sapo','hoan');
 if(r==='admin'||r==='kho')k+=kpi('Đang bảo hành',warOpen.length,'theo serial','bao-hanh');
 if(r==='mua')k+=kpi('Chờ mua',S.orders.filter(o=>[1,2].includes(pst(o))).length,'PO','can-mua',true)+kpi('Quỹ tệ',cny(sum(S.fund,f=>f.cny)),'đang giữ','quy-te');
 k+=kpi('Việc của tôi',myTasks.length,late.length?late.length+' việc quá hạn':'không có việc trễ','viec',late.length>0);
 if(r==='admin'){const m=ym(Date.now()),cs=S.cash.filter(c=>c.date&&c.date.startsWith(m));k+=kpi('Thu – chi tháng này',vnd(sum(cs,c=>c.amt)),'sổ quỹ','so-quy')}
 return `<div class="ph"><div><div class="crumb">${fd(Date.now())}</div><h1>${hi}, ${esc(u.name.split(' ').pop())}</h1></div><div class="row">${myTs?`<span class="small mute">Vào ca lúc ${myTs.in}</span><button class="btn a" data-act="ts_out" data-id="${myTs.id}">${svg('clock')}Kết thúc ca</button>`:`<button class="btn p" data-act="ts_in">${svg('clock')}Chấm công vào ca</button>`}</div></div>
 <div class="grid g4" style="margin-bottom:20px">${k}</div>
 ${r==='admin'?salesCard():''}<div class="grid g2"><div class="card"><div class="row" style="margin-bottom:10px"><h3 class="grow">Việc hôm nay của tôi</h3><a href="#viec" class="small">Tất cả việc →</a></div>${myTasks.length?myTasks.sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1).slice(0,8).map(taskCard).join(''):'<div class="empty">Không còn việc nào 🎉</div>'}</div>
 ${r==='admin'||r==='kho'?`<div class="card"><div class="row" style="margin-bottom:10px"><h3 class="grow">Sắp hết hàng</h3><a href="#san-pham" class="small">Dự báo →</a></div>${need.length?`<table><tbody>${need.slice(0,8).map(({p,f})=>`<tr><td><b>${esc(p.sku)}</b><div class="small mute">${esc(p.name||'')}</div></td><td class="right">tồn ${num(p.stock)}</td><td class="right">${f.left===Infinity?'':Math.floor(f.left)+' ngày'}</td><td class="right">${f.need?`<b style="color:var(--acc)">+${f.need}</b>`:`<span class="chip">đang về ${f.oo}</span>`}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">Chưa có SKU nào cần nhập. Nhập file tồn kho và bán hàng từ Sapo để có dự báo.</div>'}</div>`:
 `<div class="card"><h3 style="margin-bottom:10px">PO mới nhất</h3>${S.orders.slice().sort((a,b)=>b.created-a.created).slice(0,8).map(o=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><a href="#po~${o.id}" class="grow"><b>${o.code}</b> ${esc(o.name||'')}</a>${pchip(o)}</div>`).join('')||'<div class="empty">Chưa có PO.</div>'}</div>`}</div>`}});

function salesCard(){const D=sapoDays(),keys=Object.keys(D).sort().slice(-14);if(!keys.length)return `<div class="card" style="margin-bottom:16px"><div class="row"><b class="grow">Doanh thu các kênh (Sapo)</b><button class="btn s a" data-act="sapo_sync">Đồng bộ Sapo</button></div><p class="small mute" style="margin-bottom:0">Chưa có dữ liệu. Bấm "Đồng bộ Sapo" (cần tiện ích Coobe Store trên trình duyệt đã đăng nhập Sapo).</p></div>`;
 const mx=Math.max(...keys.map(k=>D[k].rev),1),ch={};keys.slice(-7).forEach(k=>Object.entries(D[k].ch).forEach(([c,v])=>ch[c]=(ch[c]||0)+v));const t7=sum(keys.slice(-7),k=>D[k].rev),o7=sum(keys.slice(-7),k=>D[k].orders),ct=sum(Object.values(ch),v=>v)||1;
 return `<div class="card" style="margin-bottom:16px"><div class="row" style="margin-bottom:10px"><h3 class="grow">Doanh thu các kênh · 7 ngày: ${vnd(t7)} · ${o7} đơn</h3><span class="small mute">Sapo cập nhật ${fdt(local.sapoAt||Date.now())}</span><button class="btn s" data-act="sapo_sync">Đồng bộ lại</button></div>
 <div class="grid g2"><div>${keys.map(k=>`<div class="bar"><span>${fd(k).slice(0,5)} · ${D[k].orders} đơn</span><i><b style="width:${Math.round(D[k].rev/mx*100)}%"></b></i><span class="num">${vnd(D[k].rev)}</span></div>`).join('')}</div>
 <div>${Object.entries(ch).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<div class="bar"><span>${esc(PLATN[c]||c)}</span><i><b style="width:${Math.round(v/ct*100)}%"></b></i><span class="num">${Math.round(v/ct*100)}% · ${vnd(v)}</span></div>`).join('')}</div></div></div>`}

/* ---------- hàng hoàn / RMA ---------- */
const PLAT=['Shopee','TikTok Shop','Lazada','Website','Khác'];
const CARRIER=['SPX','J&T','GHN','TikTok Shipping','GHTK','Viettel Post','Khác'];
const RCOND=['Chưa kiểm','Nguyên vẹn – nhập bán lại','Móp hộp – bán giảm giá','Lỗi – chuyển kỹ thuật','Thiếu phụ kiện','Sai hàng / bị tráo'];
let rTab='open';
page('hoan',{t:'Hàng hoàn / RMA',icon:'ret',group:'Kho vận',roles:['admin','kho'],badge:()=>S.rma.filter(x=>!x.sapo&&x.status!=='Xong').length,render(){
 const L=S.rma.filter(x=>rTab==='all'||(rTab==='open'?x.status!=='Xong':rTab==='nosapo'?!x.sapo:x.status==='Xong')).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 const t0=today(),todayN=S.rma.filter(x=>x.date===t0).length;
 return head('Hàng hoàn / RMA','Kho vận',`<button class="btn" data-act="rma_xls">Xuất Excel</button><button class="btn a" data-act="rma_edit">${svg('plus')}Nhận hàng hoàn</button>`)+
 `<div class="grid g4" style="margin-bottom:16px">${kpi('Hoàn hôm nay',todayN,'đơn')}${kpi('Chưa nhập hoàn Sapo',S.rma.filter(x=>!x.sapo).length,'phải xác nhận đúng ngày nhận','',S.rma.some(x=>!x.sapo&&x.date<t0))}${kpi('Lỗi → kỹ thuật',S.rma.filter(x=>/^Lỗi/.test(x.cond)&&x.status!=='Xong').length,'')}${kpi('Thiếu / tráo hàng',S.rma.filter(x=>/Thiếu|tráo/.test(x.cond)).length,'cần khiếu nại sàn')}</div>
 <p class="small mute">Quy trình: quay video đồng kiểm khi mở kiện → dán link video → phân loại tình trạng → tick "Đã nhập hoàn Sapo" trong ngày. Hàng lỗi tự tạo phiếu bảo hành / kỹ thuật.</p>
 ${tabs(rTab,[['open','Đang xử lý',S.rma.filter(x=>x.status!=='Xong').length],['nosapo','Chưa nhập Sapo',S.rma.filter(x=>!x.sapo).length],['done','Xong',S.rma.filter(x=>x.status==='Xong').length],['all','Tất cả',S.rma.length]],'rtab')}
 <div class="card" style="padding:4px 10px">${L.length?`<div class="scroll"><table class="stack"><thead><tr><th>Ngày nhận</th><th>Mã đơn</th><th>Sàn / ĐVVC</th><th>Sản phẩm</th><th>Tình trạng</th><th>Video</th><th>Nhập Sapo</th><th>Xử lý</th><th></th></tr></thead><tbody>
 ${L.map(x=>`<tr><td>${fd(x.date)}${!x.sapo&&x.date<t0?' <span class="chip b">trễ</span>':''}</td><td><b>${esc(x.code)}</b></td><td class="small">${esc(x.plat)}<br>${esc(x.carrier||'')}</td><td>${esc(x.items||'')}${x.serial?`<div class="small mute">SN ${esc(x.serial)}</div>`:''}</td><td><span class="chip ${/^Nguyên/.test(x.cond)?'o':/^Móp/.test(x.cond)?'w':'b'}">${esc(x.cond)}</span></td>
 <td>${okLink(x.video)?`<a href="${esc(x.video)}" target="_blank" rel="noopener">Xem ↗</a>`:'<span class="small" style="color:var(--bad)">thiếu</span>'}</td><td><input type="checkbox" data-act="rmasapo" data-id="${x.id}" ${x.sapo?'checked':''} style="width:20px;height:20px" aria-label="Đã nhập hoàn Sapo"></td>
 <td><select data-act="rmast" data-id="${x.id}" style="padding:5px 8px;font-size:14px" aria-label="Xử lý">${['Mới','Đang xử lý','Khiếu nại sàn','Xong'].map(s=>`<option ${x.status===s?'selected':''}>${s}</option>`).join('')}</select></td><td><button class="btn s g" data-act="rma_edit" data-id="${x.id}">Sửa</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Không có đơn hoàn ở mục này.</div>'}</div>`}});
A.rtab=e=>{rTab=e.dataset.v;rerender()};
A.ch_rmasapo=e=>{const x=S.rma.find(y=>y.id===e.dataset.id);x.sapo=e.checked;x.sapoAt=e.checked?Date.now():null;refresh()};
A.ch_rmast=e=>{const x=S.rma.find(y=>y.id===e.dataset.id);x.status=e.value;refresh()};
A.rma_edit=e=>{const x=S.rma.find(y=>y.id===e.dataset.id)||{};
 modal(x.id?'Sửa đơn hoàn':'Nhận hàng hoàn',`<div class="grid g2" style="gap:0 12px"><label>Mã đơn hàng<input name="code" required value="${esc(x.code||'')}"></label><label>Ngày nhận<input name="date" type="date" required value="${x.date||today()}"></label>
 <label>Sàn<select name="plat">${PLAT.map(p=>`<option ${x.plat===p?'selected':''}>${p}</option>`).join('')}</select></label><label>Đơn vị vận chuyển<select name="carrier">${CARRIER.map(p=>`<option ${x.carrier===p?'selected':''}>${p}</option>`).join('')}</select></label></div>
 <label>Sản phẩm / SKU<input name="items" value="${esc(x.items||'')}" list="skulist3"></label><label>Serial (nếu có)<input name="serial" value="${esc(x.serial||'')}"></label>
 <label>Link video đồng kiểm<input name="video" value="${esc(x.video||'')}" placeholder="https://drive… / link NAS"></label>
 <label>Tình trạng<select name="cond">${RCOND.map(p=>`<option ${x.cond===p?'selected':''}>${p}</option>`).join('')}</select></label><label>Ghi chú<input name="note" value="${esc(x.note||'')}"></label>
 <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" name="sapo" ${x.sapo?'checked':''} style="width:18px;height:18px">Đã xác nhận nhập hoàn trên Sapo</label>
 <datalist id="skulist3">${S.products.slice(0,800).map(p=>`<option value="${esc(p.sku)}">${esc(p.name||'')}</option>`).join('')}</datalist>`,d=>{
  if(d.video&&!okLink(d.video))return toast('Link video phải bắt đầu bằng https://',true);
  const nw=!x.id;const y=nw?{id:uid(),status:'Mới',created:Date.now(),by:authUid}:x;Object.assign(y,{code:d.code,date:d.date,plat:d.plat,carrier:d.carrier,items:d.items,serial:d.serial,video:d.video,cond:d.cond,note:d.note,sapo:!!d.sapo});if(nw)S.rma.push(y);
  if(nw&&/^Lỗi/.test(d.cond)){S.war.push({id:uid(),serial:d.serial||'',sku:d.items,cust:'Hàng hoàn '+d.code,issue:'Hàng hoàn bị lỗi'+(d.note?': '+d.note:''),status:'Nhận máy',src:'rma',created:Date.now(),hist:[{t:Date.now(),s:'Nhận máy',by:authUid,note:'Từ đơn hoàn '+d.code}]});toast('Đã tạo phiếu kỹ thuật cho hàng lỗi')}
  closeModal();refresh()},'Lưu',{extra:x.id&&isAdmin()?`<button type="button" class="btn d" data-act="rma_del" data-id="${x.id}">Xoá</button>`:''})};
A.rma_del=e=>{S.rma=S.rma.filter(y=>y.id!==e.dataset.id);closeModal();refresh()};
A.rma_xls=()=>xlsxOut('hang-hoan.xlsx',[['Ngày nhận','Mã đơn','Sàn','ĐVVC','Sản phẩm','Serial','Tình trạng','Video','Đã nhập Sapo','Xử lý','Ghi chú'],...S.rma.map(x=>[x.date,x.code,x.plat,x.carrier,x.items,x.serial,x.cond,x.video,x.sapo?'x':'',x.status,x.note])],[11,18,11,11,30,14,24,40,8,12,30]);

/* ---------- bảo hành theo serial ---------- */
const WST=['Nhận máy','Đang kiểm tra','Đang sửa','Chờ linh kiện','Đã sửa xong','Đổi mới','Đã trả khách','Huỷ'];
const WFIX=['Test mạch','Thay switch','Hàn LED','Hàn hotswap','Thay cáp / cổng','Nạp firmware','Vệ sinh','Đổi máy mới'];
let wQ='';
page('bao-hanh',{t:'Bảo hành & kỹ thuật',icon:'tool',group:'Kho vận',roles:['admin','kho'],badge:()=>S.war.filter(w=>!['Đã trả khách','Huỷ'].includes(w.status)).length,render(){
 let L=[...S.war].sort((a,b)=>b.created-a.created);if(wQ){const q=wQ.toLowerCase();L=L.filter(w=>[w.serial,w.sku,w.cust,w.phone,w.order].join(' ').toLowerCase().includes(q))}
 const open=S.war.filter(w=>!['Đã trả khách','Huỷ'].includes(w.status));
 return head('Bảo hành & kỹ thuật','Kho vận',`<button class="btn a" data-act="war_edit">${svg('plus')}Nhận bảo hành</button>`)+
 `<div class="grid g4" style="margin-bottom:16px">${kpi('Đang xử lý',open.length,'phiếu','',open.some(w=>daysBetween(w.created,Date.now())>7))}${kpi('Quá 7 ngày',open.filter(w=>daysBetween(w.created,Date.now())>7).length,'cần ưu tiên')}${kpi('Xong tháng này',S.war.filter(w=>w.doneAt&&ym(w.doneAt)===ym(Date.now())).length,'')}${kpi('Đổi mới',S.war.filter(w=>w.status==='Đổi mới').length,'tổng')}</div>
 <div class="row" style="margin-bottom:10px"><input style="max-width:360px" placeholder="Tra serial, SKU, tên / SĐT khách, mã đơn…" value="${esc(wQ)}" data-act="wq" aria-label="Tra cứu bảo hành"></div>
 <div class="card" style="padding:4px 10px">${L.length?`<div class="scroll"><table class="stack"><thead><tr><th>Serial</th><th>Sản phẩm</th><th>Khách</th><th>Lỗi</th><th>Đã làm</th><th>Trạng thái</th><th class="right">Ngày</th><th></th></tr></thead><tbody>
 ${L.map(w=>{const hist=S.war.filter(x=>x.serial&&x.serial===w.serial).length;return `<tr><td><b>${esc(w.serial||'—')}</b>${hist>1?` <span class="chip w">${hist} lần</span>`:''}</td><td>${esc(w.sku||'')}</td><td class="small">${esc(w.cust||'')}<br>${esc(w.phone||'')}</td><td class="small">${esc(w.issue||'')}</td><td class="small">${esc((w.fix||[]).join(', '))}</td>
 <td><span class="chip ${['Đã trả khách'].includes(w.status)?'o':w.status==='Huỷ'?'n':'w'}">${esc(w.status)}</span></td><td class="right num">${daysBetween(w.created,w.doneAt||Date.now())} ngày</td><td><button class="btn s" data-act="war_edit" data-id="${w.id}">Cập nhật</button></td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Chưa có phiếu bảo hành.</div>'}</div>`}});
A.ch_wq=e=>{wQ=e.value;rerender()};
A.war_edit=e=>{const w=S.war.find(y=>y.id===e.dataset.id)||{fix:[],hist:[]};
 modal(w.id?'Phiếu bảo hành '+(w.serial||''):'Nhận bảo hành',`<div class="grid g2" style="gap:0 12px"><label>Serial<input name="serial" value="${esc(w.serial||'')}" ${w.id?'':'autofocus'}></label><label>Sản phẩm / SKU<input name="sku" value="${esc(w.sku||'')}"></label>
 <label>Tên khách<input name="cust" value="${esc(w.cust||'')}"></label><label>SĐT<input name="phone" value="${esc(w.phone||'')}"></label><label>Mã đơn mua<input name="order" value="${esc(w.order||'')}"></label><label>Trạng thái<select name="status">${WST.map(s=>`<option ${w.status===s?'selected':''}>${s}</option>`).join('')}</select></label></div>
 <label>Lỗi khách báo<input name="issue" value="${esc(w.issue||'')}"></label>
 <fieldset style="border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin:0 0 12px"><legend class="small">Đã làm</legend><div class="row" style="gap:6px 14px">${WFIX.map(f=>`<label style="display:flex;gap:6px;align-items:center;margin:0;font-weight:500"><input type="checkbox" name="fx_${f}" ${(w.fix||[]).includes(f)?'checked':''} style="width:16px;height:16px">${f}</label>`).join('')}</div></fieldset>
 <label>Ghi chú kỹ thuật<input name="note" placeholder="Thêm dòng vào lịch sử"></label>
 ${w.hist&&w.hist.length?`<div class="tl small">${[...w.hist].reverse().map(h=>`<div><b>${esc(h.s)}</b> · ${fdt(h.t)} · ${esc(uname(h.by))}${h.note?' – '+esc(h.note):''}</div>`).join('')}</div>`:''}`,d=>{
  const nw=!w.id;const y=nw?{id:uid(),created:Date.now(),hist:[]}:w;const fix=WFIX.filter(f=>d['fx_'+f]);const ch=y.status!==d.status;
  Object.assign(y,{serial:d.serial,sku:d.sku,cust:d.cust,phone:d.phone,order:d.order,issue:d.issue,status:d.status,fix});
  if(['Đã trả khách','Huỷ'].includes(d.status)&&!y.doneAt)y.doneAt=Date.now();if(nw||ch||d.note)y.hist.push({t:Date.now(),s:d.status,by:authUid,note:d.note});
  if(nw)S.war.push(y);closeModal();refresh()},'Lưu',{extra:w.id&&isAdmin()?`<button type="button" class="btn d" data-act="war_del" data-id="${w.id}">Xoá</button>`:''})};
A.war_del=e=>{S.war=S.war.filter(y=>y.id!==e.dataset.id);closeModal();refresh()};

/* ---------- giao việc ---------- */
const TGROUP=['Nhập hàng','Kho vận','Vận hành sàn','Marketing','Tài chính','Khác'];
const TCOL=[['todo','Cần làm'],['doing','Đang làm'],['review','Chờ duyệt'],['done','Xong']];
const RECUR={'':'Một lần',d:'Hằng ngày',w:'Hằng tuần',m:'Hằng tháng'};
function seedTpls(){return [
 ['Kiểm tra tồn kho Sapo, lọc mã chạm ngưỡng an toàn','Nhập hàng','admin','w'],['Lên PO gom theo xưởng 1688/Taobao','Nhập hàng','admin','w'],['Cập nhật vận đơn nội địa TQ, báo hàng trễ','Nhập hàng','mua','d'],
 ['Nhập kho & kiểm đếm hàng về, cập nhật Sapo','Nhập hàng','kho',''],['Lọc hàng tồn > 45 ngày gửi Marketing','Nhập hàng','admin','w'],
 ['In đơn hàng loạt trên Sapo (máy in nhiệt)','Kho vận','kho','d'],['Quay video đóng gói 100% đơn','Kho vận','kho','d'],['Bàn giao ĐVVC (SPX, J&T, GHN, TikTok)','Kho vận','kho','d'],
 ['Nhận hàng hoàn, quay video đồng kiểm, nhập hoàn Sapo','Kho vận','kho','d'],['Xử lý phiếu bảo hành / kỹ thuật tồn','Kho vận','kho','d'],
 ['Nghiên cứu sản phẩm / đối thủ trên Kalodata','Marketing','mkt','w'],['Book KOC, gửi hàng mẫu','Marketing','mkt','w'],['Quay dựng video, đẩy lên NAS','Marketing','mkt','d'],['Livestream bán hàng','Marketing','mkt','d'],['Báo cáo ROAS / CIR quảng cáo','Marketing','mkt','w'],
 ['Đối soát tiền sàn về với Sapo','Tài chính','admin','w'],['Ghi sổ quỹ chi phí phát sinh','Tài chính','admin','d'],['Chốt chấm công, tính lương part-time','Tài chính','admin','m'],['Tính lãi ròng tháng','Tài chính','admin','m'],['Kê khai thuế hộ kinh doanh / hoá đơn điện tử','Tài chính','admin','m']
].map(([title,group,role,rec])=>({id:uid(),title,group,role,rec,assignee:'',on:true}))}
function genTasks(){if(!S.tpls.length)return 0;const t0=today(),d=new Date(),wk=d.getDay(),md=d.getDate();let n=0;
 S.tpls.filter(t=>t.on&&t.rec).forEach(t=>{const key=t.rec==='d'?t0:t.rec==='w'?ymd(Date.now()-((wk+6)%7)*864e5):t0.slice(0,7);if(t.last===key)return;
  if(t.rec==='w'&&S.tasks.some(x=>x.tpl===t.id&&x.period===key))return;
  S.tasks.push({id:uid(),title:t.title,group:t.group,assignee:t.assignee||staffList().find(u=>u.role===t.role)?.id||'',due:t.rec==='d'?t0:t.rec==='w'?ymd(Date.now()+((7-wk)%7)*864e5):ymd(new Date(d.getFullYear(),d.getMonth()+1,0)),status:'todo',created:Date.now(),by:'auto',tpl:t.id,period:key});t.last=key;n++});return n}
let tWho='me',tGrp='';
page('viec',{t:'Giao việc',icon:'check',group:'Chung',roles:['admin','kho','mua','mkt'],badge:()=>S.tasks.filter(t=>t.status!=='done'&&t.assignee===authUid&&t.due&&t.due<today()).length,render(){
 const u=me(),adm=isAdmin();if(adm){const n=genTasks();if(n)setTimeout(()=>{save();toast(`Đã tạo ${n} việc định kỳ`)},0)}
 let L=S.tasks.filter(t=>(tWho==='all'?true:tWho==='me'?t.assignee===u.id:tWho==='none'?!t.assignee:t.assignee===tWho)&&(!tGrp||t.group===tGrp));
 const recentDone=Date.now()-7*864e5;L=L.filter(t=>t.status!=='done'||(t.doneAt||t.created)>recentDone);
 return head('Giao việc','Chung',`${adm?`<button class="btn" data-act="go" data-v="mau-viec">Việc định kỳ</button>`:''}<button class="btn a" data-act="task_edit">${svg('plus')}Giao việc</button>`)+
 `<div class="row" style="margin-bottom:14px"><select data-act="twho" style="max-width:230px" aria-label="Người làm"><option value="me" ${tWho==='me'?'selected':''}>Việc của tôi</option><option value="all" ${tWho==='all'?'selected':''}>Tất cả mọi người</option><option value="none" ${tWho==='none'?'selected':''}>Chưa giao ai</option>${staffList().filter(x=>x.id!==u.id).map(x=>`<option value="${x.id}" ${tWho===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
 <select data-act="tgrp" style="max-width:180px" aria-label="Nhóm"><option value="">Mọi nhóm việc</option>${TGROUP.map(g=>`<option ${tGrp===g?'selected':''}>${g}</option>`).join('')}</select><span class="small mute">Kéo thả thẻ giữa các cột để đổi trạng thái.</span></div>
 <div class="kan">${TCOL.map(([k,t])=>{const c=L.filter(x=>x.status===k).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1);return `<div data-col="${k}"><h4>${t} <span class="mute">${c.length}</span></h4>${c.map(taskCard).join('')||'<div class="small mute" style="padding:10px">—</div>'}</div>`}).join('')}</div>`},
 after(){document.querySelectorAll('.kan .task').forEach(el=>{el.draggable=true;el.ondragstart=ev=>ev.dataTransfer.setData('text',el.dataset.id)});
  document.querySelectorAll('.kan [data-col]').forEach(c=>{c.ondragover=ev=>ev.preventDefault();c.ondrop=ev=>{ev.preventDefault();setTask(ev.dataTransfer.getData('text'),c.dataset.col)}})}});
function taskCard(t){const late=t.status!=='done'&&t.due&&t.due<today();return `<div class="task ${late?'late':''}" data-id="${t.id}"><div class="row" style="gap:6px;flex-wrap:nowrap"><input type="checkbox" data-act="tdone" data-id="${t.id}" ${t.status==='done'?'checked':''} style="width:18px;height:18px;flex:none" aria-label="Xong"><b class="grow" data-act="task_edit" data-id="${t.id}" style="cursor:pointer;${t.status==='done'?'text-decoration:line-through;opacity:.6':''}">${esc(t.title)}</b></div>
 <div class="small mute" style="margin-top:4px">${esc(t.group||'')} · ${t.assignee?esc(uname(t.assignee)):'<i>chưa giao</i>'}${t.due?` · <span style="${late?'color:var(--bad);font-weight:600':''}">hạn ${fd(t.due)}</span>`:''}${t.tpl?' · định kỳ':''}</div></div>`}
function setTask(id,st){const t=S.tasks.find(x=>x.id===id);if(!t||t.status===st)return;t.status=st;if(st==='done'){t.doneAt=Date.now();if(t.by&&t.by!=='auto'&&t.by!==authUid)notify(t.by,`${uname(authUid)} đã xong: ${t.title}`,'viec')}if(st==='review')notifyRole('admin',`Chờ duyệt: ${t.title}`,'viec');refresh()}
A.ch_tdone=e=>setTask(e.dataset.id,e.checked?'done':'todo');
A.ch_twho=e=>{tWho=e.value;rerender()};A.ch_tgrp=e=>{tGrp=e.value;rerender()};
A.task_edit=e=>{const t=S.tasks.find(x=>x.id===e.dataset.id)||{};const adm=isAdmin(),mine=!t.id||t.by===authUid||adm;
 modal(t.id?'Công việc':'Giao việc mới',`<label>Việc cần làm<input name="title" required value="${esc(t.title||'')}" ${mine?'':'readonly'}></label>
 <div class="grid g3" style="gap:0 12px"><label>Người làm<select name="assignee">${userOpts(t.assignee??(t.id?'':authUid))}</select></label><label>Hạn<input name="due" type="date" value="${t.due||''}"></label><label>Nhóm<select name="group">${TGROUP.map(g=>`<option ${t.group===g?'selected':''}>${g}</option>`).join('')}</select></label></div>
 <label>Trạng thái<select name="status">${TCOL.map(([k,l])=>`<option value="${k}" ${(t.status||'todo')===k?'selected':''}>${l}</option>`).join('')}</select></label>
 <label>Mô tả / kết quả<textarea name="note" rows="5">${esc(t.note||'')}</textarea></label>${t.id?`<p class="small mute">Tạo ${fdt(t.created)} bởi ${t.by==='auto'?'việc định kỳ':esc(uname(t.by))}</p>`:''}`,d=>{
  const nw=!t.id,y=nw?{id:uid(),created:Date.now(),by:authUid}:t,prevA=y.assignee;Object.assign(y,{title:d.title,assignee:d.assignee,due:d.due,group:d.group,note:d.note});if(nw){y.status=d.status;S.tasks.push(y)}
  if(d.assignee&&d.assignee!==prevA&&d.assignee!==authUid)notify(d.assignee,`${uname(authUid)} giao việc: ${d.title}${d.due?' (hạn '+fd(d.due)+')':''}`,'viec');
  closeModal();if(!nw&&d.status!==t.status)setTask(t.id,d.status);else refresh()},'Lưu',{extra:t.id&&mine?`<button type="button" class="btn d" data-act="task_del" data-id="${t.id}">Xoá</button>`:''})};
A.task_del=e=>{S.tasks=S.tasks.filter(x=>x.id!==e.dataset.id);closeModal();refresh()};

page('mau-viec',{t:'Việc định kỳ',hidden:true,nav:'viec',roles:['admin'],render(){
 return head('Việc định kỳ','<a href="#viec">Giao việc</a> › Định kỳ',`${S.tpls.length?'':`<button class="btn a" data-act="tpl_seed">Tạo sẵn theo bảng việc Coobe</button>`}<button class="btn" data-act="tpl_edit">${svg('plus')}Thêm</button>`)+
 `<p class="small mute">Hệ thống tự sinh việc mỗi ngày / tuần / tháng khi quản trị mở trang Giao việc. Giao cho người cụ thể, hoặc để trống để tự giao cho người đầu tiên có vai trò tương ứng.</p>
 <div class="card" style="padding:4px 10px">${S.tpls.length?`<table class="stack"><thead><tr><th>Bật</th><th>Việc</th><th>Nhóm</th><th>Lặp</th><th>Giao cho</th><th></th></tr></thead><tbody>${S.tpls.map(t=>`<tr><td><input type="checkbox" data-act="tplon" data-id="${t.id}" ${t.on?'checked':''} style="width:18px;height:18px" aria-label="Bật"></td><td>${esc(t.title)}</td><td>${esc(t.group)}</td><td>${RECUR[t.rec||'']}</td><td>${t.assignee?esc(uname(t.assignee)):`<span class="mute">${ROLE[t.role]||'—'}</span>`}</td><td><button class="btn s g" data-act="tpl_edit" data-id="${t.id}">Sửa</button></td></tr>`).join('')}</tbody></table>`:'<div class="empty">Chưa có việc định kỳ. Bấm "Tạo sẵn theo bảng việc Coobe".</div>'}</div>`}});
A.tpl_seed=()=>{S.tpls=seedTpls();refresh();toast('Đã tạo '+S.tpls.length+' việc định kỳ')};
A.ch_tplon=e=>{S.tpls.find(t=>t.id===e.dataset.id).on=e.checked;save()};
A.tpl_edit=e=>{const t=S.tpls.find(x=>x.id===e.dataset.id)||{on:true};modal(t.id?'Sửa việc định kỳ':'Thêm việc định kỳ',`<label>Việc<input name="title" required value="${esc(t.title||'')}"></label><div class="grid g2" style="gap:0 12px"><label>Nhóm<select name="group">${TGROUP.map(g=>`<option ${t.group===g?'selected':''}>${g}</option>`).join('')}</select></label><label>Lặp lại<select name="rec">${Object.entries(RECUR).map(([k,v])=>`<option value="${k}" ${(t.rec||'')===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label>Vai trò mặc định<select name="role">${ROLES.map(r=>`<option value="${r}" ${t.role===r?'selected':''}>${ROLE[r]}</option>`).join('')}</select></label><label>Giao cố định cho<select name="assignee">${userOpts(t.assignee)}</select></label></div>`,d=>{const nw=!t.id,y=nw?{id:uid(),on:true}:t;Object.assign(y,d);delete y.last;if(nw)S.tpls.push(y);closeModal();refresh()},'Lưu',{extra:t.id?`<button type="button" class="btn d" data-act="tpl_del" data-id="${t.id}">Xoá</button>`:''})};
A.tpl_del=e=>{S.tpls=S.tpls.filter(x=>x.id!==e.dataset.id);closeModal();refresh()};

/* ---------- chấm công nhanh (nút trên tổng quan) ---------- */
const hm=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
A.ts_in=()=>{S.ts.push({id:uid(),userId:authUid,date:today(),in:hm(),out:'',note:''});refresh();toast('Đã chấm công vào ca '+hm())};
A.ts_out=e=>{const x=S.ts.find(y=>y.id===e.dataset.id);x.out=hm();refresh();toast('Đã kết thúc ca '+x.out)};
