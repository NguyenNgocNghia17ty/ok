/* =========================================================
   Coobe Store v16 – bảng tiến độ chung: % thật, thời gian đã chạy, còn lại ước tính, từng bước
   ========================================================= */
(()=>{const st=document.createElement('style');st.textContent=`
#jobp{position:fixed;right:16px;bottom:76px;z-index:71;width:min(400px,92vw);display:flex;flex-direction:column;gap:8px}
#jobp.up{bottom:190px}
.job{background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:0 10px 30px #0003;padding:12px 14px;font-size:13px}
.job .jh{display:flex;align-items:center;gap:8px}.job .jh b{flex:1;font-size:14px;color:var(--ink)}.job .jp{font-weight:800;font-size:16px;color:var(--brand);font-variant-numeric:tabular-nums}
.job .pb{height:9px;background:var(--soft);border-radius:99px;overflow:hidden;margin:8px 0 6px}.job .pb i{display:block;height:100%;background:var(--brand);border-radius:99px;transition:width .4s}
.job.ok .pb i{background:var(--ok)}.job.ok .jp{color:var(--ok)}.job.err .pb i{background:var(--bad)}.job.err .jp{color:var(--bad)}
.job .jt{color:var(--ink);line-height:1.4}.job .jm{display:flex;justify-content:space-between;color:var(--mute);font-size:12px;margin-top:4px;font-variant-numeric:tabular-nums}
.job .stp{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.job .stp span{font-size:11.5px;padding:2px 8px;border-radius:99px;background:var(--soft);color:var(--mute)}
.job .stp span.on{background:light-dark(#e8f2ff,#16304d);color:var(--brand);font-weight:600}.job .stp span.dn{background:light-dark(#e9f9ef,#123321);color:var(--ok)}
.job .jx{background:none;border:0;color:var(--mute);cursor:pointer;font-size:16px;line-height:1;padding:0 2px}
.autobar .mini{display:inline-block;width:120px;height:6px;background:var(--soft);border-radius:99px;overflow:hidden;vertical-align:middle;margin:0 6px}.autobar .mini i{display:block;height:100%;background:var(--brand)}
`;document.head.appendChild(st)})();

