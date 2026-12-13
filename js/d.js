function compModal(orderId){const os=S.orders.filter(o=>o.userId===me().id&&o.status>=4&&o.status<=10);
 modal('Tạo khiếu nại',`<label>Đơn hàng<select name="o">${os.map(o=>`<option value="${o.id}" ${o.id===orderId?'selected':''}>${o.code} – ${esc(o.shop)}</option>`).join('')}</select></label><label>Loại khiếu nại<select name="type">${['Thiếu hàng','Sai mẫu / sai phân loại','Hàng hỏng, vỡ','Chậm giao','Sai phí','Khác'].map(x=>`<option>${x}</option>`).join('')}</select></label><label>Mô tả chi tiết<textarea name="desc" required rows="3"></textarea></label><label>Số tiền đề nghị bồi hoàn (đ)<input name="amount" type="number" min="0" step="1000" value="0"></label><label>Ảnh minh chứng<input type="file" accept="image/*" data-act="img"></label>`,f=>{const o=S.orders.find(x=>x.id===f.o);
  S.complaints.push({id:uid(),userId:me().id,orderId:o.id,type:f.type,desc:f.desc,amount:+f.amount||0,img:pendingImg,status:'Mới',t:Date.now(),prev:o.status});pendingImg='';
  if(o.status>=10)setStatus(o,12,'Khách gửi khiếu nại: '+f.type);closeModal();toast('Đã gửi khiếu nại');go('khieu-nai')},'Gửi khiếu nại')}
function resizeImg(file){return new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,320/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.8))};im.onerror=()=>res('');im.src=r.result};r.onerror=()=>res('');r.readAsDataURL(file)})}

