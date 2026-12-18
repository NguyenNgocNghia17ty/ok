/* =========================================================
   Coobe Store v13 – KOC Booking: dữ liệu Kalodata + Kaloboost + TikToday trong một chỗ
   • Tiện ích 2.2 chép dữ liệu Kalodata (sản phẩm, nhà sáng tạo) và Kaloboost (nhà sáng tạo, liên hệ) bằng phiên đăng nhập của người dùng.
   • Danh bạ KOC gộp 3 nguồn theo tên tài khoản TikTok; chấm điểm phù hợp theo sản phẩm cùng ngành đã bán.
   • Chiến dịch → quy trình: Đã chọn → Đã nhắn/mời → Đồng ý → Đã gửi mẫu → Đã lên video → Hoàn tất; mẫu tin nhắn, nhắc hẹn, hiệu quả (ROI).
   • Gửi lời mời: mở hồ sơ TikTok / trang Affiliate TikTok Shop / Kaloboost kèm tin nhắn sao chép sẵn (không tự gửi tin thay người).
   ========================================================= */
(()=>{const st=document.createElement('style');st.textContent=`
.kav{width:34px;height:34px;border-radius:50%;object-fit:cover;flex:none;background:var(--soft)}
.srcs{display:inline-flex;gap:3px;margin-left:4px;vertical-align:middle}.srcs i{font-style:normal;font-size:10px;font-weight:700;padding:1px 5px;border-radius:4px;background:var(--soft);color:var(--mute)}
.srcs i.k{background:#e8f3ff;color:#0a6fd6}.srcs i.t{background:#fff1e6;color:#c2570c}.srcs i.b{background:#eef9f0;color:#13803b}.srcs i.c{background:#f3eefe;color:#6b3fd1}
.kbar{position:sticky;bottom:10px;z-index:6;background:var(--card);border:1px solid var(--brand);border-radius:10px;padding:10px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;box-shadow:0 8px 30px #0002;margin-top:12px}
.kflow{display:grid;grid-template-columns:repeat(7,minmax(172px,1fr));gap:10px;overflow-x:auto;padding-bottom:6px}
.kflow>div{background:var(--soft);border-radius:8px;padding:8px;min-height:120px}.kflow h4{margin:2px 4px 8px;font-size:13px;display:flex;justify-content:space-between}
.kcard{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:8px;margin-bottom:8px;font-size:13px}.kcard.due{border-color:var(--bad)}
.kcard .acts{display:flex;gap:4px;flex-wrap:wrap;margin-top:6px}.kcard select{font-size:12px;padding:3px 4px;width:100%;margin-top:6px}
.kmet{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:8px 0}.kmet div{background:var(--soft);border-radius:8px;padding:8px}.kmet span{display:block;font-size:12px;color:var(--mute)}.kmet b{font-size:16px}
`;document.head.appendChild(st)})();
CHUNK.kd=300;

/* ---------- đọc số dạng Kalodata: "₫7,28tr", "1,03k", "8%", "₫1,661,150.00" ---------- */
function kn(v){if(v==null||v==='')return null;if(typeof v==='number')return isFinite(v)?v:null;let s=String(v).trim().replace(/[₫đ$\s]/g,'').replace(/VND/i,'');if(!s||s==='-'||s==='--')return null;
 const pct=/%$/.test(s);s=s.replace(/%$/,'');let mul=1;const m=s.match(/(tỷ|tỉ|B|tr|M|k|K)$/);if(m){mul={'tỷ':1e9,'tỉ':1e9,B:1e9,tr:1e6,M:1e6,k:1e3,K:1e3}[m[1]];s=s.slice(0,-m[1].length);s=s.replace(/\./g,'').replace(',','.')}
 else if(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s))s=s.replace(/,/g,'');else s=s.replace(',','.');
 const x=parseFloat(s);return isNaN(x)?null:x*mul}
const kdOk=()=>{const v=extVer();return hasExt()&&(v[0]>2||(v[0]===2&&v[1]>=2))};
function KDD(){const rows=SP('kd'),k='kd'+rows.length+'_'+(spCache.kd&&spCache.kd.key||'');if(spCache._kdd&&spCache._kdd.k===k)return spCache._kdd.v;
 const v={p:[],c:[],s:[],v:[],b:[],at:0};rows.forEach(r=>{if(v[r.k])v[r.k].push(r);v.at=Math.max(v.at,r._t||0)});spCache._kdd={k,v};return v}
function askKD(q,onProg){return new Promise(ok=>{const nonce='k'+uid();let tm;const on=ev=>{const d=ev.data;if(ev.source!==window||!d||d.nonce!==nonce)return;
  if(d.type==='COOBE_PROGRESS'){onProg&&onProg(d.text,d.pct);return}if(d.type!=='COOBE_PRODUCT')return;clearTimeout(tm);window.removeEventListener('message',on);ok(d.product||{})};
 window.addEventListener('message',on);window.postMessage({type:'COOBE_KD_Q',q,nonce},location.origin);tm=setTimeout(()=>{window.removeEventListener('message',on);ok({error:'Quá thời gian chờ tiện ích'})},q.run?600000:20000)})}
function kdMerge(data){if(!data)return 0;const m=new Map(SP('kd').map(r=>[r.k+':'+r.id,r]));let n=0;const now=Date.now(),keep={p:90,c:150,v:60,s:150,b:180};
 ['p','c','s','v','b'].forEach(k=>Object.entries(data[k]||{}).forEach(([id,x])=>{const key=k+':'+id,o=m.get(key);if(o&&(o._t||0)>=(x._t||0))return;
  const r=Object.assign({},o||{},x,{k,id:String(id)});['_kw','_pid'].forEach(f=>{if(o&&o[f]||x[f])r[f]=[...new Set([...(o&&o[f]||[]),...(x[f]||[])])].slice(-40)});m.set(key,r);n++}));
 const rows=[...m.values()].filter(r=>now-(r._t||0)<(keep[r.k]||90)*864e5),cnt={p:1500,c:3000,v:1500,s:600,b:3000},out=[];
 ['p','c','s','v','b'].forEach(k=>out.push(...rows.filter(r=>r.k===k).sort((a,b)=>(b._t||0)-(a._t||0)).slice(0,cnt[k])));
 putDS('kalodata','kd',out,now);spCache={};return n}
let kdBusy=false,kdProg='';
A.kd_run=async()=>{if(!kdOk())return toast('Cần tiện ích Coobe Store 2.2 trên Chrome đã đăng nhập Kalodata',true);if(kdBusy)return;
 kdBusy=true;kdProg='Đang mở Kalodata…';rerender();
 const r=await askKD({run:{kw:ttKw()}},(t,p)=>{kdProg=t+(p!=null?` (${p}%)`:'');document.querySelectorAll('.kdprog').forEach(el=>el.textContent=kdProg)});
 kdBusy=false;kdProg='';const n=kdMerge(r.data);if(r.error)toast(r.error,true);else toast('Đã cập nhật '+n+' mục từ Kalodata');refresh()};
A.kd_get=async()=>{if(!kdOk())return toast('Cần tiện ích Coobe Store 2.2',true);const r=await askKD({get:1});const n=kdMerge(r.data);
 let m=0;if(ttOk()){const t=await askTT({get:1});m=ttMerge(t.data)}toast(n+m?`Đã lấy ${n+m} mục mới (Kalodata/Kaloboost ${n}, TikToday ${m})`:'Không có dữ liệu mới – hãy mở Kalodata / Kaloboost / TikToday trên Chrome này trước');refresh()};
A.all_run=async()=>{if(ttOk()&&!ttBusy)await A.tt_run();if(kdOk())await A.kd_run()};

