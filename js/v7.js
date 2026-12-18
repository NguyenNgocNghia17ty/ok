/* =========================================================
   Coobe Store v7 – Kế hoạch nhập hàng gộp theo sản phẩm (chọn 1 lần, gửi 1 đợt, xuất 1 file có ảnh),
   màn hình mua hàng cho Huyền theo sản phẩm, trợ lý chatbot AI (kiến thức cửa hàng cho Sapo Chat OmniAI)
   ========================================================= */
(()=>{const st=document.createElement('style');st.textContent=`
.npg{background:var(--card);border:1px solid var(--line);border-radius:8px;margin-bottom:12px;overflow:hidden}
.npg>header{display:flex;gap:12px;align-items:center;padding:10px 14px;background:var(--soft);flex-wrap:wrap}
.npg>header img,.npg>header .noimg{width:56px;height:56px;border-radius:8px;object-fit:cover;background:#fff;flex:none;display:grid;place-items:center;color:var(--mute);font-size:11px}
.npg>header .pn{font-weight:700;font-size:15px}.npg table td,.npg table th{padding:7px 10px}.npg table input.ti{width:80px}
.npg.sel{border-color:var(--brand);box-shadow:0 0 0 1px var(--brand)}
.npbar{position:sticky;bottom:10px;z-index:6;background:var(--card);border:1px solid var(--brand);border-radius:10px;padding:10px 14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;box-shadow:0 8px 30px #0002;margin-top:12px}
.bprog{height:8px;background:var(--soft);border-radius:99px;overflow:hidden;min-width:120px}.bprog i{display:block;height:100%;background:var(--ok)}
.bvar{display:grid;grid-template-columns:minmax(0,1fr) 70px 90px 100px 60px;gap:10px;align-items:center;padding:7px 14px;border-top:1px solid var(--line)}
.bvar.done{background:light-dark(#effbf5,#11301d)}.bvar .q{font-size:20px;font-weight:800;color:var(--acc);text-align:center}
@media(max-width:700px){.bvar{grid-template-columns:minmax(0,1fr) 54px 80px 40px}.bvar .tg{display:none}}
.kb{white-space:pre-wrap;font-family:ui-monospace,Consolas,monospace;font-size:12.5px;background:var(--soft);border-radius:8px;padding:12px;max-height:420px;overflow:auto}
`;document.head.appendChild(st)})();

/* ---------- gom phân loại theo sản phẩm ---------- */
let NP=(()=>{try{return Object.assign({sel:{},tgt:{}},local.np||{})}catch(e){return {sel:{},tgt:{}}}})();
const npSave=()=>{local.np=NP;saveLocal()};
function pGroups(){const bySku={};SP('prods').forEach(v=>{if(v.sku)bySku[v.sku]=v});const g={};
 S.products.filter(p=>!p.inactive).forEach(p=>{const v=bySku[p.sku],k=v?(v.st+'_'+v.pid):'x_'+p.sku,G=g[k]=g[k]||{k,name:v?v.name:(p.name||p.sku),img:'',link:'',supplier:'',items:[]};
  G.items.push({p,v,f:fc(p),vt:v?(v.vt||'Mặc định'):(p.variant||'')});if(!G.img)G.img=(v&&v.img)||p.img||'';if(!G.link&&okLink(p.link))G.link=p.link;if(!G.supplier&&p.supplier)G.supplier=p.supplier});
 return Object.values(g).map(G=>{G.need=sum(G.items,x=>x.f.need||0);G.worst=G.items.some(x=>x.f.st==='het')?0:G.items.some(x=>x.f.st==='can')?1:G.items.some(x=>x.f.st==='sap')?2:3;G.d=sum(G.items,x=>x.f.d);G.selN=G.items.filter(x=>NP.sel[x.p.sku]).length;return G})}
const npQty=p=>NP.sel[p.sku];
let npTab='can',npQ='',npLim=40,npSort='urg';

