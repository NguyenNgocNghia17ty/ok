/* =========================================================
   Coobe Store v18 – sửa tính toán (rà soát 23/12):
   1. Giá vốn từ PO dựa trên TIỀN THỰC TRẢ (quỹ tệ), không tin đơn giá nhập tay → hết lỗi nhập tổng tiền vào ô đơn giá
   2. Cảnh báo / sửa nhanh đơn giá PO lệch tiền thực trả
   3. Lãi lỗ tháng tính đủ từ Sapo: giá vốn, phí sàn, ship, thuế, chi phí Sổ quỹ (phiếu chi hạch toán KQKD)
   4. Thuế hộ kinh doanh theo quy định 2026: sàn khấu trừ 1,5%, ngưỡng miễn thuế 1 tỷ/năm, phần bán ngoài sàn tự kê khai
   5. Dòng tiền: chỉ tính tiền cần chuyển thêm cho quỹ tệ, không trùng lương / cước / hoàn tiền khách
   6. Giá vốn chung cho mọi trang (tồn lâu, lãi SKU…)
   ========================================================= */
(()=>{const st=document.createElement('style');st.textContent=`
.pnl td,.pnl th{padding:7px 8px}.pnl tr.sub td{color:var(--mute);font-size:13px}.pnl tr.sub td:first-child{padding-left:22px}.pnl tr.tot td{font-weight:700;border-top:2px solid var(--line)}.pnl tr.grand td{font-weight:800;font-size:15px;border-top:2px solid var(--ink)}
.dq{border-left:4px solid var(--warn);background:light-dark(#fff8e6,#3a2e12)}
`;document.head.appendChild(st)})();

const PLATRE=/shopee|tiktok|lazada|tiki/i;
const TX=()=>Object.assign({rate:1.5,thr:1e9,inPnl:true},S.settings.tax2||{});

/* ---------- 1. giá vốn từ PO theo tiền thực trả ---------- */
function poPaidCny(o){const F=S.fund.filter(f=>f.orderId===o.id&&!f.void);if(!F.length)return null;
 const spent=-sum(F,f=>+f.cny||0)-sum(F.filter(f=>f.rf&&f.rf.st==='wait'),f=>+f.rf.amt||0);return spent>0?spent:null}
function poLanded(o){const its=o.items.map((i,k)=>({i,k,q:+i.qty||0,u:+unitCny(i)||0})).filter(x=>x.q>0);const qty=sum(its,x=>x.q);if(!qty)return null;
 const val=sum(its,x=>x.q*x.u),paid=poPaidCny(o),total=paid!=null?paid:val+(+o.cnShip||0),rate=+o.rate||S.settings.rate,w=whOf(o.wh);
 const vn=o.shipVN!=null&&o.shipVN!==''?+o.shipVN:(o.weight?o.weight*(w.perKg||0):null),vnEst=vn==null,vnT=vn!=null?vn:total*rate*0.08;
 const goods=paid!=null?Math.max(0,paid-(+o.cnShip||0)):null,flag=goods!=null&&val>0&&goods>0&&(val/goods>1.6||val/goods<0.6);
 its.forEach(x=>{const share=val>0?x.q*x.u/val:x.q/qty;x.cnyU=total*share/x.q;x.vndU=x.cnyU*rate+vnT*share/x.q});
 return{its,val,paid,goods,total,rate,vnT,vnEst,flag}}
landed=function(){const k='ld2_'+S.orders.length+'_'+S.fund.length+'_'+Math.floor(Date.now()/1500);if(spCache._ld2&&spCache._ld2.k===k)return spCache._ld2.v;const m={};
 S.orders.filter(o=>pst(o)>=3&&pst(o)!==11).sort((a,b)=>(b.created||0)-(a.created||0)).forEach(o=>{const L=poLanded(o);if(!L)return;
  L.its.forEach(x=>{if(!x.i.sku)return;const y=m[x.i.sku]=m[x.i.sku]||{q:0,v:0,n:0,est:false,flag:false,cny:0,pos:[]};if(y.n>=3)return;
   y.q+=x.q;y.v+=x.vndU*x.q;y.n++;y.est=y.est||L.vnEst;y.flag=y.flag||L.flag;y.cny=y.cny||x.cnyU;y.pos.push(o.code)})});
 Object.values(m).forEach(y=>y.unit=y.q?y.v/y.q:null);spCache._ld2={k,v:m};return m};
/* giá vốn chung: PO (theo tiền thực trả) → nhập tay → báo cáo Sapo (doanh thu − lãi gộp) */
function sapoCostIdx(){const R=REP(),k='sci'+R.at;if(spCache._sci&&spCache._sci.k===k)return spCache._sci.v;const m={};
 ['s90','s30','s7'].forEach(key=>(R[key]||[]).forEach(r=>{if(m[r[0]]!=null||!(+r[4]>0)||r[6]==null)return;const c=(+r[3]-(+r[6]))/(+r[4]);if(c>0)m[r[0]]=c}));spCache._sci={k,v:m};return m}
