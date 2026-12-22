/* =========================================================
   Coobe Store v14 – lãi thật từng SKU, máy tính giá nhập, theo dõi đối thủ, tỷ giá tự cập nhật,
   gợi ý trả lời khách, dòng tiền 4 tuần
   ========================================================= */
(()=>{const st=document.createElement('style');st.textContent=`
tr.loss td{background:light-dark(#fff1f0,#3a1717)}tr.thin td{background:light-dark(#fff8e6,#3a2e12)}
.calc{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}@media(max-width:900px){.calc{grid-template-columns:1fr}}
.verdict{border-radius:10px;padding:14px;font-size:15px}.verdict.ok{background:light-dark(#e9f9ef,#123321)}.verdict.mid{background:light-dark(#fff6e0,#3a2e12)}.verdict.bad{background:light-dark(#ffeceb,#3a1717)}
.cfw td,.cfw th{text-align:right}.cfw td:first-child,.cfw th:first-child{text-align:left}.cfw tr.tot td{font-weight:700;border-top:2px solid var(--line)}
.sug{border:1px solid var(--line);border-radius:8px;padding:10px;margin-bottom:8px;white-space:pre-wrap;font-size:14px}
.ttp td{vertical-align:top}.ttpc{display:flex;gap:10px;min-width:260px;max-width:440px}.ttpc img,.ttpc>i{width:48px;height:48px;border-radius:8px;object-fit:cover;flex:none;background:var(--soft)}
.pt{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:var(--ink);font-weight:600;text-decoration:none;line-height:1.35;margin-bottom:2px}.pt:hover{color:var(--brand);text-decoration:underline}
.ell{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.nw{white-space:nowrap}
.tacts{display:flex;flex-direction:column;gap:4px;width:170px;margin-left:auto}.acts2{display:flex;gap:4px}.acts2 .btn{flex:1;padding-left:4px;padding-right:4px;white-space:nowrap;justify-content:center}.tacts>.btn{justify-content:center}
.btn.on{background:light-dark(#e8f2ff,#16304d)!important;color:var(--brand)!important;border-color:var(--brand)!important}
.lnk{background:none;border:0;padding:3px 0 0;color:var(--brand);cursor:pointer;font-size:12px;font-weight:600}.lnk:hover{text-decoration:underline}
@media(max-width:1500px){#view th{padding:8px 7px;white-space:normal;line-height:1.25}#view td{padding:9px 7px}}
#view .scroll{position:relative}#view .scroll>table th:first-child,#view .scroll>table td:first-child{position:sticky;left:0;z-index:2;background:var(--card)}#view .scroll>table thead th:first-child{z-index:3}
#view tr.loss td:first-child,#view tr.thin td:first-child{background:inherit}
.spark{display:inline-flex;gap:2px;align-items:flex-end;height:22px;vertical-align:middle}.spark i{display:block;width:5px;background:var(--brand);border-radius:1px;opacity:.75}
`;document.head.appendChild(st)})();

/* ---------- 1. LÃI THẬT TỪNG SKU ---------- */
const PFD={fee:null,ads:null,pack:6000,target:15};
const pfs=()=>Object.assign({},PFD,S.settings.pf||{});
/* quảng cáo %: nhập tay → tự tính từ trang Quảng cáo (30 ngày) → giả định 3% */
function adsAuto(){try{const L=mkList('ads').filter(x=>String(x.date||'')>=dAgo(30)),c=sum(L,x=>+x.cost||0),n=sum(rrows(dAgo(29),dAgo(0),''),r=>+r[2]||0);return c>0&&n>0?Math.round(c/n*1000)/10:null}catch(e){return null}}
const adsPct=()=>{const p=pfs();return p.ads!=null&&p.ads!==''?+p.ads:(adsAuto()??3)};
const adsSrc=()=>{const p=pfs();return p.ads!=null&&p.ads!==''?'nhập tay':adsAuto()!=null?'từ trang Quảng cáo':'giả định – chưa có số liệu quảng cáo'};
/* thuế sàn khấu trừ: chỉ áp cho phần doanh thu bán trên sàn */
function platShare(){try{const rows=rrows(dAgo(29),dAgo(0),''),t=sum(rows,r=>+r[2]||0),pl=sum(rows.filter(r=>/shopee|tiktok|lazada|tiki/i.test(r[1])),r=>+r[2]||0);return t>0?pl/t:1}catch(e){return 1}}
const taxPct=()=>{try{const t=TX();return t.inPnl?+t.rate:0}catch(e){return 1.5}};
/* phí sàn % từ báo cáo Sapo (30 ngày): tổng phí sàn / doanh thu thuần các kênh sàn */
function feeAuto(ch){const R=REP();let c=0,n=0;(R.fee||[]).forEach(r=>{if(ch?r[0]===ch:/shopee|tiktok|lazada/i.test(r[0])){c+=Math.abs(+r[1]||0);n+=+r[10]||0}});return n>0?Math.round(c/n*1000)/10:null}
let lsCh='';
const feeChs=()=>(REP().fee||[]).filter(r=>/shopee|tiktok|lazada/i.test(r[0])&&+r[10]>0).map(r=>r[0]);
const feePct=ch=>{const p=pfs();if(ch)return feeAuto(ch)??25;return p.fee!=null&&p.fee!==''?+p.fee:(feeAuto()??25)};
/* giá vốn về tới kho từ đơn nhập: (giá thực trả ¥ + ship nội địa phân bổ) × tỷ giá + cước TQ–VN phân bổ */
function landed(){const k='ld'+S.orders.length+'_'+Math.floor(Date.now()/1500)+'_'+S.settings.rate;if(spCache._ld&&spCache._ld.k===k)return spCache._ld.v;
 const m={};S.orders.filter(o=>pst(o)>=3&&pst(o)!==11).sort((a,b)=>(b.created||0)-(a.created||0)).forEach(o=>{
  const its=o.items.filter(i=>i.sku&&+i.qty>0),val=sum(its,i=>(+i.qty)*unitCny(i)),qty=sum(its,i=>+i.qty);if(!qty)return;const rate=+o.rate||S.settings.rate;
  const w=whOf(o.wh),vn=o.shipVN!=null&&o.shipVN!==''?+o.shipVN:(o.weight?o.weight*(w.perKg||0):null);
  its.forEach(i=>{const share=val?(+i.qty)*unitCny(i)/val:(+i.qty)/qty,cn=(+o.cnShip||0)*share/(+i.qty),vnu=vn!=null?vn*share/(+i.qty):null;
   const x=m[i.sku]=m[i.sku]||{q:0,v:0,n:0,est:false,last:0,cny:0};if(x.n>=3)return;
   const u=(unitCny(i)+cn)*rate+(vnu!=null?vnu:unitCny(i)*rate*0.08);if(vnu==null)x.est=true;x.q+=+i.qty;x.v+=u*(+i.qty);x.n++;x.cny=x.cny||unitCny(i);x.last=Math.max(x.last,o.created||0)})});
 Object.values(m).forEach(x=>x.unit=x.q?x.v/x.q:null);spCache._ld={k,v:m};return m}
function costOf(sku,row){const L=landed()[sku];if(L&&L.unit)return{c:L.unit,src:'PO',est:L.est,cny:L.cny};const p=S.products.find(x=>x.sku===sku);if(p&&+p.cost>0)return{c:+p.cost,src:'tay'};
 if(row&&+row[4]>0&&row[6]!=null){const c=(+row[3]-(+row[6]))/(+row[4]);if(c>0)return{c,src:'Sapo'}}return{c:null,src:''}}
function SKUP(){const R=REP(),p=pfs(),fee=feePct(lsCh),adp=adsPct(),txp=taxPct()*(lsCh?(/shopee|tiktok|lazada|tiki/i.test(lsCh)?1:0):platShare()),k='sk'+lsCh+adp+'_'+txp+Math.floor(Date.now()/1500)+R.at+fee+JSON.stringify(p)+S.orders.length+S.products.length+S.settings.rate;if(spCache._skp&&spCache._skp.k===k)return spCache._skp.v;
 const L=(R.s30||[]).filter(r=>r[0]&&+r[4]>0).map(r=>{const q=+r[4],n=+r[3],price=n/q,cs=costOf(r[0],r),feeU=price*fee/100,ads=price*adp/100,taxU=price*txp/100,opu=+r[7]>0?Math.min(1,(+r[7])/q):1,pack=(+p.pack||0)*opu;
  const profit=cs.c!=null?price-cs.c-feeU-ads-taxU-pack:null,mg=profit!=null&&price?profit/price*100:null,den=1-(fee+adp+txp+(+p.target||0))/100,pmin=cs.c!=null&&den>0?(cs.c+pack)/den:null;
  const rq=Math.abs(+r[5]||0),retP=q+rq?rq/(q+rq)*100:0;return{sku:r[0],name:r[1],vt:r[2],q,n,price,cost:cs.c,csrc:cs.src,cest:cs.est,cflag:cs.flag,fee:feeU,ads,taxU,pack,profit,mg,total:profit!=null?profit*q:null,pmin,ret:rq,retP,gift:cs.c!=null&&price<cs.c*0.25}});
 spCache._skp={k,v:L};return L}