/* ---------- KẾ HOẠCH NHẬP HÀNG (người cần mua) ---------- */
page('nhap',{t:'Kế hoạch nhập hàng',icon:'cart',group:'Nhập hàng',roles:['admin'],badge:()=>pGroups().filter(G=>G.worst<=1).length,render(){
 const all=pGroups(),q=npQ.trim().toLowerCase();
 const T={can:['Cần nhập',G=>G.worst<=1],sap:['Sắp cần',G=>G.worst===2],sel:['Đã chọn',G=>G.selN>0],all:['Tất cả',()=>true]};
 let L=all.filter(T[npTab][1]).filter(G=>!q||(G.name+' '+G.items.map(x=>x.p.sku+' '+x.vt).join(' ')).toLowerCase().includes(q));
 L.sort(npSort==='need'?(a,b)=>b.need-a.need:npSort==='sale'?(a,b)=>b.d-a.d:npSort==='name'?(a,b)=>a.name.localeCompare(b.name,'vi'):(a,b)=>a.worst-b.worst||b.need-a.need);
 const sel=all.flatMap(G=>G.items.filter(x=>NP.sel[x.p.sku]).map(x=>({G,x}))),selQ=sum(sel,s=>NP.sel[s.x.p.sku]),selC=sum(sel,s=>NP.sel[s.x.p.sku]*(NP.tgt[s.x.p.sku]??s.x.p.target??0)),selG=new Set(sel.map(s=>s.G.k)).size;
 const noLink=[...new Set(sel.filter(s=>!s.G.link).map(s=>s.G.k))].length;
 return head('Kế hoạch nhập hàng','Nhập hàng Trung Quốc · chọn hàng cần nhập theo sản phẩm, gửi Huyền 1 đợt',`<button class="btn" data-act="np_xls" data-v="need">${svg('down')}Xuất tất cả hàng cần nhập</button>`)+
 `<div class="grid g4" style="margin-bottom:14px">${kpi('Sản phẩm cần nhập',all.filter(G=>G.worst<=1).length,num(sum(all.filter(G=>G.worst<=1),G=>G.items.filter(x=>['het','can'].includes(x.f.st)).length))+' phân loại','',true)}${kpi('Hết hàng đang bán',all.filter(G=>G.worst===0).length,'sản phẩm có phân loại hết')}${kpi('Sắp cần',all.filter(G=>G.worst===2).length,'trong 7 ngày tới')}${kpi('Đã chọn',selG+' SP',num(sel.length)+' phân loại · '+num(selQ)+' cái')}</div>
 ${tabs(npTab,Object.entries(T).map(([k,[l,f]])=>[k,l,all.filter(f).length]),'np_tab')}
 <div class="card" style="border-radius:0 0 8px 8px;margin-bottom:12px"><div class="row"><input placeholder="Tìm tên sản phẩm, phân loại, SKU…" value="${esc(npQ)}" data-act="npq" style="flex:1 1 260px;max-width:420px" aria-label="Tìm"><select data-act="npsort" style="width:auto">${[['urg','Gấp nhất trước'],['need','Gợi ý nhập nhiều nhất'],['sale','Bán chạy nhất'],['name','Tên A → Z']].map(([v,l])=>`<option value="${v}" ${npSort===v?'selected':''}>${l}</option>`).join('')}</select>
 <button class="btn s a" data-act="np_pickall">✓ Chọn tất cả phân loại cần nhập theo gợi ý</button>${sel.length?'<button class="btn s g" data-act="np_clear">Bỏ chọn hết</button>':''}</div>
 <p class="small mute" style="margin:8px 0 0">Tick phân loại cần nhập, sửa số lượng nếu muốn. Gợi ý nhập = tốc độ bán × (thời gian hàng về + ${S.settings.coverDays} ngày bán + ${S.settings.safetyDays} ngày an toàn) − tồn − đang về. Gắn link 1688 một lần cho cả sản phẩm.</p></div>
 ${L.slice(0,npLim).map(G=>npCard(G)).join('')||'<div class="card empty">Không có sản phẩm nào ở mục này.</div>'}
 ${L.length>npLim?`<div class="row" style="justify-content:center;padding:10px"><button class="btn" data-act="np_more">Xem thêm ${L.length-npLim} sản phẩm</button></div>`:''}
 ${sel.length?`<div class="npbar"><b>Đã chọn ${selG} sản phẩm · ${num(sel.length)} phân loại · ${num(selQ)} cái</b><span class="small mute">ước ${cny(selC)} ≈ ${vnd(selC*S.settings.rate)}${noLink?` · <span style="color:var(--bad)">${noLink} SP chưa có link 1688</span>`:''}</span><span class="grow"></span><button class="btn" data-act="np_xls" data-v="sel">${svg('down')}Xuất Excel đã chọn</button><button class="btn a" data-act="np_send">Gửi Huyền mua (1 đợt)</button></div>`:''}`}});