/* ---------- sản phẩm Kalodata vào Thị trường TikTok (gộp theo mã sản phẩm TikTok) ---------- */
const kdImgP=id=>'https://img.kalocdn.com/tiktok.product/'+encodeURIComponent(id)+'/cover.png';
const kdImgC=id=>'https://img.kalocdn.com/tiktok.creator/'+encodeURIComponent(id)+'/avatar_medium.png';
(()=>{const o=TTD;TTD=function(){const D=o(),K=KDD(),key='m'+(spCache._ttd&&spCache._ttd.k)+(spCache._kdd&&spCache._kdd.k);if(spCache._ttm&&spCache._ttm.k===key)return spCache._ttm.v;
 const P=new Map(D.p.map(x=>[String(x.id),Object.assign({},x,{_src:['t']})]));
 K.p.forEach(x=>{const id=String(x.id),o2=P.get(id)||{id,_src:[]};const y=Object.assign({},o2);
  if(!y.product_title)y.product_title=x.product_title||'';if(!y.cover)y.cover=kdImgP(id);
  const mn=kn(x.min_real_price),mx=kn(x.max_real_price),rev=kn(x.revenue),sale=kn(x.sale);
  if(!y.min_real_price&&mn)y.min_real_price=mn;if(!y.max_real_price&&mx)y.max_real_price=mx;
  if(sale!=null&&!y.interval_sold_count)y.interval_sold_count=sale;if(rev!=null&&!y.interval_revenue)y.interval_revenue=rev;
  if(!y.creator_count&&x.creator_num!=null)y.creator_count=kn(x.creator_num);if(!y.commission_rate&&x.commission_rate)y.commission_rate=kn(x.commission_rate);
  if(!y.rating&&x.product_rating)y.rating=kn(x.product_rating);if(!y.launch_date&&x.launch_date)y.launch_date=x.launch_date;
  y.kd={rev,sale,vrev:kn(x.video_revenue),lrev:kn(x.live_revenue),cm:kn(x.commission_rate),cr:kn(x.creator_num),conv:kn(x.creator_conversion_ratio)};
  y._kw=[...new Set([...(o2._kw||[]),...(x._kw||[])])];y._src=[...new Set([...(o2._src||[]),'k'])];y._t=Math.max(o2._t||0,x._t||0);P.set(id,y)});
 const v=Object.assign({},D,{p:[...P.values()],at:Math.max(D.at||0,K.at||0)});spCache._ttm={k:key,v};return v}})();

/* ---------- danh bạ KOC gộp 3 nguồn ---------- */
const PH_RX=/(?:\+?84|0)(?:[\s.-]?\d){9}/g,EM_RX=/[\w.+-]+@[\w-]+\.[\w.]+/g;
function contactsOf(txt){const s=String(txt||'');return{ph:[...new Set((s.match(PH_RX)||[]).map(x=>x.replace(/\D/g,'').replace(/^84/,'0')))],em:[...new Set(s.match(EM_RX)||[])],zalo:/zalo/i.test(s)}}
function KOCS(){const T=TTD(),K=KDD(),key='kc'+(spCache._ttm&&spCache._ttm.k)+'|'+S.mk.length+'|'+(spCache._kdd&&spCache._kdd.k);if(spCache._kocs&&spCache._kocs.k===key)return spCache._kocs.v;
 const M=new Map(),get=h=>{h=String(h||'').replace(/^@/,'').trim().toLowerCase();if(!h)return null;let x=M.get(h);if(!x){x={h,name:'',av:'',fl:0,gmv:null,sold:null,views:null,price:'',cm:null,vids:null,er:null,ph:new Set(),em:new Set(),zalo:false,aff:'',bio:'',src:new Set(),kw:new Set(),pid:new Set(),mcn:'',last:'',kdId:'',ttId:''};M.set(h,x)}return x};
 const tt=TTD().p;const pn={};tt.forEach(p=>pn[p.id]=p.product_title||'');
 /* TikToday */
 (T.c||[]).forEach(c=>{const x=get(c.unique_id||c.handle||c.username);if(!x)return;x.src.add('t');x.ttId=c.id;x.name=x.name||c.nickname||'';x.av=x.av||c.avatar_url||'';x.fl=Math.max(x.fl,+(c.follower_count||c.followers)||0);
  if(c.gmv)x.gmv=Math.max(x.gmv||0,+c.gmv);const vw=+(c.views??c.view_count??c.play_count)||0;if(vw)x.views=Math.max(x.views||0,vw);if(c.er_rate)x.er=+c.er_rate;if(c.product_price_range)x.price=c.product_price_range;
  (c._pid||[]).forEach(p=>x.pid.add(String(p)));(c._kw||[]).forEach(k=>x.kw.add(k));if(c.signature)x.bio=x.bio||c.signature});
 /* Kalodata */
 K.c.forEach(c=>{const x=get(c.handle);if(!x)return;x.src.add('k');x.kdId=c.id;x.name=c.nickname||x.name;if(!x.av)x.av=kdImgC(c.id);const fl=kn(c.followers);if(fl)x.fl=Math.max(x.fl,fl);
  const g=kn(c.revenue);if(g!=null)x.gmv=g;const sd=kn(c.sale);if(sd!=null)x.sold=sd;const vw=kn(c.views);if(vw!=null)x.views=Math.max(x.views||0,vw);if(c.unit_price)x.price=x.price||('TB '+c.unit_price);
  const er=kn(c.video_engagement_rate);if(er!=null)x.er=er;(c._pid||[]).forEach(p=>x.pid.add(String(p)));(c._kw||[]).forEach(k=>x.kw.add(k));if(c.signature)x.bio=c.signature;if(c.creatorDebut)x.debut=c.creatorDebut});
 /* Kaloboost */
 K.b.forEach(c=>{const x=get(c.handle);if(!x)return;x.src.add('b');x.name=x.name||c.nickname||'';x.av=x.av||c.avatar||'';if(c.followerCount)x.fl=Math.max(x.fl,+c.followerCount);
  if(c.medGmvRevenue!=null&&x.gmv==null)x.gmv=+c.medGmvRevenue;if(c.unitsSold!=null&&x.sold==null)x.sold=+c.unitsSold;if(c.medCommissionRate!=null)x.cm=+c.medCommissionRate;if(c.videoPublishCnt30d!=null)x.vids=+c.videoPublishCnt30d;
  if(c.videoMedViewCnt&&!x.views)x.views=+c.videoMedViewCnt;if(c.videoEngagement!=null&&x.er==null)x.er=+c.videoEngagement;if(c.tiktokBackLink&&okLink(c.tiktokBackLink))x.aff=c.tiktokBackLink;if(c.mcnName)x.mcn=c.mcnName;
  (c.contactPhoneList||[]).forEach(p=>x.ph.add(String(typeof p==='object'?(p.phone||p.value||''):p)));(c.contactEmailList||[]).concat(c.creatorEmailVOList||[]).forEach(e=>x.em.add(String(typeof e==='object'?(e.email||e.value||''):e)));(c._kw||[]).forEach(k=>x.kw.add(k))});
 /* KOC đã làm việc (danh sách cũ) */
 mkList('koc').forEach(r=>{const h=(String(r.channel||'').match(/@([\w.]+)/)||[])[1]||String(r.title||'').replace(/^@/,'').trim();if(!/^[\w.]+$/.test(h))return;const x=get(h);x.src.add('c');x.kocRec=r.id;if(r.followers&&!x.fl)x.fl=+r.followers});
 const ours=new Set(TTD().p.filter(p=>typeof coobeMatch==='function'&&coobeMatch(p.product_title||'')).map(p=>String(p.id)));
 const L=[...M.values()].map(x=>{const c=contactsOf(x.bio);c.ph.forEach(p=>x.ph.add(p));c.em.forEach(e=>x.em.add(e));if(c.zalo)x.zalo=true;
  x.ph=[...x.ph].filter(p=>/^0\d{9}$/.test(p));x.em=[...x.em].filter(e=>/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(e));x.src=[...x.src];x.kw=[...x.kw];x.pid=[...x.pid];x.prods=x.pid.map(id=>pn[id]).filter(Boolean);
  const rel=x.pid.length+x.kw.length*2+(x.pid.some(id=>ours.has(id))?5:0);x.score=Math.round(rel*10+Math.log10((x.gmv||0)+1)*6+Math.log10((x.fl||0)+1)*2+(x.ph.length||x.em.length?4:0));return x});
 spCache._kocs={k:key,v:L};return L}
