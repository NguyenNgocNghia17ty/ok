/* =========================================================
   Coobe Store v17 – sửa theo báo cáo kiểm thử 18/12:
   điện thoại (header, tab, menu), chế độ tối, KOC nhắn tin, báo cáo vận hành, cảnh báo SKU "chảy máu"
   ========================================================= */
(()=>{const st=document.createElement('style');st.textContent=`
input.bad{border-color:var(--bad)!important;color:var(--bad)}
.tabs{display:flex;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin;-webkit-overflow-scrolling:touch}.tabs>*{flex-shrink:0}.tabs button{flex-shrink:0;white-space:nowrap}
.btn.o{background:var(--card)!important}
[data-theme=dark] .btn.o{background:transparent!important;color:#6cb6ff!important;border-color:#3d7fd6!important}
@media(max-width:760px){
 .top{flex-wrap:wrap;row-gap:6px}.top form[data-form=paste]{order:9;flex:1 1 100%;display:flex}.top form[data-form=paste] input{flex:1}
 .top #livesync,.top .rate{display:none!important}.top .btn.o{padding:6px 8px;font-size:12.5px}
 .ph{gap:8px}.ph h1{font-size:22px}.ph>.row{flex-wrap:wrap;gap:6px}
 .calc .kmet{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:920px){.shell.open::after{cursor:pointer}.side .mclose{display:flex}}
.side .mclose{display:none;position:sticky;top:0;justify-content:flex-end;padding:8px 10px 0;z-index:2}.side .mclose button{background:#ffffff1a;border:0;color:#fff;border-radius:8px;width:34px;height:34px;font-size:18px;cursor:pointer}
.autobar{flex-wrap:wrap}.autobar>span:nth-child(2){flex:1 1 220px}
.alertc .it{display:flex;gap:10px;align-items:baseline;padding:7px 0;border-bottom:1px solid var(--line)}.alertc .it:last-child{border:0}.alertc .it b{min-width:28px;text-align:right}.alertc .it .grow{min-width:0}
`;document.head.appendChild(st)})();

/* màu kênh TikTok Shop dễ nhìn cả nền sáng và tối */
try{CHCOL.Tiktokshop='#13a8b8';CHCOL['TikTok Shop']='#13a8b8'}catch(e){}

/* menu điện thoại: bấm nền tối hoặc nút × để đóng, Esc cũng đóng */
document.addEventListener('click',ev=>{const sh=$('#shell');if(!sh||!sh.classList.contains('open'))return;if(ev.target.closest('.side')&&!ev.target.closest('.mclose'))return;if(ev.target.closest('.menu-btn'))return;
 sh.classList.remove('open');ev.preventDefault();ev.stopPropagation()},true);
document.addEventListener('click',ev=>{const a=ev.target.closest&&ev.target.closest('.side a.nv, .side a[href^="#"]');if(a&&a.getAttribute('href')&&!a.dataset.act){const sh=$('#shell');if(sh&&innerWidth<=920&&a.closest('.sub, .nvg-sub, .sb')){setTimeout(()=>sh.classList.remove('open'),50)}}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){const sh=$('#shell');if(sh)sh.classList.remove('open')}});
(()=>{const o=navHTML;navHTML=function(){return `<div class="mclose"><button type="button" aria-label="Đóng menu">×</button></div>`+o.apply(this,arguments)}})();
window.addEventListener('hashchange',()=>{const sh=$('#shell');if(sh&&innerWidth<=920)sh.classList.remove('open')});

/* KOC: "Sao chép & mở" không tự chuyển bước – chỉ đánh dấu khi bạn xác nhận đã gửi */
A.kb_send=async e=>{const b=books().find(x=>x.id===e.dataset.id);if(!b)return;const x=kocBy(b.h)||{h:b.h},t=$('#kbmsgtxt').value,to=e.dataset.to;
 try{await navigator.clipboard.writeText(t)}catch(er){}
 const url=to==='aff'?affLink(x):to==='zalo'?'https://zalo.me/'+encodeURIComponent(x.ph[0]):to==='mail'?'mailto:'+encodeURIComponent(x.em[0])+'?subject='+encodeURIComponent('Mời hợp tác – Coobe Store')+'&body='+encodeURIComponent(t):tkLink(b.h);window.open(url,'_blank','noopener');
 const via={tk:'TikTok',aff:'Affiliate TikTok Shop',zalo:'Zalo',mail:'email'}[to];toast('Đã sao chép tin nhắn – dán vào hộp chat '+via+' rồi gửi');
 const box=$('#kbsent');const html=`<div id="kbsent" class="verdict mid" style="margin-top:10px"><b>Đã gửi tin cho @${esc(b.h)} qua ${via} chưa?</b><div class="row" style="margin-top:8px;gap:6px"><button type="button" class="btn a" data-act="kb_sent" data-id="${esc(b.id)}" data-v="${esc(via)}">✓ Đã gửi – đánh dấu “Đã nhắn / mời”</button><button type="button" class="btn" data-act="mclose">Chưa gửi, để sau</button></div></div>`;
 if(box)box.outerHTML=html;else{const f=$('#mform');if(f)f.insertAdjacentHTML('beforeend',html)}};
