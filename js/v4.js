/* =========================================================
   Coobe Store v4 – số liệu đúng như Sapo (API báo cáo), Tổng quan & Báo cáo đầy đủ,
   sắp xếp / lọc, Excel đẹp, tài khoản cho cả đội, kênh bán hàng
   ========================================================= */
(()=>{const st=document.createElement('style');st.textContent=`
.ch2{max-height:300px}.rbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px}.rbar select,.rbar input{width:auto;min-width:130px}
.kr6{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin-top:10px}@media(max-width:1000px){.kr6{grid-template-columns:repeat(3,1fr)}}
.kr6>div{border:1px solid var(--line);border-radius:8px;padding:8px 10px}.kr6 span{font-size:12px;color:var(--mute)}.kr6 b{display:block;font-size:15px}
.hbar{display:grid;grid-template-columns:140px 1fr 110px;gap:10px;align-items:center;padding:5px 0;font-size:13.5px}.hbar i{display:block;height:10px;border-radius:99px;background:var(--soft);overflow:hidden}.hbar i b{display:block;height:100%;border-radius:99px}
.hours{display:grid;grid-template-columns:repeat(24,1fr);gap:3px;align-items:end;height:110px}.hours div{background:var(--brand);border-radius:3px 3px 0 0;min-height:2px;position:relative}.hours div:hover{opacity:.75}
.hl{display:grid;grid-template-columns:repeat(24,1fr);gap:3px;font-size:10px;color:var(--mute);text-align:center;margin-top:3px}
table.st th{cursor:pointer;user-select:none}table.st th:hover{color:var(--brand)}
.pwdwarn{background:#fff7e6;border-bottom:1px solid #ffd591;padding:8px 20px;font-size:14px}.pwdwarn a{font-weight:700}
.plat{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:14px}.plat .card{display:flex;flex-direction:column;gap:8px}.plat img.fav{width:36px;height:36px;border-radius:8px;background:var(--soft)}
.ol .bar2 select[data-act=osort2]{flex:0 0 270px}
.acc td{vertical-align:middle}.chipf{display:inline-flex;gap:4px;align-items:center;background:#eef7ff;color:#0088ff;border-radius:99px;padding:2px 10px;font-size:12.5px;font-weight:600}
`;document.head.appendChild(st)})();

/* ---------- dữ liệu báo cáo Sapo ---------- */
const CHCOL={Shopee:'#ee4d2d',Tiktokshop:'#1f2937',Lazada:'#3b47d6',POS:'#0088ff',Facebook:'#1877f2','Chat OmniAI':'#13c2c2','N/A':'#9aa5b1',Web:'#7a5af8'};
const CHVN={Shopee:'Shopee',Tiktokshop:'TikTok Shop',Lazada:'Lazada',POS:'Tại cửa hàng (POS)',Facebook:'Facebook','Chat OmniAI':'Chat OmniAI','N/A':'Khác / tạo tay',Web:'Website'};
const chv=c=>CHVN[c]||c;const chc=c=>CHCOL[c]||'#9aa5b1';
const RK=['net','gross','disc','ret','ord','qty','gp','cost','ship','mkt','op','cus'];
function REP(){const docs=S.sp.filter(d=>d.ds==='rep'),k=docs.map(d=>d.id+d.at).join('|');if(spCache._rep&&spCache._rep.k===k)return spCache._rep.v;
 const v={d:[],s7:[],s30:[],s90:[],city:[],fee:[],br:[],ct:[],h:Array.from({length:24},()=>[0,0]),w:Array.from({length:7},()=>[0,0]),at:0,ok:false};
 docs.forEach(d=>{try{JSON.parse(d.j).forEach(r=>{v.ok=true;v.at=Math.max(v.at,r.at||0);['d','s7','s30','s90','city','fee','br','ct'].forEach(k=>(r[k]||[]).forEach(x=>v[k].push(x)));
  if(r.hr&&r.hr.h){r.hr.h.forEach((x,i)=>{v.h[i][0]+=x[0];v.h[i][1]+=x[1]});r.hr.w.forEach((x,i)=>{v.w[i][0]+=x[0];v.w[i][1]+=x[1]})}})}catch(e){}});
 const m={};v.city.forEach(r=>{const x=m[r[0]]=m[r[0]]||[r[0],0,0,0];x[1]+=+r[1]||0;x[2]+=+r[2]||0;x[3]+=+r[3]||0});v.city=Object.values(m).sort((a,b)=>b[1]-a[1]);
 spCache._rep={k,v};return v}
const hasRep=()=>REP().ok&&REP().d.length>0;
const T0=()=>{const t=new Date();t.setHours(0,0,0,0);return t};
const dAgo=n=>ymd(T0().getTime()-n*864e5);
const ndays=(a,b)=>Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/864e5)+1;
const PER=[['today','Hôm nay'],['yest','Hôm qua'],['d7','7 ngày qua'],['d30','30 ngày qua'],['m0','Tháng này'],['m1','Tháng trước'],['d90','90 ngày qua'],['y0','Năm nay'],['c','Tuỳ chọn…']];
let RP={p:'d7',from:'',to:'',ch:'',m:'net',top:'qty'};
function perRange(p=RP.p){const t=T0(),T=dAgo(0);
 switch(p){case 'today':return [T,T];case 'yest':return [dAgo(1),dAgo(1)];case 'd7':return [dAgo(6),T];case 'd30':return [dAgo(29),T];case 'd90':return [dAgo(89),T];
  case 'm0':return [T.slice(0,8)+'01',T];case 'm1':return [ymd(new Date(t.getFullYear(),t.getMonth()-1,1).getTime()),ymd(new Date(t.getFullYear(),t.getMonth(),0).getTime())];
  case 'y0':return [T.slice(0,5)+'01-01',T];default:return [RP.from||dAgo(6),RP.to||T]}}
const prevRange=([a,b])=>{const n=ndays(a,b),A=new Date(a+'T00:00:00').getTime();return [ymd(A-n*864e5),ymd(A-864e5)]};
const rrows=(a,b,ch=RP.ch)=>REP().d.filter(r=>r[0]>=a&&r[0]<=b&&(!ch||r[1]===ch));
function rsum(rows){const s=Object.fromEntries(RK.map(k=>[k,0]));rows.forEach(r=>RK.forEach((k,i)=>s[k]+=+r[i+2]||0));s.aov=s.ord?s.net/s.ord:0;s.margin=s.net?s.op/s.net*100:0;return s}
const dl=(a,b,inv)=>{if(!b)return '';const p=Math.round((a-b)/Math.abs(b)*100),up=inv?p<=0:p>=0;return `<span class="${up?'up':'dn'}">${p>=0?'▲':'▼'} ${Math.abs(p)}%</span>`};
const perLab=()=>{const [a,b]=perRange();return a===b?fd(a):fd(a)+' – '+fd(b)};
const mtr=n=>Math.abs(n)>=1e9?num(n/1e9)+' tỷ':Math.abs(n)>=1e6?num(n/1e6)+'tr':Math.abs(n)>=1e3?num(n/1e3)+'k':num(n);
function perBar(withCh=true,extra=''){const [a,b]=perRange();const chs=[...new Set(REP().d.map(r=>r[1]))].sort();
 return `<div class="rbar"><select data-act="rper" aria-label="Khoảng thời gian">${PER.map(([v,l])=>`<option value="${v}" ${RP.p===v?'selected':''}>${l}</option>`).join('')}</select>
 ${RP.p==='c'?`<input type="date" data-act="rfrom" value="${a}" aria-label="Từ ngày"><span>→</span><input type="date" data-act="rto" value="${b}" aria-label="Đến ngày">`:''}
 ${withCh?`<select data-act="rch" aria-label="Kênh bán hàng"><option value="">Tất cả kênh bán</option>${chs.map(c=>`<option value="${esc(c)}" ${RP.ch===c?'selected':''}>${esc(chv(c))}</option>`).join('')}</select>`:''}${extra}
 <span class="small mute">${perLab()} · so với ${(([x,y])=>x===y?fd(x):fd(x)+' – '+fd(y))(prevRange([a,b]))}</span></div>`}
A.ch_rper=e=>{RP.p=e.value;if(e.value==='c'&&!RP.from){RP.from=dAgo(6);RP.to=dAgo(0)}rerender()};A.ch_rfrom=e=>{RP.from=e.value;rerender()};A.ch_rto=e=>{RP.to=e.value;rerender()};A.ch_rch=e=>{RP.ch=e.value;rerender()};A.ch_rm=e=>{RP.m=e.value;rerender()};
A.rtop=e=>{RP.top=e.dataset.v;rerender()};

/* ---------- biểu đồ ---------- */
function buckets(a,b){const n=ndays(a,b),g=n<=62?'d':n<=200?'w':'m',B=[],idx={};const key=s=>{if(g==='d')return s;if(g==='m')return s.slice(0,7);const d=new Date(s+'T00:00:00'),w=(d.getDay()+6)%7;return ymd(d.getTime()-w*864e5)};
 for(let t=new Date(a+'T00:00:00').getTime();t<=new Date(b+'T00:00:00').getTime();t+=864e5){const k=key(ymd(t));if(!(k in idx)){idx[k]=B.length;B.push({k,lab:g==='m'?k.slice(5,7)+'/'+k.slice(0,4):fd(k).slice(0,5),rows:[]})}}
 rrows(a,b).forEach(r=>{const i=idx[key(r[0])];if(i!=null)B[i].rows.push(r)});return {B,g}}
