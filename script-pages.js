try{
/* ===== Original inline script 3 ===== */

(function(){
const KEY='myGoals_v3',months=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const empty=()=>({daily:[],monthly:[],yearly:[],ideas:''});const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||empty()}catch{return empty()}};let data=read(),selectedYearMonths=[];/* v14: إلغاء الأهداف اليومية — نسخة احتياطية ثم مسح */try{if(Array.isArray(data.daily)&&data.daily.length){if(!localStorage.getItem('goals_daily_backup_v1'))localStorage.setItem('goals_daily_backup_v1',JSON.stringify({at:Date.now(),daily:data.daily}));data.daily=[];localStorage.setItem(KEY,JSON.stringify(data))}}catch(e){}const now=new Date(),pad=n=>String(n).padStart(2,'0'),dateKey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,today=dateKey(now),uid=()=>crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random(),save=()=>localStorage.setItem(KEY,JSON.stringify(data)),esc=v=>{const e=document.createElement('div');e.textContent=v;return e.innerHTML};
function monthlyKey(){return `${document.getElementById('monthlyYear').value}-${pad(Number(document.getElementById('monthlyMonth').value)+1)}`}function pct(a){return a.length?Math.round(a.filter(x=>x.done).length/a.length*100):0}window.updateProgress=updateProgress;function updateProgress(){setP('dailyPercent',data.daily.filter(x=>x.date===(document.getElementById('dailyDate').value||today)));setP('monthlyPercent',data.monthly.filter(x=>x.month===monthlyKey()));setP('yearlyPercent',data.yearly.filter(x=>x.year===Number(document.getElementById('yearlyYear').value)))}function setP(id,a){const e=document.getElementById(id),p=pct(a);e.textContent=p+'%';e.style.setProperty('--pct',p+'%')}
function syncGoalTasksForDate(dateStr,forceDone=false){
  if(typeof taskData!=='function'||typeof saveTaskData!=='function'||typeof data==='undefined') return;
  const d=new Date(dateStr+'T12:00:00');
  const arr=taskData(d);
  const linked=data.daily.filter(g=>g.date===dateStr&&g.link);
  /* Deleted linked tasks are tombstoned. They must NEVER be recreated by a later sync. */
  const visibleLinked=linked.filter(g=>!(typeof window.isDeletedLinkedTask==='function'?window.isDeletedLinkedTask('goal-'+g.id,dateStr):(()=>{try{const a=JSON.parse(localStorage.getItem('deleted_linked_goal_tasks_v1')||'{}');return !!(a[dateStr||'']&&a[dateStr||'']['goal-'+g.id])}catch(e){return false}})()));
  const validIds=new Set(visibleLinked.map(g=>'goal-'+g.id));
  for(let i=arr.length-1;i>=0;i--){
    const id=String(arr[i].id||'');
    if(id.startsWith('goal-') && !validIds.has(id)) arr.splice(i,1);
  }
  visibleLinked.forEach(g=>{
    const id='goal-'+g.id;
    let t=arr.find(x=>String(x.id)===id);
    if(!t){
      arr.push({id,name:g.title,icon:g.icon||'🎯',type:'مخصص',done:!!g.done,note:g.note||''});
    }else{
      /* Merge only the goal's editable content; preserve the task's completion state. */
      const wasDone=!!t.done;
      t.name=g.title; t.icon=g.icon||'🎯'; t.type='مخصص';
      if(g.note!==undefined) t.note=g.note||'';
      if(forceDone) t.done=!!g.done; else t.done=wasDone;
    }
  });
  saveTaskData(d,arr);
  if(typeof renderV6Tasks==='function') renderV6Tasks();
  else if(typeof renderHomeMainTasks==='function') renderHomeMainTasks();
}
function renderDaily(){const d=document.getElementById('dailyDate').value||today,a=data.daily.filter(x=>x.date===d),list=document.getElementById('dailyList');list.innerHTML=a.length?a.map(x=>`<article class="goal ${x.done?'done':''}"><input class="goal-check" type="checkbox" data-daily-check="${x.id}" ${x.done?'checked':''}><span class="goal-icon">${esc(x.icon)}</span><div><div class="goal-title">${esc(x.title)}</div><small class="goal-meta">${x.link?'مرتبط بالمهام الرئيسية':'هدف خاص'}</small></div><button class="danger" data-daily-delete="${x.id}">حذف</button></article>`).join(''):'<div class="empty">لا توجد أهداف لهذا اليوم. ابدأ بهدف صغير يصنع فرقًا.</div>';document.querySelectorAll('[data-daily-check]').forEach(b=>b.onchange=()=>{const x=data.daily.find(x=>x.id===b.dataset.dailyCheck);if(x){x.done=b.checked;save();renderDaily();updateProgress();if(x.link)syncGoalTasksForDate(x.date,true)}});document.querySelectorAll('[data-daily-delete]').forEach(b=>b.onclick=()=>{const removed=data.daily.find(x=>x.id===b.dataset.dailyDelete);data.daily=data.daily.filter(x=>x.id!==b.dataset.dailyDelete);save();renderDaily();updateProgress();if(removed&&removed.link)syncGoalTasksForDate(removed.date)});updateProgress()}
let editingMonthlyId=null,openMonthlyNote=null;
function gtBtn(cls,attr,id,t,title){return `<button type="button" class="gt-btn ${cls}" ${attr}="${id}" title="${title}" aria-label="${title}">${t}</button>`}
function renderMonthly(){const k=monthlyKey(),a=data.monthly.filter(x=>x.month===k),list=document.getElementById('monthlyList'),doneN=a.filter(x=>x.done).length;
list.innerHTML=a.length?`<div class="goal-table-wrap"><table class="goal-table"><thead><tr><th class="c-check"></th><th class="c-title">الهدف</th><th class="c-note">الملاحظة</th><th class="c-state">الحالة</th><th class="c-act">إجراءات</th></tr></thead><tbody>${a.map(x=>`<tr class="gt-row ${x.done?'done':''}"><td class="c-check"><input class="goal-check" type="checkbox" data-monthly-check="${x.id}" ${x.done?'checked':''}></td><td class="c-title"><span class="goal-icon">${esc(x.icon)}</span><span class="gt-text"><b>${esc(x.title)}</b>${x.note?`<small class="gt-note-sm">📝 ${esc(x.note)}</small>`:''}</span></td><td class="c-note">${x.note?esc(x.note):'<span class="gt-empty">—</span>'}</td><td class="c-state"><span class="gt-badge ${x.done?'ok':''}">${x.done?'مكتمل ✓':'قيد التنفيذ'}</span></td><td class="c-act">${gtBtn('note','data-monthly-note',x.id,'📝','ملاحظة')}${gtBtn('edit','data-monthly-edit',x.id,'✏️','تعديل')}${gtBtn('del','data-monthly-delete',x.id,'🗑️','حذف')}</td></tr>${openMonthlyNote===x.id?`<tr class="gt-note-row"><td colspan="5"><textarea class="gt-note-input" maxlength="500" rows="2" placeholder="اكتب ملاحظة للهدف...">${esc(x.note||'')}</textarea><div class="gt-note-actions"><button type="button" class="gt-save" data-monthly-notesave="${x.id}">حفظ الملاحظة</button><button type="button" class="gt-cancel" data-monthly-notecancel="1">إلغاء</button></div></td></tr>`:''}`).join('')}</tbody><tfoot><tr><td colspan="5">${months[Number(k.slice(5))-1]} ${k.slice(0,4)} — أُنجز ${doneN} من ${a.length}</td></tr></tfoot></table></div>`:'<div class="empty">أضف أول هدف لهذا الشهر.</div>';
list.querySelectorAll('[data-monthly-check]').forEach(b=>b.onchange=()=>{const x=data.monthly.find(x=>x.id===b.dataset.monthlyCheck);if(x){x.done=b.checked;save();renderMonthly()}});
list.querySelectorAll('[data-monthly-delete]').forEach(b=>b.onclick=()=>{const x=data.monthly.find(x=>x.id===b.dataset.monthlyDelete);if(x&&!confirm('حذف الهدف «'+x.title+'»؟'))return;data.monthly=data.monthly.filter(x=>x.id!==b.dataset.monthlyDelete);if(editingMonthlyId===b.dataset.monthlyDelete)resetMonthlyForm();save();renderMonthly()});
list.querySelectorAll('[data-monthly-note]').forEach(b=>b.onclick=()=>{openMonthlyNote=openMonthlyNote===b.dataset.monthlyNote?null:b.dataset.monthlyNote;renderMonthly();const t=list.querySelector('.gt-note-input');if(t)t.focus()});
list.querySelectorAll('[data-monthly-notesave]').forEach(b=>b.onclick=()=>{const x=data.monthly.find(x=>x.id===b.dataset.monthlyNotesave),t=list.querySelector('.gt-note-input');if(x&&t){x.note=t.value.trim();save()}openMonthlyNote=null;renderMonthly()});
list.querySelectorAll('[data-monthly-notecancel]').forEach(b=>b.onclick=()=>{openMonthlyNote=null;renderMonthly()});
list.querySelectorAll('[data-monthly-edit]').forEach(b=>b.onclick=()=>{const x=data.monthly.find(x=>x.id===b.dataset.monthlyEdit);if(!x)return;editingMonthlyId=x.id;document.getElementById('monthlyTitle').value=x.title;document.getElementById('monthlyIcon').value=x.icon||'📌';const tr=document.querySelector('#monthlyForm .icon-trigger');if(tr)tr.textContent=x.icon||'📌';document.getElementById('monthlyGoalNoteInput').value=x.note||'';document.querySelector('#monthlyForm .compact-add').textContent='حفظ التعديل';document.getElementById('monthlyCancel').hidden=false;document.getElementById('monthlyTitle').focus();document.getElementById('monthlyForm').scrollIntoView({behavior:'smooth',block:'center'})});
updateProgress()}
function resetMonthlyForm(){editingMonthlyId=null;document.getElementById('monthlyTitle').value='';document.getElementById('monthlyGoalNoteInput').value='';document.getElementById('monthlyIcon').value='📌';const tr=document.querySelector('#monthlyForm .icon-trigger');if(tr)tr.textContent='📌';document.querySelector('#monthlyForm .compact-add').textContent='+ إضافة هدف';document.getElementById('monthlyCancel').hidden=true}
function renderYearGrid(){document.getElementById('yearGrid').innerHTML=months.map((m,i)=>`<button type="button" class="month-chip ${selectedYearMonths.includes(i)?'selected':''}" data-year-month="${i}">${m}</button>`).join('');document.querySelectorAll('[data-year-month]').forEach(b=>b.onclick=()=>{const i=+b.dataset.yearMonth;selectedYearMonths=selectedYearMonths.includes(i)?selectedYearMonths.filter(x=>x!==i):[...selectedYearMonths,i];renderYearGrid()})}
let editingYearlyId=null,openYearlyNote=null;
function renderYearly(){const y=+document.getElementById('yearlyYear').value,a=data.yearly.filter(x=>x.year===y),list=document.getElementById('yearlyList'),doneN=a.filter(x=>x.done).length;
list.innerHTML=a.length?`<div class="goal-table-wrap"><table class="goal-table year-table"><thead><tr><th class="c-check"></th><th class="c-title">الهدف</th><th class="c-months">الشهور</th><th class="c-note">الملاحظة</th><th class="c-state">الحالة</th><th class="c-act">إجراءات</th></tr></thead><tbody>${a.map(x=>`<tr class="gt-row ${x.done?'done':''}"><td class="c-check"><input class="goal-check" type="checkbox" data-yearly-done="${x.id}" ${x.done?'checked':''}></td><td class="c-title"><span class="goal-icon">${esc(x.icon)}</span><span class="gt-text"><b>${esc(x.title)}</b><small class="gt-note-sm gt-months-sm">${x.months.length?x.months.map(m=>months[m]).join('، '):'كل شهور السنة'}</small>${x.note?`<small class="gt-note-sm">📝 ${esc(x.note)}</small>`:''}</span></td><td class="c-months">${x.months.length?x.months.map(m=>`<span class="gt-chip">${months[m]}</span>`).join(''):'<span class="gt-chip all">كل السنة</span>'}</td><td class="c-note">${x.note?esc(x.note):'<span class="gt-empty">—</span>'}</td><td class="c-state"><span class="gt-badge ${x.done?'ok':''}">${x.done?'مكتمل ✓':'قيد التنفيذ'}</span></td><td class="c-act">${gtBtn('note','data-yearly-note',x.id,'📝','ملاحظة')}${gtBtn('edit','data-yearly-edit',x.id,'✏️','تعديل')}${gtBtn('del','data-yearly-delete',x.id,'🗑️','حذف')}</td></tr>${openYearlyNote===x.id?`<tr class="gt-note-row"><td colspan="6"><textarea class="gt-note-input" maxlength="500" rows="2" placeholder="اكتب ملاحظة للهدف...">${esc(x.note||'')}</textarea><div class="gt-note-actions"><button type="button" class="gt-save" data-yearly-notesave="${x.id}">حفظ الملاحظة</button><button type="button" class="gt-cancel" data-yearly-notecancel="1">إلغاء</button></div></td></tr>`:''}`).join('')}</tbody><tfoot><tr><td colspan="6">سنة ${y} — أُنجز ${doneN} من ${a.length}</td></tr></tfoot></table></div>`:'<div class="empty">حدد الشهور وأضف هدفك السنوي.</div>';
list.querySelectorAll('[data-yearly-done]').forEach(b=>b.onchange=()=>{const x=data.yearly.find(x=>x.id===b.dataset.yearlyDone);if(x){x.done=b.checked;save();renderYearly()}});
list.querySelectorAll('[data-yearly-delete]').forEach(b=>b.onclick=()=>{const x=data.yearly.find(x=>x.id===b.dataset.yearlyDelete);if(x&&!confirm('حذف الهدف «'+x.title+'»؟'))return;data.yearly=data.yearly.filter(x=>x.id!==b.dataset.yearlyDelete);if(editingYearlyId===b.dataset.yearlyDelete)resetYearlyForm();save();renderYearly()});
list.querySelectorAll('[data-yearly-note]').forEach(b=>b.onclick=()=>{openYearlyNote=openYearlyNote===b.dataset.yearlyNote?null:b.dataset.yearlyNote;renderYearly();const t=list.querySelector('.gt-note-input');if(t)t.focus()});
list.querySelectorAll('[data-yearly-notesave]').forEach(b=>b.onclick=()=>{const x=data.yearly.find(x=>x.id===b.dataset.yearlyNotesave),t=list.querySelector('.gt-note-input');if(x&&t){x.note=t.value.trim();save()}openYearlyNote=null;renderYearly()});
list.querySelectorAll('[data-yearly-notecancel]').forEach(b=>b.onclick=()=>{openYearlyNote=null;renderYearly()});
list.querySelectorAll('[data-yearly-edit]').forEach(b=>b.onclick=()=>{const x=data.yearly.find(x=>x.id===b.dataset.yearlyEdit);if(!x)return;editingYearlyId=x.id;document.getElementById('yearlyTitle').value=x.title;document.getElementById('yearlyIcon').value=x.icon||'🌟';const tr=document.querySelector('#yearlyForm .icon-trigger');if(tr)tr.textContent=x.icon||'🌟';document.getElementById('yearlyGoalNoteInput').value=x.note||'';selectedYearMonths=(x.months||[]).slice();renderYearGrid();document.querySelector('#yearlyForm .compact-add').textContent='حفظ التعديل';document.getElementById('yearlyCancel').hidden=false;document.getElementById('yearlyTitle').focus();document.getElementById('yearlyForm').scrollIntoView({behavior:'smooth',block:'center'})});
updateProgress()}
function resetYearlyForm(){editingYearlyId=null;document.getElementById('yearlyTitle').value='';document.getElementById('yearlyGoalNoteInput').value='';document.getElementById('yearlyIcon').value='🌟';const tr=document.querySelector('#yearlyForm .icon-trigger');if(tr)tr.textContent='🌟';selectedYearMonths=[];renderYearGrid();document.querySelector('#yearlyForm .compact-add').textContent='+ إضافة هدف';document.getElementById('yearlyCancel').hidden=true}
function renderCalendar(){const y=viewDate.getFullYear(),m=viewDate.getMonth(),first=new Date(y,m,1).getDay(),last=new Date(y,m+1,0).getDate(),prev=new Date(y,m,0).getDate(),sel=document.getElementById('dailyDate').value||today;document.getElementById('calendarMonthTitle').textContent=`${months[m]} ${y}`;let c='';for(let i=0;i<first;i++)c+=`<button type="button" class="muted">${prev-first+i+1}</button>`;for(let d=1;d<=last;d++){const k=`${y}-${pad(m+1)}-${pad(d)}`,cl=[k===sel?'selected':'',k===today?'today':''].join(' ');c+=`<button type="button" class="${cl}" data-calendar-date="${k}">${d}</button>`}document.getElementById('monthCalendar').innerHTML=c;document.querySelectorAll('[data-calendar-date]').forEach(b=>b.onclick=()=>{document.getElementById('dailyDate').value=b.dataset.calendarDate;renderCalendar();renderDaily()})}
function renderSeason(){const m=now.getMonth(),box=document.querySelector('.season-widget'),title=document.getElementById('seasonTitle'),tip=document.getElementById('seasonTip');if(!box)return;box.classList.remove('autumn','winter','summer');if(m>=2&&m<=4){title.textContent='ربيع هادئ';tip.textContent='خطط بخفة واترك مساحة للنمو.'}else if(m>=5&&m<=7){box.classList.add('summer');title.textContent='صيف مشرق';tip.textContent='استثمر طاقتك في خطوة جديدة.'}else if(m>=8&&m<=10){box.classList.add('autumn');title.textContent='خريف متزن';tip.textContent='رتّب أولوياتك واترك ما لا يخدمك.'}else{box.classList.add('winter');title.textContent='شتاء دافئ';tip.textContent='ابنِ عاداتك بهدوء واستمرارية.'}}
let viewDate=new Date();viewDate.setDate(1);
document.querySelectorAll('.mg-tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.mg-tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.panel').forEach(x=>x.classList.toggle('active',x.id===b.dataset.tab+'Panel'))});(function(){var m=document.querySelector('.mg-tab[data-tab="monthly"]');if(m)setTimeout(function(){m.click()},0)})();document.getElementById('todayBtn').onclick=()=>{document.getElementById('dailyDate').value=today;viewDate=new Date();viewDate.setDate(1);renderCalendar();renderDaily()};document.getElementById('dailyDate').onchange=()=>{const d=new Date(document.getElementById('dailyDate').value+'T12:00:00');if(!isNaN(d)){selectedDate=new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);viewDate=new Date(d.getFullYear(),d.getMonth(),1);renderCalendar();renderDaily();if(typeof renderTasks==='function')renderTasks();if(typeof renderNotes==='function')renderNotes();syncGoalTasksForDate(document.getElementById('dailyDate').value)}};document.getElementById('prevCalendar').onclick=()=>{viewDate.setMonth(viewDate.getMonth()-1);renderCalendar()};document.getElementById('nextCalendar').onclick=()=>{viewDate.setMonth(viewDate.getMonth()+1);renderCalendar()};document.getElementById('monthlyYear').onchange=renderMonthly;document.getElementById('monthlyMonth').onchange=renderMonthly;document.getElementById('yearlyYear').onchange=()=>{selectedYearMonths=[];renderYearGrid();renderYearly()};
document.getElementById('dailyForm').onsubmit=e=>{e.preventDefault();const title=document.getElementById('dailyTitle').value.trim();if(!title)return;const goalDate=document.getElementById('dailyDate').value||today;data.daily.push({id:uid(),title,icon:document.getElementById('dailyIcon').value||'🎯',date:goalDate,link:document.getElementById('dailyLinkCheck').checked,done:false,note:document.getElementById('dailyGoalNoteInput')&&document.getElementById('dailyGoalNoteInput').value.trim()||''});save();document.getElementById('dailyTitle').value='';document.getElementById('dailyIcon').value='🎯';document.getElementById('dailyLinkCheck').checked=false;if(document.getElementById('dailyGoalNoteInput'))document.getElementById('dailyGoalNoteInput').value='';const gd=new Date(goalDate+'T12:00:00');if(!isNaN(gd)){selectedDate=gd;viewDate=new Date(gd.getFullYear(),gd.getMonth(),1)}renderDaily();renderCalendar();if(goalDate===dateKey(selectedDate)){syncGoalTasksForDate(goalDate,true)}else{syncGoalTasksForDate(goalDate,true)}if(typeof renderTasks==='function'&&goalDate===dateKey(selectedDate))renderTasks();if(typeof renderAll==='function'&&goalDate===dateKey(selectedDate))renderAll()};document.getElementById('monthlyForm').onsubmit=e=>{e.preventDefault();const title=document.getElementById('monthlyTitle').value.trim();if(!title)return;const icon=document.getElementById('monthlyIcon').value||'📌',note=document.getElementById('monthlyGoalNoteInput').value.trim();if(editingMonthlyId){const x=data.monthly.find(g=>g.id===editingMonthlyId);if(x){x.title=title;x.icon=icon;x.note=note}}else data.monthly.push({id:uid(),title,icon,month:monthlyKey(),done:false,note});save();resetMonthlyForm();renderMonthly()};
document.getElementById('monthlyCancel').onclick=resetMonthlyForm;
document.getElementById('yearlyForm').onsubmit=e=>{e.preventDefault();const title=document.getElementById('yearlyTitle').value.trim();if(!title)return;const icon=document.getElementById('yearlyIcon').value||'🌟',note=document.getElementById('yearlyGoalNoteInput').value.trim();if(editingYearlyId){const x=data.yearly.find(g=>g.id===editingYearlyId);if(x){x.title=title;x.icon=icon;x.note=note;x.months=selectedYearMonths.slice()}}else data.yearly.push({id:uid(),title,icon,year:+document.getElementById('yearlyYear').value,months:selectedYearMonths.slice(),done:false,note});save();resetYearlyForm();renderYearly()};
document.getElementById('yearlyCancel').onclick=resetYearlyForm;
document.querySelectorAll('[data-icon]').forEach(b=>b.onclick=()=>{document.getElementById('dailyIcon').value=b.dataset.icon;document.getElementById('dailyTitle').value=b.dataset.title});document.querySelectorAll('[data-month-icon]').forEach(b=>b.onclick=()=>{document.getElementById('monthlyIcon').value=b.dataset.monthIcon;const t=document.querySelector('#monthlyForm .icon-trigger');if(t)t.textContent=b.dataset.monthIcon;document.getElementById('monthlyTitle').value=b.dataset.monthTitle});document.querySelectorAll('[data-year-icon]').forEach(b=>b.onclick=()=>{document.getElementById('yearlyIcon').value=b.dataset.yearIcon;const t=document.querySelector('#yearlyForm .icon-trigger');if(t)t.textContent=b.dataset.yearIcon;document.getElementById('yearlyTitle').value=b.dataset.yearTitle});document.getElementById('homeBtn').onclick=()=>document.getElementById('goalsOverlay')&&document.getElementById('goalsOverlay').classList.remove('open');
const icons=['🎯','📖','🕌','📿','🎓','⚽','🏃','💪','📚','💰','🧠','❤️','⭐','🌟','🌱','✈️','🏆','✅','📝','💡','📅','⏰','🔥','🎨','🎵','💬','📱','💻','🏠','🚗','🍎','☕','🎮','📈','🤲','🧘','🛒','🎁','🔔','🌙','☀️','🧹','🛠️','🧪','🎸','🌍','🧳','🕋','🚀','🧩','📌','🔑','🗓️','🗣️','👥','💎','🌈','🪴','📦','🧾','🏋️'];const picker=document.createElement('div');picker.className='icon-picker';picker.innerHTML=icons.map(i=>`<button type="button" data-pick="${i}">${i}</button>`).join('');document.body.appendChild(picker);let target=null;document.querySelectorAll('.icon-trigger').forEach(b=>b.onclick=e=>{e.stopPropagation();target=document.getElementById(b.dataset.iconTarget);const r=b.getBoundingClientRect();picker.style.top=Math.min(innerHeight-190,r.bottom+5)+'px';picker.style.left=Math.max(8,Math.min(innerWidth-300,r.left))+'px';picker.classList.toggle('open')});picker.onclick=e=>{const b=e.target.closest('[data-pick]');if(!b||!target)return;target.value=b.dataset.pick;target.previousElementSibling.textContent=b.dataset.pick;picker.classList.remove('open')};document.addEventListener('click',()=>picker.classList.remove('open'));

function setup(){const d=(typeof selectedDate!=='undefined'&&selectedDate instanceof Date)?selectedDate:new Date();const k=dateKey(d);document.getElementById('dailyDate').value=k;viewDate=new Date(d.getFullYear(),d.getMonth(),1);document.getElementById('monthlyYear').value=now.getFullYear();document.getElementById('monthlyMonth').innerHTML=months.map((m,i)=>`<option value="${i}">${m}</option>`).join('');document.getElementById('monthlyMonth').value=now.getMonth();document.getElementById('yearlyYear').value=now.getFullYear();renderDaily();renderMonthly();renderYearGrid();renderYearly();renderCalendar();renderSeason();syncGoalTasksForDate(k)}setup();
})();

/* ===== Unified history + goals ideas controller ===== */
(function(){
  'use strict';
  const q=id=>document.getElementById(id);
  const esc=v=>{const e=document.createElement('div');e.textContent=(v!=null?v:'');return e.innerHTML};

  /* ---------- History: one controller, screenshot-style cards ---------- */
  function renderHistoryCards(){
    const host=q('historyPanel'); if(!host)return;
    const tasks=(()=>{try{return JSON.parse(localStorage.getItem('habit_tasks_v6')||'{}')}catch(_){return {}}})();
    const notes=(()=>{try{return JSON.parse(localStorage.getItem('habit_notes_v6')||'{}')}catch(_){return {}}})();
    const today=new Date(); today.setHours(12,0,0,0);
    const days=[];
    for(let i=0;i<30;i++){
      const d=new Date(today); d.setDate(d.getDate()-i);
      const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      let arr=tasks[k]; if(arr&&arr.tasks)arr=arr.tasks; if(!Array.isArray(arr))arr=[];
      const note=notes[k]||'';
      if(arr.length||String(note).trim())days.push({k,arr,note});
    }
    host.innerHTML=`<div class="history-paper">
      <h1>سجل الإنجاز اليومي</h1>
      <p class="history-subtitle">المهام والملاحظات المحفوظة في الأيام السابقة</p>
      <div class="history-actions">
        <button type="button" id="historyPrintBtn">PDF طباعة / حفظ</button>
        <button type="button" class="secondary" id="historyRefreshBtn">تحديث السجل</button>
      </div>
      <div class="history-section-title">سجل المهام والإنجاز</div>
      <div class="history-cards">${days.length?days.map(({k,arr,note})=>{
        const done=arr.filter(x=>x&&x.done).length;
        const pills=arr.map(x=>`<span class="history-task-pill ${x.done?'done':''}">${esc(x.icon||'🎯')} ${esc(x.name||x.text||'مهمة')}</span>`).join('');
        return `<article class="history-day-card">
          <div class="history-day-head"><strong>${k}</strong><span>${done} من ${arr.length} مكتملة</span></div>
          <div class="history-task-pills">${pills||'<span class="history-task-pill empty">لا توجد مهام</span>'}</div>
          ${String(note).trim()?`<div class="history-day-note">📝 ${esc(note)}</div>`:''}
        </article>`;
      }).join(''):'<div class="history-empty-card">لا يوجد سجل محفوظ حتى الآن.</div>'}</div>
    </div>`;
    q('historyPrintBtn').onclick=()=>window.print();
    q('historyRefreshBtn').onclick=renderHistoryCards;
  }

  function openHistory(){
    q('tasksTab')&&q('tasksTab').classList.remove('active'); q('historyTab')&&q('historyTab').classList.add('active');
    q('tasksPanel')&&q('tasksPanel').classList.add('hidden'); q('historyPanel')&&q('historyPanel').classList.remove('hidden');
    renderHistoryCards();
  }
  q('historyTab')&&q('historyTab').addEventListener('click',openHistory,true);
  q('tasksTab')&&q('tasksTab').addEventListener('click',()=>{q('historyPanel')&&q('historyPanel').classList.add('hidden');q('tasksPanel')&&q('tasksPanel').classList.remove('hidden');},true);

  /* ---------- Unified ideas controller: daily + monthly + yearly ---------- */
  const PERIOD_KEY='goal_period_ideas_v1';
  const DAILY_KEY='daily_goal_ideas_by_date_v34';
  const read=(key,def={})=>{try{const v=JSON.parse(localStorage.getItem(key));return v&&typeof v==='object'?v:def}catch(_){return def}};
  const write=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v))}catch(_) {}};

  /* WhatsApp-style compact emoji categories. One controller only. */
  const IDEA_EMOJIS={
    '😀':['😀','😃','😄','😁','😆','😅','😂','🤣','😊','🙂','🙃','😉','😌','😍','🥰','😘','😎','🤩','🥳','😇','🤗','🤔','😐','😴','😮','😢','😭','😡','🤍','❤️'],
    '❤️':['❤️','🩷','🧡','💛','💚','💙','💜','🖤','🩶','🤍','🤎','💔','❣️','💕','💞','💓','💗','💖','💘','💝','💟','💯'],
    '🎯':['🎯','⭐','🌟','✨','🔥','💡','🎉','🎊','🏆','🥇','🥈','💪','🌱','📚','📝','📌','📖','🚀','💎','🎯','✅','❌','⚡','🔔'],
    '🙏':['🙏','🤲','🕌','📿','🕋','☀️','🌙','🌿','🌸','🤍','❤️','📖','🕊️','☕','🍃','🌺','🌷','🌹'],
    '🍎':['🍎','🍊','🍋','🍌','🍉','🍇','🍓','🫐','🍒','🥝','🥑','🥕','🥦','🍅','🍞','☕','🍵','🥤'],
    '⚽':['⚽','🏀','🏈','⚾','🎾','🏐','🥊','🏋️','🚴','🏃','🧘','🧗','🏊','🚶','🥇','🏆']
  };

  function periodKey(type){
    const year=q(type==='monthly'?'monthlyYear':'yearlyYear')&&q(type==='monthly'?'monthlyYear':'yearlyYear').value||new Date().getFullYear();
    if(type==='monthly'){
      const month=String(Number(q('monthlyMonth')&&q('monthlyMonth').value||new Date().getMonth())+1).padStart(2,'0');
      return `monthly:${year}-${month}`;
    }
    return `yearly:${year}`;
  }

  function createPeriodIdeasBox(type,mountId,title,description){
    const mount=q(mountId); if(!mount)return null;
    let box=mount.querySelector('.period-ideas-box');
    if(!box){
      box=document.createElement('section');
      box.className='period-ideas-box';
      box.dataset.type=type;
      box.innerHTML=`<h3>💡 ${title}</h3><p>${description}</p><textarea placeholder="اكتب أفكارك هنا..."></textarea><div class="period-ideas-actions"><div class="period-emoji-wrap"><button type="button" class="period-emoji-btn" aria-label="إضافة إيموجي" title="إضافة إيموجي">😊</button><div class="period-emoji-panel" role="dialog"><div class="period-emoji-tabs"></div><div class="period-emoji-grid"></div></div></div><span class="period-ideas-status"></span><button type="button" class="period-ideas-save">حفظ الأفكار</button></div>`;
      mount.appendChild(box);
    } else {
      box.dataset.type=type;
    }
    return box;
  }

  function addEmojiPicker(box,textarea){
    if(!box||!textarea)return;
    const tools=box.querySelector('.period-ideas-actions'); if(!tools)return;
    let wrap=box.querySelector('.period-emoji-wrap');
    if(!wrap){
      wrap=document.createElement('div');
      wrap.className='period-emoji-wrap';
      tools.insertBefore(wrap,tools.firstChild);
    }
    wrap.innerHTML='<button type="button" class="period-emoji-btn" aria-label="إضافة إيموجي" title="إضافة إيموجي">😊</button><div class="period-emoji-panel" role="dialog"><div class="period-emoji-tabs"></div><div class="period-emoji-grid"></div></div>';
    const btn=wrap.querySelector('.period-emoji-btn');
    const panel=wrap.querySelector('.period-emoji-panel');
    const tabs=wrap.querySelector('.period-emoji-tabs');
    const grid=wrap.querySelector('.period-emoji-grid');
    if(!btn||!panel||!tabs||!grid)return;

    const cats=Object.keys(IDEA_EMOJIS);
    function show(cat){
      tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x.dataset.cat===cat));
      grid.innerHTML=(IDEA_EMOJIS[cat]||[]).map(e=>`<button type="button" aria-label="${e}">${e}</button>`).join('');
    }
    tabs.innerHTML=cats.map((cat,i)=>`<button type="button" data-cat="${cat}" class="${i===0?'active':''}" title="${cat}">${cat}</button>`).join('');
    show(cats[0]);

    /* Robust delegated controller: works even when the goals UI re-renders. */
    btn.onclick=(e)=>{
      e.preventDefault();
      e.stopPropagation();
      const willOpen=!panel.classList.contains('open');
      document.querySelectorAll('.period-emoji-panel.open').forEach(x=>x.classList.remove('open'));
      if(willOpen){
        panel.classList.add('open');
        panel.style.display='block';
      }
    };
    tabs.onclick=(e)=>{
      const tab=e.target.closest('button[data-cat]');
      if(!tab)return;
      e.preventDefault(); e.stopPropagation();
      show(tab.dataset.cat);
    };
    grid.onclick=(e)=>{
      const emojiBtn=e.target.closest('button');
      if(!emojiBtn)return;
      e.preventDefault(); e.stopPropagation();
      const value=emojiBtn.textContent||'';
      const start=textarea.selectionStart==null?textarea.value.length:textarea.selectionStart;
      const end=textarea.selectionEnd==null?start:textarea.selectionEnd;
      textarea.value=textarea.value.slice(0,start)+value+textarea.value.slice(end);
      textarea.dispatchEvent(new Event('input',{bubbles:true}));
      textarea.focus();
      const next=start+value.length;
      try{textarea.setSelectionRange(next,next)}catch(_){ }
      panel.classList.remove('open');
      panel.style.display='';
    };

    /* The same three quick icons shown in the main notes box. */
    let quick=tools.querySelector('.period-quick-icons');
    if(!quick){
      quick=document.createElement('div');
      quick.className='period-quick-icons';
      quick.innerHTML='<button type="button" data-quick-emoji="❤️" aria-label="قلب">❤️</button><button type="button" data-quick-emoji="✨" aria-label="نجوم">✨</button><button type="button" data-quick-emoji="😊" aria-label="ابتسامة">😊</button>';
      tools.insertBefore(quick,wrap);
    }
    const insertQuickEmoji=(b,e)=>{
      if(!b)return;
      if(e){e.preventDefault();e.stopPropagation();}
      const value=b.dataset.quickEmoji||b.textContent||'';
      if(!value)return;
      const focused=document.activeElement===textarea;
      const start=focused && typeof textarea.selectionStart==='number' ? textarea.selectionStart : textarea.value.length;
      const end=focused && typeof textarea.selectionEnd==='number' ? textarea.selectionEnd : start;
      textarea.focus({preventScroll:true});
      textarea.value=textarea.value.slice(0,start)+value+textarea.value.slice(end);
      textarea.dispatchEvent(new Event('input',{bubbles:true}));
      try{const next=start+value.length;textarea.setSelectionRange(next,next)}catch(_){ }
    };
    quick.onpointerdown=(e)=>{
      const b=e.target.closest('[data-quick-emoji]');
      if(!b)return;
      e.preventDefault();
    };
    quick.onclick=(e)=>{
      const b=e.target.closest('[data-quick-emoji]');
      if(!b)return;
      insertQuickEmoji(b,e);
    };
  }

  function bindPeriodBox(type,box){
    if(!box)return;
    const text=box.querySelector('textarea'),saveBtn=box.querySelector('.period-ideas-save'),status=box.querySelector('.period-ideas-status');
    if(!text)return;
    addEmojiPicker(box,text);
    if(!text.dataset.periodIdeasBound){
      text.dataset.periodIdeasBound='1';
      text.addEventListener('input',()=>{
        const db=read(PERIOD_KEY,{}),value=text.value;
        if(value.trim())db[periodKey(type)]=value; else delete db[periodKey(type)];
        write(PERIOD_KEY,db);
      });
    }
    if(saveBtn&&!saveBtn.dataset.bound){
      saveBtn.dataset.bound='1';
      saveBtn.addEventListener('click',()=>{
        text.dispatchEvent(new Event('input',{bubbles:true}));
        if(status){status.textContent='تم الحفظ ✓';setTimeout(()=>{status.textContent=''},900)}
      });
    }
  }

  function loadPeriodIdeas(type){
    const mountId=type==='monthly'?'monthlyIdeasMount':'yearlyIdeasMount';
    const box=q(mountId)&&q(mountId).querySelector('.period-ideas-box'); if(!box)return;
    const text=box.querySelector('textarea'); if(!text||document.activeElement===text)return;
    text.value=read(PERIOD_KEY,{})[periodKey(type)]||'';
  }

  function ensurePeriodIdeas(){
    const monthly=createPeriodIdeasBox('monthly','monthlyIdeasMount','مساحة أفكاري','أفكارك وملاحظاتك الخاصة بهذا الشهر فقط.');
    const yearly=createPeriodIdeasBox('yearly','yearlyIdeasMount','مساحة أفكاري','أفكارك وملاحظاتك الخاصة بهذه السنة فقط.');
    bindPeriodBox('monthly',monthly); bindPeriodBox('yearly',yearly);
    loadPeriodIdeas('monthly'); loadPeriodIdeas('yearly');
  }

  function bindDailyEmoji(){
    const box=q('dailyIdeasBox'),text=q('dailyIdeasText'); if(!box||!text)return;
    addEmojiPicker(box,text);
  }
  /* Expose the single emoji controller so the daily-goals module can bind it after creating its box. */
  window.bindPeriodIdeasEmoji = addEmojiPicker;

  document.addEventListener('click',e=>{
    if(!e.target.closest('.period-emoji-wrap'))document.querySelectorAll('.period-emoji-panel.open').forEach(x=>{x.classList.remove('open');x.style.display=''});
  });
  /* One capture-level controller for the three quick emoji buttons. */
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-quick-emoji]'); if(!b)return;
    const box=b.closest('.period-ideas-box'),textarea=box&&box.querySelector('textarea'); if(!textarea)return;
    e.preventDefault();e.stopPropagation();
    const value=b.dataset.quickEmoji||b.textContent||'',focused=document.activeElement===textarea;
    const start=focused&&typeof textarea.selectionStart==='number'?textarea.selectionStart:textarea.value.length;
    const end=focused&&typeof textarea.selectionEnd==='number'?textarea.selectionEnd:start;
    textarea.focus({preventScroll:true}); textarea.value=textarea.value.slice(0,start)+value+textarea.value.slice(end);
    textarea.dispatchEvent(new Event('input',{bubbles:true}));
    try{const next=start+value.length;textarea.setSelectionRange(next,next)}catch(_){}
  },true);

  ensurePeriodIdeas();
  bindDailyEmoji();
  q('dailyDate')&&q('dailyDate').addEventListener('change',()=>setTimeout(bindDailyEmoji,0));
  q('todayBtn')&&q('todayBtn').addEventListener('click',()=>setTimeout(bindDailyEmoji,0));
  q('monthlyYear')&&q('monthlyYear').addEventListener('change',()=>setTimeout(()=>{ensurePeriodIdeas();loadPeriodIdeas('monthly')},0));
  q('monthlyMonth')&&q('monthlyMonth').addEventListener('change',()=>setTimeout(()=>loadPeriodIdeas('monthly'),0));
  q('yearlyYear')&&q('yearlyYear').addEventListener('change',()=>setTimeout(()=>loadPeriodIdeas('yearly'),0));

  window.renderUnifiedHistory=renderHistoryCards;
})();

/* v4 runtime: global navigation, adhan option, and prayer persistence polish */
(function(){
  const q=id=>document.getElementById(id);
  // Make every internal view return home through the same bottom navigation.
  document.querySelectorAll('.nav button[data-page]').forEach(b=>{b.addEventListener('click',()=>{const id=b.dataset.page;if(typeof showPage==='function'){showPage(id);document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x===b))}})});
  const backIds=['backToPrayer','backToHome'];backIds.forEach(id=>{const b=q(id);if(b)b.addEventListener('click',()=>typeof showPage==='function'&&showPage(id==='backToPrayer'?'prayer':'home'))});
  // Audio permission and a gentle short adhan tone using Web Audio after user opt-in.
  function adhanTone(){const s=typeof prayerSettings==='function'?prayerSettings():{};if(s.muted)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C(),o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=523.25;g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(.08,c.currentTime+.05);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+1.4);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+1.45)}catch(_){}}
  function updateAdhanStatus(){let el=document.querySelector('.adhan-status');if(!el){const row=document.querySelector('.location-row');if(row){el=document.createElement('div');el.className='adhan-status';row.insertAdjacentElement('afterend',el)}}if(el){const s=typeof prayerSettings==='function'?prayerSettings():{};el.textContent=s.muted?'الأذان مكتوم':'الأذان مفعّل عند تسجيل الصلاة'}}
  const mute=q('muteButton');if(mute){const old=mute.onclick;mute.addEventListener('click',()=>setTimeout(updateAdhanStatus,20));updateAdhanStatus()}
  // Play the short permission-approved tone when a prayer is marked complete.
  const list=q('prayersList');if(list){list.addEventListener('click',e=>{if(e.target.closest('.pray-check'))adhanTone()})}
  // Ensure the nav is visible after every page transition.
  const oldShow=window.showPage;if(typeof oldShow==='function'){window.showPage=function(id){oldShow(id);setTimeout(()=>document.querySelector('.nav')&&document.querySelector('.nav').classList.add('global-nav-visible'),0)}}
  window.addEventListener('load',()=>{document.querySelector('.nav')&&document.querySelector('.nav').classList.add('global-nav-visible');updateAdhanStatus()});
})();


/* v5 runtime */
(function(){
  const q=id=>document.getElementById(id);
  const sirah=q('openSirah');if(sirah)sirah.addEventListener('click',()=>typeof showPage==='function'&&showPage('sirah'));
  // The complete prayer card records the prayer; the small check remains a visual affordance.
  const list=q('prayersList');if(list){list.addEventListener('click',e=>{const card=e.target.closest('.pt-prayer');if(!card||e.target.closest('.pray-check'))return;const check=card.querySelector('.pray-check');if(check)check.click()})}
  // Re-apply a stable fixed navigation after internal page transitions.
  const nav=document.querySelector('.nav');if(nav){nav.classList.add('global-nav-visible');nav.querySelectorAll('button').forEach(b=>b.style.cursor='pointer')}
  const oldShow=window.showPage;if(typeof oldShow==='function'&&!window.__homefitV5Show){window.__homefitV5Show=true;window.showPage=function(id){oldShow(id);setTimeout(()=>{document.querySelector('.nav')&&document.querySelector('.nav').classList.add('global-nav-visible');window.scrollTo({top:0,behavior:'smooth'})},20)}}
})();
}catch(e){window.__jsErr&&window.__jsErr('block 3',e)}

try{
/* ===== Original inline script 4 ===== */

(function(){
  const modal=document.getElementById('libraryModal');
  if(!modal)return;
  const title=document.getElementById('libraryDialogTitle'),sub=document.getElementById('libraryDialogSubtitle'),text=document.getElementById('libraryDialogText'),source=document.getElementById('libraryDialogSource');
  function close(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true')}
  document.querySelectorAll('.sirah-card[data-story-title]').forEach(card=>card.addEventListener('click',e=>{
    if(e.target.closest('button'))return;
    title.textContent=card.dataset.storyTitle;sub.textContent='قراءة قصصية من مكتبة السيرة والقصص';text.textContent=card.dataset.storyText;source.textContent=card.dataset.storySource;modal.classList.add('open');modal.setAttribute('aria-hidden','false');
  }));
  document.getElementById('libraryClose').onclick=close;
  modal.addEventListener('click',e=>{if(e.target===modal)close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  document.getElementById('libraryPrint').onclick=()=>window.print();
})();
}catch(e){window.__jsErr&&window.__jsErr('block 4',e)}

try{
/* ===== Original inline script 5 ===== */

(function(){
  const stories=[
    {title:'قصة أصحاب الفيل',type:'قصة قرآنية',verse:'أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَابِ الْفِيلِ ۝ أَلَمْ يَجْعَلْ كَيْدَهُمْ فِي تَضْلِيلٍ ۝ وَأَرْسَلَ عَلَيْهِمْ طَيْرًا أَبَابِيلَ ۝ تَرْمِيهِمْ بِحِجَارَةٍ مِنْ سِجِّيلٍ ۝ فَجَعَلَهُمْ كَعَصْفٍ مَأْكُولٍ ۝',source:'سورة الفيل 105:1–5',parts:[['المشهد الأول','كان أبرهة ملكًا على اليمن، ورأى الناس يقصدون الكعبة للحج، فبنى كنيسة عظيمة يريد أن يصرف العرب عن بيت الله. فلما لم يحقق ما أراد، عزم على هدم الكعبة، وجهز جيشًا كبيرًا يتقدمه فيل ضخم.'],['المشهد الثاني','سار الجيش نحو مكة، وخرج أهلها إلى الجبال يحتمون، وكان في مقدمتهم عبد المطلب جد النبي ﷺ. أخذ أبرهة بعض أموال أهل مكة، ومنها إبل لعبد المطلب، فجاءه عبد المطلب يطلب إبله، ثم قال إن للبيت ربًا يحميه.'],['المشهد الثالث','لما اقترب الجيش من مكة، برك الفيل ولم يتقدم نحو الكعبة، فإذا وُجّه إلى جهة أخرى قام مسرعًا. أرسل الله طيرًا أبابيل تحمل حجارة صغيرة من سجيل، فأصابت الجيش، فجعلهم الله كعصف مأكول، وحفظ بيته الحرام.']],lesson:['حماية الله لبيته وأوليائه تكون بحكمته.','القوة والعدد لا يغنيان عن الحق.','من أعظم أسباب النصر الثقة بالله مع الأخذ بالأسباب.']},
    {title:'قصة موسى وفرعون',type:'قصة قرآنية',verse:'وَنُرِيدُ أَن نَّمُنَّ عَلَى الَّذِينَ اسْتُضْعِفُوا فِي الْأَرْضِ وَنَجْعَلَهُمْ أَئِمَّةً وَنَجْعَلَهُمُ الْوَارِثِينَ ۝',source:'سورة القصص 28:5',parts:[['البداية','كان فرعون يقتل أبناء بني إسرائيل ويستحيي نساءهم خوفًا على ملكه. ولدت أم موسى طفلها، فأوحى الله إليها أن ترضعه، فإذا خافت عليه تضعه في التابوت وتلقيه في اليم، ووعدها أن يرده إليها ويجعله من المرسلين.'],['في بيت فرعون','التقط آل فرعون موسى، فصار في بيت من كان يطلب قتله، وألقى الله عليه المحبة. رفض موسى المراضع حتى دلت أخته على أمه، فعاد إليها لترضعه وقلبها مطمئن بوعد الله.'],['الرسالة والنجاة','كبر موسى ثم خرج من مصر، وعاد رسولًا إلى فرعون مع أخيه هارون. أيده الله بالآيات، ونجّى بني إسرائيل، وشق البحر لهم، وأغرق فرعون وجنوده عندما طغوا وكذبوا.']],lesson:['قد يأتي الفرج من المكان الذي لا يتوقعه الإنسان.','الطغيان مهما طال فله نهاية.','وعد الله حق، لكن يحتاج إلى صبر وثبات.']},
    {title:'الهجرة النبوية',type:'من السيرة النبوية',verse:'إِلَّا تَنصُرُوهُ فَقَدْ نَصَرَهُ اللَّهُ إِذْ أَخْرَجَهُ الَّذِينَ كَفَرُوا ثَانِيَ اثْنَيْنِ إِذْ هُمَا فِي الْغَارِ إِذْ يَقُولُ لِصَاحِبِهِ لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا ۖ',source:'سورة التوبة 9:40',parts:[['اشتداد الأذى','اشتد أذى قريش على النبي ﷺ وأصحابه، وأذن الله للمؤمنين بالهجرة إلى المدينة. اجتمع زعماء قريش على قتله، فأذن الله له بالخروج مع أبي بكر رضي الله عنه.'],['الغار والطريق','خرج النبي ﷺ ليلًا، واتجه إلى غار ثور، وبقي فيه مع أبي بكر حتى خفّ الطلب. وحين اقترب المشركون قال أبو بكر: لو نظر أحدهم تحت قدميه لرآنا، فقال النبي ﷺ: لا تحزن إن الله معنا.'],['الوصول والبناء','تابعا الطريق حتى وصلا إلى المدينة، فاستقبلهما الأنصار بالفرح. بنى النبي ﷺ المسجد، وآخى بين المهاجرين والأنصار، وبدأ مجتمع يقوم على العبادة والأخوة والعدل.']],lesson:['التوكل الصحيح يجمع بين الثقة بالله والتخطيط.','الصديق الصالح عون في الأزمات.','الهجرة انتقال من الضعف إلى بناء حياة صالحة.']},
    {title:'غزوة بدر الكبرى',type:'غزوة من السيرة',verse:'وَلَقَدْ نَصَرَكُمُ اللَّهُ بِبَدْرٍ وَأَنتُمْ أَذِلَّةٌ ۖ فَاتَّقُوا اللَّهَ لَعَلَّكُمْ تَشْكُرُونَ ۝',source:'سورة آل عمران 3:123',parts:[['قبل المعركة','خرج المسلمون لاعتراض قافلة قريش، ثم تحولت المواجهة إلى قتال عندما خرجت قريش بجيش كبير. كان المسلمون أقل عددًا، فاستشار النبي ﷺ أصحابه وثبتوا معه.'],['يوم بدر','نزل المسلمون عند الماء، ورتب النبي ﷺ الصفوف، وأكثر من الدعاء. بدأت المعركة، وأيد الله المؤمنين، وقُتل من قادة قريش من قُتل وأُسر آخرون، وظهر أثر الطاعة والصبر.'],['بعد النصر','عاد المسلمون وقد تعلموا أن النصر ليس بالكثرة وحدها، بل بتوفيق الله مع الإعداد والثبات. وكانت بدر نقطة تحول رفعت معنويات المسلمين وأظهرت قوة المجتمع الجديد.']],lesson:['الشورى تقوي الجماعة.','النصر يحتاج إلى إعداد ودعاء وثبات.','اشكر النعمة ولا تجعل الانتصار سببًا للغرور.']}
    ,{title:'بدء الوحي',type:'من السيرة النبوية',verse:'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ',source:'سورة العلق 96:1',parts:[['الخلوة والتفكر','كان النبي ﷺ يحب الخلوة في غار حراء، يتعبد ويتفكر في خلق الله.'],['نزول الوحي','جاءه جبريل عليه السلام بأول الوحي، وكانت بداية الرسالة الخاتمة.'],['البداية الجديدة','عاد النبي ﷺ إلى بيته، ثم بدأت مرحلة الدعوة والبلاغ والصبر.']],lesson:['التفكر يهيئ القلب للخير.','البدايات العظيمة تحتاج ثباتًا وصبرًا.','العلم والوحي أساس الهداية.']},
    {title:'إسلام أبي بكر الصديق',type:'من السيرة النبوية',verse:'وَالسَّابِقُونَ الأَوَّلُونَ مِنَ الْمُهَاجِرِينَ وَالأَنصَارِ',source:'سورة التوبة 9:100',parts:[['الإيمان المبكر','كان أبو بكر رضي الله عنه من أوائل من آمن بالنبي ﷺ وصدقه.'],['الدعم والنصرة','وقف إلى جانب النبي ﷺ، وساهم في نصرة الدعوة ومساندة المستضعفين.'],['الصحبة','استمرت صحبته للنبي ﷺ في الهجرة والمواقف الكبرى حتى وفاته ﷺ.']],lesson:['المبادرة إلى الخير فضيلة.','الصاحب الصالح يثبتك عند الشدة.','الإيمان يظهر في المواقف.']},
    {title:'الهجرة إلى الحبشة',type:'من السيرة النبوية',verse:'إِنَّ الَّذِينَ آمَنُوا وَهَاجَرُوا وَجَاهَدُوا فِي سَبِيلِ اللَّهِ',source:'سورة الأنفال 8:72',parts:[['اشتداد الأذى','اشتد أذى قريش على بعض المسلمين، فبحثوا عن مكان يأمنون فيه على دينهم.'],['الهجرة','أذن النبي ﷺ لبعض أصحابه بالهجرة إلى الحبشة، حيث كان بها ملك عادل.'],['الثبات','كانت الهجرة درسًا في التضحية والثبات على الدين مع الأخذ بالأسباب.']],lesson:['حفظ الدين يستحق التضحية.','الأمانة والعدل قيمتان عظيمتان.','الثبات يحتاج إلى قرار شجاع.']},
    {title:'عام الحزن',type:'من السيرة النبوية',verse:'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',source:'سورة الشرح 94:5',parts:[['فقد السند','توفي أبو طالب، ثم توفيت خديجة رضي الله عنها، فاشتد الحزن على النبي ﷺ.'],['الابتلاء','مرت الدعوة بمرحلة صعبة، لكن النبي ﷺ استمر في البلاغ ولم يتراجع.'],['الفرج','جاء بعد الشدة فتح في أبواب جديدة للدعوة، ثم كانت الهجرة إلى المدينة.']],lesson:['الشدائد لا تعني نهاية الطريق.','الصبر في الأزمات يصنع الثبات.','بعد العسر يأتي اليسر بإذن الله.']},
    {title:'بيعة العقبة',type:'من السيرة النبوية',verse:'إِنَّ الَّذِينَ يُبَايِعُونَكَ إِنَّمَا يُبَايِعُونَ اللَّهَ',source:'سورة الفتح 48:10',parts:[['لقاء الأنصار','جاء نفر من أهل يثرب فآمنوا بالنبي ﷺ، ثم عادوا يدعون قومهم.'],['البيعة','اجتمع عدد أكبر من أهل يثرب وبايعوا النبي ﷺ على النصرة والطاعة في المعروف.'],['طريق المدينة','كانت البيعة مقدمة للهجرة وبناء المجتمع المسلم في المدينة.']],lesson:['النصرة تكون بالعمل لا بالكلام فقط.','الوفاء بالعهد من صفات المؤمنين.','المشاريع الكبيرة تحتاج جماعة صادقة.']},
    {title:'غزوة أحد',type:'غزوة من السيرة',verse:'وَلَا تَهِنُوا وَلَا تَحْزَنُوا',source:'سورة آل عمران 3:139',parts:[['بداية المعركة','خرج المسلمون لمواجهة قريش، ورتب النبي ﷺ الصفوف ووضع الرماة في موضعهم.'],['الابتلاء','حدث اضطراب في الموقف بعد مخالفة بعض الرماة للأمر، وتحولت المعركة إلى اختبار شديد.'],['الدروس','تعلم المسلمون أهمية الطاعة والثبات وعدم الاغترار ببداية النصر.']],lesson:['طاعة القائد في المعروف تحفظ الجماعة.','الخطأ لا يعني نهاية الطريق.','الابتلاء يكشف الصدق والثبات.']},
    {title:'غزوة الخندق',type:'غزوة من السيرة',verse:'إِذْ جَاءَتْكُمْ جُنُودٌ فَأَرْسَلْنَا عَلَيْهِمْ رِيحًا',source:'سورة الأحزاب 33:9',parts:[['الاستعداد','اجتمعت قبائل على المدينة، فأشار سلمان الفارسي بحفر الخندق.'],['الحصار','واجه المسلمون حصارًا شديدًا، وثبتوا مع النبي ﷺ رغم الخوف والجوع.'],['الفرج','أرسل الله الريح والملائكة، فانصرف الأحزاب دون تحقيق هدفهم.']],lesson:['الشورى تجمع الخبرات.','التخطيط لا ينافي التوكل.','الصبر وقت الأزمات طريق للفرج.']},
    {title:'صلح الحديبية',type:'من السيرة النبوية',verse:'إِنَّا فَتَحْنَا لَكَ فَتْحًا مُّبِينًا',source:'سورة الفتح 48:1',parts:[['الخروج للعمرة','خرج النبي ﷺ وأصحابه يريدون العمرة، فمنعتهم قريش من دخول مكة.'],['الصلح','تم الاتفاق على هدنة وشروط بدت لبعض الصحابة شديدة، لكنها فتحت بابًا واسعًا للدعوة.'],['ثمرة الصلح','انتشر الإسلام في فترة الهدنة، وأصبح التواصل أكثر أمنًا، وكان الصلح مقدمة لفتح مكة.']],lesson:['قد يكون التنازل الحكيم طريقًا لنصر أكبر.','النتائج لا تظهر دائمًا في اللحظة الأولى.','الحكمة في إدارة الأزمات مهمة.']},
    {title:'فتح مكة',type:'من السيرة النبوية',verse:'إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ',source:'سورة النصر 110:1',parts:[['دخول مكة','دخل النبي ﷺ مكة في قوة ومنعة، وكان هدفه إزالة الشرك وإقامة الحق.'],['العفو','أعلن الأمان لكثير من أهل مكة، ولم يجعل النصر بابًا للانتقام الشخصي.'],['التغيير','طهرت الكعبة من الأصنام، ودخل الناس في دين الله أفواجًا.']],lesson:['العفو عند المقدرة خلق عظيم.','النصر الحقيقي يقترن بالتواضع.','الهدف من القوة إقامة الحق لا الانتقام.']},
    {title:'حجة الوداع',type:'من السيرة النبوية',verse:'الْيَوْمَ أَكْمَلْتُ لَكُمْ دِينَكُمْ',source:'سورة المائدة 5:3',parts:[['الاجتماع العظيم','حج النبي ﷺ في آخر حياته واجتمع معه عدد كبير من المسلمين.'],['خطبة الوداع','بيّن حقوق الناس وحرمة الدماء والأموال، وأوصى بالنساء وبالتمسك بكتاب الله.'],['إتمام الرسالة','كانت الحجة من أعظم محطات تبليغ الرسالة وتعليم الأمة.']],lesson:['حقوق الناس عظيمة.','العدل والرحمة أساس المجتمع.','العلم النافع يجب أن يصل إلى الناس.']},
    {title:'وفاة النبي ﷺ',type:'من السيرة النبوية',verse:'إِنَّكَ مَيِّتٌ وَإِنَّهُم مَّيِّتُونَ',source:'سورة الزمر 39:30',parts:[['المرض','اشتد المرض بالنبي ﷺ في آخر حياته، وكان يوصي بالصلاة وبالخير.'],['اللحظات الأخيرة','توفي النبي ﷺ بعد أن بلغ الرسالة وأدى الأمانة ونصح الأمة.'],['الأثر','حمل الصحابة الرسالة من بعده، وبقي سنته وتعليمه هداية للمسلمين.']],lesson:['الدنيا فانية والعمل الصالح هو الباقي.','الاقتداء بالنبي ﷺ يكون بالعمل بسنته.','المسؤولية تنتقل إلى الأجيال.']},
    {title:'مؤاخاة المهاجرين والأنصار',type:'من السيرة النبوية',verse:'إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ',source:'سورة الحجرات 49:10',parts:[['بعد الهجرة','لما قدم المهاجرون المدينة احتاج المجتمع الجديد إلى روابط قوية.'],['المؤاخاة','آخى النبي ﷺ بين المهاجرين والأنصار، فقام المجتمع على التعاون والإيثار.'],['بناء المجتمع','صار التعاون قيمة عملية في السكن والعمل والمساعدة وحماية المجتمع.']],lesson:['الأخوة تتحول إلى عمل.','الإيثار يبني الثقة.','المجتمع القوي يتعاون أفراده.']}
  ];
  if(window.FULL_STORIES&&window.FULL_STORIES.length){stories.length=0;Array.prototype.push.apply(stories,window.FULL_STORIES)}
  const day=Math.floor((new Date()-new Date(new Date().getFullYear(),0,0))/86400000),todayIdx=day%stories.length;let story=stories[todayIdx],showLib=false;
  let part=0;
  const host=document.getElementById('dailyStoryContent');
  function esc(v){return String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[x]))}
  function hlFirst(p){p=String(p);const m=p.match(/^(.+?[.!؟?۔])(\s+|$)/);let h=m?m[1]:p,len=m?m[0].length:p.length;if(h.length>110){const c=h.indexOf('،',35);if(c>0&&c<110){h=h.slice(0,c+1);len=c+1;while(p[len]===' ')len++}}return '<mark class="hp">'+esc(h)+'</mark> '+esc(p.slice(len))}
  function paras(t){const sn=String(t).split(/(?<=[.!؟?۔])\s+/).filter(Boolean);const out=[];let cur='';sn.forEach(x=>{if(cur&&(cur+' '+x).length>230){out.push(cur);cur=x}else cur=cur?cur+' '+x:x});if(cur)out.push(cur);return out}
  function render(){const current=story.parts[part];const todayKey=new Date().toISOString().slice(0,10);let done=JSON.parse(localStorage.getItem('daily_sirah_done_v1')||'[]');done=Array.isArray(done)?done:[];const isDone=done.includes(todayKey);const nextDate=new Date(Date.now()+86400000);host.innerHTML=`<span class="story-day-badge">${esc(story.type)} · ${story===stories[todayIdx]?'قصة اليوم':'من المكتبة'}</span><section class="daily-learning-bar"><div class="daily-meta"><b>📅 درس اليوم · ${esc(arDate(new Date()))}</b><small>كل يوم تتغير القصة تلقائيًا، وتستطيع متابعة الأجزاء بالترتيب.</small></div><button type="button" class="daily-done-btn ${isDone?'done':''}" id="sirahDoneBtn">${isDone?'✓ قرأت اليوم':'قرأت السيرة اليوم'}</button></section><section class="story-hero"><p>${esc(story.source)}</p><h2>${esc(story.title)}</h2><p>الجزء ${part+1} من ${story.parts.length}</p></section><section class="story-section story-verse"><h3>الآية أو الدليل</h3><p>${esc(story.verse)}<br><small>${esc(story.source)}</small></p></section><div class="story-parts">${story.parts.map((x,i)=>`<button type="button" class="story-part ${i===part?'current':''}" data-part="${i}">الجزء ${i+1}</button>`).join('')}</div><article class="bk-page"><div class="bk-head"><b>${esc(story.type)}</b><span class="bk-no">${part+1}</span></div><h3 class="bk-h">فصل: [${esc(current[0])}]</h3>${paras(current[1]).map((p,i)=>i===0?`<p class="bk-p">${hlFirst(p)}</p>`:`<p class="bk-p bk-b"><i class="bk-dot">●</i> ${esc(p)}</p>`).join('')}<h3 class="bk-h">فائدة: [المستفاد من القصة]</h3>${story.lesson.map((x,i)=>`<p class="bk-p"><span class="bk-lb">${['الأول','الثاني','الثالث','الرابع','الخامس','السادس'][i]||(i+1)}:</span> ${i===0?`<mark class="hg">${esc(x)}</mark>`:esc(x)}</p>`).join('')}<div class="bk-fn"><span>(1) ${esc(story.source)}</span></div></article><div class="story-nav"><button type="button" id="storyPrev" ${part===0?'disabled':''}>الجزء السابق</button><button type="button" id="storyNext" ${part===story.parts.length-1?'disabled':''}>الجزء التالي</button></div><button type="button" class="story-lib-btn" id="storyLibBtn">📚 ${showLib?'إخفاء المكتبة':'مكتبة القصص والسيرة ('+stories.length+')'}</button>${showLib?`<div class="story-lib">${['story','seerah'].map(c=>`<h4>${c==='story'?'قصص الأنبياء والصالحين':'السيرة النبوية بالترتيب'}</h4>`+stories.map((x,i)=>x.cat===c||(!x.cat&&c==='seerah')?`<button type="button" class="story-lib-item ${i===todayIdx?'today':''} ${x===story?'cur':''}" data-story="${i}"><b>${esc(x.title)}</b>${i===todayIdx?'<em>قصة اليوم</em>':''}</button>`:'').join('')).join('')}</div>`:''}<div class="daily-next">${story===stories[todayIdx]?'غدًا بإذن الله ستظهر لك قصة جديدة تلقائيًا.':'<button type="button" class="story-lib-btn" id="storyBackToday">↩ ارجع لقصة اليوم</button>'}</div>`;host.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>{part=+b.dataset.part;render()});host.querySelector('#storyPrev').onclick=()=>{if(part>0){part--;render()}};host.querySelector('#storyNext').onclick=()=>{if(part<story.parts.length-1){part++;render()}};host.querySelector('#storyLibBtn').onclick=()=>{showLib=!showLib;render()};host.querySelectorAll('[data-story]').forEach(b=>b.onclick=()=>{story=stories[+b.dataset.story];part=0;showLib=false;render();window.scrollTo({top:0,behavior:'smooth'})});const btd=host.querySelector('#storyBackToday');if(btd)btd.onclick=()=>{story=stories[todayIdx];part=0;render()};host.querySelector('#sirahDoneBtn').onclick=()=>{let a=JSON.parse(localStorage.getItem('daily_sirah_done_v1')||'[]');if(!Array.isArray(a))a=[];if(!a.includes(todayKey))a.push(todayKey);a=a.slice(-60);localStorage.setItem('daily_sirah_done_v1',JSON.stringify(a));toast('تم تسجيل قراءة السيرة اليوم ✓');render()}}
  if(host)render();
  function open(id){document.querySelectorAll('.page').forEach(x=>{x.classList.remove('active');x.style.display='none'});const el=document.getElementById(id+'Page');if(!el)return;el.classList.add('active');el.style.display='block';if(id==='names'&&typeof renderNames==='function')renderNames();if(id==='hadith'&&typeof renderHadith==='function')renderHadith();if(id==='sirah')render();window.scrollTo({top:0,behavior:'smooth'})}
  document.addEventListener('click',e=>{const b=e.target.closest('#openSirah');if(!b)return;e.preventDefault();e.stopImmediatePropagation();open('sirah')},true);
})();
}catch(e){window.__jsErr&&window.__jsErr('block 5',e)}

try{
/* ===== Original inline script 6 ===== */

/* Final safety: guarantee the learning pages render after the full file loads. */
window.addEventListener('load',function(){
  try{
    if(typeof renderNames==='function') renderNames();
    if(typeof renderHadith==='function') renderHadith();
  }catch(e){ console.error('HomeFit learning pages:',e); }
});
}catch(e){window.__jsErr&&window.__jsErr('block 6',e)}

try{
/* ===== Original inline script 7 ===== */

(function(){
  const q=id=>document.getElementById(id);
  const DATA_URL='https://raw.githubusercontent.com/Seen-Arabic/Morning-And-Evening-Adhkar-DB/main/ar.json';
  const AUDIO={morning:'https://d1.islamhouse.com/data/ar/ih_sounds/chain_01/Mishari_Raashid/Azkar_AlSba7_w_AlMsa/ar_1434_Azkar_AlSba7.mp3',evening:'https://d1.islamhouse.com/data/ar/ih_sounds/chain_01/Mishari_Raashid/Azkar_AlSba7_w_AlMsa/ar_1434_Azkar_AlMsa.mp3'};
  const cats=[
    {id:'morning',title:'أذكار الصباح',sub:'الورد الكامل',icon:'🌞',cls:'cat-morning'},
    {id:'evening',title:'أذكار المساء',sub:'الورد الكامل',icon:'🌙',cls:'cat-evening'},
    {id:'sleep',title:'SLEEP',sub:'أذكار النوم — سكينة الليل',icon:'🌌',cls:'cat-sleep'},
    {id:'wake',title:'WAKE UP',sub:'أذكار الاستيقاظ — بداية يوم مبارك',icon:'🌅',cls:'cat-wake'},
    {id:'general',title:'أذكار عامة',sub:'ورد يومي',icon:'📿',cls:'cat-general'},
    {id:'home',title:'المنزل والخروج',sub:'الدخول والخروج',icon:'🏠',cls:'cat-home'},
    {id:'travel',title:'السفر والركوب',sub:'دعاء السفر',icon:'🧳',cls:'cat-travel'},
    {id:'food',title:'الطعام والشراب',sub:'بركة النعمة',icon:'🍽️',cls:'cat-food'},
    {id:'masjid',title:'المسجد والأذان',sub:'آداب المسجد',icon:'🕌',cls:'cat-masjid'},
    {id:'wudu',title:'الوضوء',sub:'أذكار الوضوء',icon:'💧',cls:'cat-wudu'},
    {id:'worry',title:'الهم والكرب',sub:'تفريج الضيق',icon:'🤍',cls:'cat-worry'},
    {id:'rain',title:'المطر والرياح',sub:'أذكار الطقس',icon:'🌧️',cls:'cat-rain'},
    {id:'sick',title:'المريض والعيادة',sub:'دعاء الشفاء',icon:'🩺',cls:'cat-sick'},
    {id:'friday',title:'الجمعة',sub:'أذكار يوم الجمعة',icon:'🕋',cls:'cat-friday'},
    {id:'quran',title:'أدعية من القرآن',sub:'أدعية قرآنية',icon:'📖',cls:'cat-quran'},
    {id:'dua',title:'أدعية جامعة',sub:'خير الدنيا والآخرة',icon:'✨',cls:'cat-dua'}
  ];  const localDuas={
    general:[{text:'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',count:100,source:'ذكر عام'},{text:'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',count:1,source:'كنز من كنوز الجنة'}],
    sleep:[{text:'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',count:1,source:'دعاء النوم'},{text:'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ',count:3,source:'حصن المسلم'}],
    wake:[{text:'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',count:1,source:'حصن المسلم'},{text:'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',count:1,source:'ذكر مستحب'}],
    home:[{text:'بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا، وَعَلَى اللَّهِ رَبِّنَا تَوَكَّلْنَا',count:1,source:'دعاء دخول المنزل'},{text:'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',count:1,source:'دعاء الخروج'}],
    travel:[{text:'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ',count:1,source:'دعاء السفر'},{text:'اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَذَا وَاطْوِ عَنَّا بُعْدَهُ',count:1,source:'حصن المسلم'}],
    food:[{text:'بِسْمِ اللَّهِ',count:1,source:'قبل الطعام'},{text:'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ',count:1,source:'بعد الطعام'}],
    masjid:[{text:'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',count:1,source:'عند دخول المسجد'},{text:'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',count:1,source:'عند الخروج'}],
    wudu:[{text:'بِسْمِ اللَّهِ',count:1,source:'قبل الوضوء'},{text:'اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ',count:1,source:'بعد الوضوء'}],
    worry:[{text:'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ',count:1,source:'حصن المسلم'},{text:'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',count:1,source:'سورة الأنبياء: 87'}],
    rain:[{text:'اللَّهُمَّ صَيِّبًا نَافِعًا',count:1,source:'عند نزول المطر'},{text:'اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَهَا وَأَعُوذُ بِكَ مِنْ شَرِّهَا',count:1,source:'عند الريح'}],
    sick:[{text:'أَسْأَلُ اللَّهَ الْعَظِيمَ أَنْ يَشْفِيَكَ',count:7,source:'عيادة المريض'},{text:'اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَاسَ اشْفِ أَنْتَ الشَّافِي',count:1,source:'دعاء الشفاء'}],
    friday:[{text:'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ',count:1,source:'يوم الجمعة'},{text:'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً',count:1,source:'سورة البقرة: 201'}],
    quran:[{text:'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي',count:1,source:'سورة طه: 25-26'},{text:'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ',count:1,source:'سورة الفرقان: 74'}],
    dua:[{text:'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً',count:1,source:'سورة البقرة: 201'},{text:'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ',count:1,source:'دعاء جامع'}]
  };
  let all=[];let currentList=[];let currentIndex=0;
  function key(){return new Date().toISOString().slice(0,10)}
  function renderCats(){const host=q('adhkarCategories');if(!host)return;host.innerHTML=cats.map(c=>`<button type="button" class="adhkar-cat ${c.cls}" data-cat="${c.id}"><div class="cat-icon">${c.icon}</div><h3>${c.title}</h3><p>${c.sub}</p></button>`).join('');host.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>openCategory(b.dataset.cat))}
  function byType(cat){if(cat==='morning')return all.filter(x=>x.type===0||x.type===1);if(cat==='evening')return all.filter(x=>x.type===0||x.type===2);return localDuas[cat]||[]}
  function openCategory(cat){currentList=byType(cat);currentIndex=0;openItem(0,cat)}
  function openItem(i,cat){if(!currentList.length)return;currentIndex=(i+currentList.length)%currentList.length;const x=currentList[currentIndex];const m=q('adhkarModal');q('dhModalBadge').textContent=cats.find(c=>c.id===cat)&&cats.find(c=>c.id===cat).title||'الأذكار';q('dhModalTitle').textContent=(cat==='morning'?'الذكر الصباحي':cat==='evening'?'الذكر المسائي':'الذكر والدعاء');q('dhModalCount').textContent=x.count===1?'مرة واحدة':`${x.count} مرات`;q('dhModalText').textContent=x.content||x.text;q('dhModalSource').textContent=x.source||'';q('dhModalArt').textContent=cats.find(c=>c.id===cat)&&cats.find(c=>c.id===cat).icon||'🤲';q('dhDoneText').textContent=isDone(cat,currentIndex)?'تم قراءة هذا الذكر اليوم':'لم يتم إكمال هذا الذكر اليوم';q('dhDoneBtn').textContent=isDone(cat,currentIndex)?'✓ مكتمل':'تم ✓';m.classList.add('open');m.setAttribute('aria-hidden','false');m.dataset.cat=cat}
  function isDone(cat,i){try{return JSON.parse(localStorage.getItem('adhkar_done_v1')||'{}')[key()+':'+cat+':'+i]===true}catch(e){return false}}
  q('dhNext')&&q('dhNext').addEventListener('click',()=>openItem(currentIndex+1,q('adhkarModal').dataset.cat));
  q('dhCopy')&&q('dhCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(q('dhModalText').textContent);toast('تم نسخ الذكر ✓')}catch(e){toast('تعذر النسخ')}});
  q('dhDoneBtn')&&q('dhDoneBtn').addEventListener('click',()=>{const m=q('adhkarModal'),cat=m.dataset.cat;let d={};try{d=JSON.parse(localStorage.getItem('adhkar_done_v1')||'{}')}catch(e){}d[key()+':'+cat+':'+currentIndex]=true;localStorage.setItem('adhkar_done_v1',JSON.stringify(d));q('dhDoneText').textContent='تم قراءة هذا الذكر اليوم';q('dhDoneBtn').textContent='✓ مكتمل';toast('تم تسجيل الذكر ✓')});
  function close(){q('adhkarModal')&&q('adhkarModal').classList.remove('open');q('adhkarModal')&&q('adhkarModal').setAttribute('aria-hidden','true')}
  q('adhkarClose')&&q('adhkarClose').addEventListener('click',close);q('adhkarModal')&&q('adhkarModal').addEventListener('click',e=>{if(e.target===q('adhkarModal'))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  function setupAudio(){const audio=q('adhkarAudio');q('morningAudioBtn')&&q('morningAudioBtn').addEventListener('click',()=>{audio.src=AUDIO.morning;audio.play().catch(()=>{});q('morningAudioBtn').classList.add('active');q('eveningAudioBtn').classList.remove('active')});q('eveningAudioBtn')&&q('eveningAudioBtn').addEventListener('click',()=>{audio.src=AUDIO.evening;audio.play().catch(()=>{});q('eveningAudioBtn').classList.add('active');q('morningAudioBtn').classList.remove('active')})}
  function setupReminder(){const t=q('adhkarReminderToggle');if(!t)return;t.checked=localStorage.getItem('adhkar_reminder')==='1';t.onchange=()=>{if(t.checked){localStorage.setItem('adhkar_reminder','1');if('Notification'in window&&Notification.permission==='default')Notification.requestPermission();toast('تم تفعيل تذكير الأذكار ✓')}else{localStorage.removeItem('adhkar_reminder');toast('تم إيقاف تذكير الأذكار')}}}
  async function load(){renderCats();setupAudio();setupReminder();try{const r=await fetch(DATA_URL,{cache:'force-cache'});if(r.ok){all=await r.json();localStorage.setItem('adhkar_source_cache_v1',JSON.stringify(all))}}catch(e){try{all=JSON.parse(localStorage.getItem('adhkar_source_cache_v1')||'[]')}catch(_){all=[]}}}
  const oldMid=q('midAzkarBtn');if(oldMid)oldMid.addEventListener('click',()=>window.showPage&&window.showPage('adhkar'));
  const oldShow=window.showPage;if(typeof oldShow==='function'&&!window.__adhkarShow){window.__adhkarShow=true;window.showPage=function(id){oldShow(id);if(id==='adhkar'){setTimeout(()=>{document.querySelector('#adhkarPage')&&document.querySelector('#adhkarPage').scrollIntoView({block:'start'});},20)}}}
  load();
})();
}catch(e){window.__jsErr&&window.__jsErr('block 7',e)}

try{
/* ===== Original inline script 8 ===== */

/* ===== مصروفاتي (Money) — controller موحد للشهر والحفظ ===== */
(function(){
const monthDate=document.getElementById('monthDate');
const monthName=document.getElementById('monthName');
const investRate=document.getElementById('investRate');
const charityRate=document.getElementById('charityRate');
const zakatRate=document.getElementById('zakatRate');
const notes=document.getElementById('notes');
const saveBtn=document.getElementById('saveBtn');
const newMonthBtn=document.getElementById('newMonthBtn');
const newMonthTop=document.getElementById('newMonthTop');
const historyBtn=document.getElementById('historyBtn');
const moneyHistoryPanel=document.getElementById('moneyHistoryPanel');
const closeHistory=document.getElementById('closeHistory');
const moneyHistoryList=document.getElementById('moneyHistoryList');
const key='nor-money-dark-preview-v4';
const historyKey='nor-money-dark-history-v1';
const fmt=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
let selectedMoneyMonth='',lastCommittedDate='';
const money=n=>fmt.format(Math.max(0,Number(n)||0))+' ج.م';
const pad=n=>String(n).padStart(2,'0');
function parseISODate(value){const m=String(value||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return null;const y=+m[1],mo=+m[2],d=+m[3],v=new Date(y,mo-1,d,12);return v.getFullYear()===y&&v.getMonth()===mo-1&&v.getDate()===d?v:null}
function monthKeyFromDate(value){const m=String(value||'').match(/^(\d{4})-(\d{2})/);return m?m[1]+'-'+m[2]:''}
function dateForMonth(key){const m=String(key||'').match(/^(\d{4})-(\d{2})$/);return m?m[1]+'-'+m[2]+'-01':''}
function monthLabel(key){const m=String(key||'').match(/^(\d{4})-(\d{2})$/);if(!m)return 'الشهر';return new Intl.DateTimeFormat('ar-EG',{month:'long',year:'numeric'}).format(new Date(+m[1],+m[2]-1,15,12))}
function selectedMonthKey(){return selectedMoneyMonth||monthKeyFromDate(lastCommittedDate||monthDate&&monthDate.value)}
function addRow(target,values=['','','']){const tpl=document.getElementById(target==='fixedRows'?'fixedTemplate':'dailyTemplate').content.cloneNode(true);const row=tpl.querySelector('.finance-row');const dateInput=row.querySelector('.item-date');row.querySelector('.item-name').value=values[0]||'';row.querySelector('.item-amount').value=values[1]||'';dateInput.value=values[2]||'';dateInput.lang='en-GB';dateInput.dir='ltr';dateInput.addEventListener('change',save);row.querySelector('.item-amount').addEventListener('input',update);row.querySelector('.item-name').addEventListener('input',save);row.querySelector('.delete').addEventListener('click',()=>{row.remove();update()});const targetNode=document.getElementById(target);targetNode.appendChild(tpl);window.installAppDateDisplay(targetNode.lastElementChild.querySelector('.item-date'))}
function total(id){return [...document.querySelectorAll('#'+id+' .item-amount')].reduce((a,e)=>a+(Number(e.value)||0),0)}
function rows(id){return [...document.querySelectorAll('#'+id+' .finance-row')].map(r=>[r.querySelector('.item-name').value,r.querySelector('.item-amount').value,r.querySelector('.item-date').value])}
function updateCharts(income,expenses,balance){const max=Math.max(income,expenses,Math.max(balance,0),1),y=n=>180-(Math.max(0,n)/max*155),pts=n=>`55,${y(n*.72)} 335,${y(n*.88)} 620,${y(n)}`;[['incomeLine',income],['expenseLine',expenses],['balanceLine',Math.max(balance,0)]].forEach(([id,n])=>document.getElementById(id).setAttribute('points',pts(n)));[['incomeDot',income],['expenseDot',expenses],['balanceDot',Math.max(balance,0)]].forEach(([id,n])=>document.getElementById(id).setAttribute('cy',y(n)));const area=document.getElementById('balanceArea');if(area){const b=Math.max(0,balance);area.setAttribute('d',`M55 180 L335 ${y(b*.88)} L620 ${y(b)} L620 180 Z`)}}
function update(persist=true){const income=[...document.querySelectorAll('.income-input')].reduce((a,e)=>a+(Number(e.value)||0),0),fixed=total('fixedRows'),daily=total('dailyRows'),expenses=fixed+daily,balance=income-expenses,pct=income?expenses/income*100:0;document.getElementById('incomeTotalInput').value=money(income);document.getElementById('fixedTotal').textContent=money(fixed);document.getElementById('dailyTotal').textContent=money(daily);document.getElementById('incomeStat').textContent=money(income);document.getElementById('expenseStat').textContent=money(expenses);document.getElementById('balanceStat').textContent=money(balance);document.getElementById('percentStat').textContent=pct.toFixed(1)+'%';updateExpenseDonut(pct);const tips=[];if(!income)tips.push('أضف مرتبًا أو أكثر لتبدأ قراءة التحليل المالي.');else{if(balance<0)tips.push('⚠️ الإنفاق تجاوز الدخل بمقدار '+money(-balance)+'؛ راجع المصروفات القابلة للتقليل أولًا.');else if(balance/income<.15)tips.push('💡 المتبقي أقل من 15% من دخلك؛ ضع حدًا أسبوعيًا للمصروفات اليومية.');else tips.push('✅ لديك متبقٍ جيد قدره '+money(balance)+'؛ يمكنك توزيعه بين الطوارئ والادخار.');if(fixed/income>.35)tips.push('📌 التزاماتك الثابتة تتخطى 35% من الدخل؛ تجنب إضافة قسط جديد إن أمكن.');if(daily/income>.4)tips.push('🛒 المصروف اليومي مرتفع؛ راقب الطعام والمواصلات والمشتريات الصغيرة.')}document.getElementById('tips').innerHTML=tips.slice(0,3).map(x=>'<div class="tip">'+x+'</div>').join('');calculateExtras(balance);if(persist)save(false)}
function updateExpenseDonut(pct){const value=Math.min(100,Math.max(0,pct)),d=document.getElementById('expenseDonut');if(d){d.style.setProperty('--donut-progress',value+'%');document.getElementById('expenseDonutValue').textContent=value.toFixed(1)+'%';document.getElementById('percentStatInline').textContent=value.toFixed(1)+'%'}}
function calculateExtras(balance){const r=Number(investRate.value)||0;document.getElementById('investAnswer').textContent=money(Math.max(0,balance)*r/100);const cr=Number(charityRate.value)||0;document.getElementById('charityAnswer').textContent=money(Math.max(0,balance)*cr/100)+' صدقة';const zr=Number(zakatRate.value)||0;document.getElementById('zakatAnswer').textContent=money(Math.max(0,balance)*zr/100)+' زكاة'}
function currentState(){return {income:[...document.querySelectorAll('.income-input')].map(x=>x.value),fixed:rows('fixedRows'),daily:rows('dailyRows'),date:(monthKeyFromDate(monthDate.value)===selectedMonthKey()?monthDate.value:(lastCommittedDate||dateForMonth(selectedMonthKey()))),month:selectedMonthKey(),rate:investRate.value,charityRate:charityRate.value,zakatRate:zakatRate.value,notes:notes.value,locked:!!window.__moneyLocked}}
function save(){try{localStorage.setItem(key,JSON.stringify(currentState()))}catch(e){}}
function clearRows(id){document.getElementById(id).innerHTML=''}
function populateMonthSelect(dateStr){const active=parseISODate(dateStr)||new Date();const year=active.getFullYear(),opts=[];for(let m=1;m<=12;m++){const val=year+'-'+pad(m);opts.push('<option value="'+val+'">'+monthLabel(val)+'</option>')}monthName.innerHTML=opts.join('');const wanted=monthKeyFromDate(dateStr)||year+'-'+pad(active.getMonth()+1);monthName.value=wanted}
function setCurrentMonthOption(_label,dateStr){const safeDate=parseISODate(dateStr)?dateStr:(dateForMonth(selectedMonthKey())||dateForMonth(monthKeyFromDate(monthDate.value)));if(safeDate){monthDate.value=safeDate;lastCommittedDate=safeDate;selectedMoneyMonth=monthKeyFromDate(safeDate)}populateMonthSelect(monthDate.value);const label=monthLabel(selectedMonthKey());const tab=document.getElementById('moneyMonthLabel');if(tab)tab.textContent=label;const icon=document.querySelector('#moneyMonthTab .money-month-icon');if(icon)icon.textContent='🗓️';const tabNode=document.getElementById('moneyMonthTab');if(tabNode)tabNode.title=selectedMonthKey()===monthKeyFromDate(new Date().getFullYear()+'-'+pad(new Date().getMonth()+1)+'-01')?'الشهر الحالي':'الشهر المحدد'}
function applyState(s,persist=true){const todayKey=new Date().getFullYear()+'-'+pad(new Date().getMonth()+1),safeDate=parseISODate(s&&s.date)?s.date:(dateForMonth(todayKey));clearRows('fixedRows');clearRows('dailyRows');document.querySelectorAll('.income-input').forEach((e,i)=>e.value=(s&&s.income||[])[i]||'');(s&&s.fixed||[]).forEach(x=>addRow('fixedRows',x));(s&&s.daily||[]).forEach(x=>addRow('dailyRows',x));monthDate.value=safeDate;monthDate.lang='en-GB';monthDate.dir='ltr';window.refreshAppDateDisplays(document.getElementById('moneyRoot'));selectedMoneyMonth=monthKeyFromDate(safeDate);lastCommittedDate=safeDate;setCurrentMonthOption('',safeDate);investRate.value=s&&s.rate||'20';charityRate.value=s&&s.charityRate||'1';zakatRate.value=s&&s.zakatRate||'2.5';notes.value=s&&s.notes||'';window.__moneyLocked=!!(s&&s.locked);applyMoneyLock();update(persist)}
function yearOf(s){const m=monthKeyFromDate(s.date);return m?m.slice(0,4):String(s.savedAt||'').slice(0,4)||'غير محدد'}
function getHistory(){try{return JSON.parse(localStorage.getItem(historyKey)||'[]')}catch(e){return []}}
function archiveRecord(s){const income=(s.income||[]).reduce((a,x)=>a+(Number(x)||0),0),expenses=(s.fixed||[]).concat(s.daily||[]).reduce((a,x)=>a+(Number(x[1])||0),0);const record={...s,month:monthKeyFromDate(s.date)||s.month,incomeTotal:income,expensesTotal:expenses,savedAt:new Date().toISOString()};let arr=getHistory();arr=[record,...arr.filter(x=>!(monthKeyFromDate(x.date)===monthKeyFromDate(record.date)))].slice(0,120);localStorage.setItem(historyKey,JSON.stringify(arr))}
function renderHistory(){const list=moneyHistoryList;if(!list)return;const arr=getHistory();if(!arr.length){list.innerHTML='<p class="small-muted">لا توجد أشهر محفوظة بعد. عند بدء شهر جديد سيُحفظ الشهر الحالي هنا.</p>';return}const groups={};arr.forEach((s,i)=>{const y=yearOf(s);(groups[y]||(groups[y]=[])).push({...s,_i:i})});list.innerHTML=Object.keys(groups).sort((a,b)=>b.localeCompare(a)).map(y=>{const items=groups[y],income=items.reduce((a,s)=>a+(Number(s.incomeTotal)||0),0),expenses=items.reduce((a,s)=>a+(Number(s.expensesTotal)||0),0);return '<details class="annual-group"><summary>ملخص سنة '+y+' — '+items.length+' شهر</summary><div class="annual-total"><span>الدخل: '+money(income)+'</span><span>المصروفات: '+money(expenses)+'</span><span>المتبقي: '+money(income-expenses)+'</span></div>'+items.map(s=>'<div class="annual-month"><div><strong>'+monthLabel(monthKeyFromDate(s.date))+'</strong><small> — دخل '+money(s.incomeTotal||0)+' | مصروفات '+money(s.expensesTotal||0)+'</small></div><button type="button" data-open-history="'+s._i+'">فتح الشهر</button></div>').join('')+'</details>'}).join('')}
function hasData(s){return !!((s.income||[]).some(Boolean)||(s.fixed||[]).length||(s.daily||[]).length||(s.notes&&s.notes.trim()))}
function switchToMonth(targetDate){const targetKey=targetDate.getFullYear()+'-'+pad(targetDate.getMonth()+1),cur=currentState(),curKey=selectedMonthKey();if(targetKey===curKey){monthDate.value=targetDate.getFullYear()+'-'+pad(targetDate.getMonth()+1)+'-'+pad(targetDate.getDate());window.refreshAppDateDisplays(document.getElementById('moneyRoot'));setCurrentMonthOption('',monthDate.value);save();return}if(hasData(cur))archiveRecord(cur);const found=getHistory().find(r=>monthKeyFromDate(r.date)===targetKey);const ns=found||freshState(new Date(targetDate.getFullYear(),targetDate.getMonth(),1,12));if(!parseISODate(ns.date)||monthKeyFromDate(ns.date)!==targetKey)ns.date=dateForMonth(targetKey);ns.month=targetKey;localStorage.setItem(key,JSON.stringify(ns));applyState(ns);renderHistory()}
if(monthDate){monthDate.lang='en-GB';monthDate.dir='ltr';monthDate.addEventListener('change',()=>{const d=parseISODate(monthDate.value);if(!d)return;switchToMonth(d)})}
if(monthName)monthName.addEventListener('change',()=>{const m=monthName.value.match(/^(\d{4})-(\d{2})$/);if(m)switchToMonth(new Date(+m[1],+m[2]-1,1,12))});
function freshState(date){const d=date||new Date(),iso=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),m=iso.slice(0,7);return {income:['','',''],fixed:[],daily:[],date:iso,month:m,rate:'20',charityRate:'1',zakatRate:'2.5',notes:'',locked:false}}
function load(){let s=null;try{s=JSON.parse(localStorage.getItem(key)||'null')}catch(e){}if(!s||typeof s!=='object')s=freshState(new Date());if(!parseISODate(s.date))s.date=dateForMonth(new Date().getFullYear()+'-'+pad(new Date().getMonth()+1));s.income=Array.isArray(s.income)?s.income:['','',''];s.fixed=Array.isArray(s.fixed)?s.fixed:[];s.daily=Array.isArray(s.daily)?s.daily:[];s.month=monthKeyFromDate(s.date);applyState(s,true);renderHistory()}
function applyMoneyLock(){const root=document.getElementById('moneyRoot');if(!root)return;root.classList.toggle('money-locked',!!window.__moneyLocked);root.querySelectorAll('input,textarea,select,.add,.delete,#saveBtn,#newMonthBtn,#newMonthTop').forEach(el=>{el.disabled=!!window.__moneyLocked});root.querySelectorAll('.close-month').forEach(b=>{b.disabled=false;b.textContent=window.__moneyLocked?'🔓 فتح الشهر':'🔒 إغلاق الشهر'});const tab=document.getElementById('moneyMonthTab');if(tab)tab.classList.toggle('locked',!!window.__moneyLocked)}
function toastMoney(msg){let t=document.getElementById('moneyLockToast');if(!t){t=document.createElement('div');t.id='moneyLockToast';t.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;padding:10px 16px;border-radius:999px;background:#176c55;color:#fff;font:800 12px Tahoma;box-shadow:0 10px 24px rgba(23,108,85,.25)';document.body.appendChild(t)}t.textContent=msg;clearTimeout(window.__moneyToastTimer);window.__moneyToastTimer=setTimeout(()=>t.remove(),2200)}
function toggleMoneyLock(){window.__moneyLocked=!window.__moneyLocked;save();applyMoneyLock();toastMoney(window.__moneyLocked?'تم قفل الشهر 🔒 — البيانات محمية من التعديل.':'تم فتح الشهر 🔓 — يمكنك التعديل الآن.')}
function newMonth(){const s=currentState();if(window.__moneyLocked){toastMoney('افتح الشهر أولًا قبل بدء شهر جديد.');return}if(hasData(s))archiveRecord(s);const old=parseISODate(s.date)||new Date(),d=new Date(old.getFullYear(),old.getMonth()+1,1,12),fresh=freshState(d);localStorage.setItem(key,JSON.stringify(fresh));applyState(fresh);renderHistory()}
document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>{addRow(b.dataset.add);update()}));document.querySelectorAll('.income-input').forEach(e=>e.addEventListener('input',update));[investRate,charityRate,zakatRate,notes].forEach(e=>e.addEventListener(e.tagName==='SELECT'?'change':'input',()=>{const income=[...document.querySelectorAll('.income-input')].reduce((a,x)=>a+(Number(x.value)||0),0);calculateExtras(income-total('fixedRows')-total('dailyRows'));save()}));if(saveBtn)saveBtn.addEventListener('click',()=>save());if(newMonthBtn)newMonthBtn.addEventListener('click',newMonth);if(newMonthTop)newMonthTop.addEventListener('click',newMonth);document.querySelectorAll('.close-month').forEach(b=>b.addEventListener('click',toggleMoneyLock));if(historyBtn)historyBtn.addEventListener('click',()=>{moneyHistoryPanel.hidden=!moneyHistoryPanel.hidden;renderHistory()});if(closeHistory)closeHistory.addEventListener('click',()=>moneyHistoryPanel.hidden=true);if(moneyHistoryList)moneyHistoryList.addEventListener('click',e=>{const b=e.target.closest('[data-open-history]');if(!b)return;const s=getHistory()[Number(b.dataset.openHistory)];if(s){applyState(s);moneyHistoryPanel.hidden=true;window.scrollTo({top:0,behavior:'smooth'})}});load();
})();
}catch(e){window.__jsErr&&window.__jsErr('block 8',e)}

try{
/* ===== Original inline script 9 ===== */

/* ===== Tasks (Focus Flow) — منطق مستقل داخل IIFE ===== */
(function(){

/* ================= DATA ================= */
const TASK_ICONS = ["📝","💬","📞","📧","🛒","🧹","🚗","☕","💻","🎨","🏋️","🍳","🧘","🎯","🔔","📅","🎵","🎮","🌱","⚡","💡","🏆","📊","🖊️","🧠","🔥","🌙","☀️","✅","📌","🧾","🛠️"];
const SUBJ_ICONS = ["📐","⚗️","🧬","⚛️","📖","🌍","🏛️","💻","🗣️","🎨","🏃","🎵","➗","🧾","⚖️","🏥","📊","🧪","📚","🖊️","🧠","🌐","🎓","📏","🔬","🧮","📜","🗺️","🎼","🖥️","🧑‍🔬","📕"];

let store = loadStore();
function loadStore(){
  let data;
  try{
    const raw = localStorage.getItem('focusFlowData');
    data = raw ? JSON.parse(raw) : null;
  }catch(e){ data = null; }
  if(!data) data = {tasks:[], taskHistory:[], subjects:[], subjHistory:[], schedule:[], subjectNotes:{}};
  if(!data.subjectNotes) data.subjectNotes = {};
  if(!data.schedule) data.schedule = [];
  data.schedule.forEach(s=>{
    if(!s.date){ s.date = toISO(new Date()); }
    if(s.completed===undefined) s.completed=false;
    if(!s.status) s.status='idle';
  });
  return data;
}
function saveStore(){ localStorage.setItem('focusFlowData', JSON.stringify(store)); }

let selectedTaskIcon = TASK_ICONS[0];
let selectedSubjIcon = SUBJ_ICONS[0];
let selectedSchedSubjectId = null;
let selectedTaskMode = 'countdown';
let selectedSchedMode = 'countdown';
function setTaskMode(m){
  selectedTaskMode = m;
  document.querySelectorAll('#taskModeToggle .mode-btn').forEach(b=>b.classList.toggle('active', b.dataset.mode===m));
  document.getElementById('taskDurationRow').style.display = m==='countdown' ? 'block' : 'none';
}
function setSchedMode(m){
  selectedSchedMode = m;
  document.querySelectorAll('#schedModeToggle .mode-btn').forEach(b=>b.classList.toggle('active', b.dataset.mode===m));
  document.getElementById('schedDurationRow').style.display = m==='countdown' ? 'block' : 'none';
}
let activeItem = null; // {type:'task'|'schedule', id}
const intervals = {}; // key: type+id -> intervalId
let reschedTarget = null; // {type,id}
let scheduleView = 'list';
let scheduleStripStart = new Date();
let selectedScheduleDate = null;
let calendarMonth = new Date();

function toISO(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function todayISO(){ return toISO(new Date()); }
function formatDateShort(iso){ return window.formatAppDate(iso); }
selectedScheduleDate = todayISO();

/* ================= INIT ================= */
function buildIconGrid(container, icons, onPick){
  container.innerHTML = icons.map((ic,i)=>`<div class="icon-opt${i===0?' sel':''}" data-ic="${ic}">${ic}</div>`).join('');
  container.querySelectorAll('.icon-opt').forEach(el=>{
    el.addEventListener('click', ()=>{
      container.querySelectorAll('.icon-opt').forEach(x=>x.classList.remove('sel'));
      el.classList.add('sel');
      onPick(el.dataset.ic);
    });
  });
}
buildIconGrid(document.getElementById('taskIconGrid'), TASK_ICONS, ic=>selectedTaskIcon=ic);
buildIconGrid(document.getElementById('subjIconGrid'), SUBJ_ICONS, ic=>selectedSubjIcon=ic);

document.getElementById('taskDate').value = todayISO();
document.getElementById('schedDate').value = selectedScheduleDate;
buildTime12Select('taskTime', 4, 0, 'م');
buildTime12Select('schedTime', 4, 0, 'م');
buildTime12Select('reschedTime', 4, 0, 'م');

rolloverOldTasks();
renderAll();
resumeRunningTimers();
setScheduleView('list');
updateLiveClock();
setInterval(updateLiveClock, 15000);
setInterval(()=>{
  const today = todayISO();
  if(localStorage.getItem('ff_lastDate') !== today){
    const changed = rolloverOldTasks();
    if(changed){
      renderTasks(); renderHistory();
      toast('📅 يوم جديد! تم أرشفة مهام الأمس وصفحتك جاهزة لمهام اليوم');
    }
  }
}, 5*60*1000);

/* ================= TABS ================= */
function switchTab(tab){
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.toggle('active', b.dataset.tab===tab));
  document.getElementById('view-tasks')&&document.getElementById('view-tasks').classList.toggle('active', tab==='tasks');
  document.getElementById('view-students')&&document.getElementById('view-students').classList.toggle('active', tab==='students');
}
function togglePanel(id){
  document.getElementById(id).classList.toggle('open');
}
function openSchedPanel(){
  document.getElementById('schedDate').value = selectedScheduleDate;
  const p = document.getElementById('schedPanel');
  p.classList.add('open');
  p.scrollIntoView({behavior:'smooth', block:'center'});
}

/* ================= LIVE CLOCK + PROGRESS RING ================= */
const RING_CIRCUMFERENCE = 2*Math.PI*66;
function fmt12(d){
  let h = d.getHours();
  const m = d.getMinutes();
  const ampm = h>=12 ? 'م' : 'ص';
  h = h%12; if(h===0) h=12;
  return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+' '+ampm;
}
function updateLiveClock(){
  const el = document.getElementById('liveClockText');
  if(el) el.textContent = fmt12(new Date());
}
function updateProgressRing(){
  const ring = document.getElementById('ringProgress');
  if(!activeItem){ ring.setAttribute('stroke-dashoffset', RING_CIRCUMFERENCE); return; }
  const item = findItem(activeItem.type, activeItem.id);
  if(!item){ ring.setAttribute('stroke-dashoffset', RING_CIRCUMFERENCE); return; }
  if(item.mode==='countup'){
    // no fixed total: show a full ring while running/paused, empty when idle
    ring.setAttribute('stroke-dashoffset', item.status==='idle' ? RING_CIRCUMFERENCE : 0);
    return;
  }
  if(!item.totalSec){ ring.setAttribute('stroke-dashoffset', RING_CIRCUMFERENCE); return; }
  const pctRemaining = Math.max(0, Math.min(1, item.remainingSec/item.totalSec));
  ring.setAttribute('stroke-dashoffset', RING_CIRCUMFERENCE*(1-pctRemaining));
}


/* ================= TIME HELPERS ================= */
function fmt(sec){
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec/60), s = sec%60;
  return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
}
function clockNow(d){ return fmt12(d); }
function timeStr12(hhmm){
  if(!hhmm) return '';
  const parts = hhmm.split(':');
  const h = parseInt(parts[0],10), m = parseInt(parts[1],10);
  const ampm = h>=12 ? 'م' : 'ص';
  let hh = h%12; if(hh===0) hh=12;
  return String(hh).padStart(2,'0')+':'+String(m).padStart(2,'0')+' '+ampm;
}

/* ================= 12-HOUR TIME PICKERS ================= */
function buildTime12Select(prefix, defaultH, defaultM, defaultAmpm){
  const hourSel = document.getElementById(prefix+'Hour');
  const minSel = document.getElementById(prefix+'Min');
  hourSel.innerHTML = Array.from({length:12},(_,i)=>i+1).map(h=>`<option value="${h}">${h}</option>`).join('');
  minSel.innerHTML = Array.from({length:12},(_,i)=>i*5).map(m=>`<option value="${m}">${String(m).padStart(2,'0')}</option>`).join('');
  hourSel.value = defaultH;
  minSel.value = defaultM;
  document.getElementById(prefix+'Ampm').value = defaultAmpm;
}
function getTime12Value(prefix){
  const h = parseInt(document.getElementById(prefix+'Hour').value,10);
  const m = parseInt(document.getElementById(prefix+'Min').value,10);
  const ampm = document.getElementById(prefix+'Ampm').value;
  let hh = h%12;
  if(ampm==='م') hh += 12;
  return String(hh).padStart(2,'0')+':'+String(m).padStart(2,'0');
}
function setTime12Value(prefix, hhmm){
  if(!hhmm) return;
  const [H,M] = hhmm.split(':').map(Number);
  const ampm = H>=12 ? 'م' : 'ص';
  let h12 = H%12; if(h12===0) h12=12;
  const mRounded = Math.round(M/5)*5 % 60;
  document.getElementById(prefix+'Hour').value = h12;
  document.getElementById(prefix+'Min').value = mRounded;
  document.getElementById(prefix+'Ampm').value = ampm;
}
function toggleTimePicker(prefix){
  const enabled = document.getElementById(prefix+'Enable').checked;
  document.getElementById(prefix+'Picker').style.display = enabled ? 'flex' : 'none';
}
function ensureSchedTimer(s){
  if(!s.mode) s.mode = 'countdown';
  if(s.mode==='countdown'){
    if(!s.totalSec){
      s.totalSec = (s.duration||45)*60;
      s.remainingSec = s.totalSec;
      s.status = s.status || 'idle';
    }
  }else{
    if(s.elapsedSec===undefined){ s.elapsedSec = 0; }
    s.status = s.status || 'idle';
  }
}
function findItem(type,id){
  if(type==='task') return store.tasks.find(x=>x.id===id);
  const s = store.schedule.find(x=>x.id===id);
  if(s) ensureSchedTimer(s);
  return s;
}
function historyKeyFor(type){ return type==='task' ? 'taskHistory' : 'subjHistory'; }

/* ================= ADD TASK / SUBJECT ================= */
function addTask(){
  const name = document.getElementById('taskName').value.trim();
  const mode = selectedTaskMode;
  const dur = parseInt(document.getElementById('taskDuration').value)||25;
  const date = document.getElementById('taskDate').value || todayISO();
  const time = document.getElementById('taskTimeEnable').checked ? getTime12Value('taskTime') : '';
  if(!name){ toast('اكتب اسم المهمة أولاً'); return; }
  const item = {id:'t'+Date.now(), name, icon:selectedTaskIcon, mode,
    totalSec: mode==='countdown'?dur*60:0, remainingSec: mode==='countdown'?dur*60:0, elapsedSec:0,
    status:'idle', createdAt:Date.now(), scheduledDate:date, scheduledTime:time};
  store.tasks.unshift(item);
  saveStore();
  document.getElementById('taskName').value='';
  document.getElementById('taskDate').value = todayISO();
  document.getElementById('taskTimeEnable').checked = false;
  document.getElementById('taskTimePicker').style.display = 'none';
  setTaskMode('countdown');
  togglePanel('taskPanel');
  renderTasks();
  toast(date===todayISO() ? 'تمت إضافة المهمة ✓' : `تمت جدولة المهمة ليوم ${formatDateShort(date)} ✓`);
}
function addSubject(){
  const name = document.getElementById('subjName').value.trim();
  if(!name){ toast('اكتب اسم المادة أولاً'); return; }
  const item = {id:'s'+Date.now(), name, icon:selectedSubjIcon, createdAt:Date.now()};
  store.subjects.unshift(item);
  saveStore();
  document.getElementById('subjName').value='';
  togglePanel('subjPanel');
  renderSubjectChips();
  buildSchedSubjectPicker();
  buildNotesSubjectSelect();
  toast('تمت إضافة المادة ✓ — دوس عليها تحت لتجدولها في الجدول');
}

/* ================= TIMER ENGINE (tasks + schedule sessions) ================= */
function keyOf(type,id){ return type+'_'+id; }

function startTimer(type,id){
  const item = findItem(type,id);
  if(!item || item.status==='running') return;
  item.status='running';
  saveStore();
  const k = keyOf(type,id);
  if(intervals[k]) clearInterval(intervals[k]);
  intervals[k] = setInterval(()=>tick(type,id), 1000);
  setActive(type,id);
  render(type);
}
function pauseTimer(type,id){
  const item = findItem(type,id);
  if(!item) return;
  item.status='paused';
  const k = keyOf(type,id);
  if(intervals[k]){ clearInterval(intervals[k]); delete intervals[k]; }
  saveStore();
  render(type);
}
function tick(type,id){
  const item = findItem(type,id);
  if(!item || item.status!=='running') return;
  if(item.mode==='countup'){
    item.elapsedSec = (item.elapsedSec||0) + 1;
    saveStore();
    render(type);
    return;
  }
  item.remainingSec--;
  if(item.remainingSec<=0){
    item.remainingSec = 0;
    finishItem(type,id,true);
    return;
  }
  saveStore();
  render(type);
}
function snoozeItem(type,id){
  const item = findItem(type,id);
  if(!item) return;
  if(item.mode==='countup'){ toast('التأجيل غير متاح لعدّاد تصاعدي'); return; }
  item.remainingSec += 5*60;
  item.totalSec = Math.max(item.totalSec, item.remainingSec);
  if(item.status==='finished') item.status='paused';
  saveStore();
  render(type);
  toast('تم تأجيل الوقت 5 دقائق ⏱');
}
function openResched(type,id){
  const item = findItem(type,id);
  if(!item) return;
  const nm = type==='task' ? item.name : subjNameOf(item);
  const ic = type==='task' ? item.icon : subjIconOf(item);
  reschedTarget = {type,id};
  document.getElementById('reschedTargetName').textContent = `${ic} ${nm} — اختر اليوم والوقت الجديد`;
  document.getElementById('reschedDate').value = (type==='task'?item.scheduledDate:item.date) || todayISO();
  setTime12Value('reschedTime', (type==='task'?item.scheduledTime:item.time) || '16:00');
  document.getElementById('reschedModal')&&document.getElementById('reschedModal').classList.add('open');
}
function closeResched(){
  document.getElementById('reschedModal')&&document.getElementById('reschedModal').classList.remove('open');
  reschedTarget = null;
}
function confirmResched(){
  if(!reschedTarget) return;
  const item = findItem(reschedTarget.type, reschedTarget.id);
  if(!item) return;
  const date = document.getElementById('reschedDate').value || todayISO();
  const time = getTime12Value('reschedTime');
  if(reschedTarget.type==='task'){
    item.scheduledDate = date; item.scheduledTime = time;
  }else{
    item.date = date; item.time = time;
  }
  if(item.status==='finished') item.status='idle';
  saveStore();
  render(reschedTarget.type);
  if(reschedTarget.type==='schedule'){ buildScheduleStrip(); renderSchedule(); renderScheduleTimeline(); renderTodayPlan(); renderMiniCalendar(); }
  toast(date===todayISO() ? 'تم التأجيل لليوم في الوقت المحدد ✓' : `تم التأجيل ليوم ${formatDateShort(date)} ✓`);
  closeResched();
}
function ctrlResched(){ if(activeItem) openResched(activeItem.type, activeItem.id); }
function subjNameOf(schedItem){ const s = store.subjects.find(x=>x.id===schedItem.subjectId); return s?s.name:'مادة محذوفة'; }
function subjIconOf(schedItem){ const s = store.subjects.find(x=>x.id===schedItem.subjectId); return s?s.icon:'❔'; }

function finishItem(type,id,auto){
  const item = findItem(type,id);
  if(!item) return;
  const k = keyOf(type,id);
  if(intervals[k]){ clearInterval(intervals[k]); delete intervals[k]; }
  item.status='finished';
  const nm = type==='task' ? item.name : subjNameOf(item);
  const ic = type==='task' ? item.icon : subjIconOf(item);
  const plannedMin = item.mode==='countup' ? Math.max(1,Math.round((item.elapsedSec||0)/60)) : Math.round(item.totalSec/60);
  const hist = store[historyKeyFor(type)];
  hist.unshift({name:nm, icon:ic, finishedAt:Date.now(), plannedMin});
  if(hist.length>60) hist.length=60;
  if(type==='schedule') item.completed = true;
  saveStore();
  render(type);
  if(type==='schedule'){ renderSchedule(); renderScheduleTimeline(); renderTodayPlan(); renderSubjectChart(); renderMiniCalendar(); }
  if(auto) playChime();
  toast(auto ? `انتهى الوقت: ${nm} 🎉` : `تم إنهاء: ${nm} ✓`);
}
function deleteItem(type,id){
  const k = keyOf(type,id);
  if(intervals[k]){ clearInterval(intervals[k]); delete intervals[k]; }
  if(type==='task') store.tasks = store.tasks.filter(x=>x.id!==id);
  else store.schedule = store.schedule.filter(x=>x.id!==id);
  if(activeItem && activeItem.type===type && activeItem.id===id) activeItem=null;
  saveStore();
  render(type);
  updateDial();
  if(type==='schedule'){ buildScheduleStrip(); renderSchedule(); renderScheduleTimeline(); renderTodayPlan(); renderMiniCalendar(); }
}
function resumeRunningTimers(){
  store.tasks.forEach(t=>{ if(t.status==='running'){ intervals[keyOf('task',t.id)] = setInterval(()=>tick('task',t.id),1000); } });
  store.schedule.forEach(s=>{ if(s.status==='running'){ ensureSchedTimer(s); intervals[keyOf('schedule',s.id)] = setInterval(()=>tick('schedule',s.id),1000); } });
}
function rolloverOldTasks(){
  const today = todayISO();
  if(localStorage.getItem('ff_lastDate') === today) return false;
  let changed = false;
  store.tasks = store.tasks.filter(t=>{
    const day = t.scheduledDate || toISO(new Date(t.createdAt||Date.now()));
    if(day < today){
      if(t.status !== 'finished'){
        const plannedMin = t.mode==='countup' ? Math.max(1,Math.round((t.elapsedSec||0)/60)) : Math.round((t.totalSec||0)/60);
        store.taskHistory.unshift({name:t.name, icon:t.icon, finishedAt:Date.now(), plannedMin});
        if(store.taskHistory.length>60) store.taskHistory.length=60;
      }
      const k = keyOf('task', t.id);
      if(intervals[k]){ clearInterval(intervals[k]); delete intervals[k]; }
      if(activeItem && activeItem.type==='task' && activeItem.id===t.id) activeItem=null;
      changed = true;
      return false;
    }
    return true;
  });
  localStorage.setItem('ff_lastDate', today);
  if(changed) saveStore();
  return changed;
}

/* ================= ACTIVE / DIAL ================= */
function setActive(type,id){
  activeItem = {type,id};
  updateDial();
}
function updateDial(){
  const ringBtn=document.getElementById('ringPlayBtn'), ringIcon=document.getElementById('ringPlayIcon');
  const btnSnooze=document.getElementById('btnSnooze'), btnFinish=document.getElementById('btnFinish'), btnResched=document.getElementById('btnResched');
  if(!activeItem){
    document.getElementById('activeIcon').textContent='🌙';
    document.getElementById('activeTime').textContent='00:00';
    document.getElementById('activeNameText').textContent='اختر مهمة أو حصة مذاكرة';
    setStatusPill('idle','بلا نشاط');
    document.getElementById('metaEndSub').textContent='—';
    ringBtn.disabled=true; btnSnooze.disabled=true; btnFinish.disabled=true; btnResched.disabled=true;
    ringIcon.textContent='▶';
    document.getElementById('ringCaption').textContent='Start';
    updateProgressRing();
    return;
  }
  const item = findItem(activeItem.type, activeItem.id);
  if(!item){ activeItem=null; updateDial(); return; }
  ringBtn.disabled=false; btnSnooze.disabled=(item.mode==='countup'); btnFinish.disabled=false; btnResched.disabled=false;
  const nm = activeItem.type==='task' ? item.name : subjNameOf(item);
  const ic = activeItem.type==='task' ? item.icon : subjIconOf(item);
  document.getElementById('activeIcon').textContent = ic;
  document.getElementById('activeTime').textContent = fmt(item.mode==='countup' ? (item.elapsedSec||0) : item.remainingSec);
  document.getElementById('activeNameText').textContent = nm;

  const statusLabels = {idle:'لم يبدأ بعد', running:'جاري الآن', paused:'متوقف مؤقتًا', finished:'انتهى'};
  setStatusPill(item.status, statusLabels[item.status]||item.status);
  ringIcon.textContent = item.status==='running' ? '⏸' : '▶';
  ringBtn.disabled = item.status==='finished';
  document.getElementById('ringCaption').textContent = item.status==='running' ? 'Pause' : (item.status==='finished' ? 'Done' : 'Start');

  if(item.mode==='countup'){
    document.getElementById('metaEndSub').textContent = item.status==='running' ? '⏳ يعدّ تصاعديًا...' : 'جاهز للبدء من صفر';
  }else{
    document.getElementById('metaEndSub').textContent = 'ينتهي: ' + clockNow(new Date(Date.now()+item.remainingSec*1000));
  }
  updateProgressRing();
}
function setStatusPill(status,text){
  const el = document.getElementById('activeStatus');
  el.className = 'status-pill status-'+status;
  el.textContent = text;
}
function ctrlPlayPause(){
  if(!activeItem) return;
  const item = findItem(activeItem.type, activeItem.id);
  if(!item) return;
  if(item.status==='running') pauseTimer(activeItem.type, activeItem.id);
  else startTimer(activeItem.type, activeItem.id);
  updateDial();
}
function ctrlSnooze(){ if(activeItem){ snoozeItem(activeItem.type, activeItem.id); updateDial(); } }
function ctrlFinish(){ if(activeItem){ finishItem(activeItem.type, activeItem.id,false); updateDial(); } }

/* ================= RENDER: TASKS ================= */
function render(type){
  if(type==='task') renderTasks(); else { renderSchedule(); renderScheduleTimeline(); }
  if(activeItem) updateDial();
}
function renderAll(){
  renderTasks(); renderSubjectChips(); renderHistory();
  buildSchedSubjectPicker(); buildScheduleStrip(); renderSchedule(); renderScheduleTimeline();
  renderTodayPlan(); renderSubjectChart(); renderMiniCalendar(); buildNotesSubjectSelect();
}

function taskRowHtml(item){
  const isCountup = item.mode==='countup';
  const pct = (!isCountup && item.totalSec>0) ? Math.round((1-item.remainingSec/item.totalSec)*100) : 0;
  const isActive = activeItem && activeItem.type==='task' && activeItem.id===item.id;
  const statusTxt = {idle:'لم يبدأ',running:'يعمل الآن',paused:'متوقف',finished:'مكتمل'}[item.status];
  const durTxt = isCountup ? '⏳ عدّاد تصاعدي' : `${Math.round(item.totalSec/60)} د`;
  const dateBadge = (item.scheduledDate && item.scheduledDate!==todayISO())
    ? `<span class="row-date-badge">📅 ${formatDateShort(item.scheduledDate)}${item.scheduledTime?' · '+timeStr12(item.scheduledTime):''}</span>`
    : (item.scheduledTime ? `<span class="row-date-badge">⏰ ${timeStr12(item.scheduledTime)}</span>` : '');
  return `
  <div class="item-row${isActive?' active-item':''}" onclick="selectFromRow(event,'task','${item.id}')">
    <div class="item-icon">${item.icon}</div>
    <div class="item-info">
      <div class="nm">${escapeHtml(item.name)}</div>
      <div class="meta-line">${statusTxt} · ${durTxt} ${dateBadge}</div>
      ${isCountup ? '' : `<div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>`}
    </div>
    <div class="mini-time mono">${fmt(isCountup ? (item.elapsedSec||0) : item.remainingSec)}</div>
    <div class="row-btns">
      <button class="icon-btn play" title="${item.status==='running'?'إيقاف':'تشغيل'}" onclick="rowToggle(event,'task','${item.id}')"><span class="btn-ico">${item.status==='running'?'⏸':'▶'}</span><span class="btn-label">${item.status==='running'?'إيقاف':'ابدأ'}</span></button>
      ${isCountup ? '' : `<button class="icon-btn snooze5" title="تأجيل 5 دقائق" onclick="rowSnooze(event,'task','${item.id}')"><span class="btn-ico">⏱</span><span class="btn-label">تأجيل 5د</span></button>`}
      <button class="icon-btn resched" title="تأجيل ليوم/وقت آخر" onclick="rowResched(event,'task','${item.id}')"><span class="btn-ico">📅</span><span class="btn-label">تأجيل</span></button>
      <button class="icon-btn fin" title="إنهاء" onclick="rowFinish(event,'task','${item.id}')"><span class="btn-ico">✔</span><span class="btn-label">إنهاء</span></button>
      <button class="icon-btn del" title="حذف" onclick="rowDelete(event,'task','${item.id}')"><span class="btn-ico">🗑</span><span class="btn-label">حذف</span></button>
    </div>
  </div>`;
}
function renderTasks(){
  const list = document.getElementById('ffTaskList');
  document.getElementById('taskCount').textContent = `(${store.tasks.length})`;
  if(!store.tasks.length){ list.innerHTML = `<div class="empty-note">لا توجد مهام بعد — أضف أول مهمة لتبدأ التركيز 🎯</div>`; return; }
  const today = todayISO();
  const todays = store.tasks.filter(t=>!t.scheduledDate || t.scheduledDate<=today);
  const upcoming = store.tasks.filter(t=>t.scheduledDate && t.scheduledDate>today);
  let html = todays.map(t=>taskRowHtml(t)).join('');
  if(upcoming.length){
    html += `<div class="section-subhead">🗓️ مهام مجدولة قادمة</div>` + upcoming.map(t=>taskRowHtml(t)).join('');
  }
  list.innerHTML = html || `<div class="empty-note">لا توجد مهام اليوم</div>`;
}
function renderSubjectChips(){
  const holder = document.getElementById('subjChipRow');
  if(!store.subjects.length){ holder.innerHTML = `<div class="empty-note">لا توجد مواد بعد — أضف مادتك الأولى 📚</div>`; return; }
  holder.innerHTML = store.subjects.map(s=>`
    <button class="subj-chip" onclick="quickScheduleSubject('${s.id}')">
      <span class="chip-ic">${s.icon}</span>${escapeHtml(s.name)}
      <span class="chip-hint">+ جدولة</span>
    </button>`).join('');
}
function quickScheduleSubject(id){
  selectedSchedSubjectId = id;
  buildSchedSubjectPicker();
  openSchedPanel();
}
function selectFromRow(e,type,id){ setActive(type,id); render(type); }
function rowToggle(e,type,id){ e.stopPropagation(); const item=findItem(type,id); if(item.status==='running') pauseTimer(type,id); else startTimer(type,id); }
function rowSnooze(e,type,id){ e.stopPropagation(); snoozeItem(type,id); }
function rowResched(e,type,id){ e.stopPropagation(); openResched(type,id); }
function rowFinish(e,type,id){ e.stopPropagation(); finishItem(type,id,false); }
function rowDelete(e,type,id){ e.stopPropagation(); deleteItem(type,id); }
function rowNote(e,id){ e.stopPropagation(); openNoteModal(id); }
let noteTargetId = null;
function openNoteModal(id){
  const s = store.schedule.find(x=>x.id===id);
  if(!s) return;
  noteTargetId = id;
  const subj = store.subjects.find(x=>x.id===s.subjectId);
  document.getElementById('noteModalName').textContent = `${subj?subj.icon:'📖'} ${subj?subj.name:'مادة'} — ${timeStr12(s.time)}`;
  document.getElementById('noteModalText').value = s.note || '';
  document.getElementById('noteModal')&&document.getElementById('noteModal').classList.add('open');
}
function closeNoteModal(){
  document.getElementById('noteModal')&&document.getElementById('noteModal').classList.remove('open');
  noteTargetId = null;
}
function confirmNote(){
  if(!noteTargetId) return;
  const s = store.schedule.find(x=>x.id===noteTargetId);
  if(!s) return;
  s.note = document.getElementById('noteModalText').value.trim();
  saveStore();
  renderSchedule(); renderScheduleTimeline(); renderTodayPlan();
  toast('تم حفظ الملاحظة ✓');
  closeNoteModal();
}

function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

/* ================= HISTORY ================= */
function renderHistory(){
  const th = document.getElementById('taskHistoryList');
  th.innerHTML = store.taskHistory.length ? store.taskHistory.map(h=>histRow(h)).join('') : `<div class="empty-note">لا يوجد سجل مهام حتى الآن</div>`;
  const sh = document.getElementById('subjHistoryList');
  sh.innerHTML = store.subjHistory.length ? store.subjHistory.map(h=>histRow(h)).join('') : `<div class="empty-note">لا يوجد سجل مذاكرة حتى الآن</div>`;
}
function histRow(h){
  const d = new Date(h.finishedAt);
  const dateStr = window.formatAppDate(d) + ' - ' + clockNow(d);
  return `<div class="hist-row"><span class="h-icon">${h.icon}</span><span class="h-name">${escapeHtml(h.name)}</span><span class="h-date">${h.plannedMin} د · ${dateStr}</span></div>`;
}
function clearHistory(key){
  if(!confirm('مسح السجل بالكامل؟')) return;
  store[key] = [];
  saveStore();
  renderHistory();
  if(key==='subjHistory') renderSubjectChart();
}
function toggleCollapse(wrapId, btnId){
  document.getElementById(wrapId).classList.toggle('open');
  document.getElementById(btnId).classList.toggle('open');
}

/* ================= SCHEDULE (date-based, playable) ================= */
function buildSchedSubjectPicker(){
  const holder = document.getElementById('schedSubjectPicker');
  if(!store.subjects.length){
    holder.innerHTML = `<div class="empty-note" style="padding:10px;">أضف مادة أولاً من الأعلى قبل إنشاء الجدول</div>`;
    selectedSchedSubjectId = null;
    return;
  }
  if(!selectedSchedSubjectId || !store.subjects.find(s=>s.id===selectedSchedSubjectId)){
    selectedSchedSubjectId = store.subjects[0].id;
  }
  holder.innerHTML = store.subjects.map(s=>`
    <div class="subj-pick-item${s.id===selectedSchedSubjectId?' sel':''}" data-sid="${s.id}" onclick="pickSchedSubject('${s.id}')">
      <span class="ic">${s.icon}</span><span>${escapeHtml(s.name)}</span>
    </div>`).join('');
}
function pickSchedSubject(id){
  selectedSchedSubjectId = id;
  document.querySelectorAll('#schedSubjectPicker .subj-pick-item').forEach(el=>el.classList.toggle('sel', el.dataset.sid===id));
}
function buildScheduleStrip(){
  const holder = document.getElementById('dateStrip');
  const monthLabel = document.getElementById('scheduleMonthLabel');
  const base = new Date(scheduleStripStart); base.setHours(0,0,0,0);
  let html='';
  for(let i=0;i<7;i++){
    const d = new Date(base); d.setDate(base.getDate()+i);
    const iso = toISO(d);
    const dayName = d.toLocaleDateString('ar-EG',{weekday:'short'});
    const dayNum = d.getDate();
    const isSel = iso===selectedScheduleDate;
    const hasItems = store.schedule.some(s=>s.date===iso);
    html += `<button class="date-chip${isSel?' active':''}" data-date="${iso}" onclick="pickScheduleDate('${iso}')">
      <span class="dn">${dayName}</span><strong>${dayNum}</strong>${hasItems?'<span class="dot"></span>':''}
    </button>`;
  }
  holder.innerHTML = html;
  monthLabel.textContent = base.toLocaleDateString('ar-EG',{month:'long',year:'numeric'});
  document.getElementById('monthPicker').value = base.getFullYear()+'-'+String(base.getMonth()+1).padStart(2,'0');
}
function shiftStrip(days){
  scheduleStripStart.setDate(scheduleStripStart.getDate()+days);
  buildScheduleStrip();
}
function jumpToMonth(){
  const val = document.getElementById('monthPicker').value;
  if(!val) return;
  const [y,m] = val.split('-').map(Number);
  scheduleStripStart = new Date(y, m-1, 1);
  buildScheduleStrip();
}
function pickScheduleDate(iso){
  selectedScheduleDate = iso;
  buildScheduleStrip();
  renderSchedule();
  renderScheduleTimeline();
  renderMiniCalendar();
}
function setScheduleView(v){
  scheduleView = v;
  document.getElementById('viewListBtn')&&document.getElementById('viewListBtn').classList.toggle('active', v==='list');
  document.getElementById('viewTimelineBtn')&&document.getElementById('viewTimelineBtn').classList.toggle('active', v==='timeline');
  document.getElementById('scheduleList').style.display = v==='list' ? 'block' : 'none';
  document.getElementById('scheduleTimeline').style.display = v==='timeline' ? 'block' : 'none';
}
function addSchedule(){
  const date = document.getElementById('schedDate').value || selectedScheduleDate;
  const time = getTime12Value('schedTime');
  const mode = selectedSchedMode;
  const dur = parseInt(document.getElementById('schedDuration').value)||45;
  const tag = document.getElementById('schedTag').value;
  const note = document.getElementById('schedNote').value.trim();
  if(!selectedSchedSubjectId){ toast('أضف مادة أولاً قبل إنشاء الجدول'); return; }
  store.schedule.push({id:'sc'+Date.now(), date, time, subjectId:selectedSchedSubjectId, mode,
    duration:dur, tag, note, completed:false, status:'idle',
    totalSec: mode==='countdown'?dur*60:0, remainingSec: mode==='countdown'?dur*60:0, elapsedSec:0});
  saveStore();
  document.getElementById('schedNote').value = '';
  setSchedMode('countdown');
  togglePanel('schedPanel');
  selectedScheduleDate = date;
  buildScheduleStrip();
  renderSchedule();
  renderScheduleTimeline();
  renderTodayPlan();
  renderMiniCalendar();
  toast('أُضيف للجدول ✓');
}
function tagClass(tag){
  if(tag==='استراحة') return 'rest';
  if(tag==='واجب') return 'homework';
  return '';
}
function scheduleRowHtml(s){
  ensureSchedTimer(s);
  const isCountup = s.mode==='countup';
  const subj = store.subjects.find(x=>x.id===s.subjectId);
  const ic = subj ? subj.icon : '❔';
  const nm = subj ? subj.name : 'مادة محذوفة';
  const isActive = activeItem && activeItem.type==='schedule' && activeItem.id===s.id;
  const pct = (!isCountup && s.totalSec>0) ? Math.round((1-s.remainingSec/s.totalSec)*100) : 0;
  const statusTxt = s.completed ? 'مكتملة' : {idle:'لم تبدأ',running:'شغّالة الآن',paused:'متوقفة',finished:'مكتملة'}[s.status];
  const durTxt = isCountup ? '⏳ عدّاد تصاعدي' : `${Math.round(s.totalSec/60)} د`;
  return `
  <div class="item-row${isActive?' active-item':''}" onclick="selectFromRow(event,'schedule','${s.id}')">
    <div class="item-icon">${ic}</div>
    <div class="item-info">
      <div class="nm">${escapeHtml(nm)}</div>
      <div class="meta-line">${statusTxt} · <span class="row-date-badge">🕒 ${timeStr12(s.time)}</span> · ${durTxt} <span class="row-date-badge">${s.completed?'✅ منتهية':(s.tag||'مذاكرة')}</span></div>
      ${isCountup ? '' : `<div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>`}
      ${s.note ? `<div class="item-note" title="${escapeHtml(s.note)}">📝 ${escapeHtml(s.note)}</div>` : ''}
    </div>
    <div class="mini-time mono">${fmt(isCountup ? (s.elapsedSec||0) : s.remainingSec)}</div>
    <div class="row-btns">
      <button class="icon-btn play" title="${s.status==='running'?'إيقاف':'تشغيل'}" onclick="rowToggle(event,'schedule','${s.id}')"><span class="btn-ico">${s.status==='running'?'⏸':'▶'}</span><span class="btn-label">${s.status==='running'?'إيقاف':'ابدأ'}</span></button>
      <button class="icon-btn note" title="ملاحظة" onclick="rowNote(event,'${s.id}')"><span class="btn-ico">📝</span><span class="btn-label">ملاحظة</span></button>
      <button class="icon-btn resched" title="تأجيل ليوم/وقت آخر" onclick="rowResched(event,'schedule','${s.id}')"><span class="btn-ico">📅</span><span class="btn-label">تأجيل</span></button>
      <button class="icon-btn fin" title="إنهاء" onclick="rowFinish(event,'schedule','${s.id}')"><span class="btn-ico">✔</span><span class="btn-label">إنهاء</span></button>
      <button class="icon-btn del" title="حذف" onclick="rowDelete(event,'schedule','${s.id}')"><span class="btn-ico">🗑</span><span class="btn-label">حذف</span></button>
    </div>
  </div>`;
}
function renderSchedule(){
  const items = store.schedule.filter(s=>s.date===selectedScheduleDate).sort((a,b)=>a.time.localeCompare(b.time));
  const list = document.getElementById('scheduleList');
  if(!items.length){ list.innerHTML = `<div class="empty-note">لا توجد عناصر في خطة يوم ${formatDateShort(selectedScheduleDate)}</div>`; return; }
  list.innerHTML = items.map(s=>scheduleRowHtml(s)).join('');
}
function addMinutesToTime(timeStr, mins){
  const [h,m] = timeStr.split(':').map(Number);
  let total = h*60+m+mins;
  total = ((total%1440)+1440)%1440;
  const hh = Math.floor(total/60), mm = total%60;
  return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
}
function renderScheduleTimeline(){
  // weekly board: one column per visible day, small dot+box per item, red when completed
  const holder = document.getElementById('scheduleTimeline');
  const base = new Date(scheduleStripStart); base.setHours(0,0,0,0);
  let html = '<div class="board-wrap">';
  for(let i=0;i<7;i++){
    const d = new Date(base); d.setDate(base.getDate()+i);
    const iso = toISO(d);
    const dayName = d.toLocaleDateString('ar-EG',{weekday:'short'});
    const items = store.schedule.filter(s=>s.date===iso).sort((a,b)=>a.time.localeCompare(b.time));
    html += `<div class="board-col${iso===selectedScheduleDate?' board-col-active':''}">
      <div class="board-col-head" onclick="pickScheduleDate('${iso}')" style="cursor:pointer;">${dayName}<strong>${d.getDate()}</strong></div>`;
    if(!items.length){
      html += `<div class="board-empty">لا يوجد</div>`;
    }else{
      items.forEach(s=>{
        const subj = store.subjects.find(x=>x.id===s.subjectId);
        const ic = subj ? subj.icon : '❔';
        const nm = subj ? subj.name : 'محذوفة';
        html += `<div class="board-item${s.completed?' board-done':''}">
          <span class="board-dot"></span>
          <div class="board-box" onclick="pickScheduleDate('${iso}')" title="${escapeHtml(nm)} — ${timeStr12(s.time)}${s.note?' — '+escapeHtml(s.note):''}">
            <div class="b-top"><span>${ic}</span><span class="b-nm">${escapeHtml(nm)}</span>${s.note?'<span> 📝</span>':''}</div>
            <span class="b-time">${timeStr12(s.time)}${s.completed?' ✕':''}</span>
          </div>
        </div>`;
      });
    }
    html += `</div>`;
  }
  html += '</div>';
  holder.innerHTML = html;
}
function renderTodayPlan(){
  const block = document.getElementById('todayPlanBlock');
  const today = todayISO();
  const dayName = new Date().toLocaleDateString('ar-EG',{weekday:'long'});
  document.getElementById('todayPlanDayName').textContent = dayName;
  const items = store.schedule.filter(s=>s.date===today).sort((a,b)=>a.time.localeCompare(b.time));
  if(!items.length){ block.style.display='none'; return; }
  block.style.display='block';
  document.getElementById('todayPlanList').innerHTML = items.map(s=>{
    ensureSchedTimer(s);
    const subj = store.subjects.find(x=>x.id===s.subjectId);
    const ic = subj ? subj.icon : '❔';
    const nm = subj ? subj.name : 'مادة محذوفة';
    const btnLabel = s.completed ? '✓ تم' : (s.status==='running' ? '⏸ إيقاف' : '▶ ابدأ');
    const disabled = (!subj || s.completed) ? 'disabled' : '';
    return `<div class="today-plan-row">
      <span class="tp-ic">${ic}</span>
      <span class="tp-time mono">${timeStr12(s.time)}</span>
      <span class="tp-name">${escapeHtml(nm)} <span class="row-date-badge">${s.tag||'مذاكرة'}</span></span>
      <button ${disabled} onclick="startTodayPlanItem('${s.id}')">${btnLabel}</button>
    </div>`;
  }).join('');
}
function startTodayPlanItem(scheduleId){
  const s = store.schedule.find(x=>x.id===scheduleId);
  if(!s) return;
  ensureSchedTimer(s);
  if(s.status==='running'){ pauseTimer('schedule', s.id); }
  else{ setActive('schedule', s.id); startTimer('schedule', s.id); }
  switchTab('students');
  renderTodayPlan();
  toast('🎯 خطة اليوم جاهزة على التايمر بالأعلى');
}
function deleteSchedule(id){ deleteItem('schedule', id); }
function exportPlan(){
  if(!store.schedule.length){ toast('أضف عناصر للجدول أولاً'); return; }
  const grouped = {};
  store.schedule.forEach(s=>{ (grouped[s.date] = grouped[s.date]||[]).push(s); });
  const dates = Object.keys(grouped).sort();
  let html = '';
  dates.forEach(date=>{
    const d = new Date(date+'T00:00:00');
    html += `<h3>${window.formatAppDate(d)}</h3>`;
    grouped[date].sort((a,b)=>a.time.localeCompare(b.time)).forEach(s=>{
      const subj = store.subjects.find(x=>x.id===s.subjectId);
      const nm = subj ? `${subj.icon} ${subj.name}` : 'مادة محذوفة';
      html += `<div class="p-row"><strong>${timeStr12(s.time)}</strong><span>${nm}</span><span>${s.tag||'مذاكرة'}</span><span>${s.mode==='countup'?'عدّاد تصاعدي':(s.duration+' دقيقة')}</span><span>${s.completed?'✅ منتهية':''}</span>${s.note?`<span>📝 ${s.note}</span>`:''}</div>`;
    });
  });
  document.getElementById('printContent').innerHTML = html || '<p>لا توجد خطة بعد.</p>';
  window.print();
}

/* ================= SUBJECT DISTRIBUTION CHART ================= */
function renderSubjectChart(){
  const holder = document.getElementById('subjChartHolder');
  if(!store.subjHistory.length){ holder.innerHTML = `<div class="empty-note">ابدأ أول جلسة مذاكرة عشان تظهر إحصائياتك هنا 📊</div>`; return; }
  const totals = {};
  store.subjHistory.forEach(h=>{ totals[h.name] = (totals[h.name]||0) + (h.plannedMin||0); });
  const entries = Object.entries(totals).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const grandTotal = entries.reduce((s,[,v])=>s+v,0) || 1;
  const palette = ['#7c6fe0','#39a6ca','#3fb88f','#e2a24c','#e2707e','#a3a9bd'];
  const r=58, C=2*Math.PI*r;
  let offset=0, segs='', legend='';
  entries.forEach(([name,val],i)=>{
    const pct = val/grandTotal;
    const len = pct*C;
    const color = palette[i%palette.length];
    segs += `<circle cx="76" cy="76" r="${r}" fill="none" stroke="${color}" stroke-width="19" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-offset}" transform="rotate(-90 76 76)"/>`;
    offset += len;
    legend += `<div class="legend-row"><span class="dot" style="background:${color}"></span><span class="lg-name">${escapeHtml(name)}</span><span class="lg-pct">${Math.round(pct*100)}%</span></div>`;
  });
  holder.innerHTML = `
    <div class="chart-flex">
      <svg viewBox="0 0 152 152" width="128" height="128">
        <circle cx="76" cy="76" r="${r}" fill="none" stroke="#ebeef8" stroke-width="19"/>
        ${segs}
        <text x="76" y="72" text-anchor="middle" font-size="9.5" fill="#7c8399">الإجمالي</text>
        <text x="76" y="88" text-anchor="middle" font-size="14" font-weight="800" fill="#232945">${grandTotal} د</text>
      </svg>
      <div class="chart-legend">${legend}</div>
    </div>`;
}

/* ================= MINI PROFESSIONAL CALENDAR ================= */
function renderMiniCalendar(){
  const holder = document.getElementById('miniCalendar');
  const y = calendarMonth.getFullYear(), m = calendarMonth.getMonth();
  const first = new Date(y,m,1);
  const startOffset = (first.getDay()+1)%7; // week starts Saturday
  const daysInMonth = new Date(y,m+1,0).getDate();
  const prevDays = new Date(y,m,0).getDate();
  const todayIso = todayISO();
  const dow = ['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
  let cells = '';
  for(let i=0;i<startOffset;i++){
    const dayNum = prevDays - startOffset + i + 1;
    cells += `<div class="cal-day other-month">${dayNum}</div>`;
  }
  for(let d=1; d<=daysInMonth; d++){
    const iso = toISO(new Date(y,m,d));
    const hasItems = store.schedule.some(s=>s.date===iso);
    const isToday = iso===todayIso;
    const isSel = iso===selectedScheduleDate;
    cells += `<div class="cal-day${isToday?' is-today':''}${isSel?' is-selected':''}" onclick="calendarPick('${iso}')">${d}${hasItems?'<span class="cal-dot"></span>':''}</div>`;
  }
  const totalCells = startOffset + daysInMonth;
  const remaining = (7 - (totalCells % 7)) % 7;
  for(let i=1;i<=remaining;i++){ cells += `<div class="cal-day other-month">${i}</div>`; }
  holder.innerHTML = `
    <div class="cal-head">
      <div class="cal-nav"><button onclick="calShift(-1)">‹</button></div>
      <span class="cal-title">${first.toLocaleDateString('ar-EG',{month:'long',year:'numeric'})}</span>
      <div class="cal-nav"><button onclick="calShift(1)">›</button></div>
    </div>
    <div class="cal-grid">${dow.map(d=>`<div class="cal-dow">${d}</div>`).join('')}${cells}</div>
  `;
}
function calShift(n){
  calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth()+n, 1);
  renderMiniCalendar();
}
function calendarPick(iso){
  selectedScheduleDate = iso;
  const d = new Date(iso+'T00:00:00');
  scheduleStripStart = new Date(d);
  buildScheduleStrip();
  renderSchedule();
  renderScheduleTimeline();
  renderMiniCalendar();
  toast(`تم اختيار ${formatDateShort(iso)}`);
}

/* ================= SUBJECT NOTES ================= */
function buildNotesSubjectSelect(){
  const sel = document.getElementById('notesSubjectSelect');
  const box = document.getElementById('notesText');
  if(!store.subjects.length){
    sel.innerHTML = `<option value="">أضف مادة أولاً</option>`;
    box.value=''; box.disabled=true;
    return;
  }
  box.disabled=false;
  sel.innerHTML = store.subjects.map(s=>`<option value="${s.id}">${s.icon} ${escapeHtml(s.name)}</option>`).join('');
  loadSubjectNote();
}
function loadSubjectNote(){
  const id = document.getElementById('notesSubjectSelect').value;
  document.getElementById('notesText').value = (store.subjectNotes && store.subjectNotes[id]) || '';
}
function saveSubjectNote(){
  const id = document.getElementById('notesSubjectSelect').value;
  if(!id){ toast('أضف مادة أولاً'); return; }
  if(!store.subjectNotes) store.subjectNotes = {};
  store.subjectNotes[id] = document.getElementById('notesText').value;
  saveStore();
  toast('تم حفظ الملاحظة ✓');
}

/* ================= SHARE / QR ================= */
function openShare(){
  document.getElementById('shareModal')&&document.getElementById('shareModal').classList.add('open');
  const link = window.location.href;
  document.getElementById('shareLink').value = link;
  const holder = document.getElementById('qrcode');
  holder.innerHTML='';
  try{
    if(window.QRCode){
      new QRCode(holder, {text: link, width:180, height:180, colorDark:"#232945", colorLight:"#ffffff"});
    }else{
      holder.innerHTML = '<p style="color:#333;font-size:12px;">تعذر تحميل مكتبة QR (تحتاج اتصال إنترنت)</p>';
    }
  }catch(e){
    holder.innerHTML = '<p style="color:#333;font-size:12px;">تعذر إنشاء رمز QR</p>';
  }
}
function closeShare(){ document.getElementById('shareModal')&&document.getElementById('shareModal').classList.remove('open'); }
function copyLink(){
  const inp = document.getElementById('shareLink');
  inp.select();
  navigator.clipboard&&navigator.clipboard.writeText(inp.value).then(()=>toast('تم نسخ الرابط ✓')).catch(()=>toast('انسخه يدويًا'));
}

/* ================= SOUND ALERT ================= */
let soundOn = localStorage.getItem('ff_sound') !== 'off';
let audioCtx = null;
function updateSoundBtn(){ document.getElementById('soundToggleBtn').textContent = soundOn ? '🔔' : '🔕'; }
function toggleSound(){
  soundOn = !soundOn;
  localStorage.setItem('ff_sound', soundOn ? 'on' : 'off');
  updateSoundBtn();
  if(soundOn) playChime();
  toast(soundOn ? 'صوت التنبيه مُفعّل 🔔' : 'صوت التنبيه متوقف 🔕');
}
function playChime(){
  if(!soundOn) return;
  try{
    if(!audioCtx) audioCtx = new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const notes = [880, 1108, 1318, 1108];
    notes.forEach((f,i)=>{
      const t0 = now + i*0.16;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(0.22, t0+0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0+0.38);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t0);
      osc.stop(t0+0.4);
    });
  }catch(e){ /* audio not available */ }
}
updateSoundBtn();

/* ================= TOAST ================= */
let toastTimer;
function toast(msg){
  const t = document.getElementById('ffToast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove('show'), 2200);
}


/* expose functions referenced by inline onclick= attributes */
window.addSchedule=addSchedule;
window.addSubject=addSubject;
window.addTask=addTask;
window.calShift=calShift;
window.calendarPick=calendarPick;
window.clearHistory=clearHistory;
window.closeNoteModal=closeNoteModal;
window.closeResched=closeResched;
window.closeShare=closeShare;
window.confirmNote=confirmNote;
window.confirmResched=confirmResched;
window.copyLink=copyLink;
window.ctrlFinish=ctrlFinish;
window.ctrlPlayPause=ctrlPlayPause;
window.ctrlResched=ctrlResched;
window.ctrlSnooze=ctrlSnooze;
window.exportPlan=exportPlan;
window.openSchedPanel=openSchedPanel;
window.openShare=openShare;
window.pickSchedSubject=pickSchedSubject;
window.pickScheduleDate=pickScheduleDate;
window.quickScheduleSubject=quickScheduleSubject;
window.rowDelete=rowDelete;
window.rowFinish=rowFinish;
window.rowNote=rowNote;
window.rowResched=rowResched;
window.rowSnooze=rowSnooze;
window.rowToggle=rowToggle;
window.saveSubjectNote=saveSubjectNote;
window.selectFromRow=selectFromRow;
window.setSchedMode=setSchedMode;
window.setScheduleView=setScheduleView;
window.setTaskMode=setTaskMode;
window.shiftStrip=shiftStrip;
window.startTodayPlanItem=startTodayPlanItem;
window.switchTab=switchTab;
window.toggleCollapse=toggleCollapse;
window.togglePanel=togglePanel;
window.toggleSound=toggleSound;
})();
}catch(e){window.__jsErr&&window.__jsErr('block 9',e)}

try{
/* ===== Original inline script 10 ===== */

/* ===== Protect (اعتني بنفسك) — منطق مستقل داخل IIFE ===== */
(function(){

/* ================= STORAGE ================= */
const STORAGE_KEY = 'selfcare_v1';
function loadStore(){
  let data;
  try{ data = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); }catch(e){ data = null; }
  if(!data) data = {};
  if(!data.settings) data.settings = {};
  const s = data.settings;
  if(s.dark===undefined) s.dark = false;
  if(!s.fbUrl) s.fbUrl = 'https://www.facebook.com';
  if(!s.ttUrl) s.ttUrl = 'https://www.tiktok.com';
  if(!s.fbMinutes) s.fbMinutes = 15;
  if(!s.ttMinutes) s.ttMinutes = 15;
  if(!s.habitName) s.habitName = '';
  if(!data.logs) data.logs = {};
  if(!data.logs.social) data.logs.social = {};
  if(!data.logs.habit) data.logs.habit = {};
  if(!data.tasksByDate) data.tasksByDate = {};
  if(!data.timers) data.timers = {
    fb:{running:false, remainingSec:s.fbMinutes*60, endAt:null},
    tt:{running:false, remainingSec:s.ttMinutes*60, endAt:null}
  };
  return data;
}
let store = loadStore();
function saveStore(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); }
window.__protectStore=store;

/* ================= HELPERS ================= */
function toISO(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function todayISO(){ return toISO(new Date()); }
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function fmtTime(sec){
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec/3600), m = Math.floor((sec%3600)/60), s = sec%60;
  if(h>0) return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
  return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
}
function escapeHtml(str){ return String(str).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
let toastTimer;
function toast(msg){
  const t = document.getElementById('careToast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove('show'), 2600);
}

/* ================= THEME ================= */
function applyTheme(){
  document.getElementById('protectRoot').setAttribute('data-theme', store.settings.dark ? 'dark' : 'light');
  document.getElementById('themeBtn').textContent = store.settings.dark ? '☀️' : '🌙';
}
function toggleTheme(){
  store.settings.dark = !store.settings.dark;
  saveStore();
  applyTheme();
}

/* ================= COVER TIPS (rotating) ================= */
const COVER_TIPS = [
  'كل خطوة صغيرة بتاخدها النهاردة بتفرق بكرة 🌱',
  'الاستمرارية أهم من الكمال، كمّل زي ما إنت 💪',
  'وقتك أثمن حاجة تملكها — اصرفه صح ⏳',
  'يوم صعب مش معناه فشل، معناه إنك لسه بتحاول 🌤️',
  'اهتم بدماغك زي ما بتهتم بجسمك 🧠',
  'راحة العقل أهم استثمار تعمله لنفسك ✨'
];
document.getElementById('coverTip').textContent = pick(COVER_TIPS);

/* ================= SOCIAL MEDIA TIMERS ================= */
function toggleUrlEdit(app){
  const row = document.getElementById(app+'UrlRow');
  row.classList.toggle('open');
  document.getElementById(app+'UrlInput').value = store.settings[app+'Url'];
}
function saveUrl(app){
  const val = document.getElementById(app+'UrlInput').value.trim();
  if(val) store.settings[app+'Url'] = val;
  saveStore();
  document.getElementById(app+'UrlRow').classList.remove('open');
  toast('تم حفظ الرابط ✓');
}
function openApp(app){
  window.open(store.settings[app+'Url'], '_blank');
}
function setDuration(app){
  const val = parseInt(document.getElementById(app+'MinutesInput').value) || 15;
  store.settings[app+'Minutes'] = val;
  const t = store.timers[app];
  if(!t.running){ t.remainingSec = val*60; t.endAt=null; }
  saveStore();
  updateTimerUI(app);
}
function toggleAppTimer(app){
  const t = store.timers[app];
  if(t.running) pauseAppTimer(app); else startAppTimer(app);
}
function startAppTimer(app){
  const t = store.timers[app];
  if(t.running) return;
  if(!t.remainingSec || t.remainingSec<=0) t.remainingSec = (store.settings[app+'Minutes']||15)*60;
  t.endAt = Date.now() + t.remainingSec*1000;
  t.running = true;
  document.getElementById(app+'Card').classList.remove('done');
  saveStore();
  updateTimerUI(app);
}
function pauseAppTimer(app){
  const t = store.timers[app];
  if(!t.running) return;
  t.remainingSec = Math.max(0, Math.round((t.endAt-Date.now())/1000));
  t.running = false;
  saveStore();
  updateTimerUI(app);
}
function resetAppTimer(app){
  const t = store.timers[app];
  t.running = false;
  t.remainingSec = (store.settings[app+'Minutes']||15)*60;
  t.endAt = null;
  document.getElementById(app+'Card').classList.remove('warn','done');
  saveStore();
  updateTimerUI(app);
}
function onTimerDone(app){
  const t = store.timers[app];
  t.running = false;
  t.remainingSec = 0;
  saveStore();
  document.getElementById(app+'Card').classList.remove('warn');
  document.getElementById(app+'Card').classList.add('done');
  playChime();
  toast(pick(TIMER_DONE_MSGS));
}
function updateTimerUI(app){
  const t = store.timers[app];
  const total = (store.settings[app+'Minutes']||15)*60;
  document.getElementById(app+'TimerTime').textContent = fmtTime(t.remainingSec);
  document.getElementById(app+'PlayBtn').textContent = t.running ? '⏸' : '▶';
  document.getElementById(app+'MinutesInput').value = store.settings[app+'Minutes'];
  const warnThreshold = Math.max(30, Math.round(total*0.2));
  const card = document.getElementById(app+'Card');
  const isWarn = t.running && t.remainingSec>0 && t.remainingSec<=warnThreshold;
  card.classList.toggle('warn', isWarn);
  if(t.remainingSec>0) card.classList.remove('done');
}
function tickAppTimers(){
  ['fb','tt'].forEach(app=>{
    if(!document.getElementById(app+'Card')) return;
    const t = store.timers[app];
    if(t.running){
      const rem = Math.max(0, Math.round((t.endAt-Date.now())/1000));
      t.remainingSec = rem;
      if(rem<=0){ onTimerDone(app); }
      else updateTimerUI(app);
    }
  });
}
setInterval(tickAppTimers, 1000);

/* sound chime */
let audioCtx = null;
function playChime(){
  try{
    if(!audioCtx) audioCtx = new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    [880,1108,1318].forEach((f,i)=>{
      const t0 = now + i*0.16;
      const osc = audioCtx.createOscillator(); const gain = audioCtx.createGain();
      osc.type='sine'; osc.frequency.setValueAtTime(f,t0);
      gain.gain.setValueAtTime(0,t0); gain.gain.linearRampToValueAtTime(0.22,t0+0.02); gain.gain.exponentialRampToValueAtTime(0.0001,t0+0.38);
      osc.connect(gain).connect(audioCtx.destination); osc.start(t0); osc.stop(t0+0.4);
    });
  }catch(e){}
}

const TIMER_DONE_MSGS = [
  '🎉 وقتك خلص! اقفل التطبيق دلوقتي وكافئ نفسك بحاجة تانية',
  '⏰ خلاص! الوقت انتهى، ودماغك محتاج راحة من السكرول 🧠',
  '💪 برافو إنك التزمت! اقفل التطبيق وكمّل يومك بحاجة مفيدة'
];

const TIPS = [
  'فعّل تنبيه وقت الاستخدام من إعدادات هاتفك',
  'اقفل الإشعارات غير الضرورية للتطبيقات',
  'خصص وقت معين باليوم للسوشيال ميديا بس',
  'حط الموبايل في غرفة تانية وقت المذاكرة أو الشغل',
  'بدل السكرول بقراءة كتاب أو مشي 15 دقيقة',
  'امسح أي تطبيق حسيت إنه بياخد وقتك بشكل مبالغ فيه'
];
if(document.getElementById('tipsList')) document.getElementById('tipsList').innerHTML = TIPS.map((t,i)=>`<div class="tip-item"><span class="ti-num">${i+1}.</span><span>${t}</span></div>`).join('');

/* ================= TRACKERS (social + habit) ================= */
const successMsgs = ['🎉 برافو عليك!','💪 استمر كده!','🌟 يوم رائع!','🔥 أنت قوي جدًا!','👏 فخور بيك!','✨ خطوة تانية للأمام!'];
const failMsgs = ['لا بأس، بكرة يوم جديد 🌱','المهم إنك تكمل، جرب تاني 💪','كل يوم فرصة جديدة 🌤️','ولا حد كامل، كمّل ولا تستسلم 🙏'];

let viewMonth = { social: clampMonth(new Date()), habit: clampMonth(new Date()) };
function clampMonth(d){
  const min = new Date(2026,0,1), max = new Date(2027,11,1);
  const nd = new Date(d.getFullYear(), d.getMonth(), 1);
  if(nd<min) return min;
  if(nd>max) return max;
  return nd;
}
function shiftMonth(section, delta){
  const d = viewMonth[section];
  viewMonth[section] = clampMonth(new Date(d.getFullYear(), d.getMonth()+delta, 1));
  renderTracker(section);
}
function cycleDay(section, iso){
  if(iso > todayISO()) return;
  const log = store.logs[section];
  const cur = log[iso];
  let next;
  if(!cur) next = 'success';
  else if(cur==='success') next = 'fail';
  else next = null;
  if(next) log[iso] = next; else delete log[iso];
  saveStore();
  renderTracker(section);
  if(next==='success') toast(pick(successMsgs));
  else if(next==='fail') toast(pick(failMsgs));
}
function quickLog(section, status){
  const iso = todayISO();
  store.logs[section][iso] = status;
  saveStore();
  viewMonth[section] = clampMonth(new Date());
  renderTracker(section);
  toast(status==='success' ? pick(successMsgs) : pick(failMsgs));
  const card = document.getElementById(section==='social'?'socialTodayStatus':'habitTodayStatus');
  card.classList.add('anim-pop');
  setTimeout(()=>card.classList.remove('anim-pop'), 300);
}
function computeStats(section){
  const log = store.logs[section];
  let success=0, fail=0;
  Object.values(log).forEach(v=>{ if(v==='success') success++; else if(v==='fail') fail++; });
  const total = success+fail;
  const rate = total ? Math.round(success/total*100) : 0;
  let best=0, run=0;
  let cursor = new Date(2026,0,1);
  const end = new Date(2027,11,31);
  while(cursor<=end){
    const iso = toISO(cursor);
    if(log[iso]==='success'){ run++; if(run>best) best=run; } else run=0;
    cursor.setDate(cursor.getDate()+1);
  }
  let cur=0, first=true;
  let c2 = new Date();
  let guard=0;
  while(guard<900){
    guard++;
    const iso = toISO(c2);
    const st = log[iso];
    if(first && !st){ first=false; c2.setDate(c2.getDate()-1); continue; }
    first=false;
    if(st==='success'){ cur++; c2.setDate(c2.getDate()-1); } else break;
  }
  return {success, fail, rate, best, current:cur, total};
}
const DOW = ['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
function renderTracker(section){
  const d = viewMonth[section];
  const y=d.getFullYear(), m=d.getMonth();
  const first = new Date(y,m,1);
  const startOffset = (first.getDay()+1)%7;
  const daysInMonth = new Date(y,m+1,0).getDate();
  const today = todayISO();
  const log = store.logs[section];
  let cells='';
  for(let i=0;i<startOffset;i++) cells += `<div class="cal2-day other"></div>`;
  for(let dnum=1; dnum<=daysInMonth; dnum++){
    const iso = toISO(new Date(y,m,dnum));
    const status = log[iso];
    const isFuture = iso>today;
    const isToday = iso===today;
    let cls='cal2-day';
    if(status==='success') cls+=' success';
    else if(status==='fail') cls+=' fail';
    if(isToday) cls+=' today';
    if(isFuture) cls+=' future';
    cells += `<div class="${cls}" onclick="cycleDay('${section}','${iso}')">${dnum}</div>`;
  }
  document.getElementById(section+'CalGrid').innerHTML = cells;
  document.getElementById(section+'DowRow').innerHTML = DOW.map(x=>`<div class="cal-dow">${x}</div>`).join('');
  document.getElementById(section+'MonthLabel').textContent = d.toLocaleDateString('ar-EG',{month:'long',year:'numeric'});
  const stats = computeStats(section);
  document.getElementById(section+'StatSuccess').textContent = stats.success;
  document.getElementById(section+'StatFail').textContent = stats.fail;
  document.getElementById(section+'StatRate').textContent = stats.rate+'%';
  document.getElementById(section+'StatStreak').textContent = stats.current;
  document.getElementById(section+'StatBest').textContent = stats.best;
  document.getElementById(section+'StatTotal').textContent = stats.total;
  const todayStatus = log[today];
  const label = todayStatus==='success' ? '✅ تم تسجيل يوم ناجح النهاردة' : todayStatus==='fail' ? '❌ اتسجل النهاردة كصعب — وبكرة يوم جديد' : '⬜ لسه ما سجلتش النهاردة';
  document.getElementById(section+'TodayStatus').textContent = label;
}

/* ================= HABIT NAME ================= */
function saveHabitName(){
  store.settings.habitName = document.getElementById('habitNameInput').value.trim();
  saveStore();
  toast('تم حفظ اسم العادة ✓');
}

/* ================= TODAY'S PLAN (TASKS) ================= */
function careFixed(){
  if(!store.fixedTasks) store.fixedTasks = [];
  if(!store.fixedDone) store.fixedDone = {};
  if(!store.fixedMigrated){
    /* نقل المهام القديمة (كانت بتتغير كل يوم) لقائمة ثابتة — من غير حذف الأصل */
    const seen = {};
    Object.keys(store.tasksByDate||{}).sort().forEach(d=>{
      (store.tasksByDate[d]||[]).forEach(t=>{
        const k = String(t.text||'').trim();
        if(!k) return;
        if(!seen[k]){ seen[k] = 'fx'+Object.keys(seen).length+Date.now().toString(36); store.fixedTasks.push({id:seen[k], text:k}); }
        if(t.done){ (store.fixedDone[d]=store.fixedDone[d]||{})[seen[k]] = 1; }
      });
    });
    store.fixedMigrated = 1; saveStore();
  }
  return store.fixedTasks;
}
function careAddTask(){
  const input = document.getElementById('taskInput');
  const text = input.value.trim();
  if(!text) return;
  careFixed().push({id:'fx'+Date.now(), text});
  saveStore();
  input.value='';
  renderTasks();
}
function toggleTask(id){
  careFixed();
  const today = todayISO();
  const m = store.fixedDone[today] = store.fixedDone[today] || {};
  if(m[id]) delete m[id]; else m[id] = 1;
  saveStore(); renderTasks();
}
function deleteTask(id){
  careFixed();
  if(!confirm('حذف الهدف ده نهائيًا من القائمة الثابتة؟')) return;
  store.fixedTasks = store.fixedTasks.filter(x=>x.id!==id);
  saveStore();
  renderTasks();
}
function renderTasks(){
  const today = todayISO();
  const list = careFixed();
  const dm = store.fixedDone[today] || {};
  document.getElementById('planDateLabel').textContent = window.formatAppDate(new Date());
  if(!list.length){
    document.getElementById('careTaskList').innerHTML = `<div class="task-empty">لا توجد أهداف — أضف أول هدف ثابت 🎯</div>`;
    document.getElementById('taskProgress').textContent = '';
    return;
  }
  const doneCount = list.filter(t=>dm[t.id]).length;
  document.getElementById('taskProgress').textContent = `أنجزت ${doneCount} من ${list.length} هدف اليوم (الأهداف ثابتة كل يوم)`;
  document.getElementById('careTaskList').innerHTML = list.map(t=>`
    <div class="task-item">
      <div class="task-check${dm[t.id]?' done':''}" onclick="toggleTask('${t.id}')">${dm[t.id]?'✓':''}</div>
      <div class="task-text${dm[t.id]?' done':''}">${escapeHtml(t.text)}</div>
      <button class="task-del" onclick="deleteTask('${t.id}')">🗑</button>
    </div>`).join('');
}

/* ================= INIT ================= */
function init(){
  applyTheme();
  if(document.getElementById('fbUrlInput')) document.getElementById('fbUrlInput').value = store.settings.fbUrl;
  if(document.getElementById('ttUrlInput')) document.getElementById('ttUrlInput').value = store.settings.ttUrl;
  if(document.getElementById('fbMinutesInput')) document.getElementById('fbMinutesInput').value = store.settings.fbMinutes;
  if(document.getElementById('ttMinutesInput')) document.getElementById('ttMinutesInput').value = store.settings.ttMinutes;
  if(document.getElementById('habitNameInput')) document.getElementById('habitNameInput').value = store.settings.habitName;
  if(document.getElementById('fbCard')) updateTimerUI('fb');
  if(document.getElementById('ttCard')) updateTimerUI('tt');
  if(document.getElementById('socialCalGrid')) renderTracker('social');
  if(document.getElementById('habitCalGrid')) renderTracker('habit');
  if(document.getElementById('careTaskList')) renderTasks();
}
init();


/* expose functions referenced by inline onclick/onchange/onkeypress attributes */
window.toggleTheme=toggleTheme;
window.toggleUrlEdit=toggleUrlEdit;
window.saveUrl=saveUrl;
window.openApp=openApp;
window.resetAppTimer=resetAppTimer;
window.toggleAppTimer=toggleAppTimer;
window.setDuration=setDuration;
window.quickLog=quickLog;
window.shiftMonth=shiftMonth;
window.careAddTask=careAddTask;
window.saveHabitName=saveHabitName;
window.cycleDay=cycleDay;
window.toggleTask=toggleTask;
window.deleteTask=deleteTask;
})();
}catch(e){window.__jsErr&&window.__jsErr('block 10',e)}

try{
/* ===== Original inline script 11 ===== */

/* Final safety guard: optional UI elements must never throw classList null errors. */
(function(){
  const rawGet=document.getElementById.bind(document);
  window.$safe=function(id){return rawGet(id)};
  const safeIds=['view-students','view-tasks','counterPage','goalsOverlay','seasonTitle','seasonTip','fullHistoryList','newSheetBg','newSheetAudioEl','newSheetAudioBar','newSaSub','remBtn','remModal'];
  // Keep behavior intact; only guard calls made by optional enhancement code.
  window.addEventListener('error',function(e){
    if(e&&e.error&&/classList/.test(String(e.error.message||''))){
      console.warn('HomeFit optional UI guard:',e.error.message);
      e.preventDefault();
    }
  });
})();
}catch(e){window.__jsErr&&window.__jsErr('block 11',e)}

try{
/* ===== Original inline script 12 ===== */

/* ===== FINAL PATCH 2026-09: goals/tasks, notes history, governorate prayer times, compact UI, protect habits, expenses ===== */
(function(){
  const q=id=>document.getElementById(id);
  const safeText=(el,v)=>{if(el)el.textContent=v};

  /* ---------- Compact unified page sizing ---------- */
  const style=document.createElement('style');
  style.textContent=`
    body{padding-bottom:104px!important}
    .app{width:min(100%,540px)!important}
    .page{width:min(100%,540px)!important;margin-inline:auto!important}
    .page-card{width:100%!important}
    .money-app,.focus-app,.protect-app{width:100%!important;max-width:540px!important;margin-inline:auto!important}
    .goals-overlay{padding:8px 8px 100px!important}
    .mg-app{width:min(100%,540px)!important}
    .goals-overlay .topbar{padding:9px 11px!important;margin-bottom:8px!important}
    .goals-overlay .brand-icon{width:38px!important;height:38px!important;font-size:19px!important}
    .goals-overlay .topbar h1{font-size:17px!important}
    .goals-overlay .hero{grid-template-columns:1fr 1fr!important;gap:6px!important;margin-bottom:8px!important}
    .goals-overlay .goals-trio-card{min-height:128px!important;border-radius:15px!important;overflow:hidden!important}
    .goals-overlay .calendar-trio{padding:8px!important}
    .goals-overlay .embedded-goal-art{height:94px!important;object-fit:cover!important}
    .goals-overlay .trio-caption{padding:4px 7px!important;font-size:8px!important}
    .goals-overlay .goals-wisdom-card{display:flex!important;flex-direction:column!important}
    .goals-overlay .goals-wisdom-card .embedded-goal-art{height:82px!important;flex:0 0 82px!important}
    .goals-overlay .wisdom-copy{padding:5px 8px 8px!important}
    .goals-overlay .wisdom-copy b{font-size:14px!important;font-weight:900!important;display:block!important}
    .goals-overlay .wisdom-copy blockquote{margin:3px 0!important;font-size:10px!important;line-height:1.7!important;font-weight:800!important}
    .goals-overlay .wisdom-copy small{font-size:8px!important;font-weight:700!important}
    .goals-overlay .panel{padding:9px!important;border-radius:16px!important}
    .goals-overlay .panel-head{margin-bottom:7px!important}
    .goals-overlay .panel-head h3{font-size:13px!important}
    .goals-overlay .daily-workspace{grid-template-columns:112px minmax(0,1fr)!important;gap:6px!important}
    .goals-overlay .daily-date-box{padding:6px!important}
    .goals-overlay .compact-goal-form{grid-template-columns:38px minmax(0,1fr) 67px!important;gap:4px!important;padding:4px!important}
    .goals-overlay .compact-link{font-size:7px!important;margin-top:2px!important}
    .goals-overlay .quick-icons{gap:4px!important}
    .goals-overlay .quick-icons button{padding:5px 6px!important;font-size:7px!important}
    .goals-overlay .goal{min-height:42px!important;padding:6px 7px!important}
    .goals-overlay .goal-title{font-size:10px!important;font-weight:800!important}
    .goals-overlay .goal-meta{font-size:7px!important}
    .goals-overlay .mg-tabs{margin-bottom:8px!important;padding:4px!important}
    .goals-overlay .mg-tab{padding:7px 4px!important;font-size:9px!important}
    .protect-habit-name-row{display:flex!important;align-items:center!important;gap:7px!important;margin-bottom:12px!important}
    .protect-habit-name{flex:1!important;min-width:0!important;font-weight:900!important;font-size:15px!important}
    .habit-save-btn{flex:0 0 auto!important;padding:8px 10px!important;border-radius:9px!important;color:#fff!important;background:linear-gradient(145deg,#48b9a7,#4e79d8)!important;font-size:9px!important;font-weight:900!important}
    .prayer-governorate-row{display:grid!important;grid-template-columns:auto 110px minmax(0,1fr) auto!important;align-items:center!important;gap:5px!important}
    #governorateSelect{height:31px!important;min-width:0!important;padding:3px 6px!important;border:1px solid #cfe2ea!important;border-radius:9px!important;background:#fff!important;color:#36536b!important;font-size:8px!important;font-weight:800!important}
    #locationText{min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;font-size:7px!important;color:#7890a0!important}
    #getLocationBtn{padding:7px 8px!important;border-radius:9px!important;background:linear-gradient(145deg,#56bfa9,#4b82c8)!important;color:#fff!important;font-size:7px!important;font-weight:900!important}
    .pt-prayer{min-height:55px!important;padding:8px 7px!important;display:grid!important;grid-template-columns:32px minmax(0,1fr) auto 26px!important;align-items:center!important;gap:5px!important;border-radius:13px!important}
    .pt-prayer-icon{width:30px!important;height:30px!important;display:grid!important;place-items:center!important;border-radius:9px!important;font-size:17px!important}
    .pt-prayer-name{font-size:10px!important;font-weight:900!important;white-space:nowrap!important}
    .pt-prayer-time{font-size:10px!important;font-weight:900!important;white-space:nowrap!important}
    .pray-check{width:24px!important;height:24px!important;border-radius:8px!important;font-size:11px!important}
    @media(max-width:430px){
      .app,.page,.money-app,.focus-app,.protect-app{max-width:100%!important}
      .goals-overlay .hero{grid-template-columns:1fr 1fr!important}
      .goals-overlay .daily-workspace{grid-template-columns:1fr!important}
      .goals-overlay .daily-date-box{width:125px!important}
      .prayer-governorate-row{grid-template-columns:auto 94px minmax(0,1fr)!important}
      #getLocationBtn{grid-column:2 / -1!important;width:fit-content!important;justify-self:start!important}
    }
  `;
  document.head.appendChild(style);

  /* Deleted linked tasks are remembered so later goal synchronization cannot recreate them. */
  function deletedLinkedTasks(){try{return JSON.parse(localStorage.getItem('deleted_linked_goal_tasks_v1')||'{}')}catch(e){return {}}}
  function markDeletedLinkedTask(id,date){if(!String(id||'').startsWith('goal-'))return;const all=deletedLinkedTasks();all[date||'']=all[date||'']||{};all[date||''][id]=true;try{localStorage.setItem('deleted_linked_goal_tasks_v1',JSON.stringify(all))}catch(e){}}
  function isDeletedLinkedTask(id,date){const all=deletedLinkedTasks();return !!(all[date||'']&&all[date||''][id])}
  window.markDeletedLinkedTask=markDeletedLinkedTask;
  window.isDeletedLinkedTask=isDeletedLinkedTask;
  /* ---------- Goals linked to the MAIN home tasks ---------- */
  function renderHomeMainTasks(){
    /* The task list itself is painted once by the unified controller (window.renderTasks). */
    if(typeof window.renderTasks==='function') window.renderTasks();
  }
  function syncGoalTasks(dateStr){
    if(typeof taskData!=='function'||typeof saveTaskData!=='function'||typeof data==='undefined') return;
    const d=new Date(dateStr+'T12:00:00');
    const arr=taskData(d);
    const linked=data.daily.filter(g=>g.date===dateStr && g.link && !isDeletedLinkedTask('goal-'+g.id,dateStr));
    const valid=new Set(linked.map(g=>'goal-'+g.id));
    for(let i=arr.length-1;i>=0;i--){
      if(String(arr[i].id||'').startsWith('goal-') && !valid.has(arr[i].id)) arr.splice(i,1);
    }
    linked.forEach(g=>{
      const id='goal-'+g.id; let t=arr.find(x=>x.id===id);
      if(!t){t={id,name:g.title,icon:g.icon||'🎯',type:'مخصص',done:!!g.done};arr.push(t)}
      else {t.name=g.title;t.icon=g.icon||'🎯';t.done=!!g.done;t.type='مخصص'}
    });
    saveTaskData(d,arr);
    if(typeof renderHomeMainTasks==='function') renderHomeMainTasks();
  }
  window.syncGoalTasksForDate=syncGoalTasks;

  /* ---------- Daily goal form: always sync after saving ---------- */
  const dailyForm=q('dailyForm');
  if(dailyForm){
    dailyForm.addEventListener('submit',()=>setTimeout(()=>syncGoalTasks((q('dailyDate')&&q('dailyDate').value)||new Date().toISOString().slice(0,10)),30));
  }

  /* ---------- Notes: save reliably + immediately appear in history ---------- */
  function saveHomeNote(){
    const input=q('noteInput'); if(!input || typeof KEYS==='undefined'||typeof selectedDate==='undefined') return;
    const notes=load(KEYS.notes,{}); notes[dateKey(selectedDate)]=input.value; save(KEYS.notes,notes);
    if(typeof renderHistory==='function'){
      try{ if(q('historyList')) historyHTML(q('historyList')); if(q('fullHistoryList')) historyHTML(q('fullHistoryList')); }catch(e){}
    }
    toast('تم حفظ الملاحظة ✓');
  }
  const saveNoteBtn=q('saveNote'); if(saveNoteBtn)saveNoteBtn.onclick=saveHomeNote;
  const noteInput=q('noteInput'); if(noteInput)noteInput.addEventListener('change',saveHomeNote);

  /* ---------- Prayer times by Egyptian governorate; no GPS permission required ---------- */
  const GOV={
    cairo:{ar:'القاهرة',lat:30.0444,lon:31.2357},giza:{ar:'الجيزة',lat:30.0131,lon:31.2089},alexandria:{ar:'الإسكندرية',lat:31.2001,lon:29.9187},qalyubia:{ar:'القليوبية',lat:30.4667,lon:31.1833},sharqia:{ar:'الشرقية',lat:30.7327,lon:31.7195},dakahlia:{ar:'الدقهلية',lat:31.0364,lon:31.3807},gharbia:{ar:'الغربية',lat:30.8754,lon:31.0335},monufia:{ar:'المنوفية',lat:30.5972,lon:30.9876},beheira:{ar:'البحيرة',lat:30.8481,lon:30.3436},kafr_el_sheikh:{ar:'كفر الشيخ',lat:31.1107,lon:30.9388},damietta:{ar:'دمياط',lat:31.4175,lon:31.8144},port_said:{ar:'بورسعيد',lat:31.2653,lon:32.3019},ismailia:{ar:'الإسماعيلية',lat:30.5965,lon:32.2715},suez:{ar:'السويس',lat:29.9668,lon:32.5498},fayoum:{ar:'الفيوم',lat:29.3084,lon:30.8428},beni_suef:{ar:'بني سويف',lat:29.0661,lon:31.0994},minya:{ar:'المنيا',lat:28.1099,lon:30.7503},asyut:{ar:'أسيوط',lat:27.1809,lon:31.1837},sohag:{ar:'سوهاج',lat:26.5591,lon:31.6957},qena:{ar:'قنا',lat:26.1551,lon:32.7160},luxor:{ar:'الأقصر',lat:25.6872,lon:32.6396},aswan:{ar:'أسوان',lat:24.0889,lon:32.8998},red_sea:{ar:'البحر الأحمر',lat:27.2579,lon:33.8116},new_valley:{ar:'الوادي الجديد',lat:25.4514,lon:30.5466},north_sinai:{ar:'شمال سيناء',lat:31.1313,lon:33.8033},south_sinai:{ar:'جنوب سيناء',lat:28.4945,lon:34.0183},matrouh:{ar:'مطروح',lat:31.3543,lon:27.2373}
  };
  window.GOV=GOV;
  const PRAYER_MAP={Fajr:'الفجر',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'};
  function fmtArabicTime(raw){let [h,m]=String(raw||'').split(':').map(Number);if(!Number.isFinite(h)||!Number.isFinite(m))return raw||'--';const ap=h>=12?'م':'ص';h=h%12||12;return `${h}:${String(m).padStart(2,'0')} ${ap}`}
  function applyPrayerTimes(times,govName){
    if(!times)return;
    if(typeof PRAYER_TIMES!=='undefined') Object.keys(PRAYER_MAP).forEach(k=>{const ar=PRAYER_MAP[k],p=PRAYER_TIMES.find(x=>x.name===ar);if(p&&times[k])p.time=String(times[k]).split(' ')[0]});
    document.querySelectorAll('#prayersList .pt-prayer').forEach(card=>{const name=card.querySelector('.pt-prayer-name')&&card.querySelector('.pt-prayer-name').textContent.trim(),key=Object.keys(PRAYER_MAP).find(k=>PRAYER_MAP[k]===name),node=card.querySelector('.pt-prayer-time');if(key&&node&&times[key])node.textContent=fmtArabicTime(String(times[key]).split(' ')[0])});
    const date=new Date(); safeText(q('locationText'),'مواقيت '+govName+' لهذا اليوم');
    try{localStorage.setItem('prayer_governorate_v1',q('governorateSelect').value);localStorage.setItem('prayer_times_v1',JSON.stringify({date:dateKey(date),gov:q('governorateSelect').value,times}));}catch(e){}
    if(typeof renderPrayerRecordPage==='function')renderPrayerRecordPage();
  }
  window.applyPrayerTimes=applyPrayerTimes;
  async function loadGovernoratePrayerTimes(){
    const sel=q('governorateSelect'); if(!sel)return;
    const key=sel.value, g=GOV[key]||GOV.cairo;
    safeText(q('locationText'),'جارٍ تحديث مواقيت '+g.ar+'...');
    try{
      const d=new Date(), date=`${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()}`;
      const url=`https://api.aladhan.com/v1/timings/${date}?latitude=${g.lat}&longitude=${g.lon}&method=5`;
      const r=await fetch(url,{cache:'no-store'}); if(!r.ok)throw new Error('HTTP '+r.status);
      const j=await r.json(); applyPrayerTimes((j&&j.data&&j.data.timings),g.ar); toast('تم تحديث مواقيت الصلاة حسب محافظة '+g.ar+' ✓');
    }catch(e){
      const cached=(()=>{try{return JSON.parse(localStorage.getItem('prayer_times_v1')||'null')}catch(_){return null}})();
      if(cached&&cached.gov===key&&cached.times) applyPrayerTimes(cached.times,g.ar);
      else safeText(q('locationText'),'تعذر الاتصال بالمواقيت — تم الاحتفاظ بالمواقيت الحالية');
    }
  }
  const govSel=q('governorateSelect'), locBtn=q('getLocationBtn');
  if(govSel){try{const saved=localStorage.getItem('prayer_governorate_v1');if(saved&&GOV[saved])govSel.value=saved}catch(e){} govSel.addEventListener('change',loadGovernoratePrayerTimes);}
  if(locBtn){locBtn.onclick=loadGovernoratePrayerTimes;}

  /* ---------- Protect: two editable habit names ---------- */
  function savePrimaryHabitName(){
    const el=q('habitNamePrimary'); if(!el)return;
    window.__protectStore.settings.habitName1=el.value.trim()||'التعفن الدماغي'; localStorage.setItem('selfcare_v1',JSON.stringify(window.__protectStore)); el.value=window.__protectStore.settings.habitName1; toast('تم حفظ اسم العادة الأولى ✓');
  }
  function saveSecondHabitName(){
    const el=q('habitNameInput'); if(!el)return;
    window.__protectStore.settings.habitName=el.value.trim()||'عادة سلبية'; localStorage.setItem('selfcare_v1',JSON.stringify(window.__protectStore)); el.value=window.__protectStore.settings.habitName; toast('تم حفظ اسم العادة الثانية ✓');
  }
  const sb1=q('saveHabitPrimaryBtn'), sb2=q('saveHabitNameBtn');
  if(sb1)sb1.onclick=savePrimaryHabitName; if(sb2)sb2.onclick=saveSecondHabitName;
  if(q('habitNamePrimary'))q('habitNamePrimary').value=window.__protectStore.settings.habitName1||'التعفن الدماغي';
  if(q('habitNameInput'))q('habitNameInput').value=window.__protectStore.settings.habitName||'';

  /* Removed social-media UI means old Protect init must not crash. */
  try{
    if(typeof renderTracker==='function'){renderTracker('social');renderTracker('habit');}
  }catch(e){}

  /* ---------- Unified page navigation: keep the home task panel fresh ---------- */
  const oldShow=window.showPage;
  if(typeof oldShow==='function'&&!window.__finalPatchShowWrapped){
    window.__finalPatchShowWrapped=true;
    window.showPage=function(id){
      oldShow(id);
      if(id==='home')setTimeout(renderHomeMainTasks,20);
      if(id==='prayer')setTimeout(loadGovernoratePrayerTimes,80);
      
    };
  }
  setTimeout(()=>{try{renderHomeMainTasks()}catch(e){}},80);
  setTimeout(()=>{try{if(govSel)loadGovernoratePrayerTimes()}catch(e){}},300);
})();
}catch(e){window.__jsErr&&window.__jsErr('block 12',e)}

try{
/* ===== Original inline script 13 ===== */

/* ===== FINAL V3 PATCH: tasbih edit, goal image, nav, unified theme, task visibility ===== */
(function(){
  const q=id=>document.getElementById(id);
  const css=document.createElement('style');
  css.textContent=`
    /* Unified soft homepage palette across the whole program */
    html,body{background:radial-gradient(circle at 90% 0,#e2d3ff55,transparent 28%),radial-gradient(circle at 3% 42%,#ccf4ef66,transparent 32%),linear-gradient(135deg,#f4f9fc,#edf4fb)!important;color:#23364d!important}
    #moneyRoot,#focusRoot,#protectRoot{background:transparent!important;color:#23364d!important}
    #moneyRoot .card,#moneyRoot .tool,#moneyRoot .notes-box,#focusRoot .card,#focusRoot .panel,#protectRoot .card,#protectRoot .panel{background:rgba(255,255,255,.80)!important;border-color:rgba(255,255,255,.95)!important;box-shadow:0 10px 24px rgba(87,124,153,.10)!important}
    #moneyRoot .top,#focusRoot .top,#protectRoot .top{background:rgba(255,255,255,.72)!important;border-color:rgba(255,255,255,.9)!important;backdrop-filter:blur(16px)!important}
    #moneyRoot input,#moneyRoot textarea,#moneyRoot select,#focusRoot input,#focusRoot textarea,#focusRoot select,#protectRoot input,#protectRoot textarea,#protectRoot select{background:rgba(255,255,255,.82)!important;color:#30475e!important;border-color:#dce8ef!important}

    /* Five-item glass bottom navigation */
    .main-bottom-nav{width:min(540px,calc(100% - 18px))!important;bottom:8px!important;padding:6px!important;gap:4px!important;border:1px solid rgba(255,255,255,.72)!important;background:linear-gradient(135deg,rgba(151,226,232,.72),rgba(119,173,232,.66))!important;backdrop-filter:blur(20px) saturate(145%)!important;-webkit-backdrop-filter:blur(20px) saturate(145%)!important;box-shadow:0 12px 32px rgba(54,104,133,.24),inset 0 1px 2px rgba(255,255,255,.9)!important}
    .main-bottom-nav button{min-height:48px!important;padding:5px 4px!important;border:1px solid transparent!important;color:#fff!important;background:rgba(255,255,255,.06)!important;text-shadow:0 1px 2px rgba(42,82,112,.18)!important}
    .main-bottom-nav button span:first-child{font-size:20px!important;line-height:1.05!important;filter:drop-shadow(0 2px 3px rgba(43,79,103,.16))}
    .main-bottom-nav button span:last-child{font-size:8px!important;font-weight:900!important;margin-top:3px!important}
    .main-bottom-nav button.active{color:#3c6c89!important;background:rgba(255,255,255,.82)!important;border-color:rgba(255,255,255,.92)!important;box-shadow:0 4px 12px rgba(63,106,132,.16),inset 0 1px 1px #fff!important;text-shadow:none!important}

    /* Goals: exactly two centered blocks, same dimensions */
    .goals-overlay .goals-two-center{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;max-width:680px!important;margin:0 auto 10px!important;align-items:stretch!important}
    .goals-overlay .goals-two-center .goals-trio-card{height:220px!important;min-height:220px!important;width:100%!important}
    .goals-overlay .goals-two-center .calendar-trio{padding:11px!important}
    .goals-overlay .goals-glass-card{padding:0!important;overflow:hidden!important;border-radius:20px!important;background:rgba(255,255,255,.45)!important}
    .goals-glass-image{display:block;width:100%;height:100%;object-fit:cover;object-position:center;border-radius:inherit}
    .goals-overlay .goals-two-center + .mg-tabs{margin-top:4px!important}

    /* More breathing room so linked home tasks are always visible */
    #tasksPanel .tasks-box{min-height:120px!important;padding-bottom:14px!important;overflow:visible!important}
    #tasksPanel .tasks-layout{min-height:82px!important;overflow:visible!important}
    #tasksPanel .task-list{min-height:72px!important;overflow:visible!important}
    #tasksPanel .task{overflow:visible!important}

    /* Tasbih manual editing */
    .manual-count-box{max-width:330px;margin:12px auto 9px;padding:10px;border:1px solid rgba(255,255,255,.55);border-radius:16px;background:rgba(255,255,255,.13);box-shadow:inset 0 1px 2px rgba(255,255,255,.25)}
    .manual-count-box label{display:block;margin-bottom:6px;color:#dff2ff;font-size:9px;font-weight:900}
    .manual-count-row{display:grid;grid-template-columns:1fr auto;gap:6px}
    .manual-count-row input{width:100%;height:34px;padding:5px 9px;border:1px solid rgba(255,255,255,.4);border-radius:10px;outline:0;background:rgba(255,255,255,.92);color:#294965;font:900 12px Arial;text-align:center}
    .manual-count-row button{height:34px;padding:5px 10px;border:0;border-radius:10px;color:#245b83;background:#fff;font-size:8px;font-weight:900;white-space:nowrap}
    .manual-count-box small{display:block;margin-top:5px;color:#d4eaf7;font-size:7px;line-height:1.5}
    .chart-percent.gold-label{color:#d58b13;font-weight:900}
    .chart-value.gold{min-height:10px!important;transform:scaleX(1.16);transform-origin:center bottom}
    .chart-star{z-index:3}
    @media(max-width:520px){
      .goals-overlay .goals-two-center{grid-template-columns:1fr 1fr!important;gap:7px!important;max-width:100%!important}
      .goals-overlay .goals-two-center .goals-trio-card{height:185px!important;min-height:185px!important}
      .goals-overlay .goals-two-center .calendar-trio{padding:7px!important}
      .main-bottom-nav{bottom:6px!important;width:calc(100% - 14px)!important}
      .main-bottom-nav button{min-height:45px!important;padding:4px 2px!important}
      .main-bottom-nav button span:first-child{font-size:18px!important}
      .main-bottom-nav button span:last-child{font-size:7px!important}
    }
  `;
  document.head.appendChild(css);

  // Manual external tasbih count: add the entered amount to the active dhikr for today.
  const manualBtn=q('applyManualTasbih'), manualInput=q('manualTasbihCount');
  if(manualBtn){
    manualBtn.onclick=function(){
      const amount=Math.max(0,Math.floor(Number(manualInput&&manualInput.value||0)));
      if(!amount){ if(typeof toast==='function')toast('اكتب عددًا صحيحًا أولًا'); return; }
      if(typeof todayCount!=='function'||typeof activeDhikr==='undefined'||typeof save!=='function'||typeof KEYS==='undefined'){return}
      const c=todayCount(); c[activeDhikr]=(Number(c[activeDhikr])||0)+amount;
      save(KEYS.tasbih,{...load(KEYS.tasbih,{}),[dateKey(new Date())]:c});
      if(manualInput)manualInput.value='';
      if(typeof renderCounter==='function')renderCounter();
      if(typeof renderPrayer==='function')renderPrayer();
      if(typeof toast==='function')toast('تمت إضافة '+amount+' للعداد ✓');
    };
  }

  // Keep chart percentage readable and emphasize >500 with gold + star.
  if(typeof renderPrayer==='function'&&!window.__v3ChartWrapped){
    window.__v3ChartWrapped=true;
    const oldRenderPrayer=window.renderPrayer;
    window.renderPrayer=function(){
      oldRenderPrayer();
      const bars=document.querySelectorAll('#weeklyChart .chart-col');
      bars.forEach((col)=>{
        const rawText=col.querySelector('.chart-percent')&&col.querySelector('.chart-percent').textContent||'0%';
        const pct=parseInt(rawText)||0;
        const raw=Math.round(pct*(typeof TARGET!=='undefined'?TARGET:33)/100);
        if(pct>1515){} // no-op guard
        if(raw>500){
          col.querySelector('.chart-value')&&col.querySelector('.chart-value').classList.add('gold');
          const label=col.querySelector('.chart-percent'); if(label)label.classList.add('gold-label');
          if(!col.querySelector('.chart-star')){const st=document.createElement('span');st.className='chart-star';st.textContent='⭐';col.prepend(st)}
        }
      });
    };
  }

  // Goal linking: sync immediately, then refresh after the home panel has rendered.
  function refreshLinkedTasks(){
    try{if(typeof renderHomeMainTasks==='function')renderHomeMainTasks();}catch(e){}
    setTimeout(()=>{try{if(typeof renderHomeMainTasks==='function')renderHomeMainTasks();}catch(e){}},80);
    setTimeout(()=>{try{if(typeof renderHomeMainTasks==='function')renderHomeMainTasks();}catch(e){}},250);
  }
  const df=q('dailyForm');
  if(df){df.addEventListener('submit',()=>{setTimeout(()=>{try{if(typeof syncGoalTasks==='function')syncGoalTasks(q('dailyDate')&&q('dailyDate').value||new Date().toISOString().slice(0,10));}catch(e){} refreshLinkedTasks();},80);});}

  // Bottom navigation active state, including Goals overlay.
  document.querySelectorAll('.main-bottom-nav button').forEach(btn=>{
    btn.addEventListener('click',function(){
      document.querySelectorAll('.main-bottom-nav button').forEach(x=>x.classList.remove('active'));
      this.classList.add('active');
      if(this.id==='goalsNavBtn') setTimeout(()=>q('goalsOverlay')&&q('goalsOverlay').classList.add('open'),0);
    },true);
  });
  q('homeBtn')&&q('homeBtn').addEventListener('click',()=>{q('goalsOverlay')&&q('goalsOverlay').classList.remove('open');document.querySelector('.main-bottom-nav [data-page="home"]')&&document.querySelector('.main-bottom-nav [data-page="home"]').classList.add('active');document.querySelectorAll('.main-bottom-nav button:not([data-page="home"])').forEach(x=>x.classList.remove('active'));});

  // If any internal page is opened, keep its matching main tab highlighted.
  document.addEventListener('click',function(e){
    const b=(e.target.closest&&e.target.closest('[data-page]')); if(!b||!b.closest('.main-bottom-nav'))return;
    const id=b.dataset.page;
    if(id) setTimeout(()=>{document.querySelectorAll('.main-bottom-nav button').forEach(x=>x.classList.toggle('active',x===b));},10);
  });
})();
}catch(e){window.__jsErr&&window.__jsErr('block 13',e)}

try{
/* ===== Original inline script 14 ===== */

(function(){
  const q=id=>document.getElementById(id);
  // Home-only night mode toggle. Preference persists, but the control itself exists only on Home.
  const night=q('homeThemeToggle');
  function applyNight(on){document.body.classList.toggle('home-night',!!on);if(night){night.classList.toggle('active',!!on);night.textContent=on?'☀':'☾';}}
  const saved=localStorage.getItem('home-night-mode')==='1'; applyNight(saved);
  if(night) night.addEventListener('click',()=>{const on=!document.body.classList.contains('home-night');localStorage.setItem('home-night-mode',on?'1':'0');applyNight(on);});

  // Counter page cleanup: it must never remain underneath Home or another page.
  const baseShow=window.showPage;
  if(typeof baseShow==='function'&&!window.__latestCounterIsolation){
    window.__latestCounterIsolation=true;
    window.showPage=function(id){
      if(id!=='prayer') q('counterPage')&&q('counterPage').classList.remove('show');
      baseShow(id);
      if(id!=='prayer') q('counterPage')&&q('counterPage').classList.remove('show');
      if(id==='home') setTimeout(()=>{try{typeof renderHomeMainTasks==='function'&&renderHomeMainTasks()}catch(e){}},30);
    };
  }
  // Also handle bottom-nav clicks directly, including navigation from Counter to Home.
  document.querySelectorAll('.nav button[data-page]').forEach(btn=>btn.addEventListener('click',()=>{
    if(btn.dataset.page!=='prayer') q('counterPage')&&q('counterPage').classList.remove('show');
  },true));

  // Goal -> Home task sync (single call; the unified controller already re-syncs on its own events).
  function syncGoalToHome(dateStr){
    try{
      if(typeof window.syncGoalTasksForDate==='function') window.syncGoalTasksForDate(dateStr);
      if(typeof renderHomeMainTasks==='function') renderHomeMainTasks();
    }catch(e){}
  }
  const dailyForm=q('dailyForm');
  if(dailyForm) dailyForm.addEventListener('submit',()=>{
    const date=(q('dailyDate')&&q('dailyDate').value)||new Date().toISOString().slice(0,10);
    setTimeout(()=>syncGoalToHome(date),50);
  },true);

  // Home task checkbox <-> linked goal completion sync is already handled by the
  // unified task controller's own check-button handler (syncGoalDone()), so no
  // separate delegated listener is needed here.

  // Make the archive naturally appear directly after the month block.
  const moneyRoot=q('moneyRoot'), monthTab=q('moneyMonthTab'), archive=q('moneyHistoryPanel');
  if(moneyRoot&&archive){
    const monthCard=archive.previousElementSibling;
    if(monthCard && monthCard.querySelector('#monthDate')) monthCard.insertAdjacentElement('afterend',archive);
  }
})();
}catch(e){window.__jsErr&&window.__jsErr('block 14',e)}

try{
/* ===== Original inline script 15 ===== */

(function(){
  const quranBtn=document.getElementById('midQuranBtn');
  const quranPage=document.getElementById('quranPage');
  const frame=document.getElementById('quranEmbeddedFrame');
  const back=document.getElementById('quranBackToProgram');
  const quranBase64="PCFkb2N0eXBlIGh0bWw+PGh0bWwgbGFuZz0iYXIiIGRpcj0icnRsIj48aGVhZD48bWV0YSBjaGFyc2V0PSJ1dGYtOCI+PG1ldGEgbmFtZT0idmlld3BvcnQiIGNvbnRlbnQ9IndpZHRoPWRldmljZS13aWR0aCwgaW5pdGlhbC1zY2FsZT0xIj48dGl0bGU+2KfZhNmC2LHYotmGINin2YTZg9ix2YrZhSDigJQg2YjYtti5INin2YTZgtix2KfYodipPC90aXRsZT48L2hlYWQ+PGJvZHk+PG1haW4gY2xhc3M9ImFwcCI+PGhlYWRlciBjbGFzcz0idG9wIj48ZGl2IGNsYXNzPSJicmFuZCI+PGRpdiBjbGFzcz0iYnJhbmQtaWNvbiI+8J+TljwvZGl2PjxkaXY+PGgxPtin2YTZgtix2KLZhiDYp9mE2YPYsdmK2YU8L2gxPjxwIGNsYXNzPSJzdWIiPtmI2LbYuSDZgtix2KfYodipINmI2KfYttitINio2KrZhtiz2YrZgiDZgtix2YrYqCDZhdmGINin2YTZhdi12K3ZgTwvcD48L2Rpdj48L2Rpdj48ZGl2IGNsYXNzPSJ0b29scyI+PGJ1dHRvbiBjbGFzcz0idG9vbC1idG4iIGlkPSJmb250RG93biI+QeKIkjwvYnV0dG9uPjxidXR0b24gY2xhc3M9InRvb2wtYnRuIiBpZD0iZm9udFVwIj5B77yLPC9idXR0b24+PC9kaXY+PC9oZWFkZXI+PHNlY3Rpb24gY2xhc3M9InBhbmVsIiBpZD0ibGlicmFyeSI+PGRpdiBjbGFzcz0icXVyYW4tY292ZXIiPjxkaXYgY2xhc3M9ImNvdmVyLWFydCI+8J+VizwvZGl2PjxkaXYgY2xhc3M9ImNvdmVyLWNvcHkiPjxoMj7Yp9mE2YLYsdii2YYg2KfZhNmD2LHZitmFPC9oMj48cD7ZhtmI2LHZjCDZgdmKINin2YTZgtmE2Kgg2YjYt9mF2KPZhtmK2YbYqdmMINmB2Yog2KfZhNmK2YjZhS48YnI+2KfZgtix2KPYjCDYp9it2YHYuNiMINmI2LHYp9is2Lkg2YjYsdiv2YMuPC9wPjxzbWFsbD7Zodmh2aQg2LPZiNix2Kkgwrcg2YLYsdin2KHYqSDZiNit2YHYuCDZiNmF2LHYp9is2LnYqTwvc21hbGw+PC9kaXY+PC9kaXY+PG5hdiBjbGFzcz0icXVyYW4tdGFicyI+PGJ1dHRvbiB0eXBlPSJidXR0b24iIGlkPSJuYXZTdXJhaHMiIGNsYXNzPSJxdXJhbi10YWIgYWN0aXZlIiBkYXRhLXZpZXc9InN1cmFocyI+4pi3INin2YTYs9mI2LE8L2J1dHRvbj48YnV0dG9uIHR5cGU9ImJ1dHRvbiIgaWQ9Im5hdkp1eiIgY2xhc3M9InF1cmFuLXRhYiIgZGF0YS12aWV3PSJqdXoiPuKXiCDYp9mE2KPYrNiy2KfYoTwvYnV0dG9uPjxidXR0b24gdHlwZT0iYnV0dG9uIiBpZD0ibmF2SGlzdG9yeSIgY2xhc3M9InF1cmFuLXRhYiIgZGF0YS12aWV3PSJoaXN0b3J5Ij7ihrsg2KfZhNiz2KzZhDwvYnV0dG9uPjxidXR0b24gdHlwZT0iYnV0dG9uIiBpZD0ibmF2UGxhbnMiIGNsYXNzPSJxdXJhbi10YWIiIGRhdGEtdmlldz0icGxhbnMiPvCfk4Ug2K7Yt9i32Yo8L2J1dHRvbj48L25hdj48ZGl2IGlkPSJsYXN0UmVhZGluZyIgY2xhc3M9ImNvbnRpbnVlLXJlYWRpbmciPjxzcGFuIGNsYXNzPSJsci10ZXh0Ij48L3NwYW4+PGJ1dHRvbiBvbmNsaWNrPSJvcGVuTGFzdFJlYWRpbmcoKSI+2YXYqtin2KjYudipINin2YTZgtix2KfYodipPC9idXR0b24+PC9kaXY+PGRpdiBpZD0idmlld05vdGUiIGNsYXNzPSJ2aWV3LW5vdGUiPtit2K/YryA8Yj7inJMg2K3Zgdi4PC9iPiDYo9mIIDxiPuKGuyDZhdix2KfYrNi52Kk8L2I+INio2KzZiNin2LEg2KfYs9mFINin2YTYs9mI2LHYqdiMINij2Ygg2KPZhti02KYg2K7Yt9ipINit2YHYuCDZhdmGINmC2LPZhSDYrti32LfZii48L2Rpdj48ZGl2IGlkPSJzdXJhaFZpZXciPjxkaXYgc3R5bGU9ImRpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7anVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47Z2FwOjhweDttYXJnaW4tYm90dG9tOjhweCI+PGgyIHN0eWxlPSJtYXJnaW46MDtmb250LXNpemU6MTZweDtjb2xvcjojMTk2YjU0Ij7wn5OaINmB2YfYsdizINin2YTYs9mI2LE8L2gyPjxzcGFuIHN0eWxlPSJmb250LXNpemU6MTBweDtjb2xvcjp2YXIoLS1tdXRlZCkiPtmh2aHZpCDYs9mI2LHYqTwvc3Bhbj48L2Rpdj48aW5wdXQgaWQ9InNlYXJjaCIgY2xhc3M9InNlYXJjaCIgcGxhY2Vob2xkZXI9Itio2K3YqyDYp9iu2KrZitin2LHZiiDYqNin2LPZhSDYp9mE2LPZiNix2KkuLi4iPjxkaXYgaWQ9Imxpc3QiIGNsYXNzPSJzdXJhaC1pY29ucyI+PC9kaXY+PC9kaXY+PGRpdiBpZD0ianV6VmlldyIgc3R5bGU9ImRpc3BsYXk6bm9uZSI+PGRpdiBpZD0ianV6TGlzdCIgY2xhc3M9Imp1ei1ncmlkIj48L2Rpdj48L2Rpdj48ZGl2IGlkPSJoaXN0b3J5VmlldyIgc3R5bGU9ImRpc3BsYXk6bm9uZSI+PGRpdiBpZD0iaGlzdG9yeSIgY2xhc3M9Imhpc3RvcnktZ3JpZCI+PC9kaXY+PC9kaXY+PGRpdiBpZD0icGxhbnNWaWV3IiBzdHlsZT0iZGlzcGxheTpub25lIj48c2VjdGlvbiBjbGFzcz0icGxhbi1wYW5lbCIgaWQ9InBsYW5zQnVpbGRlciI+PGRpdiBjbGFzcz0icGxhbi1oZWFkIj48aDI+8J+ThSDYrti32KrZiiDYp9mE2K7Yp9i12Kk8L2gyPjxzcGFuPvCfl5PvuI88L3NwYW4+PC9kaXY+PHAgY2xhc3M9ImhpbnQiPtij2YbYqiDYqtiu2KrYp9ixINin2YTYs9mI2LEg2KPZiCDYp9mE2KPYrNiy2KfYoSDYo9mIINin2YTYo9it2LLYp9io2Iwg2KvZhSDYqtiu2KrYp9ixINij2YrYp9mFINin2YTYrdmB2LjYjCDZiNiz2YrZj9mG2LTYoyDZhNmDINis2K/ZiNmEINmF2LHYqtioINiq2YTZgtin2KbZitmL2KcuPC9wPjxkaXYgY2xhc3M9InBsYW4tZm9ybSI+PGRpdiBjbGFzcz0icGxhbi1maWVsZCI+PGxhYmVsPtmG2YjYuSDYp9mE2YjYsdivPC9sYWJlbD48c2VsZWN0IGlkPSJwbGFuVHlwZSI+PG9wdGlvbiB2YWx1ZT0ic3VyYWgiPtiz2YjYsTwvb3B0aW9uPjxvcHRpb24gdmFsdWU9Imp1eiI+2KPYrNiy2KfYoTwvb3B0aW9uPjxvcHRpb24gdmFsdWU9ImhpemIiPtij2K3Ystin2Kg8L29wdGlvbj48L3NlbGVjdD48L2Rpdj48ZGl2IGNsYXNzPSJwbGFuLWZpZWxkIHBsYW4taXRlbXMtZmllbGQiPjxsYWJlbD7Yp9iu2KrZitin2LEg2KfZhNmI2LHYryA8c21hbGw+KNmK2YXZg9mGINin2K7YqtmK2KfYsSDYo9mD2KvYsSDZhdmGINmI2KfYrdivKTwvc21hbGw+PC9sYWJlbD48c2VsZWN0IGlkPSJwbGFuSXRlbSIgbXVsdGlwbGUgc2l6ZT0iNSI+PC9zZWxlY3Q+PC9kaXY+PGRpdiBjbGFzcz0icGxhbi1maWVsZCI+PGxhYmVsPtiq2KfYsdmK2K4g2KfZhNio2K/Yp9mK2Kk8L2xhYmVsPjxpbnB1dCBpZD0icGxhblN0YXJ0IiB0eXBlPSJkYXRlIiBsYW5nPSJlbi1HQiI+PC9kaXY+PGRpdiBjbGFzcz0icGxhbi1maWVsZCI+PGxhYmVsPtiq2KfYsdmK2K4g2KfZhNin2YbYqtmH2KfYoTwvbGFiZWw+PGlucHV0IGlkPSJwbGFuRW5kIiB0eXBlPSJkYXRlIiBsYW5nPSJlbi1HQiI+PC9kaXY+PC9kaXY+PGRpdiBjbGFzcz0iZGF5cy10aXRsZSI+2KfYrtiq2LEg2KPZitin2YUg2KfZhNit2YHYuDwvZGl2PjxkaXYgaWQ9ImRheXMiIGNsYXNzPSJkYXlzIj48L2Rpdj48YnV0dG9uIGlkPSJjcmVhdGVQbGFuIiBjbGFzcz0iY3JlYXRlLXBsYW4iPtil2YbYtNin2KEg2KzYr9mI2YQg2KfZhNiu2LfYqTwvYnV0dG9uPjwvc2VjdGlvbj48ZGl2IGlkPSJwbGFuc09ubHkiIGNsYXNzPSJwbGFuLWxpc3QiPjwvZGl2PjwvZGl2Pjwvc2VjdGlvbj48c2VjdGlvbiBjbGFzcz0icmVhZGVyIiBpZD0icmVhZGVyIj48ZGl2IGNsYXNzPSJyZWFkZXItaGVhZCI+PGRpdj48aDIgaWQ9InJlYWRlclRpdGxlIiBjbGFzcz0icmVhZGVyLXRpdGxlIj48L2gyPjxwIGlkPSJyZWFkZXJNZXRhIiBjbGFzcz0icmVhZGVyLW1ldGEiPjwvcD48L2Rpdj48YnV0dG9uIHR5cGU9ImJ1dHRvbiIgaWQ9ImJhY2siIGNsYXNzPSJiYWNrIj7igLkg2KfZhNiz2YjYsTwvYnV0dG9uPjwvZGl2PjxkaXYgaWQ9InBhZ2VzIiBjbGFzcz0icGFnZXMiPjwvZGl2Pjwvc2VjdGlvbj48L21haW4+PHNjcmlwdD5jb25zdCBzdXJhaHM9W3tpZDoxLG5hbWU6J9in2YTZgdin2KrYrdipJyxheWFoczo3fSx7aWQ6MixuYW1lOifYp9mE2KjZgtix2KknLGF5YWhzOjI4Nn0se2lkOjMsbmFtZTon2KLZhCDYudmF2LHYp9mGJyxheWFoczoyMDB9LHtpZDo0LG5hbWU6J9in2YTZhtiz2KfYoScsYXlhaHM6MTc2fSx7aWQ6NSxuYW1lOifYp9mE2YXYp9im2K/YqScsYXlhaHM6MTIwfSx7aWQ6NixuYW1lOifYp9mE2KPZhti52KfZhScsYXlhaHM6MTY1fSx7aWQ6NyxuYW1lOifYp9mE2KPYudix2KfZgScsYXlhaHM6MjA2fSx7aWQ6OCxuYW1lOifYp9mE2KPZhtmB2KfZhCcsYXlhaHM6NzV9LHtpZDo5LG5hbWU6J9in2YTYqtmI2KjYqScsYXlhaHM6MTI5fSx7aWQ6MTAsbmFtZTon2YrZiNmG2LMnLGF5YWhzOjEwOX0se2lkOjExLG5hbWU6J9mH2YjYrycsYXlhaHM6MTIzfSx7aWQ6MTIsbmFtZTon2YrZiNiz2YEnLGF5YWhzOjExMX0se2lkOjEzLG5hbWU6J9in2YTYsdi52K8nLGF5YWhzOjQzfSx7aWQ6MTQsbmFtZTon2KXYqNix2KfZh9mK2YUnLGF5YWhzOjUyfSx7aWQ6MTUsbmFtZTon2KfZhNit2KzYsScsYXlhaHM6OTl9LHtpZDoxNixuYW1lOifYp9mE2YbYrdmEJyxheWFoczoxMjh9LHtpZDoxNyxuYW1lOifYp9mE2KXYs9ix2KfYoScsYXlhaHM6MTExfSx7aWQ6MTgsbmFtZTon2KfZhNmD2YfZgScsYXlhaHM6MTEwfSx7aWQ6MTksbmFtZTon2YXYsdmK2YUnLGF5YWhzOjk4fSx7aWQ6MjAsbmFtZTon2LfZhycsYXlhaHM6MTM1fSx7aWQ6MjEsbmFtZTon2KfZhNij2YbYqNmK2KfYoScsYXlhaHM6MTEyfSx7aWQ6MjIsbmFtZTon2KfZhNit2KwnLGF5YWhzOjc4fSx7aWQ6MjMsbmFtZTon2KfZhNmF2KTZhdmG2YjZhicsYXlhaHM6MTE4fSx7aWQ6MjQsbmFtZTon2KfZhNmG2YjYsScsYXlhaHM6NjR9LHtpZDoyNSxuYW1lOifYp9mE2YHYsdmC2KfZhicsYXlhaHM6Nzd9LHtpZDoyNixuYW1lOifYp9mE2LTYudix2KfYoScsYXlhaHM6MjI3fSx7aWQ6MjcsbmFtZTon2KfZhNmG2YXZhCcsYXlhaHM6OTN9LHtpZDoyOCxuYW1lOifYp9mE2YLYtdi1JyxheWFoczo4OH0se2lkOjI5LG5hbWU6J9in2YTYudmG2YPYqNmI2KonLGF5YWhzOjY5fSx7aWQ6MzAsbmFtZTon2KfZhNix2YjZhScsYXlhaHM6NjB9LHtpZDozMSxuYW1lOifZhNmC2YXYp9mGJyxheWFoczozNH0se2lkOjMyLG5hbWU6J9in2YTYs9is2K/YqScsYXlhaHM6MzB9LHtpZDozMyxuYW1lOifYp9mE2KPYrdiy2KfYqCcsYXlhaHM6NzN9LHtpZDozNCxuYW1lOifYs9io2KMnLGF5YWhzOjU0fSx7aWQ6MzUsbmFtZTon2YHYp9i32LEnLGF5YWhzOjQ1fSx7aWQ6MzYsbmFtZTon2YrYsycsYXlhaHM6ODN9LHtpZDozNyxuYW1lOifYp9mE2LXYp9mB2KfYqicsYXlhaHM6MTgyfSx7aWQ6MzgsbmFtZTon2LUnLGF5YWhzOjg4fSx7aWQ6MzksbmFtZTon2KfZhNiy2YXYsScsYXlhaHM6NzV9LHtpZDo0MCxuYW1lOifYutin2YHYsScsYXlhaHM6ODV9LHtpZDo0MSxuYW1lOifZgdi12YTYqicsYXlhaHM6NTR9LHtpZDo0MixuYW1lOifYp9mE2LTZiNix2YknLGF5YWhzOjUzfSx7aWQ6NDMsbmFtZTon2KfZhNiy2K7YsdmBJyxheWFoczo4OX0se2lkOjQ0LG5hbWU6J9in2YTYr9iu2KfZhicsYXlhaHM6NTl9LHtpZDo0NSxuYW1lOifYp9mE2KzYp9ir2YrYqScsYXlhaHM6Mzd9LHtpZDo0NixuYW1lOifYp9mE2KPYrdmC2KfZgScsYXlhaHM6MzV9LHtpZDo0NyxuYW1lOifZhdit2YXYrycsYXlhaHM6Mzh9LHtpZDo0OCxuYW1lOifYp9mE2YHYqtitJyxheWFoczoyOX0se2lkOjQ5LG5hbWU6J9in2YTYrdis2LHYp9iqJyxheWFoczoxOH0se2lkOjUwLG5hbWU6J9mCJyxheWFoczo0NX0se2lkOjUxLG5hbWU6J9in2YTYsNin2LHZitin2KonLGF5YWhzOjYwfSx7aWQ6NTIsbmFtZTon2KfZhNi32YjYsScsYXlhaHM6NDl9LHtpZDo1MyxuYW1lOifYp9mE2YbYrNmFJyxheWFoczo2Mn0se2lkOjU0LG5hbWU6J9in2YTZgtmF2LEnLGF5YWhzOjU1fSx7aWQ6NTUsbmFtZTon2KfZhNix2K3ZhdmGJyxheWFoczo3OH0se2lkOjU2LG5hbWU6J9in2YTZiNin2YLYudipJyxheWFoczo5Nn0se2lkOjU3LG5hbWU6J9in2YTYrdiv2YrYrycsYXlhaHM6Mjl9LHtpZDo1OCxuYW1lOifYp9mE2YXYrNin2K/ZhNipJyxheWFoczoyMn0se2lkOjU5LG5hbWU6J9in2YTYrdi02LEnLGF5YWhzOjI0fSx7aWQ6NjAsbmFtZTon2KfZhNmF2YXYqtit2YbYqScsYXlhaHM6MTN9LHtpZDo2MSxuYW1lOifYp9mE2LXZgScsYXlhaHM6MTR9LHtpZDo2MixuYW1lOifYp9mE2KzZhdi52KknLGF5YWhzOjExfSx7aWQ6NjMsbmFtZTon2KfZhNmF2YbYp9mB2YLZiNmGJyxheWFoczoxMX0se2lkOjY0LG5hbWU6J9in2YTYqti62KfYqNmGJyxheWFoczoxOH0se2lkOjY1LG5hbWU6J9in2YTYt9mE2KfZgicsYXlhaHM6MTJ9LHtpZDo2NixuYW1lOifYp9mE2KrYrdix2YrZhScsYXlhaHM6MTJ9LHtpZDo2NyxuYW1lOifYp9mE2YXZhNmDJyxheWFoczozMH0se2lkOjY4LG5hbWU6J9in2YTZgtmE2YUnLGF5YWhzOjUyfSx7aWQ6NjksbmFtZTon2KfZhNit2KfZgtipJyxheWFoczo1Mn0se2lkOjcwLG5hbWU6J9in2YTZhdi52KfYsdisJyxheWFoczo0NH0se2lkOjcxLG5hbWU6J9mG2YjYrScsYXlhaHM6Mjh9LHtpZDo3MixuYW1lOifYp9mE2KzZhicsYXlhaHM6Mjh9LHtpZDo3MyxuYW1lOifYp9mE2YXYstmF2YQnLGF5YWhzOjIwfSx7aWQ6NzQsbmFtZTon2KfZhNmF2K/Yq9ixJyxheWFoczo1Nn0se2lkOjc1LG5hbWU6J9in2YTZgtmK2KfZhdipJyxheWFoczo0MH0se2lkOjc2LG5hbWU6J9in2YTYpdmG2LPYp9mGJyxheWFoczozMX0se2lkOjc3LG5hbWU6J9in2YTZhdix2LPZhNin2KonLGF5YWhzOjUwfSx7aWQ6NzgsbmFtZTon2KfZhNmG2KjYoycsYXlhaHM6NDB9LHtpZDo3OSxuYW1lOifYp9mE2YbYp9iy2LnYp9iqJyxheWFoczo0Nn0se2lkOjgwLG5hbWU6J9i52KjYsycsYXlhaHM6NDJ9LHtpZDo4MSxuYW1lOifYp9mE2KrZg9mI2YrYsScsYXlhaHM6Mjl9LHtpZDo4MixuYW1lOifYp9mE2KfZhtmB2LfYp9ixJyxheWFoczoxOX0se2lkOjgzLG5hbWU6J9in2YTZhdi32YHZgdmK2YYnLGF5YWhzOjM2fSx7aWQ6ODQsbmFtZTon2KfZhNin2YbYtNmC2KfZgicsYXlhaHM6MjV9LHtpZDo4NSxuYW1lOifYp9mE2KjYsdmI2KwnLGF5YWhzOjIyfSx7aWQ6ODYsbmFtZTon2KfZhNi32KfYsdmCJyxheWFoczoxN30se2lkOjg3LG5hbWU6J9in2YTYo9i52YTZiScsYXlhaHM6MTl9LHtpZDo4OCxuYW1lOifYp9mE2LrYp9i02YrYqScsYXlhaHM6MjZ9LHtpZDo4OSxuYW1lOifYp9mE2YHYrNixJyxheWFoczozMH0se2lkOjkwLG5hbWU6J9in2YTYqNmE2K8nLGF5YWhzOjIwfSx7aWQ6OTEsbmFtZTon2KfZhNi02YXYsycsYXlhaHM6MTV9LHtpZDo5MixuYW1lOifYp9mE2YTZitmEJyxheWFoczoyMX0se2lkOjkzLG5hbWU6J9in2YTYttit2YknLGF5YWhzOjExfSx7aWQ6OTQsbmFtZTon2KfZhNi02LHYrScsYXlhaHM6OH0se2lkOjk1LG5hbWU6J9in2YTYqtmK2YYnLGF5YWhzOjh9LHtpZDo5NixuYW1lOifYp9mE2LnZhNmCJyxheWFoczoxOX0se2lkOjk3LG5hbWU6J9in2YTZgtiv2LEnLGF5YWhzOjV9LHtpZDo5OCxuYW1lOifYp9mE2KjZitmG2KknLGF5YWhzOjh9LHtpZDo5OSxuYW1lOifYp9mE2LLZhNiy2YTYqScsYXlhaHM6OH0se2lkOjEwMCxuYW1lOifYp9mE2LnYp9iv2YrYp9iqJyxheWFoczoxMX0se2lkOjEwMSxuYW1lOifYp9mE2YLYp9ix2LnYqScsYXlhaHM6MTF9LHtpZDoxMDIsbmFtZTon2KfZhNiq2YPYp9ir2LEnLGF5YWhzOjh9LHtpZDoxMDMsbmFtZTon2KfZhNi52LXYsScsYXlhaHM6M30se2lkOjEwNCxuYW1lOifYp9mE2YfZhdiy2KknLGF5YWhzOjl9LHtpZDoxMDUsbmFtZTon2KfZhNmB2YrZhCcsYXlhaHM6NX0se2lkOjEwNixuYW1lOifZgtix2YrYtCcsYXlhaHM6NH0se2lkOjEwNyxuYW1lOifYp9mE2YXYp9i52YjZhicsYXlhaHM6N30se2lkOjEwOCxuYW1lOifYp9mE2YPZiNir2LEnLGF5YWhzOjN9LHtpZDoxMDksbmFtZTon2KfZhNmD2KfZgdix2YjZhicsYXlhaHM6Nn0se2lkOjExMCxuYW1lOifYp9mE2YbYtdixJyxheWFoczozfSx7aWQ6MTExLG5hbWU6J9in2YTZhdiz2K8nLGF5YWhzOjV9LHtpZDoxMTIsbmFtZTon2KfZhNil2K7ZhNin2LUnLGF5YWhzOjR9LHtpZDoxMTMsbmFtZTon2KfZhNmB2YTZgicsYXlhaHM6NX0se2lkOjExNCxuYW1lOifYp9mE2YbYp9izJyxheWFoczo2fV07Y29uc3QgYXI9bj0+U3RyaW5nKG4pLnJlcGxhY2UoL1swLTldL2csZD0+J9mg2aHZotmj2aTZpdmm2afZqNmpJ1tkXSk7Y29uc3QgbGlzdD1kb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGlzdCcpLHNlYXJjaD1kb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VhcmNoJykscmVhZGVyPWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWFkZXInKSxsaWJyYXJ5PWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsaWJyYXJ5JykscGFnZXM9ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhZ2VzJyk7bGV0IGZvbnQ9TnVtYmVyKGxvY2FsU3RvcmFnZS5nZXRJdGVtKCdxdXJhbl9yZWFkZXJfZm9udCcpfHwzMCksc3RhdGU9SlNPTi5wYXJzZShsb2NhbFN0b3JhZ2UuZ2V0SXRlbSgncXVyYW5fZnVsbF92MicpfHwneyJzYXZlZCI6e30sInJldmlldyI6e30sInJlYWQiOnt9LCJwbGFucyI6W10sImp1ekRvbmUiOnt9fScpO3N0YXRlLmp1ekRvbmU9c3RhdGUuanV6RG9uZXx8e307Y29uc3Qgc2F2ZT0oKT0+bG9jYWxTdG9yYWdlLnNldEl0ZW0oJ3F1cmFuX2Z1bGxfdjInLEpTT04uc3RyaW5naWZ5KHN0YXRlKSk7Y29uc3Qgd2Vla2RheXM9WyfYp9mE2KPYrdivJywn2KfZhNil2KvZhtmK2YYnLCfYp9mE2KvZhNin2KvYp9ihJywn2KfZhNij2LHYqNi52KfYoScsJ9in2YTYrtmF2YrYsycsJ9in2YTYrNmF2LnYqScsJ9in2YTYs9io2KonXTtmdW5jdGlvbiByZW5kZXIoKXtjb25zdCBxPXNlYXJjaC52YWx1ZS50cmltKCk7bGlzdC5pbm5lckhUTUw9c3VyYWhzLmZpbHRlcihzPT4hcXx8cy5uYW1lLmluY2x1ZGVzKHEpKS5tYXAocz0+YDxkaXYgY2xhc3M9InN1cmFoLW1pbmkiPjxzcGFuIGNsYXNzPSJzdXJhaC1iYWRnZSI+JHthcihzLmlkKX08L3NwYW4+PGRpdiBjbGFzcz0ic3VyYWgtaW5mbyI+PHN0cm9uZz4ke3MubmFtZX08L3N0cm9uZz48c21hbGw+JHthcihzLmF5YWhzKX0g2KLZitipPC9zbWFsbD48ZGl2IGNsYXNzPSJtaW5pLWFjdGlvbnMiPjxidXR0b24gZGF0YS1vcGVuPSIke3MuaWR9Ij7wn5OWINmC2LHYp9ih2Kk8L2J1dHRvbj48YnV0dG9uIGNsYXNzPSIke3N0YXRlLnNhdmVkW3MuaWRdPydhY3RpdmUnOicnfSIgZGF0YS1zYXZlPSIke3MuaWR9Ij7inJMg2K3Zgdi4PC9idXR0b24+PGJ1dHRvbiBjbGFzcz0iJHtzdGF0ZS5yZXZpZXdbcy5pZF0/J2FjdGl2ZSc6Jyd9IiBkYXRhLXJldmlldz0iJHtzLmlkfSI+4oa7INmF2LHYp9is2LnYqTwvYnV0dG9uPjwvZGl2PjwvZGl2PjwvZGl2PmApLmpvaW4oJycpfHwnPGRpdiBjbGFzcz1lbXB0eT7ZhNinINiq2YjYrNivINiz2YjYsdipINmF2LfYp9io2YLYqTwvZGl2Pid9ZnVuY3Rpb24gcmVuZGVySGlzdG9yeSgpe2NvbnN0IGRvbmU9c3VyYWhzLmZpbHRlcihzPT5zdGF0ZS5zYXZlZFtzLmlkXXx8c3RhdGUucmV2aWV3W3MuaWRdKTtkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGlzdG9yeScpLmlubmVySFRNTD1kb25lLmxlbmd0aD9kb25lLm1hcChzPT5gPGRpdiBjbGFzcz1oaXN0b3J5LWNhcmQ+PGRpdj48c3Ryb25nPiR7cy5uYW1lfTwvc3Ryb25nPjxzbWFsbD4ke3N0YXRlLnNhdmVkW3MuaWRdPyfinJMg2YXYrdmB2YjYuNipICc6Jyd9JHtzdGF0ZS5yZXZpZXdbcy5pZF0/J+KGuyDZhNmE2YXYsdin2KzYudipJzonJ308L3NtYWxsPjwvZGl2PjxidXR0b24gZGF0YS1vcGVuPSIke3MuaWR9Ij7Zgdiq2K08L2J1dHRvbj48L2Rpdj5gKS5qb2luKCcnKTonPGRpdiBjbGFzcz1lbXB0eT7ZhNinINmK2YjYrNivINiz2KzZhCDYqNi52K88L2Rpdj4nfWNvbnN0IGp1elN1cmFoTmFtZXM9WyfYp9mE2YHYp9iq2K3YqdiMINin2YTYqNmC2LHYqScsICfYp9mE2KjZgtix2KknLCAn2KfZhNio2YLYsdip2Iwg2KLZhCDYudmF2LHYp9mGJywgJ9ii2YQg2LnZhdix2KfZhtiMINin2YTZhtiz2KfYoScsICfYp9mE2YbYs9in2KHYjCDYp9mE2YXYp9im2K/YqScsICfYp9mE2YXYp9im2K/YqdiMINin2YTYo9mG2LnYp9mFJywgJ9in2YTYo9mG2LnYp9mF2Iwg2KfZhNij2LnYsdin2YEnLCAn2KfZhNij2LnYsdin2YHYjCDYp9mE2KPZhtmB2KfZhCcsICfYp9mE2KPZhtmB2KfZhNiMINin2YTYqtmI2KjYqdiMINmK2YjZhtizJywgJ9in2YTYqtmI2KjYqdiMINmK2YjZhtiz2Iwg2YfZiNivJywgJ9mH2YjYr9iMINmK2YjYs9mBJywgJ9mK2YjYs9mB2Iwg2KfZhNix2LnYr9iMINil2KjYsdin2YfZitmFJywgJ9il2KjYsdin2YfZitmF2Iwg2KfZhNit2KzYsdiMINin2YTZhtit2YQnLCAn2KfZhNmG2K3ZhNiMINin2YTYpdiz2LHYp9ihJywgJ9in2YTYpdiz2LHYp9ih2Iwg2KfZhNmD2YfZgScsICfYp9mE2YPZh9mB2Iwg2YXYsdmK2YXYjCDYt9mHJywgJ9i32YfYjCDYp9mE2KPZhtio2YrYp9ih2Iwg2KfZhNit2KwnLCAn2KfZhNmF2KTZhdmG2YjZhtiMINin2YTZhtmI2LHYjCDYp9mE2YHYsdmC2KfZhicsICfYp9mE2YHYsdmC2KfZhtiMINin2YTYtNi52LHYp9ih2Iwg2KfZhNmG2YXZhCcsICfYp9mE2YbZhdmE2Iwg2KfZhNmC2LXYtdiMINin2YTYudmG2YPYqNmI2KonLCAn2KfZhNi52YbZg9io2YjYqtiMINin2YTYsdmI2YXYjCDZhNmC2YXYp9mGJywgJ9in2YTYo9it2LLYp9io2Iwg2LPYqNij2Iwg2YHYp9i32LEnLCAn2YrYs9iMINin2YTYtdin2YHYp9iq2Iwg2LXYjCDYp9mE2LLZhdixJywgJ9in2YTYstmF2LHYjCDYutin2YHYsdiMINmB2LXZhNiqJywgJ9mB2LXZhNiq2Iwg2KfZhNi02YjYsdmJ2Iwg2KfZhNiy2K7YsdmBJywgJ9in2YTYo9it2YLYp9mB2Iwg2YXYrdmF2K/YjCDYp9mE2YHYqtitJywgJ9in2YTYsNin2LHZitin2KrYjCDYp9mE2LfZiNix2Iwg2KfZhNmG2KzZhScsICfYp9mE2YXYrNin2K/ZhNip2Iwg2KfZhNit2LTYsdiMINin2YTYtdmBJywgJ9in2YTZhdmE2YPYjCDYp9mE2YLZhNmF2Iwg2KfZhNit2KfZgtipJywgJ9in2YTZhtio2KPYjCDYp9mE2YbYp9iy2LnYp9iq2Iwg2LnYqNiz2Iwg2KfZhNiq2YPZiNmK2LEnXTtmdW5jdGlvbiByZW5kZXJKdXooKXtjb25zdCBkb25lPXN0YXRlLmp1ekRvbmV8fHt9O2RvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdqdXpMaXN0JykuaW5uZXJIVE1MPUFycmF5LmZyb20oe2xlbmd0aDozMH0sKF8saSk9PmA8ZGl2IGNsYXNzPWp1ei1jYXJkPjxzdHJvbmc+2KfZhNis2LLYoSAke2FyKGkrMSl9PC9zdHJvbmc+PHNtYWxsIGNsYXNzPWp1ei1zdXJhaHM+JHtqdXpTdXJhaE5hbWVzW2ldfTwvc21hbGw+PGJ1dHRvbiBjbGFzcz0ianV6LWRvbmUgJHtkb25lW2krMV0/J2FjdGl2ZSc6Jyd9IiBkYXRhLWp1ei1kb25lPSIke2krMX0iPiR7ZG9uZVtpKzFdPyfinJMg2KrZhSDYpdmG2YfYp9ihINin2YTYrNiy2KEnOifil4sg2YTZhSDYo9mG2KrZh9mQINmF2YYg2KfZhNis2LLYoSd9PC9idXR0b24+PC9kaXY+YCkuam9pbignJyl9ZnVuY3Rpb24gaXRlbU9wdGlvbnMoKXtjb25zdCB0PWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFuVHlwZScpLnZhbHVlLGVsPWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFuSXRlbScpO2lmKHQ9PT0nc3VyYWgnKXtlbC5pbm5lckhUTUw9c3VyYWhzLm1hcCh4PT5gPG9wdGlvbiB2YWx1ZT0iJHt4LmlkfSI+JHt4LmlkfS4gJHt4Lm5hbWV9PC9vcHRpb24+YCkuam9pbignJyl9ZWxzZXtjb25zdCBuPXQ9PT0nanV6Jz8zMDo2MDtlbC5pbm5lckhUTUw9QXJyYXkuZnJvbSh7bGVuZ3RoOm59LChfLGkpPT5gPG9wdGlvbiB2YWx1ZT0iJHtpKzF9Ij4ke3Q9PT0nanV6Jz8n2KfZhNis2LLYoSc6J9in2YTYrdiy2KgnfSAke2FyKGkrMSl9PC9vcHRpb24+YCkuam9pbignJyl9fQpmdW5jdGlvbiByZW5kZXJEYXlzKCl7ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RheXMnKS5pbm5lckhUTUw9d2Vla2RheXMubWFwKChkLGkpPT5gPGxhYmVsIGNsYXNzPWRheT48aW5wdXQgdHlwZT1jaGVja2JveCB2YWx1ZT0iJHtpfSI+JHtkfTwvbGFiZWw+YCkuam9pbignJyl9CmZ1bmN0aW9uIGFyUGxhbkRhdGUoaXNvRGF0ZSl7dHJ5e2lmKHdpbmRvdy5wYXJlbnQmJnR5cGVvZiB3aW5kb3cucGFyZW50LmZvcm1hdEFwcERhdGU9PT0nZnVuY3Rpb24nKXJldHVybiB3aW5kb3cucGFyZW50LmZvcm1hdEFwcERhdGUoaXNvRGF0ZSl9Y2F0Y2goZSl7fXJldHVybiBTdHJpbmcoaXNvRGF0ZXx8JycpfQpmdW5jdGlvbiB0b2RheUlTTygpe2NvbnN0IGQ9bmV3IERhdGUoKTtyZXR1cm4gZC5nZXRGdWxsWWVhcigpKyctJytTdHJpbmcoZC5nZXRNb250aCgpKzEpLnBhZFN0YXJ0KDIsJzAnKSsnLScrU3RyaW5nKGQuZ2V0RGF0ZSgpKS5wYWRTdGFydCgyLCcwJyl9CmZ1bmN0aW9uIHBsYW5DYXJkKHApe2NvbnN0IHNjaD1wLnNjaGVkdWxlfHxbXSx0ZD10b2RheUlTTygpLG49c2NoLmZpbHRlcih4PT54LmRvbmUpLmxlbmd0aCxwY3Q9c2NoLmxlbmd0aD9NYXRoLnJvdW5kKG4vc2NoLmxlbmd0aCoxMDApOjA7CmNvbnN0IG5hbWVzPShwLml0ZW1zfHxbcC5pdGVtXSkuZmlsdGVyKEJvb2xlYW4pOwpjb25zdCByb3dzPXNjaC5tYXAoKHgsaWR4KT0+e2NvbnN0IGlzbz14Lmlzb0RhdGV8fCcnLGR0PWlzbz9uZXcgRGF0ZShpc28rJ1QxMjowMDowMCcpOm51bGwsd2Q9ZHQ/d2Vla2RheXNbZHQuZ2V0RGF5KCldOicnO2NvbnN0IGNscz0oeC5kb25lPydkb25lICc6JycpKyhpc289PT10ZD8ndG9kYXkgJzonJykrKGlzbyYmaXNvPHRkJiYheC5kb25lPydsYXRlJzonJyk7CmNvbnN0IGJhZGdlPWlzbz09PXRkPyc8c3BhbiBjbGFzcz0icGMtYmFkZ2UgdCI+2KfZhNmK2YjZhTwvc3Bhbj4nOihpc28mJmlzbzx0ZCYmIXguZG9uZT8nPHNwYW4gY2xhc3M9InBjLWJhZGdlIGwiPtmF2KrYo9iu2LE8L3NwYW4+JzonJyk7CnJldHVybiBgPGRpdiBjbGFzcz0icGMtcm93ICR7Y2xzfSI+PHNwYW4+JHthcihpZHgrMSl9PC9zcGFuPjxzcGFuIGNsYXNzPSJwYy1kYXRlIj4ke3dkfTxzbWFsbD4ke2lzbz9hclBsYW5EYXRlKGlzbyk6eC5kYXRlfTwvc21hbGw+PC9zcGFuPjxiPiR7eC5pdGVtfSR7YmFkZ2V9PC9iPjxidXR0b24gY2xhc3M9InBsYW4tY2hlY2sgJHt4LmRvbmU/J2FjdGl2ZSc6Jyd9IiBkYXRhLXBsYW4taWQ9IiR7cC5pZH0iIGRhdGEtcGxhbi1pbmRleD0iJHtpZHh9Ij4ke3guZG9uZT8n4pyTINiq2YUnOifil4sg2YTZhSDZitiq2YUnfTwvYnV0dG9uPjwvZGl2PmB9KS5qb2luKCcnKTsKcmV0dXJuIGA8YXJ0aWNsZSBjbGFzcz0icGxhbi1jYXJkIHBybyI+PGRpdiBjbGFzcz0icGMtaGVhZCI+PGRpdj48aDM+8J+ThSDYrti32Kkg2K3Zgdi4IOKAlCAke25hbWVzLmxlbmd0aD4xP2FyKG5hbWVzLmxlbmd0aCkrJyDZiNix2K/Yp9iqJzpuYW1lc1swXX08L2gzPjxwIGNsYXNzPSJwYy1zdWIiPtmF2YYgJHthclBsYW5EYXRlKHAuc3RhcnQpfHxwLnN0YXJ0fHwn4oCUJ30g2KXZhNmJICR7YXJQbGFuRGF0ZShwLmVuZCl8fHAuZW5kfHwn4oCUJ308L3A+PC9kaXY+PGJ1dHRvbiBjbGFzcz0iZGVsZXRlLXBsYW4iIGRhdGEtZGVsZXRlLXBsYW49IiR7cC5pZH0iPtit2LDZgTwvYnV0dG9uPjwvZGl2PjxkaXYgY2xhc3M9InBjLWJhciI+PGkgc3R5bGU9IndpZHRoOiR7cGN0fSUiPjwvaT48L2Rpdj48ZGl2IGNsYXNzPSJwYy1tZXRhIj7Yo9mG2KzYstiqICR7YXIobil9INmF2YYgJHthcihzY2gubGVuZ3RoKX0gwrcgJHthcihwY3QpfdmqPC9kaXY+PGRpdiBjbGFzcz0icGMtdGFibGUiPjxkaXYgY2xhc3M9InBjLXJvdyBwYy1oIj48c3Bhbj4jPC9zcGFuPjxzcGFuPtin2YTZitmI2YUg2YjYp9mE2KrYp9ix2YrYrjwvc3Bhbj48c3Bhbj7Yp9mE2YjYsdivPC9zcGFuPjxzcGFuPtiq2YXYnzwvc3Bhbj48L2Rpdj4ke3Jvd3N9PC9kaXY+PC9hcnRpY2xlPmB9CmZ1bmN0aW9uIHJlbmRlclRvZGF5KCl7bGV0IGJveD1kb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9kYXlXaXJkJyk7Y29uc3QgbGliPWRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoJy5xdXJhbi10YWJzJyk7aWYoIWxpYilyZXR1cm47aWYoIWJveCl7Ym94PWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO2JveC5pZD0ndG9kYXlXaXJkJztib3guY2xhc3NOYW1lPSd0b2RheS13aXJkJztsaWIucGFyZW50Tm9kZS5pbnNlcnRCZWZvcmUoYm94LGxpYik7Ym94LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJyxmdW5jdGlvbihlKXtoYW5kbGVQbGFuQ2xpY2soZSl9KX0KY29uc3QgdGQ9dG9kYXlJU08oKTtsZXQgaXRlbXM9W10sbGF0ZT0wO3N0YXRlLnBsYW5zLmZvckVhY2gocD0+KHAuc2NoZWR1bGV8fFtdKS5mb3JFYWNoKCh4LGlkeCk9PntpZih4Lmlzb0RhdGU9PT10ZClpdGVtcy5wdXNoKHtwLHgsaWR4fSk7ZWxzZSBpZih4Lmlzb0RhdGUmJnguaXNvRGF0ZTx0ZCYmIXguZG9uZSlsYXRlKyt9KSk7CmNvbnN0IGRuPXdlZWtkYXlzW25ldyBEYXRlKCkuZ2V0RGF5KCldKycgJythclBsYW5EYXRlKHRkKTsKbGV0IGh0bWw9JzxoMz7wn5SUINmI2LHYryDYp9mE2K3Zgdi4INin2YTZitmI2YUgPHNtYWxsIHN0eWxlPSJmb250LXdlaWdodDo0MDA7b3BhY2l0eTouODUiPuKAlCAnK2RuKyc8L3NtYWxsPjwvaDM+JzsKaWYoIXN0YXRlLnBsYW5zLmxlbmd0aClodG1sKz0nPGRpdiBjbGFzcz0idHctbm9uZSI+2YTYs9mHINmF2YHZiti0INiu2LfYqSDYrdmB2LguINin2LnZhdmEINiu2LfYqSDZhdmGINiq2KjZiNmK2KggwqvYrti32LfZisK7INmI2YfZiti42YfYsSDZhNmDINmI2LHYryDZg9mEINmK2YjZhSDZh9mG2KcuPC9kaXY+JzsKZWxzZSBpZighaXRlbXMubGVuZ3RoKWh0bWwrPSc8ZGl2IGNsYXNzPSJ0dy1ub25lIj7ZhdmB2YrYtCDZiNix2K8g2YXYrNiv2YjZhCDYp9mE2YbZh9in2LHYr9ipLiDwn4y/PC9kaXY+JzsKZWxzZSBodG1sKz1pdGVtcy5tYXAobz0+YDxkaXYgY2xhc3M9InR3LXJvdyAke28ueC5kb25lPydkb25lJzonJ30iPjxiPiR7by54Lml0ZW19PC9iPjxidXR0b24gY2xhc3M9InBsYW4tY2hlY2sgJHtvLnguZG9uZT8nYWN0aXZlJzonJ30iIGRhdGEtcGxhbi1pZD0iJHtvLnAuaWR9IiBkYXRhLXBsYW4taW5kZXg9IiR7by5pZHh9IiBzdHlsZT0ibWluLXdpZHRoOjYwcHg7aGVpZ2h0OjI4cHg7Ym9yZGVyLXJhZGl1czo5cHg7Ym9yZGVyOjA7Zm9udDppbmhlcml0O2ZvbnQtc2l6ZToxMnB4O2N1cnNvcjpwb2ludGVyO2JhY2tncm91bmQ6JHtvLnguZG9uZT8nIzJmYTU2Myc6JyNmZmYnfTtjb2xvcjoke28ueC5kb25lPycjZmZmJzonIzE2NWM0Yyd9Ij4ke28ueC5kb25lPyfinJMg2KrZhSc6J+KXiyDZhNmFINmK2KrZhSd9PC9idXR0b24+PC9kaXY+YCkuam9pbignJyk7CmlmKGxhdGUpaHRtbCs9JzxkaXYgY2xhc3M9InR3LWxhdGUiPuKaoO+4jyDYudmG2K/ZgyAnK2FyKGxhdGUpKycg2YjYsdivINmF2KrYo9iu2LEg2YHZiiDYp9mE2K7Yt9ipPC9kaXY+JzsKYm94LmlubmVySFRNTD1odG1sfQpmdW5jdGlvbiByZW5kZXJQbGFucygpe2NvbnN0IGh0bWw9c3RhdGUucGxhbnMubGVuZ3RoP3N0YXRlLnBsYW5zLm1hcChwbGFuQ2FyZCkuam9pbignJyk6JzxkaXYgY2xhc3M9ImVtcHR5Ij7ZhNmFINiq2YbYtNimINiu2LfYqSDYqNi52K8uINin2K7YqtixINin2YTZiNix2K8g2YjYo9mK2KfZhSDYp9mE2K3Zgdi4INmI2KrYp9ix2YrYriDYp9mE2KjYr9in2YrYqSDZiNin2YTZhtmH2KfZitipINir2YUg2KPZhti02KYg2KfZhNis2K/ZiNmELjwvZGl2Pic7Y29uc3Qgb3V0PWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFuc09ubHknKTtpZihvdXQpb3V0LmlubmVySFRNTD1odG1sO3JlbmRlclRvZGF5KCl9CndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdtZXNzYWdlJyxmdW5jdGlvbihlKXtpZihlLmRhdGEmJmUuZGF0YS50eXBlPT09J3F1cmFuLW9wZW4tdGFiJyl7dHJ5e3RhYihlLmRhdGEudGFifHwncGxhbnMnKX1jYXRjaCh4KXt9fX0pOwpzZXRUaW1lb3V0KHJlbmRlclRvZGF5LDApOwpmdW5jdGlvbiBjcmVhdGVQbGFuKCl7Y29uc3Qgc3RhcnQ9ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYW5TdGFydCcpPy52YWx1ZXx8JycsZW5kPWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFuRW5kJyk/LnZhbHVlfHwnJyxzZWw9Wy4uLmRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFuSXRlbScpLnNlbGVjdGVkT3B0aW9uc10sZGF5cz1bLi4uZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnI2RheXMgaW5wdXQ6Y2hlY2tlZCcpXS5tYXAoeD0+K3gudmFsdWUpO2lmKCFzdGFydHx8IWVuZCl7YWxlcnQoJ9mF2YYg2YHYttmE2YMg2KfYrtiq2LEg2KrYp9ix2YrYriDYp9mE2KjYr9in2YrYqSDZiNiq2KfYsdmK2K4g2KfZhNin2YbYqtmH2KfYoS4nKTtyZXR1cm59aWYoZW5kPHN0YXJ0KXthbGVydCgn2KrYp9ix2YrYriDYp9mE2KfZhtiq2YfYp9ihINmK2KzYqCDYo9mGINmK2YPZiNmGINio2LnYryDYqtin2LHZitiuINin2YTYqNiv2KfZitipLicpO3JldHVybn1pZighZGF5cy5sZW5ndGgpe2FsZXJ0KCfYp9iu2KrYsSDZitmI2YUg2K3Zgdi4INmI2KfYrdiv2YvYpyDYudmE2Ykg2KfZhNij2YLZhC4nKTtyZXR1cm59aWYoIXNlbC5sZW5ndGgpe2FsZXJ0KCfYp9iu2KrYsSDYs9mI2LHYqSDYo9mIINis2LLYodmL2Kcg2KPZiCDYrdiy2KjZi9inINmI2KfYrdiv2YvYpyDYudmE2Ykg2KfZhNij2YLZhC4nKTtyZXR1cm59Y29uc3QgdD1kb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxhblR5cGUnKS52YWx1ZTtjb25zdCBpdGVtcz1zZWwubWFwKG89PntpZih0PT09J3N1cmFoJyl7Y29uc3Qgej1zdXJhaHMuZmluZCh4PT54LmlkPT09K28udmFsdWUpO3JldHVybiB6P3oubmFtZTpvLnRleHRDb250ZW50LnRyaW0oKX1yZXR1cm4gdD09PSdqdXonPyfYp9mE2KzYstihICcrYXIoby52YWx1ZSk6J9in2YTYrdiy2KggJythcihvLnZhbHVlKX0pO2NvbnN0IHNjaGVkdWxlPVtdO2xldCBkPW5ldyBEYXRlKHN0YXJ0KydUMTI6MDA6MDAnKSxsYXN0PW5ldyBEYXRlKGVuZCsnVDEyOjAwOjAwJyksaWR4PTA7d2hpbGUoZDw9bGFzdCYmaWR4PGl0ZW1zLmxlbmd0aCl7aWYoZGF5cy5pbmNsdWRlcyhkLmdldERheSgpKSl7Y29uc3QgaXNvRGF0ZT1kLmdldEZ1bGxZZWFyKCkrJy0nK1N0cmluZyhkLmdldE1vbnRoKCkrMSkucGFkU3RhcnQoMiwnMCcpKyctJytTdHJpbmcoZC5nZXREYXRlKCkpLnBhZFN0YXJ0KDIsJzAnKTtzY2hlZHVsZS5wdXNoKHtpc29EYXRlLGRhdGU6YXJQbGFuRGF0ZShpc29EYXRlKSxpdGVtOml0ZW1zW2lkeF0sZG9uZTpmYWxzZX0pO2lkeCsrfWQuc2V0RGF0ZShkLmdldERhdGUoKSsxKX1pZihpZHg8aXRlbXMubGVuZ3RoKXthbGVydCgn2KfZhNmB2KrYsdipINin2YTZhdit2K/Yr9ipINmE2Kcg2KrZg9mB2Yog2YTYpdmG2YfYp9ihINin2YTZiNix2K8uINmI2LPZkdi5INiq2KfYsdmK2K4g2KfZhNin2YbYqtmH2KfYoSDYo9mIINin2K7YqtixINij2YrYp9mF2YvYpyDYo9mD2KvYsS4nKTtyZXR1cm59c3RhdGUucGxhbnMudW5zaGlmdCh7aWQ6RGF0ZS5ub3coKSxpdGVtcyxzdGFydCxlbmQsZGF5cyxzY2hlZHVsZX0pO3NhdmUoKTtyZW5kZXJQbGFucygpO3RhYigncGxhbnMnKX0KZnVuY3Rpb24gdGFiKHYpe2NvbnN0IG1hcD17c3VyYWhzOidzdXJhaFZpZXcnLGp1ejonanV6VmlldycsaGlzdG9yeTonaGlzdG9yeVZpZXcnLHBsYW5zOidwbGFuc1ZpZXcnfTtpZighbWFwW3ZdKXY9J3N1cmFocyc7ZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLnF1cmFuLXRhYltkYXRhLXZpZXddJykuZm9yRWFjaCh4PT54LmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScseC5kYXRhc2V0LnZpZXc9PT12KSk7T2JqZWN0LmtleXMobWFwKS5mb3JFYWNoKGs9Pntjb25zdCBlbD1kb2N1bWVudC5nZXRFbGVtZW50QnlJZChtYXBba10pO2lmKGVsKWVsLnN0eWxlLmRpc3BsYXk9KGs9PT12PydibG9jayc6J25vbmUnKX0pO2lmKHJlYWRlcil7cmVhZGVyLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtyZWFkZXIuc3R5bGUuZGlzcGxheT0nbm9uZSd9aWYobGlicmFyeSlsaWJyYXJ5LnN0eWxlLmRpc3BsYXk9J2Jsb2NrJztpZih2PT09J2p1eicpcmVuZGVySnV6KCk7aWYodj09PSdoaXN0b3J5JylyZW5kZXJIaXN0b3J5KCk7aWYodj09PSdwbGFucycpcmVuZGVyUGxhbnMoKTtpZih2PT09J3N1cmFocycpe2lmKHNlYXJjaClzZWFyY2gudmFsdWU9Jyc7cmVuZGVyKCl9d2luZG93LnNjcm9sbFRvKHt0b3A6MCxiZWhhdmlvcjonc21vb3RoJ30pfWZ1bmN0aW9uIHNldExhc3RSZWFkaW5nKGlkLHBhZ2Upe2xvY2FsU3RvcmFnZS5zZXRJdGVtKCdxdXJhbl9sYXN0X3JlYWRpbmcnLEpTT04uc3RyaW5naWZ5KHtpZCxwYWdlOnBhZ2V8fDEsYXQ6RGF0ZS5ub3coKX0pKTtyZW5kZXJMYXN0UmVhZGluZygpfQpsZXQgcmVhZGluZ09ic2VydmVyPW51bGw7ZnVuY3Rpb24gb2JzZXJ2ZVJlYWRpbmdQYWdlcygpe2lmKHJlYWRpbmdPYnNlcnZlcilyZWFkaW5nT2JzZXJ2ZXIuZGlzY29ubmVjdCgpO2NvbnN0IGFsbD1bLi4ucGFnZXMucXVlcnlTZWxlY3RvckFsbCgnLnBhZ2UnKV07aWYoIWFsbC5sZW5ndGgpcmV0dXJuO3JlYWRpbmdPYnNlcnZlcj1uZXcgSW50ZXJzZWN0aW9uT2JzZXJ2ZXIoZW50cmllcz0+e2NvbnN0IHZpc2libGU9ZW50cmllcy5maWx0ZXIoZT0+ZS5pc0ludGVyc2VjdGluZykuc29ydCgoYSxiKT0+Yi5pbnRlcnNlY3Rpb25SYXRpby1hLmludGVyc2VjdGlvblJhdGlvKVswXTtpZih2aXNpYmxlKXtjb25zdCBwZz0rdmlzaWJsZS50YXJnZXQuZGF0YXNldC5tdXNoYWZQYWdlO2NvbnN0IGlkPXN1cmFocy5maW5kKHM9PnMubmFtZT09PWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWFkZXJUaXRsZScpLnRleHRDb250ZW50KT8uaWQ7aWYoaWQpc2V0TGFzdFJlYWRpbmcoaWQscGcpfX0se3RocmVzaG9sZDpbLjI1LC41LC43NV19KTthbGwuZm9yRWFjaChwPT5yZWFkaW5nT2JzZXJ2ZXIub2JzZXJ2ZShwKSl9CmZ1bmN0aW9uIHJlbmRlckxhc3RSZWFkaW5nKCl7Y29uc3QgYm94PWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYXN0UmVhZGluZycpO2lmKCFib3gpcmV0dXJuO2xldCB4PW51bGw7dHJ5e3g9SlNPTi5wYXJzZShsb2NhbFN0b3JhZ2UuZ2V0SXRlbSgncXVyYW5fbGFzdF9yZWFkaW5nJyl8fCdudWxsJyl9Y2F0Y2goZSl7fTtpZigheClyZXR1cm4gYm94LnN0eWxlLmRpc3BsYXk9J25vbmUnO2NvbnN0IHM9c3VyYWhzLmZpbmQoYT0+YS5pZD09PSt4LmlkKTtpZighcylyZXR1cm47Ym94LnN0eWxlLmRpc3BsYXk9J2ZsZXgnO2JveC5xdWVyeVNlbGVjdG9yKCcubHItdGV4dCcpLnRleHRDb250ZW50PSfYotiu2LEg2YLYsdin2KHYqTog2LPZiNix2KkgJytzLm5hbWUrJyDigJQg2LXZgdit2KkgJythcih4LnBhZ2V8fDEpfQpmdW5jdGlvbiBvcGVuTGFzdFJlYWRpbmcoKXtsZXQgeDt0cnl7eD1KU09OLnBhcnNlKGxvY2FsU3RvcmFnZS5nZXRJdGVtKCdxdXJhbl9sYXN0X3JlYWRpbmcnKXx8J251bGwnKX1jYXRjaChlKXt9O2lmKHgpb3BlblN1cmFoKCt4LmlkKX0KYXN5bmMgZnVuY3Rpb24gb3BlblN1cmFoKGlkKXtjb25zdCBjdXJyZW50PXN1cmFocy5maW5kKHM9PnMuaWQ9PT1pZCk7bGV0IGxhc3Q9bnVsbDt0cnl7bGFzdD1KU09OLnBhcnNlKGxvY2FsU3RvcmFnZS5nZXRJdGVtKCdxdXJhbl9sYXN0X3JlYWRpbmcnKXx8J251bGwnKX1jYXRjaChlKXt9O2NvbnN0IHJlc3VtZVBhZ2U9bGFzdCYmK2xhc3QuaWQ9PT1pZD8obGFzdC5wYWdlfHwxKToxO2xpYnJhcnkuc3R5bGUuZGlzcGxheT0nbm9uZSc7cmVhZGVyLmNsYXNzTGlzdC5hZGQoJ29wZW4nKTtkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhZGVyVGl0bGUnKS50ZXh0Q29udGVudD1jdXJyZW50Lm5hbWU7cGFnZXMuaW5uZXJIVE1MPSc8ZGl2IGNsYXNzPWxvYWRpbmc+2KzYp9ix2Y0g2KrYrdmF2YrZhCDYp9mE2KLZitin2KouLi48L2Rpdj4nO3RyeXtjb25zdCBqPShhd2FpdCAoYXdhaXQgZmV0Y2goYGh0dHBzOi8vYXBpLmFscXVyYW4uY2xvdWQvdjEvc3VyYWgvJHtpZH0vcXVyYW4tdXRobWFuaWApKS5qc29uKCkpLmRhdGE7Y29uc3QgQkFTTUFMQT0n2KjZkNiz2ZLZhdmQINin2YTZhNmR2Y7Zh9mQINin2YTYsdmR2Y7YrdmS2YXZjtmw2YbZkCDYp9mE2LHZkdmO2K3ZkNmK2YXZkCc7CmNvbnN0IG5vcm1hbGl6ZUFyYWJpYz10PT4odHx8JycpLnJlcGxhY2UoL1vZsdil2KPYol0vZywn2KcnKS5yZXBsYWNlKC/ZjnzZi3zZj3zZjHzZkHzZjXzZknzZkXzZgHzZsC9nLCcnKS5yZXBsYWNlKC9ccysvZywnICcpLnRyaW0oKTsKY29uc3QgaXNCYXNtYWxhVGV4dD10PT57Y29uc3Qgbj1ub3JtYWxpemVBcmFiaWModCk7cmV0dXJuIG4uc3RhcnRzV2l0aCgn2KjYs9mFINin2YTZhNmHINin2YTYsdit2YXZhiDYp9mE2LHYrdmK2YUnKXx8bi5pbmNsdWRlcygn2KjYs9mFINin2YTZhNmHINin2YTYsdit2YXZhiDYp9mE2LHYrdmK2YUnKX07CmxldCBheWFocz1bLi4uKGouYXlhaHN8fFtdKV0ubWFwKGE9Pih7Li4uYSx0ZXh0OihhLnRleHR8fCcnKS50cmltKCl9KSk7CmlmKGlkPT09MSl7CiAgLyog2YHZiiDYp9mE2YHYp9iq2K3YqTog2KfZhNio2LPZhdmE2Kkg2KrYudix2LYg2KPYs9mB2YQg2KfYs9mFINin2YTYs9mI2LHYqdiMINmI2KPZiNmEINii2YrYqSDYp9mE2YXYudix2YjYttipINmH2Yog2KfZhNit2YXYryDZhNmE2Ycg2LHYqCDYp9mE2LnYp9mE2YXZitmGINio2LHZgtmFINmhICovCiAgY29uc3QgZmF0aWhhPVsKICAgICfYp9mE2ZLYrdmO2YXZktiv2Y8g2YTZkNmE2ZHZjtmH2ZAg2LHZjtio2ZHZkCDYp9mE2ZLYudmO2KfZhNmO2YXZkNmK2YbZjicsCiAgICAn2KfZhNix2ZHZjtit2ZLZhdmO2bDZhtmQINin2YTYsdmR2Y7YrdmQ2YrZhdmQJywKICAgICfZhdmO2KfZhNmQ2YPZkCDZitmO2YjZktmF2ZAg2KfZhNiv2ZHZkNmK2YbZkCcsCiAgICAn2KXZkNmK2ZHZjtin2YPZjiDZhtmO2LnZktio2Y/Yr9mPINmI2Y7YpdmQ2YrZkdmO2KfZg9mOINmG2Y7Ys9mS2KrZjti52ZDZitmG2Y8nLAogICAgJ9in2YfZktiv2ZDZhtmO2Kcg2KfZhNi12ZHZkNix2Y7Yp9i32Y4g2KfZhNmS2YXZj9iz2ZLYqtmO2YLZkNmK2YXZjicsCiAgICAn2LXZkNix2Y7Yp9i32Y4g2KfZhNmR2Y7YsNmQ2YrZhtmOINij2Y7ZhtmS2LnZjtmF2ZLYqtmOINi52Y7ZhNmO2YrZktmH2ZDZhdmSJywKICAgICfYutmO2YrZktix2ZAg2KfZhNmS2YXZjti62ZLYttmP2YjYqNmQINi52Y7ZhNmO2YrZktmH2ZDZhdmSINmI2Y7ZhNmO2Kcg2KfZhNi22ZHZjtin2YTZkdmQ2YrZhtmOJwogIF07CiAgYXlhaHM9ZmF0aWhhLm1hcCgodGV4dCxpKT0+KHsuLi5heWFoc1tNYXRoLm1pbihpKzEsYXlhaHMubGVuZ3RoLTEpXXx8e30sdGV4dCxudW1iZXJJblN1cmFoOmkrMX0pKTsKfWVsc2V7CiAgLyog2KfZhNio2LPZhdmE2Kkg2KrZj9i52LHYtiDZhdix2Kkg2YjYp9it2K/YqSDYqtit2Kog2KfYs9mFINin2YTYs9mI2LHYqdiMINmI2YTYpyDYqtmP2YPYsdixINiv2KfYrtmEINij2YjZhCDYotmK2KkgKi8KICBheWFocz1heWFocy5tYXAoKGEsaSk9PntpZihpPT09MCAmJiBpc0Jhc21hbGFUZXh0KGEudGV4dCkpe2NvbnN0IHdvcmRzPWEudGV4dC50cmltKCkuc3BsaXQoL1xzKy8pO3JldHVybiB7Li4uYSx0ZXh0OndvcmRzLnNsaWNlKDQpLmpvaW4oJyAnKS50cmltKCl9fXJldHVybiBhfSk7Cn0KYXlhaHM9YXlhaHMuZmlsdGVyKGE9PmEudGV4dCk7Y29uc3QgZ3JvdXBzPVtdO2F5YWhzLmZvckVhY2goYT0+e2xldCBnPWdyb3Vwcy5maW5kKHg9PngucGFnZT09PWEucGFnZSk7aWYoIWcpe2c9e3BhZ2U6YS5wYWdlLGl0ZW1zOltdfTtncm91cHMucHVzaChnKX1nLml0ZW1zLnB1c2goYSl9KTtjb25zdCBzaG93QmFzbWFsYT1pZCE9PTk7bGV0IHByZXZIUT0wO2NvbnN0IGh6TWFyaz1hPT57Y29uc3QgcT1hLmhpemJRdWFydGVyfHwwLG1rPXByZXZIUSYmcSYmcSE9PXByZXZIUSYmKChxLTEpJTQ9PT0wKTtpZihxKXByZXZIUT1xO3JldHVybiBtaz8nPHNwYW4gY2xhc3M9Imh6Ij7bnjwvc3Bhbj4gJzonJ307Y29uc3Qgc2pNYXJrPWE9PmEuc2FqZGE/JyA8c3BhbiBjbGFzcz0ic2oiPtupPC9zcGFuPic6Jyc7cGFnZXMuaW5uZXJIVE1MPWdyb3Vwcy5tYXAoKGcsaSk9PmA8YXJ0aWNsZSBjbGFzcz0icGFnZSBtdXNoYWYtcGcke2k9PT1ncm91cHMubGVuZ3RoLTE/JyBsYXN0JzonJ30iIGRhdGEtbXVzaGFmLXBhZ2U9IiR7Zy5wYWdlfSI+PGRpdiBjbGFzcz0icGFnZS10b3AiPjxzcGFuPtiz2YjYsdipICR7Y3VycmVudC5uYW1lfTwvc3Bhbj48c3Bhbj7Yp9mE2KzYstihICR7YXIoZy5pdGVtc1swXT8uanV6fHwnJyl9PC9zcGFuPjwvZGl2PiR7aT8nJzpgPGRpdiBjbGFzcz0ic3VyYWgtaGVhZGluZyI+PGgyPiR7Y3VycmVudC5uYW1lfTwvaDI+JHtzaG93QmFzbWFsYT8nPGRpdiBjbGFzcz0iYmFzbWFsYSI+2KjZkNiz2ZLZhdmQINin2YTZhNmR2Y7Zh9mQINin2YTYsdmR2Y7YrdmS2YXZjtmw2YbZkCDYp9mE2LHZkdmO2K3ZkNmK2YXZkDwvZGl2Pic6Jyd9PC9kaXY+YH08ZGl2IGNsYXNzPSJheWFoLXRleHQiPiR7Zy5pdGVtcy5tYXAoYT0+YDxzcGFuIGNsYXNzPSJheWFoIj4ke2h6TWFyayhhKX0ke2EudGV4dC50cmltKCl9JHtzak1hcmsoYSl9IDxzcGFuIGNsYXNzPSJ2bWsiIGFyaWEtbGFiZWw9Itii2YrYqSAke2EubnVtYmVySW5TdXJhaH0iPjxzdmcgdmlld0JveD0iMCAwIDQwIDQwIiBhcmlhLWhpZGRlbj0idHJ1ZSI+PHBhdGggZD0iTTIwIDEuNWw0LjEgNC42IDYtMS4zIDEuMyA2IDQuNiA0LjEtMy4zIDUuMiAzLjMgNS4yLTQuNiA0LjEtMS4zIDYtNi0xLjNMMjAgMzguNWwtNC4xLTQuNi02IDEuMy0xLjMtNi00LjYtNC4xTDcuMyAyMCA0IDE0LjhsNC42LTQuMSAxLjMtNiA2IDEuM3oiIGZpbGw9IiNmZmYiIHN0cm9rZT0iIzFmNmI0YSIgc3Ryb2tlLXdpZHRoPSIxLjYiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIxMS4yIiBmaWxsPSJub25lIiBzdHJva2U9IiMxZjZiNGEiIHN0cm9rZS13aWR0aD0iMSIvPjwvc3ZnPjxiPiR7YXIoYS5udW1iZXJJblN1cmFoKX08L2I+PC9zcGFuPjwvc3Bhbj5gKS5qb2luKCcgJyl9PC9kaXY+PGRpdiBjbGFzcz0icGFnZS1ubyI+PHNwYW4+JHthcihnLnBhZ2UpfTwvc3Bhbj48L2Rpdj48L2FydGljbGU+JHtpPGdyb3Vwcy5sZW5ndGgtMT8nPGRpdiBjbGFzcz0icGFnZS1zZXAiPtuePC9kaXY+JzonJ31gKS5qb2luKCcnKTtzZXRGb250KGZvbnQpO3NldExhc3RSZWFkaW5nKGlkLHJlc3VtZVBhZ2UpO3JlcXVlc3RBbmltYXRpb25GcmFtZSgoKT0+e2NvbnN0IHRhcmdldD1bLi4ucGFnZXMucXVlcnlTZWxlY3RvckFsbCgnLnBhZ2UnKV0uZmluZChwPT4rcC5kYXRhc2V0Lm11c2hhZlBhZ2U9PT0rcmVzdW1lUGFnZSk7aWYodGFyZ2V0KXRhcmdldC5zY3JvbGxJbnRvVmlldyh7YmxvY2s6J3N0YXJ0JyxiZWhhdmlvcjonYXV0byd9KTtvYnNlcnZlUmVhZGluZ1BhZ2VzKCl9KTt9Y2F0Y2goZSl7cGFnZXMuaW5uZXJIVE1MPSc8ZGl2IGNsYXNzPWVtcHR5Ptiq2LnYsNixINiq2K3ZhdmK2YQg2KfZhNiz2YjYsdipLiDYqtit2YLZgiDZhdmGINin2YTYp9iq2LXYp9mELjwvZGl2Pid9fQpmdW5jdGlvbiBzZXRGb250KHYpe2ZvbnQ9TWF0aC5tYXgoMjQsTWF0aC5taW4oNDQsdikpO2xvY2FsU3RvcmFnZS5zZXRJdGVtKCdxdXJhbl9yZWFkZXJfZm9udCcsZm9udCk7ZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLmF5YWgtdGV4dCcpLmZvckVhY2goeD0+eC5zdHlsZS5mb250U2l6ZT1mb250KydweCcpfWxpc3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLGU9Pntjb25zdCBvPWUudGFyZ2V0LmNsb3Nlc3QoJ1tkYXRhLW9wZW5dJyk7aWYobyl7b3BlblN1cmFoKCtvLmRhdGFzZXQub3Blbik7cmV0dXJufWNvbnN0IGE9ZS50YXJnZXQuY2xvc2VzdCgnW2RhdGEtc2F2ZV0nKSxyPWUudGFyZ2V0LmNsb3Nlc3QoJ1tkYXRhLXJldmlld10nKTtpZihhKXtzdGF0ZS5zYXZlZFthLmRhdGFzZXQuc2F2ZV09IXN0YXRlLnNhdmVkW2EuZGF0YXNldC5zYXZlXTtzYXZlKCk7cmVuZGVyKCl9aWYocil7c3RhdGUucmV2aWV3W3IuZGF0YXNldC5yZXZpZXddPSFzdGF0ZS5yZXZpZXdbci5kYXRhc2V0LnJldmlld107c2F2ZSgpO3JlbmRlcigpfX0pO3NlYXJjaC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcscmVuZGVyKTtkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCdbZGF0YS12aWV3XScpLmZvckVhY2goeD0+eC5vbmNsaWNrPSgpPT50YWIoeC5kYXRhc2V0LnZpZXcpKTtkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnanV6TGlzdCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJyxlPT57Y29uc3QgYj1lLnRhcmdldC5jbG9zZXN0KCdbZGF0YS1qdXotZG9uZV0nKTtpZighYilyZXR1cm47Y29uc3QgaWQ9K2IuZGF0YXNldC5qdXpEb25lO3N0YXRlLmp1ekRvbmVbaWRdPSFzdGF0ZS5qdXpEb25lW2lkXTtzYXZlKCk7cmVuZGVySnV6KCl9KTtkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGlzdG9yeScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJyxlPT57Y29uc3Qgbz1lLnRhcmdldC5jbG9zZXN0KCdbZGF0YS1vcGVuXScpO2lmKG8pb3BlblN1cmFoKCtvLmRhdGFzZXQub3Blbil9KTtkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxhblR5cGUnKS5vbmNoYW5nZT1pdGVtT3B0aW9ucztkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3JlYXRlUGxhbicpLm9uY2xpY2s9Y3JlYXRlUGxhbjtmdW5jdGlvbiBoYW5kbGVQbGFuQ2xpY2soZSl7Y29uc3QgYz1lLnRhcmdldC5jbG9zZXN0KCdbZGF0YS1wbGFuLWlkXScpO2lmKGMpe2NvbnN0IHA9c3RhdGUucGxhbnMuZmluZCh4PT54LmlkPT1jLmRhdGFzZXQucGxhbklkKTtpZihwJiZwLnNjaGVkdWxlW2MuZGF0YXNldC5wbGFuSW5kZXhdKXtwLnNjaGVkdWxlW2MuZGF0YXNldC5wbGFuSW5kZXhdLmRvbmU9IXAuc2NoZWR1bGVbYy5kYXRhc2V0LnBsYW5JbmRleF0uZG9uZTtzYXZlKCk7cmVuZGVyUGxhbnMoKX1yZXR1cm59Y29uc3QgYj1lLnRhcmdldC5jbG9zZXN0KCdbZGF0YS1kZWxldGUtcGxhbl0nKTtpZihiKXtzdGF0ZS5wbGFucz1zdGF0ZS5wbGFucy5maWx0ZXIoeD0+eC5pZCE9Yi5kYXRhc2V0LmRlbGV0ZVBsYW4pO3NhdmUoKTtyZW5kZXJQbGFucygpfX1kb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxhbkxpc3QnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLGhhbmRsZVBsYW5DbGljayk7ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYW5zT25seScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsaGFuZGxlUGxhbkNsaWNrKTtmdW5jdGlvbiBjbG9zZVJlYWRlcigpe2lmKHJlYWRpbmdPYnNlcnZlcil7cmVhZGluZ09ic2VydmVyLmRpc2Nvbm5lY3QoKTtyZWFkaW5nT2JzZXJ2ZXI9bnVsbH1yZWFkZXIuY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO3JlYWRlci5zdHlsZS5kaXNwbGF5PSdub25lJztsaWJyYXJ5LnN0eWxlLmRpc3BsYXk9J2Jsb2NrJztsaWJyYXJ5LnNjcm9sbEludG9WaWV3KHtibG9jazonc3RhcnQnLGJlaGF2aW9yOidzbW9vdGgnfSk7dGFiKCdzdXJhaHMnKTtyZW5kZXIoKTtyZW5kZXJMYXN0UmVhZGluZygpfWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYWNrJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLGZ1bmN0aW9uKGUpe2UucHJldmVudERlZmF1bHQoKTtlLnN0b3BQcm9wYWdhdGlvbigpO2Nsb3NlUmVhZGVyKCl9KTtkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm9udERvd24nKS5vbmNsaWNrPSgpPT5zZXRGb250KGZvbnQtMik7ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZvbnRVcCcpLm9uY2xpY2s9KCk9PnNldEZvbnQoZm9udCsyKTtjb25zdCBsb2NhbFBsYW5EYXRlPWQ9Pntjb25zdCB4PW5ldyBEYXRlKGQpO3JldHVybiBgJHt4LmdldEZ1bGxZZWFyKCl9LSR7U3RyaW5nKHguZ2V0TW9udGgoKSsxKS5wYWRTdGFydCgyLCcwJyl9LSR7U3RyaW5nKHguZ2V0RGF0ZSgpKS5wYWRTdGFydCgyLCcwJyl9YH07ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYW5TdGFydCcpLnZhbHVlPWxvY2FsUGxhbkRhdGUobmV3IERhdGUoKSk7ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYW5FbmQnKS52YWx1ZT1sb2NhbFBsYW5EYXRlKG5ldyBEYXRlKERhdGUubm93KCkrNio4NjQwMDAwMCkpO2RvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFuU3RhcnQnKS5hZGRFdmVudExpc3RlbmVyKCdjaGFuZ2UnLGZ1bmN0aW9uKCl7Y29uc3QgZT1kb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxhbkVuZCcpO2lmKGUmJighZS52YWx1ZXx8bmV3IERhdGUoZS52YWx1ZSsnVDEyOjAwOjAwJyk8bmV3IERhdGUodGhpcy52YWx1ZSsnVDEyOjAwOjAwJykpKWUudmFsdWU9dGhpcy52YWx1ZX0pO2l0ZW1PcHRpb25zKCk7cmVuZGVyRGF5cygpO3NlYXJjaC52YWx1ZT0nJztyZW5kZXIoKTtyZW5kZXJQbGFucygpO3JlbmRlckxhc3RSZWFkaW5nKCk7aWYod2luZG93LnF1cmFuR29UYWIpd2luZG93LnF1cmFuR29UYWIoJ3N1cmFocycpOzwvc2NyaXB0Pgo8c3R5bGUgaWQ9InF1cmFuLWZpbmFsLXBvbGlzaCI+Ci5heWFoLW51bS5vcm5hdGUtbnVtYmVye3dpZHRoOjM4cHg7aGVpZ2h0OjM4cHg7bWFyZ2luOjAgNnB4O2JvcmRlcjowIWltcG9ydGFudDtiYWNrZ3JvdW5kOnRyYW5zcGFyZW50IWltcG9ydGFudDtib3gtc2hhZG93Om5vbmUhaW1wb3J0YW50O2NvbG9yOiM5YTZkMmYhaW1wb3J0YW50O2ZvbnQ6NzAwIDIwcHggQW1pcmksc2VyaWYhaW1wb3J0YW50O3Bvc2l0aW9uOnJlbGF0aXZlO3ZlcnRpY2FsLWFsaWduOm1pZGRsZX0uYXlhaC1udW0ub3JuYXRlLW51bWJlcjpiZWZvcmV7Y29udGVudDon250nO3Bvc2l0aW9uOmFic29sdXRlO2luc2V0OjA7ZGlzcGxheTpncmlkO3BsYWNlLWl0ZW1zOmNlbnRlcjtjb2xvcjojYjg4ODNmO2ZvbnQ6NzAwIDM4cHggQW1pcmksc2VyaWY7ei1pbmRleDowfS5heWFoLW51bS5vcm5hdGUtbnVtYmVyOmFmdGVye2NvbnRlbnQ6Jyd9LmF5YWgtbnVtLm9ybmF0ZS1udW1iZXJ7aXNvbGF0aW9uOmlzb2xhdGV9LmF5YWgtbnVtLm9ybmF0ZS1udW1iZXJ7Y29sb3I6IzgxNWIyOSFpbXBvcnRhbnR9LmF5YWgtbnVtLm9ybmF0ZS1udW1iZXI6OmZpcnN0LWxldHRlcntwb3NpdGlvbjpyZWxhdGl2ZX0uYXlhaC1udW0ub3JuYXRlLW51bWJlcntwYWRkaW5nLXRvcDoxcHh9LmF5YWgtbnVtLm9ybmF0ZS1udW1iZXJ7bGluZS1oZWlnaHQ6MzhweH0uYXlhaC1udW0ub3JuYXRlLW51bWJlcjpiZWZvcmV7cG9pbnRlci1ldmVudHM6bm9uZX0uanV6LWNhcmR7cGFkZGluZzoxMnB4IDEzcHh9Lmp1ei1jYXJkIC5qdXotc3VyYWhze2ZvbnQtc2l6ZToxMXB4fS5qdXotY2FyZCAuanV6LWRvbmV7d2lkdGg6MTAwJTtib3JkZXI6MXB4IHNvbGlkICNjZmU2ZGI7Ym9yZGVyLXJhZGl1czoxMHB4O2JhY2tncm91bmQ6I2Y1ZmJmODtjb2xvcjojNWI3YjcwO3BhZGRpbmc6OHB4IDdweDtmb250OjcwMCAxMHB4IFRhamF3YWx9Lmp1ei1jYXJkIC5qdXotZG9uZS5hY3RpdmV7YmFja2dyb3VuZDojZGZmNWU5O2NvbG9yOiMwZjgwNjU7Ym9yZGVyLWNvbG9yOiM4M2M5YTd9Lmp1ei1jYXJkIC5qdXotZG9uZS5hY3RpdmU6OmJlZm9yZXtjb250ZW50OifimIUgJztjb2xvcjojYzk5MjNkfUBtZWRpYShtYXgtd2lkdGg6NjUwcHgpey5zdXJhaC1pY29uc3tncmlkLXRlbXBsYXRlLWNvbHVtbnM6MWZyO2dhcDo3cHh9LnN1cmFoLW1pbml7bWluLWhlaWdodDo2MnB4fS5zdXJhaC1taW5pIHN0cm9uZ3tmb250LXNpemU6MTJweH0ubWluaS1hY3Rpb25zIGJ1dHRvbntmb250LXNpemU6OXB4O3BhZGRpbmc6NHB4IDZweH0uYXlhaC1udW0ub3JuYXRlLW51bWJlcnt3aWR0aDozNHB4O2hlaWdodDozNHB4O21hcmdpbjowIDRweH0uYXlhaC1udW0ub3JuYXRlLW51bWJlcjpiZWZvcmV7Zm9udC1zaXplOjM0cHh9LmF5YWgtbnVtLm9ybmF0ZS1udW1iZXJ7Zm9udC1zaXplOjE4cHg7bGluZS1oZWlnaHQ6MzRweH19Cjwvc3R5bGU+Cgo8c3R5bGUgaWQ9InF1cmFuLWxheW91dC1maXgiPgovKiDZhdi12K3ZgTog2LnZhNin2YXYp9iqINin2YTYotmK2KfYqiDZhdiy2K7YsdmB2KnYjCDZhdi5INio2YLYp9ihINix2YLZhSDYp9mE2KLZitipINmI2KfYttit2YvYpyDYr9in2K7ZhCDYp9mE2LnZhNin2YXYqSAqLwouYXlhaC1udW0ub3JuYXRlLW51bWJlcntkaXNwbGF5OmlubGluZS1ncmlkIWltcG9ydGFudDtwbGFjZS1pdGVtczpjZW50ZXIhaW1wb3J0YW50O3dpZHRoOjM5cHghaW1wb3J0YW50O2hlaWdodDozOXB4IWltcG9ydGFudDttYXJnaW46MCA1cHghaW1wb3J0YW50O2JvcmRlcjowIWltcG9ydGFudDtib3JkZXItcmFkaXVzOjUwJSFpbXBvcnRhbnQ7YmFja2dyb3VuZDp0cmFuc3BhcmVudCFpbXBvcnRhbnQ7Ym94LXNoYWRvdzpub25lIWltcG9ydGFudDtwb3NpdGlvbjpyZWxhdGl2ZSFpbXBvcnRhbnQ7dmVydGljYWwtYWxpZ246bWlkZGxlIWltcG9ydGFudDtjb2xvcjojOGY2ODJmIWltcG9ydGFudDtmb250OjcwMCAxOHB4IEFtaXJpLHNlcmlmIWltcG9ydGFudDtsaW5lLWhlaWdodDozOXB4IWltcG9ydGFudDtpc29sYXRpb246aXNvbGF0ZX0uYXlhaC1udW0ub3JuYXRlLW51bWJlcjpiZWZvcmV7Y29udGVudDon250nIWltcG9ydGFudDtwb3NpdGlvbjphYnNvbHV0ZSFpbXBvcnRhbnQ7aW5zZXQ6MCFpbXBvcnRhbnQ7ZGlzcGxheTpncmlkIWltcG9ydGFudDtwbGFjZS1pdGVtczpjZW50ZXIhaW1wb3J0YW50O2NvbG9yOiNjMDhjM2UhaW1wb3J0YW50O2ZvbnQ6NDAwIDM5cHggQW1pcmksc2VyaWYhaW1wb3J0YW50O3otaW5kZXg6LTEhaW1wb3J0YW50O3BvaW50ZXItZXZlbnRzOm5vbmUhaW1wb3J0YW50fS5heWFoLW51bS5vcm5hdGUtbnVtYmVyOmFmdGVye2NvbnRlbnQ6bm9uZSFpbXBvcnRhbnR9Ci8qINio2LfYp9mC2KfYqiDYp9mE2LPZiNixOiDZhdiz2KrYt9mK2YTYp9iqINi12LrZitix2Kkg2YjZhNmK2LPYqiDZhdix2KjYudin2KogKi8KLnN1cmFoLWljb25ze2dyaWQtdGVtcGxhdGUtY29sdW1uczpyZXBlYXQoYXV0by1maWxsLG1pbm1heCgyMDBweCwxZnIpKSFpbXBvcnRhbnR9LnN1cmFoLW1pbml7bWluLWhlaWdodDo2NnB4IWltcG9ydGFudDtib3JkZXItcmFkaXVzOjE0cHghaW1wb3J0YW50O3BhZGRpbmc6OHB4IDEwcHghaW1wb3J0YW50fS5zdXJhaC1taW5pIC5zdXJhaC1iYWRnZXt3aWR0aDoyOXB4IWltcG9ydGFudDtoZWlnaHQ6MjlweCFpbXBvcnRhbnQ7ZmxleC1iYXNpczoyOXB4IWltcG9ydGFudDtib3JkZXItcmFkaXVzOjlweCFpbXBvcnRhbnR9Lm1pbmktYWN0aW9ucyBidXR0b257Ym9yZGVyLXJhZGl1czo4cHghaW1wb3J0YW50O3BhZGRpbmc6NHB4IDdweCFpbXBvcnRhbnR9Ci8qINin2YTYo9is2LLYp9ihOiDYp9iz2YUg2KfZhNis2LLYoSArINij2LPZhdin2KEg2KfZhNiz2YjYsSArINiy2LEg2KfZhNil2YbZh9in2KEg2YHZgti3ICovCi5qdXotY2FyZHtkaXNwbGF5OmZsZXg7ZmxleC1kaXJlY3Rpb246Y29sdW1uO2dhcDo3cHh9Lmp1ei1jYXJkIHN0cm9uZ3tmb250LXNpemU6MTNweH0uanV6LWNhcmQgLmp1ei1zdXJhaHN7bWFyZ2luOjAhaW1wb3J0YW50O2xpbmUtaGVpZ2h0OjEuNzV9Lmp1ei1jYXJkIC5qdXotZG9uZXttYXJnaW4tdG9wOmF1dG99CkBtZWRpYShtYXgtd2lkdGg6NjUwcHgpey5zdXJhaC1pY29uc3tncmlkLXRlbXBsYXRlLWNvbHVtbnM6MWZyIWltcG9ydGFudH0uc3VyYWgtbWluaXttaW4taGVpZ2h0OjY0cHghaW1wb3J0YW50fS5heWFoLW51bS5vcm5hdGUtbnVtYmVye3dpZHRoOjM0cHghaW1wb3J0YW50O2hlaWdodDozNHB4IWltcG9ydGFudDttYXJnaW46MCAzcHghaW1wb3J0YW50O2ZvbnQtc2l6ZToxNnB4IWltcG9ydGFudDtsaW5lLWhlaWdodDozNHB4IWltcG9ydGFudH0uYXlhaC1udW0ub3JuYXRlLW51bWJlcjpiZWZvcmV7Zm9udC1zaXplOjM0cHghaW1wb3J0YW50fS5heWFoLXRleHR7bGluZS1oZWlnaHQ6Mi4zNSFpbXBvcnRhbnR9fQo8L3N0eWxlPgo8c3R5bGUgaWQ9Im11c2hhZi1heWFoLW1hcmtlci1maW5hbCI+Ci8qINi52YTYp9mF2Kkg2LHZgtmFINin2YTYotmK2Kk6INin2YTYsdmC2YUg2YHZiiDZgtmE2Kgg2KfZhNi52YTYp9mF2Kkg2KfZhNiy2K7YsdmB2YrYqSAqLwouYXlhaC1udW0ub3JuYXRlLW51bWJlcntkaXNwbGF5OmlubGluZS1ibG9jayFpbXBvcnRhbnQ7cG9zaXRpb246cmVsYXRpdmUhaW1wb3J0YW50O3dpZHRoOjQ0cHghaW1wb3J0YW50O2hlaWdodDo0NHB4IWltcG9ydGFudDttYXJnaW46MCA2cHghaW1wb3J0YW50O3BhZGRpbmc6MCFpbXBvcnRhbnQ7Ym9yZGVyOjAhaW1wb3J0YW50O2JvcmRlci1yYWRpdXM6MCFpbXBvcnRhbnQ7YmFja2dyb3VuZDp0cmFuc3BhcmVudCFpbXBvcnRhbnQ7Y29sb3I6dHJhbnNwYXJlbnQhaW1wb3J0YW50O2ZvbnQtc2l6ZTowIWltcG9ydGFudDtsaW5lLWhlaWdodDoxIWltcG9ydGFudDt2ZXJ0aWNhbC1hbGlnbjptaWRkbGUhaW1wb3J0YW50O292ZXJmbG93OnZpc2libGUhaW1wb3J0YW50O2lzb2xhdGlvbjppc29sYXRlIWltcG9ydGFudDt9Ci5heWFoLW51bS5vcm5hdGUtbnVtYmVyOjpiZWZvcmV7Y29udGVudDon250nIWltcG9ydGFudDtwb3NpdGlvbjphYnNvbHV0ZSFpbXBvcnRhbnQ7aW5zZXQ6MCFpbXBvcnRhbnQ7ZGlzcGxheTpmbGV4IWltcG9ydGFudDthbGlnbi1pdGVtczpjZW50ZXIhaW1wb3J0YW50O2p1c3RpZnktY29udGVudDpjZW50ZXIhaW1wb3J0YW50O2NvbG9yOiNhOTdiMzUhaW1wb3J0YW50O2ZvbnQtZmFtaWx5OkFtaXJpLCJUaW1lcyBOZXcgUm9tYW4iLHNlcmlmIWltcG9ydGFudDtmb250LXNpemU6NDRweCFpbXBvcnRhbnQ7Zm9udC13ZWlnaHQ6NDAwIWltcG9ydGFudDtsaW5lLWhlaWdodDoxIWltcG9ydGFudDt6LWluZGV4OjEhaW1wb3J0YW50O3BvaW50ZXItZXZlbnRzOm5vbmUhaW1wb3J0YW50O30KLmF5YWgtbnVtLm9ybmF0ZS1udW1iZXIgLmF5YWgtZGlnaXR7cG9zaXRpb246YWJzb2x1dGUhaW1wb3J0YW50O2luc2V0OjAhaW1wb3J0YW50O2Rpc3BsYXk6ZmxleCFpbXBvcnRhbnQ7YWxpZ24taXRlbXM6Y2VudGVyIWltcG9ydGFudDtqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyIWltcG9ydGFudDtjb2xvcjojNmY1MTI4IWltcG9ydGFudDtmb250LWZhbWlseTpBbWlyaSwiVGltZXMgTmV3IFJvbWFuIixzZXJpZiFpbXBvcnRhbnQ7Zm9udC1zaXplOjE3cHghaW1wb3J0YW50O2ZvbnQtd2VpZ2h0OjcwMCFpbXBvcnRhbnQ7bGluZS1oZWlnaHQ6MSFpbXBvcnRhbnQ7ei1pbmRleDoyIWltcG9ydGFudDt0cmFuc2Zvcm06dHJhbnNsYXRlWSgtMXB4KSFpbXBvcnRhbnQ7cG9pbnRlci1ldmVudHM6bm9uZSFpbXBvcnRhbnQ7fQpAbWVkaWEobWF4LXdpZHRoOjY1MHB4KXsuYXlhaC1udW0ub3JuYXRlLW51bWJlcnt3aWR0aDozNnB4IWltcG9ydGFudDtoZWlnaHQ6MzZweCFpbXBvcnRhbnQ7bWFyZ2luOjAgNHB4IWltcG9ydGFudH0uYXlhaC1udW0ub3JuYXRlLW51bWJlcjo6YmVmb3Jle2ZvbnQtc2l6ZTozNnB4IWltcG9ydGFudH0uYXlhaC1udW0ub3JuYXRlLW51bWJlciAuYXlhaC1kaWdpdHtmb250LXNpemU6MTRweCFpbXBvcnRhbnQ7fX0KPC9zdHlsZT4KCjxzdHlsZSBpZD0idjktcXVyYW4tbmF2aWdhdGlvbi1zdHlsZSI+Ci5yZWFkZXItaGVhZHtwb3NpdGlvbjpzdGlja3khaW1wb3J0YW50O3RvcDowIWltcG9ydGFudDt6LWluZGV4OjYwIWltcG9ydGFudDtwYWRkaW5nOjEwcHggMCFpbXBvcnRhbnQ7bWFyZ2luOjAgMCAxMnB4IWltcG9ydGFudDtiYWNrZ3JvdW5kOnJnYmEoMjQ3LDI1MSwyNDksLjk0KSFpbXBvcnRhbnQ7Ym9yZGVyLWJvdHRvbToxcHggc29saWQgI2Q5ZThkZiFpbXBvcnRhbnQ7YmFja2Ryb3AtZmlsdGVyOmJsdXIoMTRweCkhaW1wb3J0YW50Oy13ZWJraXQtYmFja2Ryb3AtZmlsdGVyOmJsdXIoMTRweCkhaW1wb3J0YW50fQoucmVhZGVyLWhlYWQgLmJhY2t7Ym94LXNoYWRvdzowIDZweCAxNnB4IHJnYmEoMzgsODcsNjgsLjEyKSFpbXBvcnRhbnR9Ci5xdXJhbi10YWJ7dG91Y2gtYWN0aW9uOm1hbmlwdWxhdGlvbiFpbXBvcnRhbnQ7LXdlYmtpdC10YXAtaGlnaGxpZ2h0LWNvbG9yOnRyYW5zcGFyZW50IWltcG9ydGFudH0KQG1lZGlhKG1heC13aWR0aDo2NTBweCl7LnJlYWRlci1oZWFke3BhZGRpbmc6OHB4IDAhaW1wb3J0YW50fS5yZWFkZXItaGVhZCAuYmFja3twYWRkaW5nOjhweCAxMXB4IWltcG9ydGFudH19Cjwvc3R5bGU+CjxzY3JpcHQgaWQ9InF1cmFuLWZpbmFsLWNvbnRyb2xsZXItdjgiPihmdW5jdGlvbigpeyd1c2Ugc3RyaWN0Jztjb25zdCBtYXA9e3N1cmFoczonc3VyYWhWaWV3JyxqdXo6J2p1elZpZXcnLGhpc3Rvcnk6J2hpc3RvcnlWaWV3JyxwbGFuczoncGxhbnNWaWV3J307ZnVuY3Rpb24gZ28odil7aWYoIW1hcFt2XSl2PSdzdXJhaHMnO2NvbnN0IHI9ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWRlcicpLGw9ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xpYnJhcnknKTtpZihyKXtyLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtyLnN0eWxlLmRpc3BsYXk9J25vbmUnfWlmKGwpbC5zdHlsZS5kaXNwbGF5PSdibG9jayc7T2JqZWN0LmtleXMobWFwKS5mb3JFYWNoKGs9Pntjb25zdCBlPWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKG1hcFtrXSk7aWYoZSl7ZS5oaWRkZW49ayE9PXY7ZS5zdHlsZS5kaXNwbGF5PWs9PT12PydibG9jayc6J25vbmUnfX0pO2RvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJy5xdXJhbi10YWJbZGF0YS12aWV3XScpLmZvckVhY2goYj0+Yi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLGIuZGF0YXNldC52aWV3PT09dikpO2lmKHY9PT0nc3VyYWhzJyYmdHlwZW9mIHJlbmRlcj09PSdmdW5jdGlvbicpcmVuZGVyKCk7aWYodj09PSdqdXonJiZ0eXBlb2YgcmVuZGVySnV6PT09J2Z1bmN0aW9uJylyZW5kZXJKdXooKTtpZih2PT09J2hpc3RvcnknJiZ0eXBlb2YgcmVuZGVySGlzdG9yeT09PSdmdW5jdGlvbicpcmVuZGVySGlzdG9yeSgpO2lmKHY9PT0ncGxhbnMnJiZ0eXBlb2YgcmVuZGVyUGxhbnM9PT0nZnVuY3Rpb24nKXJlbmRlclBsYW5zKCl9d2luZG93LnF1cmFuR29UYWJWOD1nbztbJ25hdlN1cmFocycsJ25hdkp1eicsJ25hdkhpc3RvcnknLCduYXZQbGFucyddLmZvckVhY2goaWQ9Pntjb25zdCBiPWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtpZighYilyZXR1cm47Y29uc3QgYz1iLmNsb25lTm9kZSh0cnVlKTtiLnJlcGxhY2VXaXRoKGMpO2MuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLGZ1bmN0aW9uKGUpe2UucHJldmVudERlZmF1bHQoKTtlLnN0b3BJbW1lZGlhdGVQcm9wYWdhdGlvbigpO2dvKGMuZGF0YXNldC52aWV3KX0sdHJ1ZSl9KTtnbygnc3VyYWhzJyk7Y29uc3QgZGF5cz1kb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGF5cycpO2lmKGRheXMmJnR5cGVvZiByZW5kZXJEYXlzPT09J2Z1bmN0aW9uJylyZW5kZXJEYXlzKCk7Y29uc3QgZW5kPWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFuRW5kJyk7Y29uc3Qgc3RhcnQ9ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYW5TdGFydCcpO2lmKHN0YXJ0JiZlbmQpc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2hhbmdlJyxmdW5jdGlvbigpe2lmKCFlbmQudmFsdWV8fGVuZC52YWx1ZTxzdGFydC52YWx1ZSllbmQudmFsdWU9c3RhcnQudmFsdWV9KTtjb25zdCBidG49ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NyZWF0ZVBsYW4nKTtpZihidG4pe2NvbnN0IGM9YnRuLmNsb25lTm9kZSh0cnVlKTtidG4ucmVwbGFjZVdpdGgoYyk7Yy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsZnVuY3Rpb24oZSl7ZS5wcmV2ZW50RGVmYXVsdCgpO2Uuc3RvcEltbWVkaWF0ZVByb3BhZ2F0aW9uKCk7Y3JlYXRlUGxhbigpfSx0cnVlKX1jb25zdCBob3N0PWRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFuc1ZpZXcnKTtpZihob3N0KWhvc3Quc3R5bGUuZGlzcGxheT0nbm9uZSc7fSkoKTs8L3NjcmlwdD4KPHN0eWxlIGlkPSJyZWFkZXItZml4ZWQtdG9wLWZpbmFsIj4KLnJlYWRlci1oZWFke3Bvc2l0aW9uOnN0aWNreSFpbXBvcnRhbnQ7dG9wOjAhaW1wb3J0YW50O3otaW5kZXg6OTk5OSFpbXBvcnRhbnQ7bWluLWhlaWdodDo1OHB4IWltcG9ydGFudDtwYWRkaW5nOjlweCAxMHB4IWltcG9ydGFudDttYXJnaW46MCAwIDEycHghaW1wb3J0YW50O2JhY2tncm91bmQ6cmdiYSgyNDcsMjUxLDI0OSwuOTYpIWltcG9ydGFudDtib3JkZXItYm90dG9tOjFweCBzb2xpZCAjZDllOGRmIWltcG9ydGFudDtib3gtc2hhZG93OjAgNXB4IDE2cHggcmdiYSgzOCw4Nyw2OCwuMTApIWltcG9ydGFudDtiYWNrZHJvcC1maWx0ZXI6Ymx1cigxMnB4KSFpbXBvcnRhbnQ7LXdlYmtpdC1iYWNrZHJvcC1maWx0ZXI6Ymx1cigxMnB4KSFpbXBvcnRhbnR9Ci5yZWFkZXItaGVhZCAuYmFja3twb3NpdGlvbjpyZWxhdGl2ZSFpbXBvcnRhbnQ7ei1pbmRleDoxMDAwMCFpbXBvcnRhbnQ7d2hpdGUtc3BhY2U6bm93cmFwIWltcG9ydGFudDtib3gtc2hhZG93OjAgM3B4IDlweCByZ2JhKDM4LDg3LDY4LC4xMCkhaW1wb3J0YW50fQoucmVhZGVyLXRpdGxle2ZvbnQtc2l6ZToxOHB4IWltcG9ydGFudH0ucmVhZGVyLW1ldGF7Zm9udC1zaXplOjEwcHghaW1wb3J0YW50fQpAbWVkaWEobWF4LXdpZHRoOjY1MHB4KXsucmVhZGVyLWhlYWR7dG9wOjAhaW1wb3J0YW50O3BhZGRpbmc6N3B4IDhweCFpbXBvcnRhbnQ7bWluLWhlaWdodDo1NHB4IWltcG9ydGFudH0ucmVhZGVyLWhlYWQgLmJhY2t7cGFkZGluZzo4cHggMTBweCFpbXBvcnRhbnQ7Zm9udC1zaXplOjExcHghaW1wb3J0YW50fS5yZWFkZXItdGl0bGV7Zm9udC1zaXplOjE2cHghaW1wb3J0YW50fX0KPC9zdHlsZT4KPHNjcmlwdCBpZD0icmVhZGVyLWZpeGVkLXRvcC1maW5hbC1qcyI+CihmdW5jdGlvbigpewogIGZ1bmN0aW9uIGxvY2tSZWFkZXJIZWFkKCl7CiAgICB2YXIgaD1kb2N1bWVudC5xdWVyeVNlbGVjdG9yKCcjcmVhZGVyIC5yZWFkZXItaGVhZCcpOwogICAgaWYoaCl7aC5zdHlsZS5wb3NpdGlvbj0nc3RpY2t5JztoLnN0eWxlLnRvcD0nMHB4JztoLnN0eWxlLnpJbmRleD0nOTk5OSd9CiAgfQogIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLGxvY2tSZWFkZXJIZWFkKTsKICBsb2NrUmVhZGVySGVhZCgpOwp9KSgpOwo8L3NjcmlwdD4KPHNjcmlwdD4oZnVuY3Rpb24oKXtmdW5jdGlvbiBmb3JtYXQodil7dHJ5e2lmKHdpbmRvdy5wYXJlbnQmJndpbmRvdy5wYXJlbnQuZm9ybWF0QXBwRGF0ZSlyZXR1cm4gd2luZG93LnBhcmVudC5mb3JtYXRBcHBEYXRlKHYpfWNhdGNoKGUpe31yZXR1cm4gJyd9ZnVuY3Rpb24gaW5zdGFsbChpbnB1dCl7aWYoaW5wdXQuZGF0YXNldC5hcHBEYXRlRGlzcGxheT09PScxJylyZXR1cm47Y29uc3QgY3M9Z2V0Q29tcHV0ZWRTdHlsZShpbnB1dCksd3JhcD1kb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyksbGFiZWw9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO2xhYmVsLmNsYXNzTmFtZT0nYXBwLWRhdGUtZGlzcGxheS10ZXh0Jzt3cmFwLnN0eWxlLmNzc1RleHQ9J3Bvc2l0aW9uOnJlbGF0aXZlO2Rpc3BsYXk6YmxvY2s7d2lkdGg6MTAwJTttaW4td2lkdGg6MDtib3gtc2l6aW5nOmJvcmRlci1ib3g7aGVpZ2h0OicrY3MuaGVpZ2h0Kyc7bWluLWhlaWdodDonK2NzLm1pbkhlaWdodCsnO3BhZGRpbmc6Jytjcy5wYWRkaW5nKyc7Ym9yZGVyOicrY3MuYm9yZGVyKyc7Ym9yZGVyLXJhZGl1czonK2NzLmJvcmRlclJhZGl1cysnO2JhY2tncm91bmQ6Jytjcy5iYWNrZ3JvdW5kKyc7Z3JpZC1jb2x1bW46Jytjcy5ncmlkQ29sdW1uKyc7Z3JpZC1yb3c6Jytjcy5ncmlkUm93Kyc7b3ZlcmZsb3c6aGlkZGVuJztsYWJlbC5zZXRBdHRyaWJ1dGUoJ2FyaWEtaGlkZGVuJywndHJ1ZScpO2xhYmVsLnN0eWxlLmNzc1RleHQ9J3Bvc2l0aW9uOmFic29sdXRlO2luc2V0OjA7ei1pbmRleDoxO2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7anVzdGlmeS1jb250ZW50OmNlbnRlcjtkaXJlY3Rpb246bHRyO3VuaWNvZGUtYmlkaTppc29sYXRlO3RleHQtYWxpZ246Y2VudGVyO3BvaW50ZXItZXZlbnRzOm5vbmU7Y29sb3I6Jytjcy5jb2xvcisnO2ZvbnQ6Jytjcy5mb250O2NvbnN0IHN5bmM9KCk9PmxhYmVsLnRleHRDb250ZW50PWZvcm1hdChpbnB1dC52YWx1ZSl8fCdERC9NTS9ZWVlZJztpbnB1dC5wYXJlbnROb2RlLmluc2VydEJlZm9yZSh3cmFwLGlucHV0KTt3cmFwLmFwcGVuZENoaWxkKGxhYmVsKTt3cmFwLmFwcGVuZENoaWxkKGlucHV0KTtpbnB1dC5zdHlsZS5jc3NUZXh0Kz0nO3Bvc2l0aW9uOmFic29sdXRlO2luc2V0OjA7ei1pbmRleDoyO3dpZHRoOjEwMCU7aGVpZ2h0OjEwMCU7b3BhY2l0eTowO2N1cnNvcjpwb2ludGVyO2JhY2tncm91bmQ6dHJhbnNwYXJlbnQ7Ym9yZGVyOjA7cGFkZGluZzowO2RpcmVjdGlvbjpsdHInO2lucHV0Lmxhbmc9J2VuLUdCJztpbnB1dC5kaXI9J2x0cic7aW5wdXQuZGF0YXNldC5hcHBEYXRlRGlzcGxheT0nMSc7aW5wdXQuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLHN5bmMpO2lucHV0LmFkZEV2ZW50TGlzdGVuZXIoJ2NoYW5nZScsc3luYyk7c3luYygpfWRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJ2lucHV0W3R5cGU9ZGF0ZV0nKS5mb3JFYWNoKGluc3RhbGwpfSkoKTs8L3NjcmlwdD48c3R5bGUgaWQ9InYxOC1xdXJhbi13aGl0ZSI+Cmh0bWwsYm9keXtiYWNrZ3JvdW5kOiNmZmYhaW1wb3J0YW50fQoucmVhZGVyLC5wYWdlc3tiYWNrZ3JvdW5kOiNmZmYhaW1wb3J0YW50fQoucGFnZS5tdXNoYWYtcGd7YmFja2dyb3VuZDojZmZmIWltcG9ydGFudDtib3JkZXI6MnB4IHNvbGlkICMxZjZiNGEhaW1wb3J0YW50O2JveC1zaGFkb3c6MCAwIDAgNHB4ICNmZmYsMCAwIDAgNS41cHggIzJlOGE2MCwwIDhweCAyMHB4IHJnYmEoMzAsNjAsNDUsLjE1KSFpbXBvcnRhbnQ7b3ZlcmZsb3c6dmlzaWJsZSFpbXBvcnRhbnQ7aGVpZ2h0OmF1dG8haW1wb3J0YW50O21heC1oZWlnaHQ6bm9uZSFpbXBvcnRhbnR9Ci5wYWdlLm11c2hhZi1wZzpiZWZvcmV7Ym9yZGVyLWNvbG9yOnJnYmEoMzEsMTA3LDc0LC4yNSkhaW1wb3J0YW50fQoucGFnZS5tdXNoYWYtcGcgLnBhZ2UtdG9we2JhY2tncm91bmQ6I2ZmZiFpbXBvcnRhbnQ7Ym9yZGVyLXRvcDoxLjVweCBzb2xpZCAjMWY2YjRhIWltcG9ydGFudDtib3JkZXItYm90dG9tOjEuNXB4IHNvbGlkICMxZjZiNGEhaW1wb3J0YW50O2NvbG9yOiMxNzQwMmUhaW1wb3J0YW50fQoucGFnZS5tdXNoYWYtcGcgLnBhZ2Utbm8gc3Bhbntib3JkZXItY29sb3I6IzFmNmI0YSFpbXBvcnRhbnQ7YmFja2dyb3VuZDojZmZmIWltcG9ydGFudH0KLnBhZ2UubXVzaGFmLXBnIC5oeiwucGFnZS5tdXNoYWYtcGcgLnNqe2NvbG9yOiMxZjZiNGEhaW1wb3J0YW50fQoucGFnZS1zZXB7Y29sb3I6IzFmNmI0YSFpbXBvcnRhbnR9Ci5wYWdlLm11c2hhZi1wZyAuYXlhaC10ZXh0e292ZXJmbG93OnZpc2libGUhaW1wb3J0YW50O2hlaWdodDphdXRvIWltcG9ydGFudDttYXgtaGVpZ2h0Om5vbmUhaW1wb3J0YW50O2Rpc3BsYXk6YmxvY2shaW1wb3J0YW50O2NvbG9yOiMxMDE3MTQhaW1wb3J0YW50O2xpbmUtaGVpZ2h0OjIuMyFpbXBvcnRhbnQ7cGFkZGluZy1ib3R0b206NnB4O3RleHQtYWxpZ246anVzdGlmeSFpbXBvcnRhbnQ7dGV4dC1hbGlnbi1sYXN0OmNlbnRlciFpbXBvcnRhbnQ7b3ZlcmZsb3ctd3JhcDpicmVhay13b3JkO3dvcmQtYnJlYWs6bm9ybWFsfQoucGFnZS5tdXNoYWYtcGcgLmF5YWh7ZGlzcGxheTppbmxpbmUhaW1wb3J0YW50fQoudm1re3Bvc2l0aW9uOnJlbGF0aXZlO2Rpc3BsYXk6aW5saW5lLWZsZXghaW1wb3J0YW50O2FsaWduLWl0ZW1zOmNlbnRlcjtqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyO3dpZHRoOjM0cHg7aGVpZ2h0OjM0cHg7bWFyZ2luOjAgNHB4O3ZlcnRpY2FsLWFsaWduOm1pZGRsZTtkaXJlY3Rpb246cnRsO2xpbmUtaGVpZ2h0OjE7ZmxleDpub25lfQoudm1rIHN2Z3twb3NpdGlvbjphYnNvbHV0ZTtpbnNldDowO3dpZHRoOjEwMCU7aGVpZ2h0OjEwMCU7ZGlzcGxheTpibG9ja30KLnZtayBie3Bvc2l0aW9uOnJlbGF0aXZlO3otaW5kZXg6MTtkaXNwbGF5OmJsb2NrO2ZvbnQ6NzAwIDE1cHgvMSAnQW1pcmkgUXVyYW4nLCdBbWlyaScsc2VyaWY7Y29sb3I6IzE0NDAyZTt0ZXh0LWFsaWduOmNlbnRlcjtwYWRkaW5nLXRvcDoycHg7dGV4dC1zaGFkb3c6bm9uZX0KQG1lZGlhKG1heC13aWR0aDo0NjBweCl7LnZta3t3aWR0aDozMnB4O2hlaWdodDozMnB4fS52bWsgYntmb250LXNpemU6MTRweH19Cjwvc3R5bGU+CjxzdHlsZSBpZD0idjE5LW1wLXdoaXRlIj4KLm1wLXBhZ2V7YmFja2dyb3VuZDojZmZmIWltcG9ydGFudDtib3JkZXItY29sb3I6IzFmNmI0YSFpbXBvcnRhbnQ7Ym94LXNoYWRvdzowIDAgMCA1cHggI2ZmZiwwIDAgMCA3cHggIzJlOGE2MCwwIDEwcHggMjJweCByZ2JhKDMwLDYwLDQ1LC4xNikhaW1wb3J0YW50fQoubXAtdG9we2JvcmRlci1ib3R0b206MS41cHggc29saWQgIzFmNmI0YSFpbXBvcnRhbnQ7Y29sb3I6IzE3NDAyZSFpbXBvcnRhbnR9Lm1wLXRvcCBie2NvbG9yOiMxZjZiNGEhaW1wb3J0YW50fQoubXAtc2Vne2NvbG9yOiMwMDAhaW1wb3J0YW50fQoubXAtc2VnLmhlYWR7YmFja2dyb3VuZDojZmZmIWltcG9ydGFudDtib3JkZXI6MS44cHggc29saWQgIzFmNmI0YSFpbXBvcnRhbnQ7Ym94LXNoYWRvdzppbnNldCAwIDAgMCAycHggI2ZmZixpbnNldCAwIDAgMCAzLjVweCAjMmU4YTYwIWltcG9ydGFudDtjb2xvcjojMTc0MDJlIWltcG9ydGFudH0KLm1wLW5vIHNwYW57YmFja2dyb3VuZDojZmZmIWltcG9ydGFudDtib3JkZXI6MS41cHggc29saWQgIzFmNmI0YSFpbXBvcnRhbnQ7Y29sb3I6IzE3NDAyZSFpbXBvcnRhbnR9Ci5tcC1ib2R5e292ZXJmbG93OnZpc2libGUhaW1wb3J0YW50fQoubXAtbntkaXNwbGF5OmlubGluZS1mbGV4IWltcG9ydGFudDthbGlnbi1pdGVtczpjZW50ZXI7anVzdGlmeS1jb250ZW50OmNlbnRlcjt3aWR0aDoxLjk1ZW0haW1wb3J0YW50O2hlaWdodDoxLjk1ZW0haW1wb3J0YW50O2xpbmUtaGVpZ2h0OjEhaW1wb3J0YW50O3ZlcnRpY2FsLWFsaWduOi0uNjJlbSFpbXBvcnRhbnQ7bWFyZ2luOjAgLjA4ZW0haW1wb3J0YW50O2ZvbnQtc2l6ZToxZW0haW1wb3J0YW50O2NvbG9yOiMxYzNmNWUhaW1wb3J0YW50fQoubXAtbiBpe2Rpc3BsYXk6YmxvY2shaW1wb3J0YW50O2ZvbnQtc3R5bGU6bm9ybWFsO2ZvbnQtc2l6ZTouOGVtIWltcG9ydGFudDtmb250LXdlaWdodDo3MDA7bGluZS1oZWlnaHQ6MSFpbXBvcnRhbnQ7cGFkZGluZzowIWltcG9ydGFudDtjb2xvcjojMWMzZjVlIWltcG9ydGFudDt0cmFuc2Zvcm06dHJhbnNsYXRlWSguMDRlbSl9Ci5tcC1uLmwzIGl7Zm9udC1zaXplOi41OGVtIWltcG9ydGFudH0KLm1wLW4ubDIgaXtmb250LXNpemU6LjdlbSFpbXBvcnRhbnR9Cjwvc3R5bGU+CjxzdHlsZSBpZD0idjIwLW1wLWJsdWUiPgpodG1sIGJvZHkgLm1wLXBhZ2UucGFnZXtiYWNrZ3JvdW5kOiNmZmYhaW1wb3J0YW50O2JvcmRlcjozcHggZG91YmxlICMyYjVmODYhaW1wb3J0YW50O2JveC1zaGFkb3c6MCAwIDAgNXB4ICNmZmYsMCAwIDAgN3B4ICMyYjVmODYsMCAxMHB4IDIycHggcmdiYSgyMCw1MCw4MCwuMTgpIWltcG9ydGFudDtib3JkZXItcmFkaXVzOjVweCFpbXBvcnRhbnR9Cmh0bWwsYm9keSwucmVhZGVyLCNwYWdlc3tiYWNrZ3JvdW5kOiNmZmYhaW1wb3J0YW50fQoubXAtcGFnZXtiYWNrZ3JvdW5kOiNmZmYhaW1wb3J0YW50O2JvcmRlcjozcHggZG91YmxlICMyYjVmODYhaW1wb3J0YW50O2JveC1zaGFkb3c6MCAwIDAgNXB4ICNmZmYsMCAwIDAgN3B4ICMyYjVmODYsMCAxMHB4IDIycHggcmdiYSgyMCw1MCw4MCwuMTgpIWltcG9ydGFudH0KLm1wLXBhZ2U6YmVmb3Jle2Rpc3BsYXk6bm9uZSFpbXBvcnRhbnR9Ci5tcC10b3B7Ym9yZGVyLWJvdHRvbToxLjZweCBzb2xpZCAjMmI1Zjg2IWltcG9ydGFudDtjb2xvcjojMWMzZjVlIWltcG9ydGFudDtmb250LXdlaWdodDo3MDB9Ci5tcC10b3AgYntjb2xvcjojMmI1Zjg2IWltcG9ydGFudH0KLm1wLXNlZywubXAtc2VnICp7Y29sb3I6IzAwMCFpbXBvcnRhbnR9Ci5tcC1zZWcudHh0e2ZvbnQtd2VpZ2h0OjQwMCFpbXBvcnRhbnR9Ci5tcC1zZWcuaGVhZHtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgxODBkZWcsI2Q2ZThmNSwjYTljY2U2IDU1JSwjZDZlOGY1KSFpbXBvcnRhbnQ7Ym9yZGVyOjJweCBzb2xpZCAjMmI1Zjg2IWltcG9ydGFudDtib3JkZXItcmFkaXVzOjhweCFpbXBvcnRhbnQ7Ym94LXNoYWRvdzppbnNldCAwIDAgMCAycHggI2ZmZixpbnNldCAwIDAgMCAzLjVweCAjNGQ4NmIwIWltcG9ydGFudDtjb2xvcjojMTAzMDRjIWltcG9ydGFudDtmb250LXdlaWdodDo3MDAhaW1wb3J0YW50O3Bvc2l0aW9uOnJlbGF0aXZlO2xldHRlci1zcGFjaW5nOjB9Ci5tcC1zZWcuaGVhZHtjb2xvcjojMTAzMDRjIWltcG9ydGFudH0KLm1wLXNlZy5oZWFkOmJlZm9yZSwubXAtc2VnLmhlYWQ6YWZ0ZXJ7Y29udGVudDonJztwb3NpdGlvbjphYnNvbHV0ZTt0b3A6NTAlO3dpZHRoOjEuNWVtO2hlaWdodDoxLjVlbTttYXJnaW4tdG9wOi0uNzVlbTtib3JkZXItcmFkaXVzOjUwJTtiYWNrZ3JvdW5kOnJhZGlhbC1ncmFkaWVudChjaXJjbGUsI2ZmZiAwIDI4JSwjNGQ4NmIwIDMwJSA0MCUsI2ZmZiA0MiUgNTUlLCMyYjVmODYgNTclIDY4JSx0cmFuc3BhcmVudCA3MCUpfQoubXAtc2VnLmhlYWQ6YmVmb3Jle3JpZ2h0Oi42ZW19Lm1wLXNlZy5oZWFkOmFmdGVye2xlZnQ6LjZlbX0KLm1wLXNlZy5ic217Zm9udC13ZWlnaHQ6NzAwfQoubXAtbm8gc3BhbntiYWNrZ3JvdW5kOiNmZmYhaW1wb3J0YW50O2JvcmRlcjoxLjZweCBzb2xpZCAjMmI1Zjg2IWltcG9ydGFudDtjb2xvcjojMWMzZjVlIWltcG9ydGFudH0KLm1wLW57Y29sb3I6IzFjM2Y1ZSFpbXBvcnRhbnR9Lm1wLW4gaXtjb2xvcjojMWMzZjVlIWltcG9ydGFudH0KPC9zdHlsZT4KPC9ib2R5PjwvaHRtbD4KPHN0eWxlPi8qINiq2LnYr9mK2YTYp9iqINin2YTZhdi12K3ZgSDYp9mE2YbZh9in2KbZitipINi52YTZiSDYp9mE2YXZhNmBINin2YTZhdix2YHZgiAqLy5iYXNtYWxhe2Rpc3BsYXk6YmxvY2s7dGV4dC1hbGlnbjpjZW50ZXI7bWFyZ2luOjEwcHggYXV0byAyNXB4O2ZvbnQtc2l6ZTpjbGFtcCgzMHB4LDR2dyw0M3B4KTtmb250LWZhbWlseTpBbWlyaSxzZXJpZjtjb2xvcjojMTc0YjNifS5heWFoLW51bS5vcm5hdGUtbnVtYmVye2Rpc3BsYXk6aW5saW5lLWdyaWQ7cGxhY2UtaXRlbXM6Y2VudGVyO3dpZHRoOjQ0cHg7aGVpZ2h0OjQ0cHg7bWFyZ2luOjAgOXB4O2JvcmRlcjoycHggc29saWQgI2M5OWI0ZDtib3JkZXItcmFkaXVzOjUwJTtjb2xvcjojOTg2ZDJlO2JhY2tncm91bmQ6I2ZmZmFmMDtmb250OjcwMCAyNHB4IEFtaXJpO3ZlcnRpY2FsLWFsaWduOm1pZGRsZTtwb3NpdGlvbjpyZWxhdGl2ZTtib3gtc2hhZG93Omluc2V0IDAgMCAwIDNweCAjZmZmYWYwLDAgMCAwIDFweCAjZWFkMzlifS5heWFoLW51bS5vcm5hdGUtbnVtYmVyOmJlZm9yZSwuYXlhaC1udW0ub3JuYXRlLW51bWJlcjphZnRlcntwb3NpdGlvbjphYnNvbHV0ZTtjb2xvcjojYzk5YjRkO2ZvbnQ6MTRweCBBbWlyaTtsaW5lLWhlaWdodDoxfS5heWFoLW51bS5vcm5hdGUtbnVtYmVyOmJlZm9yZXtjb250ZW50Oifbnic7cmlnaHQ6LTE2cHh9LmF5YWgtbnVtLm9ybmF0ZS1udW1iZXI6YWZ0ZXJ7Y29udGVudDon254nO2xlZnQ6LTE2cHh9Lmp1ei1jYXJkIC5qdXotc3VyYWhze2Rpc3BsYXk6YmxvY2s7Y29sb3I6IzVmODE3NDtsaW5lLWhlaWdodDoxLjg7bWFyZ2luOjdweCAwIDlweH0uanV6LWNhcmQgYnV0dG9ue2JvcmRlcjowO2JvcmRlci1yYWRpdXM6OHB4O2JhY2tncm91bmQ6I2U1ZjVlYztjb2xvcjojMGY4MDY1O2ZvbnQ6NzAwIDEwcHggVGFqYXdhbDtwYWRkaW5nOjZweCA4cHg7Y3Vyc29yOnBvaW50ZXJ9QG1lZGlhKG1heC13aWR0aDo2NTBweCl7LmF5YWgtbnVtLm9ybmF0ZS1udW1iZXJ7d2lkdGg6MzZweDtoZWlnaHQ6MzZweDtmb250LXNpemU6MTlweDttYXJnaW46MCA2cHh9LmF5YWgtbnVtLm9ybmF0ZS1udW1iZXI6YmVmb3JlLC5heWFoLW51bS5vcm5hdGUtbnVtYmVyOmFmdGVye2ZvbnQtc2l6ZToxMXB4fS5heWFoLW51bS5vcm5hdGUtbnVtYmVyOmJlZm9yZXtyaWdodDotMTJweH0uYXlhaC1udW0ub3JuYXRlLW51bWJlcjphZnRlcntsZWZ0Oi0xMnB4fX08L3N0eWxlPgoKPHN0eWxlIGlkPSJ2ZXJpZmllZC11c2VyLWZpeGVzLTIiPgovKiDYo9ix2YLYp9mFINin2YTYotmK2KfYqjog2KfZhNix2YLZhSDYr9in2K7ZhCDYp9mE2LnZhNin2YXYqSDZhtmB2LPZh9inICovCi5heWFoLW51bS5vcm5hdGUtbnVtYmVye2Rpc3BsYXk6aW5saW5lLWdyaWQhaW1wb3J0YW50O3BsYWNlLWl0ZW1zOmNlbnRlciFpbXBvcnRhbnQ7d2lkdGg6NDJweCFpbXBvcnRhbnQ7aGVpZ2h0OjQycHghaW1wb3J0YW50O21hcmdpbjowIDZweCFpbXBvcnRhbnQ7cGFkZGluZzowIWltcG9ydGFudDtib3JkZXI6MCFpbXBvcnRhbnQ7Ym9yZGVyLXJhZGl1czowIWltcG9ydGFudDtiYWNrZ3JvdW5kOnRyYW5zcGFyZW50IWltcG9ydGFudDtwb3NpdGlvbjpyZWxhdGl2ZSFpbXBvcnRhbnQ7dmVydGljYWwtYWxpZ246bWlkZGxlIWltcG9ydGFudDtpc29sYXRpb246aXNvbGF0ZSFpbXBvcnRhbnQ7bGluZS1oZWlnaHQ6MSFpbXBvcnRhbnQ7Y29sb3I6IzdkNWIyYSFpbXBvcnRhbnQ7Zm9udC1mYW1pbHk6QW1pcmksc2VyaWYhaW1wb3J0YW50O2ZvbnQtd2VpZ2h0OjcwMCFpbXBvcnRhbnQ7Zm9udC1zaXplOjE5cHghaW1wb3J0YW50O292ZXJmbG93OnZpc2libGUhaW1wb3J0YW50fQouYXlhaC1udW0ub3JuYXRlLW51bWJlcjpiZWZvcmV7Y29udGVudDon250nIWltcG9ydGFudDtwb3NpdGlvbjphYnNvbHV0ZSFpbXBvcnRhbnQ7aW5zZXQ6MCFpbXBvcnRhbnQ7ZGlzcGxheTpncmlkIWltcG9ydGFudDtwbGFjZS1pdGVtczpjZW50ZXIhaW1wb3J0YW50O2NvbG9yOiNiODg5M2YhaW1wb3J0YW50O2ZvbnQtZmFtaWx5OkFtaXJpLHNlcmlmIWltcG9ydGFudDtmb250LXNpemU6NDJweCFpbXBvcnRhbnQ7Zm9udC13ZWlnaHQ6NDAwIWltcG9ydGFudDtsaW5lLWhlaWdodDoxIWltcG9ydGFudDt6LWluZGV4OjEhaW1wb3J0YW50O3BvaW50ZXItZXZlbnRzOm5vbmUhaW1wb3J0YW50fQouYXlhaC1udW0ub3JuYXRlLW51bWJlciAuYXlhaC1kaWdpdHtwb3NpdGlvbjpyZWxhdGl2ZSFpbXBvcnRhbnQ7ei1pbmRleDoyIWltcG9ydGFudDtkaXNwbGF5OmJsb2NrIWltcG9ydGFudDtjb2xvcjojN2Q1YjJhIWltcG9ydGFudDtmb250LWZhbWlseTpBbWlyaSxzZXJpZiFpbXBvcnRhbnQ7Zm9udC1zaXplOjE4cHghaW1wb3J0YW50O2ZvbnQtd2VpZ2h0OjcwMCFpbXBvcnRhbnQ7bGluZS1oZWlnaHQ6NDJweCFpbXBvcnRhbnQ7dGV4dC1hbGlnbjpjZW50ZXIhaW1wb3J0YW50O21hcmdpbjowIWltcG9ydGFudDtwYWRkaW5nOjAhaW1wb3J0YW50fQojbGlicmFyeXtkaXNwbGF5OmJsb2NrfQoucmVhZGVye2Rpc3BsYXk6bm9uZX0KLnJlYWRlci5vcGVue2Rpc3BsYXk6YmxvY2shaW1wb3J0YW50fQpAbWVkaWEobWF4LXdpZHRoOjY1MHB4KXsuYXlhaC1udW0ub3JuYXRlLW51bWJlcnt3aWR0aDozNnB4IWltcG9ydGFudDtoZWlnaHQ6MzZweCFpbXBvcnRhbnQ7bWFyZ2luOjAgNHB4IWltcG9ydGFudH0uYXlhaC1udW0ub3JuYXRlLW51bWJlcjpiZWZvcmV7Zm9udC1zaXplOjM2cHghaW1wb3J0YW50fS5heWFoLW51bS5vcm5hdGUtbnVtYmVyIC5heWFoLWRpZ2l0e2ZvbnQtc2l6ZToxNXB4IWltcG9ydGFudDtsaW5lLWhlaWdodDozNnB4IWltcG9ydGFudH19Cjwvc3R5bGU+CgoKPHN0eWxlIGlkPSJ2MTEtcXVyYW4tbmF2LWhhcmQtZml4Ij4KLnF1cmFuLXRhYnMgLnF1cmFuLXRhYntwb2ludGVyLWV2ZW50czphdXRvIWltcG9ydGFudDtjdXJzb3I6cG9pbnRlciFpbXBvcnRhbnQ7dG91Y2gtYWN0aW9uOm1hbmlwdWxhdGlvbiFpbXBvcnRhbnQ7cG9zaXRpb246cmVsYXRpdmUhaW1wb3J0YW50O3otaW5kZXg6MjAhaW1wb3J0YW50fQojc3VyYWhWaWV3W2hpZGRlbl0sI2p1elZpZXdbaGlkZGVuXSwjaGlzdG9yeVZpZXdbaGlkZGVuXSwjcGxhbnNWaWV3W2hpZGRlbl17ZGlzcGxheTpub25lIWltcG9ydGFudH0KPC9zdHlsZT4KPGxpbmsgcmVsPSJwcmVjb25uZWN0IiBocmVmPSJodHRwczovL2ZvbnRzLmdvb2dsZWFwaXMuY29tIj48bGluayByZWw9InByZWNvbm5lY3QiIGhyZWY9Imh0dHBzOi8vZm9udHMuZ3N0YXRpYy5jb20iIGNyb3Nzb3JpZ2luPjxsaW5rIGhyZWY9Imh0dHBzOi8vZm9udHMuZ29vZ2xlYXBpcy5jb20vY3NzMj9mYW1pbHk9QW1pcmk6d2dodEA0MDA7NzAwJmZhbWlseT1UYWphd2FsOndnaHRANDAwOzUwMDs3MDA7ODAwJmRpc3BsYXk9c3dhcCIgcmVsPSJzdHlsZXNoZWV0Ij48c3R5bGU+Cjpyb290ey0tYmc6I2VkZjRmMTstLXBhcGVyOiNmZmZkZjc7LS1pbms6IzI0M2MzNzstLW11dGVkOiM3MTg3ODA7LS10ZWFsOiMxNzg1NmQ7LS1nb2xkOiNjOTkyM2Q7LS1saW5lOiNkOWU4ZGY7LS1zaGFkb3c6MCAyMHB4IDQ1cHggcmdiYSgzOCw4Nyw2OCwuMTQpfSp7Ym94LXNpemluZzpib3JkZXItYm94fWh0bWwsYm9keXttYXJnaW46MDttaW4taGVpZ2h0OjEwMCU7YmFja2dyb3VuZDpyYWRpYWwtZ3JhZGllbnQoY2lyY2xlIGF0IDEwJSAwJSwjZmZmIDAgMTQlLHRyYW5zcGFyZW50IDM4JSksbGluZWFyLWdyYWRpZW50KDE0NWRlZywjZjdmYmY5LHZhcigtLWJnKSk7Y29sb3I6dmFyKC0taW5rKTtmb250LWZhbWlseTpUYWphd2FsLEFyaWFsLHNhbnMtc2VyaWZ9YnV0dG9uLGlucHV0e2ZvbnQ6aW5oZXJpdH1idXR0b257Y3Vyc29yOnBvaW50ZXJ9LmFwcHt3aWR0aDptaW4oMTA2MHB4LDEwMCUpO21hcmdpbjphdXRvO3BhZGRpbmc6MThweCAxNHB4IDcwcHh9LnRvcHtwb3NpdGlvbjpzdGlja3k7dG9wOjA7ei1pbmRleDo1O2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7anVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47Z2FwOjEycHg7cGFkZGluZzoxM3B4IDE2cHg7bWFyZ2luLWJvdHRvbToxNXB4O2JvcmRlcjoxcHggc29saWQgI2ZmZjtib3JkZXItcmFkaXVzOjIwcHg7YmFja2dyb3VuZDpyZ2JhKDI1NSwyNTUsMjU1LC43OCk7YmFja2Ryb3AtZmlsdGVyOmJsdXIoMTZweCk7Ym94LXNoYWRvdzp2YXIoLS1zaGFkb3cpfS5icmFuZHtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDoxMHB4fS5icmFuZC1pY29ue2Rpc3BsYXk6Z3JpZDtwbGFjZS1pdGVtczpjZW50ZXI7d2lkdGg6NDNweDtoZWlnaHQ6NDNweDtib3JkZXItcmFkaXVzOjE0cHg7YmFja2dyb3VuZDpsaW5lYXItZ3JhZGllbnQoMTQ1ZGVnLCNlOGY4ZWYsIzhlZDZiYyk7Zm9udC1zaXplOjIzcHh9aDF7Zm9udC1zaXplOjE4cHg7bWFyZ2luOjA7Zm9udC13ZWlnaHQ6ODAwfS5zdWJ7bWFyZ2luOjJweCAwIDA7Y29sb3I6dmFyKC0tbXV0ZWQpO2ZvbnQtc2l6ZToxMXB4fS50b29sc3tkaXNwbGF5OmZsZXg7Z2FwOjdweDthbGlnbi1pdGVtczpjZW50ZXJ9LnRvb2wtYnRue2JvcmRlcjoxcHggc29saWQgdmFyKC0tbGluZSk7Ym9yZGVyLXJhZGl1czoxMnB4O2JhY2tncm91bmQ6I2ZmZjtjb2xvcjp2YXIoLS1pbmspO3BhZGRpbmc6OHB4IDEwcHg7Zm9udC13ZWlnaHQ6NzAwO2ZvbnQtc2l6ZToxMnB4fS50b29sLWJ0bjpob3Zlcntib3JkZXItY29sb3I6dmFyKC0tdGVhbCk7Y29sb3I6dmFyKC0tdGVhbCl9LnBhbmVse3BhZGRpbmc6MTZweDtib3JkZXI6MXB4IHNvbGlkIHJnYmEoMjU1LDI1NSwyNTUsLjkpO2JvcmRlci1yYWRpdXM6MjJweDtiYWNrZ3JvdW5kOnJnYmEoMjU1LDI1NSwyNTUsLjcpO2JveC1zaGFkb3c6dmFyKC0tc2hhZG93KTttYXJnaW4tYm90dG9tOjE0cHh9LnNlYXJjaHt3aWR0aDoxMDAlO3BhZGRpbmc6MTJweCAxNHB4O2JvcmRlcjoxcHggc29saWQgdmFyKC0tbGluZSk7Ym9yZGVyLXJhZGl1czoxM3B4O2JhY2tncm91bmQ6I2ZmZjtjb2xvcjp2YXIoLS1pbmspO291dGxpbmU6MH0uc2VhcmNoOmZvY3Vze2JvcmRlci1jb2xvcjp2YXIoLS10ZWFsKTtib3gtc2hhZG93OjAgMCAwIDNweCByZ2JhKDIzLDEzMywxMDksLjEyKX0uc3VyYWgtbGlzdHtkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOnJlcGVhdChhdXRvLWZpbGwsbWlubWF4KDIwMHB4LDFmcikpO2dhcDo5cHg7bWFyZ2luLXRvcDoxMnB4fS5zdXJhaHtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDoxMHB4O3dpZHRoOjEwMCU7cGFkZGluZzoxMXB4IDEycHg7Ym9yZGVyOjFweCBzb2xpZCAjZTNlZWU4O2JvcmRlci1yYWRpdXM6MTRweDtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgxNDVkZWcsI2ZmZiwjZjRmYWY3KTt0ZXh0LWFsaWduOnJpZ2h0O2NvbG9yOnZhcigtLWluayl9LnN1cmFoOmhvdmVye3RyYW5zZm9ybTp0cmFuc2xhdGVZKC0xcHgpO2JvcmRlci1jb2xvcjojOGRjZGI1fS5udW17ZGlzcGxheTpncmlkO3BsYWNlLWl0ZW1zOmNlbnRlcjt3aWR0aDozMXB4O2hlaWdodDozMXB4O2ZsZXg6MCAwIDMxcHg7Ym9yZGVyLXJhZGl1czo1MCU7YmFja2dyb3VuZDojZTRmNGVjO2NvbG9yOnZhcigtLXRlYWwpO2ZvbnQtd2VpZ2h0OjgwMDtmb250LXNpemU6MTJweH0uc3VyYWggc3Ryb25ne2Rpc3BsYXk6YmxvY2s7Zm9udC1zaXplOjE0cHh9LnN1cmFoIHNtYWxse2Rpc3BsYXk6YmxvY2s7Y29sb3I6dmFyKC0tbXV0ZWQpO2ZvbnQtc2l6ZToxMHB4O21hcmdpbi10b3A6MnB4fS5yZWFkZXJ7ZGlzcGxheTpub25lfS5yZWFkZXIub3BlbntkaXNwbGF5OmJsb2NrfS5yZWFkZXItaGVhZHtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2dhcDoxMnB4O21hcmdpbi1ib3R0b206MTJweH0ucmVhZGVyLXRpdGxle2ZvbnQtc2l6ZToxOXB4O21hcmdpbjowfS5yZWFkZXItbWV0YXtjb2xvcjp2YXIoLS1tdXRlZCk7Zm9udC1zaXplOjExcHg7bWFyZ2luLXRvcDozcHh9LmJhY2t7Ym9yZGVyOjFweCBzb2xpZCB2YXIoLS1saW5lKTtib3JkZXItcmFkaXVzOjEycHg7YmFja2dyb3VuZDojZmZmO3BhZGRpbmc6OXB4IDEycHg7Y29sb3I6dmFyKC0tdGVhbCk7Zm9udC13ZWlnaHQ6ODAwfS5wYWdlc3tkaXNwbGF5OmdyaWQ7Z2FwOjMwcHh9LnBhZ2V7cGFkZGluZzoyOHB4IGNsYW1wKDE4cHgsNXZ3LDYycHgpIDM0cHg7Ym9yZGVyOjFweCBzb2xpZCAjZWFkZmNhO2JvcmRlci1yYWRpdXM6NXB4O2JhY2tncm91bmQ6dmFyKC0tcGFwZXIpO2JveC1zaGFkb3c6MCAxMnB4IDI4cHggcmdiYSg5Nyw3NSwzNiwuMTIpO3Bvc2l0aW9uOnJlbGF0aXZlfS5wYWdlOmJlZm9yZXtjb250ZW50OicnO3Bvc2l0aW9uOmFic29sdXRlO2luc2V0OjlweDtib3JkZXI6MXB4IHNvbGlkIHJnYmEoMjAxLDE0Niw2MSwuMjQpO3BvaW50ZXItZXZlbnRzOm5vbmV9LnBhZ2UtdG9we2Rpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjthbGlnbi1pdGVtczpjZW50ZXI7Y29sb3I6IzlhNzc0Mjtmb250LXNpemU6MTFweDtib3JkZXItYm90dG9tOjFweCBzb2xpZCAjZTlkY2MzO3BhZGRpbmctYm90dG9tOjEwcHg7bWFyZ2luLWJvdHRvbToyMHB4fS5zdXJhaC1oZWFkaW5ne3RleHQtYWxpZ246Y2VudGVyO21hcmdpbjoycHggMCAxOHB4fS5zdXJhaC1oZWFkaW5nIGgye2ZvbnQtZmFtaWx5OkFtaXJpLHNlcmlmO2ZvbnQtc2l6ZTozMHB4O21hcmdpbjowO2NvbG9yOiMxNzNmMzR9LnN1cmFoLWhlYWRpbmcgcHtmb250LWZhbWlseTpBbWlyaSxzZXJpZjtjb2xvcjojOTg3MzNhO2ZvbnQtc2l6ZToxNnB4O21hcmdpbjoycHggMH0uYmFzbWFsYXtmb250LWZhbWlseTpBbWlyaSxzZXJpZjt0ZXh0LWFsaWduOmNlbnRlcjtmb250LXNpemU6MzBweDtmb250LXdlaWdodDo3MDA7Y29sb3I6IzE3M2YzNDtwYWRkaW5nOjEwcHggMCAyMnB4O2xldHRlci1zcGFjaW5nOi4ycHh9LmF5YWgtdGV4dHtmb250LWZhbWlseTpBbWlyaSxzZXJpZjtmb250LXNpemU6Y2xhbXAoMjdweCwzLjJ2dywzN3B4KTtmb250LXdlaWdodDo3MDA7bGluZS1oZWlnaHQ6Mi4zNTt0ZXh0LWFsaWduOmp1c3RpZnk7Y29sb3I6IzE0MmYyYTt3b3JkLXNwYWNpbmc6NXB4O3RleHQtc2hhZG93OjAgLjJweCAwICMxNDJmMmF9LmF5YWh7ZGlzcGxheTppbmxpbmV9LmF5YWgtbnVte2Rpc3BsYXk6aW5saW5lLWdyaWQ7cGxhY2UtaXRlbXM6Y2VudGVyO3dpZHRoOjMycHg7aGVpZ2h0OjMycHg7bWFyZ2luOjAgN3B4O2NvbG9yOiM4ZDY5MzY7Ym9yZGVyOjFweCBzb2xpZCAjY2JhOTZkO2JvcmRlci1yYWRpdXM6NTAlO2ZvbnQtZmFtaWx5OkFtaXJpLHNlcmlmO2ZvbnQtc2l6ZToxOXB4O3ZlcnRpY2FsLWFsaWduOm1pZGRsZTtiYWNrZ3JvdW5kOiNmZmZhZjB9LnBhZ2Utc2Vwe2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjE0cHg7anVzdGlmeS1jb250ZW50OmNlbnRlcjtjb2xvcjojYjY4NzNlO2ZvbnQtZmFtaWx5OkFtaXJpLHNlcmlmO2ZvbnQtc2l6ZToyNXB4fS5wYWdlLXNlcDpiZWZvcmUsLnBhZ2Utc2VwOmFmdGVye2NvbnRlbnQ6Jyc7aGVpZ2h0OjFweDtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCg5MGRlZyx0cmFuc3BhcmVudCwjZDZiNzdkLHRyYW5zcGFyZW50KTtmbGV4OjF9LmxvYWRpbmcsLmVtcHR5e3BhZGRpbmc6MzVweDt0ZXh0LWFsaWduOmNlbnRlcjtjb2xvcjp2YXIoLS1tdXRlZCl9LmhpbnR7Y29sb3I6dmFyKC0tbXV0ZWQpO2ZvbnQtc2l6ZToxMXB4O21hcmdpbjo5cHggMCAwfUBtZWRpYShtYXgtd2lkdGg6NjUwcHgpey5hcHB7cGFkZGluZzoxMHB4IDhweCA0NXB4fS50b3B7YWxpZ24taXRlbXM6ZmxleC1zdGFydDtwYWRkaW5nOjExcHh9LnRvb2xze2ZsZXgtd3JhcDp3cmFwO2p1c3RpZnktY29udGVudDpmbGV4LWVuZH0udG9vbC1idG57cGFkZGluZzo3cHggOHB4O2ZvbnQtc2l6ZToxMXB4fS5zdXJhaC1saXN0e2dyaWQtdGVtcGxhdGUtY29sdW1uczoxZnIgMWZyO2dhcDo3cHh9LnN1cmFoe3BhZGRpbmc6OXB4IDdweDtnYXA6N3B4fS5zdXJhaCBzdHJvbmd7Zm9udC1zaXplOjEycHh9LnN1cmFoIHNtYWxse2ZvbnQtc2l6ZTo5cHh9Lm51bXt3aWR0aDoyN3B4O2hlaWdodDoyN3B4O2ZsZXgtYmFzaXM6MjdweDtmb250LXNpemU6MTFweH0ucGFnZXtwYWRkaW5nOjIycHggMTVweCAyN3B4fS5wYWdlOmJlZm9yZXtpbnNldDo2cHh9LmF5YWgtdGV4dHtmb250LXNpemU6MjVweDtsaW5lLWhlaWdodDoyLjQ1O3dvcmQtc3BhY2luZzoycHh9LmJhc21hbGF7Zm9udC1zaXplOjI1cHg7cGFkZGluZy1ib3R0b206MThweH0uc3VyYWgtaGVhZGluZyBoMntmb250LXNpemU6MjZweH0uYXlhaC1udW17d2lkdGg6MjhweDtoZWlnaHQ6MjhweDtmb250LXNpemU6MTZweDttYXJnaW46MCA0cHh9fQo8c3R5bGU+LnF1cmFuLWNvdmVye2Rpc3BsYXk6Z3JpZDtncmlkLXRlbXBsYXRlLWNvbHVtbnM6MTQwcHggMWZyO2dhcDoxNnB4O2FsaWduLWl0ZW1zOmNlbnRlcjttYXJnaW4tYm90dG9tOjE0cHg7cGFkZGluZzoxNXB4O2JvcmRlci1yYWRpdXM6MjJweDtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgxMzVkZWcsIzE2NWM0YywjMmE5YjdiIDU1JSwjZDNhYjYxKTtjb2xvcjojZmZmfS5jb3Zlci1hcnR7bWluLWhlaWdodDoxMzVweDtib3JkZXItcmFkaXVzOjE1cHg7ZGlzcGxheTpncmlkO3BsYWNlLWl0ZW1zOmNlbnRlcjtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgxNDVkZWcsIzBkNDYzYywjMTAzNTJlKTtib3JkZXI6MnB4IHNvbGlkICNkM2FiNjE7Zm9udC1zaXplOjU4cHh9LmNvdmVyLWNvcHkgaDJ7Zm9udC1mYW1pbHk6QW1pcmksc2VyaWY7Zm9udC1zaXplOjMwcHg7bWFyZ2luOjB9LmNvdmVyLWNvcHkgcHttYXJnaW46NXB4IDA7bGluZS1oZWlnaHQ6MS44O2ZvbnQtc2l6ZToxM3B4fS5jb3Zlci1jb3B5IHNtYWxse2Rpc3BsYXk6aW5saW5lLWJsb2NrO21hcmdpbi10b3A6OHB4O3BhZGRpbmc6NXB4IDlweDtib3JkZXItcmFkaXVzOjk5cHg7YmFja2dyb3VuZDojZmZmZmZmMmJ9LnF1cmFuLXRhYnN7ZGlzcGxheTpmbGV4O2dhcDo3cHg7bWFyZ2luLWJvdHRvbToxMnB4O3BhZGRpbmc6NXB4O2JvcmRlcjoxcHggc29saWQgdmFyKC0tbGluZSk7Ym9yZGVyLXJhZGl1czoxNXB4O2JhY2tncm91bmQ6I2ZmZmZmZmI4fS5xdXJhbi10YWJ7ZmxleDoxO2JvcmRlcjowO2JvcmRlci1yYWRpdXM6MTFweDtiYWNrZ3JvdW5kOnRyYW5zcGFyZW50O2NvbG9yOnZhcigtLW11dGVkKTtwYWRkaW5nOjEwcHggN3B4O2ZvbnQtd2VpZ2h0OjgwMH0ucXVyYW4tdGFiLmFjdGl2ZXtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgxMzVkZWcsIzM4Yjg5NSwjNGE5YmQ3KTtjb2xvcjojZmZmfS52aWV3LW5vdGV7cGFkZGluZzoxMXB4IDEzcHg7bWFyZ2luLWJvdHRvbToxMnB4O2JvcmRlci1yYWRpdXM6MTNweDtiYWNrZ3JvdW5kOiNmMGZhZjU7Y29sb3I6IzRmNzE2Nztmb250LXNpemU6MTJweH0ucXVyYW4tcm93e2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjZweH0ucXVyYW4tb3BlbntmbGV4OjE7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6OHB4O3RleHQtYWxpZ246cmlnaHQ7Ym9yZGVyOjA7YmFja2dyb3VuZDp0cmFuc3BhcmVudDtjb2xvcjp2YXIoLS1pbmspO3BhZGRpbmc6NXB4fS5xdXJhbi1hY3Rpb257Ym9yZGVyOjFweCBzb2xpZCB2YXIoLS1saW5lKTtib3JkZXItcmFkaXVzOjlweDtiYWNrZ3JvdW5kOiNmN2ZjZjk7Y29sb3I6IzZlOGI4MDtwYWRkaW5nOjdweCA2cHg7Zm9udC1zaXplOjExcHh9LnF1cmFuLWFjdGlvbi5hY3RpdmV7YmFja2dyb3VuZDojZGZmNWU5O2NvbG9yOiMxMTgwNWY7Ym9yZGVyLWNvbG9yOiM4MGM5YWF9Lmp1ei1ncmlkLC5oaXN0b3J5LWdyaWR7ZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczpyZXBlYXQoYXV0by1maWxsLG1pbm1heCgxNTBweCwxZnIpKTtnYXA6OHB4fS5qdXotY2FyZCwuaGlzdG9yeS1jYXJke2JvcmRlcjoxcHggc29saWQgI2UwZWVlNztib3JkZXItcmFkaXVzOjEzcHg7YmFja2dyb3VuZDojZmZmO3BhZGRpbmc6MTJweDtjb2xvcjp2YXIoLS1pbmspfS5qdXotY2FyZCBzdHJvbmcsLmhpc3RvcnktY2FyZCBzdHJvbmd7ZGlzcGxheTpibG9jaztjb2xvcjp2YXIoLS10ZWFsKX0uanV6LWNhcmQgc21hbGwsLmhpc3RvcnktY2FyZCBzbWFsbHtjb2xvcjp2YXIoLS1tdXRlZCk7Zm9udC1zaXplOjEwcHh9Lmhpc3RvcnktY2FyZHtkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47Z2FwOjhweDthbGlnbi1pdGVtczpjZW50ZXJ9Lmhpc3RvcnktY2FyZCBidXR0b257Ym9yZGVyOjFweCBzb2xpZCB2YXIoLS1saW5lKTtiYWNrZ3JvdW5kOiNmN2ZjZjk7Y29sb3I6dmFyKC0tdGVhbCk7Ym9yZGVyLXJhZGl1czo5cHg7cGFkZGluZzo2cHh9QG1lZGlhKG1heC13aWR0aDo2NTBweCl7LnF1cmFuLWNvdmVye2dyaWQtdGVtcGxhdGUtY29sdW1uczo4NXB4IDFmcjtwYWRkaW5nOjEwcHh9LmNvdmVyLWFydHttaW4taGVpZ2h0OjEwMHB4O2ZvbnQtc2l6ZTo0MnB4fS5jb3Zlci1jb3B5IGgye2ZvbnQtc2l6ZToyM3B4fS5jb3Zlci1jb3B5IHB7Zm9udC1zaXplOjExcHh9LnF1cmFuLXRhYntmb250LXNpemU6MTFweH0ucXVyYW4tYWN0aW9ue3BhZGRpbmc6NnB4IDRweDtmb250LXNpemU6MTBweH19PC9zdHlsZT48c3R5bGUgaWQ9InBsYW4tc3R5bGUiPi5zdXJhaC1pY29uc3tkaXNwbGF5OmdyaWQ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOnJlcGVhdChhdXRvLWZpbGwsbWlubWF4KDE4NXB4LDFmcikpO2dhcDo4cHg7bWFyZ2luLXRvcDoxMnB4fS5zdXJhaC1taW5pe21pbi13aWR0aDowO2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjhweDtwYWRkaW5nOjhweCA5cHg7Ym9yZGVyOjFweCBzb2xpZCAjZGVlZWU2O2JvcmRlci1yYWRpdXM6MTRweDtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgxNDVkZWcsI2ZmZmZmZiwjZjJmYWY2KTt0ZXh0LWFsaWduOnJpZ2h0O21pbi1oZWlnaHQ6NjRweDtib3gtc2hhZG93OjAgNHB4IDEycHggcmdiYSgzOCw4Nyw2OCwuMDYpfS5zdXJhaC1taW5pIC5zdXJhaC1iYWRnZXtkaXNwbGF5OmdyaWQ7cGxhY2UtaXRlbXM6Y2VudGVyO3dpZHRoOjMwcHg7aGVpZ2h0OjMwcHg7ZmxleDowIDAgMzBweDttYXJnaW46MDtib3JkZXItcmFkaXVzOjEwcHg7YmFja2dyb3VuZDpsaW5lYXItZ3JhZGllbnQoMTQ1ZGVnLCNlNmY3ZWYsI2Q1ZWZlNCk7Y29sb3I6IzE1N2M1ZTtmb250LXNpemU6MTFweDtmb250LXdlaWdodDo4MDB9LnN1cmFoLW1pbmkgLnN1cmFoLWluZm97bWluLXdpZHRoOjA7ZmxleDoxfS5zdXJhaC1taW5pIHN0cm9uZ3tkaXNwbGF5OmJsb2NrO3doaXRlLXNwYWNlOm5vd3JhcDtvdmVyZmxvdzpoaWRkZW47dGV4dC1vdmVyZmxvdzplbGxpcHNpcztmb250LXNpemU6MTJweH0uc3VyYWgtbWluaSBzbWFsbHtkaXNwbGF5OmJsb2NrO2NvbG9yOnZhcigtLW11dGVkKTtmb250LXNpemU6OXB4O21hcmdpbjoycHggMCAwfS5taW5pLWFjdGlvbnN7ZGlzcGxheTpmbGV4O2dhcDozcHg7anVzdGlmeS1jb250ZW50OmZsZXgtc3RhcnQ7ZmxleC13cmFwOndyYXB9Lm1pbmktYWN0aW9ucyBidXR0b257Ym9yZGVyOjFweCBzb2xpZCB2YXIoLS1saW5lKTtib3JkZXItcmFkaXVzOjhweDtiYWNrZ3JvdW5kOiNmOGZjZmE7Y29sb3I6IzZhODg3YztwYWRkaW5nOjRweCA2cHg7Zm9udC1zaXplOjlweDt3aGl0ZS1zcGFjZTpub3dyYXB9Lm1pbmktYWN0aW9ucyBidXR0b24uYWN0aXZle2JhY2tncm91bmQ6I2Q5ZjNlNTtjb2xvcjojMTA3YzViO2JvcmRlci1jb2xvcjojODNjOWE3fS5wbGFuLXBhbmVse21hcmdpbi10b3A6MTRweDtwYWRkaW5nOjE1cHg7Ym9yZGVyOjFweCBzb2xpZCAjZGNlY2U0O2JvcmRlci1yYWRpdXM6MThweDtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgxNDVkZWcsI2ZmZmZmZmQ5LCNlZmZhZjUpfS5wbGFuLWhlYWR7ZGlzcGxheTpmbGV4O2p1c3RpZnktY29udGVudDpzcGFjZS1iZXR3ZWVuO2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6OHB4O21hcmdpbi1ib3R0b206MTFweH0ucGxhbi1oZWFkIGgye21hcmdpbjowO2ZvbnQtc2l6ZToxNnB4O2NvbG9yOiMxOTZiNTR9LnBsYW4taGVhZCBzcGFue2ZvbnQtc2l6ZToyMnB4fS5wbGFuLWZvcm17ZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczoxZnIgMWZyIDFmcjtnYXA6OXB4O2FsaWduLWl0ZW1zOmVuZH0ucGxhbi1maWVsZCBsYWJlbHtkaXNwbGF5OmJsb2NrO2NvbG9yOnZhcigtLW11dGVkKTtmb250LXNpemU6MTFweDttYXJnaW4tYm90dG9tOjVweH0ucGxhbi1maWVsZCBpbnB1dCwucGxhbi1maWVsZCBzZWxlY3R7d2lkdGg6MTAwJTtwYWRkaW5nOjlweDtib3JkZXI6MXB4IHNvbGlkIHZhcigtLWxpbmUpO2JvcmRlci1yYWRpdXM6MTBweDtiYWNrZ3JvdW5kOiNmZmY7Y29sb3I6dmFyKC0taW5rKX0uZGF5cy10aXRsZXttYXJnaW46MTJweCAwIDZweDtjb2xvcjp2YXIoLS1tdXRlZCk7Zm9udC1zaXplOjExcHh9LmRheXN7ZGlzcGxheTpmbGV4O2ZsZXgtd3JhcDp3cmFwO2dhcDo1cHh9LmRheXtkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDo0cHg7cGFkZGluZzo2cHggOHB4O2JvcmRlcjoxcHggc29saWQgdmFyKC0tbGluZSk7Ym9yZGVyLXJhZGl1czo5cHg7YmFja2dyb3VuZDojZmZmO2NvbG9yOiM1NTc2NmI7Zm9udC1zaXplOjEwcHh9LmRheSBpbnB1dHthY2NlbnQtY29sb3I6IzFiOWM3NX0uY3JlYXRlLXBsYW57bWFyZ2luLXRvcDoxMXB4O2JvcmRlcjowO2JvcmRlci1yYWRpdXM6MTBweDtwYWRkaW5nOjEwcHggMTRweDtjb2xvcjojZmZmO2JhY2tncm91bmQ6bGluZWFyLWdyYWRpZW50KDEzNWRlZywjMjRhYTdkLCM0YzliZDcpO2ZvbnQtd2VpZ2h0OjgwMH0ucGxhbi1saXN0e2Rpc3BsYXk6Z3JpZDtnYXA6OHB4O21hcmdpbi10b3A6MTJweH0ucGxhbi1jYXJke3BhZGRpbmc6MTFweDtib3JkZXItcmFkaXVzOjEycHg7YmFja2dyb3VuZDojZmZmO2JvcmRlcjoxcHggc29saWQgI2RlZWVlNn0ucGxhbi1jYXJkIGgze21hcmdpbjowIDAgNnB4O2NvbG9yOiMxOTZiNTQ7Zm9udC1zaXplOjEzcHh9LnBsYW4tY2FyZCBwe21hcmdpbjozcHggMDtjb2xvcjp2YXIoLS1tdXRlZCk7Zm9udC1zaXplOjEwcHh9LnBsYW4tdGFibGV7ZGlzcGxheTpncmlkO2dhcDo1cHg7bWFyZ2luLXRvcDo4cHh9LnBsYW4tcm93e2Rpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjtnYXA6OHB4O3BhZGRpbmc6NnB4IDhweDtib3JkZXItcmFkaXVzOjhweDtiYWNrZ3JvdW5kOiNmM2ZhZjY7Zm9udC1zaXplOjEwcHh9LnBsYW4tcm93LmRvbmV7YmFja2dyb3VuZDojZGZmNWU4O2NvbG9yOiMxNjczNTF9LmRlbGV0ZS1wbGFue2Zsb2F0OmxlZnQ7Ym9yZGVyOjA7Ym9yZGVyLXJhZGl1czo3cHg7YmFja2dyb3VuZDojZmZmMGYwO2NvbG9yOiNiODVhNWE7cGFkZGluZzo0cHggN3B4O2ZvbnQtc2l6ZToxMHB4fUBtZWRpYShtYXgtd2lkdGg6NzAwcHgpey5zdXJhaC1pY29uc3tncmlkLXRlbXBsYXRlLWNvbHVtbnM6cmVwZWF0KDMsMWZyKTtnYXA6NXB4fS5wbGFuLWZvcm17Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOjFmciAxZnJ9LnBsYW4tZm9ybSAucGxhbi1maWVsZDpsYXN0LWNoaWxke2dyaWQtY29sdW1uOjEvLTF9fUBtZWRpYShtYXgtd2lkdGg6NDMwcHgpey5zdXJhaC1pY29uc3tncmlkLXRlbXBsYXRlLWNvbHVtbnM6cmVwZWF0KDMsMWZyKX0ubWluaS1hY3Rpb25zIGJ1dHRvbntmb250LXNpemU6OHB4O3BhZGRpbmc6NHB4IDNweH0ucGxhbi1mb3Jte2dyaWQtdGVtcGxhdGUtY29sdW1uczoxZnJ9fSA8L3N0eWxlPjwvc3R5bGU+PHN0eWxlPgovKiDYqtit2K/Zitir2KfYqiDYp9mE2KXYtdiv2KfYsSDYp9mE2KzYr9mK2K8gKi8KLmFwcHt3aWR0aDptaW4oNDYwcHgsMTAwJSk7cGFkZGluZzo4cHggN3B4IDM0cHh9Ci50b3B7cGFkZGluZzoxMHB4IDEycHg7Ym9yZGVyLXJhZGl1czoxNnB4O21hcmdpbi1ib3R0b206MTBweH0KLnBhbmVse3BhZGRpbmc6MTFweDtib3JkZXItcmFkaXVzOjE3cHg7bWFyZ2luLWJvdHRvbToxMHB4fQoucXVyYW4tY292ZXJ7Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOjgwcHggMWZyO3BhZGRpbmc6OXB4O2dhcDoxMHB4O2JvcmRlci1yYWRpdXM6MTdweH0KLmNvdmVyLWFydHttaW4taGVpZ2h0Ojg1cHg7Zm9udC1zaXplOjM4cHh9Ci5jb3Zlci1jb3B5IGgye2ZvbnQtc2l6ZToyMnB4fS5jb3Zlci1jb3B5IHB7Zm9udC1zaXplOjEwcHg7bGluZS1oZWlnaHQ6MS41NX0uY292ZXItY29weSBzbWFsbHtmb250LXNpemU6OXB4O21hcmdpbi10b3A6NHB4fQoucXVyYW4tdGFic3ttYXJnaW4tYm90dG9tOjlweH0ucXVyYW4tdGFie3BhZGRpbmc6OHB4IDVweDtmb250LXNpemU6MTBweH0KLnN1cmFoLWljb25ze2dyaWQtdGVtcGxhdGUtY29sdW1uczpyZXBlYXQoMiwxZnIpO2dhcDo1cHh9Ci5zdXJhaC1taW5pe3BhZGRpbmc6N3B4IDVweDtib3JkZXItcmFkaXVzOjEwcHh9Ci5wYWdle3BhZGRpbmc6MjJweCAxNXB4IDI2cHh9LnBhZ2Vze2dhcDoxOHB4fQovKiDYp9iz2YUg2KfZhNiz2YjYsdipINir2YUg2KfZhNio2LPZhdmE2KkgKi8KLnN1cmFoLWhlYWRpbmd7bWFyZ2luLWJvdHRvbTozcHh9LmJhc21hbGF7cGFkZGluZzo1cHggMCAxOHB4O21hcmdpbjowIGF1dG99Ci8qINii2K7YsSDZgtix2KfYodipICovCi5jb250aW51ZS1yZWFkaW5ne2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7anVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47Z2FwOjhweDttYXJnaW46OXB4IDA7cGFkZGluZzo5cHggMTBweDtib3JkZXI6MXB4IHNvbGlkIHZhcigtLWxpbmUpO2JvcmRlci1yYWRpdXM6MTJweDtiYWNrZ3JvdW5kOiNmNWZiZjg7Y29sb3I6dmFyKC0taW5rKTtmb250LXNpemU6MTFweH0KLmNvbnRpbnVlLXJlYWRpbmcgYnV0dG9ue2JvcmRlcjowO2JvcmRlci1yYWRpdXM6OXB4O3BhZGRpbmc6NnB4IDlweDtiYWNrZ3JvdW5kOiMxNzg1NmQ7Y29sb3I6I2ZmZjtmb250LXdlaWdodDo4MDA7Zm9udC1zaXplOjEwcHh9Ci8qINiu2LfYtyDYp9mE2K3Zgdi4ICovCi5wbGFuLWZvcm17Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOjFmciAxZnI7Z2FwOjdweH0ucGxhbi1mb3JtIC5wbGFuLWZpZWxkOmxhc3QtY2hpbGR7Z3JpZC1jb2x1bW46MS8tMX0KLnBsYW4tcGFuZWx7cGFkZGluZzoxMXB4O2JvcmRlci1yYWRpdXM6MTVweH0uY3JlYXRlLXBsYW57d2lkdGg6MTAwJTtwYWRkaW5nOjlweH0KQG1lZGlhKG1heC13aWR0aDo0MzBweCl7LmFwcHt3aWR0aDptaW4oNDYwcHgsMTAwJSk7cGFkZGluZzo2cHggNXB4IDMwcHh9LnN1cmFoLWljb25ze2dyaWQtdGVtcGxhdGUtY29sdW1uczpyZXBlYXQoMiwxZnIpfS5heWFoLXRleHR7Zm9udC1zaXplOjI0cHg7bGluZS1oZWlnaHQ6Mi4zNX0ucGFnZXtwYWRkaW5nOjE4cHggMTJweCAyMnB4fS5iYXNtYWxhe2ZvbnQtc2l6ZToyNHB4fX0KPC9zdHlsZT48c3R5bGUgaWQ9ImZpbmFsLXF1cmFuLWZpeGVzIj4uc3VyYWgtaGVhZGluZ3tkaXNwbGF5OmZsZXg7ZmxleC1kaXJlY3Rpb246Y29sdW1uO2FsaWduLWl0ZW1zOmNlbnRlcn0uc3VyYWgtaGVhZGluZyBoMnttYXJnaW46MCAwIDJweH0uYmFzbWFsYXtkaXNwbGF5OmJsb2NrIWltcG9ydGFudDttYXJnaW46MCFpbXBvcnRhbnQ7cGFkZGluZzowIDAgMTRweCFpbXBvcnRhbnQ7Zm9udC1zaXplOmNsYW1wKDI4cHgsNHZ3LDM4cHgpIWltcG9ydGFudDtmb250LWZhbWlseTpBbWlyaSxzZXJpZiFpbXBvcnRhbnR9LnBsYW4taXRlbXMtZmllbGQgc2VsZWN0e21pbi1oZWlnaHQ6MTEwcHg7bGluZS1oZWlnaHQ6MS44fS5wbGFuLWl0ZW1zLWZpZWxkIHNtYWxse2ZvbnQtc2l6ZTo5cHg7Y29sb3I6dmFyKC0tbXV0ZWQpfS5wbGFuLXJvd3thbGlnbi1pdGVtczpjZW50ZXJ9LnBsYW4tY2hlY2t7Ym9yZGVyOjFweCBzb2xpZCB2YXIoLS1saW5lKTtiYWNrZ3JvdW5kOiNmZmY7Ym9yZGVyLXJhZGl1czo3cHg7bWluLXdpZHRoOjI0cHg7cGFkZGluZzozcHggNXB4O2NvbG9yOiM3ODk0OGE7Zm9udC1zaXplOjEwcHh9LnBsYW4tY2hlY2suYWN0aXZle2JhY2tncm91bmQ6I2RmZjVlODtjb2xvcjojMTY3MzUxO2JvcmRlci1jb2xvcjojOGNjOWFhfS5heWFoLW51bS5vcm5hdGUtbnVtYmVye2JvcmRlcjowIWltcG9ydGFudDtiYWNrZ3JvdW5kOnRyYW5zcGFyZW50IWltcG9ydGFudDtib3gtc2hhZG93Om5vbmUhaW1wb3J0YW50O3dpZHRoOmF1dG8haW1wb3J0YW50O2hlaWdodDphdXRvIWltcG9ydGFudDttYXJnaW46MCA3cHghaW1wb3J0YW50O2Rpc3BsYXk6aW5saW5lLWJsb2NrIWltcG9ydGFudDt2ZXJ0aWNhbC1hbGlnbjptaWRkbGUhaW1wb3J0YW50O2NvbG9yOiM4ZjZiMzIhaW1wb3J0YW50O2ZvbnQ6NzAwIDI0cHggQW1pcmkhaW1wb3J0YW50O3Bvc2l0aW9uOnJlbGF0aXZlIWltcG9ydGFudH0uYXlhaC1udW0ub3JuYXRlLW51bWJlcjpiZWZvcmUsLmF5YWgtbnVtLm9ybmF0ZS1udW1iZXI6YWZ0ZXJ7ZGlzcGxheTpub25lIWltcG9ydGFudH0uYXlhaC1udW0ub3JuYXRlLW51bWJlciAuYXlhaC1kaWdpdDpiZWZvcmV7Y29udGVudDon250nO21hcmdpbi1sZWZ0OjJweH0ucmVhZGVye21heC13aWR0aDoxMDAlfS5wYWdle21heC13aWR0aDoxMDAlfUBtZWRpYShtYXgtd2lkdGg6NDYwcHgpey5hcHB7d2lkdGg6bWluKDQ2MHB4LDEwMCUpfS5heWFoLW51bS5vcm5hdGUtbnVtYmVye2ZvbnQtc2l6ZToxOXB4IWltcG9ydGFudDttYXJnaW46MCA0cHghaW1wb3J0YW50fS5iYXNtYWxhe2ZvbnQtc2l6ZToyNHB4IWltcG9ydGFudDtwYWRkaW5nLWJvdHRvbToxMXB4IWltcG9ydGFudH0ucGxhbi1pdGVtcy1maWVsZCBzZWxlY3R7bWluLWhlaWdodDo5NXB4fX08L3N0eWxlPjxzdHlsZSBpZD0idmVyaWZpZWQtcXVyYW4tZml4ZXMiPgovKiDYp9mE2YHZh9ix2LM6INil2LjZh9in2LEg2KzZhdmK2Lkg2KfZhNiz2YjYsSDYudmG2K8g2YHYqtitINin2YTYqNix2YbYp9mF2KwgKi8KI3N1cmFoVmlld3tkaXNwbGF5OmJsb2NrIWltcG9ydGFudH0KLyog2LnZhtmI2KfZhiDYp9mE2LPZiNix2Kkg2KvZhSDYp9mE2KjYs9mF2YTYqSDZhdio2KfYtNix2Kkg2KrYrdiq2YcgKi8KLnN1cmFoLWhlYWRpbmd7ZGlzcGxheTpmbGV4IWltcG9ydGFudDtmbGV4LWRpcmVjdGlvbjpjb2x1bW4haW1wb3J0YW50O2FsaWduLWl0ZW1zOmNlbnRlciFpbXBvcnRhbnQ7dGV4dC1hbGlnbjpjZW50ZXIhaW1wb3J0YW50O21hcmdpbjoycHggMCAxNHB4IWltcG9ydGFudH0KLnN1cmFoLWhlYWRpbmcgaDJ7b3JkZXI6MSFpbXBvcnRhbnQ7bWFyZ2luOjAgMCAzcHghaW1wb3J0YW50fQouc3VyYWgtaGVhZGluZyAuYmFzbWFsYXtvcmRlcjoyIWltcG9ydGFudDtkaXNwbGF5OmJsb2NrIWltcG9ydGFudDttYXJnaW46MCFpbXBvcnRhbnQ7cGFkZGluZzowIDAgMTZweCFpbXBvcnRhbnR9Ci8qINi52YTYp9mF2Kkg2KfZhNii2YrYqTog2KfZhNix2YLZhSDYr9in2K7ZhCDYp9mE2LnZhNin2YXYqSDZiNmE2YrYsyDYrtin2LHYrNmH2KcgKi8KLmF5YWgtbnVtLm9ybmF0ZS1udW1iZXJ7ZGlzcGxheTppbmxpbmUtZ3JpZCFpbXBvcnRhbnQ7cGxhY2UtaXRlbXM6Y2VudGVyIWltcG9ydGFudDt3aWR0aDo0M3B4IWltcG9ydGFudDtoZWlnaHQ6NDNweCFpbXBvcnRhbnQ7bWFyZ2luOjAgNnB4IWltcG9ydGFudDtwYWRkaW5nOjAhaW1wb3J0YW50O2JvcmRlcjowIWltcG9ydGFudDtib3JkZXItcmFkaXVzOjAhaW1wb3J0YW50O2JhY2tncm91bmQ6dHJhbnNwYXJlbnQhaW1wb3J0YW50O2JveC1zaGFkb3c6bm9uZSFpbXBvcnRhbnQ7cG9zaXRpb246cmVsYXRpdmUhaW1wb3J0YW50O3ZlcnRpY2FsLWFsaWduOm1pZGRsZSFpbXBvcnRhbnQ7Y29sb3I6IzhmNjgyZiFpbXBvcnRhbnQ7Zm9udDo3MDAgMjBweCBBbWlyaSxzZXJpZiFpbXBvcnRhbnQ7bGluZS1oZWlnaHQ6MSFpbXBvcnRhbnQ7aXNvbGF0aW9uOmlzb2xhdGUhaW1wb3J0YW50fQouYXlhaC1udW0ub3JuYXRlLW51bWJlcjpiZWZvcmV7Y29udGVudDon250nIWltcG9ydGFudDtwb3NpdGlvbjphYnNvbHV0ZSFpbXBvcnRhbnQ7aW5zZXQ6MCFpbXBvcnRhbnQ7ZGlzcGxheTpncmlkIWltcG9ydGFudDtwbGFjZS1pdGVtczpjZW50ZXIhaW1wb3J0YW50O2NvbG9yOiNiOTg5NDAhaW1wb3J0YW50O2ZvbnQ6NDAwIDQzcHggQW1pcmksc2VyaWYhaW1wb3J0YW50O2xpbmUtaGVpZ2h0OjEhaW1wb3J0YW50O3otaW5kZXg6MCFpbXBvcnRhbnQ7cG9pbnRlci1ldmVudHM6bm9uZSFpbXBvcnRhbnR9Ci5heWFoLW51bS5vcm5hdGUtbnVtYmVyOmFmdGVye2NvbnRlbnQ6bm9uZSFpbXBvcnRhbnQ7ZGlzcGxheTpub25lIWltcG9ydGFudH0KLmF5YWgtbnVtLm9ybmF0ZS1udW1iZXIgLmF5YWgtZGlnaXR7cG9zaXRpb246cmVsYXRpdmUhaW1wb3J0YW50O3otaW5kZXg6MiFpbXBvcnRhbnQ7ZGlzcGxheTpibG9jayFpbXBvcnRhbnQ7Y29sb3I6IzdmNWQyYyFpbXBvcnRhbnQ7Zm9udDo3MDAgMTlweCBBbWlyaSxzZXJpZiFpbXBvcnRhbnQ7bGluZS1oZWlnaHQ6NDNweCFpbXBvcnRhbnQ7dGV4dC1hbGlnbjpjZW50ZXIhaW1wb3J0YW50O3RyYW5zZm9ybTp0cmFuc2xhdGVZKC0xcHgpIWltcG9ydGFudH0KQG1lZGlhKG1heC13aWR0aDo0NjBweCl7LmF5YWgtbnVtLm9ybmF0ZS1udW1iZXJ7d2lkdGg6MzdweCFpbXBvcnRhbnQ7aGVpZ2h0OjM3cHghaW1wb3J0YW50O21hcmdpbjowIDRweCFpbXBvcnRhbnR9LmF5YWgtbnVtLm9ybmF0ZS1udW1iZXI6YmVmb3Jle2ZvbnQtc2l6ZTozN3B4IWltcG9ydGFudH0uYXlhaC1udW0ub3JuYXRlLW51bWJlciAuYXlhaC1kaWdpdHtmb250LXNpemU6MTZweCFpbXBvcnRhbnQ7bGluZS1oZWlnaHQ6MzdweCFpbXBvcnRhbnR9fQo8L3N0eWxlPjxzdHlsZSBpZD0iZXhhY3QtbXVzaGFmLW1hcmtlci1mb250Ij4KQGZvbnQtZmFjZXtmb250LWZhbWlseTonVXRobWFuaWNIYWZzJztzcmM6dXJsKCdodHRwczovL3ZlcnNlcy5xdXJhbi5mb3VuZGF0aW9uL2ZvbnRzL3F1cmFuL2hhZnMvdXRobWFuaWNfaGFmcy9VdGhtYW5pY0hhZnMxVmVyMTgud29mZjInKSBmb3JtYXQoJ3dvZmYyJyksdXJsKCdodHRwczovL3ZlcnNlcy5xdXJhbi5mb3VuZGF0aW9uL2ZvbnRzL3F1cmFuL2hhZnMvdXRobWFuaWNfaGFmcy9VdGhtYW5pY0hhZnMxVmVyMTgudHRmJykgZm9ybWF0KCd0cnVldHlwZScpO2ZvbnQtZGlzcGxheTpzd2FwfQovKiDYudmE2KfZhdipINin2YTYotmK2Kkg2KPZgtix2Kgg2YTYudmE2KfZhdipINin2YTZhdi12K3ZgTog2LLYrtix2YHYqSDZgdi52YTZitipINmI2KfZhNix2YLZhSDYr9in2K7ZhNmH2KcgKi8KLmF5YWgtbnVtLm9ybmF0ZS1udW1iZXJ7Zm9udC1mYW1pbHk6J1V0aG1hbmljSGFmcycsQW1pcmksc2VyaWYhaW1wb3J0YW50O3dpZHRoOjQ2cHghaW1wb3J0YW50O2hlaWdodDo0NnB4IWltcG9ydGFudDttYXJnaW46MCA2cHghaW1wb3J0YW50O2Rpc3BsYXk6aW5saW5lLWJsb2NrIWltcG9ydGFudDtwb3NpdGlvbjpyZWxhdGl2ZSFpbXBvcnRhbnQ7Ym9yZGVyOjAhaW1wb3J0YW50O2JhY2tncm91bmQ6dHJhbnNwYXJlbnQhaW1wb3J0YW50O3ZlcnRpY2FsLWFsaWduOm1pZGRsZSFpbXBvcnRhbnQ7b3ZlcmZsb3c6dmlzaWJsZSFpbXBvcnRhbnQ7Y29sb3I6dHJhbnNwYXJlbnQhaW1wb3J0YW50O2ZvbnQtc2l6ZTowIWltcG9ydGFudDtsaW5lLWhlaWdodDoxIWltcG9ydGFudH0KLmF5YWgtbnVtLm9ybmF0ZS1udW1iZXI6YmVmb3Jle2NvbnRlbnQ6J9udJyFpbXBvcnRhbnQ7cG9zaXRpb246YWJzb2x1dGUhaW1wb3J0YW50O2luc2V0OjAhaW1wb3J0YW50O2Rpc3BsYXk6ZmxleCFpbXBvcnRhbnQ7YWxpZ24taXRlbXM6Y2VudGVyIWltcG9ydGFudDtqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyIWltcG9ydGFudDtjb2xvcjojOGU2OTMyIWltcG9ydGFudDtmb250LWZhbWlseTonVXRobWFuaWNIYWZzJyxzZXJpZiFpbXBvcnRhbnQ7Zm9udC1zaXplOjQ2cHghaW1wb3J0YW50O2ZvbnQtd2VpZ2h0OjQwMCFpbXBvcnRhbnQ7bGluZS1oZWlnaHQ6MSFpbXBvcnRhbnQ7ei1pbmRleDoxIWltcG9ydGFudH0KLmF5YWgtbnVtLm9ybmF0ZS1udW1iZXIgLmF5YWgtZGlnaXR7cG9zaXRpb246YWJzb2x1dGUhaW1wb3J0YW50O2luc2V0OjAhaW1wb3J0YW50O2Rpc3BsYXk6ZmxleCFpbXBvcnRhbnQ7YWxpZ24taXRlbXM6Y2VudGVyIWltcG9ydGFudDtqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyIWltcG9ydGFudDtjb2xvcjojNWQ0NzI4IWltcG9ydGFudDtmb250LWZhbWlseTpBbWlyaSxzZXJpZiFpbXBvcnRhbnQ7Zm9udC1zaXplOjE2cHghaW1wb3J0YW50O2ZvbnQtd2VpZ2h0OjcwMCFpbXBvcnRhbnQ7bGluZS1oZWlnaHQ6MSFpbXBvcnRhbnQ7ei1pbmRleDoyIWltcG9ydGFudDt0cmFuc2Zvcm06dHJhbnNsYXRlWSgtMXB4KSFpbXBvcnRhbnQ7cG9pbnRlci1ldmVudHM6bm9uZSFpbXBvcnRhbnR9CkBtZWRpYShtYXgtd2lkdGg6NDYwcHgpey5heWFoLW51bS5vcm5hdGUtbnVtYmVye3dpZHRoOjM5cHghaW1wb3J0YW50O2hlaWdodDozOXB4IWltcG9ydGFudDttYXJnaW46MCA0cHghaW1wb3J0YW50fS5heWFoLW51bS5vcm5hdGUtbnVtYmVyOmJlZm9yZXtmb250LXNpemU6MzlweCFpbXBvcnRhbnR9LmF5YWgtbnVtLm9ybmF0ZS1udW1iZXIgLmF5YWgtZGlnaXR7Zm9udC1zaXplOjE0cHghaW1wb3J0YW50fX0KPC9zdHlsZT4KPHN0eWxlIGlkPSJmaW5hbC1wbGFuLW5hdi1maXgiPgoucGxhbi1mb3Jte2dyaWQtdGVtcGxhdGUtY29sdW1uczoxZnIgMWZyIDFmciAxZnIhaW1wb3J0YW50fS5wbGFuLWl0ZW1zLWZpZWxke2dyaWQtY29sdW1uOnNwYW4gMn0ucGxhbi1maWVsZCBpbnB1dFt0eXBlPWRhdGVde2RpcmVjdGlvbjpsdHI7dGV4dC1hbGlnbjpjZW50ZXJ9CkBtZWRpYShtYXgtd2lkdGg6NzAwcHgpey5wbGFuLWZvcm17Z3JpZC10ZW1wbGF0ZS1jb2x1bW5zOjFmciAxZnIhaW1wb3J0YW50fS5wbGFuLWl0ZW1zLWZpZWxke2dyaWQtY29sdW1uOjEvLTF9fQpAbWVkaWEobWF4LXdpZHRoOjQzMHB4KXsucGxhbi1mb3Jte2dyaWQtdGVtcGxhdGUtY29sdW1uczoxZnIhaW1wb3J0YW50fS5wbGFuLWl0ZW1zLWZpZWxke2dyaWQtY29sdW1uOjEvLTF9fQoucXVyYW4tdGFie2N1cnNvcjpwb2ludGVyIWltcG9ydGFudDt0b3VjaC1hY3Rpb246bWFuaXB1bGF0aW9uO3VzZXItc2VsZWN0Om5vbmV9LnF1cmFuLXRhYjphY3RpdmV7dHJhbnNmb3JtOnNjYWxlKC45OCl9Cjwvc3R5bGU+PGxpbmsgcmVsPSJwcmVjb25uZWN0IiBocmVmPSJodHRwczovL2ZvbnRzLmdvb2dsZWFwaXMuY29tIj48bGluayByZWw9InByZWNvbm5lY3QiIGhyZWY9Imh0dHBzOi8vZm9udHMuZ3N0YXRpYy5jb20iIGNyb3Nzb3JpZ2luPjxsaW5rIGhyZWY9Imh0dHBzOi8vZm9udHMuZ29vZ2xlYXBpcy5jb20vY3NzMj9mYW1pbHk9QW1pcmkrUXVyYW4mZmFtaWx5PUFtaXJpOndnaHRANDAwOzcwMCZkaXNwbGF5PXN3YXAiIHJlbD0ic3R5bGVzaGVldCI+CjxzdHlsZSBpZD0idjE1LW11c2hhZiI+Ci8qINiu2Lcg2YjZhtmF2Lcg2KfZhNmF2LXYrdmBICjYp9mE2YXYr9mK2YbYqSkgKi8KLmF5YWgtdGV4dCwuYXlhaC10ZXh0IC5heWFoLC5iYXNtYWxhLC5zdXJhaC1oZWFkaW5nIGgye2ZvbnQtZmFtaWx5OidBbWlyaSBRdXJhbicsJ0FtaXJpJywnVHJhZGl0aW9uYWwgQXJhYmljJyxzZXJpZiFpbXBvcnRhbnR9Ci5heWFoLXRleHR7Zm9udC13ZWlnaHQ6NDAwIWltcG9ydGFudDtjb2xvcjojMTAxNzE0IWltcG9ydGFudDt0ZXh0LXNoYWRvdzpub25lIWltcG9ydGFudDtsaW5lLWhlaWdodDoyLjI1IWltcG9ydGFudDt0ZXh0LWFsaWduOmp1c3RpZnkhaW1wb3J0YW50O3RleHQtanVzdGlmeTppbnRlci13b3JkO3dvcmQtc3BhY2luZzozcHghaW1wb3J0YW50O2xldHRlci1zcGFjaW5nOjAhaW1wb3J0YW50O3RleHQtcmVuZGVyaW5nOm9wdGltaXplTGVnaWJpbGl0eTtmb250LWZlYXR1cmUtc2V0dGluZ3M6ImxpZ2EiLCJjYWx0IiwibWFyayIsIm1rbWsiO2ZvbnQta2VybmluZzpub3JtYWx9Ci5iYXNtYWxhe2ZvbnQtd2VpZ2h0OjQwMCFpbXBvcnRhbnQ7Y29sb3I6IzEwMTcxNCFpbXBvcnRhbnQ7Zm9udC1zaXplOmNsYW1wKDI2cHgsMy42dncsMzZweCkhaW1wb3J0YW50O21hcmdpbjo2cHggYXV0byAxNHB4IWltcG9ydGFudH0KLnN1cmFoLWhlYWRpbmd7bWFyZ2luOjJweCAwIDEycHghaW1wb3J0YW50fQouc3VyYWgtaGVhZGluZyBoMntkaXNwbGF5OmJsb2NrO21pbi13aWR0aDo2MiU7dGV4dC1hbGlnbjpjZW50ZXI7cGFkZGluZzo4cHggMjJweCA5cHg7Zm9udC1zaXplOmNsYW1wKDIycHgsM3Z3LDMwcHgpIWltcG9ydGFudDtmb250LXdlaWdodDo0MDAhaW1wb3J0YW50O2NvbG9yOiMxNzQwMmUhaW1wb3J0YW50O2JhY2tncm91bmQ6bGluZWFyLWdyYWRpZW50KDE4MGRlZywjZmZmYWYwLCNmNmVjZDIpO2JvcmRlcjoycHggc29saWQgI2M5YTI0YTtib3JkZXItcmFkaXVzOjEwcHg7Ym94LXNoYWRvdzppbnNldCAwIDAgMCAzcHggI2ZmZmRmNyxpbnNldCAwIDAgMCA0LjVweCAjZDliZDc4LDAgM3B4IDhweCByZ2JhKDEyMCw5MCwzMCwuMTgpfQoucGFnZXtiYWNrZ3JvdW5kOiNmZmZlZmEhaW1wb3J0YW50O2JvcmRlcjozcHggZG91YmxlICMxZjZiNGEhaW1wb3J0YW50O2JveC1zaGFkb3c6MCAwIDAgNXB4ICNmZmZlZmEsMCAwIDAgN3B4ICMyZThhNjAsMCAxNHB4IDI4cHggcmdiYSg0MCw3MCw1MCwuMikhaW1wb3J0YW50O2JvcmRlci1yYWRpdXM6NnB4IWltcG9ydGFudH0KLyog2LnZhNin2YXYqSDYp9mE2KLZitipOiDZiNix2K/YqSDYp9mE2YXYtdit2YEgKNmG2KzZhdipINir2YXYp9mG2YrYqSkg2YjYp9mE2LHZgtmFINiv2KfYrtmE2YfYpyDYqNiv2YjZhiDYr9in2KbYsdipICovCi5heWFoLW51bS5vcm5hdGUtbnVtYmVye2Rpc3BsYXk6aW5saW5lLWdyaWQhaW1wb3J0YW50O3BsYWNlLWl0ZW1zOmNlbnRlciFpbXBvcnRhbnQ7dmVydGljYWwtYWxpZ246bWlkZGxlO3dpZHRoOjM0cHghaW1wb3J0YW50O2hlaWdodDozNHB4IWltcG9ydGFudDttYXJnaW46MCA0cHghaW1wb3J0YW50O2JvcmRlcjowIWltcG9ydGFudDtib3JkZXItcmFkaXVzOjAhaW1wb3J0YW50O2JveC1zaGFkb3c6bm9uZSFpbXBvcnRhbnQ7YmFja2dyb3VuZDp1cmwoImRhdGE6aW1hZ2Uvc3ZnK3htbDt1dGY4LDxzdmcgeG1sbnM9J2h0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnJyB2aWV3Qm94PScwIDAgNDAgNDAnPjxwb2x5Z29uIHBvaW50cz0nMjAsMSAyNC4yLDguMiAzMi41LDcuNSAzMS44LDE1LjggMzksMjAgMzEuOCwyNC4yIDMyLjUsMzIuNSAyNC4yLDMxLjggMjAsMzkgMTUuOCwzMS44IDcuNSwzMi41IDguMiwyNC4yIDEsMjAgOC4yLDE1LjggNy41LDcuNSAxNS44LDguMicgZmlsbD0nJTIzZmZmYWYwJyBzdHJva2U9JyUyM2E2N2MxZicgc3Ryb2tlLXdpZHRoPScxLjYnIHN0cm9rZS1saW5lam9pbj0ncm91bmQnLz48cG9seWdvbiBwb2ludHM9JzIwLDYgMjIuNiwxMS40IDI4LjYsMTEuNCAyOC42LDE3LjQgMzQsMjAgMjguNiwyMi42IDI4LjYsMjguNiAyMi42LDI4LjYgMjAsMzQgMTcuNCwyOC42IDExLjQsMjguNiAxMS40LDIyLjYgNiwyMCAxMS40LDE3LjQgMTEuNCwxMS40IDE3LjQsMTEuNCcgZmlsbD0nbm9uZScgc3Ryb2tlPSclMjNkOWJkNzgnIHN0cm9rZS13aWR0aD0nLjknLz48L3N2Zz4iKSBjZW50ZXIvY29udGFpbiBuby1yZXBlYXQhaW1wb3J0YW50O2ZvbnQtZmFtaWx5OidBbWlyaSBRdXJhbicsJ0FtaXJpJyxzZXJpZiFpbXBvcnRhbnQ7cG9zaXRpb246cmVsYXRpdmV9Ci5heWFoLW51bS5vcm5hdGUtbnVtYmVyOmJlZm9yZSwuYXlhaC1udW0ub3JuYXRlLW51bWJlcjphZnRlciwuYXlhaC1udW0ub3JuYXRlLW51bWJlciAuYXlhaC1kaWdpdDpiZWZvcmUsLmF5YWgtbnVtLm9ybmF0ZS1udW1iZXIgLmF5YWgtZGlnaXQ6YWZ0ZXJ7Y29udGVudDpub25lIWltcG9ydGFudDtkaXNwbGF5Om5vbmUhaW1wb3J0YW50fQouYXlhaC1udW0ub3JuYXRlLW51bWJlciAuYXlhaC1kaWdpdHtwb3NpdGlvbjpzdGF0aWMhaW1wb3J0YW50O2Rpc3BsYXk6YmxvY2shaW1wb3J0YW50O2ZvbnQtZmFtaWx5OidBbWlyaSBRdXJhbicsJ0FtaXJpJyxzZXJpZiFpbXBvcnRhbnQ7Zm9udC1zaXplOjE0cHghaW1wb3J0YW50O2xpbmUtaGVpZ2h0OjEhaW1wb3J0YW50O2ZvbnQtd2VpZ2h0OjQwMCFpbXBvcnRhbnQ7Y29sb3I6IzE3NDAyZSFpbXBvcnRhbnQ7bWFyZ2luOjAhaW1wb3J0YW50O3BhZGRpbmc6MCFpbXBvcnRhbnQ7dGV4dC1zaGFkb3c6bm9uZSFpbXBvcnRhbnQ7dHJhbnNmb3JtOnRyYW5zbGF0ZVkoLTFweCl9CkBtZWRpYShtYXgtd2lkdGg6NjUwcHgpey5heWFoLW51bS5vcm5hdGUtbnVtYmVye3dpZHRoOjMwcHghaW1wb3J0YW50O2hlaWdodDozMHB4IWltcG9ydGFudH0uYXlhaC1udW0ub3JuYXRlLW51bWJlciAuYXlhaC1kaWdpdHtmb250LXNpemU6MTIuNXB4IWltcG9ydGFudH19Ci8qINi12YHYrdipINmF2LXYrdmBOiDYqtix2YjZitiz2Kkg2KfZhNiz2YjYsdipL9in2YTYrNiy2KEg2YjYqtiw2YrZitmEINix2YLZhSDYp9mE2LXZgdit2KkgKi8KLnBhZ2UubXVzaGFmLXBne3BhZGRpbmc6MTBweCAxNnB4IDEycHghaW1wb3J0YW50O21pbi1oZWlnaHQ6MH0KLnBhZ2UubXVzaGFmLXBnIC5wYWdlLXRvcHtkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47YWxpZ24taXRlbXM6Y2VudGVyO21hcmdpbjowIDAgMTBweDtwYWRkaW5nOjRweCAxMHB4O2JvcmRlci10b3A6MS41cHggc29saWQgI2M5YTI0YTtib3JkZXItYm90dG9tOjEuNXB4IHNvbGlkICNjOWEyNGE7YmFja2dyb3VuZDpsaW5lYXItZ3JhZGllbnQoOTBkZWcsI2ZiZjNkYywjZmZmZWZhIDUwJSwjZmJmM2RjKTtjb2xvcjojMTc0MDJlO2ZvbnQtc2l6ZToxM3B4O2ZvbnQtZmFtaWx5OidBbWlyaSBRdXJhbicsJ0FtaXJpJyxzZXJpZn0KLnBhZ2UubXVzaGFmLXBnIC5heWFoLXRleHR7dGV4dC1hbGlnbjpqdXN0aWZ5IWltcG9ydGFudDt0ZXh0LWFsaWduLWxhc3Q6anVzdGlmeSFpbXBvcnRhbnQ7aHlwaGVuczpub25lfQoucGFnZS5tdXNoYWYtcGcubGFzdCAuYXlhaC10ZXh0e3RleHQtYWxpZ24tbGFzdDpjZW50ZXIhaW1wb3J0YW50fQoucGFnZS5tdXNoYWYtcGcgLmh6LC5wYWdlLm11c2hhZi1wZyAuc2p7Y29sb3I6I2E2N2MxZjtmb250LXNpemU6Ljc4ZW19Ci5wYWdlLm11c2hhZi1wZyAucGFnZS1ub3t0ZXh0LWFsaWduOmNlbnRlcjttYXJnaW4tdG9wOjEwcHh9LnBhZ2UubXVzaGFmLXBnIC5wYWdlLW5vIHNwYW57ZGlzcGxheTppbmxpbmUtYmxvY2s7bWluLXdpZHRoOjM4cHg7cGFkZGluZzoycHggMTJweDtib3JkZXItdG9wOjEuNXB4IHNvbGlkICNjOWEyNGE7Ym9yZGVyLWJvdHRvbToxLjVweCBzb2xpZCAjYzlhMjRhO2NvbG9yOiMxNzQwMmU7Zm9udC1zaXplOjE0cHg7Zm9udC1mYW1pbHk6J0FtaXJpIFF1cmFuJywnQW1pcmknLHNlcmlmfQoucGFnZS1zZXB7bWFyZ2luOjEwcHggYXV0bzt0ZXh0LWFsaWduOmNlbnRlcjtjb2xvcjojYTY3YzFmO2ZvbnQtc2l6ZToxOHB4fQovKiDZiNix2K8g2KfZhNmK2YjZhSArINis2K/ZiNmEINin2YTYrti32KkgKi8KLnRvZGF5LXdpcmR7bWFyZ2luOjAgMCAxMnB4O3BhZGRpbmc6MTJweCAxNHB4O2JvcmRlci1yYWRpdXM6MThweDtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCgxMzVkZWcsIzE2NWM0YywjMmE5YjdiKTtjb2xvcjojZmZmO2JveC1zaGFkb3c6MCAxMHB4IDIycHggcmdiYSgyMiw5Miw3NiwuMyl9Ci50b2RheS13aXJkIGgze21hcmdpbjowIDAgNnB4O2ZvbnQtc2l6ZToxNXB4O2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjZweH0KLnRvZGF5LXdpcmQgLnR3LXJvd3tkaXNwbGF5OmZsZXg7YWxpZ24taXRlbXM6Y2VudGVyO2dhcDo4cHg7YmFja2dyb3VuZDpyZ2JhKDI1NSwyNTUsMjU1LC4xNik7Ym9yZGVyLXJhZGl1czoxMnB4O3BhZGRpbmc6N3B4IDEwcHg7bWFyZ2luLXRvcDo2cHg7Zm9udC1zaXplOjE0cHh9Ci50b2RheS13aXJkIC50dy1yb3cgYntmbGV4OjE7Zm9udC1zaXplOjE1cHh9Ci50b2RheS13aXJkIC50dy1yb3cuZG9uZXtiYWNrZ3JvdW5kOnJnYmEoMjU1LDI1NSwyNTUsLjM0KX0KLnRvZGF5LXdpcmQgLnR3LW5vbmV7Zm9udC1zaXplOjEzcHg7b3BhY2l0eTouOX0KLnRvZGF5LXdpcmQgLnR3LWxhdGV7bWFyZ2luLXRvcDo2cHg7Zm9udC1zaXplOjEycHg7YmFja2dyb3VuZDpyZ2JhKDI1NSwxMjAsOTAsLjM1KTtib3JkZXItcmFkaXVzOjEwcHg7cGFkZGluZzo1cHggOXB4O2Rpc3BsYXk6aW5saW5lLWJsb2NrfQoudG9kYXktd2lyZCAudHctYmVsbHttYXJnaW4tdG9wOjhweDtib3JkZXI6MDtib3JkZXItcmFkaXVzOjEwcHg7cGFkZGluZzo2cHggMTJweDtmb250OmluaGVyaXQ7Zm9udC1zaXplOjEycHg7YmFja2dyb3VuZDojZmZmO2NvbG9yOiMxNjVjNGM7Y3Vyc29yOnBvaW50ZXJ9Ci5wbGFuLWNhcmQucHJve3BhZGRpbmc6MTRweDtib3JkZXItcmFkaXVzOjE4cHg7Ym9yZGVyOjFweCBzb2xpZCAjZDNlOGRjO2JveC1zaGFkb3c6MCA4cHggMjBweCByZ2JhKDM4LDg3LDY4LC4xMik7YmFja2dyb3VuZDojZmZmO3Bvc2l0aW9uOnJlbGF0aXZlfQoucGxhbi1jYXJkLnBybyAucGMtaGVhZHtkaXNwbGF5OmZsZXg7anVzdGlmeS1jb250ZW50OnNwYWNlLWJldHdlZW47YWxpZ24taXRlbXM6ZmxleC1zdGFydDtnYXA6OHB4fQoucGxhbi1jYXJkLnBybyBoM3ttYXJnaW46MDtmb250LXNpemU6MTZweDtjb2xvcjojMTY1YzRjfQoucGxhbi1jYXJkLnBybyAucGMtc3Vie21hcmdpbjozcHggMCAwO2ZvbnQtc2l6ZToxMS41cHg7Y29sb3I6IzZiODU3YjtsaW5lLWhlaWdodDoxLjZ9Ci5wbGFuLWNhcmQucHJvIC5kZWxldGUtcGxhbntwb3NpdGlvbjpzdGF0aWMhaW1wb3J0YW50O2ZsZXg6MCAwIGF1dG99Ci5wYy1iYXJ7aGVpZ2h0OjlweDtib3JkZXItcmFkaXVzOjk5cHg7YmFja2dyb3VuZDojZTRlZmU5O21hcmdpbjoxMHB4IDAgNHB4O292ZXJmbG93OmhpZGRlbn0ucGMtYmFyIGl7ZGlzcGxheTpibG9jaztoZWlnaHQ6MTAwJTtib3JkZXItcmFkaXVzOjk5cHg7YmFja2dyb3VuZDpsaW5lYXItZ3JhZGllbnQoOTBkZWcsIzJhOWI3YiwjN2JkMzg5KX0KLnBjLW1ldGF7Zm9udC1zaXplOjExLjVweDtjb2xvcjojNGQ2YTYwO21hcmdpbi1ib3R0b206OHB4fQoucGMtdGFibGV7Ym9yZGVyOjFweCBzb2xpZCAjZDllOGRmO2JvcmRlci1yYWRpdXM6MTRweDtvdmVyZmxvdzpoaWRkZW59Ci5wYy1yb3d7ZGlzcGxheTpncmlkO2dyaWQtdGVtcGxhdGUtY29sdW1uczoyOHB4IDEuMTVmciAxLjFmciA2NHB4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6NnB4O3BhZGRpbmc6OHB4IDlweDtib3JkZXItdG9wOjFweCBzb2xpZCAjZTZmMGVhO2ZvbnQtc2l6ZToxMi41cHg7YmFja2dyb3VuZDojZmZmfQoucGMtcm93OmZpcnN0LWNoaWxke2JvcmRlci10b3A6MH0KLnBjLXJvdy5wYy1oe2JhY2tncm91bmQ6I2VhZjVlZjtjb2xvcjojMzE1OTRiO2ZvbnQtd2VpZ2h0OjcwMDtmb250LXNpemU6MTEuNXB4fQoucGMtcm93IGJ7Y29sb3I6IzFiNGEzYTtmb250LXNpemU6MTMuNXB4fQoucGMtcm93IC5wYy1kYXRlIHNtYWxse2Rpc3BsYXk6YmxvY2s7Y29sb3I6IzdhOTQ4YTtmb250LXNpemU6MTAuNXB4O21hcmdpbi10b3A6MXB4fQoucGMtcm93LnRvZGF5e2JhY2tncm91bmQ6bGluZWFyLWdyYWRpZW50KDkwZGVnLCNmZmY3ZGQsI2ZmZmRmNCk7Ym94LXNoYWRvdzppbnNldCAzcHggMCAwICNlOGEzMTd9Ci5wYy1yb3cuZG9uZXtiYWNrZ3JvdW5kOmxpbmVhci1ncmFkaWVudCg5MGRlZywjZTRmNmVhLCNmMmZiZjUpO2JveC1zaGFkb3c6aW5zZXQgM3B4IDAgMCAjM2ZhZTZhfQoucGMtcm93LmxhdGV7YmFja2dyb3VuZDojZmZmM2YwO2JveC1zaGFkb3c6aW5zZXQgM3B4IDAgMCAjZTA1NjRhfQoucGMtcm93IC5wbGFuLWNoZWNre2p1c3RpZnktc2VsZjpjZW50ZXI7ZGlzcGxheTppbmxpbmUtZmxleDthbGlnbi1pdGVtczpjZW50ZXI7anVzdGlmeS1jb250ZW50OmNlbnRlcjtnYXA6NHB4O21pbi13aWR0aDo1MnB4O2hlaWdodDoyOHB4O2JvcmRlci1yYWRpdXM6OXB4O2JvcmRlcjoxLjVweCBzb2xpZCAjYmZkNWM5O2JhY2tncm91bmQ6I2ZmZjtjb2xvcjojN2E5NDhhO2ZvbnQ6aW5oZXJpdDtmb250LXNpemU6MTFweDtwYWRkaW5nOjAgNnB4O2N1cnNvcjpwb2ludGVyfQoucGMtcm93IC5wbGFuLWNoZWNrLmFjdGl2ZXtiYWNrZ3JvdW5kOiMyZmE1NjM7Ym9yZGVyLWNvbG9yOiMyZmE1NjM7Y29sb3I6I2ZmZjtib3gtc2hhZG93OjAgM3B4IDhweCByZ2JhKDQ3LDE2NSw5OSwuNCl9Ci5wYy1iYWRnZXtkaXNwbGF5OmlubGluZS1ibG9jaztmb250LXNpemU6MTBweDtwYWRkaW5nOjFweCA2cHg7Ym9yZGVyLXJhZGl1czo5OXB4O21hcmdpbi1pbmxpbmUtc3RhcnQ6NHB4O3ZlcnRpY2FsLWFsaWduOm1pZGRsZX0KLnBjLWJhZGdlLnR7YmFja2dyb3VuZDojZmZlOWE2O2NvbG9yOiM3YTUyMDB9LnBjLWJhZGdlLmx7YmFja2dyb3VuZDojZmZkNWNmO2NvbG9yOiM5YjJhMWZ9Cjwvc3R5bGU+Cgo8c3R5bGUgaWQ9Im11c2hhZi1wYWdlcy12MTUiPgojcGFnZXN7ZGlzcGxheTpmbGV4O2ZsZXgtZGlyZWN0aW9uOmNvbHVtbjthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjIwcHg7cGFkZGluZzo2cHggMCAzMHB4fQoubXAtcGFnZXt3aWR0aDoxMDAlO21heC13aWR0aDp2YXIoLS1tcC1tYXgsNTYwcHgpO21hcmdpbjowIGF1dG87YmFja2dyb3VuZDojZmZmZWZhO2JvcmRlcjozcHggZG91YmxlICMxZjZiNGE7Ym9yZGVyLXJhZGl1czo1cHg7Ym94LXNoYWRvdzowIDAgMCA1cHggI2ZmZmVmYSwwIDAgMCA3cHggIzJlOGE2MCwwIDE0cHggMjhweCByZ2JhKDQwLDcwLDUwLC4yKTtwYWRkaW5nOjEwcHggMTRweCA4cHg7Ym94LXNpemluZzpib3JkZXItYm94O3Bvc2l0aW9uOnJlbGF0aXZlfQoubXAtdG9we2Rpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjthbGlnbi1pdGVtczpjZW50ZXI7Zm9udC1zaXplOjEzcHg7Y29sb3I6IzJjNWE0Njtib3JkZXItYm90dG9tOjFweCBzb2xpZCAjZDljOThlO3BhZGRpbmc6MCAycHggNXB4O21hcmdpbi1ib3R0b206NnB4O2ZvbnQtZmFtaWx5OidBbWlyaSBRdXJhbicsJ0FtaXJpJyxzZXJpZn0KLm1wLXRvcCBie2ZvbnQtd2VpZ2h0OjQwMDtjb2xvcjojN2E1YTE0fQoubXAtYm9keXtwb3NpdGlvbjpyZWxhdGl2ZTtkaXJlY3Rpb246cnRsO292ZXJmbG93OmhpZGRlbn0KLm1wLXNlZ3tmb250LWZhbWlseTonQW1pcmkgUXVyYW4nLCdBbWlyaScsJ1RyYWRpdGlvbmFsIEFyYWJpYycsc2VyaWYhaW1wb3J0YW50O2NvbG9yOiMwZDBkMGQ7Zm9udC13ZWlnaHQ6NDAwO3RleHQtc2hhZG93Om5vbmU7bWFyZ2luOjA7cGFkZGluZzowO3dvcmQtc3BhY2luZzowO2xldHRlci1zcGFjaW5nOjA7Zm9udC1rZXJuaW5nOm5vcm1hbDt0ZXh0LXJlbmRlcmluZzpvcHRpbWl6ZUxlZ2liaWxpdHl9Ci5tcC1zZWcudHh0e3RleHQtYWxpZ246anVzdGlmeTt0ZXh0LWp1c3RpZnk6aW50ZXItd29yZDt0ZXh0LWFsaWduLWxhc3Q6anVzdGlmeTt3aGl0ZS1zcGFjZTpub3JtYWx9Ci5tcC1zZWcudHh0LnBhcnR7dGV4dC1hbGlnbi1sYXN0OnJpZ2h0fQoubXAtc2VnLmhlYWR7ZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyO3RleHQtYWxpZ246Y2VudGVyO2NvbG9yOiMxNzQwMmU7YmFja2dyb3VuZDpsaW5lYXItZ3JhZGllbnQoMTgwZGVnLCNmZmZhZjAsI2Y2ZWNkMik7Ym9yZGVyOjEuNnB4IHNvbGlkICNjOWEyNGE7Ym9yZGVyLXJhZGl1czo3cHg7Ym94LXNoYWRvdzppbnNldCAwIDAgMCAycHggI2ZmZmRmNyxpbnNldCAwIDAgMCAzcHggI2Q5YmQ3ODtib3gtc2l6aW5nOmJvcmRlci1ib3h9Ci5tcC1zZWcuYnNte2Rpc3BsYXk6ZmxleDthbGlnbi1pdGVtczpjZW50ZXI7anVzdGlmeS1jb250ZW50OmNlbnRlcjt0ZXh0LWFsaWduOmNlbnRlcn0KLm1wLXNlZyAubmJ7d2hpdGUtc3BhY2U6bm93cmFwfQoubXAtbntkaXNwbGF5OmlubGluZS1ibG9jazt3aWR0aDoxLjYyZW07aGVpZ2h0OjEuNjJlbTtsaW5lLWhlaWdodDoxLjYyZW07dmVydGljYWwtYWxpZ246LS4zNGVtO21hcmdpbjowIC4xMmVtO3RleHQtYWxpZ246Y2VudGVyO2JhY2tncm91bmQ6dXJsKCJkYXRhOmltYWdlL3N2Zyt4bWwsJTNDc3ZnIHhtbG5zPSUyMmh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnJTIyIHZpZXdCb3g9JTIyMCAwIDEwMCAxMDAlMjIlM0UlM0NwYXRoIGQ9JTIyTTk0LjYwIDUwLjAwIEw5NC40OSA1MC43OCBMOTQuMTUgNTEuNTQgTDkzLjYyIDUyLjI5IEw5Mi45MSA1My4wMCBMOTIuMDcgNTMuNjggTDkxLjE1IDU0LjMzIEw5MC4yMCA1NC45NCBMODkuMjcgNTUuNTIgTDg4LjQxIDU2LjA4IEw4Ny42NiA1Ni42NCBMODcuMDcgNTcuMjEgTDg2LjY2IDU3Ljc5IEw4Ni40NCA1OC40MSBMODYuNDIgNTkuMDggTDg2LjU5IDU5LjgwIEw4Ni45MiA2MC41OSBMODcuMzggNjEuNDMgTDg3Ljk0IDYyLjMzIEw4OC41MyA2My4yNyBMODkuMTEgNjQuMjQgTDg5LjY0IDY1LjIyIEw5MC4wNyA2Ni4xOSBMOTAuMzUgNjcuMTMgTDkwLjQ2IDY4LjAxIEw5MC4zNyA2OC44MyBMOTAuMDggNjkuNTUgTDg5LjU4IDcwLjE3IEw4OC45MCA3MC42OCBMODguMDUgNzEuMDkgTDg3LjA3IDcxLjQwIEw4NS45OSA3MS42MyBMODQuODggNzEuNzkgTDgzLjc2IDcxLjkyIEw4Mi42OCA3Mi4wNCBMODEuNjkgNzIuMTkgTDgwLjgxIDcyLjM5IEw4MC4wOCA3Mi42NyBMNzkuNTAgNzMuMDUgTDc5LjA4IDczLjU1IEw3OC44MiA3NC4xOCBMNzguNjkgNzQuOTQgTDc4LjY4IDc1LjgyIEw3OC43NSA3Ni44MSBMNzguODcgNzcuODggTDc4Ljk5IDc4Ljk5IEw3OS4wOSA4MC4xMiBMNzkuMTEgODEuMjIgTDc5LjA1IDgyLjI2IEw3OC44NiA4My4yMCBMNzguNTMgODQuMDAgTDc4LjA2IDg0LjY1IEw3Ny40NCA4NS4xMiBMNzYuNjggODUuNDEgTDc1LjgxIDg1LjUzIEw3NC44NCA4NS40OCBMNzMuODEgODUuMzAgTDcyLjc0IDg1LjAxIEw3MS42NiA4NC42NiBMNzAuNjEgODQuMjkgTDY5LjYwIDgzLjk1IEw2OC42NiA4My42NyBMNjcuODIgODMuNTEgTDY3LjA2IDgzLjQ4IEw2Ni40MCA4My42MiBMNjUuODMgODMuOTUgTDY1LjM0IDg0LjQ1IEw2NC45MSA4NS4xMyBMNjQuNTMgODUuOTYgTDY0LjE3IDg2LjkxIEw2My44MSA4Ny45NCBMNjMuNDMgODkuMDAgTDYzLjAxIDkwLjA1IEw2Mi41NSA5MS4wMyBMNjIuMDEgOTEuOTAgTDYxLjQyIDkyLjYxIEw2MC43NiA5My4xNCBMNjAuMDMgOTMuNDUgTDU5LjI2IDkzLjU1IEw1OC40NCA5My40MiBMNTcuNjAgOTMuMDkgTDU2Ljc0IDkyLjU5IEw1NS44OSA5MS45NCBMNTUuMDYgOTEuMTkgTDU0LjI1IDkwLjQwIEw1My40NyA4OS42MiBMNTIuNzIgODguODkgTDUyLjAxIDg4LjI3IEw1MS4zMiA4Ny44MCBMNTAuNjUgODcuNTAgTDUwLjAwIDg3LjQwIEw0OS4zNSA4Ny41MCBMNDguNjggODcuODAgTDQ3Ljk5IDg4LjI3IEw0Ny4yOCA4OC44OSBMNDYuNTMgODkuNjIgTDQ1Ljc1IDkwLjQwIEw0NC45NCA5MS4xOSBMNDQuMTEgOTEuOTQgTDQzLjI2IDkyLjU5IEw0Mi40MCA5My4wOSBMNDEuNTYgOTMuNDIgTDQwLjc0IDkzLjU1IEwzOS45NyA5My40NSBMMzkuMjQgOTMuMTQgTDM4LjU4IDkyLjYxIEwzNy45OSA5MS45MCBMMzcuNDUgOTEuMDMgTDM2Ljk5IDkwLjA1IEwzNi41NyA4OS4wMCBMMzYuMTkgODcuOTQgTDM1LjgzIDg2LjkxIEwzNS40NyA4NS45NiBMMzUuMDkgODUuMTMgTDM0LjY2IDg0LjQ1IEwzNC4xNyA4My45NSBMMzMuNjAgODMuNjIgTDMyLjk0IDgzLjQ4IEwzMi4xOCA4My41MSBMMzEuMzQgODMuNjcgTDMwLjQwIDgzLjk1IEwyOS4zOSA4NC4yOSBMMjguMzQgODQuNjYgTDI3LjI2IDg1LjAxIEwyNi4xOSA4NS4zMCBMMjUuMTYgODUuNDggTDI0LjE5IDg1LjUzIEwyMy4zMiA4NS40MSBMMjIuNTYgODUuMTIgTDIxLjk0IDg0LjY1IEwyMS40NyA4NC4wMCBMMjEuMTQgODMuMjAgTDIwLjk1IDgyLjI2IEwyMC44OSA4MS4yMiBMMjAuOTEgODAuMTIgTDIxLjAxIDc4Ljk5IEwyMS4xMyA3Ny44OCBMMjEuMjUgNzYuODEgTDIxLjMyIDc1LjgyIEwyMS4zMSA3NC45NCBMMjEuMTggNzQuMTggTDIwLjkyIDczLjU1IEwyMC41MCA3My4wNSBMMTkuOTIgNzIuNjcgTDE5LjE5IDcyLjM5IEwxOC4zMSA3Mi4xOSBMMTcuMzIgNzIuMDQgTDE2LjI0IDcxLjkyIEwxNS4xMiA3MS43OSBMMTQuMDEgNzEuNjMgTDEyLjkzIDcxLjQwIEwxMS45NSA3MS4wOSBMMTEuMTAgNzAuNjggTDEwLjQyIDcwLjE3IEw5LjkyIDY5LjU1IEw5LjYzIDY4LjgzIEw5LjU0IDY4LjAxIEw5LjY1IDY3LjEzIEw5LjkzIDY2LjE5IEwxMC4zNiA2NS4yMiBMMTAuODkgNjQuMjQgTDExLjQ3IDYzLjI3IEwxMi4wNiA2Mi4zMyBMMTIuNjIgNjEuNDMgTDEzLjA4IDYwLjU5IEwxMy40MSA1OS44MCBMMTMuNTggNTkuMDggTDEzLjU2IDU4LjQxIEwxMy4zNCA1Ny43OSBMMTIuOTMgNTcuMjEgTDEyLjM0IDU2LjY0IEwxMS41OSA1Ni4wOCBMMTAuNzMgNTUuNTIgTDkuODAgNTQuOTQgTDguODUgNTQuMzMgTDcuOTMgNTMuNjggTDcuMDkgNTMuMDAgTDYuMzggNTIuMjkgTDUuODUgNTEuNTQgTDUuNTEgNTAuNzggTDUuNDAgNTAuMDAgTDUuNTEgNDkuMjIgTDUuODUgNDguNDYgTDYuMzggNDcuNzEgTDcuMDkgNDcuMDAgTDcuOTMgNDYuMzIgTDguODUgNDUuNjcgTDkuODAgNDUuMDYgTDEwLjczIDQ0LjQ4IEwxMS41OSA0My45MiBMMTIuMzQgNDMuMzYgTDEyLjkzIDQyLjc5IEwxMy4zNCA0Mi4yMSBMMTMuNTYgNDEuNTkgTDEzLjU4IDQwLjkyIEwxMy40MSA0MC4yMCBMMTMuMDggMzkuNDEgTDEyLjYyIDM4LjU3IEwxMi4wNiAzNy42NyBMMTEuNDcgMzYuNzMgTDEwLjg5IDM1Ljc2IEwxMC4zNiAzNC43OCBMOS45MyAzMy44MSBMOS42NSAzMi44NyBMOS41NCAzMS45OSBMOS42MyAzMS4xNyBMOS45MiAzMC40NSBMMTAuNDIgMjkuODMgTDExLjEwIDI5LjMyIEwxMS45NSAyOC45MSBMMTIuOTMgMjguNjAgTDE0LjAxIDI4LjM3IEwxNS4xMiAyOC4yMSBMMTYuMjQgMjguMDggTDE3LjMyIDI3Ljk2IEwxOC4zMSAyNy44MSBMMTkuMTkgMjcuNjEgTDE5LjkyIDI3LjMzIEwyMC41MCAyNi45NSBMMjAuOTIgMjYuNDUgTDIxLjE4IDI1LjgyIEwyMS4zMSAyNS4wNiBMMjEuMzIgMjQuMTggTDIxLjI1IDIzLjE5IEwyMS4xMyAyMi4xMiBMMjEuMDEgMjEuMDEgTDIwLjkxIDE5Ljg4IEwyMC44OSAxOC43OCBMMjAuOTUgMTcuNzQgTDIxLjE0IDE2LjgwIEwyMS40NyAxNi4wMCBMMjEuOTQgMTUuMzUgTDIyLjU2IDE0Ljg4IEwyMy4zMiAxNC41OSBMMjQuMTkgMTQuNDcgTDI1LjE2IDE0LjUyIEwyNi4xOSAxNC43MCBMMjcuMjYgMTQuOTkgTDI4LjM0IDE1LjM0IEwyOS4zOSAxNS43MSBMMzAuNDAgMTYuMDUgTDMxLjM0IDE2LjMzIEwzMi4xOCAxNi40OSBMMzIuOTQgMTYuNTIgTDMzLjYwIDE2LjM4IEwzNC4xNyAxNi4wNSBMMzQuNjYgMTUuNTUgTDM1LjA5IDE0Ljg3IEwzNS40NyAxNC4wNCBMMzUuODMgMTMuMDkgTDM2LjE5IDEyLjA2IEwzNi41NyAxMS4wMCBMMzYuOTkgOS45NSBMMzcuNDUgOC45NyBMMzcuOTkgOC4xMCBMMzguNTggNy4zOSBMMzkuMjQgNi44NiBMMzkuOTcgNi41NSBMNDAuNzQgNi40NSBMNDEuNTYgNi41OCBMNDIuNDAgNi45MSBMNDMuMjYgNy40MSBMNDQuMTEgOC4wNiBMNDQuOTQgOC44MSBMNDUuNzUgOS42MCBMNDYuNTMgMTAuMzggTDQ3LjI4IDExLjExIEw0Ny45OSAxMS43MyBMNDguNjggMTIuMjAgTDQ5LjM1IDEyLjUwIEw1MC4wMCAxMi42MCBMNTAuNjUgMTIuNTAgTDUxLjMyIDEyLjIwIEw1Mi4wMSAxMS43MyBMNTIuNzIgMTEuMTEgTDUzLjQ3IDEwLjM4IEw1NC4yNSA5LjYwIEw1NS4wNiA4LjgxIEw1NS44OSA4LjA2IEw1Ni43NCA3LjQxIEw1Ny42MCA2LjkxIEw1OC40NCA2LjU4IEw1OS4yNiA2LjQ1IEw2MC4wMyA2LjU1IEw2MC43NiA2Ljg2IEw2MS40MiA3LjM5IEw2Mi4wMSA4LjEwIEw2Mi41NSA4Ljk3IEw2My4wMSA5Ljk1IEw2My40MyAxMS4wMCBMNjMuODEgMTIuMDYgTDY0LjE3IDEzLjA5IEw2NC41MyAxNC4wNCBMNjQuOTEgMTQuODcgTDY1LjM0IDE1LjU1IEw2NS44MyAxNi4wNSBMNjYuNDAgMTYuMzggTDY3LjA2IDE2LjUyIEw2Ny44MiAxNi40OSBMNjguNjYgMTYuMzMgTDY5LjYwIDE2LjA1IEw3MC42MSAxNS43MSBMNzEuNjYgMTUuMzQgTDcyLjc0IDE0Ljk5IEw3My44MSAxNC43MCBMNzQuODQgMTQuNTIgTDc1LjgxIDE0LjQ3IEw3Ni42OCAxNC41OSBMNzcuNDQgMTQuODggTDc4LjA2IDE1LjM1IEw3OC41MyAxNi4wMCBMNzguODYgMTYuODAgTDc5LjA1IDE3Ljc0IEw3OS4xMSAxOC43OCBMNzkuMDkgMTkuODggTDc4Ljk5IDIxLjAxIEw3OC44NyAyMi4xMiBMNzguNzUgMjMuMTkgTDc4LjY4IDI0LjE4IEw3OC42OSAyNS4wNiBMNzguODIgMjUuODIgTDc5LjA4IDI2LjQ1IEw3OS41MCAyNi45NSBMODAuMDggMjcuMzMgTDgwLjgxIDI3LjYxIEw4MS42OSAyNy44MSBMODIuNjggMjcuOTYgTDgzLjc2IDI4LjA4IEw4NC44OCAyOC4yMSBMODUuOTkgMjguMzcgTDg3LjA3IDI4LjYwIEw4OC4wNSAyOC45MSBMODguOTAgMjkuMzIgTDg5LjU4IDI5LjgzIEw5MC4wOCAzMC40NSBMOTAuMzcgMzEuMTcgTDkwLjQ2IDMxLjk5IEw5MC4zNSAzMi44NyBMOTAuMDcgMzMuODEgTDg5LjY0IDM0Ljc4IEw4OS4xMSAzNS43NiBMODguNTMgMzYuNzMgTDg3Ljk0IDM3LjY3IEw4Ny4zOCAzOC41NyBMODYuOTIgMzkuNDEgTDg2LjU5IDQwLjIwIEw4Ni40MiA0MC45MiBMODYuNDQgNDEuNTkgTDg2LjY2IDQyLjIxIEw4Ny4wNyA0Mi43OSBMODcuNjYgNDMuMzYgTDg4LjQxIDQzLjkyIEw4OS4yNyA0NC40OCBMOTAuMjAgNDUuMDYgTDkxLjE1IDQ1LjY3IEw5Mi4wNyA0Ni4zMiBMOTIuOTEgNDcuMDAgTDkzLjYyIDQ3LjcxIEw5NC4xNSA0OC40NiBMOTQuNDkgNDkuMjIgTDk0LjYwIDUwLjAwWiUyMiBmaWxsPSUyMiUyM2ZmZmZmZiUyMiBzdHJva2U9JTIyJTIzMmI1Zjg2JTIyIHN0cm9rZS13aWR0aD0lMjIzLjIlMjIvJTNFJTNDY2lyY2xlIGN4PSUyMjUwJTIyIGN5PSUyMjUwJTIyIHI9JTIyMzAlMjIgZmlsbD0lMjJub25lJTIyIHN0cm9rZT0lMjIlMjMyYjVmODYlMjIgc3Ryb2tlLXdpZHRoPSUyMjIlMjIvJTNFJTNDY2lyY2xlIGN4PSUyMjUwJTIyIGN5PSUyMjUwJTIyIHI9JTIyMjYuNSUyMiBmaWxsPSUyMm5vbmUlMjIgc3Ryb2tlPSUyMiUyMzZmOWZjMCUyMiBzdHJva2Utd2lkdGg9JTIyMSUyMi8lM0UlM0Mvc3ZnJTNFIikgY2VudGVyL2NvbnRhaW4gbm8tcmVwZWF0O2ZvbnQtc2l6ZTouNzRlbTtjb2xvcjojNGQzYTBjO2ZvbnQtZmFtaWx5OidBbWlyaSBRdXJhbicsJ0FtaXJpJyxzZXJpZiFpbXBvcnRhbnQ7Zm9udC13ZWlnaHQ6NDAwO2ZvbnQtc2l6ZTouNzRlbTt0ZXh0LWluZGVudDowfQoubXAtbiBpe2ZvbnQtc3R5bGU6bm9ybWFsO2ZvbnQtc2l6ZTouNjJlbTtkaXNwbGF5OmJsb2NrO2xpbmUtaGVpZ2h0OmluaGVyaXQ7cGFkZGluZy10b3A6LjBlbX0KLm1wLW5ve3RleHQtYWxpZ246Y2VudGVyO21hcmdpbi10b3A6N3B4O2ZvbnQtZmFtaWx5OidBbWlyaSBRdXJhbicsJ0FtaXJpJyxzZXJpZjtmb250LXNpemU6MTVweDtjb2xvcjojMmM1YTQ2fQoubXAtbm8gc3BhbntkaXNwbGF5OmlubGluZS1ibG9jazttaW4td2lkdGg6MzRweDtwYWRkaW5nOjFweCAxMHB4O2JvcmRlcjoxLjVweCBzb2xpZCAjYzlhMjRhO2JvcmRlci1yYWRpdXM6OTlweDtiYWNrZ3JvdW5kOiNmYmY0ZGQ7Y29sb3I6IzE3NDAyZX0KLm1wLWxvYWRpbmd7ZGlzcGxheTpncmlkO3BsYWNlLWl0ZW1zOmNlbnRlcjtjb2xvcjojN2E5NDhhO2ZvbnQtc2l6ZToxNHB4fQo8L3N0eWxlPgo8c2NyaXB0IGlkPSJtdXNoYWYtdjE1Ij4oZnVuY3Rpb24oKXsKY29uc3QgY2FjaGU9e307CmFzeW5jIGZ1bmN0aW9uIGdldFBhZ2Uobil7aWYoY2FjaGVbbl0pcmV0dXJuIGNhY2hlW25dO2NvbnN0IHI9YXdhaXQgZmV0Y2goJ2h0dHBzOi8vYXBpLmFscXVyYW4uY2xvdWQvdjEvcGFnZS8nK24rJy9xdXJhbi11dGhtYW5pJyk7Y29uc3Qgaj1hd2FpdCByLmpzb24oKTtjYWNoZVtuXT1qLmRhdGEuYXlhaHM7cmV0dXJuIGNhY2hlW25dfQpjb25zdCBCU009J9io2ZDYs9mS2YXZkCDYp9mE2YTZjtmR2YfZkCDYp9mE2LHZjtmR2K3ZktmF2Y7ZsNmG2ZAg2KfZhNix2Y7Zkdit2ZDZitmF2ZAnOwpjb25zdCBub3JtPXQ9Pih0fHwnJykucmVwbGFjZSgvW9mx2KXYo9iiXS9nLCfYpycpLnJlcGxhY2UoL1tcdTA2NEItXHUwNjVGXHUwNjcwXHUwNjQwXS9nLCcnKS5yZXBsYWNlKC9ccysvZywnICcpLnRyaW0oKTsKZnVuY3Rpb24gc3RyaXBCc20odCl7Y29uc3Qgbj1ub3JtKHQpO2lmKCFuLnN0YXJ0c1dpdGgoJ9io2LPZhSDYp9mE2YTZhyDYp9mE2LHYrdmF2YYg2KfZhNix2K3ZitmFJykpcmV0dXJuIHQ7Y29uc3Qgdz10LnRyaW0oKS5zcGxpdCgvXHMrLyk7cmV0dXJuIHcuc2xpY2UoNCkuam9pbignICcpLnRyaW0oKX0KZnVuY3Rpb24gbWFya2VyKG4pe2NvbnN0IGQ9YXIobik7cmV0dXJuICc8c3BhbiBjbGFzcz0ibXAtbiBsJytTdHJpbmcoZCkubGVuZ3RoKyciPjxpPicrZCsnPC9pPjwvc3Bhbj4nfQpmdW5jdGlvbiBheWFoSFRNTChhLHRleHQpe2NvbnN0IHc9dGV4dC50cmltKCkuc3BsaXQoL1xzKy8pO2NvbnN0IGxhc3Q9dy5wb3AoKTtyZXR1cm4gKHcubGVuZ3RoP3cuam9pbignICcpKycgJzonJykrJzxzcGFuIGNsYXNzPSJuYiI+JytsYXN0KydcdTAwQTAnK21hcmtlcihhLm51bWJlckluU3VyYWgpKyc8L3NwYW4+J30KZnVuY3Rpb24gYnVpbGRTZWdzKGF5YWhzKXtjb25zdCBzZWdzPVtdO2xldCB0eHQ9bnVsbDsKICBheWFocy5mb3JFYWNoKGE9Pntjb25zdCBzbj1hLnN1cmFoLm51bWJlcjsKICAgIGlmKGEubnVtYmVySW5TdXJhaD09PTEpe3NlZ3MucHVzaCh7dDonaGVhZCcsbmFtZTphLnN1cmFoLm5hbWV9KTt0eHQ9bnVsbDsKICAgICAgaWYoc24hPT0xJiZzbiE9PTkpe3NlZ3MucHVzaCh7dDonYnNtJ30pO319CiAgICBsZXQgdD0oYS50ZXh0fHwnJykudHJpbSgpO2lmKGEubnVtYmVySW5TdXJhaD09PTEmJnNuIT09MSYmc24hPT05KXQ9c3RyaXBCc20odCk7CiAgICBpZighdClyZXR1cm47CiAgICBpZighdHh0KXt0eHQ9e3Q6J3R4dCcsaHRtbDpbXX07c2Vncy5wdXNoKHR4dCl9CiAgICB0eHQuaHRtbC5wdXNoKGF5YWhIVE1MKGEsdCkpfSk7CiAgcmV0dXJuIHNlZ3N9CmZ1bmN0aW9uIGZpbGxQYWdlKGVsLGF5YWhzLG4pewogIGNvbnN0IHNlZ3M9YnVpbGRTZWdzKGF5YWhzKTtjb25zdCBib2R5PWVsLnF1ZXJ5U2VsZWN0b3IoJy5tcC1ib2R5Jyk7CiAgYm9keS5pbm5lckhUTUw9c2Vncy5tYXAocz0+cy50PT09J2hlYWQnPyc8ZGl2IGNsYXNzPSJtcC1zZWcgaGVhZCI+JytzLm5hbWUrJzwvZGl2Pic6cy50PT09J2JzbSc/JzxkaXYgY2xhc3M9Im1wLXNlZyBic20iPicrQlNNKyc8L2Rpdj4nOic8ZGl2IGNsYXNzPSJtcC1zZWcgdHh0Ij4nK3MuaHRtbC5qb2luKCcgJykrJzwvZGl2PicpLmpvaW4oJycpOwogIGVsLmRhdGFzZXQubG9hZGVkPScxJztlbC5fc2Vncz1zZWdzO2VsLl9uPW47CiAgY29uc3Qgaj1heWFoc1swXS5qdXosbmFtZXM9Wy4uLm5ldyBTZXQoYXlhaHMubWFwKGE9PmEuc3VyYWgubmFtZS5yZXBsYWNlKC9e2LPZj9mI2LHZjtip2Y9ccyovLCcnKSkpXTsKICBlbC5xdWVyeVNlbGVjdG9yKCcubXAtdG9wJykuaW5uZXJIVE1MPSc8c3Bhbj7Yp9mE2KzYstihIDxiPicrYXIoaikrJzwvYj48L3NwYW4+PHNwYW4+JytuYW1lcy5qb2luKCcgwrcgJykrJzwvc3Bhbj4nOwogIGZpdChlbCl9CmZ1bmN0aW9uIGZpdChlbCl7aWYoZWwuZGF0YXNldC5sb2FkZWQhPT0nMScpcmV0dXJuO2NvbnN0IGJvZHk9ZWwucXVlcnlTZWxlY3RvcignLm1wLWJvZHknKTtjb25zdCBXPWJvZHkuY2xpZW50V2lkdGg7aWYoIVcpcmV0dXJuOwogIGNvbnN0IG49ZWwuX24sYnVkZ2V0PW48PTI/ODoxNSxsaD1XKihuPD0yPzAuMTI1OjAuMDk4NSk7CiAgY29uc3QgaGVhZHM9Wy4uLmJvZHkucXVlcnlTZWxlY3RvckFsbCgnLmhlYWQsLmJzbScpXSx0eHRzPVsuLi5ib2R5LnF1ZXJ5U2VsZWN0b3JBbGwoJy50eHQnKV07CiAgaGVhZHMuZm9yRWFjaCh4PT57eC5zdHlsZS5oZWlnaHQ9bGgrJ3B4Jzt4LnN0eWxlLmxpbmVIZWlnaHQ9bGgrJ3B4J30pOwogIGNvbnN0IGF2YWlsPWJ1ZGdldC1oZWFkcy5sZW5ndGg7CiAgY29uc3QgbGluZXM9ZnM9Pnt0eHRzLmZvckVhY2godD0+e3Quc3R5bGUuZm9udFNpemU9ZnMrJ3B4Jzt0LnN0eWxlLmxpbmVIZWlnaHQ9bGgrJ3B4J30pO2xldCBzPTA7dHh0cy5mb3JFYWNoKHQ9PntzKz1NYXRoLnJvdW5kKHQuc2Nyb2xsSGVpZ2h0L2xoKX0pO3JldHVybiBzfTsKICBsZXQgbG89OSxoaT1saCowLjkyLGJlc3Q9bG87CiAgZm9yKGxldCBpPTA7aTwxNDtpKyspe2NvbnN0IG1pZD0obG8raGkpLzI7aWYobGluZXMobWlkKTw9YXZhaWwpe2Jlc3Q9bWlkO2xvPW1pZH1lbHNlIGhpPW1pZH0KICBjb25zdCBMPWxpbmVzKGJlc3QpO3R4dHMuZm9yRWFjaCh0PT57dC5jbGFzc0xpc3QudG9nZ2xlKCdwYXJ0JyxMPGF2YWlsJiZ0PT09dHh0c1t0eHRzLmxlbmd0aC0xXSl9KTsKICBoZWFkcy5mb3JFYWNoKHg9Pnt4LnN0eWxlLmZvbnRTaXplPSh4LmNsYXNzTGlzdC5jb250YWlucygnaGVhZCcpP2Jlc3QqMC45NTpiZXN0KjEuMDUpKydweCd9KTsKICBib2R5LnN0eWxlLmhlaWdodD0objw9Mj9saCpidWRnZXQ6bGgqMTUpKydweCc7CiAge2xldCBmcz1iZXN0LGc9MDtjb25zdCB1c2VkPSgpPT57bGV0IHQ9MDtbLi4uYm9keS5jaGlsZHJlbl0uZm9yRWFjaChjPT57dCs9Yy5zY3JvbGxIZWlnaHR9KTtyZXR1cm4gdH07d2hpbGUoZysrPDI1JiZmcz44JiZ1c2VkKCk+Ym9keS5jbGllbnRIZWlnaHQrMSl7ZnMqPTAuOTc7dHh0cy5mb3JFYWNoKHQ9Pnt0LnN0eWxlLmZvbnRTaXplPWZzKydweCd9KTtoZWFkcy5mb3JFYWNoKHg9Pnt4LnN0eWxlLmZvbnRTaXplPSh4LmNsYXNzTGlzdC5jb250YWlucygnaGVhZCcpP2ZzKjAuOTU6ZnMqMS4wNSkrJ3B4J30pfX0KICBpZihuPD0yKXtib2R5LnN0eWxlLmRpc3BsYXk9J2ZsZXgnO2JvZHkuc3R5bGUuZmxleERpcmVjdGlvbj0nY29sdW1uJztib2R5LnN0eWxlLmp1c3RpZnlDb250ZW50PSdjZW50ZXInfQogIGVsLnN0eWxlLnNldFByb3BlcnR5KCctLWZzJyxiZXN0KydweCcpfQpsZXQgaW89bnVsbDsKZnVuY3Rpb24gbWFrZVBhZ2VzKHAxLHAyLHJlc3VtZSxpZCl7cGFnZXMuaW5uZXJIVE1MPScnO2lmKGlvKWlvLmRpc2Nvbm5lY3QoKTsKICBpbz1uZXcgSW50ZXJzZWN0aW9uT2JzZXJ2ZXIoZXM9Pntlcy5mb3JFYWNoKGU9PntpZihlLmlzSW50ZXJzZWN0aW5nJiZlLnRhcmdldC5kYXRhc2V0LmxvYWRlZCE9PScxJyYmIWUudGFyZ2V0Ll9idXN5KXtjb25zdCBlbD1lLnRhcmdldDtlbC5fYnVzeT0xO2NvbnN0IG49K2VsLmRhdGFzZXQubXVzaGFmUGFnZTtnZXRQYWdlKG4pLnRoZW4oYT0+e2ZpbGxQYWdlKGVsLGEsbik7ZWwuX2J1c3k9MH0pLmNhdGNoKCgpPT57ZWwuX2J1c3k9MDtlbC5xdWVyeVNlbGVjdG9yKCcubXAtYm9keScpLmlubmVySFRNTD0nPGRpdiBjbGFzcz0ibXAtbG9hZGluZyI+2KrYudiw2LEg2KrYrdmF2YrZhCDYp9mE2LXZgdit2Kkg4oCUINiq2K3ZgtmCINmF2YYg2KfZhNin2KrYtdin2YQ8L2Rpdj4nfSl9fSl9LHtyb290TWFyZ2luOic5MDBweCAwcHgnfSk7CiAgZm9yKGxldCBuPXAxO248PXAyO24rKyl7Y29uc3QgZWw9ZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYXJ0aWNsZScpO2VsLmNsYXNzTmFtZT0nbXAtcGFnZSBwYWdlJztlbC5kYXRhc2V0Lm11c2hhZlBhZ2U9bjtlbC5pbm5lckhUTUw9JzxkaXYgY2xhc3M9Im1wLXRvcCI+PHNwYW4+PC9zcGFuPjxzcGFuPjwvc3Bhbj48L2Rpdj48ZGl2IGNsYXNzPSJtcC1ib2R5Ij48L2Rpdj48ZGl2IGNsYXNzPSJtcC1ubyI+PHNwYW4+JythcihuKSsnPC9zcGFuPjwvZGl2Pic7cGFnZXMuYXBwZW5kQ2hpbGQoZWwpO2NvbnN0IFc9ZWwuY2xpZW50V2lkdGgtMzA7Y29uc3QgYm9keT1lbC5xdWVyeVNlbGVjdG9yKCcubXAtYm9keScpO2JvZHkuc3R5bGUuaGVpZ2h0PShXKihuPD0yPzAuMTI1Kjg6MC4wOTg1KjE1KSkrJ3B4Jztib2R5LmlubmVySFRNTD0nPGRpdiBjbGFzcz0ibXAtbG9hZGluZyIgc3R5bGU9ImhlaWdodDoxMDAlIj7YrNin2LHZjSDYp9mE2KrYrdmF2YrZhOKApjwvZGl2Pic7aW8ub2JzZXJ2ZShlbCl9CiAgY29uc3QgdD1bLi4ucGFnZXMucXVlcnlTZWxlY3RvckFsbCgnLm1wLXBhZ2UnKV0uZmluZChwPT4rcC5kYXRhc2V0Lm11c2hhZlBhZ2U9PT0rcmVzdW1lKXx8cGFnZXMuZmlyc3RDaGlsZDsKICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCk9PntpZih0KXQuc2Nyb2xsSW50b1ZpZXcoe2Jsb2NrOidzdGFydCcsYmVoYXZpb3I6J2F1dG8nfSk7b2JzZXJ2ZVJlYWRpbmdQYWdlcygpfSl9CndpbmRvdy5vcGVuU3VyYWg9YXN5bmMgZnVuY3Rpb24oaWQpe2NvbnN0IGN1cnJlbnQ9c3VyYWhzLmZpbmQocz0+cy5pZD09PWlkKTtsZXQgbGFzdD1udWxsO3RyeXtsYXN0PUpTT04ucGFyc2UobG9jYWxTdG9yYWdlLmdldEl0ZW0oJ3F1cmFuX2xhc3RfcmVhZGluZycpfHwnbnVsbCcpfWNhdGNoKGUpe30KICBsaWJyYXJ5LnN0eWxlLmRpc3BsYXk9J25vbmUnO3JlYWRlci5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWRlclRpdGxlJykudGV4dENvbnRlbnQ9Y3VycmVudC5uYW1lO3BhZ2VzLmlubmVySFRNTD0nPGRpdiBjbGFzcz0ibG9hZGluZyI+2KzYp9ix2Y0g2KrYrdmF2YrZhCDYp9mE2LXZgdit2KfYqi4uLjwvZGl2Pic7CiAgdHJ5e2NvbnN0IGo9KGF3YWl0IChhd2FpdCBmZXRjaCgnaHR0cHM6Ly9hcGkuYWxxdXJhbi5jbG91ZC92MS9zdXJhaC8nK2lkKycvcXVyYW4tdXRobWFuaScpKS5qc29uKCkpLmRhdGE7Y29uc3QgcGdzPWouYXlhaHMubWFwKGE9PmEucGFnZSk7Y29uc3QgcDE9TWF0aC5taW4uYXBwbHkobnVsbCxwZ3MpLHAyPU1hdGgubWF4LmFwcGx5KG51bGwscGdzKTsKICAgIGNvbnN0IHJlc3VtZT1sYXN0JiYrbGFzdC5pZD09PWlkJiZsYXN0LnBhZ2U+PXAxJiZsYXN0LnBhZ2U8PXAyP2xhc3QucGFnZTpwMTtzZXRMYXN0UmVhZGluZyhpZCxyZXN1bWUpO21ha2VQYWdlcyhwMSxwMixyZXN1bWUsaWQpfQogIGNhdGNoKGUpe3BhZ2VzLmlubmVySFRNTD0nPGRpdiBjbGFzcz0iZW1wdHkiPtiq2LnYsNixINiq2K3ZhdmK2YQg2KfZhNiz2YjYsdipLiDYqtit2YLZgiDZhdmGINin2YTYp9iq2LXYp9mELjwvZGl2Pid9fTsKd2luZG93LnNldEZvbnQ9ZnVuY3Rpb24odil7Zm9udD1NYXRoLm1heCgyNCxNYXRoLm1pbig0NCx2KSk7bG9jYWxTdG9yYWdlLnNldEl0ZW0oJ3F1cmFuX3JlYWRlcl9mb250Jyxmb250KTtkb2N1bWVudC5kb2N1bWVudEVsZW1lbnQuc3R5bGUuc2V0UHJvcGVydHkoJy0tbXAtbWF4JywoNDIwKyhmb250LTI0KSoxNikrJ3B4Jyk7cmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpPT5kb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcubXAtcGFnZScpLmZvckVhY2goZml0KSl9Owp3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywoKT0+e2NsZWFyVGltZW91dCh3aW5kb3cuX21wUik7d2luZG93Ll9tcFI9c2V0VGltZW91dCgoKT0+ZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLm1wLXBhZ2UnKS5mb3JFYWNoKGZpdCksMTUwKX0pOwp0cnl7c2V0Rm9udChmb250KX1jYXRjaChlKXt9CmNvbnN0IHJlZml0QWxsPSgpPT5kb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcubXAtcGFnZScpLmZvckVhY2goZml0KTt0cnl7ZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbihyZWZpdEFsbCk7ZG9jdW1lbnQuZm9udHMuYWRkRXZlbnRMaXN0ZW5lcignbG9hZGluZ2RvbmUnLCgpPT57Y2xlYXJUaW1lb3V0KHdpbmRvdy5fbXBGKTt3aW5kb3cuX21wRj1zZXRUaW1lb3V0KHJlZml0QWxsLDgwKX0pfWNhdGNoKGUpe30Kc2V0VGltZW91dChyZWZpdEFsbCwxMjAwKTtzZXRUaW1lb3V0KHJlZml0QWxsLDMwMDApOwp9KSgpOzwvc2NyaXB0PgoK";
  let quranUrl=null;
  function decodeQuran(){
    if(quranUrl) return quranUrl;
    const bin=atob(quranBase64);
    const bytes=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
    const html=new TextDecoder('utf-8').decode(bytes);
    quranUrl=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
    return quranUrl;
  }
  function openIntegratedQuran(){
    if(!frame) return;
    if(!frame.src) frame.src=decodeQuran();
    if(typeof window.showPage==='function') window.showPage('quran');
    else { document.querySelectorAll('.page').forEach(p=>{p.classList.remove('active');p.style.display='none'}); if(quranPage){quranPage.classList.add('active');quranPage.style.display='block'} }
    setTimeout(()=>{try{frame.contentWindow.postMessage({type:'quran-host-open'},'*')}catch(e){}},250);
  }
  function backToProgram(){
    if(typeof window.showPage==='function') window.showPage('prayer');
    else if(quranPage){quranPage.classList.remove('active');quranPage.style.display='none'}
  }
  if(quranBtn){
    quranBtn.onclick=function(e){e.preventDefault();openIntegratedQuran();};
  }
  if(back) back.addEventListener('click',backToProgram);
  window.addEventListener('beforeunload',()=>{if(quranUrl) URL.revokeObjectURL(quranUrl)});
  window.openIntegratedQuran=openIntegratedQuran;
})();
}catch(e){window.__jsErr&&window.__jsErr('block 15',e)}

try{
/* ===== Original inline script 16 ===== */

(function(){
  const $=id=>document.getElementById(id);
  const escText=s=>String((s!=null?s:''));
  const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const moodDefs={
    Happy:{emoji:'😊',label:'Happy',bear:'happy'},
    Calm:{emoji:'😌',label:'Calm',bear:'calm'},
    Excited:{emoji:'🤩',label:'Excited',bear:'excited'},
    Sad:{emoji:'😔',label:'Sad',bear:'sad'},
    Angry:{emoji:'😠',label:'Angry',bear:'angry'},
    Tired:{emoji:'😴',label:'Tired',bear:'sad'}
  };
  let editingTaskId=null, editingGoalId=null;
  function moodStore(){try{return JSON.parse(localStorage.getItem('habit_moods_v6')||'{}')||{}}catch(e){return {}}}
  function saveMoodStore(v){localStorage.setItem('habit_moods_v6',JSON.stringify(v))}
  function currentSelectedDate(){return typeof selectedDate!=='undefined'?selectedDate:new Date()}

  /* Calendar + mood redesigned as one visual module. */
  function renderV5Calendar(){
    const home=document.getElementById('home'); if(!home)return;
    const calendar=home.querySelector('.calendar.card'); const mood=home.querySelector('.mood.card');
    if(!calendar||!mood)return;
    const d=currentSelectedDate(); const today=new Date(); today.setHours(12,0,0,0);
    const start=new Date(d); start.setDate(d.getDate()-3); start.setHours(12,0,0,0);
    const ms=new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric'}).format(d);
    const full=window.formatAppDate(d);
    const days=[];
    for(let i=0;i<7;i++){const x=new Date(start);x.setDate(start.getDate()+i);days.push(x)}
    calendar.querySelector('.ar-month').textContent='';
    calendar.querySelector('.en-month').textContent=ms;
    const row=calendar.querySelector('#dateRow'); row.innerHTML=days.map(x=>{
      const k=iso(x),m=moodStore()[k],def=moodDefs[m];
      const isSel=k===iso(d),isToday=k===iso(today);
      return `<button type="button" class="date-btn ${isSel?'active':''} ${isToday?'today':''}" data-v5-date="${k}"><span class="date-pill">${x.getDate()}</span><span class="date-day">${new Intl.DateTimeFormat('en-US',{weekday:'short'}).format(x).toUpperCase()}</span>${def?`<span class="mini-mood">${def.emoji}</span>`:''}</button>`;
    }).join('');
    row.querySelectorAll('[data-v5-date]').forEach(b=>b.onclick=()=>{const parts=b.dataset.v5Date.split('-').map(Number);selectedDate=new Date(parts[0],parts[1]-1,parts[2],12);renderAll()});
    let chosen=moodStore()[iso(d)]||''; const def=moodDefs[chosen]||moodDefs.Calm;
    mood.querySelector('.mood-head span').textContent=full;
    const bear=mood.querySelector('#bear'); bear.className='bear '+def.bear;
    let cap=mood.querySelector('.mood-calendar-caption');
    if(!cap){cap=document.createElement('div');cap.className='mood-calendar-caption';mood.appendChild(cap)}
    cap.textContent=chosen?`${def.emoji} ${def.label} · ${full}`:`Choose the mood you feel · ${full}`;
  }
  function ensureMoodTrigger(){
    const mood=document.querySelector('#home .mood.card'); if(!mood)return;
    let btn=mood.querySelector('.mood-choice-trigger');
    if(!btn){
      btn=document.createElement('button');btn.type='button';btn.className='mood-choice-trigger';btn.innerHTML='<span class="mood-trigger-icon">😊</span><small>Choose the mood I feel</small>';
      const layout=mood.querySelector('.mood-layout'); layout&&layout.prepend(btn); btn.onclick=openMoodPicker;
    }
    const cur=moodStore()[iso(currentSelectedDate())]; const def=moodDefs[cur]||moodDefs.Calm;
    btn.querySelector('.mood-trigger-icon').textContent=def.emoji;
  }
  function ensureMoodPicker(){
    if($('moodPickerOverlay'))return;
    const o=document.createElement('div');o.id='moodPickerOverlay';o.innerHTML=`<section class="mood-picker-modal"><h2>Choose the mood I feel</h2><p>Your bear will react and your mood will be saved for this day.</p><div id="moodPickerGrid"></div><button type="button" id="moodPickerClose">Close</button></section>`;document.body.appendChild(o);
    o.addEventListener('click',e=>{if(e.target===o)o.classList.remove('show')});$('moodPickerClose').onclick=()=>o.classList.remove('show');
    const grid=$('moodPickerGrid');Object.entries(moodDefs).forEach(([key,v])=>{const b=document.createElement('button');b.type='button';b.dataset.mood=key;b.innerHTML=`<span class="big-mood">${v.emoji}</span><small>${v.label}</small>`;b.onclick=()=>{const all=moodStore();all[iso(currentSelectedDate())]=key;saveMoodStore(all);o.classList.remove('show');renderV5Calendar();ensureMoodTrigger();toast('Mood saved ✓')};grid.appendChild(b)});
  }
  function openMoodPicker(){ensureMoodPicker();const cur=moodStore()[iso(currentSelectedDate())]||'';document.querySelectorAll('#moodPickerGrid button').forEach(b=>b.classList.toggle('active',b.dataset.mood===cur));$('moodPickerOverlay').classList.add('show')}

  /* Main tasks: icon badge, notes, edit, delete. */
  function renderV5Tasks(){
    const list=$('taskList'); if(!list||typeof taskData!=='function')return;
    const d=currentSelectedDate(),tasks=taskData(d),done=tasks.filter(x=>x.done).length,pct=tasks.length?Math.round(done/tasks.length*100):0;
    $('summaryProgress')&&$('summaryProgress').style.setProperty('--p',pct+'%');if($('summaryPercent'))$('summaryPercent').textContent=pct+'%';if($('summaryMessage'))$('summaryMessage').textContent=pct===100?'رائع! أنجزت الكل 🎉':pct?`أنجزت ${done}/${tasks.length} مهام`:'ابدأ أول مهمة 🌱';
    list.innerHTML='';tasks.forEach(t=>{
      const li=document.createElement('li');li.className='task'+(t.done?' done':'');
      const isGoal=String(t.id||'').startsWith('goal-');
      li.innerHTML=`<button type="button" class="check ${t.done?'checked':''}">${t.done?'✓':''}</button><span class="task-icon">${escText(t.icon||'🎯')}</span><div class="task-main"><div class="task-name"></div>${t.note?`<div class="task-note"></div>`:''}</div><span class="task-actions"><button type="button" class="task-edit">✎</button>${t.type==='مخصص'||isGoal?'<button type="button" class="task-delete">🗑</button>':''}</span>`;
      li.querySelector('.task-name').textContent=t.name||t.text||'مهمة';if(t.note)li.querySelector('.task-note').textContent=t.note;
      li.querySelector('.check').onclick=()=>{const a=taskData(d),x=a.find(y=>y.id===t.id);if(!x)return;x.done=!x.done;saveTaskData(d,a);if(isGoal&&typeof data!=='undefined'){const g=data.daily.find(g=>'goal-'+g.id===x.id);if(g){g.done=x.done;save();}}renderV5Tasks()};
      li.querySelector('.task-edit').onclick=()=>openTaskEditor(t,d);
      const del=li.querySelector('.task-delete');if(del)del.onclick=()=>{saveTaskData(d,taskData(d).filter(x=>x.id!==t.id));if(isGoal&&typeof data!=='undefined'){data.daily=data.daily.filter(g=>'goal-'+g.id!==t.id);save()}renderV5Tasks();try{renderDaily()}catch(e){}};
      list.appendChild(li);
    });
  }
  function resetTaskModal(){editingTaskId=null;$('taskOverlay')&&$('taskOverlay').classList.remove('editing');$('taskOverlay')&&$('taskOverlay').querySelector('h2')&&( $('taskOverlay').querySelector('h2').textContent='إضافة مهمة جديدة');(function(){var __el=$('taskOverlay')&&$('taskOverlay').querySelector('.task-edit-title');__el&&__el.remove();})();if($('taskNameInput'))$('taskNameInput').value='';if($('taskNoteInput'))$('taskNoteInput').value='';selectedTaskIcon='⭐';if($('selectedTaskIcon'))$('selectedTaskIcon').textContent='⭐';$('taskEmojiPanel')&&$('taskEmojiPanel').classList.remove('show')}
  function openTaskEditor(t,d){
    editingTaskId=t.id;$('taskOverlay')&&$('taskOverlay').classList.add('show','editing');let modal=$('taskOverlay')&&$('taskOverlay').querySelector('.modal');if(modal&&!modal.querySelector('.task-edit-title')){const p=document.createElement('p');p.className='task-edit-title';p.textContent='تعديل المهمة والملاحظات';modal.insertBefore(p,modal.querySelector('label'))}if($('taskOverlay')&&$('taskOverlay').querySelector('h2'))$('taskOverlay').querySelector('h2').textContent='تعديل المهمة';$('taskNameInput').value=t.name||t.text||'';if($('taskNoteInput'))$('taskNoteInput').value=t.note||'';selectedTaskIcon=t.icon||'⭐';$('selectedTaskIcon').textContent=selectedTaskIcon;$('taskEmojiPanel')&&$('taskEmojiPanel').classList.remove('show')
  }
  function ensureTaskNoteField(){const modal=$('taskOverlay')&&$('taskOverlay').querySelector('.modal');if(!modal||$('taskNoteInput'))return;const ta=document.createElement('textarea');ta.id='taskNoteInput';ta.className='task-note-field';ta.placeholder='ملاحظة خاصة بهذه المهمة (اختياري)...';modal.querySelector('.selected-icon')&&modal.querySelector('.selected-icon').after(ta)}
  function saveV5Task(){
    const n=$('taskNameInput')&&$('taskNameInput').value.trim();if(!n){toast('اكتب اسم المهمة أولًا');return}const note=$('taskNoteInput')&&$('taskNoteInput').value.trim()||'';const d=currentSelectedDate();const arr=taskData(d);
    if(editingTaskId){const t=arr.find(x=>x.id===editingTaskId);if(t){t.name=n;t.icon=selectedTaskIcon;t.note=note;saveTaskData(d,arr);$('taskOverlay')&&$('taskOverlay').classList.remove('show','editing');renderV5Tasks();toast('تم تعديل المهمة ✓')}return}
    arr.push({id:'custom_'+Date.now(),name:n,icon:selectedTaskIcon,type:'مخصص',done:false,note});saveTaskData(d,arr);$('taskOverlay')&&$('taskOverlay').classList.remove('show','editing');resetTaskModal();renderV5Tasks();toast('تمت إضافة المهمة ✓');
  }

  /* Goals: icon + note + edit while preserving goal/main-task linking. */
  function renderV5Daily(){
    const date=$('dailyDate')&&$('dailyDate').value||new Date().toISOString().slice(0,10),a=(typeof data!=='undefined'?data.daily.filter(x=>x.date===date):[]),list=$('dailyList');if(!list)return;
    list.innerHTML=a.length?a.map(x=>`<article class="goal ${x.done?'done':''}"><input class="goal-check" type="checkbox" data-v5-goal-check="${x.id}" ${x.done?'checked':''}><span class="goal-icon">${escText(x.icon||'🎯')}</span><div><div class="goal-title"></div>${x.note?'<div class="goal-note"></div>':''}<small class="goal-meta">${x.link?'مرتبط بالمهام الرئيسية':'هدف خاص'}</small></div><span class="goal-actions"><button type="button" class="goal-edit" data-v5-goal-edit="${x.id}">✎</button><button type="button" class="goal-delete" data-v5-goal-delete="${x.id}">🗑</button></span></article>`).join(''):'<div class="empty">لا توجد أهداف لهذا اليوم. ابدأ بهدف صغير يصنع فرقًا.</div>';
    a.forEach(x=>{const el=list.querySelector(`[data-v5-goal-check="${x.id}"]`)&&list.querySelector(`[data-v5-goal-check="${x.id}"]`).closest('.goal');if(!el)return;el.querySelector('.goal-title').textContent=x.title;if(x.note)el.querySelector('.goal-note').textContent=x.note});
    list.querySelectorAll('[data-v5-goal-check]').forEach(b=>b.onchange=()=>{const x=data.daily.find(x=>x.id===b.dataset.v5GoalCheck);if(x){x.done=b.checked;save();renderV5Daily();updateProgress();if(x.link)syncGoalTasksForDate(x.date,true)}});
    list.querySelectorAll('[data-v5-goal-edit]').forEach(b=>b.onclick=()=>{const x=data.daily.find(x=>x.id===b.dataset.v5GoalEdit);if(!x)return;editingGoalId=x.id;$('dailyTitle').value=x.title;$('dailyIcon').value=x.icon||'🎯';const trig=document.querySelector('#dailyForm .icon-trigger');if(trig)trig.textContent=x.icon||'🎯';$('dailyLinkCheck').checked=!!x.link;const note=$('dailyGoalNoteInput');if(note)note.value=x.note||'';const add=$('dailyForm').querySelector('.compact-add');if(add)add.textContent='حفظ التعديل';$('dailyTitle').focus()});
    list.querySelectorAll('[data-v5-goal-delete]').forEach(b=>b.onclick=()=>{const x=data.daily.find(x=>x.id===b.dataset.v5GoalDelete);data.daily=data.daily.filter(x=>x.id!==b.dataset.v5GoalDelete);save();renderV5Daily();updateProgress();if(x&&x.link)syncGoalTasksForDate(x.date)});
    if(window.updateProgress)window.updateProgress();
  }
  function handleGoalSubmit(e){
    e.preventDefault();const title=$('dailyTitle')&&$('dailyTitle').value.trim();if(!title)return;const date=$('dailyDate')&&$('dailyDate').value||new Date().toISOString().slice(0,10),icon=$('dailyIcon')&&$('dailyIcon').value||'🎯',link=!!$('dailyLinkCheck')&&$('dailyLinkCheck').checked,note=$('dailyGoalNoteInput')&&$('dailyGoalNoteInput').value.trim()||'';
    if(editingGoalId){const x=data.daily.find(g=>g.id===editingGoalId);if(x){x.title=title;x.icon=icon;x.link=link;x.note=note;save();syncGoalTasksForDate(x.date);toast('تم تعديل الهدف ✓')}}else{data.daily.push({id:uid(),title,icon,date,link,done:false,note});save();syncGoalTasksForDate(date);toast('تمت إضافة الهدف ✓')}
    editingGoalId=null;$('dailyTitle').value='';$('dailyIcon').value='🎯';$('dailyLinkCheck').checked=false;if($('dailyForm .icon-trigger'))$('dailyForm .icon-trigger').textContent='🎯';if($('dailyGoalNoteInput'))$('dailyGoalNoteInput').value='';const add=$('dailyForm').querySelector('.compact-add');if(add)add.textContent='+ إضافة هدف';renderV5Daily();
  }

  function init(){
    const home=document.getElementById('home');if(!home)return;
    ensureTaskNoteField();ensureMoodPicker();ensureMoodTrigger();renderV5Calendar();renderV5Tasks();renderV5Daily();
    const tf=$('taskOverlay');if(tf){$('openTaskModal')&&$('openTaskModal').addEventListener('click',()=>{resetTaskModal();tf.classList.add('show')},true);$('saveTask')&&$('saveTask').addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();saveV5Task()},true);$('cancelTask')&&$('cancelTask').addEventListener('click',()=>{resetTaskModal()},true)}
    const df=$('dailyForm');if(df){df.onsubmit=handleGoalSubmit}
    /* Keep the redesigned home module synced when other home actions rerender. */
    const oldRenderAll=window.renderAll;
    if(typeof oldRenderAll==='function'&&!window.__v5RenderWrapped){window.__v5RenderWrapped=true;window.renderAll=function(){oldRenderAll();setTimeout(()=>{ensureMoodTrigger();renderV5Calendar();renderV5Tasks();renderV5Daily()},0)}}
    setTimeout(()=>{ensureMoodTrigger();renderV5Calendar();renderV5Tasks();renderV5Daily()},80);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.v5HomeRefresh=()=>{renderV5Calendar();ensureMoodTrigger();renderV5Tasks();renderV5Daily()};
})();
}catch(e){window.__jsErr&&window.__jsErr('block 16',e)}

try{
/* ===== Original inline script 17 ===== */

(function(){
'use strict';
const $=id=>document.getElementById(id),GOALS_KEY='myGoals_v3',IDEAS_KEY='goal_daily_ideas_v1';let editingId=null;
const dayKey=d=>{const x=new Date(d);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`};const read=(key,fallback)=>{try{const v=JSON.parse(localStorage.getItem(key));return v&&typeof v==='object'?v:fallback}catch(_){return fallback}};const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch(_){}};const esc=v=>{const e=document.createElement('div');e.textContent=v||'';return e.innerHTML};
function currentDate(){return dayKey(typeof selectedDate!=='undefined'?selectedDate:new Date())}function taskList(){return taskData(selectedDate)}
function enhancedRenderTasks(){const s=taskStats(selectedDate),list=$('taskList');if(!list)return;list.innerHTML='';$('summaryProgress').style.setProperty('--p',s.p+'%');$('summaryPercent').textContent=s.p+'%';$('summaryMessage').textContent=s.p===100?'رائع! أنجزت الكل 🎉':s.p?`أنجزت ${s.done}/${s.total} مهام`:'ابدأ أول مهمة 🌱';s.tasks.forEach(task=>{const li=document.createElement('li');li.className='task'+(task.done?' done':'');li.innerHTML=`<button class="check ${task.done?'checked':''}" type="button">✓</button><span class="task-icon">${esc(task.icon||'⭐')}</span><span class="task-main"><span class="task-name">${esc(task.name)}</span>${task.note?`<span class="task-note-preview">📝 ${esc(task.note)}</span>`:''}</span><span class="task-actions"><button class="task-action note" type="button" title="ملاحظة">📝</button><button class="task-action edit" type="button" title="تعديل">✏️</button><button class="task-action delete" type="button" title="حذف">🗑️</button></span>`;li.querySelector('.check').onclick=()=>{const all=taskList(),item=all.find(x=>x.id===task.id);if(!item)return;item.done=!item.done;saveTaskData(selectedDate,all);syncGoalDone();enhancedRenderTasks()};li.querySelector('.note').onclick=()=>openEditor(task,'note');li.querySelector('.edit').onclick=()=>openEditor(task,'edit');li.querySelector('.delete').onclick=()=>{if(confirm(`حذف مهمة «${task.name}»؟`)){if(String(task.id||'').startsWith('goal-')&&typeof window.markDeletedLinkedTask==='function')window.markDeletedLinkedTask(task.id,currentDate());saveTaskData(selectedDate,taskList().filter(t=>t.id!==task.id));enhancedRenderTasks()}};list.appendChild(li)})}
function openEditor(task,mode){editingId=task.id;$('taskEditTitle').textContent=mode==='note'?'ملاحظة المهمة':'تعديل المهمة';$('taskEditHint').textContent=mode==='note'?'اكتب ملاحظة خاصة بهذه المهمة.':'يمكنك تعديل الاسم وإضافة ملاحظة.';$('taskEditName').value=task.name||'';$('taskEditName').disabled=mode==='note';$('taskEditNote').value=task.note||'';$('taskEditOverlay').classList.add('show');setTimeout(()=>$(mode==='note'?'taskEditNote':'taskEditName').focus(),0)}function closeEditor(){$('taskEditOverlay').classList.remove('show');editingId=null}
function syncGoalsToHome(date){if(typeof taskData!=='function'||typeof saveTaskData!=='function')return;const goals=read(GOALS_KEY,{daily:[]}),linked=(goals.daily||[]).filter(g=>g.date===date&&g.link&&!(typeof window.isDeletedLinkedTask==='function'&&window.isDeletedLinkedTask('goal-'+g.id,date))),d=new Date(date+'T12:00:00'),tasks=taskData(d);const validIds=new Set(linked.map(g=>'goal-'+g.id));for(let i=tasks.length-1;i>=0;i--){const id=String(tasks[i].id||'');if(id.startsWith('goal-')&&!validIds.has(id))tasks.splice(i,1)}linked.forEach(g=>{const id='goal-'+g.id;let task=tasks.find(t=>String(t.id)===id);if(!task)tasks.push({id,name:g.title,icon:g.icon||'🎯',type:'مخصص',done:!!g.done,note:g.note||''});else{task.name=g.title;task.icon=g.icon||'🎯';task.done=!!g.done;task.note=g.note||''}});saveTaskData(d,tasks);if(currentDate()===date)enhancedRenderTasks()}
function syncGoalDone(){const date=currentDate(),goals=read(GOALS_KEY,{daily:[]}),tasks=taskList();let changed=false;(goals.daily||[]).forEach(g=>{if(g.date!==date||!g.link)return;const task=tasks.find(t=>String(t.id)==='goal-'+g.id);if(task&&g.done!==!!task.done){g.done=!!task.done;changed=true}});if(changed)write(GOALS_KEY,goals)}
function ensureIdeas(){const mount=$('dailyIdeasMount');if(!mount)return;let box=$('dailyIdeasBox');if(!box){box=document.createElement('section');box.id='dailyIdeasBox';box.className='period-ideas-box';box.dataset.type='daily';box.innerHTML='<h3>💡 مساحة أفكاري</h3><p>أفكارك وملاحظاتك الخاصة بهذا اليوم فقط.</p><textarea id="dailyIdeasText" placeholder="اكتب أفكارك هنا..."></textarea><div class="period-ideas-actions"><div class="period-emoji-wrap"><button type="button" class="period-emoji-btn" aria-label="إضافة إيموجي" title="إضافة إيموجي">😊</button><div class="period-emoji-panel" role="dialog"><div class="period-emoji-tabs"></div><div class="period-emoji-grid"></div></div></div><span class="period-ideas-status daily-ideas-status" id="dailyIdeasStatus"></span><button type="button" class="period-ideas-save" id="dailyIdeasSave">حفظ الأفكار</button></div>';mount.appendChild(box);const saveIdeas=()=>{const db=read(IDEAS_KEY,{}),key=$('dailyDate')&&$('dailyDate').value||currentDate(),value=$('dailyIdeasText').value.trim();if(value)db[key]=$('dailyIdeasText').value;else delete db[key];write(IDEAS_KEY,db)};$('dailyIdeasText').addEventListener('input',saveIdeas);$('dailyIdeasSave').onclick=()=>{saveIdeas();$('dailyIdeasStatus').textContent='تم الحفظ ✓';setTimeout(()=>{$('dailyIdeasStatus').textContent=''},900)}}else if(!box.querySelector('.period-emoji-wrap')){const actions=box.querySelector('.period-ideas-actions');actions&&actions.insertAdjacentHTML('afterbegin','<div class="period-emoji-wrap"><button type="button" class="period-emoji-btn" aria-label="إضافة إيموجي" title="إضافة إيموجي">😊</button><div class="period-emoji-panel" role="dialog"><div class="period-emoji-tabs"></div><div class="period-emoji-grid"></div></div></div>')}if(typeof window.bindPeriodIdeasEmoji==='function')window.bindPeriodIdeasEmoji(box,$('dailyIdeasText'))}
function loadIdeas(){ensureIdeas();const textarea=$('dailyIdeasText'),key=$('dailyDate')&&$('dailyDate').value||currentDate();if(textarea&&document.activeElement!==textarea)textarea.value=read(IDEAS_KEY,{})[key]||''}
function init(){window.renderTasks=enhancedRenderTasks;$('cancelTaskEdit').onclick=closeEditor;$('taskEditOverlay').onclick=e=>{if(e.target===$('taskEditOverlay'))closeEditor()};$('saveTaskEdit').onclick=()=>{if(!editingId)return;const all=taskList(),task=all.find(t=>t.id===editingId);if(!task)return closeEditor();const name=$('taskEditName').value.trim();if(!$('taskEditName').disabled&&!name){toast('اكتب اسم المهمة أولًا');return}if(!$('taskEditName').disabled)task.name=name;task.note=$('taskEditNote').value.trim();saveTaskData(selectedDate,all);closeEditor();enhancedRenderTasks();toast('تم حفظ تعديل المهمة ✓')};ensureIdeas();loadIdeas();syncGoalsToHome($('dailyDate')&&$('dailyDate').value||currentDate());$('dailyDate')&&$('dailyDate').addEventListener('change',()=>setTimeout(()=>{loadIdeas();syncGoalsToHome($('dailyDate').value)},0));$('todayBtn')&&$('todayBtn').addEventListener('click',()=>setTimeout(()=>{loadIdeas();syncGoalsToHome($('dailyDate')&&$('dailyDate').value||currentDate())},0));document.addEventListener('click',e=>{if(e.target.closest('[data-calendar-date]'))setTimeout(()=>{loadIdeas();syncGoalsToHome($('dailyDate')&&$('dailyDate').value||currentDate())},0)});$('dailyForm')&&$('dailyForm').addEventListener('submit',()=>setTimeout(()=>syncGoalsToHome($('dailyDate')&&$('dailyDate').value||currentDate()),0),true);enhancedRenderTasks()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
}catch(e){window.__jsErr&&window.__jsErr('block 17',e)}

try{
/* ===== Original inline script 18 ===== */

(function(){
  'use strict';
  const q=id=>document.getElementById(id);
  const DARK_KEY='global-dark-mode-v1';
  function isDark(){return localStorage.getItem(DARK_KEY)==='1';}
  function applyGlobalTheme(on){
    const value=!!on;
    document.documentElement.classList.toggle('global-dark',value);
    document.body.classList.toggle('global-dark',value);
    document.body.classList.toggle('home-night',value);
    const home=q('homeThemeToggle'); if(home){home.classList.toggle('active',value);home.textContent=value?'☀':'☾';}
    const protect=q('protectRoot'); if(protect)protect.setAttribute('data-theme',value?'dark':'light');
    const old=q('themeBtn'); if(old)old.textContent=value?'☀️':'🌙';
  }
  function setGlobalTheme(){const on=!isDark();localStorage.setItem(DARK_KEY,on?'1':'0');applyGlobalTheme(on);}
  window.__applyGlobalTheme=applyGlobalTheme;
  window.toggleTheme=setGlobalTheme;
  applyGlobalTheme(isDark());
  q('homeThemeToggle')&&q('homeThemeToggle').addEventListener('click',setGlobalTheme);

  // Rename the bottom navigation entry and make its icon a timer.
  const nav=document.querySelector('.main-bottom-nav button[data-page="focusFlow"]');
  if(nav){const spans=nav.querySelectorAll('span');if(spans[0])spans[0].textContent='⏱️';if(spans[1])spans[1].textContent='المهام';}
  const focusTitle=document.querySelector('#focusFlowPage .page-head h1'); if(focusTitle)focusTitle.textContent='المهام والمؤقت';

  // Reliable home task tabs, including the history tab.
  const tasksTab=q('tasksTab'), historyTab=q('historyTab'), tasksPanel=q('tasksPanel'), historyPanel=q('historyPanel');
  function showHomeTasks(){tasksTab&&tasksTab.classList.add('active');historyTab&&historyTab.classList.remove('active');tasksPanel&&tasksPanel.classList.remove('hidden');historyPanel&&historyPanel.classList.add('hidden');}
  function showHomeHistory(){tasksTab&&tasksTab.classList.remove('active');historyTab&&historyTab.classList.add('active');tasksPanel&&tasksPanel.classList.add('hidden');historyPanel&&historyPanel.classList.remove('hidden');if(typeof window.renderHistory==='function')window.renderHistory();else if(typeof historyHTML==='function')historyHTML(q('historyList'));}
  tasksTab&&tasksTab.addEventListener('click',showHomeTasks,true); historyTab&&historyTab.addEventListener('click',showHomeHistory,true);

  // Reliable collapse/open behavior for the task history inside the Tasks page.
  const histToggle=q('taskHistToggle'), histWrap=q('taskHistWrap');
  histToggle&&histToggle.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();histWrap&&histWrap.classList.toggle('open');histToggle.classList.toggle('open');},true);
})();
}catch(e){window.__jsErr&&window.__jsErr('block 18',e)}

try{
/* ===== Original inline script 19 ===== */

(function(){
  'use strict';
  const q=id=>document.getElementById(id), KEY='global-dark-mode-v1';
  function apply(on){
    const value=!!on;
    localStorage.setItem(KEY,value?'1':'0');
    document.documentElement.classList.toggle('global-dark',value);
    document.body.classList.toggle('global-dark',value);
    document.body.classList.toggle('home-night',value);
    const h=q('homeThemeToggle'); if(h){h.classList.toggle('active',value);h.textContent=value?'☀':'☾';}
    const t=q('themeBtn'); if(t)t.textContent=value?'☀️':'🌙';
    const r=q('protectRoot'); if(r)r.setAttribute('data-theme',value?'dark':'light');
  }
  function toggle(){apply(localStorage.getItem(KEY)!=='1');}
  window.__forceGlobalThemeToggle=toggle;
  // Direct onclick assignment works even if another overlay or legacy listener exists.
  const h=q('homeThemeToggle');
  if(h){h.onclick=toggle;h.setAttribute('type','button');h.style.pointerEvents='auto';}
  const t=q('themeBtn'); if(t)t.onclick=toggle;
  apply(localStorage.getItem(KEY)==='1');
})();
}catch(e){window.__jsErr&&window.__jsErr('block 19',e)}

try{
/* ===== Original inline script 20 ===== */

(function(){
  const b=document.getElementById('homeThemeToggle');
  if(!b)return;
  document.addEventListener('click',function(e){
    if(e.target===b || (e.target.closest&&e.target.closest('#homeThemeToggle'))){
      e.preventDefault();
      e.stopImmediatePropagation();
      (window.__forceGlobalThemeToggle&&window.__forceGlobalThemeToggle());
    }
  },true);
})();
}catch(e){window.__jsErr&&window.__jsErr('block 20',e)}

try{
/* ===== Original inline script 21 ===== */

(function(){
 'use strict';
 const LANG_KEY='app-language-v1', sheet=document.getElementById('languageSheet'), btn=document.getElementById('settingsMenuBtn');
 const dict={
  ar:{settings:'الإعدادات واللغة',home:'الرئيسية',prayer:'الصلوات',goals:'الأهداف',protect:'Protect',tasks:'المهام',money:'مصروفاتي',addTask:'إضافة مهمة',todayTasks:'مهام اليوم',history:'سجل الإنجاز',notes:'ملاحظات اليوم',save:'حفظ الملاحظة',weekly:'Weekly',monthly:'Monthly',mood:'كيف تشعر اليوم؟',theme:'النظام الليلي'},
  en:{settings:'Settings & Language',home:'Home',prayer:'Prayers',goals:'Goals',protect:'Protect',tasks:'Tasks',money:'Expenses',addTask:'Add task',todayTasks:'Today tasks',history:'Achievement log',notes:'Today notes',save:'Save note',weekly:'Weekly',monthly:'Monthly',mood:'How are you feeling?',theme:'Dark mode'},
  fr:{settings:'Réglages et langue',home:'Accueil',prayer:'Prières',goals:'Objectifs',protect:'Protect',tasks:'Tâches',money:'Dépenses',addTask:'Ajouter une tâche',todayTasks:'Tâches du jour',history:'Journal des réussites',notes:'Notes du jour',save:'Enregistrer',weekly:'Hebdomadaire',monthly:'Mensuel',mood:'Comment vous sentez-vous ?',theme:'Mode sombre'}
 };
 const exact={
  'الرئيسية':'home','الصلوات':'prayer','الأهداف':'goals','مصروفاتي':'money','الدراسة':'tasks','مهام اليوم':'todayTasks','سجل الإنجاز':'history','ملاحظات اليوم':'notes','حفظ الملاحظة':'save','Weekly':'weekly','Monthly':'monthly','How are you feeling?':'mood','الإعدادات':'settings','الإعدادات واللغة':'settings','إضافة مهمة':'addTask'
 };
 function current(){return localStorage.getItem(LANG_KEY)||'ar'}
 function translateText(lang){
   const d=dict[lang]||dict.ar;
   document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.body.dataset.language=lang;
   document.title=lang==='ar'?'عاداتي اليومية':lang==='en'?'My Daily Habits':'Mes habitudes quotidiennes';
   document.querySelectorAll('[data-language]').forEach(x=>x.classList.toggle('active',x.dataset.language===lang));
   const navMap={home:d.home,prayer:d.prayer,goals:d.goals,protect:d.protect,focusFlow:d.tasks,money:d.money};
   document.querySelectorAll('.main-bottom-nav button').forEach(b=>{const id=b.dataset.page;if(id&&navMap[id]){const sp=b.querySelectorAll('span');if(sp[1])sp[1].textContent=navMap[id]}});
   const set=(sel,text)=>document.querySelectorAll(sel).forEach(e=>{if(e)e.textContent=text});
   set('#languageTitle',d.settings);set('#homeThemeToggle',document.body.classList.contains('global-dark')?'☀':'☾');
   set('#tasksTab',d.todayTasks);set('#historyTab',d.history);set('#saveNote',d.save);set('#languageClose','×');
   const add=document.querySelector('#tasksPanel .add-task');if(add){add.dataset.langLabel=d.addTask;add.setAttribute('aria-label',d.addTask)}
   document.querySelectorAll('#tasksPanel .add-task').forEach(e=>{e.style.setProperty('--add-label',JSON.stringify(d.addTask))});
   document.querySelectorAll('.period[data-view="week"]').forEach(e=>e.textContent=d.weekly);document.querySelectorAll('.period[data-view="month"]').forEach(e=>e.textContent=d.monthly);
   const mood=document.querySelector('.mood-head h2');if(mood)mood.textContent=d.mood;
   const note=document.querySelector('#noteInput');if(note)note.placeholder=lang==='ar'?'اكتب ملاحظاتك عن يومك هنا...':lang==='en'?'Write your notes about today...':'Écrivez vos notes sur votre journée...';
   // Translate common exact labels without disturbing user-entered values.
   const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
   while(n=walker.nextNode()){const raw=n.nodeValue.trim();let key=exact[raw];if(!key){for(const source of Object.keys(dict)){for(const k of Object.keys(dict[source]))if(dict[source][k]===raw){key=k;break}if(key)break}}if(key&&d[key])n.nodeValue=n.nodeValue.replace(raw,d[key]);}
 }
 function open(){sheet.classList.add('open')};function close(){sheet.classList.remove('open')}
 btn&&btn.addEventListener('click',open);document.getElementById('languageClose')&&document.getElementById('languageClose').addEventListener('click',close);sheet&&sheet.addEventListener('click',e=>{if(e.target===sheet)close()});
 document.querySelectorAll('[data-language]').forEach(b=>b.addEventListener('click',()=>{localStorage.setItem(LANG_KEY,b.dataset.language);translateText(b.dataset.language);close()}));
 window.__applyLanguage=translateText;if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>translateText(current()),{once:true});else translateText(current());
})();
}catch(e){window.__jsErr&&window.__jsErr('block 21',e)}

try{
/* ===== Original inline script 22 ===== */

(function(){
 'use strict';
 const translations={
  'سجل الإنجاز اليومي':['Daily Achievement Log','Journal des réussites'],'المهام والمؤقت':['Tasks & Timer','Tâches et minuteur'],'مهام ومذاكرة':['Tasks & Study','Tâches et études'],'حدّد موادك الدراسية':['Choose your subjects','Choisissez vos matières'],'ملاحظات المواد':['Subject notes','Notes de matière'],'خطة المذاكرة — Focus Flow':['Study plan — Focus Flow','Plan d’étude — Focus Flow'],'مشاركة ومعاينة الصفحة':['Share and preview page','Partager et prévisualiser la page'],'إغلاق المعاينة':['Close preview','Fermer l’aperçu'],'تأكيد التأجيل':['Confirm reschedule','Confirmer le report'],'ملاحظة الحصة':['Session note','Note de session'],
  'الإحصائيات':['Statistics','Statistiques'],'ملخص إنجازك الحالي.':['Your current progress summary.','Résumé de votre progression.'],
  'إدارة بيانات البرنامج الأساسية.':['Manage the basic program data.','Gérer les données de base.'],'تعديل الاسم والصورة':['Edit name and photo','Modifier le nom et la photo'],
  'التسبيح والصلوات':['Dhikr & Prayers','Dhikr et prières'],'أسماء الله الحسنى':['Names of Allah','Noms d’Allah'],'احفظ حديثًا':['Learn a Hadith','Apprendre un hadith'],
  'حديثان جديدان يوميًا':['Two new hadiths daily','Deux hadiths par jour'],'تعلّم سيرتك':['Learn the Seerah','Découvrir la Sira'],'سيرة جديدة يوميًا':['A new Seerah story daily','Une nouvelle histoire par jour'],
  'ملخص عداد التسبيح':['Dhikr Counter Summary','Résumé du compteur de dhikr'],'نسبة إجمالي الأذكار لكل يوم — آخر 7 أيام':['Total dhikr per day — last 7 days','Dhikr total par jour — 7 derniers jours'],'إجمالي الأسبوع':['Weekly total','Total hebdomadaire'],
  'الأذكار والأدعية':['Adhkar & Duas','Adhkar et invocations'],'مواقيت الصلاة':['Prayer Times','Horaires de prière'],'اتجاه القبلة':['Qibla Direction','Direction de la Qibla'],'سجل الصلوات':['Prayer Log','Journal des prières'],'تحديث المواقيت':['Update prayer times','Actualiser les horaires'],
  'المصحف — السور والأجزاء والسجل وخططي':['Quran — Surahs, Juz, history and plans','Coran — sourates, juz, historique et plans'],'رحلة حفظ الأسماء الحسنى':['Names memorization journey','Parcours de mémorisation des noms'],'رحلة حفظ الأحاديث':['Hadith memorization journey','Parcours de mémorisation des hadiths'],
  'أذكارك اليومية في مكان واحد':['Your daily adhkar in one place','Vos adhkar quotidiens au même endroit'],'أذكار الصباح':['Morning adhkar','Adhkar du matin'],'أذكار المساء':['Evening adhkar','Adhkar du soir'],'حفظ التذكير':['Save reminder','Enregistrer le rappel'],'تجربة صوت التنبيه':['Test reminder sound','Tester le son du rappel'],
  'دخلك ومصروفاتك الشهرية في مكان واحد':['Your income and monthly expenses in one place','Vos revenus et dépenses mensuelles au même endroit'],'سجل الأشهر':['Monthly archive','Archive mensuelle'],'متزامن':['Synced','Synchronisé'],'التاريخ':['Date','Date'],'الشهر':['Month','Mois'],'أرشيف السنوات':['Year archive','Archive annuelle'],
  'الدخل الشهري':['Monthly income','Revenus mensuels'],'المرتب الأساسي':['Basic salary','Salaire de base'],'دخل إضافي ١':['Extra income 1','Revenu supplémentaire 1'],'دخل إضافي ٢':['Extra income 2','Revenu supplémentaire 2'],'إجمالي المرتبات':['Total income','Revenus totaux'],
  'المصروفات الثابتة':['Fixed expenses','Dépenses fixes'],'+ بند ثابت':['+ Fixed item','+ Poste fixe'],'إجمالي الثابتة:':['Fixed total:','Total fixe :'],'مصروفات يومية':['Daily expenses','Dépenses quotidiennes'],'+ إضافة مصروف':['+ Add expense','+ Ajouter une dépense'],'إجمالي اليومية:':['Daily total:','Total quotidien :'],
  'النتيجة':['Result','Résultat'],'إجمالي الدخل':['Total income','Revenus totaux'],'إجمالي المصروفات':['Total expenses','Dépenses totales'],'المتبقي':['Remaining','Reste'],'ملخص الإنفاق':['Spending summary','Résumé des dépenses'],'نسبة المصروفات من الدخل':['Expenses as % of income','Dépenses en % des revenus'],'من إجمالي المرتب':['Of total salary','Du salaire total'],'استثمار مقترح':['Suggested investment','Investissement suggéré'],'من المتبقي':['Of remaining amount','Du montant restant'],'صدقة + زكاة':['Charity + Zakat','Aumône + Zakat'],'نسب قابلة للتعديل':['Adjustable rates','Taux ajustables'],'نصائح ذكية':['Smart tips','Conseils intelligents'],'إجراءات':['Actions','Actions'],'حفظ ومزامنة':['Save & sync','Enregistrer et synchroniser'],'تقرير / PDF':['Report / PDF','Rapport / PDF'],'إغلاق الشهر':['Close month','Clôturer le mois'],
  'مهامك وحصص المذاكرة والطلاب في مكان واحد':['Tasks, study sessions and students in one place','Tâches, sessions d’étude et étudiants au même endroit'],'دائرة تركيزك اليومية — مهامك ومذاكرتك في مكان واحد':['Your daily focus circle — tasks and study in one place','Votre cercle de concentration — tâches et études au même endroit'],'مشاركة الصفحة و QR':['Share page & QR','Partager la page et QR'],'اختر مهمة أو حصة مذاكرة':['Choose a task or study session','Choisissez une tâche ou une session'],'بلا نشاط':['Idle','Inactif'],'إنهاء':['Finish','Terminer'],'تأجيل 5د':['Snooze 5 min','Reporter 5 min'],'تأجيل لموعد':['Reschedule','Reprogrammer'],'المهام':['Tasks','Tâches'],'الطلاب':['Students','Étudiants'],'مهامي':['My tasks','Mes tâches'],'إضافة مادة':['Add subject','Ajouter une matière'],'اسم المادة':['Subject name','Nom de la matière'],'إضافة المادة':['Add subject','Ajouter la matière'],
  'خطة اليوم —':['Today’s plan —','Plan du jour —'],'إنشاء جدول المذاكرة':['Create study schedule','Créer un planning d’étude'],'إضافة حصة مذاكرة للجدول':['Add study session','Ajouter une session d’étude'],'المدة (دقيقة)':['Duration (minutes)','Durée (minutes)'],'تصنيف البند':['Item type','Type d’élément'],'مذاكرة':['Study','Étude'],'استراحة':['Break','Pause'],'تطوير':['Development','Développement'],'واجب':['Homework','Devoir'],'ملاحظة (اختياري)':['Note (optional)','Note (facultative)'],'إضافة للجدول':['Add to schedule','Ajouter au planning'],'حصصي (بتايمر)':['My sessions (with timer)','Mes sessions (avec minuteur)'],'عرض الأسبوع':['Week view','Vue hebdomadaire'],'تصدير الخطة (طباعة / PDF)':['Export plan (Print / PDF)','Exporter le plan (Imprimer / PDF)'],'نظرة عامة':['Overview','Vue d’ensemble'],'توزيع اهتمامك بالمواد':['Subject focus distribution','Répartition de votre attention'],'التقويم':['Calendar','Calendrier'],'ملاحظات المواد':['Subject notes','Notes de matière'],'اختر مادة':['Choose a subject','Choisir une matière'],'ملاحظاتك':['Your notes','Vos notes'],'حفظ الملاحظة':['Save note','Enregistrer la note'],'سجل المذاكرة السابق':['Study history','Historique d’étude'],
  'اعتني بنفسك':['Take care of yourself','Prenez soin de vous'],'انضباط رقمي وعادات ومهام يومك':['Digital discipline, habits and daily tasks','Discipline numérique, habitudes et tâches quotidiennes'],'العادة الأولى':['First habit','Première habitude'],'العادة الثانية':['Second habit','Deuxième habitude'],'خطة اليوم':['Today’s plan','Plan du jour'],'الرئيسية':['Home','Accueil'],'الصلوات':['Prayers','Prières'],'الأهداف':['Goals','Objectifs'],'الدراسة':['Study','Étude'],'ملفك الشخصي':['Your profile','Votre profil'],'أضف اسمك وصورتك من الجهاز.':['Add your name and photo from your device.','Ajoutez votre nom et votre photo depuis votre appareil.'],'الاسم':['Name','Nom'],'الصورة الشخصية':['Profile photo','Photo de profil'],'إضافة مهمة جديدة':['Add new task','Ajouter une tâche'],'اكتب اسم المهمة واختر رمزًا.':['Enter a task name and choose an icon.','Saisissez le nom de la tâche et choisissez une icône.']
 };
 const reverse={}; for(const [ar,vals] of Object.entries(translations)){reverse[ar]=ar;vals.forEach((v,i)=>reverse[v]=ar)}
 function lang(){return localStorage.getItem('app-language-v1')||'ar'}
 function tr(raw,l){if(!raw)return raw;const ar=reverse[raw]||raw;return l==='ar'?ar:((translations[ar]&&translations[ar][l==='fr'?1:0])||raw)}
 function applyAll(){const l=lang();document.body.dataset.language=l;document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){const parent=n.parentElement;if(!parent||['SCRIPT','STYLE','TEXTAREA','INPUT','OPTION'].includes(parent.tagName))continue;const raw=n.nodeValue.trim();const val=tr(raw,l);if(val!==raw)n.nodeValue=n.nodeValue.replace(raw,val)}
  document.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(e=>{const v=e.getAttribute('placeholder');const x=tr(v,l);if(x!==v)e.setAttribute('placeholder',x)});
  document.querySelectorAll('[title]').forEach(e=>{const v=e.getAttribute('title'),x=tr(v,l);if(x!==v)e.setAttribute('title',x)});
  const add=document.querySelector('#tasksPanel .add-task');if(add){const text=l==='ar'?'إضافة مهمة':l==='fr'?'Ajouter une tâche':'Add task';add.setAttribute('aria-label',text);add.dataset.langLabel=text}
 }
 const old=window.__applyLanguage;window.__applyLanguage=function(l){localStorage.setItem('app-language-v1',l);(old&&old(l));setTimeout(applyAll,0)};
 document.querySelectorAll('[data-language]').forEach(b=>b.addEventListener('click',()=>setTimeout(applyAll,30)));
 document.querySelectorAll('.main-bottom-nav button[data-page]').forEach(b=>b.addEventListener('click',()=>setTimeout(applyAll,120)));
 let timer,observer;function startTranslationObserver(){if(observer)return;observer=new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(applyAll,120)});observer.observe(document.body,{childList:true,subtree:true});applyAll()}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startTranslationObserver,{once:true});else startTranslationObserver();
})();
}catch(e){window.__jsErr&&window.__jsErr('block 22',e)}

try{
/* ===== Original inline script 23 ===== */

(function(){
 'use strict';
 const KEY='app-device-mode-v1', sheet=document.getElementById('languageSheet');
 const title=document.getElementById('deviceModeTitle');
 const labels={ar:{title:'وضع العرض',auto:'تلقائي',phone:'📱 الهاتف',desktop:'💻 الكمبيوتر'},en:{title:'Display mode',auto:'Auto',phone:'📱 Phone',desktop:'💻 Computer'},fr:{title:'Mode d’affichage',auto:'Auto',phone:'📱 Téléphone',desktop:'💻 Ordinateur'}};
 function lang(){return localStorage.getItem('app-language-v1')||'ar'}
 function mode(){return localStorage.getItem(KEY)||'auto'}
 function apply(){let m=mode();if(m==='auto')m=matchMedia('(max-width: 700px)').matches?'phone':'desktop';document.body.classList.remove('device-phone','device-desktop');document.body.classList.add('device-'+m);document.body.dataset.deviceMode=mode();
  const l=labels[lang()]||labels.ar;if(title){title.textContent=l.title}document.querySelectorAll('.device-mode-option[data-device-mode]').forEach(b=>{b.textContent=l[b.dataset.deviceMode];b.classList.toggle('active',b.dataset.deviceMode===mode())});
 }
 document.querySelectorAll('.device-mode-option[data-device-mode]').forEach(b=>b.addEventListener('click',()=>{localStorage.setItem(KEY,b.dataset.deviceMode);apply()}));
 window.__applyDeviceMode=apply;window.addEventListener('resize',()=>{if(mode()==='auto')apply()});
 const oldLang=window.__applyLanguage;window.__applyLanguage=function(l){(oldLang&&oldLang(l));setTimeout(apply,0)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();
})();



/* ===== Qibla location and compass controller ===== */
(function(){
'use strict';
const KAABA={lat:21.422487,lon:39.826206};
let currentLocation=null,currentHeading=null,orientationBound=false,orientationPending=false,locationPending=false,orientationEpoch=0;
let orientationEventNames=[],compassState='idle',relativeAlphaStart=null,lastAbsoluteOrientationAt=0,lastLocationRequest=0;
const el=id=>document.getElementById(id),deg=v=>(v%360+360)%360;
function bearingToKaaba(lat,lon){const p1=lat*Math.PI/180,p2=KAABA.lat*Math.PI/180,dl=(KAABA.lon-lon)*Math.PI/180;return deg(Math.atan2(Math.sin(dl),Math.cos(p1)*Math.tan(p2)-Math.sin(p1)*Math.cos(dl))*180/Math.PI)}
function pageOpen(){const p=el('qiblaPage');return !p||p.classList.contains('active')}
function status(text){const node=el('qiblaLocationText');if(node)node.textContent=text}
function updateCompassReadouts(){
 const lat=el('qiblaLatitude'),lon=el('qiblaLongitude'),angle=el('qiblaAngle'),device=el('qiblaDeviceAngle');
 if(lat)lat.textContent=currentLocation?currentLocation.lat.toFixed(4):'—';
 if(lon)lon.textContent=currentLocation?currentLocation.lon.toFixed(4):'—';
 if(angle)angle.textContent=currentLocation?Math.round(currentLocation.bearing)+'°':'—';
 if(device)device.textContent=currentHeading===null?'—':Math.round(deg(currentHeading))+'°';
}
function updateCompassRose(){
 const rose=el('qiblaRose'),heading=currentHeading===null?0:currentHeading;
 if(rose)rose.style.transform=`rotate(${-heading}deg)`;
 document.querySelectorAll('#qiblaTicks .qibla-degree,#qiblaPage [data-compass-label]').forEach(label=>{label.style.transform=`translate(-50%,-50%) rotate(${heading}deg)`});
 updateCompassReadouts();
}
function buildCompassMarks(){const root=el('qiblaTicks');if(!root)return;root.dataset.ready='1';updateCompassRose()}
function showCalculatedDirection(){
 updateCompassRose();const needle=el('needle');
 if(!currentLocation){if(needle)needle.style.transform='';return}
 if(needle)needle.style.transform=`rotate(${deg(currentLocation.bearing-(currentHeading||0))}deg)`;
 const bearing=Math.round(currentLocation.bearing);
 if(compassState==='active')status('المؤشر متصل ببوصلة الهاتف. اتبعي رأس السهم حتى يشير إلى الكعبة.');
 else if(compassState==='denied')status('اسمحي للمتصفح باستخدام مستشعر الحركة حتى يتحرك المؤشر مع الهاتف.');
 else if(compassState==='unsupported')status('تم تحديد الاتجاه من موقعك، لكن مستشعر البوصلة غير مدعوم.');
 else if(compassState==='error')status('تعذر تشغيل البوصلة. راجعي إذن الحركة/الاتجاه في إعدادات المتصفح.');
 else status('تم تحديد موقعك. اضغطي «تشغيل مؤشر الهاتف» ليتحرك السهم مع اتجاهك.');
}
function orientationHandler(event){
 if(!currentLocation||!pageOpen()||!event)return;
 let heading=null,isAbsolute=false;
 let usesWebkitHeading=false;
 if(typeof event.webkitCompassHeading==='number'){heading=event.webkitCompassHeading;isAbsolute=true;usesWebkitHeading=true}
 else if(typeof event.alpha==='number'&&event.absolute===true){heading=360-event.alpha;isAbsolute=true}
 else if(typeof event.alpha==='number'){
  // Some Android browsers expose only a relative sensor. Use it as a fallback,
  // but never let it overwrite a fresh absolute compass reading.
  if(Date.now()-lastAbsoluteOrientationAt<3000)return;
  const raw=deg(360-event.alpha);if(relativeAlphaStart===null)relativeAlphaStart=raw;heading=deg(raw-relativeAlphaStart)
 }
 if(heading===null||!Number.isFinite(heading))return;
 const screenAngle=usesWebkitHeading?0:Number((screen.orientation&&screen.orientation.angle)||window.orientation||0);
 currentHeading=deg(heading+screenAngle);
 if(isAbsolute)lastAbsoluteOrientationAt=Date.now();
 const needle=el('needle');if(needle)needle.style.transform=`rotate(${deg(currentLocation.bearing-currentHeading)}deg)`;
 updateCompassRose();compassState='active';
 status('البوصلة تعمل. وجّهي الهاتف بحيث يشير رأس السهم إلى الكعبة.')
}
function stopOrientation(){
 orientationEpoch++;
 if(orientationBound)orientationEventNames.forEach(name=>window.removeEventListener(name,orientationHandler,true));
 orientationBound=false;orientationPending=false;orientationEventNames=[];relativeAlphaStart=null;lastAbsoluteOrientationAt=0;currentHeading=null;updateCompassRose();
 if(compassState==='active'||compassState==='waiting'||compassState==='requesting')compassState='idle';
 const button=el('qiblaLocationButton');if(button)button.disabled=false;
}
async function bindOrientation(){
 if(orientationBound)return true;if(orientationPending)return false;
 if(typeof DeviceOrientationEvent==='undefined'){compassState='unsupported';showCalculatedDirection();return false}
 orientationPending=true;const epoch=orientationEpoch;compassState='requesting';
 try{
  if(typeof DeviceOrientationEvent.requestPermission==='function'){
   const permission=await DeviceOrientationEvent.requestPermission();
   if(epoch!==orientationEpoch||!pageOpen()){orientationPending=false;return false}
   if(permission!=='granted'){orientationPending=false;compassState='denied';showCalculatedDirection();return false}
  }
  if(epoch!==orientationEpoch||!pageOpen()){orientationPending=false;return false}
  // Listen to both standard mobile sensor events: support for the absolute-event
  // property is inconsistent, and some phones emit only deviceorientation.
  orientationEventNames=['deviceorientationabsolute','deviceorientation'];
  orientationEventNames.forEach(name=>window.addEventListener(name,orientationHandler,true));
  orientationBound=true;orientationPending=false;compassState='waiting';showCalculatedDirection();return true
 }catch(e){if(epoch===orientationEpoch){orientationPending=false;compassState='error';showCalculatedDirection()}return false}
}
function requestLocation(){
 if(locationPending||!pageOpen())return;
 if(!window.isSecureContext&&location.hostname!=='localhost'&&location.hostname!=='127.0.0.1'){
   status('لا يمكن للمتصفح طلب الموقع من هذا الملف. افتح البرنامج من رابط HTTPS ثم اضغط الزر واسمح بالموقع.');return
 }
 if(!navigator.geolocation){compassState=typeof DeviceOrientationEvent==='undefined'?'unsupported':compassState;status('خدمة الموقع غير متاحة في هذا المتصفح. افتح البرنامج بمتصفح حديث عبر HTTPS وفعّل الموقع من الهاتف.');return}
 locationPending=true;const request=++lastLocationRequest;const button=el('qiblaLocationButton');if(button)button.disabled=true;
 status('جارٍ طلب إذن الموقع للحصول على اتجاه القبلة…');
 navigator.geolocation.getCurrentPosition(position=>{
   if(request!==lastLocationRequest)return;locationPending=false;if(button)button.disabled=false;
   if(!pageOpen())return;
   const lat=Number(position.coords.latitude),lon=Number(position.coords.longitude);
   if(!Number.isFinite(lat)||!Number.isFinite(lon)){currentLocation=null;status('تعذر قراءة إحداثيات صالحة من الهاتف.');return}
   currentLocation={lat,lon,bearing:bearingToKaaba(lat,lon)};showCalculatedDirection();
   if(compassState==='idle')status('تم تحديد موقعك. اضغطي «تشغيل مؤشر الهاتف» ليتحرك السهم مع اتجاهك.')
 },error=>{
   if(request!==lastLocationRequest)return;locationPending=false;if(button)button.disabled=false;
   currentLocation=null;currentHeading=null;const needle=el('needle');if(needle)needle.style.transform='';updateCompassRose();
   if(!pageOpen())return;
   if(error&&error.code===1){status('إذن الموقع محظور من المتصفح. يمكنك السماح به من إعدادات الموقع، أو حساب القبلة الآن بالإحداثيات اليدوية أدناه.');const form=el('qiblaManualForm'),toggle=el('qiblaManualToggle');if(form)form.hidden=false;if(toggle)toggle.setAttribute('aria-expanded','true');}
   else if(error&&error.code===3)status('لم يصل رد الموقع في الوقت المحدد. فعّل GPS من إعدادات الهاتف، ثم اضغط الزر مجدداً.');
   else status('تعذر الحصول على الموقع. فعّل GPS من إعدادات الهاتف، واسمح للموقع في المتصفح، ثم أعد المحاولة.')
 },{enableHighAccuracy:true,maximumAge:0,timeout:15000})
}
function setManualLocation(lat,lon){
  lat=Number(lat);lon=Number(lon);
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat < -90||lat > 90||lon < -180||lon > 180)return false;
  currentLocation={lat,lon,bearing:bearingToKaaba(lat,lon)};showCalculatedDirection();
  status('تم حساب الاتجاه. اتّبعي رأس السهم نحو الكعبة.');
  return true
 }
 function activateCompass(){bindOrientation()}
 function startFromUserAction(){bindOrientation();requestLocation()}
 function openQiblaAndStart(){if(typeof window.showPage==='function')window.showPage('qibla');startFromUserAction()}
function stopQibla(){lastLocationRequest++;locationPending=false;currentLocation=null;stopOrientation()}
function install(){
  buildCompassMarks();
  const button=el('qiblaLocationButton');if(button){button.textContent='📍 تحديد موقعي وتشغيل البوصلة';button.onclick=startFromUserAction}
  const compassButton=el('qiblaCompassButton');if(compassButton)compassButton.onclick=activateCompass;
  const manualToggle=el('qiblaManualToggle'),manualForm=el('qiblaManualForm'),manualLat=el('qiblaManualLat'),manualLon=el('qiblaManualLon');
  const citySelect=el('qiblaCitySelect'),cityCalculate=el('qiblaCityCalculate');if(cityCalculate)cityCalculate.onclick=()=>{const option=citySelect&&citySelect.selectedOptions&&citySelect.selectedOptions[0],lat=option&&option.dataset.lat,lon=option&&option.dataset.lon;if(!lat||!lon){status('اختَر مدينتك من القائمة أولاً.');if(citySelect)citySelect.focus();return}if(setManualLocation(lat,lon)){status(`تم حساب الاتجاه التقريبي من ${option.textContent.split(' — ')[0]}، اتبعي رأس السهم نحو الكعبة.`);manualForm.hidden=true;if(manualToggle)manualToggle.setAttribute('aria-expanded','false');if(typeof window.toast==='function')window.toast('تم حساب اتجاه القبلة من المدينة ✓')}};
  if(manualToggle&&manualForm)manualToggle.onclick=()=>{manualForm.hidden=!manualForm.hidden;manualToggle.setAttribute('aria-expanded',String(!manualForm.hidden));if(!manualForm.hidden&&manualLat)manualLat.focus()};
  const manualCancel=el('qiblaManualCancel');if(manualCancel&&manualForm&&manualToggle)manualCancel.onclick=()=>{manualForm.hidden=true;manualToggle.setAttribute('aria-expanded','false')};
  if(manualForm)manualForm.onsubmit=event=>{event.preventDefault();const ok=setManualLocation(manualLat&&manualLat.value,manualLon&&manualLon.value);if(!ok){status('تحقق من الإحداثيات: خط العرض بين -90 و90، وخط الطول بين -180 و180.');return}manualForm.hidden=true;if(manualToggle)manualToggle.setAttribute('aria-expanded','false');if(typeof window.toast==='function')window.toast('تم حساب اتجاه القبلة ✓')};
  const opener=el('openQiblaBtn');if(opener)opener.onclick=openQiblaAndStart;
  const qiblaPage=el('qiblaPage');if(qiblaPage&&typeof MutationObserver!=='undefined'){
   let wasOpen=pageOpen();
   new MutationObserver(()=>{const nowOpen=pageOpen();if(!nowOpen){if(wasOpen)stopQibla()}else if(!wasOpen){setTimeout(()=>{if(pageOpen()&&!currentLocation&&!locationPending)requestLocation()},0)}wasOpen=nowOpen}).observe(qiblaPage,{attributes:true,attributeFilter:['class','style']});
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
window.__deviceLocationFix={activateQibla:startFromUserAction,activateCompass,setManualLocation,openQiblaAndStart,stopQibla,bearingToKaaba,orientationHandler,getState:()=>({orientationBound,orientationEventNames:orientationEventNames.slice(),locationPending,compassState,bearing:currentLocation&&currentLocation.bearing,heading:currentHeading,location:currentLocation&&{lat:currentLocation.lat,lon:currentLocation.lon}})};
})();
}catch(e){window.__jsErr&&window.__jsErr('block 23',e)}

try{
/* ===== script block ===== */
/* V3: ensure the phone/desktop choice controls the layout even when the viewport is unusual. */
(function(){
  function refresh(){try{(window.__applyDeviceMode&&window.__applyDeviceMode())}catch(e){}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh();
})();
}catch(e){window.__jsErr&&window.__jsErr('block 24',e)}

try{
/* ===== script block (id=requested-money-rows-v11-js) ===== */
(function(){
 function setImp(el,props){
  if(!el)return;
  Object.keys(props).forEach(function(k){try{el.style.setProperty(k,props[k],'important')}catch(e){}});
 }
 function fixIncomeGrid(){
  document.querySelectorAll('#moneyRoot .income-grid').forEach(function(grid){
   setImp(grid,{display:'grid','grid-template-columns':'repeat(3,minmax(0,1fr))',gap:'6px','align-items':'end'});
   Array.prototype.forEach.call(grid.children,function(k){
    if(k.classList&&k.classList.contains('income-total')) setImp(k,{'grid-column':'1 / -1','min-width':'0'});
    else setImp(k,{'grid-column':'auto','min-width':'0'});
   });
  });
 }
 function fixFinanceRow(row){
  if(!row||!row.classList||!row.classList.contains('finance-row'))return;
  setImp(row,{
   display:'grid',
   'grid-template-columns':'minmax(0,1.15fr) minmax(0,.75fr) minmax(0,.95fr) 26px',
   'grid-template-rows':'auto','grid-auto-flow':'row','align-items':'center','gap':'4px',
   'width':'100%','max-width':'100%','height':'auto','min-height':'0',
   'padding':'5px','box-sizing':'border-box','overflow':'visible'
  });
  var name=row.querySelector('.item-name');
  setImp(name,{'grid-column':'1','grid-row':'1',height:'36px','min-height':'36px',width:'100%','min-width':'0','max-width':'100%',margin:'0',padding:'6px 6px','box-sizing':'border-box','font-size':'11px','white-space':'nowrap',overflow:'hidden','text-overflow':'ellipsis'});
  var amount=row.querySelector('.item-amount');
  setImp(amount,{'grid-column':'2','grid-row':'1',height:'36px','min-height':'36px',width:'100%','min-width':'0','max-width':'100%',margin:'0',padding:'6px 6px','box-sizing':'border-box','font-size':'11px','white-space':'nowrap',overflow:'hidden','text-overflow':'ellipsis'});
  var wrap=row.querySelector('.app-date-display-wrap');
  var dateDirect=row.querySelector('input.item-date');
  var dateEl=wrap||(dateDirect&&dateDirect.parentNode===row?dateDirect:null);
  if(dateEl) setImp(dateEl,{'grid-column':'3','grid-row':'1',width:'100%','min-width':'0',height:'36px','min-height':'36px','box-sizing':'border-box'});
  if(dateDirect) setImp(dateDirect,{'font-size':'11px','box-sizing':'border-box'});
  var del=row.querySelector('.delete');
  setImp(del,{'grid-column':'4','grid-row':'1',width:'24px','min-width':'24px',height:'32px','min-height':'32px',padding:'0',margin:'0'});
 }
 function fixAllRows(){
  document.querySelectorAll('#moneyRoot #fixedRows .finance-row, #moneyRoot #dailyRows .finance-row').forEach(fixFinanceRow);
 }
 function runFix(){fixIncomeGrid();fixAllRows()}
 runFix();
 setTimeout(runFix,0);setTimeout(runFix,150);setTimeout(runFix,500);
 window.addEventListener('load',runFix);
 document.addEventListener('DOMContentLoaded',runFix);
 window.addEventListener('resize',runFix);
 ['fixedRows','dailyRows'].forEach(function(id){
  var c=document.getElementById(id);
  if(c) new MutationObserver(runFix).observe(c,{childList:true,subtree:true});
 });
 var incomeGridEl=document.querySelector('#moneyRoot .income-grid');
 if(incomeGridEl) new MutationObserver(fixIncomeGrid).observe(incomeGridEl,{childList:true});
 document.addEventListener('click',function(e){
  if(e.target&&e.target.closest&&e.target.closest('[data-add="fixedRows"],[data-add="dailyRows"]')) setTimeout(runFix,0);
 });
})();
}catch(e){window.__jsErr&&window.__jsErr('block 25',e)}
