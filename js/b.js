let step=1,ckKeys=[],ckAddr=null;
function cartGroups(){const u=me(),g={};S.cart.filter(c=>c.userId===u.id).forEach(c=>{const k=c.site+'|'+c.shop;(g[k]=g[k]||{k,site:c.site,shop:c.shop,items:[]}).items.push(c)});return Object.values(g)}
function svcOf(k){return local.cartSvc[k]=local.cartSvc[k]||{check:false,wood:false,bubble:false}}
function pCart(){
 const u=me(),gs=cartGroups();
 const stp=`<div class="steps">${['Giỏ hàng','Chọn địa chỉ nhận hàng','Xác nhận & đặt cọc'].map((t,i)=>`<div class="${step===i+1?'on':step>i+1?'done':''}">${i+1}. ${t}</div>`).join('')}</div>`;
 if(step===2)return head('Chọn địa chỉ','Mua hàng › Giỏ hàng')+stp+pAddrPick();
 if(step===3)return head('Xác nhận đặt hàng','Mua hàng › Giỏ hàng')+stp+pConfirm();
 if(!gs.length)return head('Giỏ hàng','Mua hàng')+stp+`<div class="card empty">Giỏ hàng đang trống.<br><br><a class="btn a" href="#them-hang">Thêm sản phẩm</a></div>`;
 let selCount=0,selTotal=0,shopsSel=0,linkSel=0;
 const html=gs.map(g=>{const sv=svcOf(g.k),sel=g.items.filter(i=>i.sel),f=fees({items:sel,services:sv,wh:u.wh},u);if(sel.length){shopsSel++;linkSel+=sel.length;selCount+=f.qty;selTotal+=f.total}
  return `<section class="card shop"><header><input type="checkbox" style="width:20px;height:20px" data-act="selshop" data-k="${esc(g.k)}" ${sel.length===g.items.length?'checked':''} aria-label="Chọn cả shop">${thumb(g.site)}<b class="grow">${esc(g.shop)}</b><span class="small">${g.items.reduce((a,i)=>a+(+i.qty),0)} sp / ${g.items.length} link</span>
  <div class="svc"><label><input type="checkbox" data-act="svc" data-k="${esc(g.k)}" data-v="check" ${sv.check?'checked':''}>Kiểm hàng</label><label><input type="checkbox" data-act="svc" data-k="${esc(g.k)}" data-v="wood" ${sv.wood?'checked':''}>Đóng gỗ</label><label><input type="checkbox" data-act="svc" data-k="${esc(g.k)}" data-v="bubble" ${sv.bubble?'checked':''}>Quấn bọt khí</label></div>
  <button class="btn s d" data-act="delshop" data-k="${esc(g.k)}">Xoá shop</button></header>
  <div class="body"><div class="scroll"><table class="stack"><thead><tr><th></th><th>Sản phẩm</th><th>Số lượng</th><th class="right">Đơn giá</th><th class="right">Tiền hàng</th><th></th></tr></thead><tbody>
  ${g.items.map(i=>`<tr><td><input type="checkbox" style="width:18px;height:18px" data-act="sel" data-id="${i.id}" ${i.sel?'checked':''} aria-label="Chọn"></td>
   <td><div class="row" style="flex-wrap:nowrap;align-items:flex-start">${thumb(i.site,i.img)}<div>${i.link?`<a href="${esc(i.link.startsWith('http')?i.link:'#')}">${esc(i.title)}</a>`:esc(i.title)}<div class="small mute">${esc(i.variant)}</div><input class="small" style="margin-top:4px;padding:5px 8px;font-size:14px" placeholder="Ghi chú sản phẩm" value="${esc(i.note)}" data-act="inote" data-id="${i.id}"></div></div></td>
   <td><input class="qty" type="number" min="1" value="${i.qty}" data-act="qty" data-id="${i.id}" aria-label="Số lượng"></td>
   <td class="right num">${vnd(i.price*S.settings.rate)}<div class="small mute">${cny(i.price)}</div></td>
   <td class="right num"><b>${vnd(i.price*i.qty*S.settings.rate)}</b><div class="small mute">${cny(i.price*i.qty)}</div></td>
   <td><button class="btn s d" data-act="delitem" data-id="${i.id}">Xoá</button></td></tr>`).join('')}</tbody></table></div>
  <div class="fee">${feeRows(f,sv)}<p class="small mute">Cọc ${S.settings.depPct}%: <b class="num">${vnd(f.deposit)}</b>. Phí vận chuyển tính khi hàng về kho.</p><button class="btn a" style="width:100%" data-act="order1" data-k="${esc(g.k)}" ${sel.length?'':'disabled'}>Đặt hàng shop này</button></div></div></section>`}).join('');
 return head('Giỏ hàng','Mua hàng',`<button class="btn" data-act="selall">Chọn tất cả</button><button class="btn" data-act="exportcart">Xuất Excel</button>`)+stp+html+
 `<div class="sticky-bar"><span>Shop: <b>${shopsSel}</b></span><span>Link: <b>${linkSel}</b></span><span>Sản phẩm: <b>${selCount}</b></span><span class="grow">Tổng tạm tính: <b class="num" style="color:var(--acc);font-size:18px">${vnd(selTotal)}</b></span><button class="btn a" data-act="orderall" ${linkSel?'':'disabled'}>Đặt hàng tất cả đã chọn</button></div>`;
}
function addrForm(a={}){return `<div class="grid g2" style="gap:0 12px"><label>Người nhận<input name="name" required value="${esc(a.name||me().name)}"></label><label>Điện thoại<input name="phone" required inputmode="tel" value="${esc(a.phone||me().phone)}"></label></div><label>Địa chỉ chi tiết<textarea name="addr" required rows="2">${esc(a.addr||'')}</textarea></label><label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" name="def" style="width:18px;height:18px" ${a.def?'checked':''}>Đặt làm mặc định</label>`}
function pAddrPick(){
 const as=S.addr.filter(a=>a.userId===me().id);if(!ckAddr)ckAddr=(as.find(a=>a.def)||as[0]||{}).id;
 return `<div class="card"><h3 style="margin-bottom:10px">Địa chỉ nhận hàng</h3>${as.map(a=>`<label class="card" style="display:flex;gap:12px;align-items:flex-start;padding:12px;font-weight:400;cursor:pointer"><input type="radio" name="ad" style="width:20px;height:20px;margin:2px 0 0" data-act="pickaddr" data-id="${a.id}" ${ckAddr===a.id?'checked':''}><span><b>${esc(a.name)}</b> · ${esc(a.phone)} ${a.def?'<span class="chip">Mặc định</span>':''}<br>${esc(a.addr)}</span></label>`).join('')||'<p class="mute">Bạn chưa có địa chỉ nào.</p>'}
 <div class="row" style="margin-top:12px"><button class="btn" data-act="addaddr">+ Thêm địa chỉ mới</button><span class="grow"></span><button class="btn" data-act="step" data-v="1">← Quay lại giỏ</button><button class="btn p" data-act="step" data-v="3" ${ckAddr?'':'disabled'}>Tiếp tục</button></div></div>`;
}
function pConfirm(){
 const u=me(),gs=cartGroups().filter(g=>ckKeys.includes(g.k));let tot=0,dep=0;
 const a=S.addr.find(x=>x.id===ckAddr)||{};
 const rows=gs.map(g=>{const sel=g.items.filter(i=>i.sel),f=fees({items:sel,services:svcOf(g.k),wh:u.wh},u);tot+=f.total;dep+=f.deposit;return `<tr><td>${esc(g.shop)}</td><td>${sel.length} link / ${f.qty} sp</td><td class="right num">${vnd(f.total)}</td><td class="right num"><b>${vnd(f.deposit)}</b></td></tr>`}).join('');
 return `<div class="grid g2"><div class="card"><h3>Đơn sẽ tạo (${gs.length})</h3><table class="stack"><thead><tr><th>Shop</th><th>Sản phẩm</th><th class="right">Tạm tính</th><th class="right">Cần cọc</th></tr></thead><tbody>${rows}</tbody></table>
 <p class="small">Giao tới: <b>${esc(a.name)}</b> · ${esc(a.phone)} · ${esc(a.addr)}</p>
 <label>Ghi chú chung cho đơn hàng<textarea id="cknote" rows="2"></textarea></label></div>
 <div class="card"><h3>Thanh toán đặt cọc</h3><div class="fee" style="margin-top:10px"><div class="l"><span>Tổng tạm tính</span><b class="num">${vnd(tot)}</b></div><div class="l"><span>Đặt cọc ${S.settings.depPct}%</span><b class="num">${vnd(dep)}</b></div><div class="l"><span>Số dư ví</span><span class="num">${vnd(u.balance)}</span></div>
 <div class="l tot"><span>Sau khi cọc</span><span class="num">${vnd(u.balance-dep)}</span></div></div>
 ${u.balance<dep?`<p class="small" style="color:var(--bad)">Số dư chưa đủ. Bạn vẫn có thể tạo đơn ở trạng thái "Chờ đặt cọc" và thanh toán sau.</p>`:''}
 <div class="row" style="margin-top:12px"><button class="btn" data-act="step" data-v="2">← Quay lại</button><span class="grow"></span>${u.balance<dep?`<a class="btn" href="#vi-tien">Nạp tiền</a><button class="btn p" data-act="place" data-v="0">Tạo đơn, cọc sau</button>`:`<button class="btn a" data-act="place" data-v="1">Đặt hàng & cọc ${vnd(dep)}</button>`}</div></div></div>`;
}

