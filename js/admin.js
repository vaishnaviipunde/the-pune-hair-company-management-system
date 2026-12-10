(function(){
const{BRANCHES,TEAM,SERVICES,LENGTHS,priceOf,inr,PINS,durLabel}=TPHC,H=Store,$=s=>document.querySelector(s);
const A={role:sessionStorage.getItem('tphc_role'),tab:'today',date:H.today(),branch:'all',view:'time',status:'all',busy:false,wi:null};
const J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const LB={booked:'Booked',inchair:'In-Chair',completed:'Completed',cancelled:'Cancelled'};
const bn=id=>BRANCHES.find(b=>b.id===id).name,done=l=>l.filter(b=>b.status==='completed'),sum=l=>l.reduce((t,b)=>t+(+b.total||0),0);
const badge=s=>`<span class="badge ${s}">${LB[s]}</span>`;
const chip=(on,a,v,t)=>`<button class="chip" aria-pressed="${on}" data-a="${a}" data-v="${v}">${t}</button>`;
const digits=p=>(p||'').replace(/\D/g,'');
const waPhone=p=>{const d=digits(p);return d.length===10?'91'+d:d};
function guestMsg(b){
  const o=BRANCHES.find(x=>x.id===b.branch),sv=b.services.map(s=>s.name).join(', ');
  const dt=new Date(b.date+'T00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
  if(b.status==='completed')return`Hi ${b.name}, thank you for visiting The Pune Hair Company (${o.name} Studio) today!\nServices: ${sv}\nTotal: ${inr(b.total)} (Booking ID: ${b.id})\nWe look forward to seeing you again soon!`;
  if(b.status==='cancelled')return`Hi ${b.name}, your booking (${b.id}) at The Pune Hair Company, ${o.name} Studio on ${dt} at ${H.label(b.time)} has been cancelled. Let us know anytime you'd like to reschedule!`;
  return`Hi ${b.name}, your booking at The Pune Hair Company is confirmed!\nBooking ID: ${b.id}\nService: ${sv}\nStylist: ${b.stylistName}\nDate & Time: ${dt} at ${H.label(b.time)}\nBranch: ${o.name} Studio (${o.address})\nEstimated Total: ${inr(b.total)}\n\nSee you soon!`;
}
function pushClient(phone){if(!phone)return;const c=done(H.load()).filter(b=>b.phone===phone);if(!c.length)return;
  H.syncClient({id:'C'+digits(phone),name:c[0].name,phone,visits:c.length,totalSpent:sum(c),lastVisitDate:c.map(b=>b.date).sort().pop(),hairFormula:J('tphc_formulas',{})[phone]||''})}

/* PIN lock */
function gate(){const ok=!!A.role;$('#lock').hidden=ok;$('#lock').style.display=ok?'none':'grid';$('#app').hidden=!ok;if(ok){$('#who').textContent=A.role;render();H.pull().then(k=>k&&render())}}
$('#pin').addEventListener('input',e=>{const v=e.target.value;if(v.length<4)return;
  if(PINS[v]){A.role=PINS[v];sessionStorage.setItem('tphc_role',A.role);e.target.value='';$('#pinErr').textContent='';gate()}
  else{$('#pinErr').textContent='Incorrect PIN.';e.target.value=''}});
$('#lockBtn').onclick=()=>{sessionStorage.removeItem('tphc_role');A.role=null;gate()};

const tabsFor=()=>A.role==='Stylist'?[['today',"Today's Bookings"]]:[['today',"Today's Bookings"],...(A.role==='Owner'?[['money','Money & Team']]:[]),['clients','Regular Customers'],['stock','Stock & Setup']];
function render(){
  $('#tabs').innerHTML=tabsFor().map(([v,t])=>chip(A.tab===v,'tab',v,t)).join('');
  ({today,money,clients,stock})[A.tab]();
}

/* Today's bookings */
function today(){
  const day=H.load().filter(b=>b.date===A.date&&(A.branch==='all'||b.branch===A.branch)).sort((a,b)=>a.start-b.start);
  const c=done(day),by=id=>sum(c.filter(b=>b.branch===id));
  let list=day.filter(b=>A.status==='all'||b.status===A.status);
  const card=b=>`<div class="bk"><div><b>${H.label(b.time)}</b> ${badge(b.status)} <span class="muted">${b.source==='walkin'?'Walk-in':''}</span><br>${b.name} · ${bn(b.branch)} · ${b.stylistName}<br><span class="muted">${b.services.map(s=>s.name).join(', ')}</span></div>
   <div class="amt">${inr(b.total)} <button data-a="edit" data-v="${b.id}">₹ Edit</button></div><div class="acts">
   ${b.status==='booked'?`<button class="btn btn-sm" data-a="st" data-v="${b.id}|inchair">Start (In-Chair)</button>`:''}
   ${b.status==='inchair'||b.status==='booked'?`<button class="btn btn-sm" data-a="st" data-v="${b.id}|completed">Mark Completed (+${inr(b.total)})</button>`:''}
   ${b.status==='booked'||b.status==='inchair'?`<button class="btn btn-ghost btn-sm" data-a="st" data-v="${b.id}|cancelled">Cancel</button>`:''}
   ${b.phone?`<a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="https://wa.me/${waPhone(b.phone)}?text=${encodeURIComponent(guestMsg(b))}">WhatsApp Guest</a>`:''}</div></div>`;
  let body;
  if(A.view==='time')body=list.map(card).join('');
  else{const g={};list.forEach(b=>(g[b.stylistName]=g[b.stylistName]||[]).push(b));body=Object.keys(g).map(k=>`<div class="grp">${k}</div>`+g[k].map(card).join('')).join('')}
  $('#view').innerHTML=`<div class="kpis"><div class="kpi"><small>Today's revenue</small><b>${inr(sum(c))}</b></div><div class="kpi"><small>Aundh earnings</small><b>${inr(by('aundh'))}</b></div>
   <div class="kpi"><small>Kothrud earnings</small><b>${inr(by('kothrud'))}</b></div><div class="kpi"><small>Average bill</small><b>${inr(c.length?Math.round(sum(c)/c.length):0)}</b></div><div class="kpi"><small>Bookings</small><b>${day.filter(b=>b.status!=='cancelled').length}</b></div></div>
   <div class="bar"><input class="input" type="date" id="day" value="${A.date}">${chip(A.branch==='all','br','all','Both')}${BRANCHES.map(b=>chip(A.branch===b.id,'br',b.id,b.name)).join('')}
   <span class="muted">|</span>${chip(A.view==='time','vw','time','By Time')}${chip(A.view==='stylist','vw','stylist','By Stylist')}<button class="btn btn-sm" data-a="wi" style="margin-left:auto">Add Walk-In</button></div>
   <div class="bar">${['all','booked','inchair','completed','cancelled'].map(s=>chip(A.status===s,'sf',s,s==='all'?'All':LB[s])).join('')}
   ${H.sheetUrl()?'':`<button class="chip" style="margin-left:auto;color:#B45309;border-color:#B45309" data-a="tab" data-v="stock">Connect Google Sheet</button>`}</div>
   ${body||'<p class="muted">No bookings here yet. Use Add Walk-In to add one.</p>'}`;
}

/* Money & Team */
function money(){
  const all=done(H.load()),t=H.today(),m=t.slice(0,7),att=J('tphc_att',{}),pct=J('tphc_pct',30);
  const per=(f,id)=>sum(all.filter(b=>f(b)&&b.branch===id)),mx=Math.max(1,...BRANCHES.map(b=>per(x=>x.date.startsWith(m),b.id)));
  const lead=TEAM.map(s=>({s,r:sum(all.filter(b=>b.stylist===s.id&&b.date===t))})).sort((a,b)=>b.r-a.r);
  $('#view').innerHTML=`<h3>Branch revenue this month</h3>${BRANCHES.map(b=>{const v=per(x=>x.date.startsWith(m),b.id);return`<div><b>${b.name}</b> ${inr(v)}<div class="hbar" style="width:${Math.max(2,v/mx*100)}%"></div></div>`}).join('')}
   <div class="bar"><h3 style="margin-right:auto">Stylists today</h3><label class="muted">Commission %</label><input class="input" id="pct" type="number" min="0" max="100" value="${pct}" style="width:80px"></div>
   <table class="tbl"><tr><th>Stylist</th><th>Revenue</th><th>Commission</th><th>Attendance</th></tr>${lead.map(({s,r})=>{const on=(att[t]||{})[s.id]!==false;
   return`<tr><td>${s.name}<br><small class="muted">${bn(s.branch)}</small></td><td>${inr(r)}</td><td>${on?inr(Math.round(r*pct/100)):'—'}</td><td><button class="chip" aria-pressed="${on}" data-a="att" data-v="${s.id}">${on?'Present':'Off'}</button></td></tr>`}).join('')}</table>`;
}

/* Regular customers */
function clients(q=''){
  const fm=J('tphc_formulas',{}),map={};
  done(H.load()).forEach(b=>{if(!b.phone)return;const c=map[b.phone]=map[b.phone]||{name:b.name,phone:b.phone,v:0,s:0,last:''};c.v++;c.s+=+b.total;if(b.date>c.last)c.last=b.date});
  const days=d=>Math.floor((Date.now()-new Date(d+'T00:00'))/864e5);
  const rows=Object.values(map).filter(c=>(c.name+c.phone).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>b.s-a.s);
  $('#view').innerHTML=`<div class="bar"><input class="input" id="cq" placeholder="Search name or number" value="${q}"></div>
  ${rows.map(c=>{const d=days(c.last);return`<div class="bk"><div><b>${c.name}</b> <span class="muted">${c.phone}</span><br>${c.v} visit${c.v>1?'s':''} · ${inr(c.s)} spent · last visit ${d} days ago</div>
   <div class="muted">Hair formula: ${fm[c.phone]||'Not saved'} <button class="btn btn-ghost btn-sm" data-a="fm" data-v="${c.phone}">Edit</button></div>
   ${d>=45?`<a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="https://wa.me/${digits(c.phone)}?text=${encodeURIComponent('Hi '+c.name+', it has been a while since your last visit to The Pune Hair Company. Time for a touch-up? Book anytime at our Aundh or Kothrud studio.')}">Send touch-up invite</a>`:''}</div>`}).join('')||'<p class="muted">Customers appear here after their first completed visit.</p>'}`;
  const i=$('#cq');if(i){i.addEventListener('input',e=>{clients(e.target.value);const n=$('#cq');n.focus();n.setSelectionRange(99,99)})}
}

/* Stock & setup */
function stock(){
  const st=J('tphc_stock',[{n:'Hair colour tubes',q:40,m:15},{n:'Developer (1L)',q:12,m:5},{n:'Keratin solution',q:6,m:3},{n:'Shampoo (5L)',q:4,m:2},{n:'Hair spa cream',q:9,m:4}]);
  $('#view').innerHTML=`<h3>Products</h3>${st.map((p,i)=>`<div class="chk"><span>${p.n} ${p.q<=p.m?'<span class="low">Low stock</span>':''}</span><span><button class="chip" data-a="sq" data-v="${i}|-1">−</button> <b class="${p.q<=p.m?'low':''}">${p.q}</b> <button class="chip" data-a="sq" data-v="${i}|1">+</button></span></div>`).join('')}
   <div class="bar" style="margin-top:12px"><input class="input" id="pn" placeholder="New product"><input class="input" id="pq" type="number" placeholder="Qty" style="width:90px"><button class="btn btn-sm" data-a="padd">Add</button></div>
   <h3 style="margin-top:24px">Google Sheet</h3><p class="muted">${H.sheetUrl()?'Connected — click Save &amp; Sync to push all local bookings to your Sheet.':'Not connected on this browser yet. Paste your Apps Script Web App URL (/exec) below.'}</p>
   <div class="bar"><input class="input" id="su" style="flex:1" placeholder="https://script.google.com/macros/s/.../exec" value="${H.sheetUrl()}"><button class="btn btn-sm" data-a="su">Save &amp; Sync</button></div>
   <div class="muted" id="suMsg" style="margin-top:8px"></div>`;
  window._st=st;
}

/* Walk-in modal */
function wiOpen(){A.wi={branch:'aundh',stylist:'any',date:H.today(),ids:[],len:'short',slot:null};wiDraw();$('#wiModal').classList.add('open')}
function wiDraw(){const w=A.wi,mins=w.ids.reduce((t,i)=>t+SERVICES.find(s=>s.id===i).mins,0)||30;
  const sl=H.slots(w.branch,w.stylist,w.date,mins).filter(s=>s.ok).slice(0,8);
  $('#wiBody').innerHTML=`<h3>Add Walk-In</h3><div class="chips" style="margin:10px 0">${BRANCHES.map(b=>chip(w.branch===b.id,'wb',b.id,b.name)).join('')}</div>
  <div class="chips">${chip(w.stylist==='any','ws','any','Any')}${TEAM.filter(t=>t.branch===w.branch).map(t=>chip(w.stylist===t.id,'ws',t.id,t.name.split(' ')[0])).join('')}</div>
  <div class="field"><label>Hair length</label><select class="input" id="wl">${LENGTHS.map(l=>`<option value="${l.id}" ${w.len===l.id?'selected':''}>${l.label}</option>`).join('')}</select></div>
  <div style="max-height:180px;overflow:auto;margin-bottom:12px">${SERVICES.map(s=>`<label class="chk"><span><input type="checkbox" data-a="wsv" value="${s.id}" ${w.ids.includes(s.id)?'checked':''}> ${s.name}</span><span>${inr(priceOf(s,w.len))}</span></label>`).join('')}</div>
  <div class="field"><label>Date</label><input class="input" type="date" id="wd" value="${w.date}" min="${H.today()}"></div>
  <div class="chips">${w.date===H.today()?chip(w.slot==='now','wt','now','Right Now'):''}${sl.map(s=>chip(w.slot===s.time,'wt',s.time,H.label(s.time))).join('')}</div>
  <div class="field"><input class="input" id="wn" placeholder="Guest name"></div><div class="field"><input class="input" id="wp" inputmode="numeric" maxlength="10" placeholder="WhatsApp number (optional)"></div>
  <div class="err" id="we"></div><div class="nav2" style="display:flex;justify-content:space-between"><button class="btn btn-ghost" data-a="wx">Close</button><button class="btn" id="wsave" data-a="wsave">Save walk-in</button></div>`}
async function wiSave(){
  const w=A.wi,e=$('#we');if(A.busy)return;if(!w.ids.length)return e.textContent='Select at least one service.';if(!w.slot)return e.textContent='Choose a time.';
  const sv=w.ids.map(i=>SERVICES.find(s=>s.id===i)),mins=sv.reduce((t,s)=>t+s.mins,0),now=w.slot==='now';
  const start=now?Math.floor(H.nowMin()/5)*5:H.toMin(w.slot);let sid=w.stylist;
  if(sid==='any')sid=(TEAM.filter(t=>t.branch===w.branch).find(t=>H.free(t.id,w.date,start,mins))||{}).id;
  if(!sid||!H.free(sid,w.date,start,mins))return e.textContent='That stylist is busy then. Pick another time or stylist.';
  A.busy=true;$('#wsave').disabled=true;const st=TEAM.find(t=>t.id===sid),ph=digits($('#wp').value);
  const r=await H.add({branch:w.branch,stylist:sid,stylistName:st.name,date:w.date,time:H.toTime(start),start,mins,source:'walkin',length:w.len,
    services:sv.map(s=>({id:s.id,name:s.name,price:priceOf(s,w.len)})),total:sv.reduce((t,s)=>t+priceOf(s,w.len),0),name:$('#wn').value.trim()||'Walk-in guest',phone:ph?'+91'+ph:''});
  A.busy=false;if(r.error){$('#wsave').disabled=false;return e.textContent='That time was just taken.'}
  if(now)await H.update(r.booking.id,{status:'inchair'});
  $('#wiModal').classList.remove('open');A.date=w.date;render();
}

/* Events */
document.addEventListener('click',async e=>{
  const t=e.target.closest('[data-a]');if(!t)return;const v=t.dataset.v;
  switch(t.dataset.a){
    case'tab':A.tab=v;render();break;case'br':A.branch=v;render();break;case'vw':A.view=v;render();break;case'sf':A.status=v;render();break;
    case'st':{const[id,s]=v.split('|');if(s==='cancelled'&&!confirm('Cancel this booking? The time slot will be freed.'))return;await H.update(id,{status:s});if(s==='completed')pushClient(H.load().find(x=>x.id===id).phone);render();break}
    case'edit':{const b=H.load().find(x=>x.id===v),n=prompt('Amount for '+b.name+' (₹)',b.total);if(n!==null&&!isNaN(+n)&&n!==''){await H.update(v,{total:+n});if(b.status==='completed')pushClient(b.phone);render()}break}
    case'att':{const att=J('tphc_att',{}),d=H.today();att[d]=att[d]||{};att[d][v]=att[d][v]===false;put('tphc_att',att);render();break}
    case'fm':{const f=J('tphc_formulas',{}),n=prompt('Saved hair formula',f[v]||'');if(n!==null){f[v]=n;put('tphc_formulas',f);pushClient(v);render()}break}
    case'sq':{const[i,d]=v.split('|'),st=window._st;st[i].q=Math.max(0,st[i].q+ +d);put('tphc_stock',st);stock();break}
    case'padd':{const n=$('#pn').value.trim();if(n){const st=window._st;st.push({n,q:+$('#pq').value||0,m:3});put('tphc_stock',st);stock()}break}
    case'su':{H.setSheetUrl($('#su').value);t.disabled=true;t.textContent='Syncing...';const res=await H.syncAll();t.disabled=false;t.textContent='Save & Sync';
      $('#suMsg').textContent=res.ok?`Connected! Synced ${res.pushed} booking${res.pushed===1?'':'s'} to Google Sheet.`:`Sync failed: ${res.error}`;break}
    case'wi':wiOpen();break;case'wx':$('#wiModal').classList.remove('open');break;case'wsave':wiSave();break;
    case'wb':A.wi.branch=v;A.wi.stylist='any';A.wi.slot=null;wiDraw();break;case'ws':A.wi.stylist=v;A.wi.slot=null;wiDraw();break;case'wt':A.wi.slot=v;wiDraw();break;
  }
});
document.addEventListener('change',e=>{const t=e.target;
  if(t.id==='day'){A.date=t.value;render()}if(t.id==='pct'){put('tphc_pct',+t.value);money()}
  if(t.dataset.a==='wsv'){const ids=A.wi.ids;A.wi.ids=t.checked?[...ids,t.value]:ids.filter(x=>x!==t.value);A.wi.slot=null;wiDraw()}
  if(t.id==='wl'){A.wi.len=t.value;wiDraw()}if(t.id==='wd'){A.wi.date=t.value;A.wi.slot=null;wiDraw()}});
setInterval(()=>{if(A.role&&A.tab==='today'&&!$('#wiModal').classList.contains('open'))H.pull().then(k=>k&&render())},30000);
gate();
})();