function npCard(G){const S1=G.items.sort((a,b)=>String(a.vt).localeCompare(String(b.vt),'vi',{numeric:true}));
 return `<section class="npg ${G.selN?'sel':''}"><header>${G.img?`<img src="${esc(G.img)}" alt="" loading="lazy">`:'<div class="noimg">Coobe</div>'}<div class="grow"><div class="pn">${esc(G.name)}</div><div class="small mute">${G.items.length} phân loại · bán ${G.d.toFixed(1)}/ngày · gợi ý nhập ${num(G.need)}${G.supplier?' · xưởng '+esc(G.supplier):''}</div></div>
 ${G.link?`<a class="btn s" href="${esc(G.link)}" target="_blank" rel="noopener">Link 1688 ↗</a>`:''}<button class="btn s ${G.link?'g':''}" data-act="np_link" data-k="${esc(G.k)}">${G.link?'✎':'+ Gắn link 1688'}</button>
 <button class="btn s" data-act="np_gall" data-k="${esc(G.k)}">${G.selN===G.items.length?'Bỏ chọn SP':'Chọn cả SP'}</button></header>
 <div class="scroll"><table><thead><tr><th style="width:30px"></th><th>Phân loại</th><th>SKU</th><th class="right">Tồn</th><th class="right">Bán 7/30</th><th class="right">/ngày</th><th class="right">Còn đủ</th><th class="right">Đang về</th><th class="right">Gợi ý</th><th class="right">SL nhập</th><th class="right">Giá mong muốn ¥</th><th>Trạng thái</th></tr></thead><tbody>
 ${S1.map(({p,f,vt})=>{const on=NP.sel[p.sku]!=null;return `<tr><td><input type="checkbox" class="cb" data-act="np_chk" data-v="${esc(p.sku)}" ${on?'checked':''} aria-label="Chọn ${esc(vt)}"></td><td><b>${esc(vt)}</b></td><td class="small">${esc(p.sku)}</td><td class="right">${num(+p.stock||0)}</td><td class="right small">${num(p.sold7||0)} / ${num(p.sold30||0)}</td><td class="right">${f.d.toFixed(1)}</td><td class="right">${f.left===Infinity?'—':Math.floor(f.left)+' ngày'}</td><td class="right">${f.oo||'—'}</td><td class="right" style="color:var(--brand);font-weight:700">${num(f.need)}</td>
 <td class="right">${on?`<input class="ti" type="number" min="1" value="${NP.sel[p.sku]}" data-act="np_qty" data-v="${esc(p.sku)}" aria-label="Số lượng ${esc(vt)}">`:''}</td><td class="right">${on?`<input class="ti" type="number" min="0" step="0.01" value="${NP.tgt[p.sku]??p.target??''}" data-act="np_tgt" data-v="${esc(p.sku)}" aria-label="Giá mong muốn ${esc(vt)}">`:(p.target?cny(p.target):'')}</td><td><span class="chip ${FST[f.st][1]}">${FST[f.st][0]}</span></td></tr>`}).join('')}</tbody></table></div></section>`}
A.np_tab=e=>{npTab=e.dataset.v;npLim=40;rerender()};A.ch_npq=e=>{npQ=e.value;npLim=40;rerender()};A.ch_npsort=e=>{npSort=e.value;rerender()};A.np_more=()=>{npLim+=60;rerender()};
A.ch_np_chk=e=>{const sku=e.dataset.v,p=S.products.find(x=>x.sku===sku);if(e.checked)NP.sel[sku]=Math.max(1,fc(p).need||1);else delete NP.sel[sku];npSave();rerender()};
A.ch_np_qty=e=>{NP.sel[e.dataset.v]=Math.max(1,Math.round(+e.value||1));npSave();rerender()};
A.ch_np_tgt=e=>{const v=n2(e.value);if(v==null)delete NP.tgt[e.dataset.v];else NP.tgt[e.dataset.v]=v;npSave()};
A.np_gall=e=>{const G=pGroups().find(x=>x.k===e.dataset.k);if(!G)return;const allOn=G.items.every(x=>NP.sel[x.p.sku]!=null);G.items.forEach(x=>{if(allOn)delete NP.sel[x.p.sku];else if(NP.sel[x.p.sku]==null)NP.sel[x.p.sku]=Math.max(1,x.f.need||1)});npSave();rerender()};
A.np_pickall=()=>{let n=0;pGroups().forEach(G=>G.items.forEach(x=>{if(['het','can'].includes(x.f.st)&&x.f.need>0&&NP.sel[x.p.sku]==null){NP.sel[x.p.sku]=x.f.need;n++}}));npSave();npTab='sel';rerender();toast(n?`Đã chọn ${n} phân loại theo gợi ý`:'Không có phân loại nào cần nhập thêm')};
A.np_clear=()=>{NP={sel:{},tgt:NP.tgt};npSave();rerender()};
A.np_link=e=>{const G=pGroups().find(x=>x.k===e.dataset.k);if(!G)return;
 modal('Link 1688 / Taobao cho '+G.name,`<label>Link sản phẩm (áp cho cả ${G.items.length} phân loại)<input name="l" type="url" value="${esc(G.link)}" placeholder="https://detail.1688.com/offer/….html" required></label><label>Xưởng / shop (tuỳ chọn)<input name="s" value="${esc(G.supplier)}"></label>`,d=>{
  if(!okLink(d.l))return toast('Link phải bắt đầu bằng https://',true);G.items.forEach(x=>{x.p.link=d.l;if(d.s)x.p.supplier=d.s});closeModal();refresh();toast('Đã gắn link cho '+G.items.length+' phân loại')},'Lưu')};