function skuCost(sku){if(!sku)return null;const L=landed()[sku];if(L&&L.unit)return L.unit;const p=S.products.find(x=>x.sku===sku);if(p&&+p.cost>0)return +p.cost;const c=sapoCostIdx()[sku];return c!=null?c:null}
costOf=function(sku,row){const L=landed()[sku];if(L&&L.unit)return{c:L.unit,src:'PO',est:L.est,flag:L.flag,cny:L.cny};const p=S.products.find(x=>x.sku===sku);if(p&&+p.cost>0)return{c:+p.cost,src:'tay'};
 if(row&&+row[4]>0&&row[6]!=null){const c=(+row[3]-(+row[6]))/(+row[4]);if(c>0)return{c,src:'Sapo'}}const c=sapoCostIdx()[sku];return c!=null?{c,src:'Sapo'}:{c:null,src:''}};
/* "Cập nhật giá vốn" ở PO: dùng cùng cách tính (tiền thực trả, cước chia theo giá trị) */
A.po_cost=e=>{const o=S.orders.find(x=>x.id===e.dataset.id),L=o&&poLanded(o);if(!L)return toast('PO chưa có hàng',true);let n=0;
 L.its.forEach(x=>{const p=x.i.sku&&S.products.find(y=>y.sku===x.i.sku);if(p){p.cost=Math.round(x.vndU);n++}});refresh();toast(n?`Đã cập nhật giá vốn ${n} SKU (theo tiền thực trả${L.vnEst?', cước về VN ước 8%':''})`:'Các dòng chưa gắn SKU',!n)};

/* ---------- 2. kiểm tra đơn giá PO ---------- */
const poFlags=()=>S.orders.filter(o=>pst(o)>=3&&pst(o)!==11).map(o=>({o,L:poLanded(o)})).filter(x=>x.L&&x.L.flag);
A.po_fixunit=e=>{const o=S.orders.find(x=>x.id===e.dataset.id),L=o&&poLanded(o);if(!L||!L.goods||!L.val)return;const k=L.goods/L.val;
 modal('Sửa đơn giá theo tiền thực trả',`<p>Tổng theo đơn giá trên PO: <b>${cny(L.val)}</b> · tiền hàng thực trả: <b>${cny(L.goods)}</b> (đã trừ ship nội địa ${cny(+o.cnShip||0)}).</p><p>App sẽ nhân đơn giá thực tế từng dòng với <b>${k.toFixed(4)}</b> để tổng khớp tiền đã trả:</p>
 <table><tbody>${L.its.map(x=>`<tr><td>${esc(x.i.title||'')} <span class="small mute">${esc(x.i.variant||'')}</span></td><td class="right">${num(x.q)} cái</td><td class="right mute">${cny(x.u)}</td><td>→</td><td class="right"><b>${cny(+(x.u*k).toFixed(2))}</b></td></tr>`).join('')}</tbody></table>`,()=>{
  L.its.forEach(x=>{x.i.actual=+(x.u*k).toFixed(2)});(o.hist=o.hist||[]).push({s:o.status,t:Date.now(),note:'Sửa đơn giá thực tế theo tiền đã trả '+cny(L.goods),by:authUid});closeModal();refresh();toast('Đã sửa đơn giá')},'Sửa đơn giá')};
(()=>{const P=PAGES['po'],R=P.render;P.render=arg=>{let h=R(arg);if(!arg||typeof h!=='string')return h;const o=S.orders.find(x=>x.id===arg);if(!o)return h;const L=poLanded(o);if(!L||!L.flag)return h;
 const card=`<div class="card dq" style="margin-bottom:14px"><b>⚠️ Đơn giá trên PO không khớp tiền thực trả.</b> Tổng theo đơn giá ${cny(L.val)} nhưng tiền hàng đã trả ${cny(L.goods)} (gấp ${(L.val/L.goods).toFixed(1)} lần). Thường do nhập <i>tổng tiền</i> vào ô <i>đơn giá</i>. Giá vốn trong app đang tính theo tiền thực trả nên vẫn đúng.
  ${isAdmin()||isBuyer()?`<div style="margin-top:8px"><button class="btn s a" data-act="po_fixunit" data-id="${esc(o.id)}">Sửa đơn giá theo tiền thực trả</button></div>`:''}</div>`;
 const i=h.indexOf('<div class="grid g2" style="margin-bottom:16px">');return i>=0?h.slice(0,i)+card+h.slice(i):card+h}})();