A.kb_sent=e=>{const b=books().find(x=>x.id===e.dataset.id);if(!b)return;if(['chon'].includes(b.stage)){b.stage='nhan';(b.hist=b.hist||[]).push({t:Date.now(),s:'nhan',by:authUid,note:'Nhắn qua '+e.dataset.v})}
 b.lastMsg=Date.now();b.follow=ymd(Date.now()+2*864e5);closeModal();refresh();toast('Đã đánh dấu đã nhắn – hẹn kiểm tra lại sau 2 ngày')};
A.km_copy=async e=>{const m=kmsgs().find(x=>x.id===e.dataset.id);if(!m)return;try{await navigator.clipboard.writeText(m.text);toast('Đã sao chép mẫu “'+m.title+'” – nhớ sửa {koc}, {sanpham} trước khi gửi')}catch(er){toast('Không sao chép được',true)}};
(()=>{const P=PAGES['koc-booking'];if(!P)return;const R=P.render;P.render=a=>{let h=R(a);if(typeof h!=='string')return h;
 h=h.replace(/<button class="btn s" data-act="km_edit" data-id="([^"]+)">Sửa<\/button>/g,'<button class="btn s a" data-act="km_copy" data-id="$1">Sao chép</button><button class="btn s" data-act="km_edit" data-id="$1">Sửa</button>');
 h=h.replace(/Sau khi gửi, thẻ KOC chuyển sang "Đã nhắn \/ mời"[^<]*/,'');
 h=h.replace(/TB ₫([\d.,]+)k/g,(m,n)=>'TB '+vnd(parseFloat(n.replace(/\./g,'').replace(',','.'))*1000)).replace(/TB ₫([\d.,]+)tr/g,(m,n)=>'TB '+vnd(parseFloat(n.replace(/\./g,'').replace(',','.'))*1e6));
 return h}})();
(()=>{const o=A.kb_msg;A.kb_msg=function(e){o.apply(this,arguments);const p=[...document.querySelectorAll('#mform p.small.mute')].find(x=>/không tự gửi/.test(x.textContent));if(p)p.textContent='App không tự gửi tin thay bạn (sàn cấm công cụ tự nhắn). Bấm “Sao chép & mở…”, dán tin vào chat và gửi; sau đó bấm “Đã gửi” để chuyển KOC sang bước “Đã nhắn / mời”.'}})();

/* Báo cáo › Vận hành đơn: chỉ giữ 1 tiêu đề + 1 nút đồng bộ */
(()=>{const P=PAGES['bao-cao'],R=P.render;P.render=function(a){let h=R.apply(this,arguments);if(typeof h!=='string'||!/bao-cao~ops/.test(location.hash)&&a!=='ops')return h;
 const t=document.createElement('template');t.innerHTML=h;const ph=[...t.content.querySelectorAll('.ph')];ph.slice(1).forEach(x=>x.remove());
 const first=ph[0];t.content.querySelectorAll('[data-act="sapo_sync"]').forEach(b=>{if(!first||!first.contains(b))b.remove()});
 t.content.querySelectorAll('span.small.mute').forEach(s=>{if(/^Sapo cập nhật/.test(s.textContent.trim())&&!(first&&first.contains(s)))s.remove()});return t.innerHTML}})();

/* Tổng quan: thẻ cảnh báo SKU “chảy máu” – lỗ, hoàn cao, tồn âm */
function bleed(){const out={loss:[],ret:[],neg:[]};try{if(typeof SKUP==='function'&&hasRep()){const L=SKUP();out.loss=L.filter(x=>x.profit!=null&&x.profit<0&&!x.gift).sort((a,b)=>a.total-b.total);out.ret=L.filter(x=>x.retP>=15&&x.q+x.ret>=10).sort((a,b)=>b.retP-a.retP)}
 out.neg=SP('prods').filter(v=>+v.stock<0&&!v.combo).sort((a,b)=>a.stock-b.stock)}catch(e){}return out}
