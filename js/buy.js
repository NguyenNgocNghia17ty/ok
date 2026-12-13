/* =========================================================
   Nhập hàng: sản phẩm & dự báo (Sapo), PO, dán link, người mua, kiểm đếm, khiếu nại xưởng, tồn lâu, quỹ tệ
   ========================================================= */
const PST=['Nháp','Chờ mua','Đang mua','Đã mua','Shop đã giao','Về kho TQ','Đang về VN','Kiểm đếm','Hoàn tất','Hoàn tất','Hoàn tất','Huỷ'];
const PSC=['n','w','w','','','','','w','o','o','o','b'];
const pst=o=>o.status>=8&&o.status<=10?10:o.status;
const pchip=o=>`<span class="chip ${PSC[pst(o)]}">${PST[pst(o)]}</span>`;
const unitCny=i=>i.actual??i.target??i.price??0;
const poQty=o=>sum(o.items,i=>i.qty);
const poCny=o=>sum(o.items,i=>(+i.qty)*unitCny(i));
const openPOs=()=>S.orders.filter(o=>pst(o)<8);
const poAge=o=>daysBetween(o.created,o.recvAt||Date.now());
const poLate=o=>pst(o)>=1&&pst(o)<7&&poAge(o)>(S.settings.leadDays||18);
const newCode=()=>{const d=new Date();return 'PO'+String(d.getFullYear()).slice(2)+pad(d.getMonth()+1)+pad(d.getDate())+'-'+Math.random().toString(36).slice(2,5).toUpperCase()};
function setPO(o,s,note=''){o.status=s;o.hist=o.hist||[];o.hist.push({s,t:Date.now(),note,by:authUid});
 if(s===1){notifyRole('mua',`PO mới cần mua: ${o.code} – ${o.name||o.shop||''}`,'po~'+o.id)}
 if(s===3||s===6||s===7)notifyRole('admin',`${o.code}: ${PST[s]}${note?' – '+note:''}`,'po~'+o.id);
 if(s===7)notifyRole('kho',`${o.code} đã về kho – cần kiểm đếm`,'po~'+o.id)}
function newPO(extra={}){const o={id:'o'+uid(),code:newCode(),name:'',shop:'',site:'1688',items:[],status:0,created:Date.now(),hist:[{s:0,t:Date.now(),note:'Tạo nháp',by:authUid}],rate:S.settings.rate,wh:S.settings.wh[0]?.id||'',userId:authUid,msgs:[],tracking:'',note:'',...extra};S.orders.push(o);return o}
const whOf=id=>S.settings.wh.find(w=>w.id===id)||S.settings.wh[0]||{name:'',addr:'',phone:''};

/* ---------- sản phẩm & dự báo ---------- */
const pid=sku=>'p_'+String(sku).trim().replace(/[^A-Za-z0-9_-]/g,'_').slice(0,120);
function daily(p){const a=[];if(p.sold7!=null)a.push([p.sold7/7,.5]);if(p.sold14!=null)a.push([p.sold14/14,.3]);if(p.sold30!=null)a.push([p.sold30/30,.2]);if(!a.length)return 0;const w=sum(a,x=>x[1]);return sum(a,x=>x[0]*x[1])/w}
function onOrder(sku){if(!sku)return 0;return sum(openPOs().filter(o=>pst(o)<=7),o=>sum(o.items.filter(i=>i.sku===sku),i=>pst(o)===7?Math.max(0,i.qty-(i.recv||0)):i.qty))}
function fc(p){const s=S.settings,d=daily(p),lead=+p.lead||s.leadDays,stock=+p.stock||0,oo=onOrder(p.sku);
 const left=d>0?stock/d:Infinity,need=d>0?Math.max(0,Math.ceil(d*(lead+s.coverDays+s.safetyDays)-stock-oo)):0;
 const st=stock<=0&&d>0?'het':left<=lead+s.safetyDays?'can':left<=lead+s.safetyDays+7?'sap':'du';
 const sv=[p.sold7,p.sold14,p.sold30].filter(v=>v!=null);const dead=stock>0&&((p.age!=null&&p.age>=s.deadDays)||(sv.length>0&&sv.every(v=>v===0)));
 return{d,lead,left,need,st,oo,dead}}
const FST={het:['Hết hàng','b'],can:['Cần nhập','b'],sap:['Sắp cần','w'],du:['Đủ hàng','o']};
let pTab='can',pQ='',pSel={};
page('san-pham',{t:'Tồn kho & dự báo',icon:'box',group:'Nhập hàng',roles:['admin','kho'],badge:()=>S.products.filter(p=>['het','can'].includes(fc(p).st)).length,render(){
 const all=S.products.map(p=>({p,f:fc(p)}));
 const cnt=k=>k==='all'?all.length:k==='dead'?all.filter(x=>x.f.dead).length:k==='can'?all.filter(x=>['het','can'].includes(x.f.st)).length:all.filter(x=>x.f.st===k).length;
 let list=all.filter(x=>pTab==='all'||(pTab==='dead'?x.f.dead:pTab==='can'?['het','can'].includes(x.f.st):x.f.st===pTab));
 if(pQ){const q=pQ.toLowerCase();list=list.filter(x=>(x.p.sku+' '+x.p.name).toLowerCase().includes(q))}
 list.sort((a,b)=>a.f.left-b.f.left);
 const selN=Object.keys(pSel).length,upd=S.products.reduce((m,p)=>Math.max(m,p.updated||0),0);
 return head('Tồn kho & dự báo nhập hàng','Nhập hàng',`<button class="btn" data-act="sapoimp">${svg('file')}Nhập Excel Sapo</button>${S.settings.sapo?.proxy?`<button class="btn" data-act="sapoapi">${svg('down')}Đồng bộ API Sapo</button>`:''}<button class="btn" data-act="pedit">${svg('plus')}Thêm SKU</button><button class="btn" data-act="pxls">Xuất Excel</button>`)+
 `<div class="grid g4" style="margin-bottom:16px">${kpi('Hết hàng',all.filter(x=>x.f.st==='het').length,'đang có người mua mà kho = 0','',true)}${kpi('Cần nhập ngay',all.filter(x=>x.f.st==='can').length,`còn ≤ ${S.settings.leadDays+S.settings.safetyDays} ngày bán`)}${kpi('Đang về',num(sum(openPOs(),o=>pst(o)>=1?poQty(o):0)),'sản phẩm trong PO')}${kpi('Tồn lâu',all.filter(x=>x.f.dead).length,`≥ ${S.settings.deadDays} ngày / không bán`,'ton-lau')}</div>
 <p class="small mute">Tốc độ bán/ngày = 50% (bán 7 ngày) + 30% (14 ngày) + 20% (30 ngày). Gợi ý nhập = tốc độ × (thời gian hàng về ${S.settings.leadDays} + bán đủ ${S.settings.coverDays} + an toàn ${S.settings.safetyDays} ngày) − tồn − đang về. ${upd?'Cập nhật dữ liệu Sapo lần cuối: '+fdt(upd):'Chưa có dữ liệu Sapo – bấm "Nhập Excel Sapo".'}</p>
 ${tabs(pTab,[['can','Cần nhập',cnt('can')],['sap','Sắp cần',cnt('sap')],['du','Đủ hàng',cnt('du')],['dead','Tồn lâu',cnt('dead')],['all','Tất cả',cnt('all')]],'ptab')}
 <div class="row" style="margin-bottom:10px"><input style="max-width:320px" placeholder="Tìm SKU, tên sản phẩm…" value="${esc(pQ)}" data-act="pq" aria-label="Tìm sản phẩm"><span class="grow"></span>${selN?`<span class="small">Đã chọn <b>${selN}</b> SKU</span><button class="btn a" data-act="p2po">Tạo PO nháp từ SKU đã chọn</button>`:''}</div>
 <div class="card" style="padding:4px 10px">${list.length?`<div class="scroll"><table><thead><tr><th><input type="checkbox" data-act="pall" ${list.length&&list.slice(0,400).every(x=>pSel[x.p.id])?'checked':''} aria-label="Chọn tất cả" style="width:18px;height:18px"></th><th>SKU / Sản phẩm</th><th class="right">Tồn</th><th class="right">Bán 7/14/30</th><th class="right">/ngày</th><th class="right">Còn đủ</th><th class="right">Đang về</th><th class="right">Gợi ý nhập</th><th>Trạng thái</th><th></th></tr></thead><tbody>
 ${list.slice(0,400).map(({p,f})=>`<tr><td><input type="checkbox" data-act="psel" data-id="${p.id}" ${pSel[p.id]?'checked':''} style="width:18px;height:18px" aria-label="Chọn ${esc(p.sku)}"></td>
 <td><b>${esc(p.sku)}</b><div class="small">${esc(p.name||'')}</div>${p.link?`<a class="small" href="${esc(p.link)}" target="_blank" rel="noopener">link ${siteOf(p.link)} ↗</a>`:'<span class="small mute">chưa gắn link</span>'}</td>
 <td class="right num"><b>${num(p.stock)}</b></td><td class="right num small">${num(p.sold7)} / ${num(p.sold14)} / ${num(p.sold30)}</td><td class="right num">${f.d?f.d.toFixed(1):'—'}</td>
 <td class="right num">${f.left===Infinity?'—':Math.floor(f.left)+' ngày'}</td><td class="right num">${f.oo||'—'}</td><td class="right num"><b style="color:var(--acc)">${f.need||'—'}</b></td>
 <td><span class="chip ${FST[f.st][1]}">${FST[f.st][0]}</span>${f.dead?' <span class="chip n">tồn lâu</span>':''}</td><td><button class="btn s g" data-act="pedit" data-id="${p.id}">Sửa</button></td></tr>`).join('')}</tbody></table></div>${list.length>400?`<p class="small mute">Hiển thị 400/${list.length} dòng – dùng ô tìm để lọc.</p>`:''}`:'<div class="empty">Không có SKU nào ở mục này.</div>'}</div>`}});
