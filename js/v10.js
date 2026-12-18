/* =========================================================
   Coobe Store v10 – sửa lỗi theo báo cáo kiểm thử 18/12/2026
   Bảo mật: lọc ký tự nguy hiểm khi nhận dữ liệu (chống chèn mã), lương tách sang /luong,
   bắt đổi mật khẩu, xoá cache khi đăng xuất. Tiền: chống trừ quỹ 2 lần, huỷ giao dịch có lý do,
   đối chiếu quỹ tệ. Lưu dữ liệu: cập nhật theo trường (không ghi đè), lỗi quyền không làm kẹt,
   nhật ký thay đổi, thùng rác. Vận hành: chặn quét sai, khiếu nại ĐVVC có mã ticket, hỏi lại khi xoá…
   ========================================================= */
(()=>{const st=document.createElement('style');st.textContent=`
.pwdgate{max-width:440px;margin:8vh auto;padding:0 16px}.pwdgate .card{padding:22px}
.tmove{font-size:12px;padding:2px 4px;margin-top:6px;width:auto}
.auditv{font-size:12px;color:var(--mute);word-break:break-word}
.voided td{opacity:.55;text-decoration:line-through}
`;document.head.appendChild(st)})();

/* ---------- 1. tiện ích ---------- */
const canon=v=>{if(Array.isArray(v))return '['+v.map(canon).join(',')+']';if(v&&typeof v==='object')return '{'+Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}';return JSON.stringify(v===undefined?null:v)};
const SAFEC={'<':'‹','>':'›','"':'＂',"'":'’','`':'ˋ'};
const safeStr=s=>/[<>"'`]/.test(s)?s.replace(/[<>"'`]/g,c=>SAFEC[c]):s;
function clean(v,depth=0){if(typeof v==='string')return safeStr(v);if(depth>8||v==null||typeof v!=='object')return v;
 if(Array.isArray(v)){for(let i=0;i<v.length;i++)v[i]=clean(v[i],depth+1);return v}
 for(const k of Object.keys(v)){const nk=safeStr(k);const val=clean(v[k],depth+1);if(nk!==k){delete v[k]}v[nk]=val}return v}
/* dữ liệu Sapo (chuỗi JSON trong trường j) cũng được lọc sau khi đọc */
function cleanSp(d){clean(Object.assign(d,{j:undefined}));return d}
const PAYF=['payType','salary','rate','kpi','bonus'];
const stripPay=u=>{const o={};for(const k in u)if(!PAYF.includes(k))o[k]=u[k];return o};
const roleNotif=n=>String(n.userId||'').startsWith('role:');

/* ---------- 2. nhận dữ liệu: lọc ký tự, truy vấn đúng quyền ---------- */
['luong'].forEach(c=>{if(!COLS.includes(c))COLS.push(c);S[c]=[]});
const SP_PUBLIC=['orders','prods','rets','agg','lock','tt','kd'];
listen=function(c,key,q){parts[c]=parts[c]||{};const lk=c+':'+key;loaded[lk]=false;const col=x=>DB.collection(x);
 if(c==='sp'&&key==='x'&&roleNow!=='admin')q=col('sp').where('ds','in',SP_PUBLIC);
 if(c==='mk'&&key==='x'&&!['admin','mua'].includes(roleNow))q=col('mk').where('kind','!=','pay');
 unsubs.push(q.onSnapshot(snap=>{const raw=snap.docs?snap.docs.map(d=>d.data()):(snap.exists?[snap.data()]:[]);
  parts[c][key]=raw.map(x=>{x=JSON.parse(JSON.stringify(x));
   if(c==='sp'){const j=x.j;cleanSp(x);if(typeof j==='string'){if(/[<>'`]|\\"/.test(j)){try{x.j=JSON.stringify(clean(JSON.parse(j)))}catch(e){x.j='[]'}}else x.j=j}return x}
   clean(x);if(['cash','settle','ts','kv'].includes(c)&&typeof x.date!=='string')x.date=String(x.date||'');
   if(c==='notifs'&&roleNotif(x))x.read=!!x.read||(Array.isArray(x.readBy)&&x.readBy.includes(authUid));return x});
  loaded[lk]=true;if(busy)pendSnap[c]=1;else setCol(c);if(c==='users'&&key==='me')checkMe();scheduleRender()},
  err=>{loaded[lk]=true;parts[c][key]=[];console.warn(c,err);scheduleRender()}))};
(()=>{const o=checkMe;checkMe=function(){const before=roleNow;o();
 if(roleNow&&roleNow!=='none'&&roleNow!==before){listen('luong','x',roleNow==='admin'?DB.collection('luong'):DB.doc('luong/'+authUid));
  /* cài đặt chỉ đọc được sau khi đăng nhập: nghe lại meta/main */
  unsubs.push(DB.doc('meta/main').onSnapshot(s=>{if(s.exists){const d=JSON.parse(JSON.stringify(s.data()));const m=Object.assign(defaults(),d.settings||{});if(busy)pendMeta=m;else{S.settings=m;synced.meta=JSON.stringify({settings:m})}}scheduleRender()},e=>console.warn(e)))}}})();

/* so sánh dạng chuẩn hoá: thông báo theo nhóm không tính cờ "đã đọc" cục bộ */
const keyOf=(c,it)=>{if(c==='users')return canon(roleNow==='admin'?it:stripPay(it));if(c==='notifs'&&roleNotif(it)){const o={...it};delete o.read;return canon(o)}return canon(it)};
setCol=function(c){const seen={},arr=[];for(const k in parts[c])for(const it of parts[c][k])if(!seen[it.id]){seen[it.id]=1;arr.push(it)}
 synced[c]={};arr.forEach(it=>synced[c][it.id]=keyOf(c,it));S[c]=arr;if(c==='users'||c==='luong')mergePay()};
function mergePay(){const L={};(S.luong||[]).forEach(p=>L[p.id]=p);S.users.forEach(u=>{const p=L[u.id];if(p)PAYF.forEach(k=>{if(p[k]!==undefined)u[k]=p[k]})})}

/* ---------- 3. lưu dữ liệu: theo trường, từng phần, không kẹt ---------- */
const AUDIT_C=['fund','orders','cash','luong','settle','pnl'];
const NO_TRASH=['notifs','sp','kv','luong','audit','trash'];
const FV=()=>firebase.firestore.FieldValue;
const short=v=>{const s=typeof v==='string'?v:JSON.stringify(v);return s==null?null:(s.length>300?s.slice(0,300)+'…':s)};
function diffObj(a,b){const ch={};const ks=new Set([...Object.keys(a||{}),...Object.keys(b||{})]);ks.forEach(k=>{if(canon(a?.[k])!==canon(b?.[k]))ch[k]=1});return Object.keys(ch)}
function prepSplit(){
 if(roleNow==='admin'){S.luong=S.users.filter(u=>PAYF.some(k=>u[k]!=null)).map(u=>{const o={id:u.id};PAYF.forEach(k=>{if(u[k]!=null)o[k]=u[k]});return o})}
 S.notifs.forEach(n=>{if(roleNotif(n)&&n.read&&!(n.readBy||[]).includes(authUid))n.readBy=[...(n.readBy||[]),authUid]})}
const docOut=(c,it)=>{if(c==='users')return stripPay(it);if(c==='notifs'&&roleNotif(it)){const o={...it};delete o.read;return o}return it};
sync=function(){return chain=chain.then(async()=>{prepSplit();const ops=[];
 for(const c of COLS){if(!parts[c])continue;if(c==='luong'&&roleNow!=='admin')continue;const prev=synced[c]=synced[c]||{},cur={},obj={};
  for(const it of S[c]){if(!it||it.id==null)continue;cur[it.id]=keyOf(c,it);obj[it.id]=it}
  for(const id in cur)if(cur[id]!==prev[id])ops.push({t:prev[id]?'u':'s',c,id,k:cur[id],old:prev[id]?JSON.parse(prev[id]):null,now:docOut(c,obj[id])});
  for(const id in prev)if(!(id in cur))ops.push({t:'d',c,id,old:JSON.parse(prev[id])})}
 if(roleNow==='admin'){const m=JSON.stringify({settings:S.settings});if(m!==synced.meta)ops.push({t:'m',c:'meta',id:'main',k:m})}
 if(!ops.length)return;
 const mark=o=>{if(o.t==='m')synced.meta=o.k;else if(o.t==='d')delete synced[o.c][o.id];else synced[o.c][o.id]=o.k};
 const apply=(b,o)=>{const ref=DB.doc(o.c+'/'+o.id);
  if(o.t==='m'){b.set(ref,JSON.parse(o.k));return}
  if(o.t==='d'){b.delete(ref);if(!NO_TRASH.includes(o.c))b.set(DB.doc('trash/'+o.c+'__'+o.id),{id:o.c+'__'+o.id,c:o.c,doc:o.id,data:JSON.stringify(o.old),by:authUid,t:Date.now()});}
  else if(o.t==='s'||!o.old)b.set(ref,JSON.parse(JSON.stringify(o.now)));
  else{const up={},ks=diffObj(o.old,o.now);ks.forEach(k=>{const a=o.old[k],v=o.now[k];
    if(v===undefined)up[k]=FV().delete();
    else if(Array.isArray(a)&&Array.isArray(v)&&['msgs','hist','readBy'].includes(k)&&v.length>a.length&&a.every((x,i)=>canon(x)===canon(v[i])))up[k]=FV().arrayUnion(...JSON.parse(JSON.stringify(v.slice(a.length))));
    else up[k]=JSON.parse(JSON.stringify(v))});
   if(Object.keys(up).length)b.update(ref,up)}
  if(AUDIT_C.includes(o.c)||(o.c==='mk'&&(o.now||o.old||{}).kind==='pay')||(o.c==='users'&&o.t!=='s')){const ch={};
   (o.t==='d'?Object.keys(o.old||{}):diffObj(o.old||{},o.now||{})).filter(k=>!['msgs','hist','updated'].includes(k)).slice(0,25).forEach(k=>ch[k]=[short(o.old?.[k]),short(o.now?.[k])]);
   if(Object.keys(ch).length){const a='a'+uid();b.set(DB.doc('audit/'+a),{id:a,c:o.c,doc:o.id,op:o.t==='d'?'xoá':o.t==='s'?'tạo':'sửa',ch,by:authUid,t:Date.now()})}}};
 const big=ops.filter(o=>o.k&&o.k.length>950000);big.forEach(o=>{console.warn('quá lớn',o.c,o.id);mark(o);toast(`Dữ liệu ${o.c}/${o.id} quá lớn (>1 MB), chưa lưu được`,true)});
 const L=ops.filter(o=>!big.includes(o));
 const one=async o=>{const b=DB.batch();apply(b,o);try{await b.commit();mark(o);return true}catch(e){
   if(o.t==='u'&&e.code==='not-found'){const b2=DB.batch();apply(b2,{...o,t:'s'});try{await b2.commit();mark(o);return true}catch(e2){e=e2}}
   if(e.code==='permission-denied'||e.code==='invalid-argument'||e.code==='failed-precondition'){await revert(o,e);return false}throw e}};
 for(let i=0;i<L.length;i+=150){const grp=L.slice(i,i+150),b=DB.batch();grp.forEach(o=>apply(b,o));
  try{await b.commit();grp.forEach(mark)}catch(e){for(const o of grp)await one(o)}}})};
async function revert(o,e){
 try{if(o.t==='m'){synced.meta=o.k;toast('Không lưu được cài đặt: '+fbErr(e),true);return}
  const s=await DB.doc(o.c+'/'+o.id).get(),arr=S[o.c];const i=arr.findIndex(x=>x.id===o.id);
  if(s.exists){const x=clean(JSON.parse(JSON.stringify(s.data())));if(i>=0)arr[i]=x;else arr.push(x);synced[o.c][o.id]=keyOf(o.c,x)}
  else{if(i>=0)arr.splice(i,1);delete synced[o.c][o.id]}}
 catch(x){if(o.t==='d')delete synced[o.c][o.id];else synced[o.c][o.id]=o.k}
 const what={d:'xoá',u:'sửa',s:'tạo'}[o.t]||'lưu',nm={cs:'mục CSKH',mk:'mục marketing',tasks:'việc',fund:'giao dịch quỹ tệ',orders:'đơn nhập',products:'sản phẩm',users:'hồ sơ',ts:'chấm công',sp:'dữ liệu Sapo'}[o.c]||o.c;
 toast(`Bạn không có quyền ${what} ${nm} này – đã trả lại như cũ`,true);if(o.c==='users')mergePay();scheduleRender()}

/* ---------- 4. đăng nhập: bắt đổi mật khẩu, khoá admin cũ, đăng xuất xoá cache ---------- */
(()=>{const o=route;route=function(){const u=authUid&&me();if(u&&u.mustPwd&&roleNow&&roleNow!=='none'){if(!$('.pwdgate'))$('#app').innerHTML=pwdGate();return}if($('.pwdgate'))$('#app').innerHTML='';return o()}})();
function pwdGate(){return `<div class="pwdgate"><div class="card"><h2 style="margin-top:0">Đổi mật khẩu trước khi dùng</h2><p class="small">Tài khoản đang dùng mật khẩu tạm do quản trị cấp. Đặt mật khẩu riêng (ít nhất 8 ký tự, không dùng lại mật khẩu cũ) để tiếp tục.</p>
 <form data-form="pwd"><label>Mật khẩu hiện tại<input name="old" type="password" required autocomplete="current-password"></label><label>Mật khẩu mới<input name="p" type="password" minlength="8" required autocomplete="new-password"></label><label>Nhập lại mật khẩu mới<input name="p2" type="password" minlength="8" required autocomplete="new-password"></label><button class="btn p" style="width:100%">Đổi mật khẩu và vào app</button></form>
 <p class="small mute" style="margin-top:12px"><a href="#" data-act="logout">Đăng xuất</a></p></div></div>`}
F.pwd=(d,f)=>{if(d.p2!=null&&d.p!==d.p2)return toast('Hai lần nhập mật khẩu mới không khớp',true);if(String(d.p).length<8)return toast('Mật khẩu mới cần ít nhất 8 ký tự',true);if(d.p===d.old)return toast('Mật khẩu mới phải khác mật khẩu cũ',true);
 authDo(async()=>{const u=AUTH.currentUser;await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,d.old));await u.updatePassword(d.p);f.reset();const m=me();if(m&&m.mustPwd){m.mustPwd=false;save()}$('#app').innerHTML='';rerender();toast('Đã đổi mật khẩu')})};
A.logout=async()=>{closeModal();location.hash='';try{await AUTH.signOut()}catch(e){}
 try{await DB.terminate();await DB.clearPersistence()}catch(e){}try{const ls=Object.keys(localStorage).filter(k=>/firestore|firebase/i.test(k));ls.forEach(k=>localStorage.removeItem(k))}catch(e){}location.reload()};
const tmpPw=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';let s='';const r=crypto.getRandomValues(new Uint32Array(10));r.forEach(x=>s+=a[x%a.length]);return s};
A.u_new=()=>{const pw=tmpPw();modal('Tạo tài khoản nhân sự',`<label>Họ tên<input name="name" required></label><div class="grid g2" style="gap:0 12px"><label>Tên đăng nhập<input name="user" required pattern="[A-Za-z0-9_.]{2,}" title="Chữ không dấu, số, dấu chấm hoặc gạch dưới" autocapitalize="none"></label><label>Vai trò<select name="role">${ROLES.map(r=>`<option value="${r}" ${r==='kho'?'selected':''}>${ROLE[r]}</option>`).join('')}</select></label></div><label>Mật khẩu tạm (tự sinh ngẫu nhiên)<input name="p" required minlength="8" value="${pw}" autocomplete="off"></label><p class="small mute">Đưa riêng tên đăng nhập và mật khẩu tạm cho nhân sự. Lần đầu đăng nhập, app bắt buộc họ đặt mật khẩu mới.</p>`,d=>authDo(async()=>{
 const app2=window._app2||(window._app2=firebase.initializeApp(FB_CFG,'second'));const c=await app2.auth().createUserWithEmailAndPassword(emailOf(d.user),d.p);const id=c.user.uid;
 S.users.push({id,role:d.role,name:d.name,user:d.user.toLowerCase(),phone:'',created:Date.now(),payType:'month',mustPwd:true});await app2.auth().signOut();closeModal();refresh();toast('Đã tạo tài khoản @'+d.user.toLowerCase())}),'Tạo')};
/* tài khoản quản trị cũ (đã có tài khoản mới) bị khoá – chỉ khoá khi đang đăng nhập bằng tài khoản quản trị khác */
let _oldLocked=false;function lockOldAdmins(){if(_oldLocked||roleNow!=='admin'||!me()||/\(tài khoản cũ\)/.test(me().name||''))return;
 const L=S.users.filter(u=>u.id!==authUid&&u.role==='admin'&&!u.locked&&/\(tài khoản cũ\)/.test(u.name||''));if(!S.users.length)return;_oldLocked=true;
 if(L.length){L.forEach(u=>u.locked=true);save();toast('Đã khoá '+L.length+' tài khoản quản trị cũ')}}

/* ---------- 5. tiền: chống trừ quỹ 2 lần ---------- */
const fundHas=id=>S.fund.some(f=>f.id===id&&!f.void);
const poPaidByReq=o=>S.fund.some(f=>!f.void&&f.orderId===o.id&&/^payf_/.test(f.id));
A.po_bought=e=>{const o=S.orders.find(x=>x.id===e.dataset.id);if(!o)return;
 if(fundHas('buy_'+o.id))return toast(o.code+' đã ghi mua và trừ quỹ rồi',true);
 const viaReq=poPaidByReq(o),tot=+poCny(o).toFixed(2);
 modal('Đã mua xong '+o.code,`<p class="small mute">Tổng theo giá thực tế (hoặc mong muốn): ${cny(tot)}</p>${viaReq?`<div class="note" style="margin-bottom:10px">PO này đã được trừ quỹ qua <b>yêu cầu thanh toán</b>. Chỉ ghi phần còn thiếu (ví dụ ship nội địa) để tránh trừ 2 lần.</div>`:''}<label>Mã đơn 1688 / Taobao<input name="code" required value="${esc(o.buy1688||'')}"></label><div class="grid g2" style="gap:0 12px"><label>Tiền hàng ${viaReq?'trả thêm':'thực trả'} (¥)<input name="paid" type="number" step="0.01" min="0" required value="${viaReq?0:tot}"></label><label>Ship nội địa TQ (¥)<input name="ship" type="number" step="0.01" min="0" value="${o.cnShip??0}"></label></div><label>Ghi chú<input name="note"></label>`,d=>{
  if(fundHas('buy_'+o.id))return toast('PO này đã ghi trừ quỹ rồi',true);const amt=+(+d.paid||0)+(+d.ship||0);
  o.buy1688=d.code;o.paidCny=+((+o.paidCny||0)+(+d.paid||0)).toFixed(2);o.cnShip=+d.ship||0;
  if(amt>0)S.fund.push({id:'buy_'+o.id,cny:-amt,rate:o.rate||S.settings.rate,note:'Mua '+o.code+' '+(o.name||''),orderId:o.id,t:Date.now(),by:authUid});
  o.items.forEach(i=>i.bought=true);setPO(o,3,d.note||'Đã đặt mua');closeModal();refresh();toast(amt>0?'Đã ghi nhận, trừ quỹ tệ '+cny(amt):'Đã ghi nhận')},'Xác nhận')};
A.pay_done=e=>{const p=payList().find(x=>x.id===e.dataset.id);if(!p)return;if(p.status!=='Chờ thanh toán')return toast('Yêu cầu này đã xử lý rồi',true);
 const o=p.po&&S.orders.find(x=>x.id===p.po);if(o&&pst(o)===0)return toast(o.code+' còn là nháp – gửi người mua trước khi thanh toán',true);payImg='';
 modal('Xác nhận đã thanh toán',`<p><b>${esc(p.title)}</b> · ${cny(p.cny)} · ${esc(p.method)} · ${esc(p.payee||'')}</p>${p.info?`<div class="note">${esc(p.info)}</div>`:''}${o&&fundHas('buy_'+o.id)?`<div class="note warn">${o.code} đã được ghi "Đã mua xong" và trừ quỹ. Bỏ tick "Trừ vào quỹ tệ" nếu khoản này đã nằm trong đó.</div>`:''}<div class="grid g2" style="gap:0 12px"><label>Số tiền thực trả (¥)<input name="paid" type="number" step="0.01" required value="${p.cny}"></label><label>Mã giao dịch / mã đơn 1688<input name="txn" required></label></div>
 <label>Ảnh bill / chụp màn hình thanh toán<input type="file" accept="image/*" data-act="payimg"></label><div id="payprev"></div><label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" name="fund" ${o&&fundHas('buy_'+o.id)?'':'checked'} style="width:18px;height:18px">Trừ vào quỹ tệ</label>`,d=>{
  if(p.status!=='Chờ thanh toán')return toast('Yêu cầu này đã xử lý rồi',true);
  Object.assign(p,{status:'Đã thanh toán',paid:n2(d.paid),txn:d.txn,proof:payImg||p.proof||'',paidAt:Date.now(),paidBy:authUid});
  if(d.fund&&!fundHas('payf_'+p.id)){S.fund.push({id:'payf_'+p.id,cny:-(p.paid||p.cny),rate:S.settings.rate,note:'Thanh toán: '+p.title,orderId:p.po||'',t:Date.now(),by:authUid});p.funded=true}
  if(o){o.paidCny=+((+o.paidCny||0)+(p.paid||p.cny)).toFixed(2);if(!o.buy1688)o.buy1688=d.txn;if(pst(o)<3)setPO(o,3,'Đã thanh toán '+cny(p.paid||p.cny))}
  notifyRole('admin',`${uname(authUid)} đã thanh toán ${cny(p.paid||p.cny)}: ${p.title}`,'thanh-toan');closeModal();refresh();toast('Đã ghi nhận thanh toán')},'Xác nhận đã thanh toán')};
A.pay_cancel=e=>{const p=payList().find(x=>x.id===e.dataset.id);if(!p)return;
 if(p.status==='Đã đối chiếu')return toast('Yêu cầu đã đối chiếu – không huỷ được. Ghi điều chỉnh ở Quỹ tệ nếu cần.',true);if(p.status==='Huỷ')return;
 modal('Huỷ yêu cầu thanh toán',`<p><b>${esc(p.title)}</b> · ${cny(p.paid||p.cny)} · ${esc(p.status)}</p>${p.funded?'<p>Khoản đã trừ quỹ tệ sẽ được <b>cộng trả lại</b>.</p>':''}<label>Lý do huỷ<input name="r" required></label>`,d=>{
  if(p.funded){S.fund.push({id:'payc_'+p.id,cny:+(p.paid||p.cny),rate:S.settings.rate,note:'Hoàn quỹ do huỷ: '+p.title+' – '+d.r,orderId:p.po||'',t:Date.now(),by:authUid});p.funded=false}
  const o=p.paidAt&&p.po&&S.orders.find(x=>x.id===p.po);if(o){o.paidCny=Math.max(0,+((+o.paidCny||0)-(p.paid||p.cny)).toFixed(2));if(pst(o)===3&&!fundHas('buy_'+o.id))setPO(o,1,'Huỷ thanh toán – trả về chờ mua')}
  p.status='Huỷ';p.cancelR=d.r;p.cancelAt=Date.now();closeModal();refresh();toast('Đã huỷ yêu cầu')},'Huỷ yêu cầu',{danger:true})};
/* kiểm đếm: không tự cộng tồn kho (Sapo là nơi giữ tồn), chỉ nhắc nhập kho Sapo */
(()=>{const o=A.po_done;A.po_done=e=>{const P=S.products.map(p=>[p,p.stock,p.lastIn]);const ok0=onOk;o(e);const ok=onOk;if(!ok||ok===ok0)return;
 onOk=(d,f)=>{ok(d,f);P.forEach(([p,s,l])=>{p.stock=s;if(l===undefined)delete p.lastIn;else p.lastIn=l});save()}}})();
A.pay_new=(()=>{const o=A.pay_new;return e=>{o(e);const ok=onOk;if(!ok)return;onOk=(d,f)=>{const n=S.notifs.length;ok(d,f);
 /* thông báo cho người mua theo vai trò, không dò theo tên */
 const added=S.notifs.slice(0,S.notifs.length-n).filter(x=>!roleNotif(x));added.forEach(x=>{x.userId='role:mua'});save()}}})();

/* huỷ giao dịch quỹ tệ (quản trị, có lý do, giữ lịch sử) + đối chiếu số dư thực tế */
A.fund_void=e=>{const f=S.fund.find(x=>x.id===e.dataset.id);if(!f||f.void)return;
 modal('Huỷ giao dịch quỹ tệ',`<p>${esc(f.note||'')} · <b>${cny(f.cny)}</b> · ${fdt(f.t)}</p><p class="small">Giao dịch không bị xoá: số tiền về 0, giữ lại số cũ và lý do để đối chiếu. Có thể khôi phục.</p><label>Lý do<input name="r" required placeholder="VD: ghi trùng PO261218-XRO"></label>`,d=>{
  f.void=true;f.voidCny=f.cny;f.cny=0;f.voidR=d.r;f.voidBy=authUid;f.voidAt=Date.now();closeModal();refresh();toast('Đã huỷ giao dịch')},'Huỷ giao dịch',{danger:true})};
A.fund_unvoid=e=>{const f=S.fund.find(x=>x.id===e.dataset.id);if(!f||!f.void)return;if(!confirm('Khôi phục giao dịch này?'))return;f.cny=f.voidCny;f.void=false;f.unvoidAt=Date.now();refresh()};
A.fund_check=()=>{const bal=sum(S.fund,f=>f.cny);modal('Đối chiếu quỹ tệ',`<p>Số dư trên app: <b>${cny(bal)}</b></p><label>Số dư thực tế (Alipay / ví / tiền mặt, ¥)<input name="v" type="number" step="0.01" required></label><label>Ghi chú<input name="n" placeholder="VD: Alipay 1.200 + WeChat 300"></label>`,d=>{
  const v=+d.v,diff=+(v-bal).toFixed(2);S.settings.fundChecks=[{t:Date.now(),by:authUid,app:+bal.toFixed(2),real:v,diff,n:d.n},...(S.settings.fundChecks||[])].slice(0,30);
  if(diff)notifyRole(role()==='mua'?'admin':'mua',`Đối chiếu quỹ tệ lệch ${cny(diff)} (thực tế ${cny(v)}, app ${cny(bal)})`,'quy-te');
  closeModal();refresh();toast(diff?'Lệch '+cny(diff)+' – đã báo':'Khớp số dư',!!diff)},'Ghi đối chiếu')};
(()=>{const P=PAGES['quy-te'],R=P.render;P.render=a=>{let h=R(a);
 const ck=(S.settings.fundChecks||[])[0];
 const bar=`<div class="card" style="margin-bottom:14px"><div class="row"><b class="grow">Đối chiếu số dư thực tế</b>${ck?`<span class="small ${ck.diff?'':'mute'}" style="${ck.diff?'color:var(--bad)':''}">Lần gần nhất ${fdt(ck.t)} · ${esc(uname(ck.by))} · ${ck.diff?'lệch '+cny(ck.diff):'khớp'}</span>`:'<span class="small mute">Chưa đối chiếu lần nào</span>'}<button class="btn s" data-act="fund_check">Đối chiếu ngay</button></div></div>`;
 h=h.replace('<div class="grid g4" style="margin-bottom:16px">',bar+'<div class="grid g4" style="margin-bottom:16px">');
 return h}})();
/* ---------- 6. lãi lỗ: thuế luỹ kế năm tính như số tháng ---------- */
function monthRev(m){const p=S.pnl.find(x=>x.id===m);if(p&&p.rev!=null&&p.rev!=='')return +p.rev||0;try{const sd=sapoDays();return sum(Object.keys(sd).filter(d=>d.startsWith(m)),d=>sd[d].rev)}catch(e){return 0}}
(()=>{const P=PAGES['lai-lo'];if(!P)return;const R=P.render;P.render=a=>{const h=R(a),y=(typeof cMonth==='string'?cMonth:ym(Date.now())).slice(0,4),cm=(typeof cMonth==='string'?cMonth:ym(Date.now()));let t=0;
 for(let i=1;i<=12;i++){const m=y+'-'+pad(i);if(m>cm)break;t+=monthRev(m)}const tax=t*(S.settings.taxRate||0)/100;
 return h.replace(/(Lũy kế năm \d{4}<\/td><td class="right num">)[^<]*/,`$1${vnd(tax)} <span class="small mute">(DT ${vnd(t)})</span>`)}})();

/* ---------- 7. vận hành: quét đóng gói / bàn giao, khiếu nại ĐVVC ---------- */
let _ac=null;beep=function(ok){try{_ac=_ac||new (window.AudioContext||window.webkitAudioContext)();if(_ac.state==='suspended')_ac.resume();const o=_ac.createOscillator(),g=_ac.createGain();o.frequency.value=ok?880:220;g.gain.value=.15;o.connect(g);g.connect(_ac.destination);o.start();o.stop(_ac.currentTime+(ok?.12:.4))}catch(e){}};
(()=>{const o=F.scan;F.scan=(d,f)=>{const code=String(d.c||'').trim();const or=code&&findOrder(code);
 if(or&&scMode==='hand'&&ost(or)!=='huy'){const k=S.kv.find(x=>x.id===or.c);
  if(k&&k.handAt){f.reset();toast(`${or.c} đã bàn giao lúc ${fdt(k.handAt)} – quét trùng, không ghi lại`,true);beep(false);scLast=code;return rerender()}
  if(!k||!k.packAt){if(!confirm(`Đơn ${or.c} CHƯA quét đóng gói. Vẫn bàn giao?`)){f.reset();beep(false);return}}}
 return o(d,f)}})();
(()=>{const o=A.sc_pack;A.sc_pack=e=>{const or=findOrder(e.dataset.v);if(or&&ost(or)==='huy'){toast('Đơn '+or.c+' ĐÃ HUỶ – không đóng gói',true);beep(false);return}
 const k=or&&S.kv.find(x=>x.id===or.c);if(k&&k.packAt&&!confirm(`${or.c} đã đóng gói lúc ${fdt(k.packAt)}. Ghi lại?`))return;return o(e)}})();
A.ob_pack=()=>{const L=selOrders(),bad=L.filter(o=>ost(o)==='huy'),done=L.filter(o=>ost(o)!=='huy'&&S.kv.find(x=>x.id===o.c&&x.packAt)),ok=L.filter(o=>!bad.includes(o)&&!done.includes(o));
 if(!ok.length)return toast(bad.length?'Các đơn chọn đã huỷ hoặc đã đóng gói':'Các đơn chọn đã đóng gói rồi',true);
 if((bad.length||done.length)&&!confirm(`Bỏ qua ${bad.length} đơn huỷ, ${done.length} đơn đã đóng gói. Đánh dấu ${ok.length} đơn còn lại?`))return;
 ok.forEach(o=>kvSet(o.c,{packAt:Date.now(),packBy:authUid,carrier:carr(o),date:today()}));oSel={};refresh();toast('Đã đánh dấu đóng gói '+ok.length+' đơn')};
A.ob_hand=()=>{const L=selOrders(),bad=L.filter(o=>ost(o)==='huy'),done=L.filter(o=>S.kv.find(x=>x.id===o.c&&x.handAt)),np=L.filter(o=>!bad.includes(o)&&!done.includes(o)&&!S.kv.find(x=>x.id===o.c&&x.packAt)),ok=L.filter(o=>!bad.includes(o)&&!done.includes(o));
 if(!ok.length)return toast('Không còn đơn nào để bàn giao (đã huỷ / đã bàn giao)',true);
 if(!confirm(`Bàn giao ${ok.length} đơn?${bad.length?`\n• Bỏ qua ${bad.length} đơn đã huỷ`:''}${done.length?`\n• Bỏ qua ${done.length} đơn đã bàn giao`:''}${np.length?`\n• ${np.length} đơn CHƯA quét đóng gói`:''}`))return;
 ok.forEach(o=>kvSet(o.c,{handAt:Date.now(),handBy:authUid,carrier:carr(o),date:today()}));oSel={};refresh();toast('Đã đánh dấu bàn giao '+ok.length+' đơn')};
/* khiếu nại ĐVVC: là phiếu theo dõi – phải gửi trên sàn, nhập mã ticket, hẹn kiểm tra lại */
(()=>{const K=KINDS.ship;if(!K.f.some(f=>f[0]==='follow'))K.f.splice(K.f.findIndex(f=>f[0]==='note'),0,['follow','Hẹn kiểm tra lại','date']);K.t='Phiếu khiếu nại ĐVVC';
 const o=mkEdit;mkEdit=function(k,id,pre){o(k,id,pre);if(k!=='ship')return;const ok=onOk;
  const box=document.querySelector('#mform');if(box)box.insertAdjacentHTML('afterbegin',`<div class="note" style="margin-bottom:10px">Đây là <b>phiếu theo dõi</b> trong app – app không tự gửi khiếu nại. Gửi trên kênh người bán (<a href="https://banhang.shopee.vn/" target="_blank" rel="noopener">Shopee</a> · <a href="https://seller-vn.tiktok.com/" target="_blank" rel="noopener">TikTok Shop</a>) hoặc hotline ĐVVC, rồi dán <b>mã ticket</b> vào đây.</div>`);
  onOk=(d,f)=>{if(['Đã gửi hối giao','Đang chờ ĐVVC','Được bồi hoàn','Từ chối'].includes(d.status)&&!String(d.ticket||'').trim())return toast('Nhập mã ticket sàn / ĐVVC trước khi chuyển sang "'+d.status+'"',true);
   if(['Đã gửi hối giao','Đang chờ ĐVVC'].includes(d.status)&&!d.follow)f.querySelector('[name=follow]').value=d.follow=ymd(Date.now()+2*864e5);ok(d,f)}}})();
function shipFollow(){return S.cs.filter(x=>x.kind==='ship'&&!['Đã giao xong','Được bồi hoàn','Từ chối'].includes(x.status)&&x.follow&&x.follow<=today())}

/* ---------- 8. hỏi lại trước khi xoá; xoá PO xử lý dữ liệu gắn kèm ---------- */
const askDel=(name,what)=>{const o=A[name];if(!o)return;A[name]=e=>{if(!confirm('Xoá '+what+'? Bản ghi chuyển vào Thùng rác, quản trị khôi phục được trong 30 ngày.'))return;o(e)}};
[['pdel','sản phẩm (SKU) này'],['it_del','dòng hàng này khỏi PO'],['rma_del','phiếu hoàn này'],['war_del','phiếu bảo hành này'],['task_del','việc này'],['tpl_del','việc định kỳ này'],['st_del','dòng đối soát này'],['ts_del','công này'],['u_rm','nhân sự này']].forEach(([n,w])=>askDel(n,w));
(()=>{const o=A.mk_del;A.mk_del=e=>{const K=KINDS[e.dataset.k];if(K.col==='cs'&&!isAdmin())return toast('Chỉ quản trị được xoá mục chăm sóc khách hàng',true);if(!confirm('Xoá '+K.t.toLowerCase()+' này?'))return;o(e)}})();
A.po_del=e=>{const o=S.orders.find(x=>x.id===e.dataset.id);if(!o)return;const F_=S.fund.filter(f=>f.orderId===o.id&&!f.void),C=S.claims.filter(c=>c.poId===o.id),P=payList().filter(p=>p.po===o.id&&p.status!=='Huỷ');
 modal('Xoá PO '+o.code,`<p>Xoá PO này? Bản ghi chuyển vào Thùng rác.</p>${F_.length||C.length||P.length?`<div class="note warn">Đang gắn với: ${F_.length?F_.length+' giao dịch quỹ tệ ('+cny(sum(F_,f=>f.cny))+') – sẽ được huỷ (hoàn số tiền về quỹ); ':''}${P.length?P.length+' yêu cầu thanh toán – sẽ chuyển Huỷ; ':''}${C.length?C.length+' khiếu nại xưởng – sẽ xoá':''}</div>`:''}<label>Lý do<input name="r" required></label>`,d=>{
  F_.forEach(f=>{f.void=true;f.voidCny=f.cny;f.cny=0;f.voidR='Xoá PO '+o.code+': '+d.r;f.voidBy=authUid;f.voidAt=Date.now()});P.forEach(p=>{p.status='Huỷ';p.cancelR='Xoá PO: '+d.r;p.funded=false});
  S.claims=S.claims.filter(c=>c.poId!==o.id);S.orders=S.orders.filter(x=>x.id!==o.id);closeModal();refresh();go('po');toast('Đã xoá '+o.code)},'Xoá PO',{danger:true})};

/* ---------- 9. lỗi nhỏ ---------- */
/* cài đặt: xoá được kho, giữ cấu hình Sapo khác */
(()=>{const o=F.settings;F.settings=(d,f)=>{const keep=Object.assign({},S.settings.sapo||{}),dels=[];S.settings.wh.forEach((w,i)=>{if(d['wn'+i]==='')dels.push(w.id)});o(d,f);
 S.settings.sapo=Object.assign(keep,S.settings.sapo);if(dels.length){S.settings.wh=S.settings.wh.filter(w=>!dels.includes(w.id));if(!S.settings.wh.length)S.settings.wh=defaults().wh.slice(0,1)}
 if(d.buyer!=null)S.settings.buyer=d.buyer;refresh()}})();
(()=>{const P=PAGES['cai-dat'],R=P.render;P.render=a=>R(a).replace('placeholder="coobestore">',`placeholder="coobestore">`).replace('<div class="card"><h3>Kho Trung Quốc</h3>',`<div class="card"><h3>Người phụ trách</h3><label>Người mua hàng Trung Quốc (nhận yêu cầu thanh toán, đơn nhập)<select name="buyer"><option value="">— Theo vai trò Người mua —</option>${staffList().filter(u=>['mua','admin'].includes(u.role)).map(u=>`<option value="${u.id}" ${S.settings.buyer===u.id?'selected':''}>${esc(u.name)}</option>`).join('')}</select></label>
 <p class="small mute">Tên hiển thị ở menu (Hàng cần mua, Thanh toán…) theo người này. Đổi người mua chỉ cần đổi ở đây.</p>
 <h3 style="margin-top:14px">Sao lưu dữ liệu</h3><p class="small">Tải toàn bộ dữ liệu app về máy (JSON). Nên làm mỗi tuần.${S.settings.backupAt?' Lần gần nhất: '+fdt(S.settings.backupAt)+'.':''}</p><button type="button" class="btn s" data-act="backup">Tải bản sao lưu</button></div><div class="card"><h3>Kho Trung Quốc</h3><p class="small mute">Xoá trống tên kho rồi bấm Lưu để xoá kho.</p>`)})();
const buyerName=()=>{const u=S.settings.buyer&&userOf(S.settings.buyer)||staffList().find(u=>u.role==='mua');return u?String(u.name||'').trim().split(' ').pop():'người mua'};
(()=>{const o=navHTML;navHTML=function(){const h=o(),b=buyerName();return b==='Huyền'?h:h.replace(/Huyền/g,esc(b))}})();
/* thông báo cho người mua: gửi đúng người phụ trách nếu đã chọn */
(()=>{const o=notify;notify=function(userId,text,g){if(userId==='role:mua'&&S.settings.buyer&&userOf(S.settings.buyer)&&!userOf(S.settings.buyer).locked)userId=S.settings.buyer;return o(userId,text,g)}})();
/* nhập "Link HDSD" / "Ngưỡng CIR" chỉ quản trị lưu được */
(()=>{['cslinks','cirmax'].forEach(k=>{const o=F[k];if(o)F[k]=(d,f)=>{if(!isAdmin())return toast('Chỉ quản trị lưu được mục này',true);o(d,f)}})})();
/* ca làm qua nửa đêm: hiện nút kết thúc ca đang mở từ hôm qua */
(()=>{const P=PAGES['tong-quan'];if(!P)return;const R=P.render;P.render=a=>{let h=R(a);const op=S.ts.find(x=>x.userId===authUid&&!x.out&&x.date&&x.date<today()&&x.date>=ymd(Date.now()-2*864e5));
 if(op&&!h.includes('data-act="ts_out"'))h=h.replace(/<button class="btn p" data-act="ts_in">[\s\S]*?<\/button>/,`<span class="small mute">Ca từ ${fd(op.date)} lúc ${op.in}</span><button class="btn a" data-act="ts_out" data-id="${op.id}">${svg('clock')}Kết thúc ca</button>`);
 const sf=shipFollow();if(sf.length&&['admin','kho'].includes(role()))h=h.replace('<div class="grid g4"',`<a class="card warn" href="#cskh~ship" style="display:block;margin-bottom:14px;text-decoration:none"><b>${sf.length} phiếu khiếu nại ĐVVC đến hạn kiểm tra lại</b> – mở danh sách ›</a><div class="grid g4"`);return h}})();
/* việc định kỳ: mã cố định theo kỳ → 2 tab không tạo trùng */
genTasks=function(){if(!S.tpls.length)return 0;const t0=today(),d=new Date(),wk=d.getDay();let n=0;
 S.tpls.filter(t=>t.on&&t.rec).forEach(t=>{const key=t.rec==='d'?t0:t.rec==='w'?ymd(Date.now()-((wk+6)%7)*864e5):t0.slice(0,7);if(t.last===key)return;const id='g_'+t.id+'_'+key;
  if(S.tasks.some(x=>x.id===id||(x.tpl===t.id&&x.period===key))){t.last=key;return}
  S.tasks.push({id,title:t.title,group:t.group,assignee:t.assignee||staffList().find(u=>u.role===t.role)?.id||'',due:t.rec==='d'?t0:t.rec==='w'?ymd(Date.now()+((7-wk)%7)*864e5):ymd(new Date(d.getFullYear(),d.getMonth()+1,0)),status:'todo',created:Date.now(),by:'auto',tpl:t.id,period:key});t.last=key;n++});return n};
/* bảng Giao việc trên điện thoại: chuyển cột bằng ô chọn */
(()=>{const o=taskCard;taskCard=function(t){const h=o(t);if(!(location.hash||'').startsWith('#viec'))return h;return h.replace(/<\/div>$/,`<select class="tmove" data-act="tmove" data-id="${esc(t.id)}" aria-label="Chuyển cột">${TCOL.map(([k,l])=>`<option value="${k}" ${t.status===k?'selected':''}>${l}</option>`).join('')}</select></div>`)}})();
A.ch_tmove=e=>setTask(e.dataset.id,e.value);
/* thông báo cũ hơn 45 ngày được dọn (quản trị, mỗi ngày 1 lần) */
async function cleanNotifs(){if(roleNow!=='admin'||local.nclean===today())return;local.nclean=today();saveLocal();
 try{const s=await DB.collection('notifs').where('t','<',Date.now()-45*864e5).limit(400).get();if(s.empty)return;const b=DB.batch();s.docs.forEach(d=>b.delete(d.ref));await b.commit()}catch(e){console.warn(e)}}
/* trùng trừ quỹ cũ (vd PO261218-XRO): báo cho quản trị để huỷ một khoản */
function dupFund(){const m={};S.fund.filter(f=>!f.void&&f.orderId&&f.cny<0&&/^Mua /.test(f.note||'')).forEach(f=>(m[f.orderId]=m[f.orderId]||[]).push(f));return Object.values(m).filter(a=>a.length>1)}
(()=>{const P=PAGES['quy-te'],R=P.render;P.render=a=>{let h=R(a);const D=isAdmin()?dupFund():[];
 if(D.length)h=h.replace('<div class="card" style="margin-bottom:14px"><div class="row"><b class="grow">Đối chiếu',`<div class="card warn" style="margin-bottom:14px"><b>Phát hiện ${D.length} PO bị trừ quỹ 2 lần</b>${D.map(a=>{const o=S.orders.find(x=>x.id===a[0].orderId);return `<div class="row" style="padding:6px 0;border-top:1px solid var(--line)"><span class="grow">${o?esc(o.code):'PO'} · ${a.map(f=>cny(f.cny)+' lúc '+fdt(f.t)).join(' và ')}</span><button class="btn s d" data-act="fund_void" data-id="${a[a.length-1].id}">Huỷ khoản ghi sau</button></div>`}).join('')}</div><div class="card" style="margin-bottom:14px"><div class="row"><b class="grow">Đối chiếu`);
 return h}})();

/* ---------- 10. nhật ký thay đổi & thùng rác (quản trị) ---------- */
let auL=[],auQ={c:''};
page('nhat-ky',{t:'Nhật ký thay đổi',icon:'file',group:'Quản trị',roles:['admin'],render(){
 return head('Nhật ký thay đổi','Quản trị · ai sửa gì, lúc nào',`<select data-act="auc" style="width:auto"><option value="">Mọi dữ liệu</option>${[['fund','Quỹ tệ'],['orders','Đơn nhập'],['cash','Sổ quỹ'],['luong','Lương'],['users','Nhân sự'],['mk','Yêu cầu thanh toán'],['settle','Đối soát'],['pnl','Lãi lỗ']].map(([k,l])=>`<option value="${k}" ${auQ.c===k?'selected':''}>${l}</option>`).join('')}</select><button class="btn" data-act="au_load">Tải lại</button>`)+
 `<div class="card" style="padding:4px 10px">${auL.length?`<table class="stack"><thead><tr><th>Lúc</th><th>Người</th><th>Dữ liệu</th><th>Thay đổi</th></tr></thead><tbody>${auL.map(a=>`<tr><td>${fdt(a.t)}</td><td>${esc(uname(a.by))}</td><td><b>${esc(a.op)}</b> ${esc(a.c)} <span class="small mute">${esc(a.doc)}</span></td><td class="auditv">${Object.entries(a.ch||{}).map(([k,[x,y]])=>`<div><b>${esc(k)}</b>: ${esc(x??'—')} → ${esc(y??'—')}</div>`).join('')}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">Bấm "Tải lại" để xem 200 thay đổi gần nhất.</div>'}</div>`},after(){if(!auL.length&&!window._auLoading)A.au_load()}});
A.ch_auc=e=>{auQ.c=e.value;A.au_load()};
A.au_load=async()=>{window._auLoading=1;try{let q=DB.collection('audit');if(auQ.c)q=q.where('c','==',auQ.c);const s=await q.orderBy('t','desc').limit(200).get();auL=s.docs.map(d=>clean(d.data()))}catch(e){try{const s=await DB.collection('audit').orderBy('t','desc').limit(300).get();auL=s.docs.map(d=>clean(d.data())).filter(a=>!auQ.c||a.c===auQ.c)}catch(e2){toast('Không tải được nhật ký: '+fbErr(e2),true)}}window._auLoading=0;rerender()};
let trL=null;
page('thung-rac',{t:'Thùng rác',icon:'file',group:'Quản trị',roles:['admin'],render(){
 return head('Thùng rác','Quản trị · bản ghi bị xoá trong 30 ngày','<button class="btn" data-act="tr_load">Tải lại</button>')+`<div class="card" style="padding:4px 10px">${trL&&trL.length?`<table class="stack"><thead><tr><th>Xoá lúc</th><th>Người xoá</th><th>Loại</th><th>Nội dung</th><th></th></tr></thead><tbody>${trL.map(x=>{let d={};try{d=JSON.parse(x.data)}catch(e){}return `<tr><td>${fdt(x.t)}</td><td>${esc(uname(x.by))}</td><td>${esc(x.c)}</td><td class="small">${esc(d.title||d.name||d.code||d.note||d.sku||x.doc)}</td><td><button class="btn s" data-act="tr_back" data-id="${esc(x.id)}">Khôi phục</button></td></tr>`}).join('')}</tbody></table>`:'<div class="empty">'+(trL?'Thùng rác trống.':'Đang tải…')+'</div>'}</div>`},after(){if(!trL)A.tr_load()}});
A.tr_load=async()=>{try{const s=await DB.collection('trash').orderBy('t','desc').limit(300).get();trL=s.docs.map(d=>d.data());
 const old=trL.filter(x=>x.t<Date.now()-30*864e5);if(old.length){const b=DB.batch();old.slice(0,400).forEach(x=>b.delete(DB.doc('trash/'+x.id)));b.commit().catch(()=>{});trL=trL.filter(x=>!old.includes(x))}}catch(e){trL=[];toast('Không tải được thùng rác: '+fbErr(e),true)}rerender()};
A.tr_back=async e=>{const x=(trL||[]).find(y=>y.id===e.dataset.id);if(!x)return;let d;try{d=clean(JSON.parse(x.data))}catch(er){return toast('Bản ghi hỏng',true)}
 if(!S[x.c])return toast('Không khôi phục được loại này',true);if(S[x.c].some(y=>y.id===d.id))return toast('Bản ghi đã tồn tại',true);S[x.c].push(d);refresh();
 try{await DB.doc('trash/'+x.id).delete()}catch(er){}trL=trL.filter(y=>y!==x);rerender();toast('Đã khôi phục')};
A.backup=async()=>{toast('Đang chuẩn bị bản sao lưu…');const out={at:new Date().toISOString(),settings:S.settings};for(const c of COLS)if(c!=='sp')out[c]=S[c];
 try{const s=await DB.collection('fund').get();out.fund=s.docs.map(d=>d.data())}catch(e){}
 const url=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='coobe-sao-luu-'+today()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
 S.settings.backupAt=Date.now();save();toast('Đã tải bản sao lưu')};
(()=>{const g=NAV.find(x=>x[0]==='Quản trị'||x[2]==='cai-dat');const i=NAV.findIndex(x=>x[2]==='cai-dat'||(x[3]&&x[3].some(y=>y[1]==='cai-dat')));
 if(i>=0&&NAV[i][3])NAV[i][3].push(['Nhật ký thay đổi','nhat-ky'],['Thùng rác','thung-rac']);else NAV.push(['Nhật ký thay đổi','file','nhat-ky'],['Thùng rác','file','thung-rac'])})();

/* ---------- 11. ghi Sapo theo ngày: chỉ ghi gói thay đổi ---------- */
putDS=function(store,ds,rows,at){const old=S.sp.filter(d=>d.store===store&&d.ds===ds),om={};old.forEach(d=>om[d.id]=d);const nu=[];
 if(ds==='orders'){const g={};rows.forEach(r=>{const day=String(r[3]||'').slice(0,10)||'x';(g[day]=g[day]||[]).push(r)});
  Object.keys(g).sort().forEach(day=>{const i=day==='x'?0:Math.floor(Date.parse(day)/864e5);const id=`${store}__orders__${day}`,j=JSON.stringify(g[day]);nu.push(om[id]&&om[id].j===j?om[id]:{id,store,ds,i,n:1,at,j})})}
 else{const size=CHUNK[ds]||5000;for(let k=0,i=0;k<Math.max(1,rows.length);k+=size,i++){const id=`${store}__${ds}__${i}`,j=JSON.stringify(rows.slice(k,k+size));nu.push(om[id]&&om[id].j===j?om[id]:{id,store,ds,i,n:0,at,j})}nu.forEach(d=>d.n=nu.length)}
 S.sp=S.sp.filter(d=>!(d.store===store&&d.ds===ds)).concat(nu)};

/* ---------- 12. định kỳ ---------- */
setInterval(()=>{try{lockOldAdmins();cleanNotifs()}catch(e){}},15000);
/* chữ "Khiếu nại vận chuyển" → "Tạo phiếu khiếu nại" (app không tự gửi khiếu nại) */
(()=>{const o=modal;modal=function(t,body,ok,okT,opt){if(typeof opt==='object'&&opt&&typeof opt.extra==='string'){opt.extra=opt.extra.replace(/>Khiếu nại vận chuyển</g,'>Tạo phiếu khiếu nại ĐVVC<');if(!isAdmin())opt.extra=opt.extra.replace(/<button[^>]*data-act="mk_del" data-k="(review|ship)"[^>]*>[^<]*<\/button>/g,'')}return o(t,body,ok,okT,opt)}})();
Object.keys(PAGES).forEach(k=>{const P=PAGES[k],R=P.render;if(typeof R!=='function')return;P.render=a=>{const h=R(a);return typeof h==='string'?h.replace(/>Khiếu nại vận chuyển</g,'>Tạo phiếu khiếu nại ĐVVC<').replace(/Khiếu nại ĐVVC: /g,'Phiếu khiếu nại: ').replace(/onclick="event\.stopPropagation\(\)"/g,'data-stop="1"'):h}});
/* thay cho onclick nội tuyến (bị chặn bởi CSP): vùng data-stop không kích hoạt hàng chứa nó */
document.addEventListener('click',ev=>{const st=ev.target.closest&&ev.target.closest('[data-stop]');if(!st)return;ev.stopPropagation();
 const e=ev.target.closest('[data-act]');if(e&&st.contains(e)&&A[e.dataset.act]&&!/INPUT|SELECT|TEXTAREA/.test(e.tagName)){ev.preventDefault();A[e.dataset.act](e,ev)}},true);
