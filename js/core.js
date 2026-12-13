/* =========================================================
   Coobe Store – lõi: tiện ích, dữ liệu Firebase, vai trò, khung giao diện
   ========================================================= */
const KEY='coobe_store_v2';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const vnd=n=>n==null||isNaN(n)?'—':Math.round(n).toLocaleString('vi-VN')+'đ';
const cny=n=>n==null||n===''||isNaN(n)?'—':'¥'+(+n).toLocaleString('vi-VN',{maximumFractionDigits:2});
const num=n=>n==null||isNaN(n)?'—':(+n).toLocaleString('vi-VN',{maximumFractionDigits:1});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const n2=v=>{if(v==null||v==='')return null;const x=parseFloat(String(v).replace(/\s/g,'').replace(/[^\d.,-]/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'));return isFinite(x)?x:null};
const pad=n=>String(n).padStart(2,'0');
const ymd=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const today=()=>ymd(Date.now());
const ym=t=>ymd(t).slice(0,7);
const fdt=t=>{const d=new Date(t);return pad(d.getDate())+'/'+pad(d.getMonth()+1)+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
const fd=t=>{if(!t)return '—';const d=typeof t==='string'?new Date(t+'T00:00'):new Date(t);return pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear()};
const daysBetween=(a,b)=>Math.round((b-a)/864e5);
const offerId=l=>{const m=String(l||'').match(/offer\/(\d+)|[?&]id=(\d+)/);return m?(m[1]||m[2]):''};
const siteOf=l=>{l=String(l||'').toLowerCase();return l.includes('1688')?'1688':l.includes('tmall')?'tmall':l.includes('taobao')||l.includes('tb.cn')?'taobao':l.includes('alibaba')?'alibaba':'khac'};
const okLink=l=>/^https:\/\/[^\s"'<>]+$/.test(l||'');
const sum=(a,f)=>a.reduce((s,x)=>s+(+f(x)||0),0);
const IC={
home:'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',box:'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',cart:'M3 4h2l2.4 11h11l2-8H6.3M9 20h.01M18 20h.01',
list:'M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1',truck:'M2 6h12v10H2zM14 10h4l3 3v3h-7M6 18h.01M17 18h.01',search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3',
money:'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',alert:'M12 3l10 18H2zM12 10v4M12 17.5v.5',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4.5-6 8-6s7 2 8 6',
bell:'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0',moon:'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',out:'M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h11',
menu:'M4 6h16M4 12h16M4 18h16',gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
chart:'M4 20V10M10 20V4M16 20v-7M22 20H2',users:'M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20c.8-3.5 3.6-5.5 7-5.5s6.2 2 7 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c2 .7 3.4 2.6 4 5.4',
ret:'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3',tool:'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-2.4z',check:'M20 6L9 17l-5-5',
clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',file:'M14 3H6v18h12V7zM14 3v4h4',link:'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
yuan:'M7 4l5 7 5-7M12 11v9M8 13h8M8 17h8',store:'M3 9l1.5-5h15L21 9M3 9h18v11H3zM9 20v-6h6v6',plus:'M12 5v14M5 12h14',down:'M12 4v12M6 10l6 6 6-6M4 20h16',
};
const svg=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n]||IC.box}"/></svg>`;

/* ---------- vai trò ---------- */
const ROLE={admin:'Quản trị',mua:'Người mua TQ',kho:'Kho vận',mkt:'Marketing'};
const ROLES=Object.keys(ROLE);
const FB_CFG={apiKey:"AIzaSyCAuRjObH8EslhbDS1eyHTIU11JA9fqEj8",authDomain:"coobeorder.firebaseapp.com",projectId:"coobeorder",storageBucket:"coobeorder.firebasestorage.app",messagingSenderId:"7488175041",appId:"1:7488175041:web:53214131cad3d918a34d40"};
const COLS=['users','orders','products','claims','fund','rma','war','tasks','tpls','cash','settle','ts','pnl','notifs'];
const ADMIN_COLS=['cash','settle','pnl'];

function defaults(){return{
 rate:3980,leadDays:18,coverDays:30,safetyDays:7,deadDays:45,
 wh:[{id:'gz',name:'Kho Quảng Châu',addr:'',phone:'',perKg:26000},{id:'px',name:'Kho Bằng Tường',addr:'',phone:'',perKg:22000}],
 cashCats:{in:['Tiền sàn về','Bán lẻ','Khác'],out:['Nhập hàng','Mặt bằng','Điện nước','Vật tư đóng gói','Lương','Ads','KOC','Vận chuyển','Khác']},
 opexCats:['Mặt bằng','Điện nước','Vật tư đóng gói','Lương','Vận chuyển','Khác'],
 sapo:{store:'',proxy:''},taxRate:1.5
}}

/* ---------- dữ liệu ---------- */
let S={settings:defaults()};COLS.forEach(c=>S[c]=[]);
let DB=null,AUTH=null,mode='loading',synced={},busy=0,pendSnap={},pendMeta=null,loaded={},needRender=false,parts={},unsubs=[],hasSetup=null,authUid=null,roleNow=null;
let local={theme:''};try{local=Object.assign(local,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify(local))}catch(e){}}
const emailOf=u=>String(u).includes('@')?String(u).trim().toLowerCase():String(u).trim().toLowerCase()+'@coobeorder.app';
function fbErr(e){const c=e&&e.code||'';return ({'auth/invalid-credential':'Sai tên đăng nhập hoặc mật khẩu','auth/wrong-password':'Sai mật khẩu','auth/user-not-found':'Không có tài khoản này','auth/email-already-in-use':'Tên đăng nhập đã có người dùng','auth/weak-password':'Mật khẩu cần ít nhất 6 ký tự','auth/too-many-requests':'Thử sai quá nhiều lần, đợi vài phút','auth/network-request-failed':'Mất kết nối mạng','permission-denied':'Bạn không có quyền với thao tác này'})[c]||(e&&e.message)||String(e)}
function save(){saveLocal();if(mode!=='db'||!authUid)return;busy++;sync().catch(e=>toast('Chưa lưu được: '+fbErr(e),true)).finally(()=>{busy--;if(!busy)applyPending()})}
let chain=Promise.resolve();
function sync(){return chain=chain.then(async()=>{
 for(const c of COLS){if(!parts[c])continue;const prev=synced[c]=synced[c]||{},cur={};for(const it of S[c])cur[it.id]=JSON.stringify(it);
  for(const id in cur)if(cur[id]!==prev[id]){await DB.doc(c+'/'+id).set(JSON.parse(cur[id]));prev[id]=cur[id]}
  for(const id in prev)if(!(id in cur)){await DB.doc(c+'/'+id).delete();delete prev[id]}}
 if(isAdmin()){const m=JSON.stringify({settings:S.settings});if(m!==synced.meta){await DB.doc('meta/main').set(JSON.parse(m));synced.meta=m}}
})}
function setCol(c){const seen={},arr=[];for(const k in parts[c])for(const it of parts[c][k])if(!seen[it.id]){seen[it.id]=1;arr.push(it)}S[c]=arr;synced[c]={};arr.forEach(it=>synced[c][it.id]=JSON.stringify(it))}
function applyPending(){let ch=false;for(const c in pendSnap){setCol(c);ch=true}pendSnap={};if(pendMeta){S.settings=pendMeta;synced.meta=JSON.stringify({settings:pendMeta});pendMeta=null;ch=true}if(ch)scheduleRender()}
function scheduleRender(){const a=document.activeElement;if(a&&a.closest&&a.closest('#view,#modal,.login,.top')&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&a.type!=='checkbox'&&a.type!=='radio'&&a.type!=='file'){needRender=true;return}if($('#modal').innerHTML){needRender=true;return}rerender()}
function stopAll(){unsubs.forEach(f=>{try{f()}catch(e){}});unsubs=[];parts={};loaded={};synced={};pendSnap={};COLS.forEach(c=>S[c]=[])}
function listen(c,key,q){parts[c]=parts[c]||{};const lk=c+':'+key;loaded[lk]=false;
 unsubs.push(q.onSnapshot(snap=>{parts[c][key]=(snap.docs?snap.docs.map(d=>d.data()):(snap.exists?[snap.data()]:[])).map(x=>JSON.parse(JSON.stringify(x)));loaded[lk]=true;
  if(busy)pendSnap[c]=1;else setCol(c);if(c==='users'&&key==='me')checkMe();scheduleRender()},
  err=>{loaded[lk]=true;parts[c][key]=[];console.warn(c,err);scheduleRender()}))}
const allLoaded=()=>Object.values(loaded).every(Boolean);
function subscribe(id){stopAll();roleNow=null;listen('users','me',DB.doc('users/'+id))}
function checkMe(){
 const u=(parts.users.me||[])[0];if(!u)return;
 if(u.locked){toast('Tài khoản đang bị khoá',true);AUTH.signOut();return}
 if(!ROLES.includes(u.role)){roleNow='none';return}
 if(roleNow===u.role)return;roleNow=u.role;
 const col=c=>DB.collection(c),own=c=>col(c).where('userId','==',u.id),admin=u.role==='admin';
 listen('users','all',col('users'));
 ['orders','products','claims','rma','war','tasks','tpls'].forEach(c=>listen(c,'x',col(c)));
 if(admin||u.role==='mua')listen('fund','x',col('fund'));
 if(admin){ADMIN_COLS.forEach(c=>listen(c,'x',col(c)));listen('ts','x',col('ts'))}else listen('ts','x',own('ts'));
 listen('notifs','me',own('notifs'));listen('notifs','role',col('notifs').where('userId','==','role:'+u.role));
 if(location.hash.length<2)location.hash=home();
}
async function boot(){
 if(local.theme)document.documentElement.dataset.theme=local.theme;
 if(!window.firebase){$('#app').innerHTML='<div class="empty">Không tải được Firebase. Kiểm tra mạng rồi tải lại trang.</div>';return}
 firebase.initializeApp(FB_CFG);DB=firebase.firestore();AUTH=firebase.auth();
 try{await AUTH.setPersistence(firebase.auth.Auth.Persistence.LOCAL)}catch(e){}
 mode='db';
 DB.doc('meta/main').onSnapshot(s=>{if(s.exists){const d=JSON.parse(JSON.stringify(s.data()));const m=Object.assign(defaults(),d.settings||{});if(busy)pendMeta=m;else{S.settings=m;synced.meta=JSON.stringify({settings:m})}}scheduleRender()},e=>console.warn(e));
 DB.doc('meta/setup').onSnapshot(s=>{hasSetup=s.exists;scheduleRender()},e=>{hasSetup=true;scheduleRender()});
 AUTH.onAuthStateChanged(user=>{
  if(user){authUid=user.uid;subscribe(user.uid)}else{authUid=null;stopAll();roleNow=null}
  $('#app').innerHTML='';rerender();
 });
}

/* ---------- người dùng ---------- */
const me=()=>S.users.find(u=>u.id===authUid);
const role=()=>me()?.role;
const isAdmin=()=>role()==='admin';
const isBuyer=()=>role()==='mua';
const userOf=id=>S.users.find(u=>u.id===id);
const uname=id=>userOf(id)?.name||'—';
const staffList=()=>S.users.filter(u=>ROLES.includes(u.role)&&!u.locked);
function notify(userId,text,go){S.notifs.unshift({id:uid(),userId,text,t:Date.now(),read:false,go})}
const notifyRole=(r,text,go)=>notify('role:'+r,text,go);
const myN=n=>{const u=me();return u&&(n.userId===u.id||n.userId==='role:'+u.role)};

/* ---------- giao diện chung ---------- */
function toast(t,bad){const d=document.createElement('div');d.className='toast'+(bad?' b':'');d.textContent=t;$('#toasts').append(d);setTimeout(()=>d.remove(),3400)}
let onOk=null;
function modal(title,body,ok,okText='Lưu',opt={}){onOk=ok;$('#modal').innerHTML=`<div class="modal" data-act="mclose-bg"><div role="dialog" aria-modal="true" aria-label="${esc(title)}" class="${opt.wide?'wide':''}"><div class="row" style="margin-bottom:12px"><h2 class="grow" style="margin:0">${esc(title)}</h2><button type="button" class="icon" data-act="mclose" aria-label="Đóng">✕</button></div><form id="mform">${body}<div class="acts">${opt.extra||''}<button type="button" class="btn" data-act="mclose">Đóng</button>${ok?`<button class="btn ${opt.danger?'a':'p'}">${okText}</button>`:''}</div></form></div></div>`;const f=$('#mform input:not([type=hidden]):not([type=checkbox]),#mform select,#mform textarea');if(f&&!opt.nofocus)f.focus()}
function closeModal(){$('#modal').innerHTML='';onOk=null;if(needRender)setTimeout(scheduleRender,0)}
function fdata(f){const o={};new FormData(f).forEach((v,k)=>o[k]=typeof v==='string'?v.trim():v);return o}
function head(title,crumb,right=''){return `<div class="ph"><div><div class="crumb">${crumb}</div><h1>${title}</h1></div><div class="row">${right}</div></div>`}
function kpi(label,val,sub,go,hot){return `<a class="kpi ${hot?'hot':''}" ${go?`href="#${go}"`:''}><span>${label}</span><b class="num">${val}</b>${sub?`<small>${sub}</small>`:''}</a>`}
function tabs(cur,list,act){return `<div class="tabs">${list.map(([k,t,n])=>`<button data-act="${act}" data-v="${k}" class="${cur===k?'on':''}">${t}${n!=null?`<span class="n">${n}</span>`:''}</button>`).join('')}</div>`}
const thumb=(img,label)=>img?`<img class="thumb" src="${esc(img)}" alt="" loading="lazy">`:`<span class="thumb">${esc(label||'')}</span>`;
function csv(rows){return '﻿'+rows.map(r=>r.map(c=>`"${String(c??'').replace(/"/g,'""')}"`).join(',')).join('\r\n')}
function download(name,text,mime){const url=URL.createObjectURL(new Blob([text],{type:mime}));const l=document.createElement('a');l.href=url;l.download=name;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);toast('Đã tải '+name)}
function xlsxOut(name,rows,cols){if(!window.XLSX)return download(name.replace(/\.xlsx$/,'.csv'),csv(rows),'text/csv');const ws=XLSX.utils.aoa_to_sheet(rows);if(cols)ws['!cols']=cols.map(w=>({wch:w}));const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Sheet1');XLSX.writeFile(wb,name);toast('Đã tải '+name)}
function userOpts(sel,filter){return `<option value="">— Chưa giao —</option>`+staffList().filter(filter||(()=>true)).map(u=>`<option value="${u.id}" ${sel===u.id?'selected':''}>${esc(u.name)} · ${ROLE[u.role]}</option>`).join('')}

/* ---------- trang & điều hướng ---------- */
const PAGES={};const GROUPS=['Chung','Nhập hàng','Kho vận','Tài chính','Quản trị'];
function page(id,o){PAGES[id]=o;if(o.group&&!GROUPS.includes(o.group))GROUPS.push(o.group)}
function home(){const r=role();return r==='mua'?'can-mua':r==='kho'?'tong-quan':r==='mkt'?'viec':'tong-quan'}
function canSee(p){return p&&(!p.roles||p.roles.includes(role()))}
function shell(){
 const u=me(),un=S.notifs.filter(n=>myN(n)&&!n.read).length;
 const nav=GROUPS.map(g=>{const items=Object.entries(PAGES).filter(([id,p])=>p.group===g&&!p.hidden&&canSee(p));if(!items.length)return '';
  return `<h4>${g}</h4>`+items.map(([id,p])=>{const b=p.badge?p.badge():0;return `<a class="m" href="#${id}" data-nav="${id}">${svg(p.icon)}${p.t}${b?`<span class="n">${b}</span>`:''}</a>`}).join('')}).join('');
 return `<div class="shell" id="shell"><nav class="side" aria-label="Menu chính">
 <a class="logo" href="#${home()}"><i>C</i>Coobe Store</a>
 <div class="who"><b>${esc(u.name)}</b><span class="small">@${esc(u.user)} · ${ROLE[u.role]}</span></div>${nav}</nav>
 <div><header class="top"><button class="icon menu-btn" data-act="menu" aria-label="Mở menu">${svg('menu')}</button>
  ${role()!=='mkt'?`<form data-form="paste" role="search"><input name="u" placeholder="Dán link 1688 / Taobao / Tmall để xem phân loại và lên đơn…" aria-label="Dán link sản phẩm" autocomplete="off"><button class="btn a">Xem</button></form>`:'<div class="grow"></div>'}
  <span class="small mute rate" style="white-space:nowrap">¥1 = <b style="color:var(--acc)">${S.settings.rate.toLocaleString('vi-VN')}đ</b></span>
  <div style="position:relative"><button class="icon" data-act="bell" aria-label="Thông báo">${svg('bell')}${un?`<span class="n">${un}</span>`:''}</button><div id="drop"></div></div>
  <button class="icon" data-act="theme" aria-label="Sáng / tối">${svg('moon')}</button><button class="icon" data-act="logout" aria-label="Đăng xuất">${svg('out')}</button>
 </header><main id="view"></main></div></div>`;
}
function route(){
 const L='<div class="empty">Đang tải dữ liệu…</div>';
 if(mode==='loading'||hasSetup===null){$('#app').innerHTML=L;return}
 if(!authUid){$('#app').innerHTML=hasSetup?loginView():setupView();return}
 if(loaded['users:me']&&!(parts.users&&(parts.users.me||[]).length)){$('#app').innerHTML=`<div class="empty">Đang khởi tạo tài khoản… <button class="btn s" data-act="logout">Đăng xuất</button></div>`;return}
 if(roleNow==='none'){$('#app').innerHTML=`<div class="empty">Tài khoản này chưa được cấp vai trò nội bộ. Nhờ quản trị cấp quyền.<br><br><button class="btn" data-act="logout">Đăng xuất</button></div>`;return}
 const u=me();if(!u||!allLoaded()){$('#app').innerHTML=L;return}
 if(!$('#shell'))$('#app').innerHTML=shell();
 let [h,arg]=location.hash.slice(1).split('~');h=h||home();
 let p=PAGES[h];if(!canSee(p)){h=home();p=PAGES[h];arg=undefined}
 $('#view').innerHTML=p.render(arg);
 document.querySelectorAll('.side a.m').forEach(a=>a.classList.toggle('on',a.dataset.nav===(p.nav||h)));
 $('#shell').classList.remove('open');p.after&&p.after(arg);
}
function rerender(){needRender=false;const s=$('#shell');if(s&&me()&&roleNow&&roleNow!=='none'){const keep=window.scrollY;$('#app').innerHTML=shell();route();window.scrollTo(0,keep)}else{$('#app').innerHTML='';route()}}
function refresh(){save();rerender()}
function go(h){if(location.hash==='#'+h)refresh();else{save();location.hash=h}}
window.addEventListener('hashchange',()=>{route();window.scrollTo(0,0)});
document.addEventListener('focusout',()=>setTimeout(()=>{if(needRender&&!$('#modal').innerHTML)scheduleRender()},150));

/* ---------- đăng nhập / khởi tạo ---------- */
function loginView(){return `<div class="login"><section class="hero"><h1>Coobe <b>Store</b></h1><p style="max-width:480px;font-size:17px">Nhập hàng 1688 · kho vận · bảo hành · tài chính · giao việc. Một chỗ cho cả đội.</p></section>
 <section class="form"><div><h2 style="margin-bottom:18px">Đăng nhập</h2><form data-form="login"><label>Tên đăng nhập<input name="u" required autocomplete="username" autocapitalize="none"></label><label>Mật khẩu<input name="p" type="password" required autocomplete="current-password"></label><button class="btn p" style="width:100%">Đăng nhập</button></form><p class="small mute" style="margin-top:14px">Tài khoản do quản trị tạo. Quên mật khẩu, hãy nhờ quản trị.</p></div></section></div>`}
function setupView(){return `<div class="login"><section class="hero"><h1>Khởi tạo <b>Coobe Store</b></h1><p>Tạo tài khoản quản trị đầu tiên.</p></section><section class="form"><div><form data-form="setup"><label>Họ tên<input name="name" required></label><label>Tên đăng nhập<input name="user" required pattern="[A-Za-z0-9_.]{2,}"></label><label>Mật khẩu<input name="p" type="password" minlength="6" required></label><button class="btn p" style="width:100%">Tạo</button></form></div></section></div>`}
let busyAuth=false;
async function authDo(fn){if(busyAuth)return;busyAuth=true;try{await fn()}catch(e){toast(fbErr(e),true)}finally{busyAuth=false}}

/* ---------- hành động & biểu mẫu ---------- */
const A={},F={};
A.menu=()=>$('#shell').classList.toggle('open');
A.theme=()=>{const r=document.documentElement,d=r.dataset.theme==='dark'||(!r.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);r.dataset.theme=d?'light':'dark';local.theme=r.dataset.theme;saveLocal()};
A.logout=()=>{closeModal();location.hash='';AUTH.signOut()};
A.mclose=()=>closeModal();
A.bell=()=>{const d=$('#drop');if(d.innerHTML){d.innerHTML='';return}const ns=S.notifs.filter(myN).sort((a,b)=>b.t-a.t).slice(0,40);
 d.innerHTML=`<div class="drop"><div class="row" style="padding:10px 14px;border-bottom:1px solid var(--line)"><b class="grow">Thông báo</b><button class="btn s" data-act="readall">Đã đọc hết</button></div>${ns.map(n=>`<a href="#${esc(n.go||'')}" class="${n.read?'':'u'}" data-act="readn" data-id="${n.id}">${esc(n.text)}<div class="small mute">${fdt(n.t)}</div></a>`).join('')||'<div class="empty">Chưa có thông báo</div>'}</div>`};
A.readall=()=>{S.notifs.forEach(n=>{if(myN(n))n.read=true});refresh()};
A.readn=e=>{const n=S.notifs.find(x=>x.id===e.dataset.id);if(n)n.read=true;$('#drop').innerHTML='';go(n&&n.go||home())};
A.copy=async e=>{try{await navigator.clipboard.writeText(e.dataset.v);toast('Đã sao chép')}catch(x){toast('Trình duyệt chặn sao chép',true)}};
F.login=d=>authDo(async()=>{await AUTH.signInWithEmailAndPassword(emailOf(d.u),d.p);location.hash=''});
F.setup=d=>authDo(async()=>{if(hasSetup)return toast('Đã khởi tạo rồi',true);const c=await AUTH.createUserWithEmailAndPassword(emailOf(d.user),d.p);const id=c.user.uid;
 await DB.doc('users/'+id).set({id,role:'admin',name:d.name,user:d.user.toLowerCase(),phone:'',balance:0,spent:0,created:Date.now()});await DB.doc('meta/setup').set({at:Date.now(),by:id});await DB.doc('meta/main').set({settings:S.settings})});
document.addEventListener('click',ev=>{
 const e=ev.target.closest('[data-act]');
 if(!ev.target.closest('#drop,[data-act=bell]')&&$('#drop'))$('#drop').innerHTML='';
 if(!e)return;if(e.dataset.act==='mclose-bg'){if(ev.target===e)closeModal();return}
 const f=A[e.dataset.act];if(!f)return;
 if(e.tagName==='INPUT'||e.tagName==='SELECT'||e.tagName==='TEXTAREA')return;
 ev.preventDefault();f(e,ev);
});
document.addEventListener('change',ev=>{const e=ev.target,f=e.dataset&&A['ch_'+e.dataset.act];if(f)f(e,ev)});
document.addEventListener('submit',ev=>{ev.preventDefault();const f=ev.target,d=fdata(f);
 if(f.id==='mform'){if(onOk)onOk(d,f);return}const h=F[f.dataset.form];if(h)h(d,f,ev)});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){closeModal();if($('#drop'))$('#drop').innerHTML=''}});
