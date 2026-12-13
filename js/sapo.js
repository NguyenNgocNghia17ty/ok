/* =========================================================
   Coobe Store – liên kết Sapo qua tiện ích (đọc bằng phiên đăng nhập, không cần khoá API)
   ========================================================= */
/* ---------- đồng bộ Sapo qua tiện ích (dùng phiên đăng nhập Sapo, chỉ đọc) ---------- */
let sapoQ=[],sapoBusy=null,sapoAutoTried=false;
const sapoStores=()=>String(S.settings.sapo?.store||'coobestore').split(/[,\s]+/).map(x=>x.trim().toLowerCase().replace(/^https?:\/\//,'').replace(/\.mysapo\.net.*$/,'')).filter(x=>/^[a-z0-9-]{2,60}$/.test(x));
const hasExt=()=>document.documentElement.dataset.coobeExt==='1';
A.sapo_sync=()=>sapoSync(false);
function sapoSync(auto){
 if(!hasExt()){if(!auto)modal('Đồng bộ Sapo','<p>Đồng bộ tự động cần <b>tiện ích Coobe Store 1.4</b> cài trên trình duyệt đang đăng nhập Sapo. Tiện ích dùng chính phiên đăng nhập Sapo của bạn để ĐỌC sản phẩm, tồn kho, đơn hàng 30 ngày (không sửa gì trên Sapo, không cần khoá API).</p><p class="small mute">Chưa cài tiện ích thì dùng nút "Nhập Excel".</p>',null);return}
 if(sapoBusy){if(!auto)toast('Đang đồng bộ Sapo, đợi chút…');return}
 const st=sapoStores();if(!st.length){if(!auto)toast('Điền tên cửa hàng Sapo trong Cài đặt',true);return}
 sapoQ=st.slice();sapoBusy={res:[],auto};toast(`Đang đồng bộ Sapo (${st.join(', ')}) – thường mất 30 giây – 2 phút`);sapoNext()}
function sapoNext(){const s=sapoQ.shift();if(!s)return sapoApply();sapoBusy.nonce='sp'+uid();sapoBusy.store=s;window.postMessage({type:'COOBE_SAPO',store:s,days:30,nonce:sapoBusy.nonce},location.origin)}
window.addEventListener('message',ev=>{if(ev.source!==window||!ev.data||ev.data.type!=='COOBE_PRODUCT'||!sapoBusy||ev.data.nonce!==sapoBusy.nonce)return;
 const p=ev.data.product||{};if(p.error)toast(`Sapo ${sapoBusy.store}: ${p.error}`,true);else if(p.data)sapoBusy.res.push(p.data);sapoNext()});
const hsh=t=>{let h=5381;for(const c of String(t))h=((h*33)^c.codePointAt(0))>>>0;return h.toString(36)};
const PLATN={shopee:'Shopee',tiktokshop:'TikTok Shop',lazada:'Lazada',pos:'Website',web:'Website',facebook:'Khác'};
function sapoApply(){const R=sapoBusy.res;sapoBusy=null;if(!R.length)return;const t=Date.now();let nw=0,nr=0;
 const stock={},sold={};
 R.forEach(d=>{d.products.forEach(x=>{const a=stock[x.sku]=stock[x.sku]||{...x,stock:0};a.stock+=(+x.stock||0);if(x.created<a.created)a.created=x.created});
  Object.entries(d.sold).forEach(([k,v])=>{const a=sold[k]=sold[k]||{s7:0,s14:0,s30:0,last:''};a.s7+=v.s7;a.s14+=v.s14;a.s30+=v.s30;if(v.last>a.last)a.last=v.last})});
 Object.values(stock).forEach(x=>{let p=S.products.find(y=>y.sku===x.sku);if(!p){let id=pid(x.sku);if(S.products.some(y=>y.id===id))id+='_'+hsh(x.sku);p={id,sku:x.sku};S.products.push(p);nw++}
  const s=sold[x.sku]||{s7:0,s14:0,s30:0,last:''},ref=s.last||x.created;
  Object.assign(p,{name:x.name,stock:x.stock,img:x.img||p.img||'',price:x.price,sold7:s.s7,sold14:s.s14,sold30:s.s30,age:ref?Math.max(0,daysBetween(new Date(ref).getTime(),t)):null,lastSold:s.last||null,sapo:true,inactive:x.status!=='active',updated:t})});
 R.forEach(d=>d.returns.forEach(r=>{if(S.rma.some(x=>x.code===r.code))return;S.rma.push({id:uid(),code:r.code,date:r.date,plat:PLATN[r.plat]||r.plat,carrier:'',items:r.items,serial:'',video:'',cond:'Chưa kiểm',note:'Tự lấy từ Sapo ('+r.status+')',sapo:false,status:'Mới',created:t,by:authUid,fromSapo:true});nr++}));
 if(nr)notifyRole('kho',`Sapo có ${nr} đơn hoàn mới – cần nhận hàng, quay video đồng kiểm`,'hoan');
 if(isAdmin()){let p=S.pnl.find(x=>x.id==='sapo_daily');if(!p){p={id:'sapo_daily',stores:{}};S.pnl.push(p)}p.stores=p.stores||{};R.forEach(d=>{const m=p.stores[d.store]=p.stores[d.store]||{};Object.assign(m,d.daily)});p.at=t}
 local.sapoAt=t;saveLocal();refresh();
 toast(`Đã đồng bộ Sapo: ${Object.keys(stock).length} SKU (${nw} mới), ${sum(R,d=>d.nOrders)} đơn 30 ngày${nr?`, ${nr} đơn hoàn mới`:''}`)}
function sapoDays(){const p=S.pnl.find(x=>x.id==='sapo_daily');const out={};if(!p)return out;Object.values(p.stores||{}).forEach(m=>Object.entries(m).forEach(([d,v])=>{const o=out[d]=out[d]||{rev:0,orders:0,ch:{}};o.rev+=v.rev;o.orders+=v.orders;Object.entries(v.ch||{}).forEach(([c,x])=>o.ch[c]=(o.ch[c]||0)+x)}));return out}

/* tồn lâu theo số ngày chưa bán (dữ liệu Sapo) */
const _fc=fc;fc=function(p){const r=_fc(p);if(p.sapo){const st=+p.stock||0;r.dead=st>0&&p.age!=null&&p.age>=S.settings.deadDays}return r};
/* nút Đồng bộ Sapo trên trang tồn kho */
(()=>{const P=PAGES['san-pham'],R=P.render;P.render=a=>R(a).replace('<button class="btn" data-act="sapoimp">','<button class="btn a" data-act="sapo_sync">'+svg('down')+'Đồng bộ Sapo</button><button class="btn" data-act="sapoimp">').replace('Nhập Excel Sapo</button>','Nhập Excel</button>').replace('Chưa có dữ liệu Sapo – bấm "Nhập Excel Sapo".','Chưa có dữ liệu Sapo – bấm "Đồng bộ Sapo" (cần tiện ích) hoặc "Nhập Excel".');
 const T=PAGES['ton-lau'],TR=T.render;T.render=a=>TR(a).replace('<th class="right">Số ngày tồn</th>','<th class="right">Ngày chưa bán</th>')})();
/* tự đồng bộ mỗi 6 giờ khi quản trị / kho mở app */
setInterval(()=>{if(!sapoAutoTried&&me()&&$('#shell')&&hasExt()&&(isAdmin()||role()==='kho')&&Date.now()-(local.sapoAt||0)>6*3600e3){sapoAutoTried=true;setTimeout(()=>sapoSync(true),3000)}},1500);