A.np_send=()=>{const gs=pGroups(),items=[];gs.forEach(G=>G.items.filter(x=>NP.sel[x.p.sku]!=null).forEach(x=>items.push({id:uid(),sku:x.p.sku,title:G.name,variant:x.vt,qty:NP.sel[x.p.sku],price:x.p.target??null,target:NP.tgt[x.p.sku]??x.p.target??null,link:G.link||x.p.link||'',img:G.img||'',grp:G.k})));
 if(!items.length)return;const nG=new Set(items.map(i=>i.grp)).size;
 modal('Gửi Huyền mua',`<p><b>${nG} sản phẩm · ${items.length} phân loại · ${num(sum(items,i=>i.qty))} cái</b> sẽ gộp thành <b>1 đơn nhập</b>, Huyền nhận thông báo ngay.</p><label>Tên đợt<input name="n" value="Đợt nhập ${fd(today()).slice(0,5)} (${nG} SP)"></label><label>Dặn Huyền<textarea name="note" rows="2" placeholder="VD: ưu tiên mua trước các mẫu hết hàng, xin thêm ảnh thật…"></textarea></label><label>Kho nhận<select name="wh">${S.settings.wh.map(w=>`<option value="${w.id}">${esc(w.name)}</option>`).join('')}</select></label>`,d=>{
  const o=newPO({name:d.n,note:d.note,wh:d.wh,items,shop:''});setPO(o,1,'Gửi Huyền mua');notifyRole('mua',`Đợt nhập mới: ${d.n} – ${items.length} phân loại`,'can-mua');NP={sel:{},tgt:NP.tgt};npSave();closeModal();refresh();toast('Đã gửi Huyền');location.hash='po~'+o.id},'Gửi Huyền')};

/* ---------- Excel danh sách mua: gộp theo sản phẩm, có ảnh, link ---------- */
const thumbUrl=u=>!u?'':/bizweb\.dktcdn\.net\/(?!thumb)/.test(u)?u.replace('bizweb.dktcdn.net/','bizweb.dktcdn.net/thumb/small/'):u;
async function imgB64(u){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),6000);const r=await fetch(thumbUrl(u),{mode:'cors',signal:c.signal});clearTimeout(t);if(!r.ok)return null;const b=await r.blob();if(!/image\/(png|jpe?g)/.test(b.type))return null;
 return await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res({base64:fr.result,extension:/png/.test(b.type)?'png':'jpeg'});fr.onerror=()=>res(null);fr.readAsDataURL(b)})}catch(e){return null}}
