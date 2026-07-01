const weekdays = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const today = stripTime(new Date());
let visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);
const customKey = d => `agenda180:custom:${iso(d)}`;

function stripTime(d){ return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function iso(d){ return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function lastDay(year, month){ return new Date(year, month + 1, 0).getDate(); }
function storageKey(taskName, d){ return `agenda180:${iso(d)}:${taskName}`; }
function isDone(taskName, d){ return localStorage.getItem(storageKey(taskName,d)) === '1'; }
function setDone(taskName, d, value){ value ? localStorage.setItem(storageKey(taskName,d),'1') : localStorage.removeItem(storageKey(taskName,d)); }
function brDate(d){ return d.toLocaleDateString('pt-BR', { weekday:'long', day:'2-digit', month:'long', year:'numeric' }); }

function tasksForDate(d){
  const day = d.getDate();
  const wd = weekdays[d.getDay()];
  const daysInMonth = lastDay(d.getFullYear(), d.getMonth());
  const tasks = [];
  TASK_RULES.daily.forEach(t => tasks.push({ ...t, type:'Diária' }));
  TASK_RULES.weekly.forEach(t => { if(t.weekday === wd) tasks.push({ ...t, type:'Semanal' }); });
  TASK_RULES.monthly.forEach(t => {
    const start = Math.min(t.startDay, daysInMonth);
    const end = Math.min(t.endDay || t.startDay, daysInMonth);
    if(day >= start && day <= end) tasks.push({ ...t, type:'Mensal' });
  });
  return [...tasks, ...getCustomTasks(d)];
}
function getCustomTasks(d){
  try { return JSON.parse(localStorage.getItem(customKey(d)) || '[]').map(t => ({...t, type:'Extra'})); }
  catch { return []; }
}
function saveCustomTasks(d,tasks){ localStorage.setItem(customKey(d), JSON.stringify(tasks)); }

function completionForDate(d){
  const tasks = tasksForDate(d);
  if(!tasks.length) return null;
  const done = tasks.filter(t => isDone(t.name, d)).length;
  return Math.round((done / tasks.length) * 100);
}

function render(){
  document.getElementById('todayLabel').textContent = brDate(today).replace(/^./, c=>c.toUpperCase());
  renderToday(); renderCalendar(); renderWeek(); renderMonthSummary();
}

function renderToday(){
  const container = document.getElementById('todayTasks');
  const tasks = tasksForDate(today).sort((a,b)=>(a.time||'99:99').localeCompare(b.time||'99:99'));
  container.innerHTML = '';
  if(!tasks.length){ container.innerHTML = '<div class="empty">Nenhuma tarefa prevista para hoje.</div>'; }
  let done = 0;
  tasks.forEach(t => {
    const checked = isDone(t.name, today);
    if(checked) done++;
    const item = document.createElement('label');
    item.className = `task ${checked ? 'done' : ''}`;
    item.innerHTML = `<input type="checkbox" ${checked ? 'checked' : ''}><span class="check">${checked ? '✓' : ''}</span><div class="task-info"><div class="task-name">${t.name}</div><span class="badge">${t.category || t.type}</span></div><span class="time">${t.time || '--:--'}</span>${t.type==='Extra'?'<button class="delete" title="Excluir">×</button>':''}`;
    item.querySelector('input').addEventListener('change', e => { setDone(t.name, today, e.target.checked); render(); });
    const del = item.querySelector('.delete');
    if(del){ del.addEventListener('click', e => { e.preventDefault(); const custom = getCustomTasks(today).filter(x => x.name !== t.name); localStorage.removeItem(storageKey(t.name,today)); saveCustomTasks(today, custom); render(); }); }
    container.appendChild(item);
  });
  const pending = tasks.length - done;
  const pct = tasks.length ? Math.round(done/tasks.length*100) : 0;
  document.getElementById('doneCount').textContent = done;
  document.getElementById('pendingCount').textContent = pending;
  document.getElementById('productivity').textContent = `${pct}%`;
  document.getElementById('progressText').textContent = `${done} de ${tasks.length} tarefas concluídas`;
  document.getElementById('progressRing').style.background = `conic-gradient(var(--orange) 0 ${pct*3.6}deg, var(--purple2) ${pct*3.6}deg ${pct*3.6}deg, #ede7f6 ${pct*3.6}deg 360deg)`;
  let late = 0;
  for(let d=1; d<=today.getDate(); d++){
    const date = new Date(today.getFullYear(), today.getMonth(), d);
    tasksForDate(date).forEach(t => { if(date < today && !isDone(t.name,date)) late++; });
  }
  document.getElementById('lateCount').textContent = late;
  document.getElementById('streakCount').textContent = calcStreak();
}

function renderCalendar(){
  const cal = document.getElementById('calendar'); cal.innerHTML = '';
  const y = visibleMonth.getFullYear(), m = visibleMonth.getMonth();
  document.getElementById('monthTitle').textContent = visibleMonth.toLocaleDateString('pt-BR',{month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase());
  const firstCell = new Date(y,m,1 - new Date(y,m,1).getDay());
  for(let i=0;i<42;i++){
    const d = new Date(firstCell); d.setDate(firstCell.getDate()+i);
    const pct = completionForDate(d);
    const cell = document.createElement('div');
    let status = '';
    if(pct !== null && d <= today){ status = pct >= 80 ? 'good' : pct >= 50 ? 'regular' : 'bad'; }
    cell.className = `day ${d.getMonth()!==m?'out':''} ${iso(d)===iso(today)?'today':''} ${status}`;
    cell.textContent = d.getDate();
    cell.title = pct === null ? 'Sem tarefas' : `${pct}% concluído`;
    cal.appendChild(cell);
  }
}

function renderWeek(){
  const bars = document.getElementById('weekBars'); bars.innerHTML = '';
  const start = new Date(today); start.setDate(today.getDate()-6);
  let total = 0, count = 0;
  for(let i=0;i<7;i++){
    const d = new Date(start); d.setDate(start.getDate()+i);
    const pct = completionForDate(d) ?? 0;
    total += pct; count++;
    const wrap = document.createElement('div'); wrap.className='bar-wrap';
    wrap.innerHTML = `<div class="bar ${iso(d)===iso(today)?'todaybar':''}" style="--h:${Math.max(pct,4)}%"></div><span>${d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}</span>`;
    bars.appendChild(wrap);
  }
  document.getElementById('weekAverage').textContent = `${Math.round(total/count)}%`;
}

function renderMonthSummary(){
  const days = today.getDate(); let productive=0, done=0, total=0;
  for(let d=1;d<=days;d++){
    const date = new Date(today.getFullYear(), today.getMonth(), d);
    const tasks = tasksForDate(date); if(!tasks.length) continue;
    const dayDone = tasks.filter(t => isDone(t.name,date)).length;
    done += dayDone; total += tasks.length;
    if(dayDone/tasks.length >= .8) productive++;
  }
  const pctDone = total ? Math.round(done/total*100) : 0;
  document.getElementById('productiveDays').textContent = productive;
  document.getElementById('monthDonePct').textContent = `${pctDone}%`;
  document.getElementById('monthPendingPct').textContent = `${100-pctDone}%`;
  document.getElementById('monthStreak').textContent = `${calcStreak()} dias`;
}

function calcStreak(){
  let streak = 0;
  for(let i=0;i<60;i++){
    const d = new Date(today); d.setDate(today.getDate()-i);
    const pct = completionForDate(d);
    if(pct !== null && pct >= 80) streak++; else if(i>0) break;
  }
  return streak;
}

document.getElementById('prevMonth').onclick = () => { visibleMonth.setMonth(visibleMonth.getMonth()-1); render(); };
document.getElementById('nextMonth').onclick = () => { visibleMonth.setMonth(visibleMonth.getMonth()+1); render(); };
document.getElementById('todayBtn').onclick = () => { visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1); render(); };
document.getElementById('resetTodayBtn').onclick = () => { if(confirm('Limpar todas as marcações de hoje?')){ tasksForDate(today).forEach(t=>localStorage.removeItem(storageKey(t.name,today))); render(); }};
document.getElementById('themeBtn').onclick = () => { const next = document.documentElement.dataset.theme === 'dark' ? '' : 'dark'; document.documentElement.dataset.theme = next; localStorage.setItem('agenda180:theme', next); };
document.getElementById('addTaskBtn').onclick = () => document.getElementById('taskDialog').showModal();
document.getElementById('taskForm').addEventListener('submit', e => {
  const name = document.getElementById('taskName').value.trim();
  const time = document.getElementById('taskTime').value || '14:00';
  if(!name) return;
  const custom = getCustomTasks(today); custom.push({name, time, category:'Extra'}); saveCustomTasks(today, custom);
  document.getElementById('taskName').value=''; render();
});

document.documentElement.dataset.theme = localStorage.getItem('agenda180:theme') || '';
render();