let lsF='',lsQ='',lsSort='total',lsLim=100;
page('lai-sku',{t:'Lãi theo sản phẩm',icon:'chart',group:'Tài chính',roles:['admin'],render(){
 if(!hasRep())return head('Lãi thật từng sản phẩm','Tài chính')+'<div class="card empty">Cần báo cáo Sapo – bấm Đồng bộ Sapo (tiện ích 1.7 trở lên).</div>';
 const p=pfs(),fee=feePct(lsCh),fa=feeAuto(),all=SKUP(),q=lsQ.trim().toLowerCase(),chs=feeChs();
 let L=all.filter(x=>(!q||(x.sku+' '+x.name+' '+x.vt).toLowerCase().includes(q))&&(lsF===''||(lsF==='loss'?x.profit!=null&&x.profit<0&&!x.gift:lsF==='gift'?x.gift:lsF==='ret'?x.retP>=15&&x.q+x.ret>=10:lsF==='thin'?x.mg!=null&&x.mg>=0&&x.mg<10:lsF==='nocost'?x.cost==null:lsF==='ok'?x.mg!=null&&x.mg>=10:true)));
 const srt={ret:x=>x.retP,total:x=>x.total??-1e15,mg:x=>x.mg??-1e9,q:x=>x.q,n:x=>x.n,lmg:x=>-(x.mg??1e9)}[lsSort]||(x=>x.total);L.sort((a,b)=>srt(b)-srt(a));
 const gifts=all.filter(x=>x.gift),hiRet=all.filter(x=>x.retP>=15&&x.q+x.ret>=10),loss=all.filter(x=>x.profit!=null&&x.profit<0&&!x.gift),thin=all.filter(x=>x.mg!=null&&x.mg>=0&&x.mg<10),noc=all.filter(x=>x.cost==null),tp=sum(all.filter(x=>x.total!=null),x=>x.total),tn=sum(all,x=>x.n);
 return head('Lãi thật từng sản phẩm','Tài chính · 30 ngày gần nhất',`<button class="btn" data-act="ls_set">Thiết lập phí</button><button class="btn" data-act="ls_xls">${svg('down')}Xuất Excel</button>`)+
 `<div class="grid g4" style="margin-bottom:14px">${kpi('Lãi ước tính 30 ngày',vnd(tp),tn?(tp/tn*100).toFixed(1)+'% doanh thu':'','',true)}${kpi('Mẫu đang lỗ',loss.length,loss.length?vnd(sum(loss,x=>x.total))+' / 30 ngày':'không có','',loss.length>0)}${kpi('Lãi dưới 10%',thin.length,'nên tăng giá / giảm chi phí')}${kpi('Hoàn / trả ≥ 15%',hiRet.length,(noc.length?noc.length+' mẫu chưa có giá vốn · ':'')+(gifts.length?gifts.length+' mẫu quà tặng không tính lỗ':'xem cột Hoàn / trả'))}</div>
 <div class="card" style="margin-bottom:12px"><div class="row" style="flex-wrap:wrap"><input placeholder="Tìm SKU, tên…" value="${esc(lsQ)}" data-act="lsq" style="flex:1 1 220px;max-width:320px" aria-label="Tìm">
 <select data-act="lsf" style="width:auto">${[['','Tất cả'],['loss','Đang lỗ'],['thin','Lãi dưới 10%'],['ok','Lãi từ 10%'],['ret','Hoàn / trả ≥ 15% ('+hiRet.length+')'],['gift','Quà tặng / bán dưới giá ('+gifts.length+')'],['nocost','Chưa có giá vốn']].map(([v,l])=>`<option value="${v}" ${lsF===v?'selected':''}>${l}</option>`).join('')}</select>
 <select data-act="lssort" style="width:auto">${[['total','Lãi 30 ngày cao nhất'],['lmg','% lãi thấp nhất'],['ret','Tỷ lệ hoàn cao nhất'],['mg','% lãi cao nhất'],['q','Bán nhiều nhất'],['n','Doanh thu cao nhất']].map(([v,l])=>`<option value="${v}" ${lsSort===v?'selected':''}>${l}</option>`).join('')}</select>${chs.length>1?`<select data-act="lsch" style="width:auto" title="Tính phí sàn theo kênh"><option value="">Phí sàn: trung bình các kênh</option>${chs.map(c=>`<option value="${esc(c)}" ${lsCh===c?'selected':''}>Nếu bán trên ${esc(c==='Tiktokshop'?'TikTok Shop':c)} (phí ${feeAuto(c)}%)</option>`).join('')}</select>`:''}</div>
 <p class="small mute" style="margin:8px 0 0">Lãi/cái = giá bán TB − giá vốn − phí sàn ${fee}%${fa!=null&&(p.fee==null||p.fee==='')?' (tự lấy từ báo cáo Sapo: phí cố định, phí dịch vụ, affiliate, phí vận chuyển sàn – voucher đã nằm trong giá bán)':' (nhập tay)'} − thuế sàn khấu trừ ${taxPct()}% (phần bán trên sàn) − quảng cáo ${adsPct()}% (${adsSrc()}) − đóng gói ${vnd(p.pack)}/đơn (chia theo số cái mỗi đơn). Giá vốn ưu tiên <b>đơn nhập</b> (giá thực trả ¥ + ship nội địa + cước về VN, theo tỷ giá từng PO), không có thì giá vốn nhập tay, cuối cùng là giá vốn trên Sapo. Giá tối thiểu = để lãi ${p.target}%. Mẫu bán dưới 25% giá vốn được đánh dấu “Quà tặng / bán kèm?” và không tính vào “Mẫu đang lỗ”.</p></div>
 <div class="card" style="padding:4px 10px"><div class="scroll"><table><thead><tr><th>Sản phẩm</th><th class="right">Bán 30n</th><th class="right">Hoàn / trả</th><th class="right">Giá bán TB</th><th class="right">Giá vốn</th><th class="right">Phí sàn, thuế, QC, gói</th><th class="right">Lãi / cái</th><th class="right">% lãi</th><th class="right">Lãi 30 ngày</th><th class="right">Giá tối thiểu</th><th></th></tr></thead><tbody>${L.slice(0,lsLim).map(x=>{const cls=x.profit!=null&&x.profit<0?'loss':x.mg!=null&&x.mg<10?'thin':'';
  return `<tr class="${cls}"><td><b>${esc(x.sku)}</b><div class="small mute">${esc(String(x.name||'').slice(0,50))}${x.vt?' · '+esc(x.vt):''}</div>${x.gift?'<span class="chip w" title="Giá bán dưới 25% giá vốn – thường là quà tặng kèm hoặc phụ kiện bán kèm đơn lớn">Quà tặng / bán kèm?</span>':''}</td><td class="right">${num(x.q)}</td><td class="right">${x.ret?`<span style="color:${x.retP>=15?'var(--bad)':'inherit'};font-weight:${x.retP>=15?700:400}">${x.retP.toFixed(0)}%</span><div class="srct">${num(x.ret)} cái</div>`:'<span class="mute">0%</span>'}</td><td class="right num">${vnd(x.price)}</td>
  <td class="right num">${x.cost!=null?vnd(x.cost):'<span class="mute">—</span>'}<div class="srct">${{PO:'từ đơn nhập'+(x.cflag?' (theo tiền thực trả)':'')+(x.cest?' (cước ước)':''),tay:'nhập tay',Sapo:'giá vốn Sapo'}[x.csrc]||''}</div></td>
  <td class="right num small">${vnd(x.fee+x.ads+x.taxU+x.pack)}</td><td class="right num"><b style="color:${x.profit<0?'var(--bad)':'inherit'}">${x.profit!=null?vnd(x.profit):'—'}</b></td><td class="right">${x.mg!=null?`<span class="chip ${x.mg<0?'b':x.mg<10?'w':'o'}">${x.mg.toFixed(1)}%</span>`:'—'}</td>
  <td class="right num">${x.total!=null?vnd(x.total):'—'}</td><td class="right num">${x.pmin?vnd(x.pmin):'—'}${x.pmin&&x.price<x.pmin?'<div class="srct" style="color:var(--bad)">đang bán thấp hơn</div>':''}</td>
  <td><button class="btn s g" data-act="ls_cost" data-v="${esc(x.sku)}">Giá vốn</button></td></tr>`}).join('')||'<tr><td colspan="11" class="empty">Không có sản phẩm khớp bộ lọc.</td></tr>'}</tbody></table></div>${L.length>lsLim?`<div class="row" style="justify-content:center;padding:10px"><button class="btn" data-act="ls_more">Xem thêm ${L.length-lsLim}</button></div>`:''}</div>`}});
A.ch_lsq=e=>{lsQ=e.value;rerender()};A.ch_lsch=e=>{lsCh=e.value;rerender()};A.ch_lsf=e=>{lsF=e.value;rerender()};A.ch_lssort=e=>{lsSort=e.value;rerender()};A.ls_more=()=>{lsLim+=200;rerender()};
A.ls_set=()=>{const p=pfs(),fa=feeAuto();modal('Thiết lập tính lãi',`<div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px"><label>Phí sàn % (để trống = tự lấy từ Sapo${fa!=null?': '+fa+'%':''})<input name="fee" type="number" step="0.1" value="${p.fee??''}"></label><label>Quảng cáo % doanh thu (để trống = ${adsAuto()!=null?'tự tính: '+adsAuto()+'%':'giả định 3%'})<input name="ads" type="number" step="0.1" value="${p.ads??''}"></label><label>Đóng gói / đơn (đ, chia theo số cái mỗi đơn)<input name="pack" type="number" value="${p.pack??''}"></label><label>Lãi mong muốn %<input name="target" type="number" step="0.5" value="${p.target??''}"></label></div><p class="small mute">Phí sàn Sapo gồm phí cố định, phí dịch vụ, hoa hồng affiliate (KOC), phí vận chuyển sàn. Voucher shop chịu đã trừ sẵn trong giá bán (doanh thu thuần). Thuế sàn khấu trừ chỉnh ở Lãi lỗ › Thiết lập thuế.</p>`,d=>{
 S.settings.pf={fee:d.fee===''?null:n2(d.fee),ads:d.ads===''?null:n2(d.ads),pack:n2(d.pack)??0,target:n2(d.target)??15};closeModal();refresh();toast('Đã lưu')})};