const kocBy=h=>KOCS().find(x=>x.h===String(h||'').toLowerCase());

/* ---------- chiến dịch & booking (lưu trong mk: kind camp / book / kmsg) ---------- */
const STG=[['chon','Đã chọn'],['nhan','Đã nhắn / mời'],['dongy','Đồng ý'],['mau','Đã gửi mẫu'],['video','Đã lên video'],['xong','Hoàn tất'],['tuchoi','Từ chối / im lặng']];
const stgL=k=>(STG.find(s=>s[0]===k)||['',''])[1];
const camps=()=>S.mk.filter(x=>x.kind==='camp');
const books=()=>S.mk.filter(x=>x.kind==='book');
const bookOf=h=>books().filter(b=>b.h===h);
const MSGDEF=[['Mời hợp tác (hoa hồng)','Chào {koc} 👋 Mình là {shop}. Mình thấy kênh bạn review đồ gaming rất hay nên muốn mời bạn hợp tác sản phẩm {sanpham} – hoa hồng {hoahong}%, shop gửi mẫu miễn phí để bạn trải nghiệm. Bạn có hứng thú không ạ? 😊'],
 ['Gửi mẫu miễn phí','Hi {koc}, shop {shop} xin gửi tặng bạn mẫu {sanpham} để quay video trải nghiệm. Bạn cho shop xin tên, SĐT, địa chỉ nhận hàng nhé. Hoa hồng affiliate {hoahong}% cho mọi đơn từ video của bạn ạ.'],
 ['Nhắc lên video','Chào {koc}, mẫu {sanpham} đã tới tay bạn chưa ạ? Bạn dự kiến lên video ngày nào để shop chuẩn bị đẩy ads hỗ trợ nhé 💪'],
 ['Cảm ơn sau video','Cảm ơn {koc} đã lên video {sanpham} nha! Shop sẽ gửi thêm mẫu mới cho bạn đợt sau. Mình giữ liên hệ để hợp tác lâu dài nhé 🙌']];
const kmsgs=()=>{const L=S.mk.filter(x=>x.kind==='kmsg');return L.length?L:MSGDEF.map(([t,x],i)=>({id:'def'+i,title:t,text:x,def:1}))};
function fillMsg(t,x,c){return String(t||'').replace(/\{koc\}/g,x&&x.name?x.name:'@'+(x&&x.h||'bạn')).replace(/\{shop\}/g,S.settings.bot&&S.settings.bot.shop?String(S.settings.bot.shop).split('–')[0].trim():'Coobe Store').replace(/\{sanpham\}/g,c&&c.prod||'bàn phím / chuột gaming').replace(/\{hoahong\}/g,c&&c.cm!=null?c.cm:'10').replace(/\{link\}/g,c&&c.link||'')}
const tkLink=h=>'https://www.tiktok.com/@'+encodeURIComponent(h);
const affLink=x=>x&&x.aff&&okLink(x.aff)?x.aff:'https://affiliate.tiktok.com/connection/creator';

