const KEY='coobe_v1';
const ST=['Chờ đặt cọc','Đã đặt cọc','Đang mua hàng','Đã mua hàng','Người bán giao','Kho Trung Quốc','Đang vận chuyển','Kho Việt Nam','Yêu cầu giao','Đang giao hàng','Đã nhận hàng','Đơn hàng huỷ','Chờ khiếu nại'];
const STC=['w','','','','','','','','w','','o','b','b'];
const SITES={taobao:'#ff5000',['1688']:'#ff7300',tmall:'#d0021b',khac:'#5c6b6b'};
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const vnd=n=>n==null?'—':Math.round(n).toLocaleString('vi-VN')+'đ';
const cny=n=>'¥'+(+n||0).toLocaleString('vi-VN',{maximumFractionDigits:2});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const fdt=t=>{const d=new Date(t);return d.toLocaleDateString('vi-VN')+' '+d.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})};
const fd=t=>new Date(t).toLocaleDateString('vi-VN');
const ymd=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const chip=i=>`<span class="chip ${STC[i]}">${ST[i]}</span>`;
const ic={
home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
cart:'<path d="M3 4h2l2.4 11h11l2-8H6.3"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>',
list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1"/>',
truck:'<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
wallet:'<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12v3"/><circle cx="16.5" cy="13.5" r="1.3"/>',
alert:'<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.5"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
out:'<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h11"/>',
menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.6-5.5 7-5.5s6.2 2 7 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c2 .7 3.4 2.6 4 5.4"/>',
money:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
book:'<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-4a2 2 0 0 0-2 2"/>'
};
const svg=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ic[n]}</svg>`;

/* ---------- dữ liệu (Firebase) ---------- */
const FB_CFG={apiKey:"AIzaSyCAuRjObH8EslhbDS1eyHTIU11JA9fqEj8",authDomain:"coobeorder.firebaseapp.com",projectId:"coobeorder",storageBucket:"coobeorder.firebasestorage.app",messagingSenderId:"7488175041",appId:"1:7488175041:web:53214131cad3d918a34d40"};
const COLS=['users','cart','orders','addr','txns','reqs','complaints','deliveries','notifs','fund'];
let S=null,mem=null,DB=null,AUTH=null,mode='loading',synced={},busy=0,pendSnap={},pendMeta=null,loaded={},needRender=false,parts={},unsubs=[],hasSetup=null,authUid=null;
let local={session:null,theme:'',cartSvc:{}};
try{local=Object.assign(local,JSON.parse(localStorage.getItem(KEY+'_local')||'{}'))}catch(e){}
function saveLocal(){try{localStorage.setItem(KEY+'_local',JSON.stringify({theme:local.theme,cartSvc:local.cartSvc}))}catch(e){}}
const emailOf=u=>String(u).includes('@')?String(u).trim().toLowerCase():String(u).trim().toLowerCase()+'@coobeorder.app';
function fbErr(e){const c=e&&e.code||'';return ({'auth/invalid-credential':'Sai tên đăng nhập hoặc mật khẩu','auth/wrong-password':'Sai mật khẩu','auth/user-not-found':'Không có tài khoản này','auth/email-already-in-use':'Tên đăng nhập hoặc email đã có người dùng','auth/weak-password':'Mật khẩu cần ít nhất 6 ký tự','auth/too-many-requests':'Thử sai quá nhiều lần, đợi vài phút rồi thử lại','auth/network-request-failed':'Mất kết nối mạng','permission-denied':'Bạn không có quyền thực hiện thao tác này','auth/invalid-email':'Tên đăng nhập không hợp lệ'})[c]||(e&&e.message)||String(e)}
function save(){saveLocal();if(mode!=='db'||!authUid)return;busy++;sync().catch(e=>toast('Chưa lưu được: '+fbErr(e),true)).finally(()=>{busy--;if(!busy)applyPending()})}
let chain=Promise.resolve();
function sync(){return chain=chain.then(async()=>{
 for(const c of COLS){const prev=synced[c]=synced[c]||{},cur={};for(const it of S[c])cur[it.id]=JSON.stringify(it);
  for(const id in cur)if(cur[id]!==prev[id]){await DB.doc(c+'/'+id).set(JSON.parse(cur[id]));prev[id]=cur[id]}
  for(const id in prev)if(!(id in cur)){await DB.doc(c+'/'+id).delete();delete prev[id]}}
 if(isAdmin()){const m=JSON.stringify({settings:S.settings});if(m!==synced.meta){await DB.doc('meta/main').set(JSON.parse(m));synced.meta=m}}
})}
function setCol(c){const seen={},arr=[];for(const k in parts[c])for(const it of parts[c][k])if(!seen[it.id]){seen[it.id]=1;arr.push(it)}S[c]=arr;synced[c]={};arr.forEach(it=>synced[c][it.id]=JSON.stringify(it))}
function applyPending(){let ch=false;for(const c in pendSnap){setCol(c);ch=true}pendSnap={};
 if(pendMeta){S.settings=pendMeta.settings;synced.meta=JSON.stringify(pendMeta);pendMeta=null;ch=true}if(ch)scheduleRender()}
function scheduleRender(){const a=document.activeElement;if(a&&a.closest&&a.closest('#view,#modal,.login')&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&a.type!=='checkbox'&&a.type!=='radio'){needRender=true;return}if($('#modal').innerHTML){needRender=true;return}rerender()}
function emptyS(){const s={settings:S?S.settings:defaults()};COLS.forEach(c=>s[c]=[]);return s}
function stopAll(){unsubs.forEach(f=>{try{f()}catch(e){}});unsubs=[];parts={};loaded={};synced={};pendSnap={}}
function listen(c,key,q){parts[c]=parts[c]||{};const lk=c+':'+key;loaded[lk]=false;
 unsubs.push(q.onSnapshot(snap=>{parts[c][key]=(snap.docs?snap.docs.map(d=>d.data()):(snap.exists?[snap.data()]:[])).map(x=>JSON.parse(JSON.stringify(x)));loaded[lk]=true;
  if(busy)pendSnap[c]=1;else setCol(c);if(c==='users'&&key==='me')checkMe();scheduleRender()},
  err=>{loaded[lk]=true;parts[c][key]=[];console.warn(c,err);scheduleRender()}))}
function allLoaded(){return Object.values(loaded).every(Boolean)}
let roleNow=null;
function subscribe(uid){
 stopAll();S=emptyS();roleNow=null;
 listen('users','me',DB.doc('users/'+uid));
}
function checkMe(){
 const u=(parts.users.me||[])[0];
 if(!u){return}
 if(u.locked){toast('Tài khoản đang bị khoá, liên hệ quản trị',true);AUTH.signOut();return}
 if(roleNow===u.role)return;roleNow=u.role;local.session=u.id;
 const staff=u.role==='admin'||u.role==='mua',col=c=>DB.collection(c),own=c=>col(c).where('userId','==',u.id);
 if(staff)listen('users','all',col('users'));
 ['orders','addr','txns','reqs','complaints','deliveries'].forEach(c=>listen(c,'x',staff?col(c):own(c)));
 listen('cart','x',own('cart'));
 listen('notifs','me',own('notifs'));
 if(staff){listen('notifs','role',col('notifs').where('userId','==','role:'+u.role));listen('fund','x',col('fund'))}
 if(location.hash.length<2)location.hash=home();
}
async function boot(){
 if(!window.firebase){$('#app').innerHTML='<div class="empty">Không tải được thư viện Firebase. Kiểm tra mạng rồi tải lại trang.</div>';return}
 firebase.initializeApp(FB_CFG);DB=firebase.firestore();AUTH=firebase.auth();
 try{await AUTH.setPersistence(firebase.auth.Auth.Persistence.LOCAL)}catch(e){}
 S=emptyS();mode='db';
 DB.doc('meta/main').onSnapshot(s=>{if(s.exists){const d=JSON.parse(JSON.stringify(s.data()));const m={settings:Object.assign(defaults(),d.settings||{})};if(busy)pendMeta=m;else{S.settings=m.settings;synced.meta=JSON.stringify(m)}}scheduleRender()},e=>console.warn(e));
 DB.doc('meta/setup').onSnapshot(s=>{hasSetup=s.exists;scheduleRender()},e=>{hasSetup=true;scheduleRender()});
 AUTH.onAuthStateChanged(user=>{
  if(user){authUid=user.uid;local.session=user.uid;subscribe(user.uid)}
  else{authUid=null;local.session=null;stopAll();S=emptyS();roleNow=null;loginTab='in'}
  $('#app').innerHTML='';rerender();
 });
}
function defaults(){return{
 rate:3980,depPct:70,minBuy:10000,
 tiers:[{max:2000000,pct:3},{max:20000000,pct:2.5},{max:100000000,pct:2},{max:1e15,pct:1.5}],
 vip:[{name:'VIP 0',min:0,buy:0,ship:0},{name:'VIP 1',min:50e6,buy:5,ship:2},{name:'VIP 2',min:200e6,buy:10,ship:4},{name:'VIP 3',min:500e6,buy:15,ship:6},{name:'VIP 4',min:1e9,buy:20,ship:8},{name:'VIP 5',min:3e9,buy:30,ship:10}],
 wh:[{id:'gz',name:'Kho Quảng Châu',addr:'Cập nhật địa chỉ nhận hàng tại Quảng Châu trong Cài đặt',phone:'',perKg:26000},{id:'px',name:'Kho Bằng Tường',addr:'Cập nhật địa chỉ nhận hàng tại Bằng Tường trong Cài đặt',phone:'',perKg:22000}],
 woodFirst:20,woodNext:1,bubbleKg:5,bubbleMin:10,
 vnShip:[{id:'lay',name:'Tự đến kho lấy',fee:0},{id:'noi',name:'Giao tận nơi nội thành',fee:30000},{id:'tinh',name:'Gửi xe / chuyển phát đi tỉnh',fee:45000}],
 bank:{name:'Vietcombank',acc:'0000 1234 5678',holder:'CONG TY COOBEORDER'},
 staff:{name:'Lê Minh Thư',phone:'0900 000 000'},hotline:'1900 0000'
}}
const me=()=>S&&S.users.find(u=>u.id===local.session);
const isAdmin=()=>me()?.role==='admin';
const isBuyer=()=>me()?.role==='mua';
const isStaff=()=>isAdmin()||isBuyer();
const ROLE={admin:'Quản trị',mua:'Người mua',khach:'Khách hàng'};
const home=()=>isAdmin()?'admin':isBuyer()?'can-mua':'dashboard';
const whOf=id=>S.settings.wh.find(w=>w.id===id)||S.settings.wh[0];
const userOf=id=>S.users.find(u=>u.id===id);
function vipOf(u){let l=0;S.settings.vip.forEach((v,i)=>{if((u?.spent||0)>=v.min)l=i});return l}
function tierPct(g){const t=S.settings.tiers.find(t=>g<=t.max)||S.settings.tiers[S.settings.tiers.length-1];return t.pct}
function checkUnit(q){return q<=5?5000:q<=20?3500:q<=100?2000:1500}
function fees(o,u){
 const s=S.settings,r=o.rate||s.rate,sv=o.services||{},v=s.vip[vipOf(u)];
 const goodsCny=o.items.reduce((a,i)=>a+(+i.price)*(+i.qty),0),qty=o.items.reduce((a,i)=>a+(+i.qty),0);
 const goods=goodsCny*r,buyPct=tierPct(goods)*(1-v.buy/100);
 const buy=goods?Math.max(goods*buyPct/100,s.minBuy):0;
 const check=sv.check?qty*checkUnit(qty):0;
 const w=+o.weight||0;
 const cn=o.cnShip!=null&&o.cnShip!==''?(+o.cnShip)*r:null;
 const wood=sv.wood?(w?(s.woodFirst+Math.max(0,w-1)*s.woodNext)*r:null):0;
 const bubble=sv.bubble?(w?Math.max(s.bubbleMin,w*s.bubbleKg)*r:null):0;
 const wh=s.wh.find(x=>x.id===o.wh)||s.wh[0];
 const intl=w?w*wh.perKg*(1-v.ship/100):null;
 const vn=o.vnShip??null;
 const total=[goods,buy,check,cn,wood,bubble,intl,vn].reduce((a,b)=>a+(b||0),0);
 const deposit=Math.round((goods+buy+check)*s.depPct/100);
 return{goodsCny,qty,goods,buyPct,buy,check,cn,wood,bubble,intl,vn,total,deposit,wh};
}
function feeRows(f,sv){
 const p=(v,on=true)=>!on?'—':v==null?'<span class="mute">Chờ cập nhật</span>':vnd(v);
 return `<div class="l"><span>Tiền hàng (${cny(f.goodsCny)})</span><b class="num">${vnd(f.goods)}</b></div>
 <div class="l"><span>Phí mua hàng (${+f.buyPct.toFixed(2)}%)</span><span class="num">${vnd(f.buy)}</span></div>
 <div class="l"><span>Phí kiểm đếm</span><span class="num">${p(f.check,sv.check)}</span></div>
 <div class="l"><span>Vận chuyển nội địa TQ</span><span class="num">${p(f.cn)}</span></div>
 <div class="l"><span>Đóng kiện gỗ</span><span class="num">${p(f.wood,sv.wood)}</span></div>
 <div class="l"><span>Quấn bọt khí</span><span class="num">${p(f.bubble,sv.bubble)}</span></div>
 <div class="l"><span>Vận chuyển TQ – VN</span><span class="num">${p(f.intl)}</span></div>
 <div class="l"><span>Vận chuyển nội địa VN</span><span class="num">${p(f.vn)}</span></div>
 <div class="l tot"><span>TỔNG TIỀN</span><span class="num">${vnd(f.total)}</span></div>`;
}
function notify(userId,text,go){S.notifs.unshift({id:uid(),userId,text,t:Date.now(),read:false,go})}
function notifyRole(r,text,go){notify('role:'+r,text,go)}
const myN=n=>{const u=me();return u&&(n.userId===u.id||n.userId==='role:'+u.role)};
function txn(u,type,amount,note){u.balance=Math.round((u.balance||0)+amount);S.txns.unshift({id:uid(),userId:u.id,type,amount:Math.round(amount),t:Date.now(),note,bal:u.balance})}
function setStatus(o,s,note=''){o.status=s;o.hist.push({s,t:Date.now(),note});notify(o.userId,`Đơn ${o.code}: ${ST[s]}${note?' – '+note:''}`,'don-'+o.id);if(s===1){notifyRole('mua',`Đơn mới cần mua: ${o.code} (${o.shop})`,'can-mua');notifyRole('admin',`Đơn mới cần mua: ${o.code} (${o.shop})`,'can-mua')}if(s===8)notifyRole('admin',`Đơn ${o.code} yêu cầu giao`,'admin-giao')}

/* ---------- giao diện chung ---------- */
function toast(t,bad){const d=document.createElement('div');d.className='toast'+(bad?' b':'');d.textContent=t;$('#toasts').append(d);setTimeout(()=>d.remove(),3200)}
let onOk=null;
function modal(title,body,ok,okText='Xác nhận',danger){onOk=ok;$('#modal').innerHTML=`<div class="modal" data-act="mclose-bg"><div role="dialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2><form id="mform">${body}<div class="acts"><button type="button" class="btn" data-act="mclose">Đóng</button>${ok?`<button class="btn ${danger?'a':'p'}">${okText}</button>`:''}</div></form></div></div>`;const f=$('#mform input,#mform select,#mform textarea');if(f)f.focus()}
function closeModal(){$('#modal').innerHTML='';onOk=null}
function fdata(f){const o={};new FormData(f).forEach((v,k)=>o[k]=typeof v==='string'?v.trim():v);return o}
async function saveFile(name,text,mime){
 try{const url=URL.createObjectURL(new Blob([text],{type:mime}));const l=document.createElement('a');l.href=url;l.download=name;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);toast('Đã tải tệp '+name)}
 catch(e){try{await navigator.clipboard.writeText(text);toast('Không tải được tệp – đã sao chép nội dung')}catch(x){toast('Không thể xuất tệp',true)}}
}
function csv(rows){return '﻿'+rows.map(r=>r.map(c=>`"${String(c??'').replace(/"/g,'""')}"`).join(',')).join('\r\n')}
function thumb(site,img){return img?`<img class="thumb" src="${esc(img)}" alt="">`:`<span class="thumb" style="background:${SITES[site]||SITES.khac}">${({taobao:'TB',['1688']:'1688',tmall:'TM'})[site]||'?'}</span>`}