const JOBS={};
const mmss=ms=>{const s=Math.max(0,Math.round(ms/1000));return s>=3600?Math.floor(s/3600)+' giờ '+Math.floor(s%3600/60)+' phút':Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function jobStart(id,title,steps){JOBS[id]={id,title,steps:steps||[],si:0,sp:0,raw:0,show:0,text:'Đang bắt đầu…',t0:Date.now(),st:'run',inc:5,lastAt:Date.now()};jobPaint();jobTick()}
function jobStep(id,i){const j=JOBS[id];if(!j||i<0)return;j.si=i;if(j.steps[i])j.text=`Bước ${i+1}/${j.steps.length}: đang mở ${j.steps[i]} ở tab nền…`;j.sp=0;j.inc=5;j.lastAt=Date.now();jobCalc(j);jobPaint()}
function jobProg(id,text,pct){const j=JOBS[id];if(!j)return;if(text)j.text=text;if(pct!=null&&!isNaN(pct)){const p=Math.max(0,Math.min(100,+pct));if(p>j.sp){j.inc=Math.max(2,p-j.sp);j.sp=p}j.lastAt=Date.now()}jobCalc(j);jobPaint()}
function jobCalc(j){const n=Math.max(1,j.steps.length);j.raw=Math.min(99,(j.si*100+j.sp)/n);if(j.raw>j.show)j.show=j.raw}
function jobEnd(id,ok,text){const j=JOBS[id];if(!j)return;j.st=ok===false?'err':'ok';j.show=ok===false?j.show:100;j.raw=j.show;j.text=text||(ok===false?'Có lỗi':'Xong');j.t1=Date.now();jobPaint();
 setTimeout(()=>{if(JOBS[id]&&JOBS[id].t1===j.t1){delete JOBS[id];jobPaint()}},ok===false?15000:6000)}
/* giữa 2 mốc thật, thanh nhích chậm (không vượt quá mốc tiếp theo) để thấy app vẫn đang chạy */
let _jt=null;function jobTick(){if(_jt)return;_jt=setInterval(()=>{const L=Object.values(JOBS).filter(j=>j.st==='run');if(!L.length){clearInterval(_jt);_jt=null;return}
 L.forEach(j=>{const n=Math.max(1,j.steps.length),cap=Math.min(99,(j.si*100+Math.min(100,j.sp+j.inc*0.9))/n);if(j.show<cap)j.show=Math.min(cap,j.show+Math.max(0.15,(cap-j.show)*0.04))});jobPaint()},1000)}
function jobPaint(){let el=$('#jobp');const L=Object.values(JOBS);if(!L.length){if(el)el.remove();return}
 if(!el){el=document.createElement('div');el.id='jobp';el.setAttribute('aria-live','polite');document.body.append(el)}el.classList.toggle('up',!!$('#syncp'));
 el.innerHTML=L.map(j=>{const el2=(j.t1||Date.now())-j.t0,p=Math.floor(j.show),eta=j.st==='run'&&j.raw>=4&&el2>4000?el2/j.raw*(100-j.raw):null;
  return `<div class="job ${j.st}" role="status"><div class="jh"><b>${esc(j.title)}</b><span class="jp">${p}%</span>${j.st!=='run'?`<button class="jx" data-act="job_x" data-v="${esc(j.id)}" aria-label="Đóng">×</button>`:''}</div>
  <div class="pb"><i style="width:${p}%"></i></div><div class="jt">${esc(j.text)}</div>
  <div class="jm"><span>${j.st==='run'?'Đã chạy '+mmss(el2):'Mất '+mmss(el2)}</span><span>${j.st==='run'?(eta!=null?'Còn khoảng '+mmss(eta):'Đang ước tính thời gian…'):''}</span></div>
  ${j.steps.length>1?`<div class="stp">${j.steps.map((s,i)=>`<span class="${j.st!=='run'&&j.st!=='err'||i<j.si?'dn':i===j.si?'on':''}">${i<j.si||j.st==='ok'?'✓ ':''}${esc(s)}</span>`).join('')}</div>`:''}</div>`}).join('');
 document.querySelectorAll('.autobar .mini i').forEach(i=>{const j=JOBS.au;if(j)i.style.width=Math.floor(j.show)+'%'});
 document.querySelectorAll('.autobar .minip').forEach(i=>{const j=JOBS.au;if(j)i.textContent=Math.floor(j.show)+'%'})}
A.job_x=e=>{delete JOBS[e.dataset.v];jobPaint()};

/* nối vào TikToday / Kalodata: mỗi lần chạy có thanh tiến độ, % thật từ tiện ích */
let _curJob=null;
(()=>{const wrap=(o,src)=>function(q,onProg){if(!q||!q.run)return o.apply(this,arguments);
 const id=_curJob||src;if(!JOBS[id])jobStart(id,src==='tt'?'Cập nhật từ TikToday':'Cập nhật từ Kalodata',[]);
 if(_curJob&&JOBS[id].steps.length){const i=JOBS[id].steps.indexOf(src==='tt'?'TikToday':'Kalodata');if(i>=0)jobStep(id,i)}
 return o.call(this,q,(t,p)=>{jobProg(id,(JOBS[id]&&JOBS[id].steps.length>1?`Bước ${JOBS[id].si+1}/${JOBS[id].steps.length} · `:'')+t,p);onProg&&onProg(t,p)}).then(r=>{if(!_curJob)jobEnd(id,!r.error,r.error?r.error:'Xong – đã cập nhật dữ liệu');else if(r.error)jobProg(id,(src==='tt'?'TikToday: ':'Kalodata: ')+r.error);return r})};
 askTT=wrap(askTT,'tt');askKD=wrap(askKD,'kd')})();

/* tìm tự động (v15): 1 thanh tổng gồm các bước TikToday → Kalodata, kèm số từ khoá còn chờ */
runKw=async function(list,label){if(!auExt())return;AU.q.push({list,label});if(AU.busy){const j=JOBS.au;if(j){j.title=`Đang tìm “${AU.kw}” · còn ${AU.q.length} từ khoá chờ`;jobPaint()}return auPaint()}
 while(AU.q.length){const j=AU.q.shift();AU.busy=true;AU.kw=j.label;AU.msg='';const steps=[ttOk()&&'TikToday',kdOk()&&'Kalodata'].filter(Boolean);
  _curJob='au';jobStart('au',`Đang tìm “${j.label}”${AU.q.length?` · còn ${AU.q.length} từ khoá chờ`:''}`,steps);auPaint();const save0=local.ttKw;const before=TTD().p.length+TTD().c.length;let err='';
  try{local.ttKw=j.list;if(ttOk()&&!ttBusy){jobStep('au',steps.indexOf('TikToday'));await A.tt_run()}if(kdOk()&&!kdBusy){jobStep('au',steps.indexOf('Kalodata'));await A.kd_run()}}catch(e){err=e.message||String(e)}
  finally{local.ttKw=save0;const m=local.kwDone=local.kwDone||{};j.list.forEach(k=>m[kwKey(k)]=Date.now());Object.keys(m).forEach(k=>{if(Date.now()-m[k]>7*864e5)delete m[k]});saveLocal()}
  window._nicheC=null;const add=Math.max(0,TTD().p.length+TTD().c.length-before);_curJob=null;jobEnd('au',!err,err||`Xong “${j.label}” – ${add?'thêm '+add+' sản phẩm / KOC mới':'không có mục mới'}`)}
 AU.busy=false;AU.kw='';try{pinSnap()}catch(e){}rerender()};

/* thanh trạng thái trên trang: thêm thanh % nhỏ */
(()=>{const o=autoBar;autoBar=function(){let h=o();const j=JOBS.au;if(AU.busy&&j)h=h.replace(/<span class="kdprog" id="ttprog">[^<]*<\/span>/,`<span class="mini"><i style="width:${Math.floor(j.show)}%"></i></span><b class="minip">${Math.floor(j.show)}%</b>`);return h}})();

/* các việc dài khác trong app: sao lưu, xuất Excel nhiều dòng, lưu ảnh */
(()=>{const w=(name,title)=>{const o=A[name];if(typeof o!=='function')return;A[name]=async function(){const id='x_'+name;jobStart(id,title,[]);jobProg(id,'Đang xử lý…',10);
  try{const r=await o.apply(this,arguments);jobEnd(id,true,'Xong');return r}catch(e){jobEnd(id,false,'Lỗi: '+(e.message||e));throw e}}};
 w('backup','Sao lưu dữ liệu')})();