let oTab=-1,oF={q:'',site:'',svc:'',from:'',to:'',user:''};
function filterOrders(list){
 return list.filter(o=>{if(oF.q){const q=oF.q.toLowerCase();if(!(o.code.toLowerCase().includes(q)||o.shop.toLowerCase().includes(q)||(o.tracking||'').toLowerCase().includes(q)||o.items.some(i=>i.title.toLowerCase().includes(q))||(isStaff()&&(userOf(o.userId)?.user||'').toLowerCase().includes(q))))return false}
  if(oF.site&&o.site!==oF.site)return false;if(oF.svc&&!o.services[oF.svc])return false;
  if(oF.from&&ymd(o.created)<oF.from)return false;if(oF.to&&ymd(o.created)>oF.to)return false;return true})
}
function pOrders(admin){
 const base=filterOrders(myOrders()),list=base.filter(o=>oTab<0||o.status===oTab).sort((a,b)=>b.created-a.created);
 const sum=list.reduce((a,o)=>a+fees(o,userOf(o.userId)).total,0);
 return head(admin?'Quản lý đơn hàng':'Danh sách đơn hàng',admin?'Quản trị':'Mua hàng',`<button class="btn" data-act="exportorders">Xuất Excel</button>`)+
 `<div class="card" style="margin-bottom:14px"><form data-form="ofilter" class="grid g4" style="gap:10px;align-items:end">
  <label style="margin:0">Tìm kiếm<input name="q" value="${esc(oF.q)}" placeholder="Mã đơn, shop, mã vận đơn${admin?', khách':''}"></label>
  <label style="margin:0">Website<select name="site"><option value="">Tất cả</option>${['taobao','1688','tmall','khac'].map(s=>`<option ${oF.site===s?'selected':''} value="${s}">${s==='khac'?'Khác':s.toUpperCase()}</option>`).join('')}</select></label>
  <label style="margin:0">Dịch vụ<select name="svc"><option value="">Tất cả</option><option value="check" ${oF.svc==='check'?'selected':''}>Kiểm hàng</option><option value="wood" ${oF.svc==='wood'?'selected':''}>Đóng gỗ</option><option value="bubble" ${oF.svc==='bubble'?'selected':''}>Quấn bọt khí</option></select></label>
  <div class="row" style="flex-wrap:nowrap"><label style="margin:0" class="grow">Từ ngày<input type="date" name="from" value="${oF.from}"></label><label style="margin:0" class="grow">Đến<input type="date" name="to" value="${oF.to}"></label></div>
  <div class="row"><button class="btn p">Lọc</button><button type="button" class="btn" data-act="oclear">Xoá lọc</button></div></form></div>
 <div class="tabs"><button data-act="otab" data-v="-1" class="${oTab<0?'on':''}">Tất cả<span class="n">${base.length}</span></button>${ST.map((s,i)=>`<button data-act="otab" data-v="${i}" class="${oTab===i?'on':''}">${s}<span class="n">${base.filter(o=>o.status===i).length}</span></button>`).join('')}</div>
 <p class="small">Số đơn: <b>${list.length}</b> · Tổng giá trị: <b class="num">${vnd(sum)}</b></p>
 <div class="card" style="padding:6px 12px">${list.length?`<table class="stack"><thead><tr><th>Thông tin đơn hàng</th>${admin?'<th>Khách</th>':''}<th class="right">Tài chính</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>
 ${list.map(o=>{const u=userOf(o.userId),f=fees(o,u);return `<tr><td><div class="row" style="flex-wrap:nowrap;align-items:flex-start">${thumb(o.site,o.items[0]?.img)}<div><a href="#don-${o.id}"><b>${o.code}</b></a> <span class="small mute">${o.site.toUpperCase()}</span><div class="small">${esc(o.shop)} · ${o.items.length} link / ${f.qty} sp</div><div class="small mute">${fdt(o.created)}${o.tracking?' · VĐ: '+esc(o.tracking):''}</div></div></div></td>
 ${admin?`<td>${esc(u?.name)}<div class="small mute">@${esc(u?.user)}</div></td>`:''}
 <td class="right num">Tổng: <b>${vnd(f.total)}</b><div class="small">Đã trả: ${vnd(o.paid)}</div><div class="small" style="color:var(--acc)">Còn: ${vnd(Math.max(0,f.total-o.paid))}</div></td>
 <td>${chip(o.status)}</td><td><div class="row" style="gap:6px"><a class="btn s" href="#don-${o.id}">Chi tiết</a>${!admin&&o.status===0?`<button class="btn s a" data-act="paydep" data-id="${o.id}">Đặt cọc</button>`:''}${!admin&&o.status<=1?`<button class="btn s d" data-act="cancel" data-id="${o.id}">Huỷ</button>`:''}</div></td></tr>`}).join('')}</tbody></table>`:'<div class="empty">Không tìm thấy đơn hàng nào!</div>'}</div>`;
}