A.ls_cost=e=>{const sku=e.dataset.v;let p=S.products.find(x=>x.sku===sku);const L=landed()[sku];const H=S.orders.filter(o=>pst(o)>=3&&pst(o)!==11&&o.items.some(i=>i.sku===sku&&+i.qty>0)).sort((x,y)=>(y.created||0)-(x.created||0)).slice(0,8).map(o=>{const i=o.items.find(i=>i.sku===sku);return `<tr><td>${fd(o.created)}</td><td>${esc(o.code)}</td><td class="right">${num(i.qty)}</td><td class="right num">${cny(unitCny(i))}</td><td class="right num">${num(+o.rate||S.settings.rate)}</td><td class="right num">${vnd(unitCny(i)*(+o.rate||S.settings.rate))}</td></tr>`}).join('');
 modal('Giá vốn '+sku,`${L?`<p class="small">Từ đơn nhập: <b>${vnd(L.unit)}</b>/cái (${L.n} PO gần nhất${L.est?', cước về VN ước 8%':''}). App ưu tiên số này.</p>`:'<p class="small mute">Chưa có đơn nhập nào cho SKU này.</p>'}${H?`<h3 style="margin-top:10px">Lịch sử giá nhập</h3><div class="scroll"><table><thead><tr><th>Ngày</th><th>PO</th><th class="right">SL</th><th class="right">Giá ¥</th><th class="right">Tỷ giá</th><th class="right">Tiền hàng / cái</th></tr></thead><tbody>${H}</tbody></table></div>`:''}<label>Giá vốn nhập tay (đ/cái)<input name="c" type="number" value="${p&&p.cost!=null?p.cost:''}"></label>`,d=>{
  if(!p){p={id:pid(sku),sku,name:(SKUP().find(x=>x.sku===sku)||{}).name||sku,stock:null,created:Date.now()};S.products.push(p)}p.cost=n2(d.c);closeModal();refresh();toast('Đã lưu giá vốn')},'Lưu')};
A.ls_xls=()=>xlsxOut('lai-theo-san-pham-'+today()+'.xlsx',[['SKU','Tên','Phân loại','Bán 30 ngày','Doanh thu','Giá bán TB','Giá vốn','Nguồn giá vốn','Phí sàn+thuế+QC+gói / cái','Lãi / cái','% lãi','Lãi 30 ngày','Giá tối thiểu'],...SKUP().map(x=>[x.sku,x.name,x.vt,x.q,Math.round(x.n),Math.round(x.price),x.cost!=null?Math.round(x.cost):'',x.csrc,Math.round(x.fee+x.ads+(x.taxU||0)+x.pack),x.profit!=null?Math.round(x.profit):'',x.mg!=null?+x.mg.toFixed(1):'',x.total!=null?Math.round(x.total):'',x.pmin?Math.round(x.pmin):''])],[16,36,14,10,14,12,12,12,14,12,8,14,13]);

/* ---------- 2. MÁY TÍNH GIÁ NHẬP ---------- */
let pcPre={};
const PCN=['cny','qty','cnship','kg','perkg','rate','loss','comp','fee','koc','ads','tax','pack','target'];
const pcDef=()=>{const p=pfs();return{rate:S.settings.rate,wh:S.settings.wh[0]?.id,ch:'',qty:50,cnship:0,kg:0.5,loss:3,fee:'',ads:adsPct(),koc:0,tax:taxPct(),pack:p.pack,target:p.target}};
function pcCalc(d){const P=n=>Math.max(0,+d[n]||0),p=pfs(),rate=P('rate')||S.settings.rate,w=whOf(d.wh),qty=Math.max(1,P('qty')||1);
 const cn=P('cny')+P('cnship')/qty,vn=P('kg')*(d.perkg!==''&&d.perkg!=null?P('perkg'):(w.perKg||0)),base=cn*rate+vn,cost=base*(1+P('loss')/100),fee=d.fee===''||d.fee==null?feePct(d.ch||''):P('fee'),ads=P('ads'),koc=P('koc'),tax=d.tax===''||d.tax==null?taxPct():P('tax'),pack=P('pack');
 const keep=1-(fee+ads+koc+tax)/100,tg=P('target'),pmin=keep-tg/100>0?(cost+pack)/(keep-tg/100):null,pbe=keep>0?(cost+pack)/keep:null;
 const at=pr=>{const pf=pr*keep-cost-pack;return{price:pr,profit:pf,mg:pr?pf/pr*100:0}};const cp=P('comp');
 return{cost,cn,vn,rate,qty,fee,tax,pmin,pbe,keep,tg,sc:cp?[['Bằng giá đối thủ thấp nhất',at(cp)],['Rẻ hơn đối thủ 5%',at(Math.round(cp*0.95/1000)*1000)],['Rẻ hơn đối thủ 10%',at(Math.round(cp*0.9/1000)*1000)]]:[],cp,neg:PCN.filter(n=>+d[n]<0)}}
function pcRes(d){const r=pcCalc(d),v=!r.cp||!(+d.cny>0)?null:r.sc[0][1].mg>=r.tg?'ok':r.sc[0][1].mg>=0?'mid':'bad';
 return `${r.neg.length?`<div class="verdict bad" style="margin-bottom:12px">Ô có số âm đã được tính là 0 – kiểm tra lại các ô viền đỏ.</div>`:''}
 <div class="card" style="margin-bottom:12px"><h3>Kết quả</h3>${+d.cny>0?`<div class="kmet"><div><span>Giá vốn về kho / cái</span><b>${vnd(r.cost)}</b></div><div><span>Tiền hàng + ship TQ</span><b>${vnd(r.cn*r.rate)}</b></div><div><span>Cước về VN / cái</span><b>${vnd(r.vn)}</b></div><div><span>Giá hoà vốn</span><b>${r.pbe?vnd(r.pbe):'—'}</b><small class="mute">phí sàn ${r.fee}% · thuế ${r.tax}%</small></div><div><span>Giá tối thiểu (lãi ${r.tg}%)</span><b style="color:var(--brand)">${r.pmin?vnd(r.pmin):'—'}</b></div><div><span>Vốn cả lô (${num(r.qty)} cái)</span><b>${vnd(r.cost*r.qty)}</b></div></div>`:'<p class="small mute" style="margin:0">Nhập giá 1688 (¥) để bắt đầu tính.</p>'}</div>
 ${v?`<div class="verdict ${v}" style="margin-bottom:12px"><b>${v==='ok'?'✅ Nên nhập':v==='mid'?'⚠️ Lãi mỏng':'⛔ Không nên nhập'}</b> – bán bằng giá đối thủ ${vnd(r.cp)} thì lãi ${vnd(r.sc[0][1].profit)}/cái (${r.sc[0][1].mg.toFixed(1)}%).${r.pmin&&r.pmin<r.cp?` Bán từ <b>${vnd(Math.ceil(r.pmin/1000)*1000)}</b> trở lên vẫn đạt lãi ${r.tg}%.`:r.pmin?` Muốn lãi ${r.tg}% phải bán ≥ ${vnd(Math.ceil(r.pmin/1000)*1000)} – đắt hơn đối thủ.`:''}</div>
 <div class="card" style="padding:4px 10px"><div class="scroll"><table><thead><tr><th>Phương án giá</th><th class="right">Giá bán</th><th class="right">Lãi / cái</th><th class="right">% lãi</th><th class="right">Lãi cả lô</th></tr></thead><tbody>${r.sc.map(([l,x])=>`<tr><td>${l}</td><td class="right num">${vnd(x.price)}</td><td class="right num" style="color:${x.profit<0?'var(--bad)':'inherit'}">${vnd(x.profit)}</td><td class="right">${x.mg.toFixed(1)}%</td><td class="right num">${vnd(x.profit*r.qty)}</td></tr>`).join('')}</tbody></table></div></div>`
 :+d.cny>0?'<div class="card empty">Nhập giá đối thủ (hoặc bấm “Tính giá nhập” ở Thị trường TikTok) để biết nhập về có lời không.</div>':''}`}
