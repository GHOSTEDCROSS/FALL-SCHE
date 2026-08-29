// Stride OS - Mobile PWA State & Application Logic Engine

const REAL_FALL_2026_CLASSES = [
  {
    id: 'c_che1510_lec',
    name: 'General Chemistry I (Lecture)',
    code: 'CHE-1510',
    prof: 'Konadu, D',
    room: 'Auburn Hills B Bldg B287',
    days: ['Mon', 'Wed'],
    startTime: '12:00',
    endTime: '13:20'
  },
  {
    id: 'c_che1510_lab',
    name: 'General Chemistry I (Lab)',
    code: 'CHE-1510 LAB',
    prof: 'Konadu, D',
    room: 'Auburn Hills C Bldg C218',
    days: ['Mon'],
    startTime: '13:35',
    endTime: '16:25'
  },
  {
    id: 'c_mat1540',
    name: 'College Algebra',
    code: 'MAT-1540',
    prof: 'Hawkins, J',
    room: 'In Person',
    days: ['Tue', 'Thu'],
    startTime: '10:00',
    endTime: '11:50'
  },
  {
    id: 'c_spa1510',
    name: 'Beginning Spanish I',
    code: 'SPA-1510',
    prof: 'Christie, K',
    room: 'Online / Asynchronous',
    days: [],
    startTime: '00:00',
    endTime: '00:00'
  }
];

const DEFAULT_STATE = {
  config: {
    userName: 'Imad',
    startDate: '2026-08-31',
    endDate: '2026-12-21',
    defaultWakeTime: '07:00',
    theme: 'dark'
  },
  classes: REAL_FALL_2026_CLASSES,
  tasks: [
    { id: 't1', title: 'General Chemistry Homework 1', className: 'CHE-1510', dueDate: '2026-09-02', priority: 'High', estTime: '2 Hours', completed: false },
    { id: 't2', title: 'College Algebra Problem Set 1', className: 'MAT-1540', dueDate: '2026-09-03', priority: 'Medium', estTime: '2 Hours', completed: false },
    { id: 't3', title: 'Spanish Module 1 Intro', className: 'SPA-1510', dueDate: '2026-09-06', priority: 'Medium', estTime: '1 Hour', completed: false }
  ],
  events: [
    { id: 'e1', title: 'First Day of Classes', date: '2026-08-31', category: 'Important', startTime: '08:00', endTime: '17:00' },
    { id: 'e2', title: 'Chemistry Lab 1', date: '2026-08-31', category: 'Important', startTime: '13:35', endTime: '16:25' }
  ],
  habits: [
    { id: 'h1', title: 'Wake up at 7:00 AM', streak: 4, completedToday: false },
    { id: 'h2', title: 'Attend lectures & labs', streak: 5, completedToday: false },
    { id: 'h3', title: 'Study 2 hours', streak: 3, completedToday: false },
    { id: 'h4', title: 'Drink 3L water', streak: 6, completedToday: false }
  ],
  goals: [
    { id: 'g1', title: 'Get A in General Chemistry I', progress: 40 },
    { id: 'g2', title: 'Finish College Algebra Homework early', progress: 60 },
    { id: 'g3', title: 'Study 10 hours per week', progress: 50 }
  ],
  notes: [
    { id: 'n1', title: 'General Chemistry Lab Safety Rules', className: 'CHE-1510 LAB', content: 'Splash goggles & closed-toe shoes required in C218 Lab.', dateCreated: '2026-08-31' },
    { id: 'n2', title: 'College Algebra Syllabus', className: 'MAT-1540', content: 'WebAssign access code required before Thursday lecture.', dateCreated: '2026-09-01' }
  ]
};

// App State Manager
let AppState = JSON.parse(localStorage.getItem('STRIDE_APP_DATA')) || DEFAULT_STATE;

function saveState() {
  localStorage.setItem('STRIDE_APP_DATA', JSON.stringify(AppState));
}

// Global Variables
let activeTab = 'home';
let currentCalendarDate = new Date();
let taskFilter = 'all';
let pomodoroTimerId = null;
let pomodoroSecondsLeft = 25 * 60;
let isPomodoroRunning = false;
let completedPomodorosToday = 0;