/* nhập đơn giá gấp nhiều lần giá mong muốn → hỏi có phải tổng tiền không */
(()=>{const o=A.ch_it;A.ch_it=e=>{const f=e.dataset.f;if(['actual','target','price'].includes(f)){const O=S.orders.find(x=>x.id===e.dataset.o),i=O&&O.items[+e.dataset.i],v=n2(e.value);
  if(i&&v>0&&+i.qty>1){const ref=f==='actual'?(+i.target||+i.price||0):(+i.price||+i.target||0);if(ref>0&&v>ref*8&&v/i.qty<=ref*3){const per=+(v/i.qty).toFixed(2);
   return modal('Đơn giá có vẻ là tổng tiền',`<p>Bạn nhập <b>${cny(v)}</b> cho <b>1 cái</b>, gấp ${Math.round(v/ref)} lần giá ${f==='actual'?'mong muốn':'dự kiến'} ${cny(ref)}.</p><p>Nếu ${cny(v)} là <b>tổng tiền ${num(i.qty)} cái</b> thì đơn giá là <b>${cny(per)}</b>.</p>`,()=>{i[f]=per;closeModal();refresh();toast('Đã lưu đơn giá '+cny(per))},'Đúng, là tổng → lưu '+cny(per),
    {extra:`<button type="button" class="btn" data-act="it_keep" data-o="${esc(O.id)}" data-i="${e.dataset.i}" data-f="${f}" data-v="${v}">Không, đơn giá đúng là ${cny(v)}</button>`})}}}
 return o(e)};A.it_keep=e=>{const O=S.orders.find(x=>x.id===e.dataset.o),i=O&&O.items[+e.dataset.i];if(i)i[e.dataset.f]=+e.dataset.v;closeModal();refresh()}})();

/* ---------- 3 + 4. LÃI LỖ THÁNG & THUẾ ---------- */
function ytdRev(m){const y=m.slice(0,4),rows=REP().d.filter(r=>r[0].startsWith(y)&&r[0].slice(0,7)<=m);return{net:sum(rows,r=>+r[2]||0),plat:sum(rows.filter(r=>PLATRE.test(r[1])),r=>+r[2]||0),from:rows.map(r=>r[0]).sort()[0]||'',months:new Set(rows.map(r=>r[0].slice(0,7))).size}}
function pnlMonth(m){const R=REP(),rows=R.d.filter(r=>r[0].startsWith(m)),s=rsum(rows),plat=sum(rows.filter(r=>PLATRE.test(r[1])),r=>+r[2]||0),off=s.net-plat,p=S.pnl.find(x=>x.id===m)||{},tx=TX();
 const C=CASH(),opex={};if(C.ok)C.rows.filter(r=>r.d&&r.d.startsWith(m)&&r.sign<0&&+r.counted===1).forEach(r=>{const k=r.reason||'Chi khác';opex[k]=(opex[k]||0)+r.amt});
 S.cash.filter(c=>c.date&&c.date.startsWith(m)&&c.amt<0&&!c.settle).forEach(c=>{const k=(c.cat||'Khác')+' (ghi trong app)';opex[k]=(opex[k]||0)-c.amt});
 const net=p.rev!=null?+p.rev:s.net,cost=p.cogs!=null?+p.cogs:s.cost,mkt=p.fee!=null?+p.fee:s.mkt,ship=s.ship;
 const mEnd=ymd(new Date(+m.slice(0,4),+m.slice(5,7),0).getTime()),ads=p.ads!=null?+p.ads:(typeof adsIn==='function'?adsIn(m+'-01',mEnd):sum(mkList('ads').filter(x=>String(x.date||'').startsWith(m)),x=>+x.cost||0));
 const koc=p.koc!=null?+p.koc:sum(books().filter(b=>b.created&&ym(b.created)===m),b=>(+b.fee||0)+(+b.scost||0));
 const y=ytdRev(m),over=y.net>tx.thr||(y.months?y.net/y.months*12>tx.thr:false);
 const taxPlat=tx.inPnl?plat*tx.rate/100:0,taxOff=over?Math.max(0,off)*tx.rate/100:0,other=+p.other||0;
 const gross=net-cost,opT=gross-mkt-ship,opexT=sum(Object.values(opex),v=>v),pre=opT-taxPlat-taxOff-ads-koc-opexT-other;
 return{m,s,net,cost,mkt,ship,gross,opT,plat,off,taxPlat,taxOff,ads,koc,opex,opexT,other,pre,y,over,tx,p,noCost:net>0&&cost<=0,noOpex:!opexT,manual:['rev','cogs','fee'].filter(k=>p[k]!=null)}}
