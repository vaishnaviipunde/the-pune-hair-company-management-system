(function(){
const{BRANCHES,TEAM,CATEGORIES,SERVICES,LENGTHS,priceOf,priceLabel,inr,durLabel}=TPHC;
const $=s=>document.querySelector(s);
const S={len:'short',cat:'cut',q:'',bag:[],branch:'aundh',stylist:'any',date:'',slot:null,nm:'',ph:'',team:'all',busy:false,done:null};
const br=id=>BRANCHES.find(b=>b.id===id);
const bagTotal=()=>S.bag.reduce((t,id)=>t+priceOf(SERVICES.find(s=>s.id===id),S.len),0);
const bagMins=()=>S.bag.reduce((t,id)=>t+SERVICES.find(s=>s.id===id).mins,0);
const chip=(on,act,val,txt)=>`<button class="chip" aria-pressed="${on}" data-act="${act}" data-v="${val}">${txt}</button>`;

/* Hero open-now + branch cards */
function isOpen(b){const n=Store.nowMin();return n>=Store.toMin(b.open)&&n<Store.toMin(b.close)}
function renderBranches(){
  $('#openNow').innerHTML=BRANCHES.map(b=>`<span><i class="dot ${isOpen(b)?'on':''}"></i>${b.name} ${isOpen(b)?'open now':'closed'} · ${b.hours}</span>`).join('');
  $('#branchCards').innerHTML=BRANCHES.map(b=>{
    const q=encodeURIComponent('The Pune Hair Company '+b.address);
    const embedUrl=`https://maps.google.com/maps?q=${q}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
    return`<article class="card branch"><h3>${b.name}${b.tag?`<span class="tag">${b.tag}</span>`:''}</h3>
   <p class="muted">${b.address}</p><p><strong>${b.hours}</strong><br>${b.phone}</p>
   <div class="map-box"><iframe title="${b.name} Google Map" src="${embedUrl}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>
   <div class="acts"><a class="btn btn-sm" href="#book" data-act="branch" data-v="${b.id}">Book here</a>
   <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${b.map}">Open in Maps</a>
   <a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="https://wa.me/${b.wa}">WhatsApp</a></div></article>`;
  }).join('');
}
function updateWaBar(){$('#waBar').href='https://wa.me/'+br(S.branch).wa}

/* Menu */
function renderMenu(){
  $('#lenToggle').innerHTML=LENGTHS.map(l=>`<button aria-pressed="${S.len===l.id}" data-act="len" data-v="${l.id}">${l.label}</button>`).join('');
  $('#catTabs').innerHTML=CATEGORIES.map(c=>chip(S.cat===c.id&&!S.q,'cat',c.id,c.name)).join('');
  const q=S.q.toLowerCase();
  const list=SERVICES.filter(s=>q?s.name.toLowerCase().includes(q):s.cat===S.cat);
  $('#svcList').innerHTML=list.map(s=>{const on=S.bag.includes(s.id);
    return`<div class="svc"><div><h3>${s.name}</h3><span class="meta">${durLabel(s.mins)}${s.popular?' · Guest favourite':''}</span></div>
    <div class="price">${priceLabel(s,S.len)}</div>
    <button class="btn ${on?'':'btn-ghost'} btn-sm" data-act="toggle" data-v="${s.id}">${on?'Added ✓':'+ Add to Booking'}</button></div>`}).join('')||'<p class="muted">No services match your search.</p>';
  const bag=$('#bag');bag.hidden=!S.bag.length;
  bag.innerHTML=`<span>${S.bag.length} service${S.bag.length>1?'s':''} · ${durLabel(bagMins())} · <strong>${inr(bagTotal())}</strong></span><a class="btn btn-sm" href="#book">Continue</a>`;
}

/* Team */
function renderTeam(){
  $('#teamTabs').innerHTML=[['all','All'],...BRANCHES.map(b=>[b.id,b.name])].map(([v,t])=>chip(S.team===v,'team',v,t)).join('');
  $('#teamGrid').innerHTML=TEAM.filter(t=>S.team==='all'||t.branch===S.team).map(t=>`<div class="card person">
   <div class="mono">${t.name.split(' ').map(w=>w[0]).slice(0,2).join('')}</div>
   <div><h3>${t.name}</h3><div class="muted">${t.role}<br>${br(t.branch).name}</div></div>
   <a class="btn btn-ghost btn-sm" href="#book" data-act="with" data-v="${t.id}">Book with ${t.name.split(' ')[0]}</a></div>`).join('');
}
function renderReviews(){
  const reviews=[
    {who:'Ananya Kulkarni',branch:'Aundh',svc:'Signature Balayage',text:'Nagesh and Prasad transformed my hair with zero brassiness. Transparent length-based pricing and calm hospitality.'},
    {who:'Siddharth Bhosale',branch:'Kothrud',svc:'Highlights & Color',text:'Onkar nailed my global color and highlights. Cleanest luxury salon on Paud Road.'},
    {who:'Meera Joshi',branch:'Aundh',svc:'Hair Botox',text:'Nitesh explained Hair Botox step-by-step. Months later my hair is still silky smooth.'},
    {who:'Rutuja Deshpande',branch:'Kothrud',svc:'Nanoplastia & Spa',text:'Yogesh’s nanoplastia and hair spa ritual was heavenly. Quick booking and instant WhatsApp confirmation.'}
  ];
  $('#revGrid').innerHTML=reviews.map(r=>`<article class="card rev-card"><div class="gold" aria-label="5 stars">★★★★★</div>
   <p>“${r.text}”</p><div class="muted">${r.who} · ${r.branch} · ${r.svc}</div></article>`).join('');
  const photos=[
    {src:'img/look/1.jpg',cap:'Golden Balayage & Gloss',pos:'center 15%'},
    {src:'img/look/2.jpg',cap:'Burgundy Layers & Color',pos:'center 18%'},
    {src:'img/look/5.jpg',cap:'Color Bar & Wash Stations',pos:'center'},
    {src:'img/look/4.jpg',cap:'Aundh Studio Reception',pos:'center'},
    {src:'img/look/3.jpg',cap:'Aundh Studio Lounge',pos:'center'},
    {src:'img/look/6.jpg',cap:'ITI Road, Aundh Exterior',pos:'center'}
  ];
  $('#revPhotos').innerHTML=photos.map(p=>`<figure class="rev-photo"><img src="${p.src}" alt="${p.cap}" loading="lazy" style="object-position:${p.pos}"><figcaption>${p.cap}</figcaption></figure>`).join('');
}

/* Booking */
function renderBook(){
  const b=$('#bookBody');
  if(S.done)return renderDone(b);
  const pool=TEAM.filter(t=>t.branch===S.branch);
  if(!S.date)S.date=Store.today();
  const mins=bagMins()||60;
  const sl=Store.slots(S.branch,S.stylist,S.date,mins);
  if(S.slot&&!sl.some(s=>s.time===S.slot.time&&s.ok))S.slot=null;
  const maxD=new Date();maxD.setDate(maxD.getDate()+60);
  const popular=SERVICES.filter(s=>s.popular);
  const hasLen=S.bag.some(id=>!SERVICES.find(s=>s.id===id).flat);
  b.innerHTML=`
  <div class="book-blk"><div class="book-lbl">1. Studio</div>
    <div class="chips">${BRANCHES.map(x=>chip(S.branch===x.id,'branch',x.id,x.name)).join('')}</div>
  </div>
  <div class="book-blk"><div class="book-lbl">2. Service</div>
    <div class="chips">${popular.map(s=>chip(S.bag.includes(s.id),'toggle',s.id,`${s.name.split(' / ')[0]} · ${priceLabel(s,S.len)}`)).join('')}</div>
    <select class="input" id="svcPick" aria-label="Choose another service">
      <option value="">+ Choose any other service...</option>
      ${SERVICES.filter(s=>!S.bag.includes(s.id)).map(s=>`<option value="${s.id}">${s.name} — ${priceLabel(s,S.len)} (${durLabel(s.mins)})</option>`).join('')}
    </select>
    ${hasLen?`<div class="book-sub">Hair length:</div><div class="chips">${LENGTHS.map(l=>chip(S.len===l.id,'len',l.id,l.label)).join('')}</div>`:''}
    ${S.bag.length?`<div class="book-sel">${S.bag.map(id=>{const s=SERVICES.find(x=>x.id===id);return`<div class="row"><span>${s.name}<br><small class="muted">${durLabel(s.mins)}</small></span><span>${priceLabel(s,S.len)} <button data-act="toggle" data-v="${id}">Remove</button></span></div>`}).join('')}
      <div class="total"><span>Estimated Total · ${durLabel(bagMins())}</span><span>${inr(bagTotal())}</span></div></div>`:''}
  </div>
  <div class="book-blk"><div class="book-lbl">3. Stylist, date &amp; time</div>
    <div class="chips">${chip(S.stylist==='any','sty','any','Any stylist')}${pool.map(t=>chip(S.stylist===t.id,'sty',t.id,t.name.split(' ')[0])).join('')}</div>
    <div class="field"><label for="date">Date</label><input class="input" id="date" type="date" value="${S.date}" min="${Store.today()}" max="${maxD.toISOString().slice(0,10)}"></div>
    <div class="slots">${sl.map(s=>`<button class="slot ${S.slot&&S.slot.time===s.time?'on':''}" data-act="slot" data-v="${s.time}" ${s.ok?'':'disabled'}>${Store.label(s.time)}</button>`).join('')}</div>
    ${sl.some(s=>s.ok)?'':'<p class="err">No times left on this date. Try another day or stylist.</p>'}
  </div>
  <div class="book-blk"><div class="book-lbl">4. Your details</div>
    <div class="book-2"><div class="field"><label for="nm">Full name</label><input class="input" id="nm" autocomplete="name" value="${S.nm.replace(/"/g,'&quot;')}" placeholder="Your name"></div>
    <div class="field"><label for="ph">WhatsApp number</label><input class="input" id="ph" inputmode="numeric" maxlength="10" value="${S.ph.replace(/"/g,'&quot;')}" placeholder="10-digit mobile" autocomplete="tel-national"></div></div>
    <div class="err" id="err"></div>
    <button class="btn book-go" id="confirm" data-act="confirm">Confirm Appointment</button>
  </div>`;
}
async function confirm(){
  if(S.busy)return;
  if(!S.bag.length)return $('#err').textContent='Please select at least one service above.';
  if(!S.slot)return $('#err').textContent='Please pick a time slot above.';
  const nm=$('#nm').value.trim(),ph=$('#ph').value.replace(/\D/g,'');
  if(nm.length<2)return $('#err').textContent='Enter your full name.';
  if(!/^[6-9]\d{9}$/.test(ph))return $('#err').textContent='Enter a valid 10-digit Indian mobile number.';
  S.busy=true;$('#confirm').disabled=true;
  const sid=S.slot.stylist,st=TEAM.find(t=>t.id===sid);
  const r=await Store.add({branch:S.branch,stylist:sid,stylistName:st.name,date:S.date,time:S.slot.time,start:S.slot.start,mins:bagMins(),
    services:S.bag.map(id=>{const s=SERVICES.find(x=>x.id===id);return{id,name:s.name,price:priceOf(s,S.len)}}),
    total:bagTotal(),length:S.len,name:nm,phone:'+91'+ph});
  S.busy=false;
  if(r.error){S.slot=null;renderBook();return $('#err').textContent='That time was just taken. Please pick another slot.'}
  S.done=r.booking;S.bag=[];S.nm='';S.ph='';renderMenu();renderBook();
}
function ymd(b,extra){const[y,m,d]=b.date.split('-');const t=Store.toMin(b.time)+(extra||0);return y+m+d+'T'+String(Math.floor(t/60)).padStart(2,'0')+String(t%60).padStart(2,'0')+'00'}
function renderDone(el){
  const b=S.done,o=br(b.branch),pretty=new Date(b.date+'T00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
  const msg=`Hi The Pune Hair Company, my booking ${b.id} is confirmed.\n${b.services.map(s=>s.name).join(', ')}\n${pretty}, ${Store.label(b.time)} with ${b.stylistName} at ${o.name}.\nName: ${b.name}`;
  const cal='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Hair appointment · The Pune Hair Company')
   +'&dates='+ymd(b)+'/'+ymd(b,b.mins)+'&ctz=Asia/Kolkata&location='+encodeURIComponent(o.address)+'&details='+encodeURIComponent(b.id+' · '+b.services.map(s=>s.name).join(', '));
  el.innerHTML=`<div class="done"><h3>You’re booked</h3><div class="id">${b.id}</div>
   <p>${pretty}, ${Store.label(b.time)}<br>${b.stylistName} · ${o.name} · ${inr(b.total)}</p>
   <div class="acts"><a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/${o.wa}?text=${encodeURIComponent(msg)}">Send Confirmation on WhatsApp</a>
   <a class="btn btn-ghost" target="_blank" rel="noopener" href="${cal}">Add to Calendar</a>
   <button class="btn btn-ghost" data-act="again">Make another booking</button></div></div>`;
}

/* Events */
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-act]');if(!t)return;const v=t.dataset.v;
  switch(t.dataset.act){
    case'len':S.len=v;renderMenu();renderBook();break;
    case'cat':S.cat=v;S.q='';$('#search').value='';renderMenu();break;
    case'toggle':S.bag=S.bag.includes(v)?S.bag.filter(x=>x!==v):[...S.bag,v];S.slot=null;S.done=null;renderMenu();renderBook();break;
    case'team':S.team=v;renderTeam();break;
    case'branch':S.branch=v;S.stylist='any';S.slot=null;S.done=null;updateWaBar();renderBook();break;
    case'with':{const m=TEAM.find(x=>x.id===v);S.branch=m.branch;S.stylist=v;S.slot=null;S.done=null;updateWaBar();renderBook();break}
    case'sty':S.stylist=v;S.slot=null;renderBook();break;
    case'slot':S.slot=Store.slots(S.branch,S.stylist,S.date,bagMins()||60).find(s=>s.time===v);renderBook();break;
    case'confirm':confirm();break;
    case'again':S.done=null;S.slot=null;renderBook();break;
  }
});
document.addEventListener('change',e=>{
  if(e.target.id==='date'){S.date=e.target.value;S.slot=null;renderBook()}
  if(e.target.id==='svcPick'&&e.target.value){if(!S.bag.includes(e.target.value))S.bag.push(e.target.value);S.slot=null;renderMenu();renderBook()}
});
document.addEventListener('input',e=>{
  if(e.target.id==='nm')S.nm=e.target.value;
  if(e.target.id==='ph')S.ph=e.target.value;
});
$('#search').addEventListener('input',e=>{S.q=e.target.value.trim();renderMenu()});

renderBranches();renderMenu();renderTeam();renderReviews();renderBook();updateWaBar();Store.pull().then(ok=>ok&&renderBook());
setInterval(renderBranches,60000);
})();