/* ---------- đăng nhập ---------- */
let loginTab='in';
function loginView(){
 return `<div class="login"><section class="hero">
 <h1>Đặt hàng Trung Quốc,<br><b>gọn trong một nơi.</b></h1>
 <p style="max-width:520px;font-size:17px">Taobao, 1688, Tmall: dán link, đặt cọc, theo dõi đơn qua từng kho và nhận hàng tận nơi. Phí rõ ràng, cập nhật từng bước.</p>
 <svg viewBox="0 0 560 230" role="img" aria-label="Tuyến vận chuyển từ kho Trung Quốc về kho Việt Nam">
  <path d="M60 170 C 180 20, 380 20, 500 150" fill="none" stroke="#3fb4b8" stroke-width="3" stroke-dasharray="8 8"/>
  <g fill="#0b5157" stroke="#3fb4b8" stroke-width="2"><rect x="20" y="150" width="84" height="62" rx="6"/><rect x="456" y="140" width="90" height="72" rx="6"/></g>
  <g fill="#ff6b4a"><rect x="34" y="162" width="24" height="22" rx="3"/><rect x="64" y="162" width="24" height="22" rx="3"/><rect x="49" y="186" width="24" height="20" rx="3"/><rect x="470" y="154" width="26" height="24" rx="3"/><rect x="502" y="154" width="26" height="24" rx="3"/><rect x="486" y="182" width="26" height="24" rx="3"/></g>
  <g transform="translate(262 46) rotate(12)" fill="#fff"><path d="M-30 0 L30 0 L40 -6 L44 0 L40 6 L30 0 Z"/><path d="M-6 0 L6 -22 L14 -22 L8 0 Z"/><path d="M-6 0 L6 22 L14 22 L8 0 Z"/><path d="M-30 0 L-38 -10 L-32 -10 L-22 0 Z"/></g>
  <text x="62" y="138" fill="#cfe6e6" font-size="15" text-anchor="middle" font-family="Hanken Grotesk">Kho Trung Quốc</text>
  <text x="500" y="128" fill="#cfe6e6" font-size="15" text-anchor="middle" font-family="Hanken Grotesk">Kho Việt Nam</text>
 </svg></section>
 <section class="form"><div>
  <a class="row" style="text-decoration:none;color:var(--ink);font-size:24px;font-weight:800;margin-bottom:18px" href="#"><span class="av" style="background:var(--acc);border-radius:10px">C</span>CoobeOrder</a>
  <div class="tabs"><button data-act="ltab" data-v="in" class="${loginTab==='in'?'on':''}">Đăng nhập</button><button data-act="ltab" data-v="up" class="${loginTab==='up'?'on':''}">Đăng ký</button></div>
  ${loginTab==='in'?`<form data-form="login">
   <label>Tên đăng nhập<input name="u" required autocomplete="username" autocapitalize="none"></label>
   <label>Mật khẩu<input name="p" type="password" required autocomplete="current-password"></label>
   <button class="btn p" style="width:100%">Đăng nhập</button></form>
   <p class="small mute" style="margin-top:14px">Chưa có tài khoản? Bấm Đăng ký. Quên mật khẩu, hãy liên hệ quản trị.</p>`
  :`<form data-form="register">
   <label>Họ và tên<input name="name" required></label>
   <div class="grid g2" style="gap:0 12px"><label>Tên đăng nhập<input name="user" required pattern="[A-Za-z0-9_.]{2,}" title="Ít nhất 2 ký tự, chỉ chữ không dấu, số, dấu chấm hoặc gạch dưới"></label><label>Số điện thoại<input name="phone" required inputmode="tel"></label></div>
   <label>Email<input name="email" type="email" required></label>
   <label>Kho Trung Quốc nhận hàng<select name="wh">${S.settings.wh.map(w=>`<option value="${w.id}">${esc(w.name)}</option>`).join('')}</select></label>
   <label>Mật khẩu<input name="p" type="password" required minlength="6"></label>
   <button class="btn p" style="width:100%">Tạo tài khoản</button></form>`}
 </div></section></div>`;
}