page('lai-lo',{t:'Lãi lỗ & thuế',icon:'chart',group:'Tài chính',roles:['admin'],render(){const m=cMonth;
 if(!hasRep())return head('Lãi lỗ tháng & thuế','Tài chính',monthSel('cmonth'))+'<div class="card empty">Cần báo cáo Sapo – bấm Đồng bộ Sapo để app lấy doanh thu, giá vốn, phí sàn.</div>';
 const P=pnlMonth(m),pct=v=>P.net?(v/P.net*100).toFixed(1)+'%':'',tx=P.tx;
 const row=(l,v,o={})=>`<tr class="${o.cls||''}"><td>${l}${o.note?` <span class="small mute">${o.note}</span>`:''}</td><td class="right num" style="${v<0&&!o.plain?'color:var(--bad)':''}">${o.minus&&v?'−':''}${vnd(o.minus?Math.abs(v):v)}</td><td class="right small mute">${o.nopct||o.cls==='sub'||!v?'':pct(o.minus?-Math.abs(v):v)}</td></tr>`;
 const months=[];for(let i=0;i<12;i++){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);const k=ym(d.getTime());if(REP().d.some(r=>r[0].startsWith(k)))months.push(pnlMonth(k))}
 return head('Lãi lỗ tháng & thuế','Tài chính · tự tính từ báo cáo Sapo + Sổ quỹ Sapo',`${monthSel('cmonth')}<button class="btn" data-act="pnl_tax">Thiết lập thuế</button><button class="btn" data-act="pnl_xls">${svg('down')}Xuất Excel</button><button class="btn a" data-act="pnl_edit">Chi phí ngoài Sapo</button>`)+
 `${P.noCost?`<div class="card dq" style="margin-bottom:12px"><b>Sapo chưa có giá vốn cho tháng này</b> – lãi gộp đang bằng doanh thu. Nhập giá vốn sản phẩm trên Sapo (hoặc bấm “Chi phí ngoài Sapo” để nhập tổng giá vốn tháng).</div>`:''}
 ${P.noOpex?`<div class="card dq" style="margin-bottom:12px"><b>Tháng này chưa có phiếu chi nào trên Sổ quỹ Sapo</b> (lương, mặt bằng, đóng gói…) – lãi ròng chưa trừ các chi phí đó. Ghi phiếu chi trên Sapo, tick “Hạch toán kết quả kinh doanh”.</div>`:''}
 <div class="grid g4" style="margin-bottom:16px">${kpi('Doanh thu thuần',vnd(P.net),num(P.s.ord)+' đơn · '+(P.manual.length?'có số nhập tay':'Sapo'),'',true)}${kpi('Lợi nhuận đơn hàng',vnd(P.opT),pct(P.opT)+' · sau giá vốn, phí sàn, ship')}${kpi('Lãi ròng ước tính',vnd(P.pre),pct(P.pre)+' doanh thu','',P.pre<0)}${kpi('Thuế tháng (ước)',vnd(P.taxPlat+P.taxOff),`sàn khấu trừ ${vnd(P.plat*tx.rate/100)} · tự nộp ${vnd(P.taxOff)}`)}</div>
 <div class="grid g2"><div class="card"><table class="pnl"><tbody>
  ${row('Doanh thu thuần',P.net,{cls:'tot',note:'tiền hàng − giảm giá − trả hàng'})}${row('Tiền hàng',P.s.gross,{cls:'sub',plain:1})}${row('Giảm giá (voucher shop, KM)',P.s.disc,{cls:'sub',plain:1})}${row('Hàng trả lại',P.s.ret,{cls:'sub',plain:1})}
  ${row('Giá vốn hàng bán',P.cost,{minus:1,note:P.p.cogs!=null?'(nhập tay)':'(Sapo)'})}${row('Lãi gộp',P.gross,{cls:'tot'})}
  ${row('Phí sàn',P.mkt,{minus:1,note:'cố định, dịch vụ, affiliate, vận chuyển sàn'})}${P.ship?row('Phí vận chuyển shop trả',P.ship,{minus:1}):''}${row('Lợi nhuận đơn hàng',P.opT,{cls:'tot'})}
  ${tx.inPnl?row(`Thuế sàn khấu trừ (${tx.rate}% doanh thu sàn)`,P.taxPlat,{minus:1,note:'ước tính'}):''}${P.taxOff?row(`Thuế tự kê khai – bán ngoài sàn (${tx.rate}%)`,P.taxOff,{minus:1}):''}
  ${row('Quảng cáo',P.ads,{minus:1,note:P.p.ads!=null?'(nhập tay)':'(trang Quảng cáo)'})}${row('KOC / booking',P.koc,{minus:1,note:P.p.koc!=null?'(nhập tay)':'(phí + mẫu KOC Booking)'})}
  ${Object.entries(P.opex).sort((a,b)=>b[1]-a[1]).map(([k,v])=>row(esc(k),v,{minus:1,cls:'',note:/(app)/.test(k)?'':'(Sổ quỹ Sapo)'})).join('')}${P.other?row('Chi phí khác (nhập tay)',P.other,{minus:1}):''}
  ${row('Lãi ròng ước tính',P.pre,{cls:'grand'})}</tbody></table>
  <p class="small mute">Doanh thu, giá vốn, phí sàn lấy từ báo cáo bán hàng Sapo. Chi phí vận hành lấy từ phiếu chi trên Sổ quỹ Sapo có tick “hạch toán kết quả kinh doanh” (không tính trả tiền NCC, hoàn tiền khách – những khoản này đã nằm trong giá vốn / hàng trả lại). Nếu giá vốn Sapo đã gồm cước TQ–VN thì dòng cước trong Sổ quỹ bị tính 2 lần – bỏ tick hạch toán trên phiếu đó.</p></div>
 <div class="card"><h3>Thuế hộ kinh doanh ${m.slice(0,4)} (ước tính)</h3>
  <table><tbody><tr><td>Doanh thu năm đến tháng ${m.slice(5)}</td><td class="right num"><b>${vnd(P.y.net)}</b></td></tr>
  <tr><td>Ngưỡng miễn thuế</td><td class="right num">${vnd(tx.thr)}/năm</td></tr>
  <tr><td colspan="2"><span class="chip ${P.over?'w':'o'}">${P.y.net>tx.thr?'Đã vượt ngưỡng':P.over?'Dự kiến vượt ngưỡng cả năm':'Chưa vượt ngưỡng'}</span></td></tr>
  <tr><td>Bán trên sàn (Shopee, TikTok…) năm nay</td><td class="right num">${vnd(P.y.plat)}</td></tr><tr><td class="small">→ sàn đã khấu trừ, nộp thay (${tx.rate}%)</td><td class="right num">${vnd(P.y.plat*tx.rate/100)}</td></tr>
  <tr><td>Bán ngoài sàn (cửa hàng, Zalo, chat…) năm nay</td><td class="right num">${vnd(P.y.net-P.y.plat)}</td></tr><tr><td class="small">→ tự kê khai, nộp (${tx.rate}%)${P.over?'':' – chỉ khi vượt ngưỡng'}</td><td class="right num"><b>${vnd(P.over?Math.max(0,P.y.net-P.y.plat)*tx.rate/100:0)}</b></td></tr></tbody></table>
  <p class="small" style="margin-top:10px">${P.y.net>tx.thr?'Doanh thu năm đã trên ngưỡng: phần bán ngoài sàn phải tự khai, nộp thuế; hộ có doanh thu trên 1 tỷ phải dùng hoá đơn điện tử.':`Nếu cả năm doanh thu không vượt ngưỡng, số thuế sàn đã khấu trừ (${vnd(P.y.plat*tx.rate/100)}) là nộp thừa – có thể làm hồ sơ đề nghị hoàn.`}</p>
  <p class="small mute">Căn cứ: sàn có chức năng thanh toán khấu trừ 1% GTGT + 0,5% TNCN trên doanh thu bán hàng hoá của hộ kinh doanh (Nghị định 117/2025/NĐ-CP); ngưỡng không chịu thuế 2026 là 1 tỷ đồng/năm (Nghị định 141/2026/NĐ-CP). Doanh thu lấy từ Sapo${P.y.from?' từ '+fd(P.y.from):''}. Đây là số tham khảo để để dành tiền, không thay tờ khai – kiểm tra lại với kế toán / cơ quan thuế.</p>
  <label style="display:flex;gap:8px;align-items:center;font-weight:500;margin-top:12px"><input type="checkbox" data-act="pnlinv" ${P.p.invoiced?'checked':''} style="width:18px;height:18px">Đã xuất đủ hoá đơn điện tử tháng này</label><label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" data-act="pnltax" ${P.p.declared?'checked':''} style="width:18px;height:18px">Đã kê khai / nộp thuế</label></div></div>
 <div class="card" style="padding:4px 10px;margin-top:16px"><h3 style="margin:12px 6px">12 tháng gần nhất</h3><div class="scroll"><table class="cfw"><thead><tr><th>Tháng</th><th>Doanh thu thuần</th><th>Giá vốn</th><th>Phí sàn</th><th>LN đơn hàng</th><th>Thuế</th><th>QC + KOC</th><th>Chi phí vận hành</th><th>Lãi ròng</th><th>% DT</th></tr></thead><tbody>
  ${months.map(x=>`<tr class="click" data-act="pnl_go" data-v="${x.m}"><td><b>${x.m.slice(5)}/${x.m.slice(0,4)}</b>${x.noCost?' <span class="chip w" title="Sapo chưa có giá vốn">thiếu giá vốn</span>':''}${x.noOpex?' <span class="chip n" title="Chưa có phiếu chi">chưa có chi phí</span>':''}</td><td class="num">${vnd(x.net)}</td><td class="num">${vnd(x.cost)}</td><td class="num">${vnd(x.mkt)}</td><td class="num">${vnd(x.opT)}</td><td class="num">${vnd(x.taxPlat+x.taxOff)}</td><td class="num">${vnd(x.ads+x.koc)}</td><td class="num">${vnd(x.opexT+x.other)}</td><td class="num" style="color:${x.pre<0?'var(--bad)':'inherit'}"><b>${vnd(x.pre)}</b></td><td>${x.net?(x.pre/x.net*100).toFixed(1)+'%':''}</td></tr>`).join('')}</tbody></table></div></div>`}});