A.ptab=e=>{pTab=e.dataset.v;rerender()};
A.ch_pq=e=>{pQ=e.value;rerender()};
A.ch_psel=e=>{if(e.checked)pSel[e.dataset.id]=1;else delete pSel[e.dataset.id];rerender()};
A.ch_pall=e=>{document.querySelectorAll('[data-act=psel]').forEach(c=>{if(e.checked)pSel[c.dataset.id]=1;else delete pSel[c.dataset.id]});rerender()};
A.pedit=e=>{const p=S.products.find(x=>x.id===e.dataset.id)||{};
 modal(p.id?'Sửa SKU '+p.sku:'Thêm SKU',`<div class="grid g2" style="gap:0 12px"><label>Mã SKU (như trên Sapo)<input name="sku" required value="${esc(p.sku||'')}" ${p.id?'readonly':''}></label><label>Tên sản phẩm<input name="name" value="${esc(p.name||'')}"></label>
 <label>Tồn kho<input name="stock" type="number" value="${p.stock??''}"></label><label>Giá vốn (đ)<input name="cost" type="number" value="${p.cost??''}"></label>
 <label>Bán 7 ngày<input name="sold7" type="number" value="${p.sold7??''}"></label><label>Bán 30 ngày<input name="sold30" type="number" value="${p.sold30??''}"></label></div>
 <label>Link 1688 / Taobao mặc định<input name="link" value="${esc(p.link||'')}" placeholder="https://detail.1688.com/offer/…"></label>
 <div class="grid g2" style="gap:0 12px"><label>Phân loại trên 1688 (tiếng Trung)<input name="variant" value="${esc(p.variant||'')}" placeholder="VD: 黑色 136键"></label><label>Xưởng / shop<input name="supplier" value="${esc(p.supplier||'')}"></label>
 <label>Thời gian hàng về riêng (ngày)<input name="lead" type="number" value="${p.lead??''}" placeholder="${S.settings.leadDays}"></label><label>Giá mong muốn (¥)<input name="target" type="number" step="0.01" value="${p.target??''}"></label></div>`,d=>{
  const id=p.id||pid(d.sku);let x=S.products.find(y=>y.id===id);if(!x){x={id,sku:d.sku};S.products.push(x)}
  Object.assign(x,{name:d.name,stock:n2(d.stock),cost:n2(d.cost),sold7:n2(d.sold7),sold30:n2(d.sold30),link:okLink(d.link)?d.link:'',variant:d.variant,supplier:d.supplier,lead:n2(d.lead),target:n2(d.target)});
  closeModal();refresh()},'Lưu',{extra:p.id&&isAdmin()?`<button type="button" class="btn d" data-act="pdel" data-id="${p.id}">Xoá SKU</button>`:''})};
A.pdel=e=>{S.products=S.products.filter(p=>p.id!==e.dataset.id);closeModal();refresh()};
A.pxls=()=>xlsxOut('ton-kho-du-bao.xlsx',[['SKU','Tên','Tồn','Bán 7','Bán 14','Bán 30','Bán/ngày','Còn đủ (ngày)','Đang về','Gợi ý nhập','Trạng thái','Tồn lâu','Link'],...S.products.map(p=>{const f=fc(p);return[p.sku,p.name,p.stock,p.sold7,p.sold14,p.sold30,+f.d.toFixed(2),f.left===Infinity?'':Math.floor(f.left),f.oo,f.need,FST[f.st][0],f.dead?'x':'',p.link||'']})],[14,40,8,8,8,8,9,11,8,10,12,8,50]);
A.p2po=()=>{const ps=S.products.filter(p=>pSel[p.id]);if(!ps.length)return;
 const groups={};ps.forEach(p=>{const k=p.supplier||(p.link?offerId(p.link):'')||'Chưa rõ xưởng';(groups[k]=groups[k]||[]).push(p)});
 const made=Object.entries(groups).map(([k,arr])=>newPO({name:arr.length>1?`Nhập ${arr.length} SKU`+(k==='Chưa rõ xưởng'?'':' – '+k):'Nhập '+(arr[0].name||arr[0].sku),shop:k==='Chưa rõ xưởng'?'':k,site:siteOf(arr[0].link),
  items:arr.map(p=>({id:uid(),sku:p.sku,title:p.name||p.sku,variant:p.variant||'',qty:Math.max(1,fc(p).need||1),price:p.target??null,target:p.target??null,link:p.link||'',img:p.img||''}))}));
 pSel={};refresh();toast(`Đã tạo ${made.length} PO nháp`);go(made.length===1?'po~'+made[0].id:'po')};

/* ---------- nhập Excel Sapo (tồn kho / bán hàng) ---------- */
const SAPO_COLS=[['sku','Mã SKU',/^m[aã] sku|^sku|m[aã] s[aả]n ph[aẩ]m|m[aã] h[aà]ng|barcode/i],['name','Tên sản phẩm',/t[eê]n/i],['stock','Tồn kho',/t[oồ]n|c[oó] th[eể] b[aá]n|s[oố] l[uư][oợ]ng t[oồ]n/i],['sold','Số lượng bán',/s[oố] l[uư][oợ]ng b[aá]n|sl b[aá]n|đ[aã] b[aá]n|b[aá]n ra|s[oố] l[uư][oợ]ng/i],['cost','Giá vốn',/gi[aá] v[oố]n/i],['age','Số ngày tồn',/ng[aà]y t[oồ]n|tu[oổ]i/i]];
let sapo=null;
function readGrid(ab){const wb=XLSX.read(ab,{type:'array'}),ws=wb.Sheets[wb.SheetNames[0]],rg=XLSX.utils.decode_range(ws['!ref']||'A1'),g=[];
 for(let r=rg.s.r;r<=rg.e.r;r++){const row=[];for(let c=rg.s.c;c<=rg.e.c;c++){const cell=ws[XLSX.utils.encode_cell({r,c})];const v=cell?(cell.l&&cell.l.Target?cell.l.Target:(cell.w??cell.v)):'';row.push(v==null?'':String(v).trim())}g.push(row)}return g}
function mapCols(row,defs){const m={};defs.forEach(([k,,re])=>{const i=row.findIndex((h,ci)=>re.test(h)&&!Object.values(m).includes(ci));if(i>=0)m[k]=i});return m}
const colName=i=>{let s='';i++;while(i){const r=(i-1)%26;s=String.fromCharCode(65+r)+s;i=Math.floor((i-1)/26)}return s};
function sapoBody(){if(!sapo)return `<p>Xuất file từ Sapo rồi chọn ở đây:</p><ul class="small"><li><b>Tồn kho:</b> Sapo → Sản phẩm → Xuất file (hoặc Báo cáo tồn kho). Cần cột Mã SKU và Tồn kho.</li><li><b>Bán hàng:</b> Sapo → Báo cáo → Bán hàng theo sản phẩm, chọn 7, 14 hoặc 30 ngày → Xuất Excel. Cần cột Mã SKU và Số lượng bán.</li></ul>
 <label>Loại dữ liệu<select name="kind" data-act="sapokind"><option value="stock">Tồn kho</option><option value="s7">Bán hàng 7 ngày</option><option value="s14">Bán hàng 14 ngày</option><option value="s30">Bán hàng 30 ngày</option></select></label><label>File Excel / CSV<input type="file" accept=".xlsx,.xls,.csv" data-act="sapofile"></label>`;
 const rows=sapoRows();
 return `<p class="small">File <b>${esc(sapo.file)}</b> · dòng tiêu đề ${sapo.hr+1} · loại <b>${{stock:'Tồn kho',s7:'Bán 7 ngày',s14:'Bán 14 ngày',s30:'Bán 30 ngày'}[sapo.kind]}</b></p>
 <div class="grid g3" style="gap:0 12px">${SAPO_COLS.map(([k,l])=>`<label>${l}<select data-act="sapomap" data-k="${k}"><option value="">— Không có —</option>${sapo.g[sapo.hr].map((h,i)=>`<option value="${i}" ${sapo.m[k]===i?'selected':''}>${colName(i)} · ${esc(h.slice(0,22))}</option>`).join('')}</select></label>`).join('')}</div>
 <p>Đọc được <b>${rows.length}</b> SKU · ${rows.filter(r=>!S.products.some(p=>p.id===pid(r.sku))).length} SKU mới.</p>
 <div class="scroll" style="max-height:240px"><table><thead><tr><th>SKU</th><th>Tên</th><th class="right">${sapo.kind==='stock'?'Tồn':'Đã bán'}</th></tr></thead><tbody>${rows.slice(0,30).map(r=>`<tr><td>${esc(r.sku)}</td><td class="small">${esc(r.name||'')}</td><td class="right">${num(sapo.kind==='stock'?r.stock:r.sold)}</td></tr>`).join('')}</tbody></table></div>`}
function sapoRows(){const {g,hr,m}=sapo,v=(r,k)=>m[k]!=null?r[m[k]]:'';const out=[];
 for(let r=hr+1;r<g.length;r++){const row=g[r],sku=v(row,'sku');if(!sku||/^t[oổ]ng/i.test(sku))continue;out.push({sku,name:v(row,'name'),stock:n2(v(row,'stock')),sold:n2(v(row,'sold')),cost:n2(v(row,'cost')),age:n2(v(row,'age'))})}return out}
A.sapoimp=()=>{sapo=null;modal('Nhập dữ liệu từ Sapo',sapoBody(),d=>{if(!sapo)return toast('Chọn file trước',true);const rows=sapoRows(),k=sapo.kind,t=Date.now();let nw=0;
 rows.forEach(r=>{const id=pid(r.sku);let p=S.products.find(x=>x.id===id);if(!p){p={id,sku:r.sku};S.products.push(p);nw++}
  if(r.name&&(k==='stock'||!p.name))p.name=r.name;if(k==='stock'){if(r.stock!=null)p.stock=r.stock;if(r.cost!=null)p.cost=r.cost;if(r.age!=null)p.age=r.age}else p[{s7:'sold7',s14:'sold14',s30:'sold30'}[k]]=r.sold??0;p.updated=t});
 if(k!=='stock'){const f={s7:'sold7',s14:'sold14',s30:'sold30'}[k],seen=new Set(rows.map(r=>pid(r.sku)));S.products.forEach(p=>{if(!seen.has(p.id)&&p[f]==null)p[f]=0})}
 sapo=null;closeModal();refresh();toast(`Đã cập nhật ${rows.length} SKU (${nw} mới)`)},'Cập nhật dữ liệu',{wide:true})};
