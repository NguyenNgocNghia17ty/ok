/* =========================================================
   Coobe Store v9 – Hoàn tiền trong Quỹ tệ
   Đơn 1688 không hoàn thành (xưởng huỷ, hết hàng, thiếu hàng, hàng lỗi…) → ghi hoàn tiền,
   theo dõi "chờ hoàn" → "đã nhận" (cộng lại quỹ tệ), trừ số lượng khỏi PO để kế hoạch nhập tự gợi ý mua lại.
   Dữ liệu: bản ghi trong S.fund có trường rf={st:'wait'|'done'|'cancel',amt,reason,items:[{k,qty}],code,at,doneAt}
   cny = 0 khi đang chờ, = số tiền thực nhận khi đã hoàn.
   ========================================================= */
const RF_REASONS=['Xưởng huỷ đơn / hết hàng','Giao thiếu hàng','Hàng lỗi / sai mẫu','Đổi ý, huỷ trước khi giao','Hoàn chênh lệch giá / phí ship','Khác'];
const RFS={wait:['Chờ hoàn','w'],done:['Đã nhận tiền','o'],cancel:['Đã huỷ','n']};
const rfList=()=>S.fund.filter(f=>f.rf);
const rfWait=()=>rfList().filter(f=>f.rf.st==='wait');
const rfOfPO=id=>rfList().filter(f=>f.orderId===id);
const canRf=()=>isAdmin()||role()==='mua';

/* ---------- modal ghi hoàn tiền ---------- */
A.rf_new=e=>{if(!canRf())return;const pre=e&&e.dataset&&e.dataset.id;
 const ops=S.orders.filter(o=>pst(o)>=1&&pst(o)!==11).sort((a,b)=>b.created-a.created);
 modal('Ghi hoàn tiền',`<label>Đơn nhập (PO)<select name="po" data-act="rf_po"><option value="">— Không gắn PO (hoàn khác) —</option>${ops.map(o=>`<option value="${o.id}" ${o.id===pre?'selected':''}>${o.code} · ${esc(o.name||o.shop||'')} · ${PST[pst(o)]}</option>`).join('')}</select></label>
 <div id="rfitems"></div>
 <div class="grid g2" style="gap:0 12px"><label>Lý do<select name="reason">${RF_REASONS.map(r=>`<option>${r}</option>`).join('')}</select></label><label>Mã đơn 1688 / mã hoàn (tuỳ chọn)<input name="code" placeholder="VD: 2938471…"></label></div>
 <div class="grid g2" style="gap:0 12px"><label>Số tiền hoàn (¥)<input name="amt" id="rfamt" type="number" step="0.01" min="0.01" required></label><label>Tình trạng<select name="st"><option value="wait">Chờ 1688 / xưởng hoàn tiền</option><option value="done">Đã nhận tiền về (cộng quỹ ngay)</option></select></label></div>
 <label>Ghi chú<textarea name="note" rows="2" placeholder="VD: xưởng báo hết màu trắng, hoàn qua Alipay 3–5 ngày"></textarea></label>
 <p class="small mute" style="margin:0">Số lượng hoàn sẽ được trừ khỏi PO, nên <b>Kế hoạch nhập hàng</b> tự gợi ý mua lại nếu vẫn cần hàng.</p>`,d=>{
  const amt=+d.amt;if(!(amt>0))return toast('Nhập số tiền hoàn',true);
  const o=d.po&&S.orders.find(x=>x.id===d.po),items=[];
  if(o)o.items.forEach((i,k)=>{const q=Math.min(+i.qty,Math.max(0,Math.round(+d['q_'+k]||0)));if(q>0)items.push({k,qty:q,sku:i.sku||'',vt:[i.title,i.variant].filter(Boolean).join(' / '),unit:unitCny(i)})});
  const done=d.st==='done',f={id:uid(),cny:done?amt:0,rate:o?.rate||S.settings.rate,note:'Hoàn tiền'+(o?' '+o.code:'')+': '+d.reason+(d.note?' – '+d.note:''),orderId:o?.id||'',t:Date.now(),by:authUid,
   rf:{st:done?'done':'wait',amt,reason:d.reason,code:d.code||'',note:d.note||'',items,at:Date.now(),doneAt:done?Date.now():null}};
  S.fund.push(f);
  if(o&&items.length){items.forEach(x=>{const i=o.items[x.k];if(i.qty0==null)i.qty0=+i.qty;i.cancel=(+i.cancel||0)+x.qty;i.qty=+i.qty-x.qty});
   (o.hist=o.hist||[]).push({s:o.status,t:Date.now(),note:`Hoàn tiền ${cny(amt)} – ${items.length} phân loại, ${sum(items,x=>x.qty)} cái (${d.reason})`,by:authUid});
   if(o.items.every(i=>+i.qty<=0))setPO(o,11,'Huỷ toàn bộ – hoàn tiền')}
  else if(o)(o.hist=o.hist||[]).push({s:o.status,t:Date.now(),note:`Hoàn tiền ${cny(amt)} (${d.reason})`,by:authUid});
  notifyRole(role()==='mua'?'admin':'mua',`${done?'Đã hoàn':'Chờ hoàn'} ${cny(amt)}${o?' – '+o.code:''}: ${d.reason}`,'quy-te');
  closeModal();refresh();toast(done?'Đã cộng '+cny(amt)+' vào quỹ tệ':'Đã ghi khoản chờ hoàn '+cny(amt))},'Ghi hoàn tiền',{wide:true});
 rfItems()};