const A={
 ltab:e=>{loginTab=e.dataset.v;route()},
 menu:()=>$('#shell').classList.toggle('open'),
 theme:()=>{const r=document.documentElement,d=r.dataset.theme==='dark'||(!r.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);r.dataset.theme=d?'light':'dark';local.theme=r.dataset.theme;save()},
 logout:()=>{step=1;closeModal();location.hash='';AUTH.signOut()},
 bell:()=>{const d=$('#drop');if(d.innerHTML){d.innerHTML='';return}const u=me(),ns=S.notifs.filter(myN).sort((a,b)=>b.t-a.t).slice(0,30);
  d.innerHTML=`<div class="drop"><div class="row" style="padding:10px 14px;border-bottom:1px solid var(--line)"><b class="grow">Thông báo</b><button class="btn s" data-act="readall">Đánh dấu đã đọc</button></div>${ns.map(n=>`<a href="#${esc(n.go||'')}" class="${n.read?'':'u'}" data-act="readn" data-id="${n.id}">${esc(n.text)}<div class="small mute">${fdt(n.t)}</div></a>`).join('')||'<div class="empty">Chưa có thông báo</div>'}</div>`},
 readall:()=>{S.notifs.forEach(n=>{if(myN(n))n.read=true});refresh()},
 readn:e=>{const n=S.notifs.find(x=>x.id===e.dataset.id);if(n)n.read=true;$('#drop').innerHTML='';go(n&&n.go||home())},
 mclose:()=>closeModal(),'mclose-bg':(e,ev)=>{if(ev.target===e)closeModal()},
 rate:e=>{me().rating=+e.dataset.v;refresh();toast('Cảm ơn bạn đã đánh giá!')},
 kw:e=>{const i=document.querySelector('[data-form=search] [name=q]');i.value=e.dataset.v;i.focus()},
 sel:e=>{const i=S.cart.find(c=>c.id===e.dataset.id);i.sel=e.checked;refresh()},
 selshop:e=>{S.cart.filter(c=>c.site+'|'+c.shop===e.dataset.k&&c.userId===me().id).forEach(c=>c.sel=e.checked);refresh()},
 selall:()=>{const m=S.cart.filter(c=>c.userId===me().id),all=m.every(c=>c.sel);m.forEach(c=>c.sel=!all);refresh()},
 svc:e=>{svcOf(e.dataset.k)[e.dataset.v]=e.checked;refresh()},
 delitem:e=>{S.cart=S.cart.filter(c=>c.id!==e.dataset.id);refresh();toast('Đã xoá sản phẩm')},
 delshop:e=>modal('Xoá shop khỏi giỏ',`<p>Xoá toàn bộ sản phẩm của shop này?</p>`,()=>{S.cart=S.cart.filter(c=>!(c.site+'|'+c.shop===e.dataset.k&&c.userId===me().id));closeModal();refresh()},'Xoá',true),
 order1:e=>{ckKeys=[e.dataset.k];step=2;refresh();window.scrollTo(0,0)},
 orderall:()=>{ckKeys=cartGroups().filter(g=>g.items.some(i=>i.sel)).map(g=>g.k);step=2;refresh();window.scrollTo(0,0)},
 step:e=>{step=+e.dataset.v;if(step===1)ckKeys=[];refresh();window.scrollTo(0,0)},
 pickaddr:e=>{ckAddr=e.dataset.id;refresh()},
 place:e=>placeOrders(e.dataset.v==='1'),
 addaddr:()=>addrModal(),editaddr:e=>addrModal(S.addr.find(a=>a.id===e.dataset.id)),
 defaddr:e=>{S.addr.filter(a=>a.userId===me().id).forEach(a=>a.def=a.id===e.dataset.id);refresh()},
 deladdr:e=>modal('Xoá địa chỉ','<p>Bạn chắc chắn muốn xoá địa chỉ này?</p>',()=>{S.addr=S.addr.filter(a=>a.id!==e.dataset.id);closeModal();refresh()},'Xoá',true),
 otab:e=>{oTab=+e.dataset.v;const t=isStaff()?'admin-don':'don-hang';if(location.hash==='#'+t)refresh();else go(t)},
 oclear:()=>{oF={q:'',site:'',svc:'',from:'',to:''};refresh()},
 paydep:e=>payDeposit(e.dataset.id),cancel:e=>cancelOrder(e.dataset.id),
 reorder:e=>{const o=S.orders.find(x=>x.id===e.dataset.id);o.items.forEach(i=>S.cart.push({id:uid(),userId:me().id,site:o.site,shop:o.shop,title:i.title,variant:i.variant,price:i.price,qty:i.qty,img:i.img||'',link:i.link||'',note:'',sel:true}));save();toast('Đã thêm lại vào giỏ');if(!isAdmin())go('gio-hang')},
 newcomp:e=>compModal(e.dataset.id),
 dvsel:e=>{if(e.checked)dvSel.push(e.dataset.id);else dvSel=dvSel.filter(x=>x!==e.dataset.id);refresh()},
 wtab:e=>{wTab=e.dataset.v;refresh()},
 copy:async e=>{try{await navigator.clipboard.writeText(e.dataset.v);toast('Đã sao chép')}catch(x){toast('Trình duyệt chặn sao chép, hãy chép thủ công',true)}},
 deposit:()=>{const u=me(),B=S.settings.bank,code='COOBE '+u.user.toUpperCase();modal('Nạp tiền vào ví',`<div class="bank" style="margin-bottom:12px"><div><span class="mute">Ngân hàng</span><b>${esc(B.name)}</b></div><div><span class="mute">Số tài khoản</span><b>${esc(B.acc)}</b></div><div><span class="mute">Chủ tài khoản</span><b>${esc(B.holder)}</b></div><div><span class="mute">Nội dung chuyển khoản</span><b>${esc(code)}</b></div></div><label>Số tiền đã chuyển (đ)<input name="a" type="number" min="10000" step="1000" required></label><p class="small mute">Sau khi chuyển khoản, gửi yêu cầu để kế toán đối soát và cộng tiền.</p>`,f=>{S.reqs.push({id:uid(),userId:u.id,type:'nap',amount:+f.a,status:'cho',code,t:Date.now()});closeModal();refresh();toast('Đã gửi yêu cầu nạp tiền')},'Gửi yêu cầu')},
 withdraw:()=>{const u=me();modal('Rút tiền',`<p>Số dư khả dụng: <b>${vnd(u.balance)}</b></p><label>Số tiền (đ)<input name="a" type="number" min="10000" max="${u.balance}" step="1000" required></label><label>Ngân hàng, số tài khoản, chủ tài khoản<input name="b" required placeholder="VD: Techcombank – … – NGUYEN VAN A"></label>`,f=>{if(+f.a>u.balance){toast('Vượt quá số dư',true);return}S.reqs.push({id:uid(),userId:u.id,type:'rut',amount:+f.a,status:'cho',bank:f.b,t:Date.now()});closeModal();refresh();toast('Đã gửi yêu cầu rút tiền')},'Gửi yêu cầu')},
 exporttx:()=>{const tx=S.txns.filter(t=>t.userId===me().id);saveFile('giao-dich-vi.csv',csv([['Thời gian','Loại','Nội dung','Số tiền','Số dư sau'],...tx.map(t=>[fdt(t.t),t.type,t.note,t.amount,t.bal])]),'text/csv')},
 exportorders:()=>{const l=filterOrders(myOrders()).filter(o=>oTab<0||o.status===oTab);saveFile('don-hang.csv',csv([['Mã đơn','Khách','Website','Shop','Ngày tạo','Trạng thái','Số SP','Tiền hàng','Phí mua','Tổng','Đã trả','Còn lại','Mã vận đơn','Cân nặng'],...l.map(o=>{const f=fees(o,userOf(o.userId));return [o.code,userOf(o.userId)?.name,o.site,o.shop,fdt(o.created),ST[o.status],f.qty,Math.round(f.goods),Math.round(f.buy),Math.round(f.total),o.paid,Math.round(Math.max(0,f.total-o.paid)),o.tracking,o.weight]})]),'text/csv')},
 exportcart:()=>{const c=S.cart.filter(x=>x.userId===me().id);saveFile('gio-hang.csv',csv([['Website','Shop','Sản phẩm','Phân loại','Giá ¥','Số lượng','Thành tiền đ','Link'],...c.map(i=>[i.site,i.shop,i.title,i.variant,i.price,i.qty,Math.round(i.price*i.qty*S.settings.rate),i.link])]),'text/csv')},
 approve:e=>{const r=S.reqs.find(x=>x.id===e.dataset.id),u=userOf(r.userId);if(r.type==='rut'&&u.balance<r.amount){toast('Số dư khách không đủ',true);return}
  modal('Duyệt yêu cầu',`<p>${r.type==='nap'?'Cộng':'Trừ'} <b>${vnd(r.amount)}</b> ${r.type==='nap'?'vào':'từ'} ví của ${esc(u.name)}.</p>`,()=>{txn(u,r.type==='nap'?'Nạp tiền':'Rút tiền',r.type==='nap'?r.amount:-r.amount,r.type==='nap'?'Nạp qua chuyển khoản':'Rút về '+(r.bank||''));r.status='duyet';notify(u.id,`Yêu cầu ${r.type==='nap'?'nạp':'rút'} ${vnd(r.amount)} đã được duyệt`,'vi-tien');closeModal();refresh()},'Duyệt')},
 reject:e=>{const r=S.reqs.find(x=>x.id===e.dataset.id);r.status='tuchoi';notify(r.userId,`Yêu cầu ${r.type==='nap'?'nạp':'rút'} ${vnd(r.amount)} bị từ chối`,'vi-tien');refresh()},
 adjust:e=>{const ks=S.users.filter(u=>u.role==='khach');modal('Điều chỉnh số dư',`<label>Khách hàng<select name="u">${ks.map(u=>`<option value="${u.id}" ${u.id===e.dataset.id?'selected':''}>${esc(u.name)} (@${esc(u.user)}) – ${vnd(u.balance)}</option>`).join('')}</select></label><label>Số tiền (âm để trừ)<input name="a" type="number" step="1000" required></label><label>Lý do<input name="n" required></label>`,f=>{const u=userOf(f.u);txn(u,'Điều chỉnh',+f.a,f.n);notify(u.id,`Số dư được điều chỉnh ${vnd(+f.a)}: ${f.n}`,'vi-tien');closeModal();refresh()},'Lưu')},
 lock:e=>{const u=userOf(e.dataset.id);u.locked=!u.locked;refresh()},
 ship:e=>{const o=S.orders.find(x=>x.id===e.dataset.id);setStatus(o,9,'Hàng đang được giao tới bạn');refresh()},
 done:e=>{const o=S.orders.find(x=>x.id===e.dataset.id),u=userOf(o.userId);setStatus(o,10,'Giao hàng thành công');u.spent=(u.spent||0)+fees(o,u).total;refresh()},
 resolve:e=>{const c=S.complaints.find(x=>x.id===e.dataset.id);modal('Xử lý khiếu nại',`<p>${esc(c.type)}: ${esc(c.desc)}</p><label>Kết quả<select name="s"><option>Đã giải quyết</option><option>Đang xử lý</option><option>Từ chối</option></select></label><label>Hoàn tiền vào ví (đ)<input name="r" type="number" min="0" step="1000" value="${c.amount}"></label><label>Phản hồi cho khách<textarea name="m" rows="2" required></textarea></label>`,f=>{c.status=f.s;c.reply=f.m;const o=S.orders.find(x=>x.id===c.orderId),u=userOf(c.userId);
  if(f.s==='Đã giải quyết'&&+f.r>0){txn(u,'Hoàn tiền',+f.r,'Bồi hoàn khiếu nại đơn '+o.code);c.refund=+f.r}
  if(f.s!=='Đang xử lý'&&o.status===12)setStatus(o,10,'Khiếu nại: '+f.s);notify(u.id,`Khiếu nại đơn ${o.code}: ${f.s}`,'khieu-nai');closeModal();refresh()},'Lưu')},
 stage:e=>{const o=S.orders.find(x=>x.id===e.dataset.id),v=e.dataset.v,f=fees(o,userOf(o.userId)),u=me();
  if(v==='take'){setStatus(o,2,`${u.name} đang mua hàng`);refresh();toast('Đã nhận mua đơn '+o.code);return}
  if(v==='bought')return modal('Đã mua xong '+o.code,`<p class="small">Dự kiến: ${cny(f.goodsCny)} tiền hàng.</p><label>Mã đơn trên 1688 / Taobao<input name="code" required value="${esc(o.buy1688||'')}"></label><div class="grid g2" style="gap:0 12px"><label>Tiền hàng thực trả (¥)<input name="paid" type="number" step="0.01" min="0" required value="${+f.goodsCny.toFixed(2)}"></label><label>Ship nội địa TQ (¥)<input name="ship" type="number" step="0.01" min="0" value="${o.cnShip??0}"></label></div><label>Ghi chú cho khách<input name="note" placeholder="VD: shop hẹn giao trong 2 ngày"></label>`,d=>{
   o.buy1688=d.code;o.actualCny=+d.paid;o.cnShip=+d.ship;const spent=+d.paid+(+d.ship);
   S.fund.push({id:uid(),type:'chi',cny:-spent,rate:o.rate||S.settings.rate,note:'Mua đơn '+o.code,orderId:o.id,t:Date.now(),by:u.id});
   setStatus(o,3,d.note||'Đã đặt mua thành công trên '+o.site.toUpperCase());closeModal();refresh();toast('Đã ghi nhận mua xong, trừ '+cny(spent)+' vào quỹ tệ')},'Xác nhận đã mua');
  if(v==='issue')return modal('Báo vấn đề đơn '+o.code,`<label>Vấn đề<select name="k"><option>Hết hàng</option><option>Shop đổi giá</option><option>Hết phân loại / size</option><option>Link không mở được</option><option>Khác</option></select></label><label>Chi tiết<textarea name="m" rows="3" required></textarea></label>`,d=>{o.msgs.push({from:'staff',text:`[${d.k}] ${d.m}`,t:Date.now()});notify(o.userId,`Đơn ${o.code}: ${d.k} – ${d.m}`,'don-'+o.id);notifyRole('admin',`${u.name} báo ${d.k} ở đơn ${o.code}`,'don-'+o.id);closeModal();refresh();toast('Đã báo cho khách và quản trị')},'Gửi');
  if(v==='sent')return modal('Người bán đã giao '+o.code,`<label>Mã vận đơn nội địa Trung Quốc<input name="t" required value="${esc(o.tracking||'')}"></label>`,d=>{o.tracking=d.t;setStatus(o,4,'Mã vận đơn: '+d.t);closeModal();refresh()},'Lưu');
  if(v==='inwh')return modal('Nhập kho '+o.code,`<label>Kho<select name="wh">${S.settings.wh.map(w=>`<option value="${w.id}" ${o.wh===w.id?'selected':''}>${esc(w.name)}</option>`).join('')}</select></label><label>Cân nặng (kg)<input name="w" type="number" step="0.01" min="0.01" required value="${o.weight??''}"></label><label>Tình trạng hàng<input name="n" placeholder="VD: đủ hàng, nguyên vẹn"></label>`,d=>{o.wh=d.wh;o.weight=+d.w;setStatus(o,5,`${whOf(d.wh).name} · ${d.w} kg${d.n?' · '+d.n:''}`);closeModal();refresh()},'Lưu');
  if(v==='out'){setStatus(o,6,'Đã xuất kho, đang vận chuyển về Việt Nam');refresh()}
 },
 fundin:()=>modal('Chuyển tệ cho người mua',`<div class="grid g2" style="gap:0 12px"><label>Số tệ (¥)<input name="c" type="number" step="0.01" min="0.01" required></label><label>Tỷ giá bạn mua (đ/¥)<input name="r" type="number" required value="${S.settings.rate}"></label></div><label>Ghi chú<input name="n" value="Chuyển quỹ tệ cho người mua"></label>`,d=>{S.fund.push({id:uid(),type:'nap',cny:+d.c,rate:+d.r,note:d.n,t:Date.now(),by:me().id});notifyRole('mua',`Quỹ tệ được cộng ${cny(+d.c)}`,'quy-te');closeModal();refresh()},'Ghi nhận'),
 fundout:()=>modal('Ghi khoản chi từ quỹ tệ',`<label>Số tệ (¥)<input name="c" type="number" step="0.01" min="0.01" required></label><label>Nội dung<input name="n" required placeholder="VD: phí chuyển phát, bao bì"></label>`,d=>{S.fund.push({id:uid(),type:'chi',cny:-d.c,rate:S.settings.rate,note:d.n,t:Date.now(),by:me().id});closeModal();refresh()},'Ghi nhận'),
 exportfund:()=>saveFile('quy-te.csv',csv([['Thời gian','Loại','Nội dung','Số tệ','Tỷ giá','Người ghi'],...S.fund.map(f=>[fdt(f.t),f.cny>0?'Chuyển tệ':'Chi',f.note,f.cny,f.rate,userOf(f.by)?.name])]),'text/csv'),
 newuser:()=>modal('Thêm tài khoản',`<label>Vai trò<select name="role"><option value="mua">Người mua (ở Trung Quốc)</option><option value="khach">Khách hàng</option><option value="admin">Quản trị</option></select></label><label>Họ và tên<input name="name" required></label><div class="grid g2" style="gap:0 12px"><label>Tên đăng nhập<input name="user" required pattern="[A-Za-z0-9_.]{2,}" title="Ít nhất 2 ký tự, chỉ chữ không dấu, số, dấu chấm hoặc gạch dưới"></label><label>Mật khẩu<input name="p" type="password" minlength="6" required></label><label>Email<input name="email" type="email"></label><label>Điện thoại<input name="phone"></label></div>`,d=>authDo(async()=>{const n=await createAccount(d,d.role);S.users.push(n);save();closeModal();rerender();toast('Đã tạo tài khoản '+n.user+' – gửi tên đăng nhập và mật khẩu cho người dùng')}),'Tạo'),
 setrole:e=>{const u=userOf(e.dataset.id);modal('Đổi vai trò '+u.name,`<label>Vai trò<select name="r">${Object.entries(ROLE).map(([k,v])=>`<option value="${k}" ${u.role===k?'selected':''}>${v}</option>`).join('')}</select></label>`,d=>{if(u.id===me().id&&d.r!=='admin'){toast('Không thể tự bỏ quyền quản trị của mình',true);return}u.role=d.r;closeModal();refresh()},'Lưu')},
 addwh:()=>{S.settings.wh.push({id:'w'+uid().slice(-5),name:'Kho mới',addr:'',phone:'',perKg:25000});refresh();toast('Đã thêm kho, hãy điền thông tin rồi bấm Lưu cài đặt')},
 delwh:e=>{const w=S.settings.wh[+e.dataset.v];if(S.orders.some(o=>o.wh===w.id&&o.status<10)){toast('Kho đang có đơn chưa hoàn tất',true);return}S.settings.wh.splice(+e.dataset.v,1);refresh()},
 backup:()=>saveFile('coobeorder-backup.json',JSON.stringify(S,null,1),'application/json'),
};
document.addEventListener('click',ev=>{
 const e=ev.target.closest('[data-act]');
 if(!ev.target.closest('#drop,[data-act=bell]')&&$('#drop'))$('#drop').innerHTML='';
 if(!e)return;if(e.dataset.act==='mclose-bg'){if(ev.target===e)closeModal();return}const f=A[e.dataset.act];if(!f)return;
 if(e.tagName==='INPUT'&&e.type!=='checkbox'&&e.type!=='radio')return;
 if(e.tagName!=='INPUT')ev.preventDefault();f(e,ev);
});
document.addEventListener('change',async ev=>{
 const e=ev.target,a=e.dataset.act;
 if(a==='qty'){const i=S.cart.find(c=>c.id===e.dataset.id);i.qty=Math.max(1,parseInt(e.value)||1);refresh()}
 else if(a==='inote'){const i=S.cart.find(c=>c.id===e.dataset.id);i.note=e.value;save()}
 else if(a==='img'&&e.files[0]){pendingImg=await resizeImg(e.files[0]);toast(pendingImg?'Đã gắn ảnh':'Không đọc được ảnh',!pendingImg)}
 else if(a==='restore'&&e.files[0]){try{const d=JSON.parse(await e.files[0].text());if(!d.settings||!d.users)throw 0;S=d;save();refresh();toast('Đã nhập sao lưu')}catch(x){toast('Tệp sao lưu không hợp lệ',true)}}
});
document.addEventListener('input',ev=>{const e=ev.target,f=e.form;
 if(f&&f.dataset.form==='additem'){const p=+f.price.value||0,q=+f.qty.value||0;$('#est').textContent=vnd(p*q*S.settings.rate);
  if(e.name==='link'){const s=detectSite(e.value);$('#sitehint').textContent=e.value?'Nhận diện: '+(s==='khac'?'Website khác':s.toUpperCase()):''}}
});
document.addEventListener('submit',ev=>{
 ev.preventDefault();const f=ev.target,d=fdata(f);
 if(f.id==='mform'){if(onOk)onOk(d);return}
 const k=f.dataset.form,u=me();
 if(k==='setup'){authDo(async()=>{if(hasSetup){toast('Hệ thống đã được khởi tạo',true);return}const cred=await AUTH.createUserWithEmailAndPassword(emailOf(d.user),d.p);const id=cred.user.uid;
  await DB.doc('users/'+id).set({id,role:'admin',name:d.name,user:d.user.toLowerCase(),email:d.email,phone:d.phone||'',balance:0,spent:0,wh:S.settings.wh[0].id,created:Date.now()});
  await DB.doc('meta/setup').set({at:Date.now(),by:id});await DB.doc('meta/main').set({settings:S.settings});location.hash='admin-cai-dat';toast('Đã khởi tạo. Hãy điền kho Trung Quốc, tỷ giá, ngân hàng.')});return}
 if(k==='login'){authDo(async()=>{await AUTH.signInWithEmailAndPassword(emailOf(d.u),d.p);location.hash=''})}
 else if(k==='register'){authDo(async()=>{const cred=await AUTH.createUserWithEmailAndPassword(emailOf(d.user),d.p);const id=cred.user.uid;
  await DB.doc('users/'+id).set({id,role:'khach',name:d.name,user:d.user.toLowerCase(),email:d.email,phone:d.phone,balance:0,spent:0,wh:d.wh,created:Date.now()});
  await DB.doc('notifs/'+uid()).set({id:uid(),userId:id,text:'Chào mừng bạn đến với CoobeOrder! Xem hướng dẫn đặt hàng.',t:Date.now(),read:false,go:'huong-dan'}).catch(()=>{});location.hash='dashboard'})}
 else if(k==='search'){const s=ev.submitter?.value||'taobao',q=encodeURIComponent(d.q);const url={taobao:'https://s.taobao.com/search?q=',['1688']:'https://s.1688.com/selloffer/offer_search.htm?keywords=',tmall:'https://list.tmall.com/search_product.htm?q='}[s]+q;
  $('#slinks').innerHTML=`<div class="bank"><div><span>Mở kết quả tìm kiếm "${esc(d.q)}" trên ${s.toUpperCase()}</span><a class="btn s a" href="${esc(url)}" target="_blank" rel="noopener">Mở ${s.toUpperCase()} ↗</a></div></div>`}
 else if(k==='additem'){S.cart.push({id:uid(),userId:u.id,site:detectSite(d.link),shop:d.shop,title:d.title,variant:d.variant,price:+d.price,qty:+d.qty,img:pendingImg,link:d.link,note:d.note,sel:true});pendingImg='';save();toast('Đã thêm vào giỏ hàng');f.reset();$('#est').textContent='0đ';$('#sitehint').textContent='';refresh()}
 else if(k==='extpaste'){importExt(d.x)}
 else if(k==='bulk'){let n=0,bad=0;d.b.split('\n').map(l=>l.trim()).filter(Boolean).forEach(l=>{const p=l.split('|').map(x=>x.trim());if(p.length<6||!(+p[4]>0)){bad++;return}S.cart.push({id:uid(),userId:u.id,site:detectSite(p[0]),link:p[0],title:p[1],shop:p[2]||'Shop',variant:p[3],price:+p[4],qty:Math.max(1,parseInt(p[5])||1),img:'',note:'',sel:true});n++});
  save();toast(`Đã thêm ${n} sản phẩm${bad?`, bỏ qua ${bad} dòng sai mẫu`:''}`,!n);if(n)refresh()}
 else if(k==='ofilter'){oF={...oF,...d};refresh()}
 else if(k==='msg'){const o=S.orders.find(x=>x.id===f.dataset.id);o.msgs.push({from:isStaff()?'staff':'khach',text:d.t,t:Date.now()});if(isStaff())notify(o.userId,`CSKH nhắn về đơn ${o.code}: ${d.t}`,'don-'+o.id);else {notifyRole('admin',`Khách nhắn về đơn ${o.code}: ${d.t}`,'don-'+o.id);notifyRole('mua',`Khách nhắn về đơn ${o.code}: ${d.t}`,'don-'+o.id)}refresh()}
 else if(k==='aorder'){const o=S.orders.find(x=>x.id===f.dataset.id),s=+d.status,old=o.status;
  o.tracking=d.tracking;o.weight=d.weight===''?null:+d.weight;o.cnShip=d.cnShip===''?null:+d.cnShip;o.vnShip=d.vnShip===''?null:+d.vnShip;o.wh=d.wh;
  if(s!==old){setStatus(o,s,d.note);if(s===10){const cu=userOf(o.userId);cu.spent=(cu.spent||0)+fees(o,cu).total}if(s===11&&o.paid){txn(userOf(o.userId),'Hoàn tiền',o.paid,'Hoàn tiền đơn huỷ '+o.code);o.paid=0}}
  else if(d.note){o.hist.push({s,t:Date.now(),note:d.note});notify(o.userId,`Đơn ${o.code}: ${d.note}`,'don-'+o.id)}
  refresh();toast('Đã cập nhật đơn')}
 else if(k==='deliver'){const os=S.orders.filter(o=>dvSel.includes(o.id)),m=S.settings.vnShip.find(v=>v.id===d.m);
  const need=os.reduce((a,o)=>a+Math.max(0,fees(o,u).total-o.paid),0)+m.fee;
  if(u.balance<need){modal('Số dư không đủ',`<p>Cần thanh toán <b>${vnd(need)}</b> (gồm phí giao ${vnd(m.fee)}), số dư hiện tại <b>${vnd(u.balance)}</b>.</p>`,()=>{closeModal();go('vi-tien')},'Nạp tiền');return}
  modal('Xác nhận yêu cầu giao',`<p>Giao ${os.length} đơn bằng hình thức <b>${esc(m.name)}</b>.<br>Thanh toán từ ví: <b>${vnd(need)}</b>.</p>`,()=>{
   os.forEach((o,i)=>{o.vnShip=i===0?m.fee:0;const f2=fees(o,u),rem=Math.max(0,f2.total-o.paid);if(rem){txn(u,'Thanh toán',-rem,'Tất toán đơn '+o.code);o.paid+=rem}o.dAddr=d.a;setStatus(o,8,m.name)});
   S.deliveries.push({id:uid(),code:'GH'+String(Date.now()).slice(-6),userId:u.id,orders:os.map(o=>o.id),m:m.id,mName:m.name,fee:m.fee,addr:d.a,note:d.note,t:Date.now()});dvSel=[];closeModal();refresh();toast('Đã tạo yêu cầu giao hàng')},'Xác nhận & thanh toán')}
 else if(k==='track'){trackQ=d.q;refresh()}
 else if(k==='profile'){Object.assign(u,{name:d.name,email:d.email,phone:d.phone,wh:d.wh});refresh();toast('Đã lưu thông tin')}
 else if(k==='pass'){authDo(async()=>{const cu=AUTH.currentUser;await cu.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(cu.email,d.o));await cu.updatePassword(d.n);f.reset();toast('Đã đổi mật khẩu')})}
 else if(k==='estimate'){const s0=S.settings,t={items:[{price:+d.c/Math.max(1,+d.q),qty:+d.q||1}],services:{check:!!d.check,wood:!!d.wood,bubble:!!d.bubble},weight:+d.w||null,wh:d.wh,cnShip:null};$('#estout').innerHTML=feeRows(fees(t,u),t.services)+`<p class="small mute">Chưa gồm ship nội địa TQ (shop báo) và phí giao nội địa VN.</p>`}
 else if(k==='settings'){const s=S.settings,n=x=>+d[x];s.rate=n('rate');s.depPct=n('depPct');s.minBuy=n('minBuy');
  s.tiers.forEach((t,i)=>{t.max=d['tmax'+i]===''?1e15:n('tmax'+i);t.pct=n('tpct'+i)});s.wh.forEach((w,i)=>{w.name=d['whn'+i];w.perKg=n('whp'+i);w.addr=d['wha'+i];w.phone=d['whph'+i]});
  ['woodFirst','woodNext','bubbleKg','bubbleMin'].forEach(x=>s[x]=n(x));s.vnShip.forEach((v,i)=>v.fee=n('vs'+i));
  s.bank={name:d.bname,acc:d.bacc,holder:d.bholder};s.staff={name:d.sname,phone:d.sphone};s.hotline=d.hotline;
  s.vip.forEach((v,i)=>{v.min=n('vm'+i);v.buy=n('vb'+i);v.ship=n('vv'+i)});refresh();toast('Đã lưu cài đặt')}
});
document.addEventListener('paste',ev=>{const t=ev.target;if(t&&t.dataset&&t.dataset.act==='extpaste'){const v=(ev.clipboardData||window.clipboardData).getData('text');if(/COOBEORDER1:/.test(v)){ev.preventDefault();importExt(v)}}});
window.addEventListener('message',ev=>{if(ev.source!==window||!ev.data||ev.data.type!=='COOBE_EXT_ITEMS')return;const u=me();if(!u||isStaff()){window.postMessage({type:'COOBE_EXT_NACK',nonce:ev.data.nonce,why:u?'staff':'login'},location.origin);if(!u)toast('Đăng nhập tài khoản khách để nhận hàng từ tiện ích',true);return}
 const payload='COOBEORDER1:'+btoa(unescape(encodeURIComponent(JSON.stringify(ev.data.items||[]))));if(importExt(payload))window.postMessage({type:'COOBE_EXT_ACK',nonce:ev.data.nonce},location.origin)});
let readySent=false;setInterval(()=>{const u=me();if(u&&!isStaff()&&allLoaded()&&!readySent){readySent=true;window.postMessage({type:'COOBE_PAGE_READY'},location.origin)}if(!u)readySent=false},1000);
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){closeModal();if($('#drop'))$('#drop').innerHTML=''}});
if(local.theme)document.documentElement.dataset.theme=local.theme;
boot();