page('tinh-gia',{t:'Máy tính giá nhập',icon:'yuan',group:'Nhập hàng',roles:['admin','mua','mkt'],render(){const d=Object.assign(pcDef(),pcPre),w=whOf(d.wh);
 const f=(n,l,o={})=>`<label>${l}<input name="${n}" data-pc="1" type="number" min="0" step="${o.s||'any'}" inputmode="decimal" value="${esc(d[n]??'')}" ${o.ph?`placeholder="${esc(o.ph)}"`:''} class="${+d[n]<0?'bad':''}"></label>`;
 const G='class="grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:0 12px"';
 return head('Máy tính giá nhập','Nhập hàng · 1688 → bán Shopee / TikTok',`<button class="btn" data-act="pc_reset">Làm mới</button>${isAdmin()||role()==='mua'?`<button class="btn" data-act="pc_po" title="Tạo đơn nhập nháp với giá & số lượng này">Tạo đơn nhập nháp</button>`:''}${d.title?`<button class="btn" data-act="pc_save">Lưu vào nghiên cứu</button>`:''}<a class="btn" href="#thi-truong">Chọn sản phẩm đối thủ ›</a>`)+
 `<div class="calc"><div class="card"><h3>Thông tin nhập hàng</h3>${d.title?`<p class="small"><b>So với:</b> ${esc(d.title)}${d.shop?' · '+esc(d.shop):''}${d.s30?' · bán '+num(d.s30)+'/30 ngày':''}</p>`:''}
  <div ${G}>${f('cny','Giá 1688 / cái (¥)',{s:'0.01',ph:'VD 80'})}${f('qty','Số lượng nhập',{s:'1'})}${f('cnship','Ship nội địa TQ cả lô (¥)',{s:'0.01'})}${f('kg','Cân nặng 1 cái (kg)',{s:'0.01'})}
  <label>Kho TQ<select name="wh" data-pc="1">${S.settings.wh.map(x=>`<option value="${x.id}" ${d.wh===x.id?'selected':''}>${esc(x.name)} · ${vnd(x.perKg)}/kg</option>`).join('')}</select></label>${f('perkg','Cước TQ–VN đ/kg',{ph:'theo kho: '+(w.perKg||'')})}
  ${f('rate','Tỷ giá đ/¥')}${f('loss','Hao hụt / lỗi %',{s:'0.5'})}</div>
  <h3 style="margin-top:12px">Bán ra</h3><div ${G}>${f('comp','Giá đối thủ thấp nhất (đ)',{ph:'VD 599000',s:'1000'})}<label>Bán trên kênh<select name="ch" data-pc="1"><option value="">Trung bình các sàn</option>${feeChs().map(c=>`<option value="${esc(c)}" ${d.ch===c?'selected':''}>${esc(c==='Tiktokshop'?'TikTok Shop':c)} · phí ${feeAuto(c)}%</option>`).join('')}</select></label>${f('fee','Phí sàn % (trống = theo kênh)',{s:'0.1',ph:String(feePct(d.ch||''))})}${f('tax','Thuế sàn khấu trừ %',{s:'0.1'})}${f('koc','Hoa hồng KOC %',{s:'0.5'})}${f('ads','Quảng cáo %',{s:'0.5'})}${f('pack','Đóng gói / đơn (đ)',{s:'500'})}${f('target','Lãi mong muốn %',{s:'0.5'})}</div></div>
 <div id="pcres">${pcRes(d)}</div></div>`}});
/* gõ số: chỉ vẽ lại phần kết quả, ô đang gõ không bị mất con trỏ */
const pcUpd=e=>{let v=e.value;if(e.type==='number'&&v!==''&&+v<0){e.classList.add('bad')}else e.classList.remove('bad');pcPre[e.name]=v;const r=$('#pcres');if(r)r.innerHTML=pcRes(Object.assign(pcDef(),pcPre))};
document.addEventListener('input',ev=>{const e=ev.target;if(e&&e.dataset&&e.dataset.pc)pcUpd(e)});
document.addEventListener('change',ev=>{const e=ev.target;if(e&&e.dataset&&e.dataset.pc){pcUpd(e);if(e.name==='ch'){const n=$('#view [name="fee"]');if(n)n.placeholder=String(feePct(e.value||''))}if(e.name==='wh'){const n=$('#view [name="perkg"]');if(n)n.placeholder='theo kho: '+(whOf(e.value).perKg||'')}}});
A.pc_reset=()=>{pcPre={};rerender()};
A.pc_po=()=>{const d=Object.assign(pcDef(),pcPre);if(!(+d.cny>0))return toast('Nhập giá 1688 trước',true);const qty=Math.max(1,Math.round(+d.qty||1));
 const o=newPO({name:'Nhập thử: '+String(d.title||'mẫu mới').slice(0,60),wh:d.wh||S.settings.wh[0]?.id,rate:+d.rate||S.settings.rate,note:'Tạo từ Máy tính giá nhập'+(d.comp?` · giá đối thủ ${vnd(+d.comp)}`:'')});
 o.items.push({id:uid(),title:String(d.title||'Sản phẩm mới').slice(0,120),variant:'',sku:'',qty,price:null,target:+d.cny,link:''});refresh();toast('Đã tạo đơn nhập nháp '+o.code+' – vào Đơn nhập để dán link 1688 và chọn phân loại');location.hash='po~'+o.id};
A.pc_from=e=>{const x=TTD().p.find(y=>String(y.id)===e.dataset.id);if(!x)return;const F=ttF.p;pcPre={title:F.title(x).slice(0,120),shop:F.shop(x),s30:F.s30(x),comp:F.min(x)||'',pid:x.id};location.hash='#tinh-gia'};
A.pc_save=()=>{const d=Object.assign(pcDef(),pcPre),r=pcCalc(d);
 S.mk.push({id:uid(),kind:'trend',title:String(d.title||'Mẫu mới').slice(0,150),src:'TikToday',link:d.pid?'https://tiktoday.vn/dashboard/products/'+d.pid:'',metric:`Giá 1688 ¥${d.cny||'?'} · giá vốn ${vnd(r.cost)} · đối thủ ${vnd(r.cp)} · lãi ${r.sc[0]?r.sc[0][1].mg.toFixed(1)+'%':'?'} · giá tối thiểu ${r.pmin?vnd(r.pmin):'?'}`,hook:'',idea:'',owner:authUid,status:r.sc[0]&&r.sc[0][1].mg>=10?'Nên nhập thử':'Mới',created:Date.now(),by:authUid});refresh();toast('Đã lưu vào Nghiên cứu xu hướng')};
/* ---------- 3. THEO DÕI ĐỐI THỦ ---------- */
const pins=()=>S.mk.filter(x=>x.kind==='pin');
function pinNow(p){const D=TTD(),F=ttF.p;if(p.type==='p'){const x=D.p.find(y=>String(y.id)===String(p.ref));if(!x)return null;return{min:F.min(x)||null,max:F.max(x)||null,s30:F.s30(x)||0,g30:F.g30(x)||0,kol:F.kol(x)||0}}
 const L=D.p.filter(x=>F.shop(x)===p.ref);if(!L.length)return null;return{n:L.length,s30:sum(L,F.s30),g30:sum(L,F.g30),min:Math.min(...L.map(F.min).filter(Boolean))||null}}
function pinSnap(){if(!['admin','mkt'].includes(role()))return;let ch=false;const now=Date.now();
 pins().forEach(p=>{const c=pinNow(p);if(!c)return;const sn=p.snaps||(p.snaps=[]),last=sn[sn.length-1];const same=last&&last.min===c.min&&last.s30===c.s30;
  if(last&&(same||now-last.t<20*3600e3)){if(!same&&now-last.t<20*3600e3){Object.assign(last,c);ch=true}return}
  sn.push(Object.assign({t:now},c));if(sn.length>12)sn.splice(0,sn.length-12);ch=true;
  if(last){const al=[];if(last.min&&c.min&&c.min<=last.min*0.95)al.push(`giảm giá ${vnd(last.min)} → ${vnd(c.min)}`);if(last.s30>20&&c.s30>=last.s30*1.3)al.push(`bán tăng ${Math.round((c.s30/last.s30-1)*100)}% (${num(last.s30)} → ${num(c.s30)}/30 ngày)`);
   if(al.length){p.alert={t:now,txt:al.join(', ')};['admin','mkt'].forEach(r=>notifyRole(r,`Đối thủ ${p.title.slice(0,40)}: ${al.join(', ')}`,'thi-truong~pin'))}}});
 if(ch)save()}
A.pin_add=e=>{const t=e.dataset.t,ref=e.dataset.v;if(pins().some(p=>p.type===t&&String(p.ref)===String(ref)))return toast('Đang theo dõi rồi');
 let title=ref;if(t==='p'){const x=TTD().p.find(y=>String(y.id)===String(ref));title=x?ttF.p.title(x).slice(0,120):ref}
 S.mk.push({id:uid(),kind:'pin',type:t,ref:String(ref),title:'' +title,snaps:[],created:Date.now(),by:authUid});pinSnap();refresh();toast('Đã ghim theo dõi')};
const unesc=t=>{const d=document.createElement('textarea');d.innerHTML=t;return d.value};
A.pin_off=e=>{const p=pins().find(p=>p.type===e.dataset.t&&String(p.ref)===String(e.dataset.v));if(p){S.mk=S.mk.filter(x=>x.id!==p.id);refresh();toast('Đã bỏ theo dõi')}};
A.pin_del=e=>{if(!confirm('Bỏ theo dõi?'))return;S.mk=S.mk.filter(x=>x.id!==e.dataset.id);refresh()};
const spark=(a,f)=>{const v=a.map(f).filter(x=>x!=null);if(v.length<2)return '';const mx=Math.max(...v)||1;return `<span class="spark">${v.map(x=>`<i style="height:${Math.max(2,Math.round(x/mx*22))}px"></i>`).join('')}</span>`};
function pinTab(){const L=pins();if(!L.length)return '<div class="card empty" style="text-align:left;line-height:1.8"><b>Chưa ghim đối thủ nào.</b><br>Ở tab Sản phẩm bán chạy bấm <b>📌</b> để ghim sản phẩm, ở tab Đối thủ bấm <b>📌 Theo dõi shop</b>. App lưu số liệu mỗi lần cập nhật (tự cập nhật hằng tuần), báo khi đối thủ giảm giá ≥5% hoặc bán tăng ≥30%.</div>';
 return `<div class="card" style="padding:4px 10px"><div class="scroll"><table><thead><tr><th>Đang theo dõi</th><th>Loại</th><th class="right">Giá thấp nhất</th><th class="right">Bán 30 ngày</th><th>Diễn biến bán</th><th>Cảnh báo gần nhất</th><th>Cập nhật</th><th></th></tr></thead><tbody>${L.map(p=>{const sn=p.snaps||[],c=sn[sn.length-1]||{},pv=sn[sn.length-2];
  return `<tr><td><b>${esc(p.title)}</b></td><td>${p.type==='p'?'Sản phẩm':'Shop'}</td><td class="right num">${c.min?vnd(c.min):'—'}${pv&&pv.min&&c.min&&c.min!==pv.min?`<div class="srct" style="color:${c.min<pv.min?'var(--bad)':'var(--ok)'}">${c.min<pv.min?'▼':'▲'} từ ${vnd(pv.min)}</div>`:''}</td><td class="right num">${c.s30!=null?num(c.s30):'—'}${pv&&pv.s30?`<div class="srct">${dl(c.s30,pv.s30)}</div>`:''}</td><td>${spark(sn,s=>s.s30)}</td><td class="small" style="max-width:260px">${p.alert?`<span style="color:var(--bad)">${esc(p.alert.txt)}</span><div class="srct">${fdt(p.alert.t)}</div>`:'<span class="mute">—</span>'}</td><td class="small">${c.t?fdt(c.t):'chưa có số liệu'}</td><td><button class="btn s g" data-act="pin_del" data-id="${esc(p.id)}">Bỏ</button></td></tr>`}).join('')}</tbody></table></div></div><p class="small mute" style="margin-top:8px">Số liệu theo dõi được cập nhật mỗi khi bấm Cập nhật từ TikToday / Kalodata, và tự cập nhật mỗi tuần khi quản trị hoặc marketing mở app (cần tiện ích). Sản phẩm ghim được tìm thêm theo tên khi cập nhật Kalodata.</p>`}