A.pnl_go=e=>{cMonth=e.dataset.v;rerender();scrollTo(0,0)};
A.ch_pnlinv=e=>{pnlGet().invoiced=e.checked;save()};A.ch_pnltax=e=>{pnlGet().declared=e.checked;save()};
A.pnl_edit=()=>{const p=S.pnl.find(x=>x.id===cMonth)||{},P=pnlMonth(cMonth);const f=(n,l,h)=>`<label>${l}<input name="${n}" type="number" value="${p[n]??''}" placeholder="${esc(h||'')}"></label>`;
 modal('Chi phí ngoài Sapo – tháng '+cMonth.slice(5)+'/'+cMonth.slice(0,4),`<p class="small mute">Để trống = tự lấy. Chỉ nhập khi số trên Sapo / app chưa đúng.</p><div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px">${f('ads','Quảng cáo (đ)','tự lấy: '+vnd(P.p.ads!=null?0:P.ads))}${f('koc','KOC / booking (đ)','tự lấy: '+vnd(P.p.koc!=null?0:P.koc))}${f('other','Chi phí khác chưa ghi Sổ quỹ (đ)','VD: mặt bằng trả tiền mặt')}${f('cogs','Giá vốn – thay số Sapo (đ)','Sapo: '+vnd(P.s.cost))}${f('rev','Doanh thu – thay số Sapo (đ)','Sapo: '+vnd(P.s.net))}${f('fee','Phí sàn – thay số Sapo (đ)','Sapo: '+vnd(P.s.mkt))}</div>`,d=>{const y=pnlGet();['ads','koc','other','cogs','rev','fee'].forEach(k=>{const v=n2(d[k]);if(v==null)delete y[k];else y[k]=v});closeModal();refresh()},'Lưu')};