function pOrder(id){
 const o=S.orders.find(x=>x.id===id&&(isStaff()||x.userId===me().id));if(!o)return head('Không tìm thấy đơn','')+'<div class="card empty">Đơn hàng không tồn tại.</div>';
 const u=userOf(o.userId),f=fees(o,u),a=S.addr.find(x=>x.id===o.addressId)||{},main=[...Array(11).keys()];const admin=isStaff();
 const remain=Math.max(0,f.total-o.paid);
 return head('Đơn '+o.code,`<a href="#${admin?'admin-don':'don-hang'}">Đơn hàng</a> › ${o.code}`,`${chip(o.status)}${!admin&&o.status===0?`<button class="btn a" data-act="paydep" data-id="${o.id}">Đặt cọc ${vnd(f.deposit)}</button>`:''}${!admin&&o.status<=1?`<button class="btn d" data-act="cancel" data-id="${o.id}">Huỷ đơn</button>`:''}${!admin&&o.status===7?`<a class="btn p" href="#giao-hang">Yêu cầu giao</a>`:''}${!admin&&o.status>=4&&o.status<=10?`<button class="btn" data-act="newcomp" data-id="${o.id}">Khiếu nại</button>`:''}<button class="btn" data-act="reorder" data-id="${o.id}">Mua lại</button>`)+
 `<div class="card" style="margin-bottom:16px">${o.status===11?'<b style="color:var(--bad)">Đơn hàng đã huỷ</b>':`<div class="track">${main.map(i=>`<div class="${o.status>=i&&o.status!==12||o.status===12&&i<=10?'on':''} ${o.status===i?'cur':''}">${ST[i]}</div>`).join('')}</div>`}</div>
 ${isAdmin()?pAdminOrderCtl(o,f):''}${isStaff()&&stageBtns(o)?`<div class="card row" style="margin-bottom:16px"><b class="grow">Bước tiếp theo cho người mua</b>${stageBtns(o)}<button class="btn s" data-act="copy" data-v="${esc(orderText(o))}">Sao chép đơn</button></div>`:''}
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))">
 <div class="card"><h3>Sản phẩm</h3><div class="scroll"><table class="stack"><thead><tr><th>Sản phẩm</th><th>SL</th><th class="right">Đơn giá</th><th class="right">Thành tiền</th></tr></thead><tbody>${o.items.map(i=>`<tr><td><div class="row" style="flex-wrap:nowrap;align-items:flex-start">${thumb(o.site,i.img)}<div>${i.link?`<a href="${esc(i.link.startsWith('http')?i.link:'#')}">${esc(i.title)}</a>`:esc(i.title)}<div class="small mute">${esc(i.variant)}</div>${i.note?`<div class="small">Ghi chú: ${esc(i.note)}</div>`:''}</div></div></td><td>${i.qty}</td><td class="right num">${cny(i.price)}</td><td class="right num">${vnd(i.price*i.qty*(o.rate||S.settings.rate))}</td></tr>`).join('')}</tbody></table></div>
  <div class="grid g2" style="margin-top:14px;gap:8px 16px;font-size:14px"><div><span class="mute">Shop:</span> ${esc(o.shop)} (${o.site.toUpperCase()})</div><div><span class="mute">Ngày tạo:</span> ${fdt(o.created)}</div><div><span class="mute">Tỷ giá đơn:</span> ${(o.rate||S.settings.rate).toLocaleString('vi-VN')}đ</div><div><span class="mute">Kho TQ:</span> ${esc(f.wh.name)}</div><div><span class="mute">Mã vận đơn TQ:</span> ${esc(o.tracking||'Chưa có')}</div>${isStaff()?`<div><span class="mute">Mã đơn 1688:</span> ${esc(o.buy1688||'Chưa mua')}${o.actualCny!=null?` · thực trả ${cny(o.actualCny)}`:''}</div>`:''}<div><span class="mute">Cân nặng:</span> ${o.weight?o.weight+' kg':'Chưa cân'}</div>
  <div><span class="mute">Dịch vụ:</span> ${['check','wood','bubble'].filter(k=>o.services[k]).map(k=>({check:'Kiểm hàng',wood:'Đóng gỗ',bubble:'Bọt khí'})[k]).join(', ')||'Không'}</div><div><span class="mute">Nhận hàng:</span> ${esc(a.name||'')} · ${esc(a.phone||'')}<br>${esc(a.addr||'')}</div></div>
  ${o.note?`<p class="small"><b>Ghi chú:</b> ${esc(o.note)}</p>`:''}</div>
 <div class="grid" style="gap:16px;align-content:start">
  <div class="card fee"><h3 style="margin-bottom:8px">Tài chính</h3>${feeRows(f,o.services)}<div class="l"><span>Đã thanh toán</span><b class="num" style="color:var(--ok)">${vnd(o.paid)}</b></div><div class="l"><span>Còn phải trả</span><b class="num" style="color:var(--acc)">${vnd(remain)}</b></div></div>
  <div class="card"><h3 style="margin-bottom:10px">Trao đổi với ${admin?'khách':'CSKH'}</h3><div class="chat" id="chat">${o.msgs.map(m=>`<div class="msg ${(m.from==='staff')===admin?'me':''}">${esc(m.text)}<small>${m.from==='staff'?'CSKH':'Khách'} · ${fdt(m.t)}</small></div>`).join('')||'<div class="small mute">Chưa có tin nhắn</div>'}</div>
  <form data-form="msg" data-id="${o.id}" class="row" style="flex-wrap:nowrap"><input name="t" required placeholder="Nhập nội dung trao đổi…" aria-label="Tin nhắn"><button class="btn p">Gửi</button></form></div>
  <div class="card"><h3 style="margin-bottom:10px">Lịch sử đơn hàng</h3><div class="tl">${[...o.hist].reverse().map(h=>`<div><b>${ST[h.s]}</b> <span class="small mute">${fdt(h.t)}</span>${h.note?`<div class="small">${esc(h.note)}</div>`:''}</div>`).join('')}</div></div>
 </div></div>`;
}
function pAdminOrderCtl(o,f){
 return `<div class="card" style="margin-bottom:16px;border-color:var(--acc)"><h3 style="margin-bottom:10px">Cập nhật đơn (admin)</h3><form data-form="aorder" data-id="${o.id}" class="grid g4" style="gap:0 12px;align-items:end">
 <label>Trạng thái<select name="status">${ST.map((s,i)=>`<option value="${i}" ${o.status===i?'selected':''}>${s}</option>`).join('')}</select></label>
 <label>Mã vận đơn TQ<input name="tracking" value="${esc(o.tracking)}"></label>
 <label>Cân nặng (kg)<input name="weight" type="number" step="0.01" min="0" value="${o.weight??''}"></label>
 <label>Ship nội địa TQ (¥)<input name="cnShip" type="number" step="0.01" min="0" value="${o.cnShip??''}"></label>
 <label>Ship nội địa VN (đ)<input name="vnShip" type="number" step="1000" min="0" value="${o.vnShip??''}"></label>
 <label>Kho Trung Quốc<select name="wh">${S.settings.wh.map(w=>`<option value="${w.id}" ${o.wh===w.id?'selected':''}>${esc(w.name)}</option>`).join('')}</select></label>
 <label class="grow" style="grid-column:span 2">Ghi chú trạng thái (gửi cho khách)<input name="note"></label>
 <div class="row" style="margin-bottom:12px"><button class="btn a">Lưu cập nhật</button></div></form>
 <p class="small mute" style="margin:0">Khi nhập cân nặng, hệ thống tự tính phí vận chuyển, đóng gỗ, bọt khí theo biểu phí và hạng VIP của khách. Còn phải thu: <b class="num">${vnd(Math.max(0,f.total-o.paid))}</b></p></div>`;
}