/* ---------- khung ---------- */
function navItems(){
 const u=me(),cartN=S.cart.filter(c=>c.userId===u.id).length,vnN=S.orders.filter(o=>o.userId===u.id&&o.status===7).length;
 if(isBuyer())return [['Mua hàng',[['can-mua','cart','Hàng cần mua',S.orders.filter(o=>o.status===1||o.status===2).length],['kho-tq','truck','Hàng về kho TQ',S.orders.filter(o=>o.status>=3&&o.status<=5).length],['quy-te','money','Quỹ tệ'],['admin-don','list','Tất cả đơn']]],['Tra cứu',[['van-don','search','Tra vận đơn'],['bieu-phi','book','Biểu phí & kho']]]];
 if(isAdmin()){const pr=S.reqs.filter(r=>r.status==='cho').length,pc=S.complaints.filter(c=>c.status==='Mới'||c.status==='Đang xử lý').length,dv=S.orders.filter(o=>o.status===8).length;
  return [['Quản trị',[['admin','chart','Tổng quan'],['can-mua','cart','Hàng cần mua',S.orders.filter(o=>o.status===1||o.status===2).length],['quy-te','money','Quỹ tệ'],['admin-don','list','Quản lý đơn hàng'],['admin-giao','truck','Yêu cầu giao',dv],['admin-giao-dich','money','Duyệt nạp / rút',pr],['admin-khieu-nai','alert','Khiếu nại',pc],['kho-tq','truck','Hàng về kho TQ'],['admin-khach','users','Tài khoản & người mua'],['admin-cai-dat','gear','Cài đặt & biểu phí']]],['Tra cứu',[['van-don','search','Tra vận đơn'],['bieu-phi','book','Biểu phí']]]]}
 return [['Mua hàng',[['dashboard','home','Thống kê chung'],['them-hang','plus','Tìm & thêm sản phẩm'],['gio-hang','cart','Giỏ hàng',cartN],['don-hang','list','Đơn hàng']]],
  ['Giao nhận',[['giao-hang','truck','Yêu cầu giao hàng',vnN],['van-don','search','Tra vận đơn'],['khieu-nai','alert','Khiếu nại']]],
  ['Tài khoản',[['vi-tien','wallet','Ví tiền'],['ca-nhan','user','Cá nhân & địa chỉ']]],
  ['Góc thông tin',[['bieu-phi','book','Biểu phí'],['huong-dan','info','Hướng dẫn & hỏi đáp']]]];
}
function shell(){
 const u=me(),v=S.settings.vip[vipOf(u)],un=S.notifs.filter(n=>myN(n)&&!n.read).length,cartN=S.cart.filter(c=>c.userId===u.id).length;
 return `<div class="shell" id="shell"><nav class="side" aria-label="Menu chính">
 <a class="logo" href="#${home()}"><i>C</i>CoobeOrder</a>
 <div class="who"><b>${esc(u.name)}</b><span class="small">@${esc(u.user)}</span> ${isStaff()?`<span class="vip">${ROLE[u.role]}</span>`:`<span class="vip">${esc(v.name)}</span>`}
 ${isStaff()?'':`<div class="small" style="margin-top:6px">Kho nhận: ${esc(whOf(u.wh).name)}</div>`}</div>
 ${navItems().map(([g,items])=>`<h4>${g}</h4>`+items.map(([h,i,t,n])=>`<a class="m" href="#${h}" data-nav="${h}">${svg(i)}${t}${n?`<span class="n">${n}</span>`:''}</a>`).join('')).join('')}
 <h4>Kho hàng Trung Quốc</h4>${S.settings.wh.map(w=>`<a class="m" href="#bieu-phi" style="display:block;min-height:0;padding:8px 18px"><b style="color:#fff">${esc(w.name)}</b><div class="small">${esc(w.addr||'')}${w.phone?' · '+esc(w.phone):''}</div></a>`).join('')}<h4>Liên hệ</h4><div class="small" style="padding:0 18px">Hotline: ${esc(S.settings.hotline)}<br>CSKH: ${esc(S.settings.staff.phone)}</div>
 </nav>
 <div><header class="top">
  <button class="icon menu-btn" data-act="menu" aria-label="Mở menu">${svg('menu')}</button>
  <div class="rate">Tỷ giá: <b>${S.settings.rate.toLocaleString('vi-VN')}đ</b> / ¥1</div>
  <div class="grow"></div>
  ${isStaff()?'':`<a class="btn s" href="#vi-tien" title="Số dư ví">${svg('wallet')}<span class="num">${vnd(u.balance)}</span></a>
  <a class="icon" href="#gio-hang" aria-label="Giỏ hàng">${svg('cart')}${cartN?`<span class="n">${cartN}</span>`:''}</a>`}
  <div style="position:relative"><button class="icon" data-act="bell" aria-label="Thông báo">${svg('bell')}${un?`<span class="n">${un}</span>`:''}</button><div id="drop"></div></div>
  <button class="icon" data-act="theme" aria-label="Đổi giao diện sáng/tối">${svg('moon')}</button>
  <button class="icon" data-act="logout" aria-label="Đăng xuất">${svg('out')}</button>
 </header><main id="view"></main></div></div>`;
}
function head(title,crumb,right=''){return `<div class="ph"><div><div class="crumb">${crumb}</div><h1>${title}</h1></div><div class="row">${right}</div></div>`}