A.pnl_tax=()=>{const t=TX();modal('Thiết lập thuế hộ kinh doanh',`<div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px"><label>Tỷ lệ thuế trên doanh thu (%)<input name="rate" type="number" step="0.1" value="${t.rate}"></label><label>Ngưỡng miễn thuế (đ/năm)<input name="thr" type="number" value="${t.thr}"></label></div>
 <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" name="inPnl" ${t.inPnl?'checked':''} style="width:18px;height:18px">Trừ thuế sàn khấu trừ vào lãi lỗ</label><p class="small mute">Bán hàng hoá: 1% GTGT + 0,5% TNCN = 1,5%. Bỏ tick ô trên nếu đối soát thấy phí sàn trên Sapo đã gồm khoản thuế sàn khấu trừ.</p>`,d=>{S.settings.tax2={rate:n2(d.rate)??1.5,thr:n2(d.thr)??1e9,inPnl:!!d.inPnl};S.settings.taxRate=S.settings.tax2.rate;closeModal();refresh();toast('Đã lưu')},'Lưu')};
A.pnl_xls=()=>{const P=pnlMonth(cMonth),rows=[['Khoản mục','Số tiền'],['Doanh thu thuần',P.net],['Tiền hàng',P.s.gross],['Giảm giá',P.s.disc],['Hàng trả lại',P.s.ret],['Giá vốn',-P.cost],['Lãi gộp',P.gross],['Phí sàn',-P.mkt],['Phí vận chuyển shop trả',-P.ship],['Lợi nhuận đơn hàng',P.opT],['Thuế sàn khấu trừ (ước)',-P.taxPlat],['Thuế tự kê khai (ước)',-P.taxOff],['Quảng cáo',-P.ads],['KOC / booking',-P.koc],...Object.entries(P.opex).map(([k,v])=>[k,-v]),['Chi phí khác',-P.other],['Lãi ròng ước tính',P.pre]];
 xlsxOut('lai-lo-'+cMonth+'.xlsx',rows.map(r=>[r[0],typeof r[1]==='number'?Math.round(r[1]):r[1]]),[40,18])};

