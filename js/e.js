/* ---------- Quản trị cũng đặt hàng được (chủ shop tự đặt) ---------- */
const _navItems=navItems;
navItems=function(){
 const n=_navItems();
 if(!isAdmin())return n;
 const u=me(),cartN=S.cart.filter(c=>c.userId===u.id).length;
 n.splice(1,0,['Đặt hàng của tôi',[['them-hang','plus','Tìm & thêm sản phẩm'],['gio-hang','cart','Giỏ hàng',cartN]]]);
 return n;
};
const _route=route;
route=function(){
 const h=location.hash.slice(1);
 if(authUid&&me()&&isAdmin()&&(h==='them-hang'||h==='gio-hang')&&allLoaded()){
  if(!$('#shell'))$('#app').innerHTML=shell();
  $('#view').innerHTML=h==='them-hang'?pAdd():pCart();
  document.querySelectorAll('.side a.m').forEach(a=>a.classList.toggle('on',a.dataset.nav===h));
  $('#shell').classList.remove('open');return;
 }
 _route();
};
const _pConfirm=pConfirm;
pConfirm=function(){
 const html=_pConfirm();
 if(!isAdmin())return html;
 return html.replace(/<div class="row" style="margin-top:12px"><button class="btn" data-act="step" data-v="2">[\s\S]*$/,
  '<p class="small">Đơn của quản trị không trừ ví: tạo xong sẽ chuyển ngay sang "Hàng cần mua" cho người mua.</p><div class="row" style="margin-top:12px"><button class="btn" data-act="step" data-v="2">← Quay lại</button><span class="grow"></span><button class="btn a" data-act="placeadm">Tạo đơn & chuyển cho người mua</button></div></div></div>');
};
A.placeadm=()=>{
 const u=me(),gs=cartGroups().filter(g=>ckKeys.includes(g.k)),note=($('#cknote')?.value||'').trim();let made=[];
 for(const g of gs){const sel=g.items.filter(i=>i.sel);if(!sel.length)continue;
  const d0=new Date(),code='CB'+String(d0.getFullYear()).slice(2)+String(d0.getMonth()+1).padStart(2,'0')+String(d0.getDate()).padStart(2,'0')+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
  const o={id:'o'+uid(),code,userId:u.id,site:g.site,shop:g.shop,items:sel.map(i=>({id:i.id,title:i.title,variant:i.variant,price:+i.price,qty:+i.qty,img:i.img,link:i.link,note:i.note})),services:{...svcOf(g.k)},note,addressId:ckAddr,status:0,created:Date.now(),hist:[{s:0,t:Date.now(),note:''}],rate:S.settings.rate,weight:null,cnShip:null,tracking:'',paid:0,wh:u.wh||S.settings.wh[0].id,vnShip:null,msgs:[]};
  S.orders.push(o);S.cart=S.cart.filter(c=>!sel.includes(c));delete local.cartSvc[g.k];
  setStatus(o,1,'Quản trị đặt trực tiếp');made.push(o)}
 step=1;ckKeys=[];save();toast(`Đã tạo ${made.length} đơn, chuyển sang Hàng cần mua`);go(made.length===1?'don-'+made[0].id:'can-mua');
};
// Tiện ích gửi hàng thẳng vào giỏ cho cả tài khoản quản trị
window.addEventListener('message',ev=>{if(ev.source!==window||!ev.data||ev.data.type!=='COOBE_EXT_ITEMS'||!isAdmin())return;
 const payload='COOBEORDER1:'+btoa(unescape(encodeURIComponent(JSON.stringify(ev.data.items||[]))));if(importExt(payload))window.postMessage({type:'COOBE_EXT_ACK',nonce:ev.data.nonce},location.origin)});
let readyAdm=false;setInterval(()=>{if(isAdmin()&&allLoaded()&&!readyAdm){readyAdm=true;window.postMessage({type:'COOBE_PAGE_READY'},location.origin)}if(!me())readyAdm=false},1000);
// Nạp thêm: thư viện Excel và phần lô hàng (f.js)
(()=>{const st=document.createElement('style');st.textContent='tfoot td{font-weight:600;background:var(--brand2)}';document.head.append(st);
 const add=(src,cb)=>{const s=document.createElement('script');s.src=src;s.onload=cb||null;s.onerror=cb||null;document.body.append(s)};
 add('js/f.js?v=3',()=>{if(typeof rerender==='function'&&typeof me==='function'&&me())rerender()});
 add('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',()=>{if(location.hash==='#nhap-excel'&&me())rerender()});})();