A.ch_sapokind=()=>{};
A.ch_sapofile=async e=>{const f=e.files[0];if(!f)return;if(!window.XLSX)return toast('Chưa tải xong thư viện Excel, thử lại sau vài giây',true);
 try{const g=readGrid(await f.arrayBuffer());let hr=g.findIndex(r=>r.some(x=>SAPO_COLS[0][2].test(x)));if(hr<0)hr=0;const kind=$('#mform [name=kind]')?.value||'stock';sapo={file:f.name,g,hr,m:mapCols(g[hr],SAPO_COLS),kind};
  if(kind!=='stock')delete sapo.m.stock;else delete sapo.m.sold;resapo()}catch(x){toast('Không đọc được file: '+(x.message||x),true)}};
A.ch_sapomap=e=>{if(e.value==='')delete sapo.m[e.dataset.k];else sapo.m[e.dataset.k]=+e.value;resapo()};
function resapo(){const f=$('#mform');if(!f)return;const acts=f.querySelector('.acts');f.innerHTML=sapoBody();f.append(acts)}
A.sapoapi=async()=>{const s=S.settings.sapo||{};if(!s.proxy)return;toast('Đang đồng bộ với Sapo…');
 try{const base=s.proxy.replace(/\/$/,''),t=Date.now();const J=async u=>{const r=await fetch(u),d=await r.json();if(!Array.isArray(d))throw new Error(d.error||('HTTP '+r.status));return d};const st=await J(base+'/stock');
  st.forEach(r=>{const id=pid(r.sku);let p=S.products.find(x=>x.id===id);if(!p){p={id,sku:r.sku};S.products.push(p)}Object.assign(p,{name:r.name||p.name,stock:r.stock,cost:r.cost??p.cost,updated:t})});
  for(const n of [7,14,30]){const so=await J(base+'/sales?days='+n);const m={};so.forEach(r=>m[r.sku]=r.qty);S.products.forEach(p=>p['sold'+n]=m[p.sku]||0)}
  refresh();toast(`Đã đồng bộ ${st.length} SKU từ Sapo`)}catch(x){toast('Đồng bộ Sapo lỗi: '+(x.message||x),true)}};