let dvSel=[];
function pDeliver(){
 const u=me(),ready=S.orders.filter(o=>o.userId===u.id&&o.status===7),my=S.deliveries.filter(d=>d.userId===u.id).sort((a,b)=>b.t-a.t);
 const as=S.addr.filter(a=>a.userId===u.id);dvSel=dvSel.filter(id=>ready.some(o=>o.id===id));
 const need=ready.filter(o=>dvSel.includes(o.id)).reduce((a,o)=>a+Math.max(0,fees(o,u).total-o.paid),0);
 return head('Yêu cầu giao hàng','Giao nhận')+
 `<div class="card" style="margin-bottom:16px"><h3 style="margin-bottom:8px">Đơn đã về kho Việt Nam (${ready.length})</h3>
 ${ready.length?`<table class="stack"><thead><tr><th></th><th>Mã đơn</th><th>Cân nặng</th><th class="right">Tổng</th><th class="right">Còn phải trả</th></tr></thead><tbody>${ready.map(o=>{const f=fees(o,u);return `<tr><td><input type="checkbox" style="width:20px;height:20px" data-act="dvsel" data-id="${o.id}" ${dvSel.includes(o.id)?'checked':''} aria-label="Chọn đơn"></td><td><a href="#don-${o.id}"><b>${o.code}</b></a><div class="small mute">${esc(o.shop)}</div></td><td>${o.weight||'—'} kg</td><td class="right num">${vnd(f.total)}</td><td class="right num"><b>${vnd(Math.max(0,f.total-o.paid))}</b></td></tr>`}).join('')}</tbody></table>
 <form data-form="deliver" class="grid g2" style="gap:0 14px;margin-top:14px"><label>Hình thức nhận<select name="m">${S.settings.vnShip.map(v=>`<option value="${v.id}">${esc(v.name)} – ${vnd(v.fee)}</option>`).join('')}</select></label>
 <label>Địa chỉ<select name="a" required>${as.map(a=>`<option value="${a.id}" ${a.def?'selected':''}>${esc(a.name)} – ${esc(a.addr)}</option>`).join('')}</select></label>
 <label style="grid-column:1/-1">Ghi chú giao hàng<input name="note" placeholder="Giờ nhận, gọi trước khi giao…"></label>
 <div class="row" style="grid-column:1/-1"><span class="grow">Đã chọn <b>${dvSel.length}</b> đơn · cần thanh toán <b class="num">${vnd(need)}</b> + phí giao · Số dư <b class="num">${vnd(u.balance)}</b></span><button class="btn a" ${dvSel.length?'':'disabled'}>Tạo yêu cầu giao</button></div></form>`:'<div class="empty">Chưa có đơn nào ở kho Việt Nam.</div>'}</div>
 <div class="card"><h3 style="margin-bottom:8px">Yêu cầu đã tạo</h3>${my.length?`<table class="stack"><thead><tr><th>Mã</th><th>Đơn</th><th>Hình thức</th><th class="right">Phí giao</th><th>Trạng thái</th></tr></thead><tbody>${my.map(d=>`<tr><td><b>${d.code}</b><div class="small mute">${fdt(d.t)}</div></td><td>${d.orders.map(id=>{const o=S.orders.find(x=>x.id===id);return o?`<a href="#don-${o.id}">${o.code}</a>`:''}).join(', ')}</td><td>${esc(d.mName)}</td><td class="right num">${vnd(d.fee)}</td><td>${chip(Math.min(10,Math.max(8,...d.orders.map(id=>S.orders.find(x=>x.id===id)?.status||8))))}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">Chưa có yêu cầu giao nào.</div>'}</div>`;
}

let trackQ='';
function pTrack(){
 const q=trackQ.trim().toLowerCase(),res=q?myOrders().filter(o=>o.code.toLowerCase()===q||(o.tracking||'').toLowerCase()===q||o.code.toLowerCase().includes(q)):[];
 return head('Tra cứu vận đơn','Giao nhận')+`<div class="card" style="margin-bottom:16px"><form data-form="track" class="row" style="flex-wrap:nowrap"><input name="q" value="${esc(trackQ)}" placeholder="Nhập mã đơn (CB…) hoặc mã vận đơn Trung Quốc" aria-label="Mã tra cứu"><button class="btn p">Tra cứu</button></form></div>`+
 (q?res.length?res.map(o=>`<div class="card" style="margin-bottom:14px"><div class="row"><h3 class="grow"><a href="#don-${o.id}">${o.code}</a></h3>${chip(o.status)}</div><p class="small mute">${esc(o.shop)} · Vận đơn: ${esc(o.tracking||'chưa có')} · ${o.weight?o.weight+' kg':'chưa cân'}</p>
 ${o.status===11?'':`<div class="track">${[3,4,5,6,7,8,9,10].map(i=>`<div class="${o.status>=i&&o.status!==12?'on':''} ${o.status===i?'cur':''}">${ST[i]}</div>`).join('')}</div>`}
 <div class="tl" style="margin-top:14px">${[...o.hist].reverse().map(h=>`<div><b>${ST[h.s]}</b> <span class="small mute">${fdt(h.t)}</span>${h.note?`<div class="small">${esc(h.note)}</div>`:''}</div>`).join('')}</div></div>`).join(''):'<div class="card empty">Không tìm thấy mã này.</div>':'<div class="card empty">Nhập mã để xem hành trình kiện hàng qua từng kho.</div>');
}

let wTab='all';
function pWallet(){
 const u=me(),tx=S.txns.filter(t=>t.userId===u.id&&(wTab==='all'||(wTab==='in'?t.amount>0:t.amount<0))),rq=S.reqs.filter(r=>r.userId===u.id).sort((a,b)=>b.t-a.t);
 const inSum=S.txns.filter(t=>t.userId===u.id&&t.amount>0).reduce((a,t)=>a+t.amount,0),outSum=S.txns.filter(t=>t.userId===u.id&&t.amount<0).reduce((a,t)=>a-t.amount,0);
 const B=S.settings.bank,code='COOBE '+u.user.toUpperCase();
 return head('Ví tiền','Tài khoản',`<button class="btn" data-act="exporttx">Xuất Excel</button><button class="btn" data-act="withdraw">Rút tiền</button><button class="btn a" data-act="deposit">Nạp tiền</button>`)+
 `<div class="grid g4" style="margin-bottom:16px"><div class="stat s1"><span>Số dư khả dụng</span><b class="num">${vnd(u.balance)}</b></div><div class="stat s2"><span>Tổng tiền vào</span><b class="num">${vnd(inSum)}</b></div><div class="stat s4"><span>Tổng tiền ra</span><b class="num">${vnd(outSum)}</b></div>
 <div class="card bank"><b>Chuyển khoản nạp ví</b><div><span class="mute">Ngân hàng</span><span>${esc(B.name)}</span></div><div><span class="mute">Số TK</span><b class="num">${esc(B.acc)}</b></div><div><span class="mute">Chủ TK</span><span>${esc(B.holder)}</span></div><div><span class="mute">Nội dung</span><b>${esc(code)}</b></div><button class="btn s" data-act="copy" data-v="${esc(code)}">Sao chép nội dung</button></div></div>
 ${rq.length?`<div class="card" style="margin-bottom:16px"><h3 style="margin-bottom:8px">Yêu cầu nạp / rút</h3><table class="stack"><thead><tr><th>Thời gian</th><th>Loại</th><th class="right">Số tiền</th><th>Trạng thái</th></tr></thead><tbody>${rq.map(r=>`<tr><td>${fdt(r.t)}</td><td>${r.type==='nap'?'Nạp tiền':'Rút tiền'}${r.bank?`<div class="small mute">${esc(r.bank)}</div>`:''}</td><td class="right num">${vnd(r.amount)}</td><td><span class="chip ${r.status==='cho'?'w':r.status==='duyet'?'o':'b'}">${r.status==='cho'?'Chờ duyệt':r.status==='duyet'?'Đã duyệt':'Từ chối'}</span></td></tr>`).join('')}</tbody></table></div>`:''}
 <div class="card"><div class="tabs">${[['all','Tất cả'],['in','Tiền vào'],['out','Tiền ra']].map(([k,t])=>`<button data-act="wtab" data-v="${k}" class="${wTab===k?'on':''}">${t}</button>`).join('')}</div>
 ${tx.length?`<table class="stack"><thead><tr><th>Thời gian</th><th>Loại giao dịch</th><th>Nội dung</th><th class="right">Số tiền</th><th class="right">Số dư sau</th></tr></thead><tbody>${tx.map(t=>`<tr><td>${fdt(t.t)}</td><td>${esc(t.type)}</td><td>${esc(t.note)}</td><td class="right num" style="color:${t.amount>0?'var(--ok)':'var(--bad)'}">${t.amount>0?'+':''}${vnd(t.amount)}</td><td class="right num">${vnd(t.bal)}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">Chưa có giao dịch.</div>'}</div>`;
}

function pComplaints(admin){
 const list=S.complaints.filter(c=>admin||c.userId===me().id).sort((a,b)=>b.t-a.t);
 const elig=S.orders.filter(o=>o.userId===me().id&&o.status>=4&&o.status<=10);
 return head(admin?'Xử lý khiếu nại':'Khiếu nại',admin?'Quản trị':'Giao nhận',admin?'':`<button class="btn a" data-act="newcomp" ${elig.length?'':'disabled'}>Tạo khiếu nại</button>`)+
 `<div class="card">${list.length?`<table class="stack"><thead><tr><th>Mã đơn</th>${admin?'<th>Khách</th>':''}<th>Loại</th><th>Nội dung</th><th class="right">Đề nghị bồi hoàn</th><th>Trạng thái</th><th></th></tr></thead><tbody>${list.map(c=>{const o=S.orders.find(x=>x.id===c.orderId)||{};return `<tr><td><a href="#don-${o.id}">${o.code||''}</a><div class="small mute">${fdt(c.t)}</div></td>${admin?`<td>${esc(userOf(c.userId)?.name)}</td>`:''}<td>${esc(c.type)}</td><td>${esc(c.desc)}${c.img?`<div><img src="${esc(c.img)}" alt="Ảnh khiếu nại" style="max-width:120px;border-radius:6px;margin-top:6px"></div>`:''}${c.reply?`<div class="small" style="margin-top:6px"><b>Phản hồi:</b> ${esc(c.reply)}</div>`:''}</td><td class="right num">${vnd(c.amount)}${c.refund?`<div class="small" style="color:var(--ok)">Đã hoàn ${vnd(c.refund)}</div>`:''}</td><td><span class="chip ${c.status==='Đã giải quyết'?'o':c.status==='Từ chối'?'b':'w'}">${c.status}</span></td><td>${admin&&(c.status==='Mới'||c.status==='Đang xử lý')?`<button class="btn s p" data-act="resolve" data-id="${c.id}">Xử lý</button>`:''}</td></tr>`}).join('')}</tbody></table>`:'<div class="empty">Chưa có khiếu nại nào.</div>'}</div>`;
}

function pProfile(){
 const u=me(),as=S.addr.filter(a=>a.userId===u.id),lv=vipOf(u);
 return head('Cá nhân','Tài khoản')+`<div class="grid g2"><div class="card"><h3 style="margin-bottom:12px">Thông tin tài khoản</h3><form data-form="profile">
 <label>Họ và tên<input name="name" required value="${esc(u.name)}"></label><div class="grid g2" style="gap:0 12px"><label>Email<input name="email" type="email" required value="${esc(u.email)}"></label><label>Điện thoại<input name="phone" required value="${esc(u.phone)}"></label></div>
 <label>Kho Trung Quốc nhận hàng<select name="wh">${S.settings.wh.map(w=>`<option value="${w.id}" ${u.wh===w.id?'selected':''}>${esc(w.name)}</option>`).join('')}</select></label><button class="btn p">Lưu thông tin</button></form>
 <h3 style="margin:22px 0 12px">Đổi mật khẩu</h3><form data-form="pass"><label>Mật khẩu hiện tại<input name="o" type="password" required autocomplete="current-password"></label><label>Mật khẩu mới<input name="n" type="password" minlength="6" required autocomplete="new-password"></label><button class="btn">Đổi mật khẩu</button></form></div>
 <div class="grid" style="gap:16px;align-content:start"><div class="card"><div class="row" style="margin-bottom:10px"><h3 class="grow">Sổ địa chỉ</h3><button class="btn s" data-act="addaddr">+ Thêm</button></div>${as.map(a=>`<div style="padding:10px 0;border-bottom:1px solid var(--line)"><b>${esc(a.name)}</b> · ${esc(a.phone)} ${a.def?'<span class="chip">Mặc định</span>':''}<div>${esc(a.addr)}</div><div class="row" style="margin-top:6px"><button class="btn s" data-act="editaddr" data-id="${a.id}">Sửa</button>${a.def?'':`<button class="btn s" data-act="defaddr" data-id="${a.id}">Đặt mặc định</button>`}<button class="btn s d" data-act="deladdr" data-id="${a.id}">Xoá</button></div></div>`).join('')||'<p class="mute">Chưa có địa chỉ.</p>'}</div>
 <div class="card"><h3 style="margin-bottom:8px">Quyền lợi theo hạng</h3><table><thead><tr><th>Hạng</th><th class="right">Giao dịch tích luỹ</th><th class="right">Giảm phí mua</th><th class="right">Giảm phí VC</th></tr></thead><tbody>${S.settings.vip.map((v,i)=>`<tr style="${i===lv?'background:var(--brand2);font-weight:700':''}"><td>${esc(v.name)}</td><td class="right num">${vnd(v.min)}</td><td class="right">${v.buy}%</td><td class="right">${v.ship}%</td></tr>`).join('')}</tbody></table></div></div></div>`;
}