function rfItems(){const box=$('#rfitems');if(!box)return;const sel=document.querySelector('#modal [name=po]'),o=sel&&S.orders.find(x=>x.id===sel.value);
 if(!o){box.innerHTML='';return}
 const its=o.items.map((i,k)=>[i,k]).filter(([i])=>+i.qty>0);
 box.innerHTML=its.length?`<div class="row" style="margin:4px 0 6px"><b class="grow">Phân loại không mua được / bị hoàn</b><button type="button" class="btn s g" data-act="rf_all">Hoàn tất cả</button><button type="button" class="btn s g" data-act="rf_none">Bỏ hết</button></div>
 <div class="scroll" style="max-height:300px;margin-bottom:10px"><table><thead><tr><th>Phân loại</th><th class="right">Đã đặt</th><th class="right">Đơn giá ¥</th><th class="right" style="width:110px">SL hoàn</th></tr></thead><tbody>${its.map(([i,k])=>`<tr><td><b>${esc(i.title||'')}</b><div class="small mute">${esc(i.variant||'')} ${i.sku?'· '+esc(i.sku):''}</div></td><td class="right">${num(i.qty)}</td><td class="right">${unitCny(i)?(+unitCny(i)).toFixed(2):'—'}</td><td class="right"><input class="ti rfq" type="number" min="0" max="${i.qty}" step="1" name="q_${k}" value="0" data-u="${unitCny(i)}" aria-label="Số lượng hoàn ${esc(i.variant||'')}"></td></tr>`).join('')}</tbody></table></div>
 <p class="small mute" style="margin:-4px 0 8px">Số tiền tự tính theo đơn giá; sửa lại nếu xưởng hoàn khác (vd. có ship).</p>`:'<p class="small mute">PO này không còn phân loại nào.</p>'}
function rfCalc(){const a=$('#rfamt');if(!a)return;let t=0;document.querySelectorAll('#modal .rfq').forEach(x=>t+=(+x.value||0)*(+x.dataset.u||0));if(t>0)a.value=t.toFixed(2)}
A.ch_rf_po=()=>rfItems();
A.rf_all=()=>{document.querySelectorAll('#modal .rfq').forEach(x=>x.value=x.max);rfCalc()};
A.rf_none=()=>{document.querySelectorAll('#modal .rfq').forEach(x=>x.value=0);rfCalc()};
document.addEventListener('input',ev=>{if(ev.target.classList&&ev.target.classList.contains('rfq'))rfCalc()});