/* gắn vào trang Thị trường TikTok: tab Theo dõi, nút ghim, nút Tính giá */
(()=>{const P=PAGES['thi-truong'],R=P.render;P.render=a=>{if(a==='pin')ttTab='pin';let h=R(a);if(typeof h!=='string')return h;
 h=h.replace(/(\['vid','Video bán hàng',\d+\]|data-act="tt_tab" data-v="vid"[^>]*>[^<]*(?:<span[^>]*>\d+<\/span>)?<\/button>)/,m=>m+`<button data-act="tt_tab" data-v="pin" class="${ttTab==='pin'?'on':''}">📌 Đối thủ theo dõi <span class="n">${pins().length}</span></button>`);
 if(ttTab==='pin'){h=h.replace(/(<div class="card" style="border-radius:0 0 8px 8px;margin-bottom:12px">[\s\S]*?<\/div><\/div>)[\s\S]*$/,'$1'+pinTab())}
 if(ttTab==='shop')h=h.replace(/<tr><td><b>([^<]+)<\/b><\/td>/g,(m,n)=>{const on=pins().some(p=>p.type==='s'&&p.ref===unesc(n));return `<tr><td><div class="row" style="gap:8px;flex-wrap:nowrap;justify-content:space-between"><b>${n}</b><button class="btn s ${on?'on':''}" data-act="${on?'pin_off':'pin_add'}" data-t="s" data-v="${n}">${on?'✓ Theo dõi':'📌 Theo dõi'}</button></div></td>`});
 return h}})();
/* tự cập nhật thị trường mỗi tuần (quản trị / marketing, có tiện ích) */
/* cập nhật Kalodata: tìm thêm tên sản phẩm đang ghim */
(()=>{const o=A.kd_run;A.kd_run=async()=>{const base=ttKw(),pk=pins().filter(p=>p.type==='p').map(p=>String(p.title).split(/\s+/).slice(0,6).join(' ')).filter(Boolean);
 const save0=local.ttKw;local.ttKw=[...base,...pk].slice(0,8);try{await o()}finally{local.ttKw=save0;saveLocal()}pinSnap()}})();
(()=>{const o=A.tt_run;A.tt_run=async()=>{await o();pinSnap()}})();
(()=>{const o=A.kd_get;A.kd_get=async()=>{await o();pinSnap()}})();

/* ---------- 4. TỶ GIÁ TỰ CẬP NHẬT ---------- */
async function rateSync(force){if(!isAdmin())return;const r=S.settings.rateAuto||{};if(r.off&&!force)return;if(!force&&r.at&&Date.now()-r.at<20*3600e3)return;
 try{const c=new AbortController(),tm=setTimeout(()=>c.abort(),8000);const j=await (await fetch('https://open.er-api.com/v6/latest/CNY',{signal:c.signal,referrerPolicy:'no-referrer'})).json();clearTimeout(tm);
  const mid=j&&j.rates&&+j.rates.VND;if(!(mid>1000&&mid<10000))throw new Error('Dữ liệu tỷ giá lạ');
  const add=r.add!=null?+r.add:Math.round((S.settings.rate||mid)-mid);const nr=Math.round(mid+add);
  S.settings.rateAuto={mid:Math.round(mid*10)/10,add,at:Date.now(),src:'open.er-api.com',off:!!r.off,prev:S.settings.rate};if(!r.off)S.settings.rate=nr;save();if(force)toast(`Tỷ giá thị trường ${num(mid)}đ/¥ · áp dụng ${num(S.settings.rate)}đ/¥`)}
 catch(e){if(force)toast('Không lấy được tỷ giá: '+(e.message||e),true)}}
setInterval(()=>{try{if(me())rateSync(false)}catch(e){}},90000);setTimeout(()=>{try{if(me())rateSync(false)}catch(e){}},15000);
A.rate_now=()=>rateSync(true);
A.rate_set=()=>{const r=S.settings.rateAuto||{};modal('Tỷ giá tệ',`<p class="small">Tỷ giá thị trường (trung bình): <b>${r.mid?num(r.mid)+'đ/¥':'chưa lấy'}</b>${r.at?' · cập nhật '+fdt(r.at):''}. Tỷ giá dùng trong app = tỷ giá thị trường + chênh lệch (phí đổi tệ / chênh lệch người bán tệ).</p>
 <label>Chênh lệch cộng thêm (đ/¥)<input name="add" type="number" value="${r.add??''}"></label><label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" name="auto" ${r.off?'':'checked'} style="width:18px;height:18px">Tự cập nhật mỗi ngày</label><label>Hoặc đặt cố định (đ/¥) khi tắt tự cập nhật<input name="fix" type="number" value="${S.settings.rate}"></label>`,d=>{
  const off=!d.auto;S.settings.rateAuto=Object.assign({},r,{add:n2(d.add),off});if(off&&n2(d.fix))S.settings.rate=n2(d.fix);else if(r.mid)S.settings.rate=Math.round(r.mid+(n2(d.add)||0));closeModal();refresh();if(!off)rateSync(true)},'Lưu')};
(()=>{const P=PAGES['cai-dat'],R=P.render;P.render=a=>{const r=S.settings.rateAuto||{};return R(a).replace('<div class="card"><h3>Người phụ trách</h3>',`<div class="card"><h3>Tỷ giá tệ</h3><p class="small">Đang dùng <b>${num(S.settings.rate)}đ/¥</b>${r.mid&&!r.off?` = thị trường ${num(r.mid)} + chênh lệch ${num(r.add)} · tự cập nhật ${fdt(r.at)}`:r.off?' (cố định)':''}</p><div class="row"><button type="button" class="btn s" data-act="rate_set">Thiết lập</button><button type="button" class="btn s g" data-act="rate_now">Cập nhật ngay</button></div></div><div class="card"><h3>Người phụ trách</h3>`)}})();

/* ---------- 5. GỢI Ý TRẢ LỜI KHÁCH ---------- */
const INT=[['addr',/(ở|o) (đâu|dau)|địa chỉ|dia chi|cửa hàng ở|shop ở|xem trực tiếp|qua lấy|ghé|mấy giờ mở|giờ mở cửa/i],
 ['ship',/ship|giao|bao lâu|mấy ngày|may ngay|khi nào (nhận|tới|đến)|vận chuyển|hoả tốc|hỏa tốc|freeship|phí vận/i],
 ['gia',/giá|bao nhiêu|nhiêu tiền|\bbn\b|\bgia\b|price|sale|giảm|rẻ/i],['con',/còn (hàng|không|ko|k\b|màu|size)|có sẵn|hết hàng|có hàng|con hang|còn ko|còn k\b/i],
 ['loi',/lỗi|hỏng|hư\b|không nhận|ko nhận|liệt|double|chập|không lên|ko lên|bị (đơ|lag|kẹt)|kẹt phím|chết phím|nhảy phím/i],['bh',/bảo hành|\bbh\b|đổi mới/i],
 ['drv',/driver|phần mềm|\bapp\b|cài đặt|hướng dẫn|cách (dùng|chỉnh|kết nối|đổi|bật|tắt)|macro|rgb|đổi led|rapid|kết nối|pair|\bfn\b/i],['tra',/đổi trả|trả hàng|hoàn tiền|đổi (màu|mẫu|sang)|refund/i],
 ['tv',/tư vấn|tu van|nên mua|gợi ý|chọn (mẫu|giúp)|dưới \d|tầm \d|khoảng \d|tầm giá|budget|mẫu nào|loại nào/i],['sw',/loại switch|switch gì|trục gì|layout|mấy phím|hotswap|dpi|cảm biến|pin\b|sạc|thông số/i]];