/* ---------- trang KOC Booking ---------- */
let kbTab='dir',kbQ='',kbKw='',kbFl='',kbSrc='',kbOnlyCt=false,kbFree=false,kbSort='score',kbLim=80,kbSel={},kbCamp='';
const FLR={'':['Mọi follower',0,Infinity],a:['< 10k',0,1e4],b:['10k – 100k',1e4,1e5],c:['100k – 1 triệu',1e5,1e6],d:['> 1 triệu',1e6,Infinity]};
const srcChips=x=>`<span class="srcs">${x.src.includes('k')?'<i class="k" title="Kalodata">K</i>':''}${x.src.includes('b')?'<i class="b" title="Kaloboost">B</i>':''}${x.src.includes('t')?'<i class="t" title="TikToday">T</i>':''}${x.src.includes('c')?'<i class="c" title="Đã có trong KOC / Affiliate">✓</i>':''}</span>`;
const avImg=x=>x.av?`<img class="kav" src="${esc(x.av)}" alt="" loading="lazy">`:`<span class="kav" style="display:grid;place-items:center;font-weight:700;color:var(--mute)">${esc((x.h||'?')[0].toUpperCase())}</span>`;
function kbDue(){return books().filter(b=>!['xong','tuchoi'].includes(b.stage)&&b.follow&&b.follow<=today())}
page('koc-booking',{t:'KOC Booking',icon:'users',group:'Marketing',roles:['admin','mkt'],badge:()=>kbDue().length,render(a){if(a&&['dir','camp','flow','msg','perf'].includes(a))kbTab=a;
 const K=KOCS(),C=camps(),B=books(),due=kbDue(),D=KDD();
 const top=`<div class="row" style="flex-wrap:wrap;gap:8px">${D.at?`<span class="small mute">Kalodata ${fdt(D.at)}</span>`:''}<button class="btn" data-act="tt_kw">Từ khoá (${ttKw().length})</button><button class="btn" data-act="kd_get" title="Lấy dữ liệu các trang Kalodata / Kaloboost / TikToday bạn đã xem trên Chrome này">Lấy dữ liệu đã xem</button><button class="btn a" data-act="kd_run" ${kdBusy?'disabled':''}>${kdBusy?'Đang cập nhật…':'Cập nhật từ Kalodata'}</button></div>`;
 let body='';
 if(kbTab==='dir'){const q=kbQ.trim().toLowerCase(),fr=FLR[kbFl]||FLR[''],bk=new Set(B.map(b=>b.h));
  let L=K.filter(x=>(!q||(x.h+' '+x.name+' '+x.prods.join(' ')).toLowerCase().includes(q))&&(!kbKw||x.kw.includes(kbKw))&&x.fl>=fr[1]&&x.fl<fr[2]&&(!kbSrc||x.src.includes(kbSrc))&&(!kbOnlyCt||x.ph.length||x.em.length||x.aff)&&(!kbFree||!bk.has(x.h)));
  const srt={score:x=>x.score,gmv:x=>x.gmv||0,fl:x=>x.fl||0,views:x=>x.views||0,sold:x=>x.sold||0}[kbSort]||(x=>x.score);L.sort((a,b)=>srt(b)-srt(a));
  const kws=[...new Set(K.flatMap(x=>x.kw))].sort(),sel=Object.keys(kbSel).filter(h=>kbSel[h]);
  body=`<div class="grid g4" style="margin-bottom:14px">${kpi('KOC trong danh bạ',num(K.length),`Kalodata ${K.filter(x=>x.src.includes('k')).length} · Kaloboost ${K.filter(x=>x.src.includes('b')).length} · TikToday ${K.filter(x=>x.src.includes('t')).length}`,'',true)}${kpi('Có liên hệ',num(K.filter(x=>x.ph.length||x.em.length).length),'SĐT / email / Zalo')}${kpi('Đang booking',num(new Set(B.filter(b=>!['xong','tuchoi'].includes(b.stage)).map(b=>b.h)).size),C.length+' chiến dịch')}${kpi('Đến hạn theo dõi',due.length,'hẹn hôm nay hoặc đã qua','koc-booking~flow',due.length>0)}</div>
  <div class="card" style="margin-bottom:12px"><div class="row" style="flex-wrap:wrap">
   <input placeholder="Tìm @tài khoản, tên, sản phẩm đã làm…" value="${esc(kbQ)}" data-act="kbq" style="flex:1 1 220px;max-width:320px" aria-label="Tìm KOC">
   <select data-act="kbkw" style="width:auto"><option value="">Mọi ngành / từ khoá</option>${kws.map(k=>`<option ${kbKw===k?'selected':''}>${esc(k)}</option>`).join('')}</select>
   <select data-act="kbfl" style="width:auto">${Object.entries(FLR).map(([k,[l]])=>`<option value="${k}" ${kbFl===k?'selected':''}>${l}</option>`).join('')}</select>
   <select data-act="kbsrc" style="width:auto"><option value="">Mọi nguồn</option>${[['k','Kalodata'],['b','Kaloboost'],['t','TikToday'],['c','Đã làm việc']].map(([k,l])=>`<option value="${k}" ${kbSrc===k?'selected':''}>${l}</option>`).join('')}</select>
   <select data-act="kbsort" style="width:auto">${[['score','Phù hợp nhất'],['gmv','GMV cao nhất'],['sold','Bán nhiều nhất'],['fl','Follower nhiều nhất'],['views','Lượt xem cao nhất']].map(([k,l])=>`<option value="${k}" ${kbSort===k?'selected':''}>${l}</option>`).join('')}</select>
   <label style="display:flex;gap:6px;align-items:center;margin:0;font-weight:500"><input type="checkbox" data-act="kbct" ${kbOnlyCt?'checked':''} style="width:16px;height:16px">Có liên hệ</label>
   <label style="display:flex;gap:6px;align-items:center;margin:0;font-weight:500"><input type="checkbox" data-act="kbfree" ${kbFree?'checked':''} style="width:16px;height:16px">Chưa booking</label></div>
   <p class="small mute" style="margin:8px 0 0">"Phù hợp" ưu tiên KOC đã bán sản phẩm cùng ngành đang hot (đặc biệt mẫu Coobe có), có GMV, có liên hệ. Nguồn: <span class="srcs"><i class="k">K</i></span> Kalodata · <span class="srcs"><i class="b">B</i></span> Kaloboost · <span class="srcs"><i class="t">T</i></span> TikToday · <span class="srcs"><i class="c">✓</i></span> đã làm việc.</p></div>
  ${K.length?`<div class="card" style="padding:4px 10px"><div class="scroll"><table><thead><tr><th style="width:30px"><input type="checkbox" data-act="kball" aria-label="Chọn tất cả" style="width:16px;height:16px"></th><th>KOC</th><th class="right">Follower</th><th class="right">GMV 30 ngày</th><th class="right">Đã bán</th><th class="right">Xem TB</th><th>Đã làm sản phẩm</th><th>Liên hệ</th><th>Booking</th><th></th></tr></thead><tbody>${L.slice(0,kbLim).map(x=>{const bs=bookOf(x.h),ct=[x.ph.length?'📞 '+x.ph[0]:'',x.em.length?'✉️':'',x.zalo?'Zalo':'',x.aff?'TTS':''].filter(Boolean);
   return `<tr><td><input type="checkbox" data-act="kbsel" data-v="${esc(x.h)}" ${kbSel[x.h]?'checked':''} style="width:16px;height:16px" aria-label="Chọn @${esc(x.h)}"></td><td style="min-width:200px"><div class="row" style="gap:8px;flex-wrap:nowrap">${avImg(x)}<div><a href="#" data-act="kb_view" data-v="${esc(x.h)}"><b>@${esc(x.h)}</b></a>${srcChips(x)}<div class="small mute">${esc(String(x.name||'').slice(0,40))}${x.mcn?' · MCN '+esc(x.mcn):''}</div></div></div></td>
    <td class="right num">${x.fl?mtr(x.fl):'—'}</td><td class="right num">${x.gmv!=null?mtr(x.gmv):'—'}</td><td class="right num">${x.sold!=null?num(x.sold):'—'}</td><td class="right num">${x.views?mtr(x.views):'—'}</td>
    <td class="small" style="max-width:260px">${x.prods.length?`<b>${x.prods.length}</b>: `+esc(x.prods.slice(0,2).map(t=>t.slice(0,34)).join(' · ')):x.kw.length?'tìm theo: '+esc(x.kw.slice(0,3).join(', ')):'—'}</td>
    <td class="small">${ct.length?esc(ct.join(' · ')):'<span class="mute">—</span>'}</td><td class="small">${bs.length?bs.map(b=>`<span class="chip ${b.stage==='xong'?'o':b.stage==='tuchoi'?'n':'w'}">${esc(stgL(b.stage))}</span>`).join(' '):'<span class="mute">—</span>'}</td>
    <td><div class="row" style="gap:4px;flex-wrap:nowrap"><button class="btn s" data-act="kb_add" data-v="${esc(x.h)}">+ Chiến dịch</button><a class="btn s g" href="${esc(tkLink(x.h))}" target="_blank" rel="noopener" title="Mở kênh TikTok">↗</a></div></td></tr>`}).join('')||'<tr><td colspan="10" class="empty">Không có KOC khớp bộ lọc.</td></tr>'}</tbody></table></div>${L.length>kbLim?`<div class="row" style="justify-content:center;padding:10px"><button class="btn" data-act="kb_more">Xem thêm ${L.length-kbLim}</button></div>`:''}</div>`
   :`<div class="card empty" style="text-align:left;line-height:1.8"><b>Chưa có dữ liệu KOC.</b><br>1. Cài tiện ích Coobe Store <b>2.2</b> trên Chrome đã đăng nhập Kalodata (và Kaloboost / TikToday nếu có).<br>2. Bấm <b>Cập nhật từ Kalodata</b>: tiện ích tự tìm các từ khoá (${esc(ttKw().join(', '))}) ở mục Sản phẩm và Nhà sáng tạo, khoảng 1–2 phút.<br>3. Hoặc cứ xem Kalodata / Kaloboost / TikToday như bình thường rồi bấm <b>Lấy dữ liệu đã xem</b>.${!kdOk()?'<br><span style="color:var(--bad)">Chrome này chưa có tiện ích 2.2.</span>':''}</div>`}
  ${sel.length?`<div class="kbar"><b>Đã chọn ${sel.length} KOC</b><span class="grow"></span><button class="btn" data-act="kb_copyh" title="Dán vào Kaloboost → Quản lý nhà sáng tạo → Nhập nhà sáng tạo → Dán tên tài khoản">Sao chép tên tài khoản (Kaloboost)</button><button class="btn" data-act="kb_xls">Xuất Excel</button><button class="btn a" data-act="kb_addsel">Thêm vào chiến dịch…</button><button class="btn g" data-act="kb_clr">Bỏ chọn</button></div>`:''}`}
 else if(kbTab==='camp'){body=`<div class="row" style="margin-bottom:12px"><span class="grow small mute">Chiến dịch = 1 đợt booking cho 1 nhóm sản phẩm: hoa hồng, ngân sách, số mẫu, mẫu tin nhắn.</span><button class="btn a" data-act="kc_edit">+ Tạo chiến dịch</button></div>`+
  (C.length?`<div class="grid g2">${C.sort((a,b)=>(b.created||0)-(a.created||0)).map(c=>{const bs=B.filter(b=>b.camp===c.id),cnt=k=>bs.filter(b=>STG.findIndex(s=>s[0]===b.stage)>=STG.findIndex(s=>s[0]===k)&&b.stage!=='tuchoi').length,cost=sum(bs,b=>(+b.fee||0)+(+b.scost||0)),gmv=sum(bs,b=>+b.gmv||0);
   return `<div class="card"><div class="row" style="margin-bottom:6px"><h3 class="grow" style="margin:0">${esc(c.title||'Chiến dịch')}</h3><span class="chip ${c.status==='Đang chạy'?'o':c.status==='Xong'?'n':'w'}">${esc(c.status||'Đang chạy')}</span></div>
    <div class="small mute">${[c.prod?esc(c.prod):'',c.cm!=null?'hoa hồng '+esc(c.cm)+'%':'',c.budget?'ngân sách '+vnd(+c.budget):'',c.samples?esc(c.samples)+' mẫu':'',c.end?'đến '+fd(c.end):''].filter(Boolean).join(' · ')}</div>
    <div class="kmet"><div><span>KOC</span><b>${bs.length}</b></div><div><span>Đã nhắn</span><b>${cnt('nhan')}</b></div><div><span>Đồng ý</span><b>${cnt('dongy')}</b></div><div><span>Đã gửi mẫu</span><b>${cnt('mau')}</b></div><div><span>Lên video</span><b>${cnt('video')}</b></div><div><span>GMV / chi phí</span><b>${mtr(gmv)} / ${mtr(cost)}</b></div></div>
    <div class="row" style="gap:6px"><button class="btn s a" data-act="kc_open" data-id="${esc(c.id)}">Mở quy trình</button><button class="btn s" data-act="kc_edit" data-id="${esc(c.id)}">Sửa</button><button class="btn s g" data-act="kc_copyh" data-id="${esc(c.id)}" title="Sao chép tên tài khoản các KOC chưa nhắn – dán vào Kaloboost để gửi lời mời tự động">Sao chép cho Kaloboost</button></div></div>`}).join('')}</div>`:'<div class="card empty">Chưa có chiến dịch. Bấm “+ Tạo chiến dịch”, rồi chọn KOC ở tab Danh bạ.</div>')}
 else if(kbTab==='flow'){const cs=C;const L=B.filter(b=>!kbCamp||b.camp===kbCamp);
  body=`<div class="card" style="margin-bottom:12px"><div class="row" style="flex-wrap:wrap"><select data-act="kbcamp" style="width:auto"><option value="">Mọi chiến dịch</option>${cs.map(c=>`<option value="${esc(c.id)}" ${kbCamp===c.id?'selected':''}>${esc(c.title||'')}</option>`).join('')}</select><span class="small mute grow">Bấm <b>Nhắn</b>: app mở kênh TikTok của KOC và sao chép sẵn tin nhắn – dán vào hộp chat rồi gửi. <b>Mời</b>: mở trang Affiliate TikTok Shop để gửi lời mời hợp tác chính thức.</span>${due.length?`<span class="chip b">${due.length} đến hạn theo dõi</span>`:''}</div></div>
  <div class="kflow">${STG.map(([k,l])=>{const c=L.filter(b=>b.stage===k).sort((a,b)=>(a.follow||'9')<(b.follow||'9')?-1:1);return `<div><h4>${l}<span class="mute">${c.length}</span></h4>${c.map(b=>{const x=kocBy(b.h)||{h:b.h,name:b.name,fl:b.fl,src:[]},cp=cs.find(z=>z.id===b.camp),isDue=b.follow&&b.follow<=today()&&!['xong','tuchoi'].includes(b.stage);
   return `<div class="kcard ${isDue?'due':''}"><div class="row" style="gap:6px;flex-wrap:nowrap"><a href="#" data-act="kb_view" data-v="${esc(b.h)}"><b>@${esc(b.h)}</b></a><span class="small mute grow">${x.fl?mtr(x.fl):''}</span></div>
    <div class="small mute">${esc(cp?cp.title:'')}${b.follow?` · <span style="${isDue?'color:var(--bad);font-weight:700':''}">hẹn ${fd(b.follow)}</span>`:''}${b.gmv?' · GMV '+mtr(+b.gmv):''}</div>
    <div class="acts"><button class="btn s" data-act="kb_msg" data-id="${esc(b.id)}">Nhắn</button><a class="btn s g" href="${esc(affLink(x))}" target="_blank" rel="noopener">Mời</a><button class="btn s g" data-act="kb_bedit" data-id="${esc(b.id)}">Chi tiết</button></div>
    <select data-act="kbstage" data-id="${esc(b.id)}" aria-label="Bước">${STG.map(([k2,l2])=>`<option value="${k2}" ${b.stage===k2?'selected':''}>${l2}</option>`).join('')}</select></div>`}).join('')||'<div class="small mute" style="padding:6px">—</div>'}</div>`}).join('')}</div>`}
 else if(kbTab==='msg'){const L=kmsgs();body=`<div class="row" style="margin-bottom:12px"><span class="grow small mute">Dùng {koc}, {shop}, {sanpham}, {hoahong}, {link} – app tự điền theo KOC và chiến dịch.</span><button class="btn a" data-act="km_edit">+ Thêm mẫu</button></div><div class="grid g2">${L.map(m=>`<div class="card"><div class="row" style="margin-bottom:6px"><h3 class="grow" style="margin:0">${esc(m.title)}</h3>${m.def?'<span class="chip n">mẫu gợi ý</span>':''}<button class="btn s" data-act="km_edit" data-id="${esc(m.id)}">Sửa</button></div><div class="small" style="white-space:pre-wrap">${esc(m.text)}</div></div>`).join('')}</div>`}
 else if(kbTab==='perf'){const L=B.filter(b=>b.stage==='video'||b.stage==='xong'||+b.gmv>0);const cost=b=>(+b.fee||0)+(+b.scost||0);
  body=`<div class="grid g4" style="margin-bottom:14px">${kpi('KOC đã lên video',L.length,'','',true)}${kpi('GMV mang về',vnd(sum(L,b=>+b.gmv||0)),'')}${kpi('Chi phí (phí + mẫu)',vnd(sum(B,cost)),'')}${kpi('ROI',sum(B,cost)?(sum(L,b=>+b.gmv||0)/sum(B,cost)).toFixed(2)+'x':'—','GMV / chi phí')}</div>
  <div class="card" style="padding:4px 10px"><div class="scroll"><table><thead><tr><th>KOC</th><th>Chiến dịch</th><th>Video</th><th class="right">GMV</th><th class="right">Chi phí</th><th class="right">ROI</th><th>Đánh giá</th></tr></thead><tbody>${L.sort((a,b)=>(+b.gmv||0)-(+a.gmv||0)).map(b=>{const c=C.find(z=>z.id===b.camp),r=cost(b)?(+b.gmv||0)/cost(b):null;return `<tr><td><a href="#" data-act="kb_view" data-v="${esc(b.h)}">@${esc(b.h)}</a></td><td class="small">${esc(c?c.title:'')}</td><td class="small">${okLink(b.video)?`<a href="${esc(b.video)}" target="_blank" rel="noopener">Xem ↗</a>`:'—'}</td><td class="right num">${vnd(+b.gmv||0)}</td><td class="right num">${vnd(cost(b))}</td><td class="right">${r!=null?r.toFixed(2)+'x':'—'}</td><td>${r==null?'':r>=3?'<span class="chip o">Booking tiếp</span>':r>=1?'<span class="chip w">Hoà vốn</span>':'<span class="chip b">Lỗ</span>'}</td></tr>`}).join('')||'<tr><td colspan="7" class="empty">Chưa có KOC lên video. Cập nhật GMV trong “Chi tiết” của từng KOC.</td></tr>'}</tbody></table></div></div>`}
 return head('KOC Booking','Marketing · Kalodata + Kaloboost + TikToday',top)+(kdBusy?`<div class="card warn" style="margin-bottom:12px"><b class="kdprog">${esc(kdProg)}</b> <span class="small mute">– tiện ích đang mở Kalodata ở tab nền, đừng đóng tab đó.</span></div>`:'')+
  tabs(kbTab,[['dir','Danh bạ KOC',K.length],['camp','Chiến dịch',C.length],['flow','Quy trình booking',B.filter(b=>!['xong','tuchoi'].includes(b.stage)).length],['msg','Mẫu tin nhắn',kmsgs().length],['perf','Hiệu quả',B.filter(b=>+b.gmv>0).length]],'kb_tab')+`<div style="margin-top:12px">${body}</div>`}});