/* ---------- xác nhận / huỷ ---------- */
A.rf_done=e=>{const f=S.fund.find(x=>x.id===e.dataset.id);if(!f)return;
 modal('Xác nhận đã nhận tiền hoàn',`<p>${esc(f.note)}</p><label>Số tiền thực nhận (¥)<input name="amt" type="number" step="0.01" min="0" value="${f.rf.amt}" required></label><p class="small mute">Nếu 1688 trừ phí hoặc hoàn thiếu, sửa số thực nhận. Tiền sẽ được cộng lại vào quỹ tệ.</p>`,d=>{
  const v=+d.amt;f.cny=v;f.rf.got=v;f.rf.st='done';f.rf.doneAt=Date.now();f.t=Date.now();
  notifyRole(role()==='mua'?'admin':'mua','Đã nhận hoàn '+cny(v)+(f.orderId?' – '+(S.orders.find(o=>o.id===f.orderId)?.code||''):''),'quy-te');
  closeModal();refresh();toast('Đã cộng '+cny(v)+' vào quỹ tệ')},'Đã nhận tiền')};
A.rf_cancel=e=>{const f=S.fund.find(x=>x.id===e.dataset.id);if(!f||!confirm('Huỷ khoản hoàn tiền này? (Số lượng đã trừ khỏi PO sẽ được trả lại)'))return;
 if(f.rf.st==='done')f.cny=0;f.rf.st='cancel';
 const o=f.orderId&&S.orders.find(x=>x.id===f.orderId);if(o)(f.rf.items||[]).forEach(x=>{const i=o.items[x.k];if(i){i.qty=+i.qty+x.qty;i.cancel=Math.max(0,(+i.cancel||0)-x.qty)}});
 if(o&&pst(o)===11&&o.items.some(i=>+i.qty>0))setPO(o,3,'Mở lại do huỷ hoàn tiền');
 refresh();toast('Đã huỷ khoản hoàn')};
A.rf_view=e=>{const f=S.fund.find(x=>x.id===e.dataset.id),o=f.orderId&&S.orders.find(x=>x.id===f.orderId),r=f.rf;
 modal('Hoàn tiền '+cny(r.amt),`<div class="kv"><span>Tình trạng</span><span><span class="chip ${RFS[r.st][1]}">${RFS[r.st][0]}</span></span><span>PO</span><span>${o?`<a href="#po~${o.id}" data-act="mclose">${o.code}</a> · ${esc(o.name||'')}`:'—'}</span><span>Lý do</span><span>${esc(r.reason)}</span>${r.code?`<span>Mã 1688</span><span>${esc(r.code)}</span>`:''}<span>Yêu cầu hoàn</span><b>${cny(r.amt)}</b>${r.st==='done'?`<span>Thực nhận</span><b style="color:var(--ok)">${cny(f.cny)}</b>`:''}<span>Ghi lúc</span><span>${fdt(r.at)} · ${esc(uname(f.by))}</span>${r.doneAt?`<span>Nhận tiền lúc</span><span>${fdt(r.doneAt)}</span>`:''}${r.note?`<span>Ghi chú</span><span>${esc(r.note)}</span>`:''}</div>
 ${(r.items||[]).length?`<h3 style="margin-top:14px">Phân loại bị hoàn</h3><table><tbody>${r.items.map(x=>`<tr><td>${esc(x.vt||'')}<div class="small mute">${esc(x.sku||'')}</div></td><td class="right">${num(x.qty)} cái</td><td class="right">${cny(x.qty*(x.unit||0))}</td></tr>`).join('')}</tbody></table>`:''}`,null,'',{})};