/* ---------- danh sách PO ---------- */
let poTab='open';
page('po',{t:'Đơn nhập (PO)',icon:'cart',group:'Nhập hàng',roles:['admin','kho','mua'],badge:()=>S.orders.filter(poLate).length,render(){
 const grp={draft:o=>pst(o)===0,buy:o=>pst(o)===1||pst(o)===2,open:o=>pst(o)>=3&&pst(o)<=6,recv:o=>pst(o)===7,done:o=>pst(o)===10,cancel:o=>pst(o)===11};
 const list=S.orders.filter(grp[poTab]||grp.open).sort((a,b)=>b.created-a.created);
 return head('Đơn nhập hàng (PO)','Nhập hàng',`${isAdmin()?`<button class="btn" data-act="go" data-v="nhap-excel">${svg('file')}Nhập Excel</button><button class="btn a" data-act="po_new">${svg('plus')}PO trống</button>`:''}`)+
 `<div class="grid g4" style="margin-bottom:16px">${kpi('Đang trên đường',S.orders.filter(grp.open).length,num(sum(S.orders.filter(grp.open),poQty))+' sản phẩm','',true)}${kpi('Trễ hạn',S.orders.filter(poLate).length,`quá ${S.settings.leadDays} ngày chưa về`)}${kpi('Chờ kiểm đếm',S.orders.filter(grp.recv).length,'đã về kho VN')}${kpi('Giá trị đang mua',cny(sum(S.orders.filter(o=>pst(o)>=1&&pst(o)<=7),poCny)),'theo giá thực tế / mong muốn')}</div>
 ${tabs(poTab,[['draft','Nháp',S.orders.filter(grp.draft).length],['buy','Chờ / đang mua',S.orders.filter(grp.buy).length],['open','Đang về',S.orders.filter(grp.open).length],['recv','Kiểm đếm',S.orders.filter(grp.recv).length],['done','Hoàn tất',S.orders.filter(grp.done).length],['cancel','Huỷ',S.orders.filter(grp.cancel).length]],'potab')}
 <div class="card" style="padding:4px 10px">${list.length?`<div class="scroll"><table class="stack"><thead><tr><th>PO</th><th>Xưởng / lô</th><th class="right">Dòng / SP</th><th class="right">Giá trị</th><th>Trạng thái</th><th class="right">Tuổi</th><th>Vận đơn</th></tr></thead><tbody>
 ${list.map(o=>`<tr><td><a href="#po~${o.id}"><b>${o.code}</b></a><div class="small mute">${fd(o.created)} · ${esc(uname(o.userId))}</div></td><td>${esc(o.name||'—')}<div class="small mute">${esc(o.shop||'')}${o.kind?' · '+(o.kind==='nang'?'hàng nặng':'hàng nhẹ'):''}</div></td>
 <td class="right num">${o.items.length} / ${num(poQty(o))}</td><td class="right num">${cny(poCny(o))}<div class="small mute">${vnd(poCny(o)*(o.rate||S.settings.rate))}</div></td><td>${pchip(o)} ${poLate(o)?'<span class="chip b">trễ</span>':''}</td><td class="right num">${poAge(o)} ngày</td><td class="small">${esc(o.tracking||'—')}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Không có PO nào ở mục này.</div>'}</div>`}});
A.potab=e=>{poTab=e.dataset.v;rerender()};
A.go=e=>go(e.dataset.v);
A.po_new=()=>{const o=newPO({name:'PO mới'});refresh();go('po~'+o.id)};

/* ---------- chi tiết PO ---------- */
page('po-ct',{t:'PO',hidden:true,nav:'po',roles:['admin','kho','mua'],render:poDetail});
PAGES['po']._render=PAGES['po'].render;PAGES['po'].render=arg=>arg?poDetail(arg):PAGES['po']._render();
function poDetail(id){
 const o=S.orders.find(x=>x.id===id);if(!o)return head('Không tìm thấy PO','')+`<div class="card empty">PO không tồn tại.</div>`;
 const s=pst(o),adm=isAdmin(),w=whOf(o.wh),rate=o.rate||S.settings.rate,draft=s===0;
 const steps=[0,1,2,3,4,5,6,7,10];
 const act=[];
 if(draft&&adm)act.push(`<button class="btn s" data-act="po_add" data-id="${o.id}">${svg('plus')}Thêm dòng</button><button class="btn a" data-act="po_send" data-id="${o.id}">Gửi cho người mua</button>`);
 if(s===1)act.push(`<button class="btn" data-act="po_st" data-id="${o.id}" data-v="2">Nhận mua</button>`);
 if(s===1||s===2)act.push(`<button class="btn a" data-act="po_bought" data-id="${o.id}">Đã mua xong</button>`);
 if(s===3)act.push(`<button class="btn p" data-act="po_ship" data-id="${o.id}">Shop đã giao (nhập vận đơn)</button>`);
 if(s===4)act.push(`<button class="btn p" data-act="po_inwh" data-id="${o.id}">Đã về kho TQ</button>`);
 if(s===5)act.push(`<button class="btn p" data-act="po_out" data-id="${o.id}">Xuất kho về VN</button>`);
 if(s===6)act.push(`<button class="btn a" data-act="po_st" data-id="${o.id}" data-v="7">Đã về kho VN – kiểm đếm</button>`);
 if(s===7)act.push(`<button class="btn a" data-act="po_done" data-id="${o.id}">Hoàn tất kiểm đếm</button>`);
 const tq=poQty(o),ship=((+o.cnShip||0)*rate)+(+o.shipVN||0),perUnit=tq?ship/tq:0;
 return head(`${o.code} · ${esc(o.name||'')}`,`<a href="#po">Đơn nhập</a> › ${o.code}`,`${pchip(o)}${poLate(o)?' <span class="chip b">trễ '+poAge(o)+' ngày</span>':''}${act.join('')}`)+
 `<div class="card" style="margin-bottom:16px">${s===11?'<b style="color:var(--bad)">PO đã huỷ</b>':`<div class="steps">${steps.map(i=>`<div class="${s>=i?'on':''} ${s===i?'cur':''}">${PST[i]}</div>`).join('')}</div>`}</div>
 <div class="grid g2" style="margin-bottom:16px"><div class="card">
  <form data-form="pohead" data-id="${o.id}" class="grid g2" style="gap:0 12px"><label>Tên lô / ghi chú ngắn<input name="name" value="${esc(o.name||'')}" ${adm?'':'readonly'}></label><label>Xưởng / shop<input name="shop" value="${esc(o.shop||'')}"></label>
  <label>Kho Trung Quốc<select name="wh">${S.settings.wh.map(x=>`<option value="${x.id}" ${o.wh===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label><label>Loại hàng<select name="kind"><option value="">—</option><option value="nang" ${o.kind==='nang'?'selected':''}>Kho hàng nặng</option><option value="nhe" ${o.kind==='nhe'?'selected':''}>Kho hàng nhẹ</option></select></label>
  <label style="grid-column:1/-1">Dặn người mua<input name="note" value="${esc(o.note||'')}" placeholder="VD: khi đặt nói A, xưởng gửi bù hàng"></label>
  ${adm?`<label>Trạng thái (quản trị)<select name="status">${[0,1,2,3,4,5,6,7,10,11].map(i=>`<option value="${i}" ${s===i?'selected':''}>${PST[i]}</option>`).join('')}</select></label>`:''}<div class="row" style="align-items:end;margin-bottom:12px"><button class="btn s p">Lưu thông tin</button>${adm?`<button type="button" class="btn s d" data-act="po_del" data-id="${o.id}">Xoá PO</button>`:''}</div></form></div>
  <div class="card"><div class="grid g2" style="gap:6px 16px;font-size:14px">
  <div><span class="mute">Mã đơn 1688:</span> ${esc(o.buy1688||'—')}</div><div><span class="mute">Vận đơn TQ:</span> ${esc(o.tracking||'—')}</div><div><span class="mute">Cân nặng:</span> ${o.weight?o.weight+' kg':'—'}</div><div><span class="mute">Ship nội địa TQ:</span> ${cny(o.cnShip)}</div>
  <div><span class="mute">Cước TQ–VN:</span> ${vnd(o.shipVN)}</div><div><span class="mute">Dự kiến về:</span> ${o.eta?fd(o.eta):'—'}</div><div><span class="mute">Tạo:</span> ${fd(o.created)} · ${poAge(o)} ngày</div><div><span class="mute">Về kho:</span> ${o.recvAt?fd(o.recvAt):'—'}</div></div>
  <div class="bank" style="margin-top:12px;background:var(--soft);border-radius:10px;padding:10px 12px"><b>Giao về ${esc(w.name)}</b><div class="small">${esc(w.addr||'Chưa có địa chỉ – điền trong Cài đặt')} ${esc(w.phone||'')}</div>${w.addr?`<button class="btn s" data-act="copy" data-v="${esc(w.addr+' '+(w.phone||''))}" style="margin-top:6px">Sao chép địa chỉ</button>`:''}</div></div></div>
 ${itemTable(o)}
 ${s>=3&&tq?`<div class="card" style="margin-bottom:16px"><h3 style="margin-bottom:6px">Giá vốn về đến kho</h3><p class="small mute" style="margin-top:0">Chia phí ship nội địa TQ + cước TQ–VN theo số lượng: ${vnd(ship)} / ${num(tq)} sp = ${vnd(perUnit)}/sp.</p><div class="scroll"><table><thead><tr><th>Sản phẩm</th><th>SKU</th><th class="right">Giá mua</th><th class="right">Phí VC/sp</th><th class="right">Giá vốn/sp</th></tr></thead><tbody>${o.items.map(i=>`<tr><td>${esc(i.title)}<div class="small mute">${esc(i.variant||'')}</div></td><td>${esc(i.sku||'—')}</td><td class="right num">${vnd(unitCny(i)*rate)}</td><td class="right num">${vnd(perUnit)}</td><td class="right num"><b>${vnd(unitCny(i)*rate+perUnit)}</b></td></tr>`).join('')}</tbody></table></div>${adm&&s>=7?`<button class="btn s" data-act="po_cost" data-id="${o.id}" style="margin-top:10px">Cập nhật giá vốn vào danh sách SKU</button>`:''}</div>`:''}
 <div class="grid g2"><div class="card"><h3 style="margin-bottom:10px">Trao đổi</h3><div style="max-height:280px;overflow:auto;display:grid;gap:8px;margin-bottom:10px">${(o.msgs||[]).map(m=>`<div style="background:var(--soft);border-radius:10px;padding:8px 12px"><b class="small">${esc(uname(m.by))}</b> <span class="small mute">${fdt(m.t)}</span><div>${esc(m.text)}</div></div>`).join('')||'<span class="small mute">Chưa có trao đổi</span>'}</div>
  <form data-form="pomsg" data-id="${o.id}" class="row" style="flex-wrap:nowrap"><input name="t" required placeholder="Nhắn cho người mua / kho…" aria-label="Tin nhắn"><button class="btn p">Gửi</button></form></div>
  <div class="card"><h3 style="margin-bottom:10px">Lịch sử</h3><div class="tl">${[...(o.hist||[])].reverse().map(h=>`<div><b>${PST[h.s]??''}</b> <span class="small mute">${fdt(h.t)} · ${esc(uname(h.by))}</span>${h.note?`<div class="small">${esc(h.note)}</div>`:''}</div>`).join('')}</div></div></div>`;
}
function itemTable(o){
 const s=pst(o),adm=isAdmin(),buyer=isBuyer()||adm,draft=s===0&&adm,recv=s===7,its=o.items;
 const tEst=sum(its,i=>(+i.qty)*(i.price||0)),tAct=sum(its.filter(i=>i.actual!=null),i=>(+i.qty)*i.actual),nAct=its.filter(i=>i.actual!=null).length,save_=sum(its.filter(i=>i.actual!=null&&i.price),i=>(+i.qty)*(i.price-i.actual));
 const ext=document.documentElement.dataset.coobeExt==='1';
 return `<div class="card" style="margin-bottom:16px"><div class="row ihead" style="margin-bottom:8px"><h3 class="grow">Danh sách hàng (${its.length} dòng · ${num(poQty(o))} sp)</h3>
 ${buyer&&s>=1&&s<=3&&its.some(i=>okLink(i.link))?`<button class="btn s a" data-act="po_open" data-id="${o.id}">${ext?'Mở link để mua (có khung nhắc)':'Mở link để mua'}</button>`:''}${s>=1&&s<=2?`<button class="btn s" data-act="copy" data-v="${esc(poText(o))}">Sao chép đơn</button>`:''}<button class="btn s" data-act="po_xls" data-id="${o.id}">Xuất Excel</button></div>
 <div class="scroll"><table><thead><tr><th>#</th><th></th><th>Sản phẩm / phân loại</th><th>SKU</th><th class="right">SL</th><th class="right">Giá dự kiến</th><th class="right">Mong muốn</th><th class="right">Thực tế</th><th class="right">Chênh</th><th class="right">Thành tiền</th>${recv?'<th class="right">Nhận</th><th class="right">Lỗi</th>':''}${buyer&&s>=1&&s<=3?'<th>Đã mua</th>':''}<th></th></tr></thead><tbody>
 ${its.map((i,k)=>{const d=i.actual!=null&&i.price?i.price-i.actual:null,inp=(f,v,w)=>`<input class="ti" style="width:${w||80}px" type="number" step="0.01" min="0" value="${v??''}" data-act="it" data-o="${o.id}" data-i="${k}" data-f="${f}" aria-label="${f} dòng ${k+1}">`;
  return `<tr><td>${k+1}</td><td>${thumb(i.img,{1688:'1688',taobao:'TB',tmall:'TM'}[siteOf(i.link)]||'')}</td><td>${draft?`<input value="${esc(i.title)}" data-act="it" data-o="${o.id}" data-i="${k}" data-f="title" style="min-width:200px;padding:5px 8px;font-size:14px" aria-label="Tên dòng ${k+1}">`:`<b>${esc(i.title)}</b>`}<div class="small mute">${esc(i.variant||'')}</div>${okLink(i.link)?`<a class="small" href="${esc(i.link)}" target="_blank" rel="noopener">${siteOf(i.link)} ${offerId(i.link)} ↗</a>`:''}${i.note?`<div class="small" style="color:var(--acc)">${esc(i.note)}</div>`:''}</td>
  <td>${draft?`<input value="${esc(i.sku||'')}" data-act="it" data-o="${o.id}" data-i="${k}" data-f="sku" list="skulist" style="width:110px;padding:5px 8px;font-size:14px" aria-label="SKU dòng ${k+1}">`:esc(i.sku||'—')}</td>
  <td class="right">${draft?inp('qty',i.qty,70):`<b>${num(i.qty)}</b>`}</td><td class="right num">${draft?inp('price',i.price):cny(i.price)}</td><td class="right num">${draft?inp('target',i.target):cny(i.target)}</td>
  <td class="right">${buyer&&s>=1&&s<=3?inp('actual',i.actual):cny(i.actual)}</td><td class="right num" style="color:${d==null?'inherit':d>=0?'var(--ok)':'var(--bad)'}">${d==null?'—':(d>=0?'+':'')+cny(d)}</td><td class="right num">${cny(unitCny(i)*i.qty)}</td>
  ${recv?`<td class="right">${inp('recv',i.recv??i.qty,64)}</td><td class="right">${inp('bad',i.bad??0,56)}</td>`:''}
  ${buyer&&s>=1&&s<=3?`<td><input type="checkbox" data-act="itb" data-o="${o.id}" data-i="${k}" ${i.bought?'checked':''} style="width:20px;height:20px" aria-label="Đã mua dòng ${k+1}"></td>`:''}<td>${draft?`<button class="btn s g d" data-act="it_del" data-o="${o.id}" data-i="${k}" aria-label="Xoá dòng">✕</button>`:''}</td></tr>`}).join('')||`<tr><td colspan="12" class="empty">Chưa có dòng nào. Dán link sản phẩm ở thanh trên cùng, hoặc bấm "Thêm dòng".</td></tr>`}</tbody>
 <tfoot><tr><td colspan="4">Tổng</td><td class="right">${num(poQty(o))}</td><td class="right num">${cny(tEst)}</td><td></td><td class="right num">${nAct?cny(tAct):'—'}</td><td class="right num" style="color:var(--ok)">${nAct?cny(save_):'—'}</td><td class="right num">${cny(poCny(o))}</td><td colspan="4" class="small">${vnd(poCny(o)*(o.rate||S.settings.rate))}</td></tr></tfoot></table></div>
 <datalist id="skulist">${S.products.slice(0,800).map(p=>`<option value="${esc(p.sku)}">${esc(p.name||'')}</option>`).join('')}</datalist>
 ${nAct?`<p class="small" style="margin-bottom:0">Tiết kiệm so với giá dự kiến (${nAct}/${its.length} dòng có giá thực tế): <b style="color:var(--ok)">${cny(save_)}</b> ≈ ${vnd(save_*(o.rate||S.settings.rate))}</p>`:''}</div>`}
function poText(o){const w=whOf(o.wh);return `${o.code} – ${o.name||''} ${o.shop?'('+o.shop+')':''}\n`+o.items.map((i,k)=>`${k+1}. ${i.title}${i.variant?' | '+i.variant:''} | SL ${i.qty}${i.target?' | mong muốn '+cny(i.target):''}${i.link?'\n   '+i.link:''}`).join('\n')+`\nGiao về: ${w.name} – ${w.addr||''} ${w.phone||''}${o.note?'\nDặn: '+o.note:''}`}
A.ch_it=e=>{const o=S.orders.find(x=>x.id===e.dataset.o),i=o&&o.items[+e.dataset.i];if(!i)return;const f=e.dataset.f;
 if(['title','sku'].includes(f)){i[f]=e.value;if(f==='sku'){const p=S.products.find(x=>x.sku===e.value);if(p&&!i.link&&p.link)i.link=p.link}}else{const v=n2(e.value);if(v==null)delete i[f];else i[f]=f==='qty'?Math.max(1,Math.round(v)):v}refresh()};
A.ch_itb=e=>{const o=S.orders.find(x=>x.id===e.dataset.o);o.items[+e.dataset.i].bought=e.checked;refresh()};
A.it_del=e=>{const o=S.orders.find(x=>x.id===e.dataset.o);o.items.splice(+e.dataset.i,1);refresh()};
A.po_add=e=>{const o=S.orders.find(x=>x.id===e.dataset.id);o.items.push({id:uid(),title:'Sản phẩm mới',variant:'',sku:'',qty:1,price:null,target:null,link:''});refresh()};
A.po_send=e=>{const o=S.orders.find(x=>x.id===e.dataset.id);if(!o.items.length)return toast('PO chưa có dòng nào',true);setPO(o,1,'Gửi cho người mua');refresh();toast('Đã gửi PO cho người mua')};
A.po_st=e=>{const o=S.orders.find(x=>x.id===e.dataset.id),v=+e.dataset.v;if(v===7)o.recvAt=Date.now();setPO(o,v,v===2?uname(authUid)+' đang mua':'');refresh()};
A.po_del=e=>modal('Xoá PO','<p>Xoá hẳn PO này? Không hoàn tác được.</p>',()=>{S.orders=S.orders.filter(x=>x.id!==e.dataset.id);closeModal();save();location.hash='po'},'Xoá',{danger:true});
F.pohead=(d,f)=>{const o=S.orders.find(x=>x.id===f.dataset.id);Object.assign(o,{name:d.name??o.name,shop:d.shop,wh:d.wh,kind:d.kind,note:d.note});if(d.status!=null&&+d.status!==pst(o)){if(+d.status===7&&!o.recvAt)o.recvAt=Date.now();setPO(o,+d.status,'Quản trị đổi trạng thái')}refresh();toast('Đã lưu')};
F.pomsg=(d,f)=>{const o=S.orders.find(x=>x.id===f.dataset.id);(o.msgs=o.msgs||[]).push({by:authUid,text:d.t,t:Date.now()});['admin','mua','kho'].filter(r=>r!==role()).forEach(r=>notifyRole(r,`${uname(authUid)} nhắn ở ${o.code}: ${d.t}`,'po~'+o.id));refresh()};
A.po_bought=e=>{const o=S.orders.find(x=>x.id===e.dataset.id);const tot=+poCny(o).toFixed(2);
 modal('Đã mua xong '+o.code,`<p class="small mute">Tổng theo giá thực tế (hoặc mong muốn): ${cny(tot)}</p><label>Mã đơn 1688 / Taobao<input name="code" required value="${esc(o.buy1688||'')}"></label><div class="grid g2" style="gap:0 12px"><label>Tiền hàng thực trả (¥)<input name="paid" type="number" step="0.01" required value="${tot}"></label><label>Ship nội địa TQ (¥)<input name="ship" type="number" step="0.01" value="${o.cnShip??0}"></label></div><label>Ghi chú<input name="note"></label>`,d=>{
  o.buy1688=d.code;o.paidCny=+d.paid;o.cnShip=+d.ship;S.fund.push({id:uid(),cny:-(+d.paid+ +d.ship),rate:o.rate||S.settings.rate,note:'Mua '+o.code+' '+(o.name||''),orderId:o.id,t:Date.now(),by:authUid});
  o.items.forEach(i=>i.bought=true);setPO(o,3,d.note||'Đã đặt mua');closeModal();refresh();toast('Đã ghi nhận, trừ quỹ tệ '+cny(+d.paid+ +d.ship))},'Xác nhận')};
A.po_ship=e=>{const o=S.orders.find(x=>x.id===e.dataset.id);modal('Shop đã giao '+o.code,`<label>Mã vận đơn nội địa TQ (nhiều mã cách nhau dấu phẩy)<input name="t" required value="${esc(o.tracking||'')}"></label>`,d=>{o.tracking=d.t;setPO(o,4,'Vận đơn: '+d.t);closeModal();refresh()})};
A.po_inwh=e=>{const o=S.orders.find(x=>x.id===e.dataset.id);modal('Hàng về kho TQ '+o.code,`<label>Kho<select name="wh">${S.settings.wh.map(w=>`<option value="${w.id}" ${o.wh===w.id?'selected':''}>${esc(w.name)}</option>`).join('')}</select></label><div class="grid g2" style="gap:0 12px"><label>Cân nặng (kg)<input name="w" type="number" step="0.01" value="${o.weight??''}"></label><label>Số kiện<input name="pk" type="number" value="${o.packs??''}"></label></div><label>Tình trạng<input name="n" placeholder="VD: đủ kiện, nguyên vẹn"></label>`,d=>{o.wh=d.wh;o.weight=n2(d.w);o.packs=n2(d.pk);setPO(o,5,[whOf(d.wh).name,d.w?d.w+' kg':'',d.n].filter(Boolean).join(' · '));closeModal();refresh()})};
A.po_out=e=>{const o=S.orders.find(x=>x.id===e.dataset.id),w=whOf(o.wh),est=o.weight?Math.round(o.weight*(w.perKg||0)):'';
 modal('Xuất kho về VN '+o.code,`<div class="grid g2" style="gap:0 12px"><label>Cước TQ–VN (đ)<input name="v" type="number" value="${o.shipVN??est}"></label><label>Dự kiến về kho VN<input name="eta" type="date" value="${o.eta||ymd(Date.now()+5*864e5)}"></label></div>`,d=>{o.shipVN=n2(d.v);o.eta=d.eta;setPO(o,6,'Dự kiến về '+fd(d.eta));closeModal();refresh()})};
A.po_done=e=>{const o=S.orders.find(x=>x.id===e.dataset.id);const issues=o.items.map((i,k)=>({i,k,miss:Math.max(0,i.qty-(i.recv??i.qty)),bad:+i.bad||0})).filter(x=>x.miss||x.bad);
 modal('Hoàn tất kiểm đếm '+o.code,`${issues.length?`<p>Có <b>${issues.length}</b> dòng thiếu / lỗi – sẽ tạo khiếu nại xưởng:</p><ul>${issues.map(x=>`<li>${esc(x.i.title)} ${esc(x.i.variant||'')}: ${x.miss?'thiếu '+x.miss:''} ${x.bad?'lỗi '+x.bad:''}</li>`).join('')}</ul>`:'<p>Nhận đủ, không lỗi.</p>'}
 <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" name="sapo" style="width:18px;height:18px">Đã nhập kho trên Sapo</label>`,d=>{
  issues.forEach(x=>S.claims.push({id:uid(),poId:o.id,k:x.k,title:x.i.title+(x.i.variant?' – '+x.i.variant:''),miss:x.miss,bad:x.bad,amount:+((x.miss+x.bad)*unitCny(x.i)).toFixed(2),status:'Mới',shop:o.shop||'',created:Date.now(),by:authUid,note:''}));
  o.items.forEach(i=>{if(i.recv==null)i.recv=i.qty;const p=i.sku&&S.products.find(x=>x.sku===i.sku);if(p){p.stock=(+p.stock||0)+Math.max(0,(i.recv||0)-(+i.bad||0));p.lastIn=Date.now()}});
  o.sapoDone=!!d.sapo;if(!o.recvAt)o.recvAt=Date.now();setPO(o,10,`Kiểm đếm xong${issues.length?' · '+issues.length+' khiếu nại':''}${d.sapo?' · đã nhập Sapo':' · CHƯA nhập Sapo'}`);
  if(!d.sapo)notifyRole('kho',`Nhớ nhập kho trên Sapo cho ${o.code}`,'po~'+o.id);closeModal();refresh();toast('Đã hoàn tất kiểm đếm')},'Hoàn tất')};
A.po_cost=e=>{const o=S.orders.find(x=>x.id===e.dataset.id),rate=o.rate||S.settings.rate,tq=poQty(o),per=tq?(((+o.cnShip||0)*rate)+(+o.shipVN||0))/tq:0;let n=0;
 o.items.forEach(i=>{const p=i.sku&&S.products.find(x=>x.sku===i.sku);if(p){p.cost=Math.round(unitCny(i)*rate+per);n++}});refresh();toast(n?`Đã cập nhật giá vốn ${n} SKU`:'Các dòng chưa gắn SKU',!n)};
A.po_xls=e=>{const o=S.orders.find(x=>x.id===e.dataset.id);xlsxOut(o.code+'.xlsx',[['STT','SL cần mua','Đơn giá dự kiến','Đơn giá mong muốn','Đơn giá thực tế','Chênh lệch giá','Thành tiền','Phân loại mua','SKU','Link SP','Đã mua','Nhận','Lỗi'],
 ...o.items.map((i,k)=>[k+1,i.qty,i.price??'',i.target??'',i.actual??'',i.actual!=null&&i.price?+(i.price-i.actual).toFixed(2):'',+(unitCny(i)*i.qty).toFixed(2),[i.title,i.variant].filter(Boolean).join(' / '),i.sku||'',i.link||'',i.bought?'x':'',i.recv??'',i.bad??'']),['Tổng',poQty(o),'','','','',+poCny(o).toFixed(2)]],[5,10,12,14,13,12,12,48,14,60,7,7,7])};
A.po_open=e=>{const o=S.orders.find(x=>x.id===e.dataset.id);const items=o.items.map((i,k)=>({k,link:i.link,variant:[i.variant,i.title].filter(Boolean).join(' / '),qty:+i.qty,target:i.target??null,est:i.price??null,actual:i.actual??null}));
 const links=[...new Set(items.map(i=>i.link).filter(okLink))];
 if(document.documentElement.dataset.coobeExt==='1'){window.postMessage({type:'COOBE_BUY',order:{id:o.id,code:o.code,items}},location.origin);toast(`Đang mở ${links.length} link – xem khung Coobe ở góc phải mỗi trang`);return}
 modal('Mở link để mua',`<p class="small">Chưa có tiện ích Coobe trên trình duyệt này nên không có khung nhắc phân loại. Mở từng link:</p><div class="grid" style="gap:6px">${links.map((l,n)=>`<a class="btn s" href="${esc(l)}" target="_blank" rel="noopener">Link ${n+1} · ${offerId(l)} ↗</a>`).join('')}</div>`,null)};
window.addEventListener('message',ev=>{if(ev.source!==window||!ev.data||ev.data.type!=='COOBE_BUYRES'||!(isAdmin()||isBuyer()))return;
 const o=S.orders.find(x=>x.id===ev.data.orderId);if(!o)return;let n=0;
 (ev.data.results||[]).forEach(r=>{const i=o.items[r.k];if(!i)return;const v=n2(r.actual);if(v!=null&&i.actual!==v){i.actual=v;n++}if(r.bought&&!i.bought){i.bought=true;n++}});
 if(n){refresh();toast(`Nhận ${n} cập nhật từ tiện ích cho ${o.code}`)}window.postMessage({type:'COOBE_BUYRES_ACK',orderId:o.id},location.origin)});

/* ---------- người mua: hàng cần mua ---------- */
page('can-mua',{t:'Hàng cần mua',icon:'cart',group:'Nhập hàng',roles:['admin','mua'],badge:()=>S.orders.filter(o=>[1,2].includes(pst(o))).length,render(){
 const list=S.orders.filter(o=>[1,2].includes(pst(o))).sort((a,b)=>a.created-b.created),bal=sum(S.fund,f=>f.cny);
 return head('Hàng cần mua','Người mua',`<a class="chip ${bal<0?'b':'o'}" href="#quy-te" style="font-size:14px;padding:6px 12px;text-decoration:none">Quỹ tệ ${cny(bal)}</a>`)+
 (list.length?list.map(o=>`<section style="margin-bottom:24px"><div class="row" style="margin-bottom:8px"><h2 style="font-size:20px"><a href="#po~${o.id}">${o.code}</a> · ${esc(o.name||'')}</h2>${pchip(o)}<span class="grow small mute">${esc(o.shop||'')} · tạo ${fdt(o.created)}${o.note?' · Dặn: '+esc(o.note):''}</span>${pst(o)===1?`<button class="btn s" data-act="po_st" data-id="${o.id}" data-v="2">Nhận mua</button>`:''}<button class="btn s a" data-act="po_bought" data-id="${o.id}">Đã mua xong</button></div>${itemTable(o)}</section>`).join(''):'<div class="card empty">Không có PO nào chờ mua. PO mới sẽ hiện ở đây và có thông báo.</div>')}});

/* ---------- nhập file Excel kiểu của bạn thành PO ---------- */
const XCOLS=[['qty','SL cần mua',/sl|s[oố] l[uư][oợ]ng|qty/i],['est','Đơn giá dự kiến',/d[uự] ki[eế]n|gi[aá] shop/i],['target','Giá mong muốn',/mong mu[oố]n|m[uụ]c ti[eê]u/i],['actual','Giá thực tế',/th[uự]c t[eế]/i],['variant','Phân loại',/ph[aâ]n lo[aạ]i|t[eê]n|s[aả]n ph[aẩ]m/i],['sku','Mã SKU',/^sku|m[aã] sku/i],['link','Link',/link|url/i]];
let xi=null;
page('nhap-excel',{t:'Nhập PO từ Excel',icon:'file',group:'Nhập hàng',roles:['admin'],render(){
 const rows=xiRows(),use=rows.filter(r=>!xi.skip[r.r]);
 return head('Nhập PO từ file Excel','Nhập hàng')+`<div class="card" style="margin-bottom:16px"><p style="margin-top:0">Chọn file theo mẫu bạn đang dùng (SL cần mua, Đơn giá dự kiến, Đơn giá mong muốn, Đơn giá thực tế, Phân loại mua, Link SP). Dòng "Tổng", "tình trạng", dòng trống tự bỏ qua.</p><label>File<input type="file" accept=".xlsx,.xls,.csv" data-act="xifile"></label></div>`+
 (xi.g?`<div class="card" style="margin-bottom:16px"><div class="grid g4" style="gap:0 12px">${XCOLS.map(([k,l])=>`<label>${l}<select data-act="ximap" data-k="${k}"><option value="">—</option>${xi.g[xi.hr].map((h,i)=>`<option value="${i}" ${xi.m[k]===i?'selected':''}>${colName(i)} · ${esc(h.slice(0,22))}</option>`).join('')}</select></label>`).join('')}
  <label>Dòng thiếu link lấy link<select data-act="xifill"><option value="down" ${xi.fill==='down'?'selected':''}>dòng dưới gần nhất</option><option value="up" ${xi.fill==='up'?'selected':''}>dòng trên gần nhất</option><option value="none" ${xi.fill==='none'?'selected':''}>để trống</option></select></label>
  <label>Tên lô<input data-act="xiname" value="${esc(xi.name)}"></label><label>Loại hàng<select data-act="xikind"><option value="">—</option><option value="nang" ${xi.kind==='nang'?'selected':''}>Kho hàng nặng</option><option value="nhe" ${xi.kind==='nhe'?'selected':''}>Kho hàng nhẹ</option></select></label></div></div>
 <div class="card" style="padding:4px 10px"><div class="scroll"><table><thead><tr><th></th><th>Dòng</th><th class="right">SL</th><th class="right">Dự kiến</th><th class="right">Mong muốn</th><th class="right">Thực tế</th><th>Phân loại</th><th>SKU</th><th>Link</th></tr></thead><tbody>${rows.map(r=>`<tr style="${xi.skip[r.r]?'opacity:.4':''}"><td><input type="checkbox" data-act="xiskip" data-r="${r.r}" ${xi.skip[r.r]?'':'checked'} style="width:18px;height:18px" aria-label="Dòng ${r.r+1}"></td><td>${r.r+1}</td><td class="right"><b>${r.qty}</b></td><td class="right">${cny(r.est)}</td><td class="right">${cny(r.target)}</td><td class="right">${cny(r.actual)}</td><td>${esc(r.variant)}</td><td>${esc(r.sku||'')}</td><td class="small">${r.link?`<a href="${esc(r.link)}" target="_blank" rel="noopener">${offerId(r.link)||'link'}</a>${r.auto?' <span class="mute">(tự gán)</span>':''}`:'<span style="color:var(--bad)">thiếu</span>'}</td></tr>`).join('')||'<tr><td colspan="9" class="empty">Không đọc được dòng hàng nào – kiểm tra cột SL và Phân loại/Link.</td></tr>'}</tbody></table></div></div>
 <div class="sticky"><span>Dòng <b>${use.length}</b> · SP <b>${num(sum(use,r=>r.qty))}</b> · ${cny(sum(use,r=>r.qty*(r.target??r.est??0)))}</span><span class="grow"></span><button class="btn" data-act="xigo" data-v="0" ${use.length?'':'disabled'}>Tạo PO nháp</button><button class="btn a" data-act="xigo" data-v="1" ${use.length?'':'disabled'}>Tạo & gửi người mua</button></div>`:'')},after(){}});
xi={skip:{},fill:'down',name:'',kind:''};
function xiRows(){if(!xi.g)return[];const {g,hr,m}=xi,v=(r,k)=>m[k]!=null?r[m[k]]||'':'';const rows=[];
 for(let r=hr+1;r<g.length;r++){const row=g[r],qty=n2(v(row,'qty')),variant=v(row,'variant'),link=(String(v(row,'link')).match(/https?:\/\/[^\s"'<>]+/)||[''])[0].replace(/^http:/,'https:');if(!(qty>0)||(!variant&&!link))continue;
  rows.push({r,qty,est:n2(v(row,'est')),target:n2(v(row,'target')),actual:n2(v(row,'actual')),variant,sku:v(row,'sku'),link})}
 if(xi.fill!=='none'){const L=rows.map(x=>x.link);rows.forEach((x,n)=>{if(x.link)return;const rg=xi.fill==='down'?[...Array(rows.length-n-1).keys()].map(i=>n+1+i):[...Array(n).keys()].map(i=>n-1-i);for(const m2 of rg)if(L[m2]){x.link=L[m2];x.auto=true;break}})}return rows}
A.ch_xifile=async e=>{const f=e.files[0];if(!f)return;if(!window.XLSX)return toast('Đang tải thư viện Excel, thử lại sau vài giây',true);try{const g=readGrid(await f.arrayBuffer());let hr=g.findIndex(r=>r.some(x=>/link/i.test(x))&&r.some(x=>/sl|s[oố] l[uư][oợ]ng/i.test(x)));if(hr<0)hr=0;xi={g,hr,m:mapCols(g[hr],XCOLS),skip:{},fill:'down',name:f.name.replace(/\.[^.]+$/,''),kind:''};rerender()}catch(x){toast('Không đọc được file',true)}};
A.ch_ximap=e=>{if(e.value==='')delete xi.m[e.dataset.k];else xi.m[e.dataset.k]=+e.value;rerender()};
A.ch_xifill=e=>{xi.fill=e.value;rerender()};A.ch_xiname=e=>{xi.name=e.value};A.ch_xikind=e=>{xi.kind=e.value};
A.ch_xiskip=e=>{if(e.checked)delete xi.skip[e.dataset.r];else xi.skip[e.dataset.r]=1;rerender()};
A.xigo=e=>{const rows=xiRows().filter(r=>!xi.skip[r.r]);const o=newPO({name:xi.name||'Lô Excel',kind:xi.kind,site:siteOf(rows.find(r=>r.link)?.link),items:rows.map(r=>({id:uid(),title:r.variant||'Sản phẩm '+offerId(r.link),variant:'',sku:r.sku||'',qty:r.qty,price:r.est??r.target??null,target:r.target??null,...(r.actual!=null?{actual:r.actual}:{}),link:r.link}))});
 if(e.dataset.v==='1')setPO(o,1,'Nhập từ Excel');xi={skip:{},fill:'down',name:'',kind:''};refresh();toast(`Đã tạo ${o.code} (${rows.length} dòng)`);go('po~'+o.id)};

/* ---------- dán link → xem sản phẩm & phân loại ---------- */
let fetchNonce=null,fetchTimer=null,prod=null;
F.paste=(d,f)=>{const m=String(d.u||'').match(/https?:\/\/[^\s"'<>]+/);if(!m)return toast('Dán link sản phẩm 1688 / Taobao / Tmall',true);const url=m[0].replace(/^http:/,'https:');f.reset();
 if(document.documentElement.dataset.coobeExt==='1'){fetchNonce=uid();window.postMessage({type:'COOBE_FETCH',url,nonce:fetchNonce},location.origin);
  modal('Đang đọc sản phẩm…',`<div class="empty">Tiện ích đang mở trang ${esc(siteOf(url))} ở nền và đọc ảnh, giá, phân loại…<br><span class="small">Thường mất 3–10 giây.</span></div>`,null);
  clearTimeout(fetchTimer);fetchTimer=setTimeout(()=>{if(fetchNonce){fetchNonce=null;toast('Không đọc được tự động – nhập tay',true);showProduct({url,title:'',skus:[],manual:true})}},25000)}
 else showProduct({url,title:'',skus:[],manual:true})};
window.addEventListener('message',ev=>{if(ev.source!==window||!ev.data||ev.data.type!=='COOBE_PRODUCT')return;const ext=ev.data.nonce==='ext';if(!ext&&(!fetchNonce||ev.data.nonce!==fetchNonce))return;if(ext&&(!me()||role()==='mkt'))return;fetchNonce=null;clearTimeout(fetchTimer);
 const p=ev.data.product||{};if(p.error){toast(p.error,true)}showProduct(p)});
function showProduct(p){
 const ext=document.documentElement.dataset.coobeExt==='1';
 const skus=(p.skus&&p.skus.length?p.skus:[{name:'',price:p.price??null,stock:null,img:''}]).slice(0,300);
 prod={url:p.url,title:p.title||'',shop:p.shop||'',images:(p.images||[]).filter(x=>/^https:\/\//.test(x)).slice(0,8),price:p.price??null,ranges:p.ranges||[],skus:skus.map(s=>({name:s.name||'',price:s.price??p.price??null,stock:s.stock??null,img:/^https:\/\//.test(s.img||'')?s.img:'',qty:0,sku:''})),site:siteOf(p.url)};
 const drafts=S.orders.filter(o=>pst(o)===0),rate=S.settings.rate;
 const body=`<div class="pv"><div>${prod.images[0]?`<img class="main" id="pvmain" src="${esc(prod.images[0])}" alt="">`:`<div class="main thumb" style="width:100%;height:auto;aspect-ratio:1">${esc(prod.site)}</div>`}<div class="gal">${prod.images.map((x,i)=>`<img src="${esc(x)}" alt="" data-act="pvimg" class="${i?'':'on'}">`).join('')}</div></div>
 <div><a class="small" href="${esc(prod.url)}" target="_blank" rel="noopener">${esc(prod.site)} · ${offerId(prod.url)} ↗</a>
 <label style="margin-top:6px">Tên sản phẩm<input name="title" value="${esc(prod.title)}" required></label><div class="grid g2" style="gap:0 12px"><label>Shop / xưởng<input name="shop" value="${esc(prod.shop)}"></label><label>Giá mong muốn chung (¥)<input name="target" type="number" step="0.01" placeholder="để trống nếu chưa có"></label></div>
 ${prod.ranges.length?`<p class="small">Giá sỉ: ${prod.ranges.map(r=>`<b>${cny(r.price)}</b> từ ${r.min} sp`).join(' · ')}</p>`:''}
 ${p.manual?`<p class="small" style="color:var(--warn)">${ext?'Tiện ích chưa đọc được phân loại của trang này':'Chưa có tiện ích Coobe trên trình duyệt này nên không tự đọc được phân loại'} – nhập tay phân loại và giá bên dưới, bấm "+ Thêm phân loại" nếu nhiều loại.</p>`:''}
 <div class="row small mute" style="justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:6px"><span>Phân loại (${prod.skus.length})</span><span>Đơn giá · Tồn · Số lượng</span></div>
 <div id="skus">${skuRows()}</div><button type="button" class="btn s" data-act="pvadd" style="margin-top:8px">+ Thêm phân loại</button>
 <div class="row" style="margin-top:14px"><label style="margin:0" class="grow">Thêm vào<select name="po"><option value="new">PO nháp mới</option>${drafts.map(o=>`<option value="${o.id}" ${o.shop&&o.shop===prod.shop?'selected':''}>${o.code} · ${esc(o.name||o.shop||'')}</option>`).join('')}</select></label></div>
 <p class="small" id="pvsum"></p></div></div>`;
 modal('Sản phẩm',body,d=>{
  const rows=prod.skus.filter(s=>s.qty>0);if(!rows.length)return toast('Nhập số lượng ít nhất 1 phân loại',true);
  let o=d.po==='new'?newPO({name:(d.title||'').slice(0,40),shop:d.shop,site:prod.site}):S.orders.find(x=>x.id===d.po);
  rows.forEach(s=>o.items.push({id:uid(),title:d.title||'Sản phẩm',variant:s.name,sku:s.sku||'',qty:s.qty,price:s.price,target:n2(d.target)??null,link:prod.url,img:s.img||prod.images[0]||''}));
  rows.filter(s=>s.sku).forEach(s=>{const pr=S.products.find(x=>x.sku===s.sku);if(pr){if(!pr.link)pr.link=prod.url;if(!pr.variant)pr.variant=s.name}});
  closeModal();refresh();toast(`Đã thêm ${rows.length} phân loại vào ${o.code}`);go('po~'+o.id)},'Thêm vào PO',{wide:true,nofocus:true});
 pvsum()}
function skuRows(){return prod.skus.map((s,i)=>`<div class="sku">${s.img?`<img class="thumb" src="${esc(s.img)}" alt="">`:`<span class="thumb">${i+1}</span>`}<div><input value="${esc(s.name)}" data-act="pvname" data-i="${i}" placeholder="Tên phân loại" style="padding:5px 8px;font-size:14px" aria-label="Phân loại ${i+1}"><input value="${esc(s.sku)}" data-act="pvsku" data-i="${i}" list="skulist2" placeholder="Mã SKU Sapo (tuỳ chọn)" style="padding:4px 8px;font-size:13px;margin-top:4px" aria-label="SKU ${i+1}"></div>
 <div class="pr right small"><input type="number" step="0.01" value="${s.price??''}" data-act="pvprice" data-i="${i}" style="padding:5px 6px;font-size:14px;text-align:right" aria-label="Giá ${i+1}"><div class="mute">${s.stock!=null?'Còn '+num(s.stock):''}</div></div>
 <div class="step"><button type="button" data-act="pvq" data-i="${i}" data-v="-1" aria-label="Giảm">−</button><input type="number" min="0" value="${s.qty}" data-act="pvqty" data-i="${i}" aria-label="Số lượng ${i+1}"><button type="button" data-act="pvq" data-i="${i}" data-v="1" aria-label="Tăng">+</button></div></div>`).join('')+`<datalist id="skulist2">${S.products.slice(0,800).map(p=>`<option value="${esc(p.sku)}">${esc(p.name||'')}</option>`).join('')}</datalist>`}
function pvsum(){const r=prod.skus.filter(s=>s.qty>0),q=sum(r,s=>s.qty),t=sum(r,s=>s.qty*(s.price||0));const el=$('#pvsum');if(el)el.innerHTML=`Đã chọn <b>${r.length}</b> phân loại · <b>${num(q)}</b> sp · <b>${cny(t)}</b> ≈ ${vnd(t*S.settings.rate)}`}
A.pvq=e=>{const s=prod.skus[+e.dataset.i];s.qty=Math.max(0,(s.qty||0)+ +e.dataset.v);const inp=document.querySelector(`[data-act=pvqty][data-i="${e.dataset.i}"]`);if(inp)inp.value=s.qty;pvsum()};
A.ch_pvqty=e=>{prod.skus[+e.dataset.i].qty=Math.max(0,parseInt(e.value)||0);pvsum()};
A.ch_pvname=e=>{prod.skus[+e.dataset.i].name=e.value};A.ch_pvsku=e=>{prod.skus[+e.dataset.i].sku=e.value};A.ch_pvprice=e=>{prod.skus[+e.dataset.i].price=n2(e.value);pvsum()};
A.pvadd=()=>{prod.skus.push({name:'',price:prod.price,stock:null,img:'',qty:1,sku:''});$('#skus').innerHTML=skuRows();pvsum()};
A.pvimg=e=>{$('#pvmain')&&($('#pvmain').src=e.getAttribute('src'));document.querySelectorAll('.gal img').forEach(x=>x.classList.toggle('on',x===e))};
document.addEventListener('input',ev=>{const e=ev.target;if(e.dataset&&e.dataset.act==='pvqty'&&prod){prod.skus[+e.dataset.i].qty=Math.max(0,parseInt(e.value)||0);pvsum()}});

/* ---------- khiếu nại xưởng ---------- */
const CST=['Mới','Đã báo xưởng','Xưởng gửi bù','Xưởng hoàn tiền','Đóng'];
page('khieu-nai',{t:'Khiếu nại xưởng',icon:'alert',group:'Nhập hàng',roles:['admin','kho','mua'],badge:()=>S.claims.filter(c=>c.status==='Mới').length,render(){
 const list=[...S.claims].sort((a,b)=>(a.status==='Đóng')-(b.status==='Đóng')||b.created-a.created);
 return head('Khiếu nại xưởng','Nhập hàng',`<button class="btn" data-act="cl_new">${svg('plus')}Tạo khiếu nại</button>`)+`<p class="small mute">Tự tạo khi kiểm đếm có hàng thiếu / lỗi. Người mua báo xưởng trên 1688 rồi cập nhật kết quả ở đây.</p>
 <div class="card" style="padding:4px 10px">${list.length?`<div class="scroll"><table class="stack"><thead><tr><th>PO</th><th>Hàng</th><th class="right">Thiếu / lỗi</th><th class="right">Giá trị</th><th>Xưởng</th><th>Trạng thái</th><th>Ghi chú</th></tr></thead><tbody>${list.map(c=>{const o=S.orders.find(x=>x.id===c.poId);return `<tr><td>${o?`<a href="#po~${o.id}">${o.code}</a>`:'—'}<div class="small mute">${fd(c.created)}</div></td><td>${esc(c.title)}</td><td class="right">${c.miss||0} / ${c.bad||0}</td><td class="right num">${cny(c.amount)}</td><td class="small">${esc(c.shop||'')}</td>
 <td><select data-act="clst" data-id="${c.id}" style="padding:5px 8px;font-size:14px" aria-label="Trạng thái">${CST.map(s=>`<option ${c.status===s?'selected':''}>${s}</option>`).join('')}</select></td><td><input value="${esc(c.note||'')}" data-act="clnote" data-id="${c.id}" style="padding:5px 8px;font-size:14px;min-width:160px" placeholder="Kết quả với xưởng" aria-label="Ghi chú"></td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Chưa có khiếu nại.</div>'}</div>`}});
A.ch_clst=e=>{const c=S.claims.find(x=>x.id===e.dataset.id);c.status=e.value;refresh()};
A.ch_clnote=e=>{const c=S.claims.find(x=>x.id===e.dataset.id);c.note=e.value;save()};
A.cl_new=()=>modal('Tạo khiếu nại xưởng',`<label>PO<select name="po">${S.orders.filter(o=>pst(o)>=3&&pst(o)<11).map(o=>`<option value="${o.id}">${o.code} · ${esc(o.name||'')}</option>`).join('')}</select></label><label>Hàng / phân loại<input name="t" required></label><div class="grid g3" style="gap:0 12px"><label>Thiếu<input name="m" type="number" value="0"></label><label>Lỗi / sai mẫu<input name="b" type="number" value="0"></label><label>Giá trị (¥)<input name="a" type="number" step="0.01"></label></div><label>Ghi chú<input name="n"></label>`,d=>{const o=S.orders.find(x=>x.id===d.po);S.claims.push({id:uid(),poId:d.po,title:d.t,miss:n2(d.m)||0,bad:n2(d.b)||0,amount:n2(d.a),status:'Mới',shop:o?.shop||'',created:Date.now(),by:authUid,note:d.n});closeModal();refresh()});

/* ---------- hàng tồn lâu ---------- */
page('ton-lau',{t:'Hàng tồn lâu',icon:'clock',group:'Nhập hàng',roles:['admin','kho','mkt'],render(){
 const list=S.products.filter(p=>fc(p).dead).sort((a,b)=>(b.stock*(b.cost||0))-(a.stock*(a.cost||0)));
 return head('Hàng tồn lâu (dead stock)','Nhập hàng',`<button class="btn" data-act="dead_xls">Xuất Excel</button>${isAdmin()||role()==='kho'?`<button class="btn a" data-act="dead_task" ${list.length?'':'disabled'}>Gửi team Marketing lên phương án xả</button>`:''}`)+
 `<div class="grid g3" style="margin-bottom:16px">${kpi('SKU tồn lâu',list.length,`≥ ${S.settings.deadDays} ngày hoặc 14–30 ngày không bán`,'',true)}${kpi('Số lượng',num(sum(list,p=>p.stock)),'sản phẩm')}${kpi('Vốn đang nằm',vnd(sum(list,p=>(p.stock||0)*(p.cost||0))),'theo giá vốn')}</div>
 <div class="card" style="padding:4px 10px">${list.length?`<div class="scroll"><table><thead><tr><th>SKU</th><th>Tên</th><th class="right">Tồn</th><th class="right">Bán 30 ngày</th><th class="right">Số ngày tồn</th><th class="right">Vốn nằm</th></tr></thead><tbody>${list.map(p=>`<tr><td><b>${esc(p.sku)}</b></td><td>${esc(p.name||'')}</td><td class="right">${num(p.stock)}</td><td class="right">${num(p.sold30)}</td><td class="right">${p.age!=null?p.age:'—'}</td><td class="right num">${vnd((p.stock||0)*(p.cost||0))}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Không có hàng tồn lâu. Cần dữ liệu tồn kho và bán hàng từ Sapo để tính.</div>'}</div>`}});
A.dead_xls=()=>xlsxOut('hang-ton-lau.xlsx',[['SKU','Tên','Tồn','Bán 30 ngày','Số ngày tồn','Giá vốn','Vốn nằm'],...S.products.filter(p=>fc(p).dead).map(p=>[p.sku,p.name,p.stock,p.sold30,p.age??'',p.cost??'',(p.stock||0)*(p.cost||0)])],[14,40,8,10,10,10,12]);
A.dead_task=()=>{const list=S.products.filter(p=>fc(p).dead);S.tasks.push({id:uid(),title:`Lên phương án xả kho ${list.length} SKU tồn lâu (${fd(Date.now())})`,group:'Marketing',assignee:staffList().find(u=>u.role==='mkt')?.id||'',due:ymd(Date.now()+3*864e5),status:'todo',note:list.slice(0,40).map(p=>`${p.sku} · ${p.name||''} · tồn ${p.stock}`).join('\n'),created:Date.now(),by:authUid});notifyRole('mkt',`Có ${list.length} SKU tồn lâu cần phương án xả kho`,'viec');refresh();toast('Đã giao việc cho team Marketing')};

/* ---------- quỹ tệ ---------- */
page('quy-te',{t:'Quỹ tệ',icon:'yuan',group:'Nhập hàng',roles:['admin','mua'],render(){
 const L=[...S.fund].sort((a,b)=>b.t-a.t),bal=sum(S.fund,f=>f.cny),ins=S.fund.filter(f=>f.cny>0),inS=sum(ins,f=>f.cny),avg=inS?sum(ins,f=>f.cny*(f.rate||S.settings.rate))/inS:S.settings.rate;
 return head('Quỹ tệ của người mua','Nhập hàng',`${isAdmin()?`<button class="btn a" data-act="fund" data-v="in">Chuyển tệ</button>`:''}<button class="btn" data-act="fund" data-v="out">Ghi khoản chi</button>`)+
 `<div class="grid g3" style="margin-bottom:16px">${kpi('Người mua đang giữ',cny(bal),'≈ '+vnd(bal*avg),'',true)}${kpi('Đã chuyển',cny(inS),'tỷ giá mua TB '+Math.round(avg).toLocaleString('vi-VN')+'đ')}${kpi('Đã chi',cny(-sum(S.fund.filter(f=>f.cny<0),f=>f.cny)),'mua hàng + phí')}</div>
 <div class="card" style="padding:4px 10px">${L.length?`<table class="stack"><thead><tr><th>Ngày</th><th>Nội dung</th><th class="right">Số tệ</th><th class="right">Tỷ giá</th><th>Người ghi</th></tr></thead><tbody>${L.map(f=>{const o=f.orderId&&S.orders.find(x=>x.id===f.orderId);return `<tr><td>${fdt(f.t)}</td><td>${esc(f.note)} ${o?`<a href="#po~${o.id}">${o.code}</a>`:''}</td><td class="right num" style="color:${f.cny>0?'var(--ok)':'var(--bad)'}">${f.cny>0?'+':''}${cny(f.cny)}</td><td class="right">${f.rate?f.rate.toLocaleString('vi-VN'):''}</td><td class="small">${esc(uname(f.by))}</td></tr>`}).join('')}</tbody></table>`:'<div class="empty">Chưa có giao dịch.</div>'}</div>`}});
A.fund=e=>{const inn=e.dataset.v==='in';modal(inn?'Chuyển tệ cho người mua':'Ghi khoản chi',`<div class="grid g2" style="gap:0 12px"><label>Số tệ (¥)<input name="c" type="number" step="0.01" min="0.01" required></label>${inn?`<label>Tỷ giá mua (đ/¥)<input name="r" type="number" value="${S.settings.rate}"></label>`:''}</div><label>Nội dung<input name="n" required value="${inn?'Chuyển quỹ tệ':''}"></label>`,d=>{S.fund.push({id:uid(),cny:inn?+d.c:-d.c,rate:inn?+d.r:S.settings.rate,note:d.n,t:Date.now(),by:authUid});if(inn)notifyRole('mua','Quỹ tệ được cộng '+cny(+d.c),'quy-te');closeModal();refresh()})};

/* ---------- xưởng / nhà cung cấp ---------- */
page('xuong',{t:'Xưởng & lead time',icon:'store',group:'Nhập hàng',roles:['admin'],render(){
 const m={};S.orders.filter(o=>pst(o)!==11).forEach(o=>{const k=o.shop||'(chưa ghi xưởng)';const x=m[k]=m[k]||{k,po:0,val:0,lead:[],claims:0,qty:0};x.po++;x.val+=poCny(o);x.qty+=poQty(o);if(o.recvAt)x.lead.push(daysBetween(o.created,o.recvAt))});
 S.claims.forEach(c=>{const k=c.shop||'(chưa ghi xưởng)';if(m[k])m[k].claims+=(c.miss||0)+(c.bad||0)});
 const list=Object.values(m).sort((a,b)=>b.val-a.val);
 return head('Xưởng & thời gian hàng về','Nhập hàng')+`<div class="card" style="padding:4px 10px">${list.length?`<table class="stack"><thead><tr><th>Xưởng / shop</th><th class="right">Số PO</th><th class="right">Giá trị</th><th class="right">Lead time TB</th><th class="right">Tỷ lệ thiếu/lỗi</th></tr></thead><tbody>${list.map(x=>`<tr><td><b>${esc(x.k)}</b></td><td class="right">${x.po}</td><td class="right num">${cny(x.val)}</td><td class="right">${x.lead.length?Math.round(sum(x.lead,v=>v)/x.lead.length)+' ngày':'—'}</td><td class="right">${x.qty?(x.claims/x.qty*100).toFixed(1)+'%':'—'}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">Chưa có dữ liệu PO.</div>'}</div>`}});

/* báo cho tiện ích biết trang đã sẵn sàng (nhận giá thực tế, sản phẩm gửi từ nút nổi) */
let readyFor=null;setInterval(()=>{if(me()&&roleNow&&roleNow!=='none'&&$('#shell')&&readyFor!==authUid){readyFor=authUid;window.postMessage({type:'COOBE_PAGE_READY'},location.origin)}if(!authUid)readyFor=null},700);