function stackChart(a,b,metric=RP.m){const {B,g}=buckets(a,b),mi=RK.indexOf(metric)+2,chs=[...new Set(rrows(a,b).map(r=>r[1]))];
 B.forEach(x=>{x.v={};x.rows.forEach(r=>x.v[r[1]]=(x.v[r[1]]||0)+(+r[mi]||0));x.t=sum(Object.values(x.v),v=>Math.max(0,v));x.o=sum(x.rows,r=>+r[6]||0)});
 const mx=Math.max(1,...B.map(x=>x.t)),mo=Math.max(1,...B.map(x=>x.o)),W=760,H=230,L=46,bw=(W-L)/Math.max(1,B.length),every=Math.ceil(B.length/16),money=metric!=='ord'&&metric!=='qty';
 const pts=B.map((x,i)=>`${L+i*bw+bw/2},${H-x.o/mo*(H-14)}`).join(' ');
 return `<svg class="ch2" viewBox="0 0 ${W} ${H+24}" width="100%" role="img" aria-label="Biểu đồ">${[.25,.5,.75,1].map(f=>`<line x1="${L}" x2="${W}" y1="${H-(H-10)*f}" y2="${H-(H-10)*f}" stroke="var(--line)"/><text x="${L-6}" y="${H-(H-10)*f+4}" font-size="10" text-anchor="end" fill="var(--mute)">${mtr(mx*f)}</text>`).join('')}
 ${B.map((x,i)=>{let y=H;const tip=`${x.lab}${g==='w'?' (tuần)':''}\n${chs.map(c=>x.v[c]?`${chv(c)}: ${money?vnd(x.v[c]):num(x.v[c])}`:'').filter(Boolean).join('\n')}\nTổng: ${money?vnd(x.t):num(x.t)} · ${num(x.o)} đơn`;
  return `<g><title>${esc(tip)}</title><rect x="${L+i*bw}" y="0" width="${bw}" height="${H}" fill="transparent"/>${chs.map(c=>{const v=Math.max(0,x.v[c]||0),h=v/mx*(H-10);y-=h;return h?`<rect x="${L+i*bw+bw*.16}" y="${y}" width="${bw*.68}" height="${h}" fill="${chc(c)}" rx="2"/>`:''}).join('')}</g>${i%every===0?`<text x="${L+i*bw+bw/2}" y="${H+15}" font-size="10" text-anchor="middle" fill="var(--mute)">${x.lab}</text>`:''}`}).join('')}
 ${metric!=='ord'&&B.length>1?`<polyline points="${pts}" fill="none" stroke="#faad14" stroke-width="2"/>`:''}</svg>
 <div class="row small" style="gap:14px;margin-top:4px">${chs.map(c=>`<span><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${chc(c)};margin-right:5px"></i>${esc(chv(c))}</span>`).join('')}${metric!=='ord'?'<span><i style="display:inline-block;width:14px;height:2px;background:#faad14;margin-right:5px;vertical-align:middle"></i>Số đơn</span>':''}<span class="mute">· ${g==='d'?'theo ngày':g==='w'?'theo tuần':'theo tháng'} · rê chuột vào cột để xem chi tiết</span></div>`}
const hbar=(lab,v,mx,txt,col='var(--brand)')=>`<div class="hbar"><span title="${esc(lab)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(lab)}</span><i><b style="width:${mx?Math.max(1,v/mx*100):0}%;background:${col}"></b></i><span class="right num">${txt}</span></div>`;

/* ---------- bảng sắp xếp được (bấm tiêu đề cột: cao → thấp, bấm lần nữa: thấp → cao) ---------- */
let TS={};window._tbl={};
function stable(id,cols,rows,o={}){const s=TS[id]||o.def||{};let R=rows.slice();
 if(s.k){R.sort((a,b)=>{const x=a[s.k],y=b[s.k];return (typeof x==='number'||typeof y==='number'?(+x||0)-(+y||0):String(x??'').localeCompare(String(y??''),'vi'))*s.d})}
 window._tbl[id]={cols,rows:R,name:o.name||id};const lim=o.limit||R.length;
 return `<div class="scroll"><table class="st"><thead><tr>${cols.map(c=>!c.l?'<th></th>':`<th class="${c.num?'right':''}" data-act="tsort" data-t="${id}" data-k="${c.k}" title="Bấm để sắp xếp">${c.l}${s.k===c.k?(s.d<0?' ▼':' ▲'):' <span class="mute" style="font-weight:400">↕</span>'}</th>`).join('')}</tr></thead>
 <tbody>${R.slice(0,lim).map(r=>`<tr ${r._go?`class="click" data-act="gohash" data-v="${esc(r._go)}"`:''}>${cols.map(c=>`<td class="${c.num?'right num':''}">${c.f?c.f(r[c.k],r):esc(r[c.k]??'')}</td>`).join('')}</tr>`).join('')}</tbody>
 ${o.total?`<tfoot><tr>${cols.map((c,i)=>`<td class="${c.num?'right num':''}">${i===0?'Tổng ('+R.length+')':c.sum?(c.f?c.f(sum(R,r=>+r[c.k]||0),{}):num(sum(R,r=>+r[c.k]||0))):''}</td>`).join('')}</tr></tfoot>`:''}</table></div>${R.length>lim?`<div class="row" style="justify-content:center;padding:10px"><button class="btn s" data-act="tmore" data-t="${id}">Xem thêm ${R.length-lim} dòng</button></div>`:''}`}
let TL={};A.tmore=e=>{TL[e.dataset.t]=(TL[e.dataset.t]||100)+300;rerender()};
A.tsort=e=>{const t=e.dataset.t,k=e.dataset.k,s=TS[t]||{};TS[t]={k,d:s.k===k?-s.d:-1};rerender()};
A.gohash=e=>{location.hash=e.dataset.v};
A.texport=e=>{const t=window._tbl[e.dataset.t];if(!t)return;const C=t.cols.filter(c=>c.k!=='img');xlsxOut(norm(t.name||'bao-cao').replace(/[^a-z0-9]+/g,'-')+'-'+today()+'.xlsx',[C.map(c=>c.l.replace(/<[^>]+>/g,'')),...t.rows.map(r=>C.map(c=>{const v=r[c.k];return c.x?c.x(v,r):(typeof v==='number'?Math.round(v*100)/100:v??'')}))],null,{title:t.name,total:true,sum:C.map(c=>!!c.sum)})};
const xbtn=id=>`<button class="btn s" data-act="texport" data-t="${id}">${svg('down')}Xuất Excel</button>`;

/* ---------- Excel đẹp (tiêu đề, khung, màu, định dạng số, cố định dòng đầu, lọc) ---------- */
let _xl;const loadXL=()=>_xl||(_xl=new Promise((res,rej)=>{if(window.ExcelJS)return res();const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js';s.onload=res;s.onerror=()=>{_xl=null;rej()};document.head.append(s)}));
const _xlsxOut=xlsxOut;
xlsxOut=async function(name,rows,cols,opt={}){if(!rows||!rows.length)return toast('Không có dữ liệu để xuất',true);
 try{await loadXL()}catch(e){return _xlsxOut(name,rows,cols)}
 try{const wb=new ExcelJS.Workbook();wb.creator='Coobe Store';wb.created=new Date();
  const nc=rows[0].length,title=(opt.title||name.replace(/\.xlsx$/i,'').replace(/[-_]+/g,' ').replace(/\d{4} \d{2} \d{2}$/,'')).trim();
  const ws=wb.addWorksheet((opt.sheet||'Coobe Store').slice(0,30),{views:[{state:'frozen',ySplit:3,xSplit:opt.xSplit||0}],pageSetup:{orientation:nc>7?'landscape':'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0,paperSize:9}});
  const B={style:'thin',color:{argb:'FFD9DEE5'}},bd={top:B,left:B,bottom:B,right:B};
  ws.mergeCells(1,1,1,nc);const c1=ws.getCell(1,1);c1.value='COOBE STORE · '+title.toUpperCase();c1.font={bold:true,size:15,color:{argb:'FF182537'}};c1.alignment={vertical:'middle'};ws.getRow(1).height=28;
  ws.mergeCells(2,1,2,nc);const c2=ws.getCell(2,1);c2.value=`Xuất lúc ${fdt(Date.now())} · ${rows.length-1} dòng · người xuất: ${me()?.name||''}`;c2.font={italic:true,size:9,color:{argb:'FF6B7480'}};
  const hr=ws.addRow(rows[0].map(x=>String(x)));hr.height=30;hr.eachCell(c=>{c.font={bold:true,color:{argb:'FFFFFFFF'},size:11};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF0088FF'}};c.alignment={vertical:'middle',horizontal:'center',wrapText:true};c.border=bd});
  const isNumCol=rows[0].map((_,j)=>rows.slice(1).some(r=>typeof r[j]==='number'));
  rows.slice(1).forEach((r,i)=>{const row=ws.addRow(r.map(v=>v==null?'':v));row.eachCell({includeEmpty:true},(c,j)=>{c.border=bd;c.font={size:10.5};
   if(typeof c.value==='number'){c.numFmt=Number.isInteger(c.value)?'#,##0':'#,##0.0#';c.alignment={horizontal:'right',vertical:'top'}}else c.alignment={vertical:'top',wrapText:String(c.value).length>45};
   if(i%2)c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF4F7FB'}}})});
  if(opt.total&&rows.length>2){const tr=ws.addRow(rows[0].map((_,j)=>j===0?'TỔNG CỘNG':(opt.sum?opt.sum[j]:isNumCol[j])?{formula:`SUBTOTAL(9,${ws.getColumn(j+1).letter}4:${ws.getColumn(j+1).letter}${rows.length+2})`}:''));tr.eachCell({includeEmpty:true},c=>{c.font={bold:true};c.border=bd;c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFE6F3FF'}};c.numFmt='#,##0'})}
  rows[0].forEach((h,j)=>{let w=cols&&cols[j];if(!w){w=String(h).length+2;rows.slice(1,400).forEach(r=>{w=Math.max(w,Math.min(48,String(r[j]??'').length+2))})}ws.getColumn(j+1).width=Math.max(8,Math.min(60,w))});
  ws.autoFilter={from:{row:3,column:1},to:{row:3,column:nc}};
  const buf=await wb.xlsx.writeBuffer(),url=URL.createObjectURL(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);toast('Đã xuất '+name)}
 catch(e){console.warn(e);_xlsxOut(name,rows,cols)}};

/* ---------- lưu báo cáo từ tiện ích 1.7 ---------- */
(()=>{const o=sapoApply;sapoApply=function(){const R=sapoBusy?sapoBusy.res.slice():[];R.forEach(d=>{if(d.x&&d.x.rep&&isAdmin())putDS(d.x.store,'rep',[d.x.rep],d.x.at||Date.now())});o();spCache={}}})();

/* ---------- TỔNG QUAN như Sapo, số đúng như Sapo ---------- */
const _tqOld=PAGES['tong-quan'].render;
function todoCard(){const all=SP('orders'),c=k=>all.filter(o=>ost(o)===k).length,lt=all.filter(o=>lateShip(o)||soonShip(o)).length,ov=all.filter(overdue).length;
 const L=[['Chờ xác nhận','#don-hang~xacnhan',c('xacnhan'),1],['Chờ xử lý','#don-hang~xuly',c('xuly'),1],['Chờ đóng gói','#don-hang~donggoi',c('donggoi'),1],['Chờ bàn giao','#ban-giao',c('bangiao')],['Đang giao','#don-hang~danggiao',c('danggiao')],['Hoàn / trả hàng','#don-hang~hoan',c('hoan')],['Sắp / trễ hạn bàn giao','#don-hang~tre',lt,1],['Giao quá hạn','#van-chuyen',ov,1],['Hàng hoàn chưa nhập Sapo','#hoan',S.rma.filter(x=>!x.sapo&&x.status!=='Xong').length]];
 return `<div class="card"><h3 style="margin-bottom:6px">Đơn hàng cần xử lý</h3><div class="grid g3" style="gap:0 20px">${[0,3,6].map(i=>`<div class="todo">${L.slice(i,i+3).map(([l,h,n,hot])=>`<a href="${h}"><span>${l}</span><b class="${hot&&n?'hot':''}">${num(n)}</b></a>`).join('')}</div>`).join('')}</div></div>`}
PAGES['tong-quan'].render=function(a){
 if(!isAdmin()||!hasRep())return _tqOld(a)+(isAdmin()?`<div class="card warn" style="margin-top:16px"><b>Số liệu kinh doanh chưa khớp Sapo?</b> Cài tiện ích <b>1.7</b> rồi bấm <b>Đồng bộ Sapo</b> – app sẽ lấy đúng báo cáo của Sapo (doanh thu thuần, lợi nhuận, chi phí sàn, xem được 13 tháng).</div>`:'');
 const u=me(),[pa,pb]=perRange(),[qa,qb]=prevRange([pa,pb]),c=rsum(rrows(pa,pb)),p=rsum(rrows(qa,qb)),R=REP(),h=new Date().getHours(),t0=today();
 const n=ndays(pa,pb),sk=n<=7?'s7':n<=30?'s30':'s90',skl=n<=7?'7 ngày':n<=30?'30 ngày':'90 ngày',pm=pMap();
 const chs={};rrows(pa,pb,'').forEach(r=>{const x=chs[r[1]]=chs[r[1]]||{net:0,ord:0};x.net+=+r[2]||0;x.ord+=+r[6]||0});const chL=Object.entries(chs).sort((a,b)=>b[1].net-a[1].net),chT=sum(chL,([,v])=>Math.max(0,v.net));
 const top=R[sk].map(r=>({sku:r[0],n:r[1],vt:r[2],net:+r[3]||0,qty:+r[4]||0,ret:Math.abs(+r[5]||0),gp:+r[6]||0})).sort((a,b)=>b[RP.top]-a[RP.top]).slice(0,8);
 const myTasks=S.tasks.filter(t=>t.status!=='done'&&t.assignee===u.id),late=myTasks.filter(t=>t.due&&t.due<t0),myTs=S.ts.find(x=>x.userId===u.id&&x.date===t0&&!x.out);
 const sp=SP('prods'),het=sp.filter(p=>p.stock<=0&&!p.combo&&p.status==='active').length,need=S.products.filter(p=>['het','can'].includes(fc(p).st)).length,mxC=R.city[0]?R.city[0][1]:1,mxH=Math.max(1,...R.h.map(x=>x[0]));
 return `<div class="ph"><div><h1>${h<11?'Chào buổi sáng':h<14?'Chào buổi trưa':h<18?'Chào buổi chiều':'Chào buổi tối'}, ${esc(u.name.split(' ').pop())}</h1><div class="small mute">${fd(Date.now())} · số liệu Sapo cập nhật ${fdt(R.at||spAt())} <a href="#" data-act="sapo_sync">· cập nhật ngay</a></div></div><div class="row">${myTs?`<span class="small mute">Vào ca ${myTs.in}</span><button class="btn s" data-act="ts_out" data-id="${myTs.id}">Kết thúc ca</button>`:`<button class="btn s o" data-act="ts_in">${svg('clock')}Chấm công vào ca</button>`}</div></div>
 ${perBar()}
 <div class="dash"><div style="display:grid;gap:16px;align-content:start">
 <div class="card"><div class="row" style="margin-bottom:10px"><h3 class="grow">Kết quả kinh doanh</h3><a class="small" href="#bao-cao~time">Xem báo cáo chi tiết ›</a></div>
  <div class="kr"><div title="Tiền hàng − giảm giá − hàng trả lại (giống Sapo)"><span>Doanh thu thuần</span><b>${mtr(c.net)}</b>${dl(c.net,p.net)}</div><div><span>Tổng đơn</span><b>${num(c.ord)}</b>${dl(c.ord,p.ord)}</div><div><span>Giá trị TB đơn</span><b>${vnd(c.aov)}</b>${dl(c.aov,p.aov)}</div><div><span>Số lượng hàng bán</span><b>${num(c.qty)}</b>${dl(c.qty,p.qty)}</div></div>
  <div class="kr6"><div><span>Tiền hàng</span><b>${mtr(c.gross)}</b>${dl(c.gross,p.gross)}</div><div><span>Giảm giá</span><b>${mtr(Math.abs(c.disc))}</b>${dl(Math.abs(c.disc),Math.abs(p.disc),1)}</div><div><span>Hàng trả lại</span><b>${mtr(Math.abs(c.ret))}</b>${dl(Math.abs(c.ret),Math.abs(p.ret),1)}</div><div><span>Chi phí sàn</span><b>${mtr(c.mkt)}</b>${dl(c.mkt,p.mkt,1)}</div><div title="Doanh thu thuần − giá vốn − chi phí sàn − phí vận chuyển"><span>Lợi nhuận đơn hàng</span><b style="color:var(--ok)">${mtr(c.op)}</b>${dl(c.op,p.op)}</div><div><span>Biên lợi nhuận</span><b>${num(c.margin)}%</b><span>${num(c.cus)} khách</span></div></div></div>
 ${todoCard()}
 <div class="card"><div class="row" style="margin-bottom:8px"><h3 class="grow">Biểu đồ ${{net:'doanh thu thuần',gross:'tiền hàng',ord:'số đơn',qty:'số lượng bán',op:'lợi nhuận đơn hàng'}[RP.m]}</h3><select data-act="rm" style="width:auto" aria-label="Chỉ số">${[['net','Doanh thu thuần'],['gross','Tiền hàng'],['ord','Số đơn'],['qty','Số lượng bán'],['op','Lợi nhuận đơn hàng']].map(([v,l])=>`<option value="${v}" ${RP.m===v?'selected':''}>${l}</option>`).join('')}</select></div>${stackChart(pa,pb)}</div>
 <div class="card" style="padding:4px 10px"><div class="row" style="padding:10px 6px"><h3 class="grow">Top sản phẩm · ${skl}</h3>${[['qty','Bán chạy'],['net','Doanh thu'],['gp','Lãi gộp'],['ret','Trả nhiều']].map(([v,l])=>`<button class="btn s ${RP.top===v?'a':'g'}" data-act="rtop" data-v="${v}">${l}</button>`).join('')}<a class="small" href="#bao-cao~sp">Tất cả ›</a></div>
  ${top.length?`<table><thead><tr><th>#</th><th></th><th>Sản phẩm</th><th class="right">Đã bán</th><th class="right">Doanh thu thuần</th><th class="right">Lãi gộp</th><th class="right">Trả lại</th><th class="right">Tồn</th></tr></thead><tbody>${top.map((x,i)=>{const q=pm[x.sku];return `<tr class="click" data-act="sp_open" data-v="${esc(x.sku)}"><td>${i+1}</td><td style="width:56px">${thumb(q&&q.img,'')}</td><td><b>${esc(x.n)}</b><div class="small mute">${esc(x.vt||x.sku)}</div></td><td class="right"><b>${num(x.qty)}</b></td><td class="right num">${vnd(x.net)}</td><td class="right num">${vnd(x.gp)}</td><td class="right">${x.ret?`<span style="color:var(--bad)">${num(x.ret)}</span>`:'0'}</td><td class="right small">${q?(q.combo?'combo':num(q.stock)):'—'}</td></tr>`}).join('')}</tbody></table>`:'<div class="empty">Chưa có dữ liệu.</div>'}</div>
 </div><div style="display:grid;gap:16px;align-content:start">
 <div class="card"><h3 style="margin-bottom:8px">Doanh thu theo kênh</h3>${chL.length?chL.map(([k,v])=>hbar(chv(k),Math.max(0,v.net),chL[0][1].net,`${mtr(v.net)} · ${chT?Math.round(Math.max(0,v.net)/chT*100):0}%`,chc(k))).join('')+`<div class="small mute" style="margin-top:6px">${chL.map(([k,v])=>`${chv(k)}: ${num(v.ord)} đơn`).join(' · ')}</div>`:'<div class="empty">—</div>'}</div>
 <div class="card"><h3 style="margin-bottom:6px">Việc của tôi</h3><div class="todo"><a href="#viec"><span>Đang chờ làm</span><b>${myTasks.length}</b></a><a href="#viec"><span>Quá hạn</span><b class="${late.length?'hot':''}">${late.length}</b></a></div>${myTasks.slice(0,4).map(t=>`<div class="small" style="padding:6px 0;border-bottom:1px solid var(--line)">${t.due&&t.due<t0?'🔴 ':'• '}${esc(t.title)}</div>`).join('')}</div>
 <div class="card"><h3 style="margin-bottom:6px">Kho & nhập hàng</h3><div class="todo"><a href="#gian-hang"><span>Hết hàng đang bán</span><b class="${het?'hot':''}">${het}</b></a><a href="#san-pham"><span>SKU cần nhập</span><b>${need}</b></a><a href="#po"><span>PO đang về</span><b>${S.orders.filter(o=>pst(o)>=1&&pst(o)<=7).length}</b></a><a href="#thanh-toan"><span>Chờ Huyền thanh toán</span><b>${payList().filter(p=>p.status==='Chờ thanh toán').length}</b></a></div></div>
 <div class="card"><div class="row"><h3 class="grow">Tỉnh mua nhiều · 30 ngày</h3><a class="small" href="#bao-cao~city">Tất cả ›</a></div>${R.city.slice(0,7).map(r=>hbar(r[0]||'Không rõ',r[1],mxC,mtr(r[1])+' · '+num(r[2])+' đơn')).join('')||'<div class="empty">—</div>'}</div>
 <div class="card"><div class="row"><h3 class="grow">Giờ có đơn · 30 ngày</h3><a class="small" href="#bao-cao~hour">Chi tiết ›</a></div><div class="hours">${R.h.map((x,i)=>`<div style="height:${x[0]/mxH*100}%" title="${i}h–${i+1}h: ${num(x[0])} đơn · ${vnd(x[1])}"></div>`).join('')}</div><div class="hl">${R.h.map((_,i)=>`<span>${i%3?'':i}</span>`).join('')}</div><div class="small mute" style="margin-top:6px">Giờ cao điểm: <b>${(()=>{const i=R.h.reduce((m,x,j)=>x[0]>R.h[m][0]?j:m,0);return i+'h–'+(i+1)+'h'})()}</b> – nên lên live / đẩy quảng cáo quanh giờ này.</div></div>
 </div></div>`};

/* ---------- BÁO CÁO đầy đủ ---------- */
const _bcOld=PAGES['bao-cao'].render;let bcTab='time',bcGran='auto';
const money=v=>vnd(v),mcols=[{k:'net',l:'Doanh thu thuần',num:1,sum:1,f:money},{k:'ord',l:'Số đơn',num:1,sum:1,f:num},{k:'qty',l:'SL bán',num:1,sum:1,f:num},{k:'gross',l:'Tiền hàng',num:1,sum:1,f:money},{k:'disc',l:'Giảm giá',num:1,sum:1,f:money},{k:'ret',l:'Trả lại',num:1,sum:1,f:money},{k:'mkt',l:'Chi phí sàn',num:1,sum:1,f:money},{k:'cost',l:'Giá vốn',num:1,sum:1,f:money},{k:'op',l:'Lợi nhuận ĐH',num:1,sum:1,f:money},{k:'aov',l:'TB/đơn',num:1,f:money}];
const toObj=rows=>{const s=rsum(rows);return s};
PAGES['bao-cao'].render=function(arg){if(arg)bcTab=arg;if(!isAdmin())return _bcOld();
 const T=[['time','Theo thời gian'],['ch','Theo kênh / gian hàng'],['sp','Theo sản phẩm'],['city','Theo tỉnh thành'],['hour','Theo giờ & thứ'],['fee','Chi phí sàn'],['cust','Khách hàng'],['ops','Vận hành đơn']];
 const top=head('Báo cáo','Báo cáo · số liệu từ báo cáo Sapo',syncBar())+`<div class="tabs" style="margin-bottom:14px;border-radius:8px;border-bottom:1px solid var(--line)">${T.map(([k,l])=>`<a href="#bao-cao~${k}" style="text-decoration:none"><button class="${bcTab===k?'on':''}" tabindex="-1">${l}</button></a>`).join('')}</div>`;
 if(bcTab==='ops')return top+_bcOld();
 if(!hasRep())return top+`<div class="card empty"><b>Chưa có báo cáo Sapo.</b><p>Cài tiện ích Coobe Store <b>1.7</b>, đăng nhập Sapo trên trình duyệt này rồi bấm <b>Đồng bộ Sapo</b>.</p><button class="btn a" data-act="sapo_sync">Đồng bộ Sapo ngay</button></div>`;
 const R=REP(),[pa,pb]=perRange(),pm=pMap();TL={...TL};
 if(bcTab==='time'){const n=ndays(pa,pb),g=bcGran==='auto'?(n<=62?'d':n<=200?'w':'m'):bcGran;const {B}=bucketsG(pa,pb,g);
  const rows=B.map(x=>Object.assign({lab:x.lab,k:x.k},rsum(x.rows))),tot=rsum(rrows(pa,pb));
  return top+perBar(true,`<select data-act="bgran" aria-label="Gom theo">${[['auto','Gom: tự động'],['d','Theo ngày'],['w','Theo tuần'],['m','Theo tháng']].map(([v,l])=>`<option value="${v}" ${bcGran===v?'selected':''}>${l}</option>`).join('')}</select>${xbtn('bc_time')}`)+
  `<div class="grid g4" style="margin-bottom:14px">${kpi('Doanh thu thuần',vnd(tot.net),num(tot.ord)+' đơn · TB '+vnd(tot.aov),'',true)}${kpi('Lợi nhuận đơn hàng',vnd(tot.op),'biên '+num(tot.margin)+'%')}${kpi('Chi phí sàn',vnd(tot.mkt),tot.net?num(tot.mkt/tot.net*100)+'% doanh thu':'')}${kpi('Hàng trả lại',vnd(Math.abs(tot.ret)),tot.gross?num(Math.abs(tot.ret)/tot.gross*100)+'% tiền hàng':'')}</div>
  <div class="card" style="margin-bottom:14px">${stackChart(pa,pb)}</div><div class="card" style="padding:4px 10px">${stable('bc_time',[{k:'k',l:g==='d'?'Ngày':g==='w'?'Tuần từ':'Tháng',f:(v,r)=>r.lab?(g==='d'?fd(v):r.lab):'',x:(v,r)=>g==='d'?fd(v):r.lab},...mcols],rows,{total:1,def:{k:'k',d:-1},name:'Báo cáo doanh thu '+perLab()})}</div>`}
 if(bcTab==='ch'){const m={};rrows(pa,pb,'').forEach(r=>{(m[r[1]]=m[r[1]]||[]).push(r)});const rows=Object.entries(m).map(([k,v])=>Object.assign({ch:chv(k),raw:k},rsum(v)));
  return top+perBar(false,xbtn('bc_ch'))+`<div class="card" style="padding:4px 10px;margin-bottom:14px">${stable('bc_ch',[{k:'ch',l:'Kênh bán hàng',f:(v,r)=>`<i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${chc(r.raw)};margin-right:6px"></i><b>${esc(v)}</b>`,x:v=>v},...mcols],rows,{total:1,def:{k:'net',d:-1},name:'Doanh thu theo kênh '+perLab()})}</div>
  <div class="card" style="padding:4px 10px"><h3 style="margin:12px 6px">Gian hàng · 30 ngày gần nhất</h3>${stable('bc_br',[{k:'ch',l:'Kênh'},{k:'br',l:'Gian hàng / trang'},{k:'ord',l:'Số đơn',num:1,sum:1,f:num},{k:'net',l:'Doanh thu thuần',num:1,sum:1,f:money}],R.br.map(r=>({ch:chv(r[0]),br:r[1]==='N/A'?'—':r[1],ord:+r[2]||0,net:+r[3]||0})),{total:1,def:{k:'net',d:-1},name:'Gian hàng 30 ngày'})}</div>`}
 if(bcTab==='sp'){const key=bcSp;const rows=R[key].map(r=>{const q=pm[r[0]];return {sku:r[0],n:r[1],vt:r[2],net:+r[3]||0,qty:+r[4]||0,ret:Math.abs(+r[5]||0),gp:+r[6]||0,ord:+r[7]||0,rr:(+r[4]||0)?Math.abs(+r[5]||0)/((+r[4]||0)+Math.abs(+r[5]||0))*100:0,gm:(+r[3]||0)?(+r[6]||0)/(+r[3])*100:0,stock:q?(q.combo?null:q.stock):null,img:q&&q.img,_go:'sp~'+encodeURIComponent(r[0])}}).filter(r=>!spQ||(r.n+' '+r.sku+' '+r.vt).toLowerCase().includes(spQ.toLowerCase()));
  return top+`<div class="rbar"><select data-act="bsp" aria-label="Khoảng">${[['s7','7 ngày qua'],['s30','30 ngày qua'],['s90','90 ngày qua']].map(([v,l])=>`<option value="${v}" ${bcSp===v?'selected':''}>${l}</option>`).join('')}</select><input placeholder="Tìm tên, SKU…" value="${esc(spQ)}" data-act="bspq" style="min-width:240px" aria-label="Tìm sản phẩm">${xbtn('bc_sp')}<span class="small mute">Bấm tiêu đề cột để sắp xếp cao → thấp</span></div>
  <div class="card" style="padding:4px 10px">${stable('bc_sp',[{k:'img',l:'',f:v=>thumb(v,''),x:()=>''},{k:'n',l:'Sản phẩm',f:(v,r)=>`<b>${esc(v)}</b><div class="small mute">${esc(r.vt||'')} · ${esc(r.sku)}</div>`,x:(v,r)=>v+(r.vt?' – '+r.vt:'')},{k:'sku',l:'SKU',f:v=>`<span class="small">${esc(v)}</span>`},{k:'qty',l:'Đã bán',num:1,sum:1,f:num},{k:'net',l:'Doanh thu thuần',num:1,sum:1,f:money},{k:'gp',l:'Lãi gộp',num:1,sum:1,f:money},{k:'gm',l:'% lãi',num:1,f:v=>num(v)+'%'},{k:'ret',l:'Trả lại',num:1,sum:1,f:v=>v?`<span style="color:var(--bad)">${num(v)}</span>`:'0'},{k:'rr',l:'% trả',num:1,f:v=>num(v)+'%'},{k:'stock',l:'Tồn',num:1,f:v=>v==null?'—':num(v)}],rows,{total:1,def:{k:'qty',d:-1},limit:TL.bc_sp||100,name:'Bán hàng theo sản phẩm '+({s7:'7',s30:'30',s90:'90'}[bcSp])+' ngày'})}</div>`}
 if(bcTab==='city'){const mx=R.city[0]?R.city[0][1]:1;return top+`<div class="rbar"><span class="small mute">30 ngày gần nhất · theo địa chỉ giao hàng</span>${xbtn('bc_city')}</div><div class="det"><div class="card" style="padding:4px 10px">${stable('bc_city',[{k:'c',l:'Tỉnh / thành'},{k:'ord',l:'Số đơn',num:1,sum:1,f:num},{k:'net',l:'Doanh thu thuần',num:1,sum:1,f:money},{k:'ret',l:'Trả lại',num:1,sum:1,f:money},{k:'aov',l:'TB/đơn',num:1,f:money},{k:'sh',l:'% doanh thu',num:1,f:v=>num(v)+'%'}],R.city.map(r=>({c:r[0]||'Không rõ',net:+r[1]||0,ord:+r[2]||0,ret:Math.abs(+r[3]||0),aov:r[2]?r[1]/r[2]:0,sh:sum(R.city,x=>Math.max(0,x[1]))?Math.max(0,r[1])/sum(R.city,x=>Math.max(0,x[1]))*100:0})),{total:1,def:{k:'net',d:-1},name:'Doanh thu theo tỉnh 30 ngày'})}</div><div class="card"><h3>Top 15 tỉnh</h3>${R.city.slice(0,15).map(r=>hbar(r[0]||'Không rõ',r[1],mx,mtr(r[1]))).join('')}</div></div>`}
 if(bcTab==='hour'){const mxH=Math.max(1,...R.h.map(x=>x[0])),WD=['Chủ nhật','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'],mxW=Math.max(1,...R.w.map(x=>x[0]));
  return top+`<div class="rbar"><span class="small mute">30 ngày gần nhất</span></div><div class="grid g2"><div class="card"><h3>Đơn theo giờ trong ngày</h3><div class="hours" style="height:180px;margin-top:10px">${R.h.map((x,i)=>`<div style="height:${x[0]/mxH*100}%" title="${i}h–${i+1}h: ${num(x[0])} đơn · ${vnd(x[1])}"></div>`).join('')}</div><div class="hl">${R.h.map((_,i)=>`<span>${i}</span>`).join('')}</div>
  ${stable('bc_hr',[{k:'h',l:'Khung giờ',f:v=>v+'h – '+(v+1)+'h'},{k:'o',l:'Số đơn',num:1,sum:1,f:num},{k:'n',l:'Doanh thu thuần',num:1,sum:1,f:money},{k:'p',l:'% đơn',num:1,f:v=>num(v)+'%'}],R.h.map((x,i)=>({h:i,o:x[0],n:x[1],p:sum(R.h,y=>y[0])?x[0]/sum(R.h,y=>y[0])*100:0})),{def:{k:'o',d:-1},name:'Đơn theo giờ 30 ngày'})}</div>
  <div class="card"><h3>Đơn theo thứ trong tuần</h3>${[1,2,3,4,5,6,0].map(i=>hbar(WD[i],R.w[i][0],mxW,num(R.w[i][0])+' đơn · '+mtr(R.w[i][1]))).join('')}<p class="small mute" style="margin-top:10px">Dùng để chọn giờ livestream, giờ chạy quảng cáo, xếp ca kho đóng gói.</p></div></div>`}
 if(bcTab==='fee'){const F=[['mk','Tổng chi phí sàn'],['sf','Phí vận chuyển sàn'],['ff','Phí cố định'],['sv','Phí dịch vụ'],['af','Phí tiếp thị liên kết'],['vc','Voucher & KM sàn'],['ot','Phí khác'],['ad','Điều chỉnh'],['sc','Chi phí vận chuyển']];
  const rows=R.fee.map(r=>{const o={ch:chv(r[0])};F.forEach(([k],i)=>o[k]=+r[i+1]||0);o.net=+r[10]||0;o.op=+r[11]||0;o.pct=o.net?o.mk/o.net*100:0;return o});
  return top+`<div class="rbar"><span class="small mute">30 ngày gần nhất · chi phí sàn Sapo tự lấy từ đối soát sàn</span>${xbtn('bc_fee')}</div><div class="card" style="padding:4px 10px">${stable('bc_fee',[{k:'ch',l:'Kênh'},{k:'net',l:'Doanh thu thuần',num:1,sum:1,f:money},...F.map(([k,l])=>({k,l,num:1,sum:1,f:money})),{k:'pct',l:'% phí / DT',num:1,f:v=>num(v)+'%'},{k:'op',l:'Lợi nhuận ĐH',num:1,sum:1,f:money}],rows,{total:1,def:{k:'net',d:-1},name:'Chi phí sàn 30 ngày'})}</div>
  <p class="small mute" style="margin-top:10px">Tỷ lệ phí cao bất thường (&gt; ${S.settings.cirMax||25}%) cần kiểm tra lại voucher, phí affiliate, phí dịch vụ.</p>`}
 if(bcTab==='cust'){const cs=SP('customers'),seg={};cs.forEach(c=>{const s=c.oc>=5||c.ts>=3e6?'VIP':c.oc>=2?'Khách quen':'Mua 1 lần';const x=seg[s]=seg[s]||{s,n:0,ts:0};x.n++;x.ts+=c.ts});
  return top+`<div class="rbar"><span class="small mute">Loại khách 30 ngày (Sapo) · phân nhóm toàn bộ ${num(cs.length)} khách</span>${xbtn('bc_ct')}</div><div class="grid g2"><div class="card" style="padding:4px 10px">${stable('bc_ct',[{k:'t',l:'Loại khách'},{k:'cus',l:'Số khách',num:1,sum:1,f:num},{k:'ord',l:'Số đơn',num:1,sum:1,f:num},{k:'net',l:'Doanh thu thuần',num:1,sum:1,f:money}],R.ct.filter(r=>r[0]).map(r=>({t:r[0],ord:+r[1]||0,net:+r[2]||0,cus:+r[3]||0})),{total:1,def:{k:'net',d:-1},name:'Khách hàng 30 ngày'})}</div>
  <div class="card"><h3>Phân nhóm khách hàng</h3>${Object.values(seg).sort((a,b)=>b.ts-a.ts).map(x=>hbar(x.s+' ('+num(x.n)+')',x.ts,Math.max(...Object.values(seg).map(y=>y.ts)),mtr(x.ts))).join('')}<a class="btn s" style="margin-top:10px" href="#khach-hang">Danh sách khách hàng ›</a></div></div>`}
 return top};
let bcSp='s30',spQ='';A.ch_bsp=e=>{bcSp=e.value;rerender()};A.ch_bspq=e=>{spQ=e.value;rerender()};A.ch_bgran=e=>{bcGran=e.value;rerender()};
function bucketsG(a,b,g){const B=[],idx={};const key=s=>{if(g==='d')return s;if(g==='m')return s.slice(0,7);const d=new Date(s+'T00:00:00'),w=(d.getDay()+6)%7;return ymd(d.getTime()-w*864e5)};
 for(let t=new Date(a+'T00:00:00').getTime();t<=new Date(b+'T00:00:00').getTime();t+=864e5){const k=key(ymd(t));if(!(k in idx)){idx[k]=B.length;B.push({k,lab:g==='m'?'Tháng '+k.slice(5,7)+'/'+k.slice(0,4):g==='w'?'Tuần '+fd(k).slice(0,5):fd(k),rows:[]})}}
 rrows(a,b).forEach(r=>{const i=idx[key(r[0])];if(i!=null)B[i].rows.push(r)});return {B}}

/* ---------- DANH SÁCH ĐƠN: sắp xếp + lọc đầy đủ ---------- */
let oSort='new',oPv='',oVal='',oFlag='';
const OSORT=[['new','Mới nhất'],['old','Cũ nhất'],['tot_d','Thành tiền: cao → thấp'],['tot_a','Thành tiền: thấp → cao'],['dl','Hạn bàn giao gần nhất'],['qty','Nhiều sản phẩm nhất'],['cn','Tên khách A → Z']];
const ocmp={new:(a,b)=>b.t.localeCompare(a.t),old:(a,b)=>a.t.localeCompare(b.t),tot_d:(a,b)=>b.tot-a.tot,tot_a:(a,b)=>a.tot-b.tot,dl:(a,b)=>(a.dd||'9').localeCompare(b.dd||'9'),qty:(a,b)=>sum(b.it,i=>i[1])-sum(a.it,i=>i[1]),cn:(a,b)=>String(a.cn).localeCompare(String(b.cn),'vi')};
const OVAL=[['','Mọi giá trị'],['0-100000','Dưới 100k'],['100000-300000','100k – 300k'],['300000-1000000','300k – 1tr'],['1000000-1e12','Trên 1tr']];
const OFLAG=[['','Đặc điểm đơn'],['note','Có ghi chú'],['multi','Nhiều sản phẩm'],['notn','Chưa có mã vận đơn'],['hastn','Đã có mã vận đơn'],['late','Trễ / sắp hết hạn giao'],['unpaid','Chưa thanh toán']];
function oFilter2(all){const [lo,hi]=oVal?oVal.split('-').map(Number):[0,0];return oFilter(all).filter(o=>(!oFin||o.fin===oFin)&&(!oPv||o.pv===oPv)&&(!oVal||(o.tot>=lo&&o.tot<hi))&&(!oFlag||(oFlag==='note'?o.n:oFlag==='multi'?o.it.length>1||sum(o.it,i=>i[1])>1:oFlag==='notn'?!o.tn:oFlag==='hastn'?!!o.tn:oFlag==='late'?(lateShip(o)||soonShip(o)):oFlag==='unpaid'?o.fin==='pending':true)))}
curOrders=function(){const base=oFilter2(SP('orders'));return (oTab==='all'?base:oTab==='tre'?base.filter(o=>lateShip(o)||soonShip(o)):base.filter(o=>ost(o)===oTab)).sort(ocmp[oSort])};
const sth=(l,k1,k2)=>`<th data-act="osort" data-v="${oSort===k1?k2:k1}" style="cursor:pointer" title="Bấm để sắp xếp">${l}${oSort===k1?' ▼':oSort===k2?' ▲':' <span class="mute" style="font-weight:400">↕</span>'}</th>`;
PAGES['don-hang'].render=function(arg){if(arg&&arg!==oTab){oTab=arg;oPage=1;oSel={}}
 const all=SP('orders');if(!all.length)return head('Danh sách đơn hàng','Đơn hàng',syncBar())+noData('đơn hàng');
 const base=oFilter2(all),cnt=k=>base.filter(o=>ost(o)===k).length,L=curOrders();
 const pages=Math.max(1,Math.ceil(L.length/oSize));if(oPage>pages)oPage=pages;const P=L.slice((oPage-1)*oSize,oPage*oSize),nSel=Object.keys(oSel).length;
 const chs=[...new Set(all.map(o=>o.s))],cas=[...new Set(all.map(carr))].sort(),pvs=[...new Set(all.map(o=>o.pv).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi'));
 const nf=[oQ,oCh,oFin,oCa,oPv,oVal,oFlag].filter(Boolean).length+(oDay!=='14'?1:0);
 const tl=[['all','Tất cả',base.length],...OST.map(([k,l])=>[k,l,cnt(k)]),['tre','⚠ Hạn giao',base.filter(o=>lateShip(o)||soonShip(o)).length]];
 const pg=()=>{const b=[];for(let i=1;i<=pages;i++)if(i<=2||i>pages-2||Math.abs(i-oPage)<=2)b.push(i);else if(b[b.length-1]!=='…')b.push('…');return b.map(i=>i==='…'?'<span class="mute">…</span>':`<button class="${i===oPage?'on':''}" data-act="opg" data-v="${i}">${i}</button>`).join('')};
 const sumTot=sum(L.filter(o=>!o.x),o=>o.tot);
 return head('Danh sách đơn hàng','Đơn hàng · dữ liệu Sapo 14 ngày',`${syncBar()}<button class="btn" data-act="o_xls2">${svg('down')}Xuất Excel</button><button class="btn" data-act="o_pick">${svg('list')}Phiếu soạn hàng</button>`)+
 (nSel?`<div class="bulk"><b>Đã chọn ${nSel} đơn</b><button class="btn s a" data-act="ob_pick">In phiếu soạn hàng</button><button class="btn s" data-act="ob_print">In danh sách đơn</button><button class="btn s" data-act="ob_pack">Đánh dấu đã đóng gói</button><button class="btn s" data-act="ob_hand">Đánh dấu đã bàn giao</button><button class="btn s" data-act="ob_xls">Xuất Excel</button><button class="btn s g" data-act="ob_clr">Bỏ chọn</button></div>`:'')+
 tabs(oTab,tl,'otab2')+`<div class="ol"><div class="bar2"><input placeholder="Tìm theo mã đơn hàng, vận đơn, tên / SĐT khách hàng, SKU" value="${esc(oQ)}" data-act="oq" aria-label="Tìm đơn">
 <select data-act="osort2" aria-label="Sắp xếp">${OSORT.map(([v,l])=>`<option value="${v}" ${oSort===v?'selected':''}>Sắp xếp: ${l}</option>`).join('')}</select></div>
 <div class="bar2" style="padding-top:0">
 <select data-act="och" aria-label="Kênh bán hàng"><option value="">Kênh bán hàng</option>${chs.map(c=>`<option value="${esc(c)}" ${oCh===c?'selected':''}>${esc(chn(c))}</option>`).join('')}</select>
 <select data-act="oday" aria-label="Ngày đặt hàng">${[['1','Hôm nay'],['3','3 ngày'],['7','7 ngày'],['14','14 ngày']].map(([v,l])=>`<option value="${v}" ${oDay===v?'selected':''}>Ngày đặt: ${l}</option>`).join('')}</select>
 <select data-act="ofin" aria-label="Thanh toán"><option value="">Thanh toán</option>${Object.entries(FIN).map(([k,v])=>`<option value="${k}" ${oFin===k?'selected':''}>${v[0]}</option>`).join('')}</select>
 <select data-act="oca" aria-label="Đơn vị vận chuyển"><option value="">Đơn vị vận chuyển</option>${cas.map(c=>`<option ${oCa===c?'selected':''}>${esc(c)}</option>`).join('')}</select>
 <select data-act="opv" aria-label="Tỉnh"><option value="">Tỉnh / thành</option>${pvs.map(c=>`<option ${oPv===c?'selected':''}>${esc(c)}</option>`).join('')}</select>
 <select data-act="oval" aria-label="Giá trị đơn">${OVAL.map(([v,l])=>`<option value="${v}" ${oVal===v?'selected':''}>${l}</option>`).join('')}</select>
 <select data-act="oflag" aria-label="Đặc điểm">${OFLAG.map(([v,l])=>`<option value="${v}" ${oFlag===v?'selected':''}>${l}</option>`).join('')}</select>
 ${nf?`<button class="btn s g" data-act="oclr">✕ Xoá ${nf} bộ lọc</button>`:''}</div>
 <div class="small mute" style="padding:8px 12px;border-bottom:1px solid var(--line)">${num(L.length)} đơn · tổng ${vnd(sumTot)} (không tính đơn huỷ)</div>
 ${P.length?`<div class="scroll"><table><thead><tr><th style="width:30px"></th><th style="width:30px"><input type="checkbox" class="cb" data-act="osall" ${P.every(o=>oSel[o.i])?'checked':''} aria-label="Chọn trang"></th>${sth('Mã đơn hàng','new','old')}${sth('Ngày đặt','new','old')}${sth('Khách hàng','cn','cn')}<th>Nguồn đơn</th>${sth('Thành tiền','tot_d','tot_a').replace('<th','<th class="right"')}<th>Thanh toán</th><th>Xử lý</th><th>Trạng thái</th>${sth('Vận chuyển / hạn giao','dl','dl')}</tr></thead><tbody>
 ${P.map(o=>`<tr class="click ${o.x?'x':''}" data-act="o_go" data-id="${o.i}"><td><button class="btn s g" data-act="oexp" data-id="${o.i}" aria-label="Xem nhanh sản phẩm">${oExp[o.i]?'▾':'»'}</button></td><td><input type="checkbox" class="cb" data-act="osel" data-id="${o.i}" ${oSel[o.i]?'checked':''} aria-label="Chọn đơn ${esc(o.c)}"></td>
 <td><a class="code" href="#don~${o.i}">${esc(o.c)}</a>${o.n?' <span title="'+esc(o.n)+'">📝</span>':''}${lateShip(o)?' <span class="pill r">trễ hạn</span>':soonShip(o)?' <span class="pill y">sắp hết hạn</span>':''}</td><td>${fdt(o.t)}</td><td>${esc(o.cn)}<div class="small mute">${esc(o.pv||'')}</div></td><td><span class="ch ch-${esc(o.s)}">${esc(chn(o.s))}</span></td><td class="right num"><b>${vnd(o.tot)}</b><div class="small mute">${sum(o.it,i=>i[1])} sp</div></td><td>${finP(o)}</td><td>${procP(o)}</td><td>${stP(o)}</td><td>${esc(carr(o))}${o.dd&&!['dagiao','huy','danggiao'].includes(ost(o))?`<div class="small mute">hạn ${fdt(o.dd)}</div>`:''}</td></tr>
 ${oExp[o.i]?`<tr class="exp"><td></td><td colspan="10">${o.it.map(i=>{const p=pMap()[i[0]];return `<div class="row" style="gap:10px;padding:4px 0">${thumb(p&&p.img,'')}<div class="grow"><b>${esc(i[3])}</b><div class="small mute">${esc(i[0])}</div></div><span>${vnd(i[2])} × <b>${i[1]}</b></span></div>`}).join('')}<div class="small mute">${esc(carr(o))} · ${esc(o.tn||'chưa có vận đơn')} · ${esc([o.ad,o.wd,o.dt,o.pv].filter(Boolean).join(', '))}</div></td></tr>`:''}`).join('')}</tbody></table></div>
 <div class="pager"><span class="small mute grow">Hiển thị ${(oPage-1)*oSize+1}–${Math.min(oPage*oSize,L.length)} / ${num(L.length)} đơn</span><select data-act="osize" style="width:auto">${[20,50,100,200].map(n=>`<option ${oSize===n?'selected':''}>${n}</option>`).join('')}</select>${pg()}</div>`:'<div class="empty">Không có đơn nào khớp bộ lọc.</div>'}</div>`};
A.osort=e=>{oSort=e.dataset.v;oPage=1;rerender()};A.ch_osort2=e=>{oSort=e.value;oPage=1;rerender()};A.ch_opv=e=>{oPv=e.value;oPage=1;rerender()};A.ch_oval=e=>{oVal=e.value;oPage=1;rerender()};A.ch_oflag=e=>{oFlag=e.value;oPage=1;rerender()};
A.oclr=()=>{oQ='';oCh='';oFin='';oCa='';oPv='';oVal='';oFlag='';oDay='14';oPage=1;rerender()};
A.o_xls2=()=>{const L=curOrders();xlsxOut('don-hang-'+today()+'.xlsx',[['Mã đơn','Ngày đặt','Kênh','Khách hàng','SĐT','Địa chỉ','Tỉnh','Sản phẩm (SKU × SL)','Số SP','Tiền hàng','Giảm giá','Phí ship','Thành tiền','Thanh toán','Trạng thái','ĐVVC','Mã vận đơn','Hạn bàn giao','Ghi chú'],...L.map(o=>[o.c,fdt(o.t),chn(o.s),o.cn,o.cp,[o.ad,o.wd,o.dt].filter(Boolean).join(', '),o.pv,o.it.map(i=>(i[0]||i[3])+' × '+i[1]).join('\n'),sum(o.it,i=>i[1]),o.sub||sum(o.it,i=>i[1]*i[2]),o.dis||0,o.shp||0,o.tot,(FIN[o.fin]||[o.fin])[0],OSTL[ost(o)][1],carr(o),o.tn,o.dd?fdt(o.dd):'',o.n])],[16,13,11,20,12,36,14,42,7,12,10,9,12,15,14,13,18,13,30],{title:'Danh sách đơn hàng ('+L.length+' đơn)',total:true,xSplit:1,sum:[0,0,0,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0]})};
A.o_xls=A.o_xls2;

/* ---------- SẢN PHẨM: thêm kiểu xem bảng, nhiều cách sắp xếp ---------- */
const _dmOld=PAGES['danh-muc'].render;let plView='grid';
PAGES['danh-muc'].render=function(){const G=prodGroups();if(!G.length||plView==='grid'){const h=_dmOld();return h.replace('<div class="filters">',`<div class="filters"><div class="row" style="gap:4px"><button class="btn s ${plView==='grid'?'a':''}" data-act="plv" data-v="grid">▦ Lưới ảnh</button><button class="btn s ${plView==='table'?'a':''}" data-act="plv" data-v="table">☰ Bảng</button></div>`)}
 const R=REP(),s30={},s7={};R.s30.forEach(r=>s30[r[0]]=r);R.s7.forEach(r=>s7[r[0]]=r);const q=plQ.trim().toLowerCase();
 const rows=SP('prods').filter(v=>!q||(v.name+' '+v.sku+' '+v.vt+' '+v.bar).toLowerCase().includes(q)).filter(v=>!plSt||(plSt==='het'?(!v.combo&&v.stock<=0):plSt==='ngung'?v.status!=='active':plSt==='combo'?v.combo:plSt==='ban'?v.status==='active':true)).filter(v=>!plType||v.type===plType)
  .map(v=>{const a=s30[v.sku]||[],b=s7[v.sku]||[],d=(+a[4]||0)/30;return {img:v.img,name:v.name,vt:v.vt,sku:v.sku,type:v.type,price:v.price,stock:v.combo?null:v.stock,q7:+b[4]||0,q30:+a[4]||0,net30:+a[3]||0,gp30:+a[6]||0,ret30:Math.abs(+a[5]||0),days:v.combo||!d?null:Math.floor(v.stock/d),val:v.combo?0:Math.max(0,v.stock)*v.price,_go:'sp~'+encodeURIComponent(v.sku)}});
 const h=_dmOld();const cut=h.indexOf('<div class="plist">');
 return h.slice(0,cut).replace('<div class="filters">',`<div class="filters"><div class="row" style="gap:4px"><button class="btn s ${plView==='grid'?'a':''}" data-act="plv" data-v="grid">▦ Lưới ảnh</button><button class="btn s ${plView==='table'?'a':''}" data-act="plv" data-v="table">☰ Bảng</button></div>`)+`<div class="row" style="margin-bottom:8px"><span class="small mute grow">${num(rows.length)} phiên bản · bấm tiêu đề cột để sắp xếp</span>${xbtn('pl_tbl')}</div>
 <div class="card" style="padding:4px 10px">${stable('pl_tbl',[{k:'img',l:'',f:v=>thumb(v,''),x:()=>''},{k:'name',l:'Sản phẩm',f:(v,r)=>`<b>${esc(v)}</b><div class="small mute">${esc(r.vt||'')}</div>`,x:(v,r)=>v+(r.vt?' – '+r.vt:'')},{k:'sku',l:'SKU',f:v=>`<span class="small">${esc(v)}</span>`},{k:'type',l:'Loại'},{k:'price',l:'Giá bán',num:1,f:money},{k:'stock',l:'Tồn',num:1,sum:1,f:v=>v==null?'combo':v<=0?`<span class="pill r">${num(v)}</span>`:num(v)},{k:'q7',l:'Bán 7n',num:1,sum:1,f:num},{k:'q30',l:'Bán 30n',num:1,sum:1,f:num},{k:'net30',l:'DT thuần 30n',num:1,sum:1,f:money},{k:'gp30',l:'Lãi gộp 30n',num:1,sum:1,f:money},{k:'ret30',l:'Trả 30n',num:1,sum:1,f:num},{k:'days',l:'Đủ bán (ngày)',num:1,f:v=>v==null?'—':v<7?`<b style="color:var(--bad)">${v}</b>`:num(v)},{k:'val',l:'Giá trị tồn',num:1,sum:1,f:money}],rows,{total:1,def:{k:'q30',d:-1},limit:TL.pl_tbl||150,name:'Danh sách sản phẩm'})}</div>`};
A.plv=e=>{plView=e.dataset.v;rerender()};
A.pg_xls=()=>{const sold=soldMap();const L=SP('prods');xlsxOut('san-pham-'+today()+'.xlsx',[['SKU','Tên sản phẩm','Phiên bản','Loại','Nhãn hiệu','Giá bán','Giá so sánh','Tồn kho','Bán 30 ngày','Doanh thu 30 ngày','Mã vạch','Trạng thái'],...L.map(p=>[p.sku,p.name,p.vt,p.type,p.vendor,p.price,p.cmp||'',p.combo?'combo':p.stock,(sold[p.sku]||[0])[0],(sold[p.sku]||[0,0])[1],p.bar,p.status==='active'?'Đang bán':'Ngừng'])],null,{title:'Danh sách sản phẩm',total:true,xSplit:1,sum:[0,0,0,0,0,0,0,1,1,1,0,0]})};

/* ---------- KÊNH BÁN HÀNG & TÀI KHOẢN NỀN TẢNG ---------- */
const PLATS=[
 {k:'Shopee',n:'Shopee',d:'shopee.vn',u:'https://banhang.shopee.vn/',sub:'Kênh người bán Shopee'},
 {k:'Tiktokshop',n:'TikTok Shop',d:'tiktok.com',u:'https://seller-vn.tiktok.com/',sub:'TikTok Shop Seller Center'},
 {k:'Lazada',n:'Lazada',d:'lazada.vn',u:'https://sellercenter.lazada.vn/',sub:'Lazada Seller Center'},
 {k:'POS',n:'Bán tại cửa hàng',d:'sapo.vn',u:'https://coobestore.mysapo.net/admin/pos',sub:'Sapo POS – CooBe Store q12'},
 {k:'Facebook',n:'Facebook',d:'facebook.com',u:'https://business.facebook.com/',sub:'Fanpage & quảng cáo Meta'},
 {k:'Chat OmniAI',n:'Chat OmniAI',d:'sapo.vn',u:'https://coobestore.mysapo.net/admin/omni',sub:'Chat đa kênh của Sapo'}];
const TOOLS=[
 {k:'sapo1',n:'Sapo – COOBE STORE',d:'sapo.vn',u:'https://coobestore.mysapo.net/admin/dashboard',sub:'Quản lý bán hàng chính'},
 {k:'sapo2',n:'Sapo – Coobe Studio',d:'sapo.vn',u:'https://coobe-studio.mysapo.net/admin/dashboard',sub:'Cửa hàng thứ 2'},
 {k:'1688',n:'1688',d:'1688.com',u:'https://www.1688.com/',sub:'Nhập hàng xưởng Trung Quốc'},
 {k:'taobao',n:'Taobao / Tmall',d:'taobao.com',u:'https://www.taobao.com/',sub:'Nhập hàng lẻ Trung Quốc'},
 {k:'kalodata',n:'Kalodata',d:'kalodata.com',u:'https://www.kalodata.com/',sub:'Nghiên cứu sản phẩm TikTok'},
 {k:'ads',n:'TikTok Ads',d:'tiktok.com',u:'https://ads.tiktok.com/',sub:'Quảng cáo TikTok'},
 {k:'shopeeads',n:'Shopee Ads',d:'shopee.vn',u:'https://banhang.shopee.vn/portal/marketing/pas/index',sub:'Quảng cáo Shopee'},
 {k:'aff',n:'TikTok Affiliate',d:'tiktok.com',u:'https://affiliate.tiktok.com/',sub:'KOC / tiếp thị liên kết'}];
const fav=d=>`https://www.google.com/s2/favicons?sz=64&domain=${d}`;
const acct=k=>(S.settings.accts||{})[k]||{};
page('kenh',{t:'Kênh bán hàng',icon:'cart',group:'Bán hàng',roles:['admin','kho','mkt','mua'],render(){
 const R=REP(),a30=dAgo(29),T=dAgo(0),adm=isAdmin();
 const card=(p,stat)=>{const ac=acct(p.k),col=chc(p.k);return `<div class="card" style="border-top:3px solid ${CHCOL[p.k]||'var(--line)'}"><div class="row"><img class="fav" src="${fav(p.d)}" alt="" loading="lazy"><div class="grow"><b style="font-size:16px">${esc(p.n)}</b><div class="small mute">${esc(p.sub)}</div></div>${adm?`<button class="btn s g" data-act="acc_edit" data-v="${p.k}" title="Sửa thông tin tài khoản">✎</button>`:''}</div>
  ${stat||''}
  <div class="kv small"><span>Gian hàng</span><span>${esc(ac.shop||'—')}</span><span>Đăng nhập bằng</span><span>${esc(ac.login||'—')}</span><span>Người phụ trách</span><span>${esc(ac.owner||'—')}</span>${ac.note?`<span>Ghi chú</span><span>${esc(ac.note)}</span>`:''}</div>
  <a class="btn a" href="${esc(ac.url||p.u)}" target="_blank" rel="noopener">Mở & đăng nhập ↗</a></div>`};
 const st=k=>{if(!hasRep()||!adm)return '';const s=rsum(rrows(a30,T,k));if(!s.ord&&!s.net)return '<div class="small mute">Chưa có đơn 30 ngày</div>';const br=R.br.filter(r=>r[0]===k&&r[1]!=='N/A').map(r=>r[1]);return `<div class="kr" style="grid-template-columns:repeat(3,1fr)"><div><span>DT thuần 30n</span><b style="font-size:16px">${mtr(s.net)}</b></div><div><span>Đơn</span><b style="font-size:16px">${num(s.ord)}</b></div><div><span>Lợi nhuận</span><b style="font-size:16px">${mtr(s.op)}</b></div></div>${br.length?`<div class="small">${br.map(b=>`<span class="chipf">${esc(b)}</span>`).join(' ')}</div>`:''}`};
 return head('Kênh bán hàng & tài khoản','Bán hàng',adm?'<a class="btn" href="#bao-cao~ch">Báo cáo theo kênh ›</a>':'')+
 `<div class="card note" style="margin-bottom:14px">Bấm <b>Mở & đăng nhập</b> để vào thẳng trang quản lý của từng sàn. Đăng nhập một lần, Chrome sẽ ghi nhớ. <b>App không lưu mật khẩu</b> sàn để tránh lộ tài khoản; mỗi người tự đăng nhập bằng tài khoản được giao. Số liệu sàn lấy qua Sapo nên không cần đăng nhập sàn trong app.</div>
 <h3 style="margin:6px 0 10px">Sàn & kênh bán</h3><div class="plat">${PLATS.map(p=>card(p,st(p.k))).join('')}</div>
 <h3 style="margin:22px 0 10px">Công cụ & nguồn hàng</h3><div class="plat">${TOOLS.map(p=>card(p)).join('')}</div>`}});
A.acc_edit=e=>{const k=e.dataset.v,ac=acct(k),p=[...PLATS,...TOOLS].find(x=>x.k===k);
 modal('Tài khoản '+p.n,`<label>Tên gian hàng / tài khoản<input name="shop" value="${esc(ac.shop||'')}"></label><label>Đăng nhập bằng (email / SĐT / tên đăng nhập – không ghi mật khẩu)<input name="login" value="${esc(ac.login||'')}" autocomplete="off"></label><label>Người phụ trách<input name="owner" value="${esc(ac.owner||'')}" list="ulist"><datalist id="ulist">${S.users.map(u=>`<option value="${esc(u.name)}">`).join('')}</datalist></label><label>Link riêng (nếu có)<input name="url" value="${esc(ac.url||'')}" placeholder="${esc(p.u)}"></label><label>Ghi chú<textarea name="note" rows="2">${esc(ac.note||'')}</textarea></label>`,d=>{
  if(/m[aậ]t kh[aẩ]u|pass/i.test(d.login+' '+d.note)&&!confirm('Có vẻ bạn đang ghi mật khẩu – không nên lưu mật khẩu trong app. Vẫn lưu?'))return;
  S.settings.accts=Object.assign({},S.settings.accts||{},{[k]:{shop:d.shop,login:d.login,owner:d.owner,url:d.url,note:d.note}});closeModal();refresh();toast('Đã lưu')},'Lưu')};

/* ---------- TÀI KHOẢN CHO CẢ ĐỘI: tên + 2026, mật khẩu mặc định 123456 ---------- */
const DEF_PW='123456';
const ACC=()=>[{name:'Nguyễn Trí Thái Hà',user:'ha2026',role:'admin',self:true,duty:'Quản lý – toàn quyền'},...TEAM.map(t=>({name:t.name,user:norm(t.name).replace(/[^a-z0-9]/g,'')+'2026',role:t.role,duty:t.duty,pay:t.pay}))];
const accOf=a=>S.users.find(u=>u.user===a.user&&!u.noLogin);
function accCard(){if(!isAdmin())return '';const L=ACC();const miss=L.filter(a=>!accOf(a)).length;
 return `<div class="card" style="margin-bottom:16px"><div class="row" style="margin-bottom:8px"><h3 class="grow">Tài khoản đăng nhập cho cả đội</h3>${miss?`<button class="btn a" data-act="acc_all">Tạo ${miss} tài khoản còn thiếu</button>`:'<span class="pill gr">Đủ tài khoản</span>'}</div>
 <p class="small mute" style="margin-bottom:8px">Tên đăng nhập = tên không dấu + 2026. Mật khẩu ban đầu <b>${DEF_PW}</b> – mỗi người đăng nhập xong sẽ được nhắc đổi mật khẩu. Việc, chấm công, lương đang giao cho người đó sẽ tự chuyển sang tài khoản mới.</p>
 <div class="scroll"><table class="acc"><thead><tr><th>Người</th><th>Tên đăng nhập</th><th>Quyền</th><th>Phụ trách</th><th>Trạng thái</th></tr></thead><tbody>${L.map(a=>{const u=accOf(a);return `<tr><td><b>${esc(a.name)}</b></td><td><code>${a.user}</code></td><td>${ROLE[a.role]||a.role}${a.role==='admin'?' – cao nhất':''}</td><td class="small">${esc(a.duty||'')}</td><td>${u?(u.mustPwd?'<span class="pill y">Chưa đổi mật khẩu</span>':'<span class="pill gr">Đang dùng</span>'):'<span class="pill g">Chưa tạo</span>'}</td></tr>`}).join('')}</tbody></table></div></div>`}
A.acc_all=async e=>{if(!isAdmin())return;const todo=ACC().filter(a=>!accOf(a));if(!todo.length)return toast('Cả đội đã có tài khoản');
 if(e)e.disabled=true;const app2=window._app2||(window._app2=firebase.initializeApp(FB_CFG,'second')),au=app2.auth(),ok=[],bad=[];
 for(const a of todo){toast('Đang tạo @'+a.user+'…');let uid;
  try{uid=(await au.createUserWithEmailAndPassword(emailOf(a.user),DEF_PW)).user.uid}
  catch(err){if(err.code==='auth/email-already-in-use'){try{uid=(await au.signInWithEmailAndPassword(emailOf(a.user),DEF_PW)).user.uid}catch(e2){bad.push(a.user+': đã tồn tại nhưng mật khẩu đã đổi');continue}}else{bad.push(a.user+': '+(err.code||err.message));continue}}
  try{await au.signOut()}catch(x){}
  const old=a.self?me():(S.users.find(u=>u.noLogin&&norm(u.name)===norm(a.name))||S.users.find(u=>u.noLogin&&byName(a.name)&&u.id===byName(a.name).id));
  const nu=Object.assign({},old||{},{id:uid,role:a.role,name:a.self?(old&&old.name)||a.name:a.name,user:a.user,duty:(old&&old.duty)||a.duty||'',payType:(old&&old.payType)||a.pay||'month',created:Date.now(),mustPwd:true});delete nu.noLogin;delete nu.locked;
  if(old&&old.id!==uid){const from=old.id;S.tasks.forEach(t=>{if(t.assignee===from)t.assignee=uid});S.tpls.forEach(t=>{if(t.assignee===from)t.assignee=uid});S.ts.forEach(x=>{if(x.userId===from)x.userId=uid});S.mk.forEach(x=>Object.keys(x).forEach(k=>{if(x[k]===from&&k!=='id')x[k]=uid}));S.cs.forEach(x=>{if(x.owner===from)x.owner=uid});
   if(a.self)old.name=(old.name||'').replace(/ \(tài khoản cũ\)$/,'')+' (tài khoản cũ)';else S.users=S.users.filter(u=>u.id!==from)}
  S.users=S.users.filter(u=>u.id!==uid);S.users.push(nu);ok.push(a)}
 refresh();
 modal('Đã tạo tài khoản',`${ok.length?`<p>Đã tạo <b>${ok.length}</b> tài khoản, mật khẩu ban đầu <b>${DEF_PW}</b>:</p><table><tbody>${ok.map(a=>`<tr><td>${esc(a.name)}</td><td><code>${a.user}</code></td><td>${ROLE[a.role]}</td></tr>`).join('')}</tbody></table>`:''}${bad.length?`<div class="note" style="margin-top:10px">Chưa tạo được: ${bad.map(esc).join('<br>')}</div>`:''}<p class="small mute" style="margin-top:10px">Gửi link <b>${location.origin+location.pathname}</b> cho từng người. Đăng nhập bằng tên đăng nhập (vd <code>huyen2026</code>) và mật khẩu ${DEF_PW}, sau đó đổi mật khẩu ở "Tài khoản của tôi".${ok.some(a=>a.self)?' Bạn hãy đăng xuất rồi đăng nhập lại bằng <code>ha2026</code>.':''}</p>`,null,'',{})};
(()=>{const P=PAGES['nhan-su'],R=P.render;P.render=a=>accCard()+R(a)})();
/* màn hình đăng nhập: gợi ý tên đăng nhập */
(()=>{const o=loginView;loginView=function(){return o().replace('<form data-form="login">','<form data-form="login"><p class="small mute" style="margin:-8px 0 14px">Tên đăng nhập là tên không dấu + 2026, ví dụ <b>huyen2026</b>.</p>')}})();
/* nhắc đổi mật khẩu mặc định */
(()=>{const o=shell;shell=function(){const h=o(),u=me();return u&&u.mustPwd?h.replace('<main id="view">',`<div class="pwdwarn">🔒 Bạn đang dùng mật khẩu mặc định <b>${DEF_PW}</b>. <a href="#toi">Đổi mật khẩu ngay ›</a></div><main id="view">`):h}})();
F.pwd=(d,f)=>authDo(async()=>{const u=AUTH.currentUser;await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,d.old));await u.updatePassword(d.p);f.reset();const m=me();if(m&&m.mustPwd){m.mustPwd=false;refresh()}document.querySelector('.pwdwarn')?.remove();toast('Đã đổi mật khẩu')});

/* ---------- menu: thêm Kênh bán hàng, Báo cáo nhiều mục ---------- */
(()=>{const i=NAV.findIndex(x=>x[2]==='khach-hang');if(i>=0)NAV.splice(i+1,0,['Kênh bán hàng & tài khoản','cart','kenh']);
 const b=NAV.findIndex(x=>x[2]==='bao-cao');if(b>=0)NAV[b]=['Báo cáo','chart',0,[['Doanh thu theo thời gian','bao-cao~time'],['Theo kênh / gian hàng','bao-cao~ch'],['Theo sản phẩm','bao-cao~sp'],['Theo tỉnh thành','bao-cao~city'],['Theo giờ & thứ','bao-cao~hour'],['Chi phí sàn','bao-cao~fee'],['Khách hàng','bao-cao~cust'],['Vận hành đơn','bao-cao~ops']]]})();
/* yêu cầu bản tiện ích mới nhất cho báo cáo */
(()=>{const o=sapoSync;sapoSync=function(auto){const v=(document.documentElement.dataset.coobeVer||'0').split('.').map(Number);if(hasExt()&&!auto&&v[0]===1&&v[1]===6&&!window._w17){window._w17=1;toast('Có tiện ích 1.7: lấy đúng báo cáo Sapo (doanh thu thuần, lợi nhuận). Nên cài bản 1.7.')}return o(auto)}})();