const INTL={addr:'địa chỉ / giờ mở cửa',ship:'giao hàng',gia:'hỏi giá',con:'còn hàng',loi:'báo lỗi',bh:'bảo hành',drv:'hướng dẫn / driver',tra:'đổi trả',tv:'nhờ tư vấn',sw:'thông số'};
const CATS=[['tool','dụng cụ',/d[uụ]ng c[uụ]|th[aá]o keycap|nh[ổo] switch|k[eẹ]p g[aắ]p/i],['ke','kệ / giá đỡ',/(^|\s)k[eệ](\s|$)|gi[aá] đ[oỡ]|gi[aá] treo/i],['acc','phụ kiện',/t[uú]i đ[uự]ng|d[aâ]y treo|m[oó]c treo|\bfeet\b|ch[aâ]n (ch[oố]ng|đ[eế])|d[aâ]y c[aá]p|\bc[aá]p\b|k[eê] tay|v[eệ] sinh|b[oọ]c|t[aấ]m ch[eắ]n|l[oó]t ph[ií]m|foam|stab/i],['pad','lót chuột',/l[oó]t chu[oộ]t|mouse ?pad|b[aà]n di/i],['kc','keycap',/keycap|key cap|n[uú]t ph[ií]m/i],['sw','switch',/\bswitch|tr[uụ]c\b/i],['hp','tai nghe',/tai nghe|headphone|headset|earbud/i],['ms','chuột',/chu[oộ]t|mouse/i],['kb','bàn phím',/b[aà]n ph[ií]m|keyboard|ph[ií]m c[oơ]/i]];
const catOfText=t=>{const c=CATS.find(([k,l,re])=>re.test(t));return c?c[0]:''};
const RQSTOP=new Set('ban phim chuot co con khong ko k gia bao nhieu shop ak a oi minh em anh chi cho hoi mau nay loai cai ship giao nhanh ha noi hcm sai gon tp o dau dia chi mat may ngay phi tu van giup moi mua bi liet space nut tam duoi tren khoang trieu tr k nghin day khong day co day nen the nao duoc va voi la thi de hay nhe a hang ve den toi minh can dung choi game lam viec van phong ban hanh doi tra bh loi hong nhan khi nao bao lau mau trang den hong xanh do tim vang ban trang ban den chu'.split(' '));
function prodIndex(){const k='pi'+SP('prods').length;if(spCache._pi&&spCache._pi.k===k)return spCache._pi.v;const g={},sold={};(REP().s30||[]).forEach(r=>sold[r[0]]=(sold[r[0]]||0)+(+r[4]||0));
 SP('prods').filter(v=>v.status!=='inactive'&&!v.combo).forEach(v=>{const G=g[v.pid]=g[v.pid]||{name:v.name,type:v.type,v:[],tok:new Set(),s30:0,cat:''};G.v.push(v);G.s30+=sold[v.sku]||0;norm(v.name+' '+v.sku).split(/[^a-z0-9]+/).filter(t=>t.length>=2).forEach(t=>G.tok.add(t))});
 const v=Object.values(g);v.forEach(G=>{G.cat=catOfText(G.name+' '+(G.type||''));G.stock=sum(G.v,x=>Math.max(0,+x.stock||0));G.min=Math.min(...G.v.map(x=>+x.price||0).filter(Boolean))||0});spCache._pi={k,v};return v}
const budgetOf=q=>{const m=[...norm(q).matchAll(/(duoi|tam|khoang|<|max|toi da|tren|hon)?\s*(\d+(?:[.,]\d+)?)\s*(trieu|tr|cu|k|nghin|ngan)?\b/g)].find(m=>m[3]||+m[2].replace(/[.,]/g,'')>=1000);if(!m)return null;if(!m[3])m[2]=m[2].replace(/[.,]/g,'');let n=+m[2].replace(',','.');n*=/trieu|tr|cu/.test(m[3]||'')?1e6:/k|nghin|ngan/.test(m[3]||'')?1e3:1;return{n,over:/tren|hon/.test(m[1]||'')}};
function findProds(q){const cat=catOfText(q),t=norm(q).split(/[^a-z0-9]+/).filter(x=>x.length>=2&&!RQSTOP.has(x));
 const P=prodIndex().filter(G=>!cat||!G.cat||G.cat===cat);if(!t.length)return[];
 return P.map(G=>{const hit=t.filter(x=>G.tok.has(x)),model=hit.filter(x=>/\d/.test(x)||x.length>=4);return{G,s:hit.length+model.length*2,model:model.length}}).filter(x=>x.model>0||x.s>=2).sort((a,b)=>b.s-a.s||b.G.s30-a.G.s30).slice(0,4).map(x=>x.G)}
function suggestProds(q,cat){const a=suggestProds0(q,cat,1);return a.length?a:suggestProds0(q,cat,0)}
function suggestProds0(q,cat,strict){const b=budgetOf(q),wl=strict&&/không dây|khong day|wireless|bluetooth|2\.4/i.test(q),wd=strict&&/có dây|co day/i.test(q)&&!/không dây|khong day|wireless/i.test(q);
 return prodIndex().filter(G=>G.stock>0&&(!cat||G.cat===cat)&&(cat!=='kb'&&cat!=='ms'&&cat!=='hp'||G.min>=150000)&&(!b||(b.over?G.min>=b.n:G.min<=b.n))&&(!wl||/không dây|wireless|bluetooth|2\.4|3 mode|tri.?mode|ba chế độ|mode/i.test(G.name+' '+G.v.map(v=>v.vt).join(' ')))&&(!wd||!/không dây|wireless/i.test(G.name))).sort((a,c)=>c.s30-a.s30).slice(0,3)}
let rqQ='',rqPick='';
function rqBuild(){const b=typeof bot==='function'?bot():{},q=rqQ,lk=S.settings.linkHdsd||'',dr=S.settings.linkDriver||'';
 let ints=INT.filter(([k,re])=>re.test(q)).map(x=>x[0]);if(ints.includes('loi'))ints=ints.filter(i=>i!=='bh');
 const cat=catOfText(q),ps=rqPick?prodIndex().filter(G=>G.name===rqPick):findProds(q),G=ps[0];
 const inS=G?G.v.filter(v=>+v.stock>0):[],allOut=G&&!inS.length;
 const vlist=G?G.v.map(v=>`${v.vt||'Mặc định'}: ${vnd(v.price)}${v.cmp>v.price?' (giá gốc '+vnd(v.cmp)+')':''}${+v.stock>0?' – còn hàng':' – tạm hết'}`).join('\n'):'';
 const S2=[],nm=G?G.name:'';const alt=G&&allOut?suggestProds('',G.cat).filter(x=>x!==G)[0]:null;
 if(ints.includes('addr'))S2.push(['Địa chỉ & giờ mở cửa',`Dạ shop ở ${b.addr||'(chưa cài địa chỉ – vào Chatbot AI)'} ạ. Giờ mở cửa: ${b.hours||'8:00 – 22:00'}.\nBạn đặt trên Shopee / TikTok Shop của shop để được giao tận nơi và hưởng voucher sàn nhé 💛`]);
 if(ints.includes('ship'))S2.push(['Giao hàng',`Dạ ${b.ship||'shop giao toàn quốc qua đơn vị vận chuyển của sàn.'}\n${/h[aà] n[oộ]i|hn\b/i.test(q)?'Về Hà Nội thường mất khoảng 2–3 ngày':/hcm|s[aà]i g[oò]n|tp\.? ?hcm/i.test(q)?'Trong TP.HCM thường 1–2 ngày':'Thời gian nhận thường 2–4 ngày tuỳ khu vực'}; phí ship sàn tự tính theo địa chỉ khi bạn đặt (thường có mã freeship) ạ.`]);
 const vq=G?G.v.filter(v=>v.vt&&norm(v.vt).split(/[^a-z0-9]+/).filter(w=>w.length>=2).some(w=>(' '+norm(q)+' ').includes(' '+w+' '))):[];
 if(G&&vq.length&&!allOut&&(ints.includes('gia')||ints.includes('con')||!ints.length)){const ok=vq.filter(v=>+v.stock>0),no=vq.filter(v=>!(+v.stock>0)),oth=G.v.filter(v=>+v.stock>0&&!vq.includes(v));
  S2.push(['Phân loại khách hỏi',`Dạ ${nm} ${vq.map(v=>`bản ${v.vt}: ${vnd(v.price)}${+v.stock>0?' – còn hàng':' – hiện tạm hết'}`).join('; ')} ạ.${no.length&&oth.length?`\nBạn có thể chọn ${oth.map(v=>'bản '+(v.vt||'mặc định')).join(', ')} đang có sẵn, hoặc theo dõi shop để được báo khi bản ${no.map(v=>v.vt).join(', ')} về hàng nhé 💛`:ok.length?'\nBạn đặt trực tiếp trên gian hàng giúp shop nhé, đơn trước 16h shop gửi ngay trong ngày 💛':''}`])}
 else if(G&&(ints.includes('gia')||ints.includes('con')||!ints.length||ints.includes('tv')))S2.push(allOut?['Hết hàng',`Dạ ${nm} bên shop hiện đang tạm hết tất cả phân loại ạ 🙏 Shop đang nhập thêm, bạn bấm "Thích" / theo dõi gian hàng để được báo khi có hàng nhé.${alt?`\nNếu bạn cần gấp, mẫu tương tự đang có sẵn: ${alt.name} – từ ${vnd(alt.min)} ạ.`:''}`]
  :['Giá & còn hàng',`Dạ ${nm} bên shop hiện có:\n${vlist}\nBạn chọn phân loại còn hàng rồi đặt trực tiếp trên gian hàng giúp shop nhé, đơn trước 16h shop gửi ngay trong ngày ạ 💛`]);
 if(!G&&(ints.includes('tv')||cat&&(ints.includes('gia')||ints.includes('con')))){const L=suggestProds(q,cat),bd=budgetOf(q);
  S2.push(L.length?['Tư vấn mẫu',`Dạ ${bd?`với tầm giá ${bd.over?'trên':'dưới'} ${vnd(bd.n)}, `:''}shop gợi ý bạn ${L.length} mẫu ${cat?CATS.find(c=>c[0]===cat)[1]:''} đang bán chạy, còn hàng:\n${L.map((x,i)=>`${i+1}. ${x.name} – từ ${vnd(x.min)}`).join('\n')}\nBạn dùng chủ yếu để chơi game hay gõ văn phòng ạ? Shop tư vấn kỹ hơn cho bạn nhé 😊`]
   :['Tư vấn mẫu',`Dạ bạn cho shop xin thêm nhu cầu (chơi game hay làm việc, có dây hay không dây, tầm giá) để shop chọn mẫu hợp nhất ạ 😊`])}
 if(!G&&!ints.includes('tv')&&(ints.includes('gia')||ints.includes('con'))&&!cat&&!ints.includes('ship')&&!ints.includes('addr'))S2.push(['Hỏi lại mẫu',`Dạ bạn gửi giúp shop tên mẫu hoặc ảnh sản phẩm bạn đang xem nhé, shop báo giá và tình trạng hàng ngay ạ 😊`]);
 if(ints.includes('loi'))S2.push(['Báo lỗi / bảo hành',`Dạ shop rất xin lỗi vì trải nghiệm chưa tốt ạ 🙏 ${b.warranty||''}\nBạn gửi giúp shop video tình trạng lỗi + mã đơn, kỹ thuật bên shop kiểm tra và hỗ trợ đổi/sửa ngay cho bạn nhé.${/space|ph[ií]m/i.test(q)?'\nTrong lúc chờ, bạn thử nhổ keycap phím đó ra, vệ sinh và cắm lại switch giúp shop xem có hết không ạ.':''}`]);
 if(ints.includes('bh'))S2.push(['Chính sách bảo hành',`Dạ ${G?nm+' ':'sản phẩm '}bên shop được bảo hành ạ. ${b.warranty||''}\nTrong quá trình dùng có vấn đề gì bạn nhắn shop kèm video + mã đơn, kỹ thuật hỗ trợ ngay nhé 💛`]);
 if(ints.includes('drv'))S2.push(['Hướng dẫn / driver',`Dạ bạn xem hướng dẫn sử dụng tại: ${lk||'(chưa có link HDSD – cài ở CSKH › Mẫu tin nhắn)'}${dr?`\nPhần mềm chỉnh LED, macro, Rapid Trigger: ${dr}`:''}\nBạn làm theo các bước, chỗ nào chưa được nhắn shop hỗ trợ trực tiếp ạ.`]);
 if(ints.includes('tra'))S2.push(['Đổi trả',`Dạ ${b.ret||'shop hỗ trợ đổi trả trong 7 ngày nếu sản phẩm lỗi, sai mẫu.'} Bạn giữ giúp shop hộp và phụ kiện, gửi video mở hộp + mã đơn để shop xử lý nhanh nhé.`]);
 if(ints.includes('sw')&&G)S2.push(['Thông số',`Dạ ${nm} có các phân loại: ${G.v.map(v=>v.vt||'Mặc định').join(', ')}. Thông số chi tiết (switch, kết nối, pin…) bạn xem ở mô tả sản phẩm, hoặc cho shop biết bạn dùng để chơi game hay làm việc, shop tư vấn mẫu hợp nhất ạ.`]);
 mkList('tpl').filter(x=>x.text&&q&&norm(x.title+' '+x.group).split(/\s+/).some(w=>w.length>3&&norm(q).includes(w))).slice(0,2).forEach(x=>S2.push(['Mẫu: '+x.title,String(x.text).replace(/\{link_hdsd\}/g,lk).replace(/\{link_driver\}/g,dr).replace(/\{ten\}/g,'bạn').replace(/\{ma\}/g,'')]));
 if(q.trim()&&!S2.length)S2.push(['Trả lời chung',`Dạ shop cảm ơn bạn đã nhắn ạ 💛 Bạn cho shop xin thêm thông tin (mẫu, phân loại hoặc mã đơn) để shop hỗ trợ chính xác nhé!`]);
 return{ints,ps,G,vlist,S2,cat}}
