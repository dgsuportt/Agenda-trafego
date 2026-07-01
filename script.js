const weekdays = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const today = stripTime(new Date());
let visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);

function stripTime(d){ return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function iso(d){ return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function lastDay(year, month){ return new Date(year, month + 1, 0).getDate(); }
function storageKey(taskName, d){ return `agenda:${iso(d)}:${taskName}`; }
function isDone(taskName, d){ return localStorage.getItem(storageKey(taskName,d)) === '1'; }
function setDone(taskName, d, value){ value ? localStorage.setItem(storageKey(taskName,d),'1') : localStorage.removeItem(storageKey(taskName,d)); }
function brDate(d){ return d.toLocaleDateString('pt-BR', { weekday:'long', day:'2-digit', month:'long', year:'numeric' }); }

function tasksForDate(d){
  const day = d.getDate();
  const wd = weekdays[d.getDay()];
  const daysInMonth = lastDay(d.getFullYear(), d.getMonth());
  const tasks = [];

  TASK_RULES.daily.forEach(t => tasks.push({ name:t.name, type:'Diária' }));
  TASK_RULES.weekly.forEach(t => { if(t.weekday === wd) tasks.push({ name:t.name, type:'Semanal' }); });
  TASK_RULES.monthly.forEach(t => {
    const start = Math.min(t.startDay, daysInMonth);
    const end = Math.min(t.endDay || t.startDay, daysInMonth);
    if(day >= start && day <= end) tasks.push({ name:t.name, type:'Mensal' });
  });
  return tasks;
}

function render(){
  document.getElementById('todayLabel').textContent = `Hoje: ${brDate(today)}`;
  renderToday();
  renderCalendar();
}

function renderToday(){
  const container = document.getElementById('todayTasks');
  const tasks = tasksForDate(today);
  container.innerHTML = '';
  if(!tasks.length){ container.innerHTML = '<div class="empty">Nenhuma tarefa prevista para hoje.</div>'; return; }
  let done = 0;
  tasks.forEach(t => {
    const checked = isDone(t.name, today);
    if(checked) done++;
    const item = document.createElement('label');
    item.className = `task ${checked ? 'done' : ''}`;
    item.innerHTML = `<input type="checkbox" ${checked ? 'checked' : ''}><strong>${t.name}</strong><span class="badge">${t.type}</span>`;
    item.querySelector('input').addEventListener('change', e => { setDone(t.name, today, e.target.checked); render(); });
    container.appendChild(item);
  });
  document.getElementById('doneCount').textContent = done;
  document.getElementById('pendingCount').textContent = tasks.length - done;
}

function renderCalendar(){
  const cal = document.getElementById('calendar');
  cal.innerHTML = '';
  const y = visibleMonth.getFullYear();
  const m = visibleMonth.getMonth();
  document.getElementById('monthTitle').textContent = visibleMonth.toLocaleDateString('pt-BR', {month:'long', year:'numeric'}).replace(/^./, c=>c.toUpperCase());
  const start = new Date(y, m, 1);
  const firstCell = new Date(y, m, 1 - start.getDay());
  let lateCount = 0;
  for(let i=0;i<42;i++){
    const d = new Date(firstCell); d.setDate(firstCell.getDate()+i);
    const tasks = tasksForDate(d);
    const cell = document.createElement('div');
    cell.className = `day ${d.getMonth()!==m?'out':''} ${iso(d)===iso(today)?'today':''}`;
    cell.innerHTML = `<div class="date-number">${d.getDate()}</div>`;
    tasks.slice(0,5).forEach(t => {
      const done = isDone(t.name, d);
      const late = d < today && !done;
      if(late && d.getMonth()===m) lateCount++;
      const mini = document.createElement('div');
      mini.className = `mini-task ${done?'done':''} ${late?'late':''}`;
      mini.textContent = `${done ? '✓ ' : late ? '! ' : ''}${t.name}`;
      cell.appendChild(mini);
    });
    if(tasks.length>5){
      const more = document.createElement('div'); more.className='mini-task'; more.textContent=`+${tasks.length-5} tarefas`; cell.appendChild(more);
    }
    cal.appendChild(cell);
  }
  document.getElementById('lateCount').textContent = lateCount;
}

document.getElementById('prevMonth').addEventListener('click', () => { visibleMonth.setMonth(visibleMonth.getMonth()-1); render(); });
document.getElementById('nextMonth').addEventListener('click', () => { visibleMonth.setMonth(visibleMonth.getMonth()+1); render(); });
document.getElementById('todayBtn').addEventListener('click', () => { visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1); render(); });
render();