A.kb_tab=e=>{kbTab=e.dataset.v;kbLim=80;location.hash='koc-booking~'+kbTab};
A.ch_kbq=e=>{kbQ=e.value;kbLim=80;rerender()};A.ch_kbkw=e=>{kbKw=e.value;rerender()};A.ch_kbfl=e=>{kbFl=e.value;rerender()};A.ch_kbsrc=e=>{kbSrc=e.value;rerender()};A.ch_kbsort=e=>{kbSort=e.value;rerender()};
A.ch_kbct=e=>{kbOnlyCt=e.checked;rerender()};A.ch_kbfree=e=>{kbFree=e.checked;rerender()};A.kb_more=()=>{kbLim+=120;rerender()};A.ch_kbcamp=e=>{kbCamp=e.value;rerender()};
A.ch_kbsel=e=>{kbSel[e.dataset.v]=e.checked;rerender()};A.kb_clr=()=>{kbSel={};rerender()};
A.ch_kball=e=>{document.querySelectorAll('[data-act=kbsel]').forEach(c=>{kbSel[c.dataset.v]=e.checked});rerender()};
const selH=()=>Object.keys(kbSel).filter(h=>kbSel[h]);
async function copyTxt(t,msg){try{await navigator.clipboard.writeText(t);toast(msg||'Đã sao chép')}catch(x){modal('Sao chép',`<textarea rows="8" style="width:100%">${esc(t)}</textarea><p class="small mute">Trình duyệt chặn sao chép tự động – bôi đen và Ctrl+C.</p>`,null)}}
A.kb_copyh=()=>copyTxt(selH().join('\n'),'Đã sao chép '+selH().length+' tên tài khoản – dán vào Kaloboost › Nhập nhà sáng tạo › Dán tên tài khoản');
A.kb_xls=()=>{const L=selH().map(kocBy).filter(Boolean);xlsxOut('koc-'+today()+'.xlsx',[['Tài khoản','Tên','Link TikTok','Follower','GMV 30 ngày','Đã bán','Xem TB','SP đã làm','SĐT','Email','Nguồn'],...L.map(x=>['@'+x.h,x.name,tkLink(x.h),x.fl||'',x.gmv??'',x.sold??'',x.views??'',x.prods.slice(0,5).join(' | '),x.ph.join(', '),x.em.join(', '),x.src.map(s=>({k:'Kalodata',b:'Kaloboost',t:'TikToday',c:'Đã làm việc'})[s]).join(', ')])],[18,22,32,10,14,10,10,50,14,24,22])};
function pickCamp(hs){const C=camps().filter(c=>c.status!=='Xong');if(!hs.length)return;
 modal('Thêm '+hs.length+' KOC vào chiến dịch',`${C.length?`<label>Chiến dịch<select name="c">${C.map(c=>`<option value="${esc(c.id)}">${esc(c.title)}</option>`).join('')}<option value="_new">+ Chiến dịch mới…</option></select></label>`:'<p>Chưa có chiến dịch – sẽ tạo chiến dịch mới.</p><input type="hidden" name="c" value="_new">'}<label>Tên chiến dịch mới (nếu tạo mới)<input name="t" placeholder="VD: Booking bàn phím AULA tháng 12"></label><label>Hẹn kiểm tra lại sau<select name="f"><option value="1">1 ngày</option><option value="2" selected>2 ngày</option><option value="3">3 ngày</option></select></label>`,d=>{
  let cid=d.c;if(cid==='_new'){const c={id:uid(),kind:'camp',title:d.t||('Chiến dịch '+fd(today())),prod:'',cm:10,budget:null,samples:null,end:'',status:'Đang chạy',owner:authUid,created:Date.now(),by:authUid};S.mk.push(c);cid=c.id}
  let n=0;hs.forEach(h=>{if(books().some(b=>b.h===h&&b.camp===cid))return;const x=kocBy(h)||{};S.mk.push({id:uid(),kind:'book',camp:cid,h,name:x.name||'',fl:x.fl||null,stage:'chon',follow:ymd(Date.now()+(+d.f||2)*864e5),gmv:null,fee:null,scost:null,video:'',sample:'',note:'',hist:[{t:Date.now(),s:'chon',by:authUid}],owner:authUid,created:Date.now(),by:authUid});n++});
  kbSel={};closeModal();refresh();toast(`Đã thêm ${n} KOC`+(hs.length-n?` (${hs.length-n} đã có trong chiến dịch)`:''));kbCamp=cid;location.hash='koc-booking~flow'},'Thêm')}