/* ---------- 5. DÒNG TIỀN 4 TUẦN (tính lại) ---------- */
cfData=function(){const R=REP(),C=CASH(),fee=feePct(),tx=TX(),now=T0().getTime(),W=[0,1,2,3].map(i=>({i,a:now+i*7*864e5,b:now+(i+1)*7*864e5-1,rows:[]}));
 const put=(t,type,label,amt,note)=>{const w=W.find(x=>t>=x.a&&t<=x.b)||(t<now?W[0]:null);if(w&&amt)w.rows.push({type,label,amt,note})},rate=S.settings.rate;
 /* tiền vào: doanh thu sàn TB 14 ngày × (1 − phí sàn − thuế sàn khấu trừ); bán ngoài sàn thu ngay */
 const d14=R.d.filter(r=>r[0]>=dAgo(14)&&r[0]<=dAgo(1)),net=sum(d14.filter(r=>PLATRE.test(r[1])),r=>+r[2]||0)/14,pos=sum(d14.filter(r=>!PLATRE.test(r[1])),r=>+r[2]||0)/14,keep=1-(fee+(tx.inPnl?tx.rate:0))/100;
 W.forEach(w=>{put(w.a,'in','Tiền sàn về (ước)',Math.round(net*7*keep),`doanh thu sàn TB ${vnd(net)}/ngày − phí sàn ${fee}%${tx.inPnl?' − thuế '+tx.rate+'%':''}`);if(pos>0)put(w.a,'in','Bán ngoài sàn (ước)',Math.round(pos*7))});
 /* tiền tệ: chỉ phải chuyển thêm khi quỹ Huyền đang giữ không đủ trả PO chờ mua + yêu cầu thanh toán */
 const fundBal=sum(S.fund,f=>+f.cny||0),rfWaitC=sum(S.fund.filter(f=>f.rf&&f.rf.st==='wait'),f=>+f.rf.amt||0);
 const needPO=sum(S.orders.filter(o=>[1,2].includes(pst(o))),o=>Math.max(0,poCny(o)+(+o.cnShip||0)-(+o.paidCny||0))),needPay=sum(payList().filter(p=>p.status==='Chờ thanh toán'&&!(p.po&&[1,2].includes(pst(S.orders.find(o=>o.id===p.po)||{status:-1})))),p=>+p.cny||0);
 const topup=Math.max(0,needPO+needPay-fundBal);if(topup>0)put(now+2*864e5,'po','Chuyển tệ cho Huyền (quỹ thiếu)',-Math.round(topup*rate),`cần ${cny(needPO+needPay)} · quỹ đang có ${cny(fundBal)}${rfWaitC?` · chờ hoàn ${cny(rfWaitC)}`:''}`);
 /* cước TQ–VN khi hàng về (theo tiền thực trả, không theo đơn giá nhập tay) */
 S.orders.filter(o=>[3,4,5,6].includes(pst(o))).forEach(o=>{const L=poLanded(o);if(!L)return;const eta=o.eta?new Date(o.eta+'T12:00').getTime():(o.created||now)+(S.settings.leadDays||18)*864e5;
  put(Math.max(eta,now),'ship',`Cước về VN ${o.code}`,-Math.round(L.vnT),L.vnEst?'ước 8% tiền hàng':(o.shipVN!=null&&o.shipVN!==''?'':'theo cân nặng'))});
 /* lương: theo bảng lương app; nếu chưa thiết lập thì theo chi lương tháng trước trên Sổ quỹ Sapo */
 const SALRE=/l[uư][oơ]ng|th[uư][oở]ng|ph[uụ] c[aấ]p/i,pm=ym(new Date(new Date().getFullYear(),new Date().getMonth()-1,1).getTime()),cm=ym(Date.now());
 const sapoSal=C.ok?sum(C.rows.filter(r=>r.sign<0&&SALRE.test(r.reason+' '+r.memo)&&(r.d.startsWith(pm)||r.d.startsWith(cm))),r=>r.amt):0,sapoSalM=C.ok?Math.max(...[pm,cm].map(mm=>sum(C.rows.filter(r=>r.sign<0&&SALRE.test(r.reason+' '+r.memo)&&r.d.startsWith(mm)),r=>r.amt))):0;
 const pd=+S.settings.payDay||5;for(let k=0;k<2;k++){const d=new Date();d.setMonth(d.getMonth()+k,pd);d.setHours(12,0,0,0);if(d.getTime()<now-864e5)continue;const m=ym(new Date(d.getFullYear(),d.getMonth()-1,1).getTime());
  const nw=new Date(),cur=m===ym(nw.getTime()),dim=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate(),f=cur?dim/Math.max(1,nw.getDate()):1;
  const app=sum(staffList(),u=>{try{const p=pay(u,m);return u.payType==='hour'?(p.base*f+p.kpi+p.bonus):(p.total||+u.salary||0)}catch(e){return 0}});
  const tot=app>0?app:sapoSalM;if(tot>0)put(d.getTime(),'luong','Lương tháng '+m.slice(5)+'/'+m.slice(0,4),-Math.round(tot),app>0?(cur?'ước theo công đến hôm nay':''):'theo chi lương tháng gần nhất trên Sổ quỹ Sapo');else{const w=W.find(x=>d.getTime()>=x.a&&d.getTime()<=x.b);if(w)w.noSal=true}}
 /* chi phí vận hành: phiếu chi hạch toán KQKD 30 ngày, trừ lương (đã tính riêng), cước TQ–VN (đã tính theo PO), NCC, hoàn tiền khách */
 const ex=C.ok?C.rows.filter(r=>r.sign<0&&+r.counted===1&&r.d>=dAgo(30)&&!SALRE.test(r.reason+' '+r.memo)&&!/trung vi[eệ]t|tq.?vn|c[uư][oớ]c|ncc|nh[aà] cung c[aấ]p|ho[aà]n ti[eề]n kh[aá]ch/i.test(r.reason+' '+r.memo)):[];
 const first=ex.length?ex.map(r=>r.d).sort()[0]:null,span=first?Math.max(7,Math.min(30,ndays(first,dAgo(0)))):30,opexW=sum(ex,r=>r.amt)/(span/7);
 if(opexW>0)W.forEach(w=>put(w.a,'opex','Chi phí vận hành TB (Sổ quỹ Sapo)',-Math.round(opexW),`${vnd(sum(ex,r=>r.amt))} trong ${span} ngày`));
 (S.settings.cfAdj||[]).forEach(x=>put(new Date(x.d+'T12:00').getTime(),x.amt>0?'in':'adj',x.label,+x.amt,'nhập tay'));
 const open=C.ok?C.sum.bal:(+S.settings.cfOpen||0);let bal=open;W.forEach(w=>{w.open=bal;w.in=sum(w.rows.filter(r=>r.amt>0),r=>r.amt);w.out=sum(w.rows.filter(r=>r.amt<0),r=>r.amt);bal+=w.in+w.out;w.close=bal});
 return{W,open,fee:fee+(tx.inPnl?tx.rate:0),net,src:C.ok?'Sổ quỹ Sapo':'nhập tay',fundCny:fundBal}};