async function buyXlsx(name,title,groups,opt={}){
 if(!groups.length)return toast('Không có hàng để xuất',true);toast('Đang tạo file Excel (kèm ảnh)…');
 try{await loadXL()}catch(e){return toast('Không tải được thư viện Excel',true)}
 const wb=new ExcelJS.Workbook(),ws=wb.addWorksheet('Danh sách mua',{views:[{state:'frozen',ySplit:3}],pageSetup:{orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,paperSize:9}});
 const H=['STT','Ảnh','Sản phẩm / Phân loại','SKU','Tồn','Bán 30n','SL cần mua','Giá mong muốn ¥','Thành tiền ¥','Link 1688','Đã mua','Giá thực tế ¥','Ghi chú'],W=[6,11,46,24,7,8,10,12,12,30,8,12,24],nc=H.length;
 const B={style:'thin',color:{argb:'FFD9DEE5'}},bd={top:B,left:B,bottom:B,right:B};
 ws.mergeCells(1,1,1,nc);const c1=ws.getCell(1,1);c1.value='COOBE STORE · '+title.toUpperCase();c1.font={bold:true,size:15,color:{argb:'FF182537'}};ws.getRow(1).height=28;
 const nV=sum(groups,G=>G.items.length),nQ=sum(groups,G=>sum(G.items,i=>i.qty)),nC=sum(groups,G=>sum(G.items,i=>i.qty*(i.target||0)));
 ws.mergeCells(2,1,2,nc);ws.getCell(2,1).value=`${groups.length} sản phẩm · ${nV} phân loại · ${nQ} cái · ước ¥${nC.toFixed(2)} · xuất lúc ${fdt(Date.now())}`;ws.getCell(2,1).font={italic:true,size:10,color:{argb:'FF6B7480'}};
 const hr=ws.getRow(3);H.forEach((h,i)=>{const c=hr.getCell(i+1);c.value=h;c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF0088FF'}};c.alignment={vertical:'middle',horizontal:'center',wrapText:true};c.border=bd});hr.height=30;
 W.forEach((w,i)=>ws.getColumn(i+1).width=w);
 const imgs=await Promise.all(groups.slice(0,250).map(G=>G.img?imgB64(G.img):null));
 let r=4;groups.forEach((G,gi)=>{
  const row=ws.getRow(r);row.values=[gi+1,'',G.name+(G.items.length>1?`  (${G.items.length} phân loại)`:''),'','','',sum(G.items,i=>i.qty),'',+sum(G.items,i=>i.qty*(i.target||0)).toFixed(2),G.link?{text:'Mở link 1688',hyperlink:G.link}:'Chưa có link','','',G.note||''];
  row.height=60;row.eachCell({includeEmpty:true},(c,j)=>{c.border=bd;c.font={bold:true,size:11,color:j===10&&G.link?{argb:'FF0088FF'}:undefined,underline:j===10&&!!G.link};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFEEF7FF'}};c.alignment={vertical:'middle',wrapText:true,horizontal:[1,5,6,7,8,9,11,12].includes(j)?'center':'left'}});
  if(imgs[gi]){const id=wb.addImage(imgs[gi]);ws.addImage(id,{tl:{col:1.08,row:r-1+0.06},ext:{width:72,height:72},editAs:'oneCell'})}else if(G.img)row.getCell(2).value={text:'Xem ảnh',hyperlink:G.img};
  r++;
  G.items.forEach(i=>{const rw=ws.getRow(r);rw.values=['','','   • '+(i.vt||'—'),i.sku||'',i.stock??'',i.s30??'',i.qty,i.target??'',i.target?+(i.qty*i.target).toFixed(2):'','',i.bought?'✓':'',i.actual??'',i.note||''];
   rw.eachCell({includeEmpty:true},(c,j)=>{c.border=bd;c.font={size:10.5};c.alignment={vertical:'middle',horizontal:[1,5,6,7,8,9,11,12].includes(j)?'center':'left'};if(j===7){c.font={bold:true,size:12,color:{argb:'FFE8590C'}}}if([8,9,12].includes(j))c.numFmt='#,##0.00'});r++})});
 const tr=ws.getRow(r);tr.values=['','','TỔNG CỘNG','','','',nQ,'',+nC.toFixed(2),'','','',''];tr.eachCell({includeEmpty:true},c=>{c.font={bold:true};c.border=bd;c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFFFF4E5'}}});
 ws.getColumn(9).numFmt='#,##0.00';
 const buf=await wb.xlsx.writeBuffer(),url=URL.createObjectURL(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);toast('Đã xuất '+name)}
function grpFromPlan(onlySel){return pGroups().map(G=>({name:G.name,img:G.img,link:G.link,items:G.items.filter(x=>onlySel?NP.sel[x.p.sku]!=null:(['het','can'].includes(x.f.st)&&x.f.need>0)).map(x=>({vt:x.vt,sku:x.p.sku,stock:+x.p.stock||0,s30:x.p.sold30||0,qty:onlySel?NP.sel[x.p.sku]:x.f.need,target:onlySel?(NP.tgt[x.p.sku]??x.p.target??null):(x.p.target??null)}))})).filter(G=>G.items.length).sort((a,b)=>a.name.localeCompare(b.name,'vi'))}
function grpFromPOs(os){const m={},pm={};S.products.forEach(p=>pm[p.sku]=p);os.forEach(o=>o.items.forEach(i=>{const k=i.grp||i.title;const G=m[k]=m[k]||{name:i.title,img:i.img||'',link:okLink(i.link)?i.link:'',note:'',items:[]};if(!G.img&&i.img)G.img=i.img;if(!G.link&&okLink(i.link))G.link=i.link;
 const p=pm[i.sku];G.items.push({vt:i.variant||'',sku:i.sku||'',stock:p?+p.stock||0:'',s30:p?p.sold30||0:'',qty:+i.qty,target:i.target??i.price??null,actual:i.actual??null,bought:i.bought,note:(os.length>1?o.code+' ':'')+(i.note||'')})}));return Object.values(m)}
A.np_xls=e=>{const s=e.dataset.v==='sel';buyXlsx(`danh-sach-mua-${s?'da-chon':'can-nhap'}-${today()}.xlsx`,s?'Danh sách hàng đã chọn nhập':'Tất cả hàng cần nhập',grpFromPlan(s))};
A.po_xls=e=>{const o=S.orders.find(x=>x.id===e.dataset.id);buyXlsx(o.code+'.xlsx',o.code+' – '+(o.name||'Đơn nhập'),grpFromPOs([o]))};
A.cm_xls=()=>{const os=S.orders.filter(o=>[1,2].includes(pst(o)));buyXlsx('hang-can-mua-'+today()+'.xlsx','Tất cả hàng cần mua ('+os.length+' đơn)',grpFromPOs(os))};

/* ---------- HÀNG CẦN MUA (Huyền) – theo sản phẩm, tick từng phân loại ---------- */
let cmOpen={};
PAGES['can-mua'].render=function(){
 const list=S.orders.filter(o=>[1,2].includes(pst(o))).sort((a,b)=>a.created-b.created),bal=sum(S.fund,f=>f.cny),wait=payList().filter(p=>p.status==='Chờ thanh toán');
 const allIt=list.flatMap(o=>o.items),done=allIt.filter(i=>i.bought).length;
 return head('Hàng cần mua','Người mua · gom theo sản phẩm',`<a class="chip ${bal<0?'b':'o'}" href="#quy-te" style="font-size:14px;padding:6px 12px;text-decoration:none">Quỹ tệ ${cny(bal)}</a>${list.length?`<button class="btn" data-act="cm_xls">${svg('down')}Xuất Excel tất cả</button>`:''}`)+
 (wait.length?`<div class="card warn" style="margin-bottom:14px"><b>${wait.length} yêu cầu thanh toán đang chờ (${cny(sum(wait,p=>p.cny))})</b> <a href="#thanh-toan">Mở danh sách ›</a></div>`:'')+
 (list.length?`<div class="card" style="margin-bottom:14px"><div class="row"><b class="grow">${list.length} đơn · ${new Set(allIt.map(i=>i.grp||i.title)).size} sản phẩm · ${allIt.length} phân loại · ${num(sum(allIt,i=>+i.qty))} cái</b><span class="small">Đã mua ${done}/${allIt.length}</span><div class="bprog" style="width:200px"><i style="width:${allIt.length?done/allIt.length*100:0}%"></i></div></div></div>`+
 list.map(o=>{const gs={};o.items.forEach((i,k)=>{const g=i.grp||i.title;(gs[g]=gs[g]||{name:i.title,img:i.img,link:i.link,rows:[]}).rows.push([i,k]);if(!gs[g].img&&i.img)gs[g].img=i.img;if(!okLink(gs[g].link)&&okLink(i.link))gs[g].link=i.link});
  const its=o.items,dn=its.filter(i=>i.bought).length;
  return `<section style="margin-bottom:22px"><div class="row" style="margin-bottom:8px;flex-wrap:wrap"><h2 style="font-size:19px;flex:1 1 100%;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(o.name||'')}"><a href="#po~${o.id}">${o.code}</a> · ${esc(o.name||'')}</h2>${pchip(o)}<span class="small mute grow" style="min-width:240px">${Object.keys(gs).length} sản phẩm · ${its.length} phân loại · ${num(poQty(o))} cái · tạo ${fdt(o.created)}${o.note?' · <b style="color:var(--acc)">Dặn: '+esc(o.note)+'</b>':''}</span>
  <span class="small">${dn}/${its.length}</span><div class="bprog" style="width:120px"><i style="width:${its.length?dn/its.length*100:0}%"></i></div>${pst(o)===1?`<button class="btn s" data-act="po_st" data-id="${o.id}" data-v="2">Nhận mua</button>`:''}<button class="btn s" data-act="po_xls" data-id="${o.id}">Excel</button><button class="btn s a" data-act="po_bought" data-id="${o.id}">Đã mua xong</button></div>
  ${Object.values(gs).map(G=>{const all=G.rows.every(([i])=>i.bought);return `<div class="npg ${all?'':'sel'}"><header>${G.img?`<img src="${esc(G.img)}" alt="" loading="lazy">`:'<div class="noimg">Coobe</div>'}<div class="grow"><div class="pn">${esc(G.name)}</div><div class="small mute">${G.rows.length} phân loại · ${num(sum(G.rows,([i])=>+i.qty))} cái${all?' · <b style="color:var(--ok)">đã mua đủ</b>':''}</div></div>${okLink(G.link)?`<a class="btn s a" href="${esc(G.link)}" target="_blank" rel="noopener">Mở link mua ↗</a>`:'<span class="small" style="color:var(--bad)">chưa có link</span>'}<button class="btn s" data-act="copy" data-v="${esc(G.name+'\n'+G.rows.map(([i])=>'- '+(i.variant||'')+' x'+i.qty).join('\n'))}">Sao chép</button></header>
   <div class="bvar small mute" style="border-top:0;padding-top:4px;padding-bottom:4px"><span>Phân loại</span><span style="text-align:center">SL</span><span class="tg">Mong muốn</span><span>Giá thực tế ¥</span><span>Đã mua</span></div>
   ${G.rows.map(([i,k])=>`<div class="bvar ${i.bought?'done':''}"><span><b>${esc(i.variant||'—')}</b><div class="small mute">${esc(i.sku||'')}${i.note?' · '+esc(i.note):''}</div></span><span class="q">${num(i.qty)}</span><span class="tg small">${i.target?cny(i.target):'—'}</span><input class="ti" type="number" step="0.01" min="0" value="${i.actual??''}" data-act="it" data-o="${o.id}" data-i="${k}" data-f="actual" aria-label="Giá thực tế ${esc(i.variant||'')}"><input type="checkbox" data-act="itb" data-o="${o.id}" data-i="${k}" ${i.bought?'checked':''} style="width:24px;height:24px" aria-label="Đã mua ${esc(i.variant||'')}"></div>`).join('')}</div>`}).join('')}</section>`}).join(''):'<div class="card empty">Không có hàng nào chờ mua. Đợt nhập mới sẽ hiện ở đây và có thông báo.</div>')};

/* ---------- TRỢ LÝ CHATBOT AI: kiến thức cửa hàng cho Sapo Chat OmniAI ---------- */
const BOTDEF={shop:'Coobe Store – phụ kiện gaming (bàn phím, chuột, keycap, switch…)',addr:'CooBe Store, Quận 12, TP.HCM',hours:'8:00 – 22:00 hằng ngày',ship:'Giao toàn quốc qua Shopee / TikTok Shop; đơn đặt trước 16h giao cho ĐVVC trong ngày.',warranty:'Bảo hành theo từng sản phẩm (ghi trên trang sản phẩm). Lỗi do nhà sản xuất đổi mới trong 7 ngày.',ret:'Đổi trả trong 7 ngày nếu lỗi, sai mẫu, thiếu hàng – cần video mở hộp.',tone:'Xưng "shop", gọi khách là "bạn"; trả lời ngắn gọn, thân thiện, có emoji vừa phải; không hứa giảm giá ngoài chương trình; không xin số điện thoại, không dẫn khách ra ngoài sàn.',handoff:'Chuyển nhân viên khi: khiếu nại, hàng lỗi/bảo hành, hoàn tiền, khách bực, câu hỏi kỹ thuật không chắc chắn.'};
const bot=()=>Object.assign({},BOTDEF,S.settings.bot||{});
function botKnowledge(){const b=bot(),bySku={},sold={};SP('prods').forEach(v=>{if(v.sku)bySku[v.sku]=v});REP().s30.forEach(r=>sold[r[0]]=(+r[4]||0));
 const gs={};SP('prods').filter(v=>v.status==='active'&&!v.combo).forEach(v=>{const g=gs[v.pid]=gs[v.pid]||{n:v.name,t:v.type,v:[],s:0};g.v.push(v);g.s+=sold[v.sku]||0});
 const top=Object.values(gs).sort((a,b)=>b.s-a.s).slice(0,150);
 const tp=mkList('tpl').filter(x=>x.text);
 return `# THÔNG TIN CỬA HÀNG\n- Tên: ${b.shop}\n- Địa chỉ: ${b.addr}\n- Giờ hỗ trợ: ${b.hours}\n- Giao hàng: ${b.ship}\n- Bảo hành: ${b.warranty}\n- Đổi trả: ${b.ret}\n\n# CÁCH TRẢ LỜI\n- ${b.tone}\n- ${b.handoff}\n- Chỉ báo giá và tình trạng hàng theo danh sách dưới đây; nếu không có trong danh sách thì xin phép kiểm tra và chuyển nhân viên.\n\n# DANH SÁCH SẢN PHẨM (cập nhật ${fdt(spAt()||Date.now())})\n`+
 top.map(g=>`## ${g.n}${g.t?' ('+g.t+')':''}\n`+g.v.map(v=>`- ${v.vt||'Mặc định'}: ${vnd(v.price)}${v.cmp>v.price?' (giá gốc '+vnd(v.cmp)+')':''} – ${v.stock>0?'còn hàng':'tạm hết hàng'}`).join('\n')).join('\n')+
 (tp.length?`\n\n# MẪU TRẢ LỜI THAM KHẢO\n`+tp.map(x=>`## ${x.title}${x.group?' ['+x.group+']':''}\n${x.text}`).join('\n\n'):'')}
page('chatbot',{t:'Chatbot AI trả lời khách',icon:'alert',group:'Vận hành sàn',roles:['admin','mkt'],render(){const b=bot(),kb=botKnowledge();
 return head('Chatbot AI trả lời khách','Chăm sóc khách hàng',`<a class="btn a" href="https://${esc(sapoStores()[0]||'coobestore')}.mysapo.net/admin" target="_blank" rel="noopener">Mở Sapo → Chat OmniAI ↗</a>`)+
 `<div class="grid g2" style="margin-bottom:16px"><div class="card"><h3>Nên dùng gì</h3>
 <p><b>Sapo Chat OmniAI</b> (đã có sẵn trong menu Sapo của bạn): gom tin nhắn Shopee, TikTok Shop, Facebook, Zalo về một chỗ; AI tự trả lời 24/7, gợi ý địa chỉ, tạo đơn và chuyển cho nhân viên khi cần. Có lọc từ khoá cấm của Shopee để tránh vi phạm.</p>
 <p><b>Shopee – Trợ lý Chat AI</b>: bật miễn phí trong Kênh Người bán → Chăm sóc khách hàng, dùng thêm cho riêng Shopee.</p>
 <p class="small mute">Vì sao không tự viết bot trong Coobe Store: Shopee, TikTok chỉ cho đối tác được duyệt gửi tin nhắn tự động qua API; tự động gửi bằng phiên đăng nhập dễ bị khoá chat hoặc khoá gian hàng. Coobe Store lo phần "não" cho bot: kiến thức sản phẩm, giá, tồn kho, chính sách – luôn cập nhật từ Sapo.</p></div>
 <div class="card"><h3>Cài trong 5 bước</h3><ol style="padding-left:18px;margin:0;line-height:1.9">
 <li>Sapo → <b>Chat OmniAI</b> → kết nối Shopee, TikTok Shop, Facebook (đăng nhập từng sàn một lần).</li>
 <li>Vào cài đặt <b>Chatbot AI</b> → bật trả lời tự động, chọn giờ bot trực (vd ngoài giờ hoặc 24/7).</li>
 <li>Bấm <b>Sao chép kiến thức</b> bên dưới → dán vào phần <b>Cá nhân hoá Prompt / Huấn luyện AI</b>.</li>
 <li>Bật <b>chuyển nhân viên</b> cho khiếu nại, bảo hành, hoàn tiền (giao cho Chương / CSKH).</li>
 <li>Mỗi tuần (hoặc khi đổi giá) bấm sao chép lại để bot có giá và tồn kho mới nhất.</li></ol></div></div>
 <div class="card" style="margin-bottom:16px"><div class="row" style="margin-bottom:8px"><h3 class="grow">Chính sách & giọng trả lời</h3>${isAdmin()?'<button class="btn s" data-act="bot_edit">Sửa</button>':''}</div><div class="kv">${[['shop','Cửa hàng'],['addr','Địa chỉ'],['hours','Giờ hỗ trợ'],['ship','Giao hàng'],['warranty','Bảo hành'],['ret','Đổi trả'],['tone','Giọng trả lời'],['handoff','Chuyển nhân viên']].map(([k,l])=>`<span>${l}</span><span>${esc(b[k])}</span>`).join('')}</div></div>
 <div class="card"><div class="row" style="margin-bottom:8px"><h3 class="grow">Kiến thức cửa hàng cho chatbot</h3><span class="small mute">${num(kb.length)} ký tự · tự cập nhật theo Sapo</span><button class="btn s a" data-act="copy" data-v="${esc(kb)}">Sao chép kiến thức</button><button class="btn s" data-act="bot_txt">Tải .txt</button></div><div class="kb">${esc(kb)}</div></div>`}});
A.bot_edit=()=>{const b=bot();modal('Chính sách cho chatbot',[['shop','Cửa hàng'],['addr','Địa chỉ'],['hours','Giờ hỗ trợ'],['ship','Giao hàng'],['warranty','Bảo hành'],['ret','Đổi trả'],['tone','Giọng trả lời'],['handoff','Chuyển nhân viên khi']].map(([k,l])=>`<label>${l}<textarea name="${k}" rows="2">${esc(b[k])}</textarea></label>`).join(''),d=>{S.settings.bot=d;closeModal();refresh();toast('Đã lưu')},'Lưu',{wide:true})};
A.bot_txt=()=>{const url=URL.createObjectURL(new Blob(['﻿'+botKnowledge()],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='kien-thuc-chatbot-coobe-'+today()+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)};

/* ---------- menu ---------- */
(()=>{const g=NAV.find(x=>x[0]==='Nhập hàng Trung Quốc');if(g)g[3]=[['Kế hoạch nhập hàng','nhap'],['Đơn nhập (PO)','po'],['Hàng cần mua (Huyền)','can-mua'],['Thanh toán cho Huyền','thanh-toan'],['Quỹ tệ','quy-te'],['Khiếu nại xưởng','khieu-nai'],['Xưởng & lead time','xuong'],['Nhập PO từ Excel','nhap-excel'],['NCC & đơn nhập Sapo','ncc']];
 const c=NAV.find(x=>x[0]==='Chăm sóc khách hàng');if(c)c[3].push(['Chatbot AI trả lời khách','chatbot']);
 /* nút "tạo PO" ở trang tồn kho chuyển sang kế hoạch nhập */
 const P=PAGES['san-pham'],R=P.render;P.render=a=>R(a).replace('<div class="grid g4"','<div class="card note" style="margin-bottom:12px">Muốn đặt hàng? Dùng <a href="#nhap"><b>Kế hoạch nhập hàng</b></a> – gom theo sản phẩm, chọn một lần, gửi Huyền một đợt, xuất một file Excel có ảnh.</div><div class="grid g4"')})();