A.kb_add=e=>pickCamp([e.dataset.v]);A.kb_addsel=()=>pickCamp(selH());
A.kc_edit=e=>{const id=e&&e.dataset&&e.dataset.id,c=id?camps().find(x=>x.id===id):{};
 modal(id?'Sửa chiến dịch':'Tạo chiến dịch',`<label>Tên chiến dịch<input name="title" required value="${esc(c.title||'')}" placeholder="VD: Booking bàn phím AULA S75 – tháng 12"></label><label>Sản phẩm / SKU booking<input name="prod" value="${esc(c.prod||'')}" placeholder="VD: Bàn phím AULA S75 Pro, chuột M2"></label>
 <div class="grid g3" style="gap:0 12px"><label>Hoa hồng %<input name="cm" type="number" step="0.5" value="${c.cm??10}"></label><label>Ngân sách (đ)<input name="budget" type="number" value="${c.budget??''}"></label><label>Số mẫu gửi<input name="samples" type="number" value="${c.samples??''}"></label></div>
 <div class="grid g3" style="gap:0 12px"><label>Link sản phẩm / Affiliate<input name="link" value="${esc(c.link||'')}"></label><label>Kết thúc<input name="end" type="date" value="${esc(c.end||'')}"></label><label>Trạng thái<select name="status">${['Đang chạy','Tạm dừng','Xong'].map(s=>`<option ${c.status===s?'selected':''}>${s}</option>`).join('')}</select></label></div>
 <label>Mẫu tin nhắn mặc định<select name="msg">${kmsgs().map(m=>`<option value="${esc(m.id)}" ${c.msg===m.id?'selected':''}>${esc(m.title)}</option>`).join('')}</select></label><label>Ghi chú<textarea name="note" rows="2">${esc(c.note||'')}</textarea></label>`,d=>{
  const y=id?c:{id:uid(),kind:'camp',created:Date.now(),by:authUid,owner:authUid};Object.assign(y,{title:d.title,prod:d.prod,cm:n2(d.cm),budget:n2(d.budget),samples:n2(d.samples),link:okLink(d.link)?d.link:'',end:d.end,status:d.status,msg:d.msg,note:d.note});if(!id)S.mk.push(y);closeModal();refresh();toast('Đã lưu chiến dịch')},'Lưu',{wide:true,extra:id?`<button type="button" class="btn d" data-act="kc_del" data-id="${esc(id)}">Xoá</button>`:''})};