(()=>{const P=PAGES['tong-quan'];if(!P)return;const R=P.render;P.render=function(a){let h=R.apply(this,arguments);if(typeof h!=='string'||!isAdmin())return h;const B=bleed();if(!B.loss.length&&!B.ret.length&&!B.neg.length)return h;
 const card=`<div class="card alertc" style="margin-bottom:16px;border-left:4px solid var(--bad)"><div class="row" style="margin-bottom:4px"><h3 class="grow" style="margin:0">⚠️ Sản phẩm cần xử lý</h3><a class="small" href="#lai-sku">Xem Lãi theo sản phẩm ›</a></div>
 ${B.loss.length?`<div class="it"><b style="color:var(--bad)">${B.loss.length}</b><div class="grow"><b>mẫu đang bán lỗ</b> (30 ngày, lỗ ${vnd(-sum(B.loss,x=>x.total))}) – ${B.loss.slice(0,3).map(x=>esc(String(x.name).slice(0,28)+(x.vt?' · '+x.vt:''))).join(', ')}${B.loss.length>3?'…':''}</div><a class="small" href="#lai-sku" data-act="bl_go" data-v="loss">Xem</a></div>`:''}
 ${B.ret.length?`<div class="it"><b style="color:var(--warn)">${B.ret.length}</b><div class="grow"><b>mẫu hoàn / trả ≥ 15%</b> – ${B.ret.slice(0,3).map(x=>esc(String(x.name).slice(0,28))+' '+x.retP.toFixed(0)+'%').join(', ')}</div><a class="small" href="#lai-sku" data-act="bl_go" data-v="ret">Xem</a></div>`:''}
 ${B.neg.length?`<div class="it"><b style="color:var(--bad)">${B.neg.length}</b><div class="grow"><b>phân loại tồn kho âm trên Sapo</b> (bán vượt tồn – cần kiểm kho) – ${B.neg.slice(0,3).map(v=>esc(String(v.name).slice(0,24)+(v.vt?' · '+v.vt:''))+' ('+num(v.stock)+')').join(', ')}</div><a class="small" href="#gian-hang">Xem</a></div>`:''}</div>`;
 const i=h.indexOf('<div class="grid g4"');return i>=0?h.slice(0,i)+card+h.slice(i):h+card}})();
A.bl_go=e=>{try{lsF=e.dataset.v;lsSort=e.dataset.v==='ret'?'ret':'total'}catch(x){}location.hash='#lai-sku'};

/* tồn âm: hiện rõ “âm” thay vì số trừ khó hiểu ở bảng tồn trên sàn */
(()=>{['gian-hang','danh-muc'].forEach(id=>{const P=PAGES[id];if(!P)return;const R=P.render;P.render=function(){let h=R.apply(this,arguments);if(typeof h!=='string')return h;
 return h.replace(/(<td class="right[^"]*">)-(\d[\d.]*)(<\/td>)/g,'$1<span class="bad" title="Tồn âm: đã bán vượt số tồn trên Sapo – cần kiểm kho / nhập bù">−$2 (âm)</span>$3')}})})();

/* Xuất Excel lãi theo sản phẩm: thêm cột hoàn / trả */
A.ls_xls=()=>xlsxOut('lai-theo-san-pham-'+today()+'.xlsx',[['SKU','Tên','Phân loại','Bán 30 ngày','Hoàn/trả (cái)','Tỷ lệ hoàn %','Doanh thu','Giá bán TB','Giá vốn','Nguồn giá vốn','Phí sàn+QC+gói / cái','Lãi / cái','% lãi','Lãi 30 ngày','Giá tối thiểu','Ghi chú'],...SKUP().map(x=>[x.sku,x.name,x.vt,x.q,x.ret,+x.retP.toFixed(1),Math.round(x.n),Math.round(x.price),x.cost!=null?Math.round(x.cost):'',x.csrc,Math.round(x.fee+x.ads+x.pack),x.profit!=null?Math.round(x.profit):'',x.mg!=null?+x.mg.toFixed(1):'',x.total!=null?Math.round(x.total):'',x.pmin?Math.round(x.pmin):'',x.gift?'Có thể là quà tặng / bán kèm':''])],[16,36,14,10,10,10,14,12,12,12,14,12,8,14,13,24]);