function rqRes(){const R=rqBuild();
 return `<div class="calc"><div class="card"><div class="row" style="gap:6px;flex-wrap:wrap"><span class="small mute">Nhận ra:</span>${R.ints.length?R.ints.map(i=>`<span class="chip n">${INTL[i]}</span>`).join(''):'<span class="small mute">—</span>'}${R.cat?`<span class="chip o">loại: ${CATS.find(c=>c[0]===R.cat)[1]}</span>`:''}</div>
  <label style="margin-top:10px">Sản phẩm khách hỏi${R.ps.length>1?' (có thể là)':''}<select data-act="rqpick"><option value="">${R.G&&!rqPick?'Tự nhận: '+esc(R.G.name.slice(0,60)):'— không nói mẫu cụ thể / chọn tay —'}</option>${prodIndex().slice().sort((a,b)=>a.name.localeCompare(b.name,'vi')).slice(0,800).map(x=>`<option ${rqPick===x.name?'selected':''}>${esc(x.name.slice(0,90))}</option>`).join('')}</select></label>
  ${R.G?`<div class="small" style="white-space:pre-wrap;margin-top:6px">${esc(R.vlist)}</div>`:''}
  <p class="small mute">Nếu app đoán sai sản phẩm, chọn lại ở ô trên. App chỉ soạn sẵn – nhân viên sao chép rồi tự gửi trên Shopee / TikTok. Địa chỉ, giao hàng, bảo hành, đổi trả lấy từ trang Chatbot AI.</p></div>
 <div>${R.S2.map(([t,x])=>`<div class="sug"><div class="row" style="margin-bottom:6px"><b class="grow">${esc(t)}</b><button class="btn s a" data-act="copy" data-v="${esc(x)}">Sao chép</button></div>${esc(x)}</div>`).join('')||'<div class="card empty">Dán câu hỏi của khách vào ô trên.</div>'}</div></div>`}
page('tra-loi',{t:'Gợi ý trả lời khách',icon:'alert',group:'Vận hành sàn',roles:['admin','kho','mua','mkt'],render(){
 return head('Gợi ý trả lời khách','Chăm sóc khách hàng · dán câu hỏi → chọn câu trả lời → sao chép → gửi trên sàn',rqQ?'<button class="btn" data-act="rq_clear">Câu hỏi mới</button>':'')+
 `<div class="card" style="margin-bottom:12px"><label>Câu hỏi của khách<textarea id="rqq" rows="3" placeholder="VD: AULA F75 bản trắng còn không shop, giá bao nhiêu, bảo hành mấy tháng?">${esc(rqQ)}</textarea></label></div><div id="rqres">${rqRes()}</div>`}});
document.addEventListener('input',ev=>{if(ev.target&&ev.target.id==='rqq'){rqQ=ev.target.value;rqPick='';clearTimeout(window._rqT);window._rqT=setTimeout(()=>{const r=$('#rqres');if(r)r.innerHTML=rqRes()},300)}});
A.ch_rqpick=e=>{rqPick=e.value;const r=$('#rqres');if(r)r.innerHTML=rqRes()};
A.rq_clear=()=>{rqQ='';rqPick='';rerender();setTimeout(()=>{const t=$('#rqq');if(t)t.focus()},50)};

/* ---------- 6. DÒNG TIỀN 4 TUẦN ---------- */
let cfOpen=null;
function cfData(){const R=REP(),C=CASH(),fee=feePct(),now=T0().getTime(),wk=i=>[now+i*7*864e5,now+(i+1)*7*864e5-1],W=[0,1,2,3].map(i=>({i,a:wk(i)[0],b:wk(i)[1],rows:[]}));
 const put=(t,type,label,amt,note)=>{const w=W.find(x=>t>=x.a&&t<=x.b)||(t<now?W[0]:null);if(w&&amt)w.rows.push({type,label,amt,note})};
 /* tiền sàn về: doanh thu thuần TB/ngày 14 ngày gần nhất × (1 − phí sàn), về sau ~7 ngày */
 const d14=R.d.filter(r=>r[0]>=dAgo(14)&&r[0]<=dAgo(1)&&/shopee|tiktok|lazada/i.test(r[1])),net=sum(d14,r=>+r[2]||0)/14,pos=sum(R.d.filter(r=>r[0]>=dAgo(14)&&r[0]<=dAgo(1)&&!/shopee|tiktok|lazada/i.test(r[1])),r=>+r[2]||0)/14;
 W.forEach(w=>{put(w.a,'in','Tiền sàn về (ước)',Math.round(net*7*(1-fee/100)),`doanh thu sàn TB ${vnd(net)}/ngày − phí ${fee}%`);if(pos)put(w.a,'in','Bán tại cửa hàng / khác (ước)',Math.round(pos*7))});
 /* nhập hàng: PO chờ mua / đang mua chưa trả, yêu cầu thanh toán chờ, cước về VN */
 S.orders.filter(o=>[1,2].includes(pst(o))).forEach(o=>{const left=Math.max(0,poCny(o)-(+o.paidCny||0));if(left>0)put(now+2*864e5,'po',`Nhập hàng ${o.code}`,-Math.round(left*(+o.rate||S.settings.rate)),cny(left))});
 payList().filter(p=>p.status==='Chờ thanh toán'&&!p.po).forEach(p=>put(p.due?new Date(p.due+'T12:00').getTime():now,'po','Thanh toán: '+p.title,-Math.round((+p.cny||0)*S.settings.rate),cny(p.cny)));
 S.orders.filter(o=>[3,4,5,6].includes(pst(o))).forEach(o=>{const w2=whOf(o.wh),v=o.shipVN!=null&&o.shipVN!==''?+o.shipVN:(o.weight?o.weight*(w2.perKg||0):Math.round(poCny(o)*(+o.rate||S.settings.rate)*0.08));
  const eta=o.eta?new Date(o.eta+'T12:00').getTime():(o.created||now)+(S.settings.leadDays||18)*864e5;if(v)put(Math.max(eta,now),'ship',`Cước về VN ${o.code}`,-Math.round(v),o.shipVN!=null?'':'ước tính')});
 /* quỹ tệ còn thiếu cho PO đang chờ */
 /* lương: trả ngày payDay hằng tháng */
 const pd=+S.settings.payDay||5;for(let k=0;k<2;k++){const d=new Date();d.setMonth(d.getMonth()+k,pd);d.setHours(12,0,0,0);const m=ym(new Date(d.getFullYear(),d.getMonth()-1,1).getTime());
  const now=new Date(),cur=m===ym(now.getTime()),dim=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate(),f=cur?dim/Math.max(1,now.getDate()):1;let nos=0;
  const tot=sum(staffList(),u=>{try{const L=(S.luong&&S.luong[u.id])||u,p=pay(Object.assign({},u,L),m);if(!(+L.salary>0)&&!(+L.rate>0))nos++;return L.payType==='hour'?(p.base*f+p.kpi+p.bonus):(p.total||+L.salary||0)}catch(e){return 0}});
  if(d.getTime()>=now.getTime()-864e5){if(tot>0)put(d.getTime(),'luong','Lương tháng '+m.slice(5)+'/'+m.slice(0,4)+(cur?' (ước theo công đến hôm nay)':''),-Math.round(tot),nos?nos+' người chưa thiết lập mức lương':'');else{const w=W.find(x=>d.getTime()>=x.a&&d.getTime()<=x.b);if(w)w.noSal=true}}}
 /* chi phí cố định: TB 8 tuần sổ quỹ Sapo (phiếu chi, trừ nhập hàng) */
 const pay8=C.ok?C.rows.filter(r=>r.sign<0&&r.counted!==false&&r.d>=dAgo(56)&&!/nh[aậ]p h[aà]ng|nh[aà] cung c[aấ]p|ncc|mua h[aà]ng|tr[aả] (ti[eề]n )?h[aà]ng/i.test(r.reason+' '+r.memo)):[];
 const opex=sum(pay8,r=>r.amt)/8;if(opex>0)W.forEach(w=>put(w.a,'opex','Chi phí cố định TB (sổ quỹ)',-Math.round(opex)));
 /* khoản dự kiến nhập tay */
 (S.settings.cfAdj||[]).forEach(x=>put(new Date(x.d+'T12:00').getTime(),x.amt>0?'in':'adj',x.label,+x.amt,'nhập tay'));
 const open=C.ok?C.sum.bal:(+S.settings.cfOpen||0);let bal=open;W.forEach(w=>{w.open=bal;w.in=sum(w.rows.filter(r=>r.amt>0),r=>r.amt);w.out=sum(w.rows.filter(r=>r.amt<0),r=>r.amt);bal+=w.in+w.out;w.close=bal});
 return{W,open,fee,net,src:C.ok?'Sổ quỹ Sapo':'nhập tay',fundCny:sum(S.fund,f=>f.cny)}}