A.kc_del=e=>{const id=e.dataset.id,n=books().filter(b=>b.camp===id).length;if(!confirm(`Xoá chiến dịch này${n?` và ${n} KOC trong quy trình`:''}? (vào Thùng rác, khôi phục được)`))return;S.mk=S.mk.filter(x=>!(x.id===id||(x.kind==='book'&&x.camp===id)));closeModal();refresh()};
A.kc_open=e=>{kbCamp=e.dataset.id;location.hash='koc-booking~flow'};
A.kc_copyh=e=>{const L=books().filter(b=>b.camp===e.dataset.id&&b.stage==='chon').map(b=>b.h);if(!L.length)return toast('Không còn KOC ở bước "Đã chọn"',true);copyTxt(L.join('\n'),'Đã sao chép '+L.length+' tài khoản – dán vào Kaloboost › Nhập nhà sáng tạo, rồi tạo nhiệm vụ liên hệ')};
A.ch_kbstage=e=>{const b=books().find(x=>x.id===e.dataset.id);if(!b)return;const to=e.value;
 if(to==='mau'&&!b.sample){A.kb_bedit({dataset:{id:b.id,stage:to}});return}if(to==='video'&&!b.video){A.kb_bedit({dataset:{id:b.id,stage:to}});return}
 b.stage=to;(b.hist=b.hist||[]).push({t:Date.now(),s:to,by:authUid});b.follow=['xong','tuchoi'].includes(to)?'':ymd(Date.now()+({nhan:2,dongy:1,mau:5,video:7}[to]||2)*864e5);refresh()};
A.kb_msg=e=>{const b=books().find(x=>x.id===e.dataset.id);if(!b)return;const c=camps().find(x=>x.id===b.camp)||{},x=kocBy(b.h)||{h:b.h,name:b.name},L=kmsgs(),def=L.find(m=>m.id===c.msg)||L[['nhan','chon'].includes(b.stage)?0:b.stage==='dongy'?1:b.stage==='mau'?2:3]||L[0];
 modal('Nhắn @'+b.h,`<label>Mẫu<select data-act="kbmsgsel" data-id="${esc(b.id)}">${L.map(m=>`<option value="${esc(m.id)}" ${m===def?'selected':''}>${esc(m.title)}</option>`).join('')}</select></label><label>Tin nhắn (sửa được)<textarea id="kbmsgtxt" rows="6">${esc(fillMsg(def.text,x,c))}</textarea></label>
 <div class="row" style="gap:6px;flex-wrap:wrap"><button type="button" class="btn a" data-act="kb_send" data-id="${esc(b.id)}" data-to="tk">Sao chép & mở TikTok</button><button type="button" class="btn" data-act="kb_send" data-id="${esc(b.id)}" data-to="aff">Sao chép & mở Affiliate TikTok Shop</button>${x.ph&&x.ph.length?`<button type="button" class="btn" data-act="kb_send" data-id="${esc(b.id)}" data-to="zalo">Sao chép & mở Zalo ${esc(x.ph[0])}</button>`:''}${x.em&&x.em.length?`<button type="button" class="btn" data-act="kb_send" data-id="${esc(b.id)}" data-to="mail">Gửi email</button>`:''}</div>
 <p class="small mute" style="margin-top:8px">App không tự gửi tin thay bạn (sàn cấm công cụ tự nhắn). Sau khi gửi, thẻ KOC chuyển sang "Đã nhắn / mời" và hẹn kiểm tra lại sau 2 ngày.</p>`,null,'',{wide:true})};
A.ch_kbmsgsel=e=>{const b=books().find(x=>x.id===e.dataset.id),c=camps().find(x=>x.id===b.camp)||{},m=kmsgs().find(z=>z.id===e.value);if(m)$('#kbmsgtxt').value=fillMsg(m.text,kocBy(b.h)||{h:b.h,name:b.name},c)};
A.kb_send=async e=>{const b=books().find(x=>x.id===e.dataset.id);if(!b)return;const x=kocBy(b.h)||{h:b.h},t=$('#kbmsgtxt').value,to=e.dataset.to;
 try{await navigator.clipboard.writeText(t)}catch(er){}
 const url=to==='aff'?affLink(x):to==='zalo'?'https://zalo.me/'+encodeURIComponent(x.ph[0]):to==='mail'?'mailto:'+encodeURIComponent(x.em[0])+'?subject='+encodeURIComponent('Mời hợp tác – Coobe Store')+'&body='+encodeURIComponent(t):tkLink(b.h);window.open(url,'_blank','noopener');
 if(['chon'].includes(b.stage)){b.stage='nhan';(b.hist=b.hist||[]).push({t:Date.now(),s:'nhan',by:authUid,note:'Nhắn qua '+({tk:'TikTok',aff:'Affiliate TikTok Shop',zalo:'Zalo',mail:'email'}[to])})}b.lastMsg=Date.now();b.follow=ymd(Date.now()+2*864e5);closeModal();refresh();toast('Đã sao chép tin nhắn – dán vào hộp chat rồi gửi')};
A.kb_bedit=e=>{const b=books().find(x=>x.id===e.dataset.id);if(!b)return;const st=e.dataset.stage||b.stage,cs=camps();
 modal('@'+b.h+' – '+stgL(st),`<div class="grid g2" style="gap:0 12px"><label>Bước<select name="stage">${STG.map(([k,l])=>`<option value="${k}" ${st===k?'selected':''}>${l}</option>`).join('')}</select></label><label>Chiến dịch<select name="camp">${cs.map(c=>`<option value="${esc(c.id)}" ${b.camp===c.id?'selected':''}>${esc(c.title)}</option>`).join('')}</select></label>
 <label>Hẹn kiểm tra lại<input name="follow" type="date" value="${esc(b.follow||'')}"></label><label>Mẫu đã gửi (SKU / mã đơn Sapo)<input name="sample" value="${esc(b.sample||'')}" placeholder="VD: AULA-S75 · đơn 2612ABC"></label>
 <label>Chi phí mẫu (đ)<input name="scost" type="number" value="${b.scost??''}"></label><label>Phí booking (đ)<input name="fee" type="number" value="${b.fee??''}"></label>
 <label>Link video<input name="video" type="url" value="${esc(b.video||'')}" placeholder="https://www.tiktok.com/@…/video/…"></label><label>GMV mang về (đ)<input name="gmv" type="number" value="${b.gmv??''}"></label></div>
 <label>Ghi chú (giá booking, lịch lên video, địa chỉ nhận mẫu…)<textarea name="note" rows="3">${esc(b.note||'')}</textarea></label>
 ${(b.hist||[]).length?`<div class="small mute">Lịch sử: ${(b.hist||[]).map(h=>fdt(h.t)+' '+esc(stgL(h.s))+(h.note?' ('+esc(h.note)+')':'')).join(' → ')}</div>`:''}`,d=>{
  if(d.video&&!okLink(d.video))return toast('Link video phải bắt đầu bằng https://',true);const ch=d.stage!==b.stage;
  Object.assign(b,{stage:d.stage,camp:d.camp,follow:d.follow,sample:d.sample,scost:n2(d.scost),fee:n2(d.fee),video:d.video,gmv:n2(d.gmv),note:d.note});if(ch)(b.hist=b.hist||[]).push({t:Date.now(),s:d.stage,by:authUid});
  if(['xong','tuchoi'].includes(b.stage))b.follow='';
  if(b.stage==='video'||b.stage==='xong'){const x=kocBy(b.h);if(x&&!x.kocRec){S.mk.push({id:uid(),kind:'koc',title:'@'+b.h,channel:tkLink(b.h),followers:x.fl||null,plat:'TikTok',sku:b.sample||'',sent:'',commission:(camps().find(c=>c.id===b.camp)||{}).cm??null,fee:b.fee,video:b.video,gmv:b.gmv,owner:authUid,status:'Đã lên video',created:Date.now(),by:authUid})}}
  closeModal();refresh();toast('Đã lưu')},'Lưu',{wide:true,extra:`<button type="button" class="btn d" data-act="kb_bdel" data-id="${esc(b.id)}">Bỏ khỏi chiến dịch</button>`})};