/* ---------- trang Quỹ tệ có hoàn tiền ---------- */
let qtTab='all';
PAGES['quy-te'].render=function(){
 const all=[...S.fund].sort((a,b)=>(b.rf?.doneAt||b.t)-(a.rf?.doneAt||a.t)),bal=sum(S.fund,f=>f.cny),ins=S.fund.filter(f=>f.cny>0&&!f.rf),inS=sum(ins,f=>f.cny),avg=inS?sum(ins,f=>f.cny*(f.rate||S.settings.rate))/inS:S.settings.rate;
 const out=-sum(S.fund.filter(f=>f.cny<0),f=>f.cny),rf=rfList(),wait=rfWait(),waitS=sum(wait,f=>f.rf.amt),doneS=sum(rf.filter(f=>f.rf.st==='done'),f=>f.cny);
 const T={all:['Tất cả giao dịch',all.filter(f=>!f.rf||f.rf.st==='done')],wait:['Chờ hoàn',wait],rf:['Lịch sử hoàn tiền',rf]};
 const L=T[qtTab][1];
 return head('Quỹ tệ của người mua','Nhập hàng Trung Quốc',`${isAdmin()?`<button class="btn a" data-act="fund" data-v="in">Chuyển tệ</button>`:''}<button class="btn" data-act="fund" data-v="out">Ghi khoản chi</button>${canRf()?`<button class="btn ${isAdmin()?'':'a'}" data-act="rf_new">↩ Ghi hoàn tiền</button>`:''}`)+
 `<div class="grid g4" style="margin-bottom:16px">${kpi('Người mua đang giữ',cny(bal),'≈ '+vnd(bal*avg),'',true)}${kpi('Đã chuyển',cny(inS),'tỷ giá TB '+Math.round(avg).toLocaleString('vi-VN')+'đ')}${kpi('Đã chi',cny(out),'mua hàng + phí')}${kpi('Đang chờ hoàn',cny(waitS),wait.length+' khoản · đã hoàn '+cny(doneS),'',wait.length>0)}</div>
 ${wait.length?`<div class="card warn" style="margin-bottom:14px"><div class="row" style="margin-bottom:6px"><b class="grow">${wait.length} khoản đang chờ xưởng / 1688 hoàn tiền · ${cny(waitS)}</b></div>${wait.sort((a,b)=>a.rf.at-b.rf.at).map(f=>{const o=f.orderId&&S.orders.find(x=>x.id===f.orderId),dd=daysBetween(f.rf.at,Date.now());return `<div class="row" style="padding:6px 0;border-top:1px solid var(--line)"><span class="grow"><b>${cny(f.rf.amt)}</b> · ${o?`<a href="#po~${o.id}">${o.code}</a> · `:''}${esc(f.rf.reason)}${f.rf.items?.length?` · ${f.rf.items.length} phân loại`:''} <span class="small ${dd>7?'':'mute'}" style="${dd>7?'color:var(--bad)':''}">chờ ${dd} ngày</span></span><button class="btn s" data-act="rf_view" data-id="${f.id}">Chi tiết</button>${canRf()?`<button class="btn s a" data-act="rf_done" data-id="${f.id}">Đã nhận tiền</button><button class="btn s g" data-act="rf_cancel" data-id="${f.id}">Huỷ</button>`:''}</div>`}).join('')}</div>`:''}
 ${tabs(qtTab,Object.entries(T).map(([k,[l,a]])=>[k,l,a.length]),'qt_tab')}
 <div class="card" style="padding:4px 10px;border-radius:0 0 8px 8px">${L.length?`<table class="stack"><thead><tr><th>Ngày</th><th>Nội dung</th><th class="right">Số tệ</th><th class="right">Tỷ giá</th><th>Người ghi</th><th></th></tr></thead><tbody>${L.map(f=>{const o=f.orderId&&S.orders.find(x=>x.id===f.orderId),r=f.rf;
  const val=r&&r.st!=='done'?`<span class="mute">${cny(r.amt)}</span>`:`<span style="color:${f.cny>0?'var(--ok)':'var(--bad)'}">${f.cny>0?'+':''}${cny(f.cny)}</span>`;
  const vd=f.void?`<span class="mute">${cny(f.voidCny)}</span>`:val,act=(r?`<button class="btn s g" data-act="rf_view" data-id="${esc(f.id)}">Xem</button>`:'')+(isAdmin()&&!r?(f.void?`<button class="btn s g" data-act="fund_unvoid" data-id="${esc(f.id)}">Khôi phục</button>`:`<button class="btn s g" data-act="fund_void" data-id="${esc(f.id)}" title="Huỷ giao dịch (có lý do)">Huỷ</button>`):'');
  return `<tr class="${f.void?'voided':''}"><td>${fdt(r?.doneAt||f.t)}</td><td>${r?`<span class="chip ${RFS[r.st][1]}">↩ ${RFS[r.st][0]}</span> `:''}${f.void?'<span class="chip b">Đã huỷ</span> ':''}${esc(f.note)} ${o?`<a href="#po~${esc(o.id)}">${esc(o.code)}</a>`:''}${f.void?`<div class="small" style="text-decoration:none">Huỷ: ${esc(f.voidR||'')} · ${esc(uname(f.voidBy))}</div>`:''}</td><td class="right num">${vd}</td><td class="right">${f.rate?esc(Number(f.rate).toLocaleString('vi-VN')):''}</td><td class="small">${esc(uname(f.by))}</td><td>${act}</td></tr>`}).join('')}</tbody></table>`:`<div class="empty">${qtTab==='all'?'Chưa có giao dịch.':'Chưa có khoản hoàn tiền nào. Khi đơn 1688 bị huỷ, thiếu hàng hoặc lỗi, bấm “Ghi hoàn tiền”.'}</div>`}</div>`};