/* ---------- trang khách ---------- */
function myOrders(){const u=me();return S.orders.filter(o=>isStaff()||o.userId===u.id)}
function pDashboard(){
 const u=me(),os=S.orders.filter(o=>o.userId===u.id),cart=S.cart.filter(c=>c.userId===u.id),cp=S.complaints.filter(c=>c.userId===u.id&&c.status!=='Đã giải quyết'&&c.status!=='Từ chối').length;
 const active=os.filter(o=>o.status<10).length,lv=vipOf(u),v=S.settings.vip[lv],nx=S.settings.vip[lv+1];
 const todo=[...os.filter(o=>o.status===0).map(o=>[`don-${o.id}`,`Đặt cọc đơn ${o.code}`,vnd(fees(o,u).deposit)]),...os.filter(o=>o.status===7).map(o=>[`giao-hang`,`Đơn ${o.code} đã về kho – tạo yêu cầu giao`,'Giao ngay']),...S.reqs.filter(r=>r.userId===u.id&&r.status==='cho').map(r=>['vi-tien',`Yêu cầu ${r.type==='nap'?'nạp':'rút'} tiền đang chờ duyệt`,vnd(r.amount)])];
 const months=[];const d0=new Date();for(let i=5;i>=0;i--){const d=new Date(d0.getFullYear(),d0.getMonth()-i,1);months.push({k:d.getFullYear()*12+d.getMonth(),l:'T'+(d.getMonth()+1)+'/'+String(d.getFullYear()).slice(2),v:0})}
 os.filter(o=>o.status!==11).forEach(o=>{const d=new Date(o.created),m=months.find(x=>x.k===d.getFullYear()*12+d.getMonth());if(m)m.v+=fees(o,u).total});
 const mx=Math.max(1,...months.map(m=>m.v));
 const msgs=os.flatMap(o=>o.msgs.map(m=>({...m,o}))).sort((a,b)=>b.t-a.t).slice(0,5);
 return head('Thống kê chung','Trang chủ',`<a class="btn a" href="#them-hang">${svg('plus')} Thêm sản phẩm</a>`)+
 `<div class="card cskh" style="margin-bottom:16px"><span class="av">${esc(S.settings.staff.name.split(' ').pop()[0])}</span>
  <div class="grow"><div class="small mute">Nhân viên đang hỗ trợ tài khoản của bạn</div><b style="font-size:18px">${esc(S.settings.staff.name)}</b> · <span class="num">${esc(S.settings.staff.phone)}</span></div>
  <a class="btn s" href="https://zalo.me/${esc(S.settings.staff.phone.replace(/\D/g,''))}">Chat Zalo</a>
  <div><div class="small mute">Đánh giá tư vấn</div><div class="stars">${[1,2,3,4,5].map(i=>`<button data-act="rate" data-v="${i}" class="${(u.rating||0)>=i?'on':''}" aria-label="${i} sao">★</button>`).join('')}</div></div></div>
 <div class="grid g4" style="margin-bottom:16px">
  <a class="stat s1" href="#vi-tien"><span>Số dư</span><b class="num">${vnd(u.balance)}</b><small>Xem chi tiết →</small></a>
  <a class="stat s2" href="#don-hang"><span>Đơn đang xử lý</span><b>${active} đơn</b><small>${os.length} đơn tổng · Xem →</small></a>
  <a class="stat s3" href="#gio-hang"><span>Giỏ hàng</span><b>${cart.reduce((a,c)=>a+(+c.qty),0)} sản phẩm</b><small>${cart.length} link · Xem →</small></a>
  <a class="stat s4" href="#khieu-nai"><span>Khiếu nại đang mở</span><b>${cp}</b><small>Xem chi tiết →</small></a></div>
 <div class="grid g2" style="margin-bottom:16px">
  <div class="card"><h3 style="margin-bottom:6px">Việc cần làm</h3><div class="todo">${todo.length?todo.map(([g,t,r])=>`<a href="#${g}"><span>${esc(t)}</span><b class="num">${esc(r)}</b></a>`).join(''):'<div class="empty">Không có việc nào đang chờ bạn.</div>'}</div></div>
  <div class="card"><div class="row"><h3 class="grow">Hạng thành viên</h3><span class="vip">${esc(v.name)}</span></div>
   <p class="mute small">Giảm ${v.buy}% phí mua hàng, ${v.ship}% phí vận chuyển TQ–VN.</p>
   ${nx?`<div class="bars"><div class="t" style="height:12px"><i style="width:${Math.min(100,(u.spent-v.min)/(nx.min-v.min)*100).toFixed(1)}%"></i></div></div><p class="small">Đã giao dịch <b class="num">${vnd(u.spent)}</b> · còn <b class="num">${vnd(nx.min-u.spent)}</b> để lên ${esc(nx.name)}</p>`:'<p>Bạn đang ở hạng cao nhất.</p>'}</div></div>
 <div class="grid g2">
  <div class="card"><div class="row" style="margin-bottom:8px"><h3 class="grow">Đơn mới cập nhật</h3><a href="#don-hang" class="small">Vào đơn hàng</a></div>
   ${os.length?`<table class="stack"><thead><tr><th>Mã đơn</th><th>Trạng thái</th><th>Cập nhật</th></tr></thead><tbody>${[...os].sort((a,b)=>b.hist[b.hist.length-1].t-a.hist[a.hist.length-1].t).slice(0,6).map(o=>`<tr><td><a href="#don-${o.id}"><b>${o.code}</b></a></td><td>${chip(o.status)}</td><td class="small">${fdt(o.hist[o.hist.length-1].t)}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">Không có đơn hàng nào</div>'}</div>
  <div class="card"><h3 style="margin-bottom:8px">Trao đổi mới</h3>${msgs.length?msgs.map(m=>`<a href="#don-${m.o.id}" class="todo" style="display:block;text-decoration:none;color:var(--ink);padding:9px 0;border-bottom:1px solid var(--line)"><b>${m.o.code}</b> <span class="small mute">${fdt(m.t)}</span><div class="small">${m.from==='staff'?'CSKH: ':'Bạn: '}${esc(m.text)}</div></a>`).join(''):'<div class="empty">Chưa có trao đổi</div>'}</div>
 </div>
 <div class="card" style="margin-top:16px"><h3>Chi tiêu 6 tháng gần đây</h3><div class="bars">${months.map(m=>`<div class="r"><span>${m.l}</span><div class="t"><i style="width:${(m.v/mx*100).toFixed(1)}%"></i></div><span class="num right">${vnd(m.v)}</span></div>`).join('')}</div></div>`;
}

function parseExt(txt){const m=String(txt||'').match(/COOBEORDER1:([A-Za-z0-9+/=]+)/);if(!m)return null;let a;try{a=JSON.parse(decodeURIComponent(escape(atob(m[1]))))}catch(e){return null}if(!Array.isArray(a))return null;
 const str=(v,n)=>String(v==null?'':v).slice(0,n);
 return a.slice(0,200).map(i=>({site:['taobao','1688','tmall'].includes(i.site)?i.site:'khac',title:str(i.title,300),shop:str(i.shop,120)||'Shop',variant:str(i.variant,160),price:+i.price,qty:Math.max(1,parseInt(i.qty)||1),note:str(i.note,300),
  link:/^https:\/\/[^\s"'<>]+$/.test(i.link||'')?str(i.link,500):'',img:/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(i.img||'')&&i.img.length<300000?i.img:''})).filter(i=>i.title&&i.price>0&&i.price<1e6)}
function importExt(txt){const items=parseExt(txt),u=me();if(!items){toast('Không đọc được dữ liệu. Hãy sao chép lại trong tiện ích.',true);return false}if(!items.length){toast('Dữ liệu không có sản phẩm hợp lệ',true);return false}
 items.forEach(i=>S.cart.push({id:uid(),userId:u.id,...i,sel:true}));save();toast(`Đã thêm ${items.length} sản phẩm vào giỏ hàng`);go('gio-hang');return true}
function detectSite(l){l=(l||'').toLowerCase();return l.includes('1688')?'1688':l.includes('tmall')?'tmall':l.includes('taobao')||l.includes('tb.cn')?'taobao':'khac'}
let pendingImg='';
function pAdd(){
 const r=S.settings.rate;
 return head('Tìm & thêm sản phẩm','Mua hàng')+
 `<div class="card" style="margin-bottom:16px;border:2px solid var(--acc)"><div class="row" style="margin-bottom:8px"><h3 class="grow">Dán từ tiện ích CoobeOrder</h3><span class="small mute">Tên, giá, ảnh, phân loại, shop được lấy tự động</span></div>
 <form data-form="extpaste"><textarea name="x" rows="2" placeholder="Bấm vào đây rồi nhấn Ctrl+V sau khi đã sao chép trong tiện ích" data-act="extpaste" aria-label="Dữ liệu từ tiện ích"></textarea><div class="row" style="margin-top:8px"><button class="btn a">Thêm vào giỏ</button><span class="small mute">Chưa có tiện ích? Hỏi quản trị để được gửi bản cài cho Chrome / Cốc Cốc.</span></div></form><div id="extprev"></div></div>`+
 `<div class="grid g2">
 <div class="card"><h3 style="margin-bottom:10px">Tìm sản phẩm trên sàn</h3>
  <form data-form="search"><label>Từ khoá (tiếng Việt hoặc tiếng Trung)<input name="q" required placeholder="VD: 鼠标垫 hoặc lót chuột"></label>
  <div class="row"><button class="btn p" name="s" value="taobao">Tìm Taobao</button><button class="btn" name="s" value="1688">Tìm 1688</button><button class="btn" name="s" value="tmall">Tìm Tmall</button></div></form>
  <div id="slinks" style="margin-top:12px"></div>
  <h3 style="margin:22px 0 8px">Từ điển nhanh</h3>
  <div class="small">${[['Lót chuột','鼠标垫'],['Váy','连衣裙'],['Giày thể thao','运动鞋'],['Túi xách','包包'],['Đồ chơi','玩具'],['Ốp điện thoại','手机壳'],['Phụ kiện ô tô','汽车用品'],['Đèn LED','LED灯']].map(([v,c])=>`<button class="btn s" data-act="kw" data-v="${c}" style="margin:0 6px 6px 0">${v} · ${c}</button>`).join('')}</div>
  <p class="small mute">Mở sản phẩm trên sàn, chép link và thông tin phân loại, rồi điền vào biểu mẫu bên cạnh.</p>
 </div>
 <div class="card"><h3 style="margin-bottom:10px">Thêm vào giỏ bằng link</h3>
 <form data-form="additem">
  <label>Link sản phẩm<input name="link" type="url" required placeholder="https://item.taobao.com/item.htm?id=..." data-act="linkin"></label>
  <div id="sitehint" class="small mute" style="margin:-6px 0 10px"></div>
  <label>Tên sản phẩm<input name="title" required></label>
  <div class="grid g2" style="gap:0 12px"><label>Tên shop<input name="shop" required></label><label>Phân loại (màu, size…)<input name="variant"></label>
  <label>Đơn giá (¥)<input name="price" type="number" step="0.01" min="0.01" required data-act="calc"></label><label>Số lượng<input name="qty" type="number" min="1" value="1" required data-act="calc"></label></div>
  <label>Ảnh sản phẩm (tuỳ chọn)<input name="img" type="file" accept="image/*" data-act="img"></label>
  <label>Ghi chú cho nhân viên mua hàng<textarea name="note" rows="2"></textarea></label>
  <div class="bank" style="margin-bottom:12px"><div><span>Thành tiền dự kiến</span><b id="est" class="num">0đ</b></div><div class="small mute"><span>Tỷ giá ${r.toLocaleString('vi-VN')}đ/¥, chưa gồm phí</span></div></div>
  <button class="btn a" style="width:100%">${svg('cart')} Thêm vào giỏ hàng</button></form></div></div>
 <div class="card" style="margin-top:16px"><h3>Thêm nhiều link một lần</h3><p class="small mute">Mỗi dòng một sản phẩm, theo mẫu: <code>link | tên sản phẩm | tên shop | phân loại | giá ¥ | số lượng</code></p>
 <form data-form="bulk"><textarea name="b" rows="5" placeholder="https://detail.1688.com/offer/123.html | Cáp sạc Type-C | 深圳数码厂 | Đen 1m | 3.5 | 100"></textarea><div class="row" style="margin-top:10px"><button class="btn p">Thêm tất cả vào giỏ</button></div></form></div>`;
}