(()=>{const P=PAGES['dong-tien'];if(!P)return;const R=P.render;P.render=a=>{let h=R(a);if(typeof h!=='string')return h;
 h=h.replace('− Nhập hàng / thanh toán Huyền','− Chuyển tệ cho Huyền (quỹ thiếu)').replace('− Chi phí cố định','− Chi phí vận hành').replace(/sau phí sàn ([\d.]+)%/,'sau phí sàn + thuế $1%').replace(/<p class="small mute" style="margin-top:10px">Ước tính:[\s\S]*?<\/p>/,`<p class="small mute" style="margin-top:10px">Ước tính: tiền sàn về = doanh thu sàn trung bình 14 ngày × (1 − phí sàn − thuế sàn khấu trừ). Tiền tệ chỉ tính phần <b>phải chuyển thêm</b> khi quỹ Huyền đang giữ không đủ trả PO chờ mua và yêu cầu thanh toán. Cước về VN tính theo cân nặng hoặc 8% tiền hàng <b>thực trả</b>. Lương theo bảng lương app, nếu chưa thiết lập thì theo chi lương tháng gần nhất trên Sổ quỹ Sapo. Chi phí vận hành = trung bình phiếu chi hạch toán KQKD 30 ngày (không gồm lương, cước, trả NCC, hoàn tiền khách). Bấm vào số để xem chi tiết.</p>`);return h}})();

/* ---------- 6. hàng tồn lâu: vốn nằm theo giá vốn chung ---------- */
(()=>{const P=PAGES['ton-lau'];if(!P)return;const R=P.render;P.render=a=>{let h=R(a);if(typeof h!=='string')return h;const list=S.products.filter(p=>fc(p).dead),c=p=>skuCost(p.sku)||0,miss=list.filter(p=>!skuCost(p.sku)).length;
 h=h.replace(/(<span>Vốn đang nằm<\/span><b class="num">)[^<]*(<\/b><small>)[^<]*/,`$1${vnd(sum(list,p=>(p.stock||0)*c(p)))}$2${miss?miss+' SKU chưa có giá vốn':'theo giá vốn'}`);
 list.forEach(p=>{h=h.replace(new RegExp('(<td><b>'+esc(p.sku).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'</b></td>[\\s\\S]*?<td class="right num">)[^<]*(</td></tr>)'),`$1${c(p)?vnd((p.stock||0)*c(p)):'<span class="mute">chưa có giá vốn</span>'}$2`)});return h}})();
A.dead_xls=()=>xlsxOut('hang-ton-lau.xlsx',[['SKU','Tên','Tồn','Bán 30 ngày','Số ngày tồn','Giá vốn','Vốn nằm'],...S.products.filter(p=>fc(p).dead).map(p=>{const c=skuCost(p.sku);return[p.sku,p.name,p.stock,p.sold30,p.age??'',c?Math.round(c):'',c?Math.round((p.stock||0)*c):'']})],[14,40,8,10,10,10,12]);

/* cảnh báo dữ liệu trên Tổng quan */
(()=>{const P=PAGES['tong-quan'];if(!P)return;const R=P.render;P.render=function(a){let h=R.apply(this,arguments);if(typeof h!=='string'||!isAdmin())return h;const F=poFlags();if(!F.length)return h;
 const it=`<div class="it"><b style="color:var(--warn)">${F.length}</b><div class="grow"><b>PO có đơn giá lệch tiền thực trả</b> (thường do nhập tổng tiền vào ô đơn giá) – ${F.slice(0,3).map(x=>`<a href="#po~${esc(x.o.id)}">${esc(x.o.code)}</a>`).join(', ')}</div></div>`;
 if(h.includes('class="card alertc"'))return h.replace(/(<div class="card alertc"[^>]*><div class="row"[^>]*>[\s\S]*?<\/div>)/,'$1'+it);
 const card=`<div class="card alertc" style="margin-bottom:16px;border-left:4px solid var(--warn)"><h3 style="margin:0 0 4px">⚠️ Dữ liệu cần kiểm tra</h3>${it}</div>`;const i=h.indexOf('<div class="grid g4"');return i>=0?h.slice(0,i)+card+h.slice(i):h+card}})();
