/* ---------- Lô hàng kiểu Excel: nhập file, giá mong muốn / thực tế, tiện ích mua ---------- */
const offerId=l=>{const m=String(l||'').match(/offer\/(\d+)|[?&]id=(\d+)/);return m?(m[1]||m[2]):''};
const n2=v=>{const x=parseFloat(String(v??'').replace(/[^\d.,-]/g,'').replace(',','.'));return isFinite(x)?x:null};
const iUnit=i=>i.actual??i.target??i.price;

/* --- bảng mua hàng trong đơn --- */
function buyTable(o){
 const staff=isStaff(),its=o.items;
 const sum=(f)=>its.reduce((a,i)=>a+(+i.qty)*(f(i)||0),0);
 const tEst=sum(i=>i.price),tTar=sum(i=>i.target??i.price),tAct=sum(i=>i.actual),tSave=its.filter(i=>i.actual!=null).reduce((a,i)=>a+(+i.qty)*(i.price-i.actual),0),nAct=its.filter(i=>i.actual!=null).length,done=its.filter(i=>i.bought).length,hasAct=nAct>0;
 const ext=document.documentElement.dataset.coobeExt==='1';
 return `<div class="card" style="margin-bottom:16px"><div class="row" style="margin-bottom:8px"><h3 class="grow">Bảng mua hàng${o.kind?` <span class="chip w">${o.kind==='nang'?'Kho hàng nặng':'Kho hàng nhẹ'}</span>`:''}</h3>
 ${staff&&o.status<=3?`<button class="btn s a" data-act="buyext" data-id="${o.id}">${ext?'Mở link để mua (tiện ích)':'Mở link để mua'}</button>`:''}<button class="btn s" data-act="xlsxorder" data-id="${o.id}">Xuất Excel</button></div>
 <div class="scroll"><table><thead><tr><th>STT</th><th class="right">SL</th><th class="right">Giá dự kiến</th><th class="right">Giá mong muốn</th><th class="right">Giá thực tế</th><th class="right">Chênh lệch</th><th class="right">Thành tiền</th><th>Phân loại</th><th>Link</th>${staff?'<th>Đã mua</th>':''}</tr></thead><tbody>
 ${its.map((i,k)=>{const d=i.actual!=null?(i.price-i.actual):null;return `<tr><td>${k+1}</td><td class="right"><b>${i.qty}</b></td><td class="right num">${cny(i.price)}</td><td class="right num">${i.target!=null?cny(i.target):'—'}</td>
 <td class="right">${staff?`<input type="number" step="0.01" min="0" value="${i.actual??''}" data-act="iact" data-o="${o.id}" data-i="${k}" style="width:86px;padding:5px 7px;font-size:14px;text-align:right" aria-label="Giá thực tế dòng ${k+1}">`:(i.actual!=null?cny(i.actual):'—')}</td>
 <td class="right num" style="color:${d==null?'inherit':d>=0?'var(--ok)':'var(--bad)'}">${d==null?'—':(d>=0?'+':'')+cny(d)}</td><td class="right num">${cny(iUnit(i)*i.qty)}</td>
 <td>${esc(i.title)}${i.variant?`<div class="small mute">${esc(i.variant)}</div>`:''}</td><td>${/^https:\/\//.test(i.link||'')?`<a href="${esc(i.link)}" target="_blank" rel="noopener">Mở ↗</a>`:'<span class="small mute">—</span>'}</td>
 ${staff?`<td><input type="checkbox" style="width:20px;height:20px" data-act="ibought" data-o="${o.id}" data-i="${k}" ${i.bought?'checked':''} aria-label="Đã mua dòng ${k+1}"></td>`:''}</tr>`}).join('')}</tbody>
 <tfoot><tr><td><b>Tổng</b></td><td class="right"><b>${its.reduce((a,i)=>a+(+i.qty),0)}</b></td><td class="right num">${cny(tEst)}</td><td class="right num">${cny(tTar)}</td><td class="right num"><b>${hasAct?cny(tAct):'—'}</b>${hasAct&&nAct<its.length?`<div class="small mute">${nAct}/${its.length} dòng</div>`:''}</td><td class="right num" style="color:var(--ok)">${hasAct?cny(tSave):'—'}</td><td></td><td colspan="${staff?3:2}" class="small">${staff?`Đã mua ${done}/${its.length} dòng`:''}</td></tr></tfoot></table></div>
 ${hasAct?`<p class="small">Tiết kiệm so với giá dự kiến (${nAct}/${its.length} dòng đã có giá thực tế): <b class="num" style="color:var(--ok)">${cny(tSave)}</b> ≈ ${vnd(tSave*(o.rate||S.settings.rate))}</p>`:''}</div>`;
}
const _pOrder=pOrder;
pOrder=function(id){
 const html=_pOrder(id),o=S.orders.find(x=>x.id===id);if(!o)return html;
 const mark='<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))">';
 return html.replace(mark,buyTable(o)+mark);
};
const _pBuy=pBuy;
pBuy=function(){
 const list=S.orders.filter(o=>o.status===1||o.status===2).sort((a,b)=>a.created-b.created);
 const fundBal=S.fund.reduce((a,f)=>a+f.cny,0);
 return head('Hàng cần mua',isBuyer()?'Người mua':'Quản trị',`<span class="chip ${fundBal<0?'b':'o'}" style="font-size:15px;padding:6px 12px">Quỹ tệ còn ${cny(fundBal)}</span>`)+
 (list.length?list.map(o=>{const u=userOf(o.userId),w=whOf(o.wh);return `<section style="margin-bottom:22px"><div class="row" style="margin-bottom:8px"><h2 style="font-size:22px"><a href="#don-${o.id}">${o.code}</a></h2>${chip(o.status)}<span class="grow small">${esc(o.shop)} · ${esc(u?.name||'')} · ${fdt(o.created)}</span>${stageBtns(o)}</div>
 ${w.addr&&!/^Cập nhật/.test(w.addr)?'':'<p class="small" style="color:var(--bad)">Kho chưa có địa chỉ thật – quản trị cần điền trong Cài đặt.</p>'}
 <div class="bank" style="margin-bottom:10px"><div><b>Giao về ${esc(w.name)}:</b> <span class="small">${esc(w.addr||'')} ${esc(w.phone||'')}</span><button class="btn s" data-act="copy" data-v="${esc((w.addr||'')+' '+(w.phone||''))}">Sao chép địa chỉ</button></div>${o.note?`<div class="small"><b>Ghi chú:</b> ${esc(o.note)}</div>`:''}</div>
 ${buyTable(o)}</section>`}).join(''):'<div class="card empty">Không có đơn nào đang chờ mua. Đơn mới sẽ hiện ở đây ngay khi được đặt.</div>');
};

/* --- Huyền điền giá thực tế / đánh dấu đã mua --- */
document.addEventListener('change',ev=>{const e=ev.target,a=e.dataset&&e.dataset.act;if(a!=='iact'&&a!=='ibought')return;
 const o=S.orders.find(x=>x.id===e.dataset.o),i=o&&o.items[+e.dataset.i];if(!i)return;
 if(a==='iact'){const v=n2(e.value);if(v==null)delete i.actual;else i.actual=v}else i.bought=e.checked;
 refresh();
});
const _stage=A.stage;
A.stage=(e,ev)=>{
 _stage(e,ev);
 if(e.dataset.v==='bought'){const o=S.orders.find(x=>x.id===e.dataset.id);if(o&&o.items.some(i=>i.actual!=null)){const f=$('#mform [name=paid]');if(f)f.value=+o.items.reduce((s,i)=>s+(+i.qty)*iUnit(i),0).toFixed(2)}}
};

/* --- mở link để mua (qua tiện ích nếu có) --- */
A.buyext=e=>{const o=S.orders.find(x=>x.id===e.dataset.id);
 const items=o.items.map((i,k)=>({k,link:i.link,variant:[i.title,i.variant].filter(Boolean).join(' / '),qty:+i.qty,target:i.target??null,est:i.price,actual:i.actual??null}));
 const links=[...new Set(items.map(i=>i.link).filter(l=>/^https:\/\//.test(l||'')))];
 if(!links.length){toast('Đơn không có link sản phẩm',true);return}
 if(document.documentElement.dataset.coobeExt==='1'){window.postMessage({type:'COOBE_BUY',order:{id:o.id,code:o.code,items}},location.origin);toast(`Đang mở ${links.length} link – xem khung CoobeOrder ở góc phải mỗi trang`);return}
 modal('Mở link để mua',`<p>Chưa phát hiện tiện ích CoobeOrder trên trình duyệt này, nên sẽ không có khung nhắc phân loại và số lượng trên trang 1688.</p><div class="grid" style="gap:6px">${links.map((l,n)=>`<a class="btn s" href="${esc(l)}" target="_blank" rel="noopener">Link ${n+1} ↗</a>`).join('')}</div>`,null);
};
window.addEventListener('message',ev=>{if(ev.source!==window||!ev.data||ev.data.type!=='COOBE_BUYRES'||!isStaff())return;
 const o=S.orders.find(x=>x.id===ev.data.orderId);if(!o)return;let n=0;
 (ev.data.results||[]).forEach(r=>{const i=o.items[r.k];if(!i)return;const v=n2(r.actual);if(v!=null&&i.actual!==v){i.actual=v;n++}if(r.bought&&!i.bought){i.bought=true;n++}});
 if(n){refresh();toast(`Đã nhận ${n} cập nhật giá / đã mua từ tiện ích cho đơn ${o.code}`)}
 window.postMessage({type:'COOBE_BUYRES_ACK',orderId:o.id},location.origin);
});

/* --- xuất Excel theo mẫu của bạn --- */
A.xlsxorder=e=>{const o=S.orders.find(x=>x.id===e.dataset.id);
 const rows=[['STT','SL cần mua','Đơn giá dự kiến','Đơn giá mong muốn','Đơn giá thực tế','Chênh lệch giá','Thành tiền','Phân loại mua','Link SP','Đã mua']];
 o.items.forEach((i,k)=>rows.push([k+1,+i.qty,i.price,i.target??'',i.actual??'',i.actual!=null?+(i.price-i.actual).toFixed(2):'',+(iUnit(i)*i.qty).toFixed(2),[i.title,i.variant].filter(Boolean).join(' / '),i.link||'',i.bought?'x':'']));
 rows.push(['Tổng',o.items.reduce((a,i)=>a+(+i.qty),0),'','','','',+o.items.reduce((a,i)=>a+iUnit(i)*i.qty,0).toFixed(2)]);
 if(window.XLSX){const ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=[{wch:5},{wch:10},{wch:12},{wch:14},{wch:13},{wch:12},{wch:12},{wch:48},{wch:60},{wch:7}];const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,o.code);XLSX.writeFile(wb,o.code+'.xlsx');toast('Đã tải '+o.code+'.xlsx')}
 else saveFile(o.code+'.csv',csv(rows),'text/csv');
};

/* --- nhập file Excel thành lô hàng --- */
let imp=null;
const COLKEYS=[['qty','Số lượng cần mua',/sl|số lượng|so luong|qty/i],['est','Đơn giá dự kiến (¥)',/dự kiến|du kien|giá shop|đơn giá$/i],['target','Giá mong muốn (¥)',/mong muốn|mong muon|mục tiêu/i],['actual','Giá thực tế (¥)',/thực tế|thuc te/i],['variant','Phân loại / tên hàng',/phân loại|phan loai|tên|sản phẩm|mô tả/i],['link','Link sản phẩm',/link|url/i]];
const colName=i=>{let s='';i++;while(i){const r=(i-1)%26;s=String.fromCharCode(65+r)+s;i=Math.floor((i-1)/26)}return s};
function readSheet(ab,name){
 const wb=XLSX.read(ab,{type:'array'}),ws=wb.Sheets[wb.SheetNames[0]];
 const rg=XLSX.utils.decode_range(ws['!ref']||'A1');const grid=[];
 for(let r=rg.s.r;r<=rg.e.r;r++){const row=[];for(let c=rg.s.c;c<=rg.e.c;c++){const cell=ws[XLSX.utils.encode_cell({r,c})];let v=cell?(cell.l&&cell.l.Target?cell.l.Target:(cell.w??cell.v)):'';row.push(v==null?'':String(v).trim())}grid.push(row)}
 let hr=grid.findIndex(r=>r.some(x=>/link/i.test(x))&&r.some(x=>/sl|số lượng/i.test(x)));if(hr<0)hr=0;
 const map={};COLKEYS.forEach(([k,,re])=>{const i=grid[hr].findIndex((h,ci)=>re.test(h)&&!Object.values(map).includes(ci));if(i>=0)map[k]=i});
 imp={name:name.replace(/\.[^.]+$/,''),grid,hr,map,fill:'down',kind:'',batch:'Lô '+name.replace(/\.[^.]+$/,''),skip:{}};
}
function impRows(){
 if(!imp)return[];const {grid,hr,map}=imp,g=(r,k)=>map[k]!=null?(r[map[k]]||''):'';
 let rows=[];for(let r=hr+1;r<grid.length;r++){const row=grid[r],qty=n2(g(row,'qty'));const variant=g(row,'variant'),linkRaw=g(row,'link');const link=(String(linkRaw).match(/https?:\/\/[^\s"'<>]+/)||[''])[0].replace(/^http:/,'https:');
  if(!(qty>0)||(!variant&&!link))continue;
  rows.push({r,qty,est:n2(g(row,'est')),target:n2(g(row,'target')),actual:n2(g(row,'actual')),variant,link})}
 if(imp.fill!=='none'){const L=rows.map(x=>x.link);rows.forEach((x,n)=>{if(x.link)return;if(imp.fill==='down'){for(let m=n+1;m<rows.length;m++)if(L[m]){x.link=L[m];x.auto=true;break}}else{for(let m=n-1;m>=0;m--)if(L[m]){x.link=L[m];x.auto=true;break}}})}
 return rows;
}
function pImport(){
 const rows=impRows(),use=rows.filter(x=>!imp?.skip[x.r]);
 const tot=use.reduce((a,x)=>a+x.qty*(x.target??x.est??0),0);
 return head('Nhập file Excel thành lô hàng','Đặt hàng của tôi')+
 `<div class="card" style="margin-bottom:16px"><p style="margin-top:0">Chọn file Excel (.xlsx, .xls) hoặc .csv theo mẫu bạn đang dùng: <b>SL cần mua, Đơn giá dự kiến, Đơn giá mong muốn, Đơn giá thực tế, Phân loại, Link SP</b>. Các dòng tiêu đề, dòng "Tổng", "tình trạng" và dòng trống được bỏ qua tự động.</p>
 <label>File<input type="file" accept=".xlsx,.xls,.csv" data-act="impfile"></label>
 ${!window.XLSX?'<p class="small" style="color:var(--bad)">Chưa tải được thư viện đọc Excel – kiểm tra mạng rồi tải lại trang.</p>':''}</div>`+
 (imp?`<div class="card" style="margin-bottom:16px"><h3 style="margin-bottom:10px">Cột trong file</h3><div class="grid g4" style="gap:0 12px">${COLKEYS.map(([k,l])=>`<label>${l}<select data-act="impmap" data-k="${k}"><option value="">— Không có —</option>${imp.grid[imp.hr].map((h,i)=>`<option value="${i}" ${imp.map[k]===i?'selected':''}>${colName(i)}${h?' · '+esc(h.slice(0,24)):''}</option>`).join('')}</select></label>`).join('')}</div>
 <div class="grid g4" style="gap:0 12px"><label>Tên lô<input data-act="impbatch" value="${esc(imp.batch)}"></label><label>Loại hàng<select data-act="impkind"><option value="">Không phân loại</option><option value="nang" ${imp.kind==='nang'?'selected':''}>Kho hàng nặng</option><option value="nhe" ${imp.kind==='nhe'?'selected':''}>Kho hàng nhẹ</option></select></label>
 <label>Kho Trung Quốc<select data-act="impwh">${S.settings.wh.map(w=>`<option value="${w.id}" ${imp.wh===w.id?'selected':''}>${esc(w.name)}</option>`).join('')}</select></label>
 <label>Dòng không có link thì lấy link<select data-act="impfill"><option value="down" ${imp.fill==='down'?'selected':''}>của dòng bên dưới gần nhất</option><option value="up" ${imp.fill==='up'?'selected':''}>của dòng bên trên gần nhất</option><option value="none" ${imp.fill==='none'?'selected':''}>để trống</option></select></label></div>
 <label>Ghi chú cho người mua<input data-act="impnote" value="${esc(imp.note||'')}" placeholder="VD: khi đặt hàng nói A, bên hãng gửi bù thêm hàng"></label></div>
 <div class="card" style="padding:6px 12px;margin-bottom:16px">${rows.length?`<div class="scroll"><table><thead><tr><th></th><th>Dòng</th><th class="right">SL</th><th class="right">Dự kiến</th><th class="right">Mong muốn</th><th class="right">Thực tế</th><th>Phân loại</th><th>Link</th></tr></thead><tbody>${rows.map(x=>`<tr style="${imp.skip[x.r]?'opacity:.4':''}"><td><input type="checkbox" style="width:18px;height:18px" data-act="impskip" data-r="${x.r}" ${imp.skip[x.r]?'':'checked'} aria-label="Nhập dòng ${x.r+1}"></td><td>${x.r+1}</td><td class="right"><b>${x.qty}</b></td><td class="right num">${x.est!=null?cny(x.est):'—'}</td><td class="right num">${x.target!=null?cny(x.target):'—'}</td><td class="right num">${x.actual!=null?cny(x.actual):'—'}</td><td>${esc(x.variant)}</td><td class="small">${x.link?`<a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(offerId(x.link)||'link')}</a>${x.auto?' <span class="mute">(tự gán)</span>':''}`:'<span style="color:var(--bad)">thiếu link</span>'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Không tìm thấy dòng hàng nào. Kiểm tra lại cột "SL" và "Phân loại / Link".</div>'}</div>
 <div class="sticky-bar"><span>Dòng: <b>${use.length}</b></span><span>Sản phẩm: <b>${use.reduce((a,x)=>a+x.qty,0)}</b></span><span class="grow">Tổng theo giá mong muốn: <b class="num" style="color:var(--acc)">${cny(tot)}</b> ≈ ${vnd(tot*S.settings.rate)}</span><button class="btn" data-act="impcart" ${use.length?'':'disabled'}>Đưa vào giỏ hàng</button><button class="btn a" data-act="impgo" ${use.length?'':'disabled'}>Tạo lô & chuyển cho người mua</button></div>`:'');
}
document.addEventListener('change',async ev=>{const e=ev.target,a=e.dataset&&e.dataset.act;if(!a||!a.startsWith('imp'))return;
 if(a==='impfile'&&e.files[0]){if(!window.XLSX){toast('Chưa tải được thư viện đọc Excel',true);return}try{readSheet(await e.files[0].arrayBuffer(),e.files[0].name);imp.wh=S.settings.wh[0].id}catch(x){toast('Không đọc được file: '+(x.message||x),true);return}}
 else if(!imp)return;
 else if(a==='impmap'){if(e.value==='')delete imp.map[e.dataset.k];else imp.map[e.dataset.k]=+e.value}
 else if(a==='impfill')imp.fill=e.value;else if(a==='impkind')imp.kind=e.value;else if(a==='impwh')imp.wh=e.value;
 else if(a==='impbatch')imp.batch=e.value;else if(a==='impnote')imp.note=e.value;
 else if(a==='impskip'){if(e.checked)delete imp.skip[e.dataset.r];else imp.skip[e.dataset.r]=1}
 rerender();
});
function impItems(){return impRows().filter(x=>!imp.skip[x.r]).map(x=>({id:uid(),title:x.variant||'Sản phẩm '+offerId(x.link),variant:'',price:x.est??x.target??0,target:x.target??null,...(x.actual!=null?{actual:x.actual}:{}),qty:x.qty,img:'',link:x.link,note:''}))}
A.impgo=()=>{const u=me(),items=impItems();if(!items.length)return;
 const site=detectSite(items.find(i=>i.link)?.link),d0=new Date(),code='CB'+String(d0.getFullYear()).slice(2)+String(d0.getMonth()+1).padStart(2,'0')+String(d0.getDate()).padStart(2,'0')+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
 const as=S.addr.filter(x=>x.userId===u.id);
 const o={id:'o'+uid(),code,userId:u.id,site:site==='khac'?'1688':site,shop:imp.batch||'Lô hàng',items,services:{check:false,wood:false,bubble:false},note:imp.note||'',addressId:(as.find(x=>x.def)||as[0]||{}).id||null,status:0,created:Date.now(),hist:[{s:0,t:Date.now(),note:'Nhập từ Excel'}],rate:S.settings.rate,weight:null,cnShip:null,tracking:'',paid:0,wh:imp.wh||u.wh||S.settings.wh[0].id,vnShip:null,msgs:[],kind:imp.kind||''};
 S.orders.push(o);setStatus(o,1,'Quản trị nhập lô từ Excel');imp=null;save();toast(`Đã tạo lô ${o.code} với ${items.length} dòng, chuyển cho người mua`);go('don-'+o.id);
};
A.impcart=()=>{const u=me(),items=impItems();items.forEach(i=>S.cart.push({...i,userId:u.id,site:detectSite(i.link),shop:imp.batch||'Lô hàng',sel:true}));imp=null;save();toast(`Đã đưa ${items.length} dòng vào giỏ hàng`);go('gio-hang')};

/* --- giữ giá mong muốn khi đặt từ giỏ --- */
const _placeadm=A.placeadm;
A.placeadm=()=>{const before=S.orders.length,cartMap={};S.cart.forEach(c=>cartMap[c.id]=c);_placeadm();
 S.orders.slice(before).forEach(o=>o.items.forEach(i=>{const c=cartMap[i.id];if(c){if(c.target!=null)i.target=c.target;if(c.actual!=null)i.actual=c.actual}}));save()};

/* --- menu & định tuyến --- */
const _navItems2=navItems;
navItems=function(){const n=_navItems2();if(isAdmin()){const g=n.find(x=>x[0]==='Đặt hàng của tôi');if(g)g[1].unshift(['nhap-excel','list','Nhập từ Excel'])}return n};
const _route2=route;
route=function(){
 const h=location.hash.slice(1);
 if(authUid&&me()&&isAdmin()&&h==='nhap-excel'&&allLoaded()){
  if(!$('#shell'))$('#app').innerHTML=shell();
  $('#view').innerHTML=pImport();
  document.querySelectorAll('.side a.m').forEach(a=>a.classList.toggle('on',a.dataset.nav===h));
  $('#shell').classList.remove('open');return;
 }
 _route2();
};
let readyBuy=false;setInterval(()=>{if(isBuyer()&&allLoaded()&&!readyBuy){readyBuy=true;window.postMessage({type:'COOBE_PAGE_READY'},location.origin)}if(!me())readyBuy=false},1000);