A.kb_bdel=e=>{if(!confirm('Bỏ KOC này khỏi chiến dịch?'))return;S.mk=S.mk.filter(x=>x.id!==e.dataset.id);closeModal();refresh()};
A.km_edit=e=>{const id=e&&e.dataset&&e.dataset.id,m=id?kmsgs().find(x=>x.id===id):{};
 modal(id?'Sửa mẫu tin':'Thêm mẫu tin',`<label>Tên mẫu<input name="title" required value="${esc(m.title||'')}"></label><label>Nội dung ({koc}, {shop}, {sanpham}, {hoahong}, {link})<textarea name="text" rows="6" required>${esc(m.text||'')}</textarea></label>`,d=>{
  if(m&&m.def){/* mẫu gợi ý: lưu thành bản riêng */kmsgs().filter(x=>x.def).forEach(x=>{if(x.id!==m.id)S.mk.push({id:uid(),kind:'kmsg',title:x.title,text:x.text,created:Date.now(),by:authUid})});S.mk.push({id:uid(),kind:'kmsg',title:d.title,text:d.text,created:Date.now(),by:authUid})}
  else if(id){Object.assign(S.mk.find(x=>x.id===id),{title:d.title,text:d.text})}else{if(!S.mk.some(x=>x.kind==='kmsg'))MSGDEF.forEach(([t,x])=>S.mk.push({id:uid(),kind:'kmsg',title:t,text:x,created:Date.now(),by:authUid}));S.mk.push({id:uid(),kind:'kmsg',title:d.title,text:d.text,created:Date.now(),by:authUid})}
  closeModal();refresh();toast('Đã lưu mẫu')},'Lưu',{extra:id&&!m.def?`<button type="button" class="btn d" data-act="km_del" data-id="${esc(id)}">Xoá</button>`:''})};
A.km_del=e=>{if(!confirm('Xoá mẫu tin này?'))return;S.mk=S.mk.filter(x=>x.id!==e.dataset.id);closeModal();refresh()};
A.kb_view=e=>{const x=kocBy(e.dataset.v);if(!x)return toast('Không còn dữ liệu KOC này',true);const bs=bookOf(x.h);
 const met=[['Follower',x.fl?num(x.fl):'—'],['GMV 30 ngày',x.gmv!=null?vnd(x.gmv):'—'],['Đã bán',x.sold!=null?num(x.sold):'—'],['Xem TB / video',x.views?num(x.views):'—'],['Video 30 ngày',x.vids!=null?num(x.vids):'—'],['Tương tác',x.er!=null?(+x.er).toFixed(2)+'%':'—'],['Hoa hồng TB',x.cm!=null?x.cm+'%':'—'],['Giá SP hay bán',x.price||'—']];
 modal('@'+x.h,`<div class="row" style="gap:10px;margin-bottom:8px">${avImg(x).replace('class="kav"','class="kav" style="width:56px;height:56px"')}<div><b style="font-size:17px">${esc(x.name||'@'+x.h)}</b>${srcChips(x)}<div class="small mute">${x.mcn?'MCN '+esc(x.mcn)+' · ':''}${x.debut?'bắt đầu bán '+esc(x.debut)+' · ':''}${esc(x.kw.join(', '))}</div></div></div>
 <div class="kmet">${met.map(([l,v])=>`<div><span>${l}</span><b>${esc(v)}</b></div>`).join('')}</div>
 ${x.bio?`<div class="note small" style="white-space:pre-wrap;margin-bottom:8px">${esc(x.bio)}</div>`:''}
 <div class="small" style="margin-bottom:8px"><b>Liên hệ:</b> ${[...x.ph.map(p=>'📞 '+esc(p)),...x.em.map(m=>'✉️ '+esc(m)),x.zalo?'có nhắc Zalo trong tiểu sử':''].filter(Boolean).join(' · ')||'chưa có – nhắn qua TikTok hoặc Affiliate TikTok Shop'}</div>
 ${x.prods.length?`<div class="small" style="margin-bottom:8px"><b>Đã làm ${x.prods.length} sản phẩm cùng ngành:</b><br>${x.prods.slice(0,8).map(t=>'• '+esc(t.slice(0,80))).join('<br>')}</div>`:''}
 ${bs.length?`<div class="small"><b>Booking:</b> ${bs.map(b=>esc((camps().find(c=>c.id===b.camp)||{}).title||'')+' – '+esc(stgL(b.stage))).join(' · ')}</div>`:''}`,null,'',{wide:true,extra:`<a class="btn" href="${esc(tkLink(x.h))}" target="_blank" rel="noopener">Kênh TikTok ↗</a><a class="btn" href="${esc(affLink(x))}" target="_blank" rel="noopener">Affiliate TikTok Shop ↗</a><a class="btn" href="https://boost.kalowave.com/discover/find-creator" target="_blank" rel="noopener">Kaloboost ↗</a><a class="btn" href="https://booking.tiktoday.vn/koc/directory" target="_blank" rel="noopener">TikToday Booking ↗</a><button type="button" class="btn a" data-act="kb_add" data-v="${esc(x.h)}">+ Chiến dịch</button>`})};

/* ---------- menu & nhắc việc ---------- */
(()=>{const g=NAV.find(x=>x[0]==='Marketing');if(g&&g[3]&&!g[3].some(y=>y[1]==='koc-booking')){const i=g[3].findIndex(y=>y[1]==='thi-truong');g[3].splice(i>=0?i+1:0,0,['KOC Booking','koc-booking'])}})();
(()=>{const P=PAGES['tong-quan'];if(!P)return;const R=P.render;P.render=a=>{let h=R(a);const d=kbDue();if(d.length&&['admin','mkt'].includes(role()))h=h.replace('<div class="grid g4"',`<a class="card warn" href="#koc-booking~flow" style="display:block;margin-bottom:14px;text-decoration:none"><b>${d.length} KOC đến hạn theo dõi</b> – nhắn lại / kiểm tra mẫu, video ›</a><div class="grid g4"`);return h}})();
/* Thị trường TikTok: thêm nút Kalodata, link sang KOC Booking */
(()=>{const P=PAGES['thi-truong'],R=P.render;P.render=a=>{let h=R(a);h=h.replace('<button class="btn a" data-act="tt_run"',`<button class="btn" data-act="kd_run" ${kdBusy?'disabled':''}>${kdBusy?'Kalodata…':'Cập nhật từ Kalodata'}</button><button class="btn a" data-act="tt_run"`);
 if(kdBusy)h=h.replace('<div class="card warn"',`<div class="card warn"><b class="kdprog">${esc(kdProg)}</b></div><div class="card warn"`);
 if(ttTab==='koc')h=h.replace('<p class="small mute" style="margin-bottom:10px">KOC đã làm video',`<p class="small" style="margin-bottom:10px"><a href="#koc-booking"><b>Mở KOC Booking ›</b></a> – danh bạ gộp Kalodata + Kaloboost + TikToday, chiến dịch, nhắn tin, theo dõi gửi mẫu. </p><p class="small mute" style="margin-bottom:10px">KOC đã làm video`);
 return typeof fixImgs==='function'?fixImgs(h):h}})();
(()=>{const P=PAGES['koc-booking'],R=P.render;P.render=a=>typeof fixImgs==='function'?fixImgs(R(a)):R(a)})();