page('dong-tien',{t:'Dòng tiền 4 tuần',icon:'money',group:'Tài chính',roles:['admin'],render(){const D=cfData(),W=D.W,neg=W.find(w=>w.close<0);
 const cat=[['in','+ Tiền vào'],['po','− Nhập hàng / thanh toán Huyền'],['ship','− Cước về VN'],['luong','− Lương'],['opex','− Chi phí cố định'],['adj','− Khoản dự kiến khác']];
 const cell=(w,t)=>{const v=sum(w.rows.filter(r=>r.type===t),r=>r.amt);if(!v&&t==='luong'&&w.noSal)return '<a href="#cham-cong" class="small" title="Chưa có mức lương nào – bấm để thiết lập ở Chấm công & lương">Chưa thiết lập lương ›</a>';return v?`<a href="#" data-act="cf_open" data-v="${w.i}_${t}" style="color:${v<0?'var(--bad)':'var(--ok)'}">${vnd(v)}</a>`:'<span class="mute">—</span>'};
 return head('Dòng tiền 4 tuần tới','Tài chính · dự báo',`<button class="btn" data-act="cf_add">+ Khoản dự kiến</button><button class="btn" data-act="cf_set">Thiết lập</button>`)+
 `${neg?`<div class="card warn" style="margin-bottom:12px"><b>⚠️ Tuần ${fd(ymd(neg.a))} – ${fd(ymd(neg.b))} dự kiến âm ${vnd(neg.close)}</b> – cân nhắc lùi đợt nhập hàng hoặc chuẩn bị thêm tiền.</div>`:''}
 <div class="grid g4" style="margin-bottom:14px">${kpi('Tiền đầu kỳ',vnd(D.open),D.src,'so-quy',true)}${kpi('Quỹ tệ Huyền đang giữ',cny(D.fundCny),'≈ '+vnd(D.fundCny*S.settings.rate),'quy-te')}${kpi('Tiền sàn về / tuần (ước)',vnd(D.net*7*(1-D.fee/100)),'sau phí sàn '+D.fee+'%')}${kpi('Cuối tuần 4',vnd(W[3].close),'',null,W[3].close<0)}</div>
 <div class="card" style="padding:4px 10px"><div class="scroll"><table class="cfw"><thead><tr><th></th>${W.map(w=>`<th>Tuần ${w.i+1}<div class="srct">${fd(ymd(w.a))} – ${fd(ymd(w.b))}</div></th>`).join('')}</tr></thead><tbody>
 <tr><td>Đầu tuần</td>${W.map(w=>`<td class="num">${vnd(w.open)}</td>`).join('')}</tr>${cat.map(([t,l])=>`<tr><td>${l}</td>${W.map(w=>`<td class="num">${cell(w,t)}</td>`).join('')}</tr>`).join('')}
 <tr class="tot"><td>Cuối tuần</td>${W.map(w=>`<td class="num" style="color:${w.close<0?'var(--bad)':'inherit'}">${vnd(w.close)}</td>`).join('')}</tr></tbody></table></div></div>
 ${cfOpen?(()=>{const [i,t]=cfOpen.split('_'),w=W[+i],L=w?w.rows.filter(r=>r.type===t):[];return L.length?`<div class="card" style="margin-top:12px"><h3>Chi tiết tuần ${+i+1}</h3><table><tbody>${L.map(r=>`<tr><td>${esc(r.label)}${r.note?` <span class="small mute">${esc(r.note)}</span>`:''}</td><td class="right num" style="color:${r.amt<0?'var(--bad)':'var(--ok)'}">${vnd(r.amt)}</td></tr>`).join('')}</tbody></table></div>`:''})():''}
 ${(S.settings.cfAdj||[]).length?`<div class="card" style="margin-top:12px"><h3>Khoản dự kiến nhập tay</h3><table><tbody>${S.settings.cfAdj.map((x,k)=>`<tr><td>${fd(x.d)}</td><td>${esc(x.label)}</td><td class="right num">${vnd(x.amt)}</td><td><button class="btn s g" data-act="cf_del" data-v="${k}">Xoá</button></td></tr>`).join('')}</tbody></table></div>`:''}
 <p class="small mute" style="margin-top:10px">Ước tính: tiền sàn về = doanh thu sàn trung bình 14 ngày × (1 − phí sàn); nhập hàng = PO chờ mua/đang mua chưa trả + yêu cầu thanh toán chờ; cước về VN theo cân nặng hoặc 8% tiền hàng; lương trả ngày ${+S.settings.payDay||5} hằng tháng; chi phí cố định = trung bình phiếu chi 8 tuần trên Sổ quỹ Sapo (trừ nhập hàng). Bấm vào số để xem chi tiết.</p>`}});
A.cf_open=e=>{cfOpen=cfOpen===e.dataset.v?null:e.dataset.v;rerender()};
A.cf_add=()=>modal('Khoản dự kiến',`<div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px"><label>Ngày<input name="d" type="date" required value="${today()}"></label><label>Số tiền (đ, chi ghi số âm)<input name="amt" type="number" required placeholder="-5000000"></label></div><label>Nội dung<input name="label" required placeholder="VD: Tiền thuê kho, đặt cọc lô hàng…"></label>`,d=>{S.settings.cfAdj=[...(S.settings.cfAdj||[]),{d:d.d,amt:n2(d.amt)||0,label:d.label}].filter(x=>x.d>=dAgo(7)).slice(-40);closeModal();refresh()},'Thêm');
A.cf_del=e=>{S.settings.cfAdj=(S.settings.cfAdj||[]).filter((x,k)=>k!==+e.dataset.v);refresh()};
A.cf_set=()=>modal('Thiết lập dòng tiền',`<label>Ngày trả lương hằng tháng<input name="pd" type="number" min="1" max="28" value="${+S.settings.payDay||5}"></label><label>Tiền đầu kỳ (dùng khi chưa có Sổ quỹ Sapo)<input name="open" type="number" value="${S.settings.cfOpen??''}"></label>`,d=>{S.settings.payDay=n2(d.pd)||5;S.settings.cfOpen=n2(d.open);closeModal();refresh()});

/* ---------- menu ---------- */
(()=>{const add=(grp,item,after)=>{const g=NAV.find(x=>x[0]===grp);if(!g||!g[3]||g[3].some(y=>y[1]===item[1]))return;const i=after?g[3].findIndex(y=>y[1]===after):-1;g[3].splice(i>=0?i+1:g[3].length,0,item)};
 add('Tài chính',['Lãi theo sản phẩm','lai-sku'],'lai-lo');add('Tài chính',['Dòng tiền 4 tuần','dong-tien'],'lai-sku');add('Nhập hàng Trung Quốc',['Máy tính giá nhập','tinh-gia'],'can-mua');add('Chăm sóc khách hàng',['Gợi ý trả lời khách','tra-loi']);})();
(()=>{Object.keys(PAGES).filter(k=>['lai-sku','tinh-gia','tra-loi','dong-tien'].includes(k)).forEach(k=>{const P=PAGES[k],R=P.render;P.render=a=>typeof fixImgs==='function'?fixImgs(R(a)):R(a)})})();