// Date Helpers
function getTodayStr() {
  return new Date().toISOString().split('T')[0];
}

function formatTime12H(time24) {
  if(!time24 || time24 === '00:00') return 'N/A';
  const [h, m] = time24.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${m < 10 ? '0' + m : m} ${period}`;
}

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.setAttribute('data-theme', AppState.config.theme || 'dark');
  registerServiceWorker();
  renderAllViews();
});

// PWA Service Worker Registration
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
      .then(() => console.log('Stride PWA Service Worker Registered'))
      .catch(err => console.error('SW Error:', err));
  }
}

// Theme Engine
function toggleTheme() {
  const next = AppState.config.theme === 'dark' ? 'light' : 'dark';
  AppState.config.theme = next;
  document.documentElement.setAttribute('data-theme', next);
  document.getElementById('themeBtn').innerText = next === 'dark' ? '🌙' : '☀️';
  saveState();
}

// Navigation Tab Switcher
function switchTab(tabId) {
  activeTab = tabId;
  document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  const targetPanel = document.getElementById(`tab-${tabId}`);
  if(targetPanel) targetPanel.classList.add('active');

  const navBtn = document.querySelector(`.nav-btn[data-tab="${tabId}"]`);
  if(navBtn) navBtn.classList.add('active');
}

// Main View Renderer
function renderAllViews() {
  renderHomeTab();
  renderPlannerTab();
  renderScheduleTab();
  renderTasksTab();
  renderClassesTab();
  renderHabitsTab();
  renderGoalsTab();
  renderNotesTab();
}

/* 1. HOME TAB RENDERER */
function renderHomeTab() {
  const today = new Date();
  const dayNameShort = today.toLocaleDateString('en-US', { weekday: 'short' });
  const dayNameFull = today.toLocaleDateString('en-US', { weekday: 'long' });
  const dateFormatted = today.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  document.getElementById('homeGreeting').innerText = `Good Morning, ${AppState.config.userName} 👋`;
  document.getElementById('homeFullDate').innerText = `${dayNameFull}, ${dateFormatted}`;
  document.getElementById('headerSubtitleDate').innerText = `${dayNameShort}, ${today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;

  document.getElementById('homeWakeTime').innerText = formatTime12H(AppState.config.defaultWakeTime);

  // Next class today
  const todayClasses = AppState.classes.filter(c => c.days.includes(dayNameShort));
  document.getElementById('homeNextClass').innerText = todayClasses.length > 0 ? todayClasses[0].code : 'No classes';

  // Tasks pending count
  const pendingTasks = AppState.tasks.filter(t => !t.completed);
  document.getElementById('homeTasksCount').innerText = `${pendingTasks.length} Pending`;

  // Progress ring percentage calculation
  const totalTasks = AppState.tasks.length;
  const completedTasks = AppState.tasks.filter(t => t.completed).length;
  const pct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  document.getElementById('homeProgressPct').innerText = `${pct}%`;
  const offset = 138 - (138 * pct) / 100;
  document.getElementById('homeProgressRing').style.strokeDashoffset = offset;

  // Render Home Timeline List
  const timelineContainer = document.getElementById('homeTimelineList');
  timelineContainer.innerHTML = '';

  let timelineItems = [
    { time: AppState.config.defaultWakeTime, title: 'Wake Up & Routine', tag: 'Personal', color: 'var(--cat-personal)' },
    { time: '07:30', title: 'Breakfast & Prep', tag: 'Personal', color: 'var(--cat-personal)' }
  ];

  todayClasses.forEach(c => {
    timelineItems.push({
      time: c.startTime,
      title: `Class: ${c.name} (${c.code}) @ ${c.room}`,
      tag: 'Class',
      color: 'var(--cat-class)'
    });
  });

  timelineItems.push(
    { time: '18:00', title: 'Study & Homework Block', tag: 'Study', color: 'var(--cat-study)' },
    { time: '22:30', title: 'Wind Down & Sleep', tag: 'Sleep', color: 'var(--cat-sleep)' }
  );

  timelineItems.sort((a,b) => a.time.localeCompare(b.time));

  timelineItems.forEach(item => {
    const el = document.createElement('div');
    el.className = 'timeline-node';
    el.innerHTML = `
      <div class="timeline-node-dot" style="border-color: ${item.color};"></div>
      <div class="timeline-node-time">${formatTime12H(item.time)}</div>
      <div class="timeline-node-content">
        <span style="font-size: 0.85rem; font-weight: 600;">${item.title}</span>
        <span class="tag-pill" style="background-color: ${item.color};">${item.tag}</span>
      </div>
    `;
    timelineContainer.appendChild(el);
  });

  // Render Urgent Assignments on Home
  const urgentContainer = document.getElementById('homeUrgentTasksContainer');
  urgentContainer.innerHTML = '';
  if(pendingTasks.length === 0) {
    urgentContainer.innerHTML = `<p style="font-size: 0.82rem; color: var(--text-muted);">No urgent pending tasks! 🎉</p>`;
  } else {
    pendingTasks.slice(0, 3).forEach(task => {
      const el = document.createElement('div');
      el.className = 'task-item';
      el.innerHTML = `
        <div class="task-left">
          <input type="checkbox" class="task-checkbox" onchange="toggleTaskComplete('${task.id}')">
          <div class="task-info">
            <h4>${task.title}</h4>
            <div class="meta"><span>📚 ${task.className}</span> <span>📅 Due ${task.dueDate}</span></div>
          </div>
        </div>
        <span class="badge-warning">${task.priority}</span>
      `;
      urgentContainer.appendChild(el);
    });
  }
}

/* 2. PLANNER & CALENDAR RENDERER */
function renderPlannerTab() {
  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  document.getElementById('plannerMonthTitle').innerText = currentCalendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const grid = document.getElementById('plannerDaysGrid');
  grid.innerHTML = '';

  const startDayIndex = firstDay.getDay();
  const totalDays = lastDay.getDate();
  const todayStr = getTodayStr();

  // Previous month padding
  for(let i = 0; i < startDayIndex; i++) {
    const cell = document.createElement('div');
    cell.className = 'cal-cell other-month';
    grid.appendChild(cell);
  }

  for(let d = 1; d <= totalDays; d++) {
    const cellDate = new Date(year, month, d);
    const cellDateStr = cellDate.toISOString().split('T')[0];
    const dayOfWeekShort = cellDate.toLocaleDateString('en-US', { weekday: 'short' });

    const cell = document.createElement('div');
    cell.className = `cal-cell ${cellDateStr === todayStr ? 'today' : ''}`;
    cell.onclick = () => renderDayDetails(cellDateStr, dayOfWeekShort);

    // Indicator dots
    const hasClass = AppState.classes.some(c => c.days.includes(dayOfWeekShort));
    const hasTask = AppState.tasks.some(t => t.dueDate === cellDateStr && !t.completed);
    const hasEvent = AppState.events.some(e => e.date === cellDateStr);

    let dotsHtml = '';
    if(hasClass || hasTask || hasEvent) {
      dotsHtml = `<div class="dot-indicators">
        ${hasClass ? '<div class="dot-ind" style="background:var(--cat-class)"></div>' : ''}
        ${hasTask ? '<div class="dot-ind" style="background:var(--cat-homework)"></div>' : ''}
        ${hasEvent ? '<div class="dot-ind" style="background:var(--cat-important)"></div>' : ''}
      </div>`;
    }

    cell.innerHTML = `
      <span>${d}</span>
      ${dotsHtml}
    `;
    grid.appendChild(cell);
  }

  // Render initial today details
  renderDayDetails(todayStr, new Date().toLocaleDateString('en-US', { weekday: 'short' }));
}

function changeMonth(delta) {
  currentCalendarDate.setMonth(currentCalendarDate.getMonth() + delta);
  renderPlannerTab();
}

function renderDayDetails(dateStr, dayShort) {
  document.getElementById('dayDetailTitle').innerText = `Schedule for ${dateStr}`;
  const container = document.getElementById('dayDetailContent');
  container.innerHTML = '';

  const classes = AppState.classes.filter(c => c.days.includes(dayShort));
  const tasks = AppState.tasks.filter(t => t.dueDate === dateStr);
  const events = AppState.events.filter(e => e.date === dateStr);

  if(classes.length === 0 && tasks.length === 0 && events.length === 0) {
    container.innerHTML = `<p style="font-size: 0.85rem; color: var(--text-muted);">No events scheduled for this day.</p>`;
    return;
  }

  classes.forEach(c => {
    container.innerHTML += `<div class="task-item"><div><strong>📚 ${c.code}: ${c.name}</strong><br><small>${formatTime12H(c.startTime)} - ${formatTime12H(c.endTime)} @ ${c.room}</small></div></div>`;
  });

  events.forEach(e => {
    container.innerHTML += `<div class="task-item"><div><strong>🔥 ${e.title}</strong><br><small>${formatTime12H(e.startTime)} - ${formatTime12H(e.endTime)}</small></div></div>`;
  });

  tasks.forEach(t => {
    container.innerHTML += `<div class="task-item"><div><strong>📝 ${t.title}</strong><br><small>Due Today • Priority: ${t.priority}</small></div></div>`;
  });
}

/* 3. SCHEDULE TAB RENDERER */
function renderScheduleTab() {
  const container = document.getElementById('fullTimelineContainer');
  container.innerHTML = '';

  const dayShort = new Date().toLocaleDateString('en-US', { weekday: 'short' });
  const classes = AppState.classes.filter(c => c.days.includes(dayShort));

  let items = [
    { time: AppState.config.defaultWakeTime, title: 'Wake Up & Routine', tag: 'Personal', color: 'var(--cat-personal)' },
    { time: '07:30', title: 'Breakfast & Prep', tag: 'Personal', color: 'var(--cat-personal)' }
  ];

  classes.forEach(c => {
    items.push({
      time: c.startTime,
      title: `Class: ${c.name} (${c.code}) @ ${c.room}`,
      tag: 'Class',
      color: 'var(--cat-class)'
    });
  });

  items.push(
    { time: '18:00', title: 'Study & Homework Block', tag: 'Study', color: 'var(--cat-study)' },
    { time: '22:30', title: 'Wind Down & Sleep', tag: 'Sleep', color: 'var(--cat-sleep)' }
  );

  items.sort((a,b) => a.time.localeCompare(b.time));

  items.forEach(item => {
    const el = document.createElement('div');
    el.className = 'timeline-node';
    el.innerHTML = `
      <div class="timeline-node-dot" style="border-color: ${item.color};"></div>
      <div class="timeline-node-time">${formatTime12H(item.time)}</div>
      <div class="timeline-node-content">
        <span style="font-size: 0.85rem; font-weight: 600;">${item.title}</span>
        <span class="tag-pill" style="background-color: ${item.color};">${item.tag}</span>
      </div>
    `;
    container.appendChild(el);
  });
}

/* 4. TASKS TAB RENDERER */
function renderTasksTab() {
  const container = document.getElementById('tasksListContainer');
  container.innerHTML = '';

  let filtered = AppState.tasks;
  if(taskFilter === 'pending') filtered = AppState.tasks.filter(t => !t.completed);
  if(taskFilter === 'high') filtered = AppState.tasks.filter(t => t.priority === 'High' && !t.completed);
  if(taskFilter === 'completed') filtered = AppState.tasks.filter(t => t.completed);

  if(filtered.length === 0) {
    container.innerHTML = `<p style="font-size: 0.85rem; color: var(--text-muted); text-align: center; padding: 20px;">No tasks under this filter.</p>`;
    return;
  }

  filtered.forEach(task => {
    const el = document.createElement('div');
    el.className = 'task-item';
    el.innerHTML = `
      <div class="task-left">
        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTaskComplete('${task.id}')">
        <div class="task-info">
          <h4 style="${task.completed ? 'text-decoration: line-through; opacity: 0.5;' : ''}">${task.title}</h4>
          <div class="meta"><span>📚 ${task.className}</span> <span>📅 Due ${task.dueDate}</span></div>
        </div>
      </div>
      <button class="btn-secondary" style="padding: 4px 8px; font-size: 0.75rem;" onclick="deleteTask('${task.id}')">🗑️</button>
    `;
    container.appendChild(el);
  });
}

function toggleTaskComplete(id) {
  const t = AppState.tasks.find(x => x.id === id);
  if(t) {
    t.completed = !t.completed;
    saveState();
    renderAllViews();
  }
}

function deleteTask(id) {
  AppState.tasks = AppState.tasks.filter(t => t.id !== id);
  saveState();
  renderAllViews();
}

function filterTasks(filter) {
  taskFilter = filter;
  document.querySelectorAll('#taskFiltersRow .chip').forEach(c => c.classList.remove('active'));
  event.currentTarget.classList.add('active');
  renderTasksTab();
}

/* 5. CLASSES TAB RENDERER */
function renderClassesTab() {
  const container = document.getElementById('classesListContainer');
  container.innerHTML = '';

  AppState.classes.forEach(c => {
    const el = document.createElement('div');
    el.className = 'note-item';
    el.innerHTML = `
      <h4>
        <span style="color: var(--accent-primary);">${c.name} (${c.code})</span>
        <button class="btn-secondary" style="padding: 2px 6px; font-size: 0.75rem;" onclick="deleteClass('${c.id}')">🗑️</button>
      </h4>
      <p style="font-size: 0.8rem; color: var(--text-muted);">👨‍🏫 Prof: ${c.prof || 'TBD'} | 📍 Room: ${c.room || 'TBD'}</p>
      <p style="font-size: 0.8rem; font-weight: 600; margin-top: 4px;">📅 Days: ${c.days.length > 0 ? c.days.join(', ') : 'Online / Asynchronous'} ${c.startTime !== '00:00' ? `(${formatTime12H(c.startTime)} - ${formatTime12H(c.endTime)})` : ''}</p>
    `;
    container.appendChild(el);
  });

  // Mini Weekly Schedule
  const grid = document.getElementById('weeklyMiniGrid');
  grid.innerHTML = '';
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  days.forEach(d => {
    const classesOnDay = AppState.classes.filter(c => c.days.includes(d));
    grid.innerHTML += `
      <div class="task-item">
        <strong>${d}:</strong> ${classesOnDay.length > 0 ? classesOnDay.map(c => c.code).join(', ') : 'No Classes'}
      </div>
    `;
  });
}

function deleteClass(id) {
  AppState.classes = AppState.classes.filter(c => c.id !== id);
  saveState();
  renderAllViews();
}

/* 6. HABITS TAB RENDERER */
function renderHabitsTab() {
  const container = document.getElementById('habitsListContainer');
  container.innerHTML = '';

  AppState.habits.forEach(h => {
    const el = document.createElement('div');
    el.className = 'task-item';
    el.innerHTML = `
      <div class="task-left">
        <input type="checkbox" class="task-checkbox" ${h.completedToday ? 'checked' : ''} onchange="toggleHabit('${h.id}')">
        <div class="task-info">
          <h4>${h.title}</h4>
          <div class="meta"><span>🔥 Streak: ${h.streak} Days</span></div>
        </div>
      </div>
      <button class="btn-secondary" style="padding: 4px 8px; font-size: 0.75rem;" onclick="deleteHabit('${h.id}')">🗑️</button>
    `;
    container.appendChild(el);
  });
}

function toggleHabit(id) {
  const h = AppState.habits.find(x => x.id === id);
  if(h) {
    h.completedToday = !h.completedToday;
    h.streak = h.completedToday ? h.streak + 1 : Math.max(0, h.streak - 1);
    saveState();
    renderHabitsTab();
  }
}

function deleteHabit(id) {
  AppState.habits = AppState.habits.filter(h => h.id !== id);
  saveState();
  renderHabitsTab();
}

/* 7. GOALS TAB RENDERER */
function renderGoalsTab() {
  const container = document.getElementById('goalsListContainer');
  container.innerHTML = '';

  AppState.goals.forEach(g => {
    const el = document.createElement('div');
    el.className = 'note-item';
    el.innerHTML = `
      <h4>${g.title}</h4>
      <div style="background-color: var(--bg-body); height: 8px; border-radius: 4px; overflow: hidden; margin-top: 8px;">
        <div style="background: linear-gradient(90deg, var(--accent-primary), var(--accent-secondary)); width: ${g.progress}%; height: 100%;"></div>
      </div>
      <div style="font-size: 0.75rem; color: var(--text-muted); text-align: right; margin-top: 4px;">${g.progress}% Achieved</div>
    `;
    container.appendChild(el);
  });
}

/* 8. NOTES TAB RENDERER */
function renderNotesTab() {
  const container = document.getElementById('notesListContainer');
  container.innerHTML = '';

  AppState.notes.forEach(n => {
    const el = document.createElement('div');
    el.className = 'note-item';
    el.innerHTML = `
      <h4>
        <span>📝 ${n.title}</span>
        <button class="btn-secondary" style="padding: 2px 6px; font-size: 0.75rem;" onclick="deleteNote('${n.id}')">🗑️</button>
      </h4>
      <p>${n.content}</p>
      <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 6px;">Course: ${n.className || 'General'} | Created: ${n.dateCreated}</div>
    `;
    container.appendChild(el);
  });
}

function deleteNote(id) {
  AppState.notes = AppState.notes.filter(n => n.id !== id);
  saveState();
  renderNotesTab();
}

/* 9. POMODORO TIMER ENGINE */
function togglePomodoroTimer() {
  if(isPomodoroRunning) {
    clearInterval(pomodoroTimerId);
    isPomodoroRunning = false;
    document.getElementById('pomodoroStartBtn').innerText = '▶ Start';
  } else {
    isPomodoroRunning = true;
    document.getElementById('pomodoroStartBtn').innerText = '⏸ Pause';
    pomodoroTimerId = setInterval(() => {
      pomodoroSecondsLeft--;
      updatePomodoroDisplay();
      if(pomodoroSecondsLeft <= 0) {
        clearInterval(pomodoroTimerId);
        isPomodoroRunning = false;
        completedPomodorosToday++;
        document.getElementById('pomodoroSessionCount').innerText = completedPomodorosToday;
        alert('🎉 Pomodoro Session Complete! Take a 5 minute break.');
        resetPomodoroTimer();
      }
    }, 1000);
  }
}

function resetPomodoroTimer() {
  clearInterval(pomodoroTimerId);
  isPomodoroRunning = false;
  pomodoroSecondsLeft = 25 * 60;
  updatePomodoroDisplay();
  document.getElementById('pomodoroStartBtn').innerText = '▶ Start';
}

function updatePomodoroDisplay() {
  const m = Math.floor(pomodoroSecondsLeft / 60);
  const s = pomodoroSecondsLeft % 60;
  document.getElementById('pomodoroTimer').innerText = `${m}:${s < 10 ? '0' + s : s}`;
}

/* MODALS & INPUT HANDLERS */
function openModal(id) {
  document.getElementById(id).classList.add('active');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('active');
}

function openAddTaskModal() {
  const select = document.getElementById('taskClassSelect');
  select.innerHTML = `<option value="General">-- General / Personal --</option>`;
  AppState.classes.forEach(c => {
    select.innerHTML += `<option value="${c.code}">${c.code} - ${c.name}</option>`;
  });
  document.getElementById('taskDueDateInput').value = getTodayStr();
  openModal('modalAddTask');
}

function handleSaveTask(e) {
  e.preventDefault();
  const title = document.getElementById('taskTitleInput').value;
  const className = document.getElementById('taskClassSelect').value;
  const priority = document.getElementById('taskPrioritySelect').value;
  const dueDate = document.getElementById('taskDueDateInput').value;
  const estTime = document.getElementById('taskEstTimeInput').value;

  AppState.tasks.push({
    id: 't_' + Date.now(),
    title, className, dueDate, priority, estTime, completed: false
  });

  saveState();
  closeModal('modalAddTask');
  renderAllViews();
}

function openAddNoteModal() {
  const select = document.getElementById('noteClassSelect');
  select.innerHTML = `<option value="General">-- General / Personal --</option>`;
  AppState.classes.forEach(c => {
    select.innerHTML += `<option value="${c.code}">${c.code} - ${c.name}</option>`;
  });
  openModal('modalAddNote');
}

function handleSaveNote(e) {
  e.preventDefault();
  const title = document.getElementById('noteTitleInput').value;
  const className = document.getElementById('noteClassSelect').value;
  const content = document.getElementById('noteContentInput').value;

  AppState.notes.unshift({
    id: 'n_' + Date.now(),
    title, className, content, dateCreated: getTodayStr()
  });

  saveState();
  closeModal('modalAddNote');
  renderAllViews();
}

function openAddClassModal() {
  openModal('modalAddClass');
}

function handleSaveClass(e) {
  e.preventDefault();
  const name = document.getElementById('classNameInput').value;
  const code = document.getElementById('classCodeInput').value;
  const prof = document.getElementById('classProfInput').value;
  const room = document.getElementById('classRoomInput').value;
  const startTime = document.getElementById('classStartTime').value;
  const endTime = document.getElementById('classEndTime').value;

  const days = Array.from(document.querySelectorAll('.classDayCB:checked')).map(cb => cb.value);

  AppState.classes.push({
    id: 'c_' + Date.now(),
    name, code, prof, room, days, startTime, endTime
  });

  saveState();
  closeModal('modalAddClass');
  renderAllViews();
}

function openAddEventModal() {
  document.getElementById('eventDateInput').value = getTodayStr();
  openModal('modalAddEvent');
}

function handleSaveEvent(e) {
  e.preventDefault();
  const title = document.getElementById('eventTitleInput').value;
  const category = document.getElementById('eventCategorySelect').value;
  const date = document.getElementById('eventDateInput').value;
  const startTime = document.getElementById('eventStartTime').value;
  const endTime = document.getElementById('eventEndTime').value;

  AppState.events.push({
    id: 'e_' + Date.now(),
    title, category, date, startTime, endTime
  });

  saveState();
  closeModal('modalAddEvent');
  renderAllViews();
}

function openAddHabitModal() {
  openModal('modalAddHabit');
}

function handleSaveHabit(e) {
  e.preventDefault();
  const title = document.getElementById('habitTitleInput').value;
  AppState.habits.push({
    id: 'h_' + Date.now(),
    title, streak: 0, completedToday: false
  });
  saveState();
  closeModal('modalAddHabit');
  renderHabitsTab();
}

function openAddGoalModal() {
  openModal('modalAddGoal');
}

function handleSaveGoal(e) {
  e.preventDefault();
  const title = document.getElementById('goalTitleInput').value;
  AppState.goals.push({
    id: 'g_' + Date.now(),
    title, progress: 10
  });
  saveState();
  closeModal('modalAddGoal');
  renderGoalsTab();
}

/* SETTINGS & BACKUP UTILITIES */
function saveSettings() {
  AppState.config.userName = document.getElementById('settingUserName').value || 'Imad';
  AppState.config.defaultWakeTime = document.getElementById('settingWakeTime').value || '07:00';
  saveState();
  closeModal('modalSettings');
  renderAllViews();
}

function exportDataJSON() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(AppState, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `stride_backup_${getTodayStr()}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function triggerImportJSON() {
  document.getElementById('importFileInput').click();
}

function handleImportFile(event) {
  const file = event.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const imported = JSON.parse(e.target.result);
      if(imported && imported.config) {
        AppState = imported;
        saveState();
        closeModal('modalSettings');
        renderAllViews();
        alert('✅ Data imported successfully!');
      }
    } catch(err) {
      alert('❌ Invalid JSON backup file.');
    }
  };
  reader.readAsText(file);
}

function confirmResetData() {
  if(confirm('⚠️ Are you sure you want to reset all app data to default?')) {
    AppState = DEFAULT_STATE;
    saveState();
    closeModal('modalSettings');
    renderAllViews();
  }
}
