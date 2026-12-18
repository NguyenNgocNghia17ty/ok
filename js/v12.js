/* =========================================================
   Coobe Store v12 – sửa giao diện sau kiểm tra 18/12
   Ảnh 1688/Taobao bị chặn khi mở từ trang khác → tải ảnh không gửi "nguồn trang" (no-referrer), ảnh lỗi hiện ô trống gọn;
   tiêu đề đơn trong "Hàng cần mua" không bóp chữ; tồn kho âm không ra "-8 ngày"; cột chọn trạng thái không bị cắt chữ.
   ========================================================= */
(()=>{const st=document.createElement('style');st.textContent=`
.grid>*{min-width:0}
#view td select{width:auto;min-width:118px}
img.imgfb{background:var(--soft);object-fit:contain}
`;document.head.appendChild(st)})();
const IMG_FB='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#eef1f5"/><path d="M10 28l7-8 5 6 4-4 6 6z" fill="#c3cad5"/><circle cx="27" cy="14" r="3" fill="#c3cad5"/></svg>');
/* thêm referrerpolicy cho mọi ảnh trong HTML do app tạo; sửa link ảnh dạng //… */
const fixImgs=h=>typeof h==='string'&&h.includes('<img')?h.replace(/<img(?![^>]*referrerpolicy)/g,'<img referrerpolicy="no-referrer"').replace(/(<img[^>]*\ssrc=")\/\//g,'$1https://'):h;
Object.keys(PAGES).forEach(k=>{const P=PAGES[k],R=P.render;if(typeof R!=='function')return;P.render=a=>fixImgs(R(a))});
(()=>{const o=modal;modal=function(t,body,ok,okT,opt){return o(t,fixImgs(body),ok,okT,opt)}})();
/* ảnh lỗi: thay bằng ô trống thay vì biểu tượng ảnh vỡ */
document.addEventListener('error',ev=>{const i=ev.target;if(!i||i.tagName!=='IMG'||i.dataset.fb)return;i.dataset.fb='1';
 if(i.getAttribute('referrerpolicy')!=='no-referrer'&&/^https?:/.test(i.src)){i.referrerPolicy='no-referrer';const s=i.src;i.src='';i.src=s;return}
 i.classList.add('imgfb');i.src=IMG_FB},true);
/* Excel kèm ảnh: tải ảnh không gửi nguồn trang */
imgB64=async function(u){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),6000);let url=thumbUrl(String(u||'').replace(/^\/\//,'https://'));
 const r=await fetch(url,{mode:'cors',signal:c.signal,referrerPolicy:'no-referrer'});clearTimeout(t);if(!r.ok)return null;const b=await r.blob();if(!/image\/(png|jpe?g)/.test(b.type))return null;
 return await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res({base64:fr.result,extension:/png/.test(b.type)?'png':'jpeg'});fr.onerror=()=>res(null);fr.readAsDataURL(b)})}catch(e){return null}};
/* tồn kho âm (Sapo cho bán âm): còn đủ = 0 ngày, không hiện số âm */
(()=>{const o=fc;fc=function(p){const f=o(p);if(f&&typeof f.left==='number'&&f.left<0)f.left=0;return f}})();
/* nút tạo phiếu khiếu nại ĐVVC ở trang CSKH */
(()=>{const P=PAGES['cskh'];if(!P)return;const R=P.render;P.render=a=>{const h=R(a);return typeof h==='string'?h.replace(/(data-k="ship">(?:<svg[\s\S]*?<\/svg>)?)Khiếu nại ĐVVC/,'$1Tạo phiếu khiếu nại'):h}})();