A.qt_tab=e=>{qtTab=e.dataset.v;rerender()};

/* ---------- nút hoàn tiền ở PO và màn hình Huyền ---------- */
(()=>{const P=PAGES['po'],R=P.render;P.render=arg=>{let h=R(arg);if(!arg||!canRf())return h;const o=S.orders.find(x=>x.id===arg);if(!o)return h;
  const L=rfOfPO(o.id).filter(f=>f.rf.st!=='cancel'),canc=o.items.filter(i=>+i.cancel>0);
  const card=`<div class="card" style="margin-top:14px"><div class="row" style="margin-bottom:8px"><h3 class="grow">Hoàn tiền của PO này</h3>${pst(o)>=1&&pst(o)!==11?`<button class="btn s a" data-act="rf_new" data-id="${o.id}">↩ Ghi hoàn tiền</button>`:''}</div>
  ${L.length?L.map(f=>`<div class="row" style="padding:6px 0;border-top:1px solid var(--line)"><span class="chip ${RFS[f.rf.st][1]}">${RFS[f.rf.st][0]}</span><span class="grow"><b>${cny(f.rf.st==='done'?f.cny:f.rf.amt)}</b> · ${esc(f.rf.reason)} <span class="small mute">${fdt(f.rf.at)}</span></span><button class="btn s g" data-act="rf_view" data-id="${f.id}">Xem</button>${f.rf.st==='wait'?`<button class="btn s" data-act="rf_done" data-id="${f.id}">Đã nhận tiền</button>`:''}</div>`).join(''):'<p class="small mute" style="margin:0">Chưa có. Nếu xưởng huỷ, hết hàng, giao thiếu hoặc hàng lỗi, bấm “Ghi hoàn tiền” và chọn phân loại bị hoàn.</p>'}
  ${canc.length?`<p class="small" style="margin:8px 0 0">Đã trừ khỏi PO: ${canc.map(i=>esc(i.variant||i.title||'')+' −'+i.cancel).join(', ')}</p>`:''}</div>`;
  return h+card};
 const C=PAGES['can-mua'],RC=C.render;C.render=a=>RC(a).replace(/<button class="btn s" data-act="po_xls" data-id="([^"]+)">Excel<\/button>/g,'$&<button class="btn s" data-act="rf_new" data-id="$1">↩ Hoàn tiền</button>')})();

/* ---------- menu bên trái dạng "accordion": mở mục này thì thu gọn mục khác ---------- */
(()=>{let lastPg=null;const NH=navHTML;
 navHTML=function(){const pg=(location.hash.slice(1)||'tong-quan').split('~')[0];if(pg!==lastPg){lastPg=pg;local.navOpen={}}return NH()};
 A.navg=e=>{const gi=e.dataset.v,was=e.classList.contains('open');local.navOpen={};
  document.querySelectorAll('.side .nv.par').forEach(b=>{const k=b.dataset.v;local.navOpen[k]=false;b.classList.remove('open');b.nextElementSibling&&b.nextElementSibling.classList.remove('open')});
  local.navOpen[gi]=!was;if(!was){e.classList.add('open');e.nextElementSibling.classList.add('open')}saveLocal()}})();
