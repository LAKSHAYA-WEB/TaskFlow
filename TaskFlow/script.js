const taskForm = document.getElementById('taskForm');
const taskName = document.getElementById('taskName');
const taskDescription = document.getElementById('taskDescription');
const taskPriority = document.getElementById('taskPriority');
const taskDueDate = document.getElementById('taskDueDate');
const taskCards = document.getElementById('taskCards');
const completedCards = document.getElementById('completedCards');
const emptyState = document.getElementById('emptyState');
const taskSearch = document.getElementById('taskSearch');
const filterButtons = document.querySelectorAll('.filter-pill');
const themeDots = document.querySelectorAll('.theme-dot');
const themeSwitch = document.getElementById('themeSwitch');
const submitTask = document.getElementById('submitTask');
const globalSearch = document.getElementById('globalSearch');

let tasks = [];
let currentFilter = 'All';
let currentSearch = '';
let editingTaskId = null;

const state = {
  tasksKey: 'taskflow-tasks',
  themeKey: 'taskflow-theme-color',
  darkModeKey: 'taskflow-dark-mode',
};

function saveTasks() {
  localStorage.setItem(state.tasksKey, JSON.stringify(tasks));
}

function loadTasks() {
  const stored = localStorage.getItem(state.tasksKey);
  tasks = stored ? JSON.parse(stored) : [];
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.status === 'Completed').length;
  const pending = total - completed;
  const productivity = total ? Math.round((completed / total) * 100) : 0;

  document.getElementById('totalTasks').textContent = total;
  document.getElementById('pendingTasks').textContent = pending;
  document.getElementById('completedTasks').textContent = completed;
  document.getElementById('productivity').textContent = `${productivity}%`;
}

function formatDate(dateString) {
  if (!dateString) return 'No due date';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

function renderTasks() {
  const filteredTasks = tasks.filter(task => {
    const matchesFilter = currentFilter === 'All'
      ? task.status !== 'Completed' || currentFilter === 'Completed'
      : currentFilter === 'Completed'
        ? task.status === 'Completed'
        : task.priority === currentFilter && task.status !== 'Completed';

    const searchTerm = currentSearch.trim().toLowerCase();
    const matchesSearch = !searchTerm || task.title.toLowerCase().includes(searchTerm) || task.description.toLowerCase().includes(searchTerm);

    return matchesFilter && matchesSearch;
  });

  const activeTasks = filteredTasks.filter(task => task.status !== 'Completed');
  const completedTasks = tasks.filter(task => task.status === 'Completed');

  taskCards.innerHTML = activeTasks.map(task => createTaskCard(task)).join('');
  completedCards.innerHTML = completedTasks.map(task => createCompletedCard(task)).join('');

  if (!activeTasks.length) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
  }

  updateStats();
}

function createTaskCard(task) {
  return `
    <article class="task-card">
      <div class="task-title">
        <h3>${task.title}</h3>
        <span class="meta-pill ${task.priority.toLowerCase()}">${task.priority}</span>
      </div>
      <p>${task.description || 'No description added yet.'}</p>
      <div class="task-meta">
        <span class="meta-pill"><i class="fa-regular fa-calendar"></i> ${formatDate(task.dueDate)}</span>
        <span class="meta-pill"><i class="fa-solid fa-clock"></i> ${task.status}</span>
      </div>
      <div class="task-actions">
        <button class="action-btn" onclick="editTask('${task.id}')"><i class="fa-solid fa-pen"></i> Edit</button>
        <button class="action-btn delete" onclick="deleteTask('${task.id}')"><i class="fa-solid fa-trash"></i> Delete</button>
        <button class="action-btn complete" onclick="completeTask('${task.id}')"><i class="fa-solid fa-circle-check"></i> Complete</button>
      </div>
    </article>
  `;
}

function createCompletedCard(task) {
  return `
    <article class="completed-card">
      <div class="task-title">
        <h3>${task.title}</h3>
        <span class="meta-pill ${task.priority.toLowerCase()}">${task.priority}</span>
      </div>
      <p>${task.description || 'Well done! Task completed.'}</p>
      <div class="task-meta">
        <span class="meta-pill"><i class="fa-regular fa-calendar-check"></i> Completed</span>
        <span class="meta-pill"><i class="fa-regular fa-clock"></i> ${formatDate(task.dueDate)}</span>
      </div>
      <div class="task-actions">
        <button class="action-btn delete" onclick="deleteTask('${task.id}')"><i class="fa-solid fa-trash"></i> Delete</button>
      </div>
    </article>
  `;
}

function addTask(e) {
  e.preventDefault();

  const title = taskName.value.trim();
  const description = taskDescription.value.trim();
  const priority = taskPriority.value;
  const dueDate = taskDueDate.value;

  if (!title) {
    Swal.fire({ icon: 'warning', title: 'Task name is required', toast: true, position: 'top-end', timer: 1800, showConfirmButton: false });
    return;
  }

  if (editingTaskId) {
    tasks = tasks.map(task => task.id === editingTaskId ? { ...task, title, description, priority, dueDate } : task);
    editingTaskId = null;
    submitTask.textContent = 'Add Task';
    Swal.fire({ icon: 'success', title: 'Task updated', toast: true, position: 'top-end', timer: 1700, showConfirmButton: false });
  } else {
    const newTask = {
      id: crypto.randomUUID(),
      title,
      description,
      priority,
      dueDate,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    tasks.unshift(newTask);
    Swal.fire({ icon: 'success', title: 'Task added successfully', toast: true, position: 'top-end', timer: 1700, showConfirmButton: false });
  }

  taskForm.reset();
  saveTasks();
  renderTasks();
}

function editTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;

  taskName.value = task.title;
  taskDescription.value = task.description;
  taskPriority.value = task.priority;
  taskDueDate.value = task.dueDate;
  editingTaskId = id;
  submitTask.textContent = 'Update Task';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteTask(id) {
  Swal.fire({
    title: 'Delete task?',
    text: 'This action cannot be undone.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Delete',
    cancelButtonText: 'Cancel',
  }).then(result => {
    if (result.isConfirmed) {
      tasks = tasks.filter(task => task.id !== id);
      saveTasks();
      renderTasks();
      Swal.fire({ icon: 'success', title: 'Task deleted', toast: true, position: 'top-end', timer: 1500, showConfirmButton: false });
    }
  });
}

function completeTask(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, status: 'Completed' } : task);
  saveTasks();
  renderTasks();
  Swal.fire({ icon: 'success', title: 'Task completed', toast: true, position: 'top-end', timer: 1500, showConfirmButton: false });
}

function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach(button => button.classList.toggle('active', button.dataset.filter === filter));
  renderTasks();
}

function handleSearch() {
  currentSearch = taskSearch.value || globalSearch.value;
  renderTasks();
}

function applyTheme(color) {
  document.documentElement.style.setProperty('--accent', color);
  localStorage.setItem(state.themeKey, color);
}

function toggleDarkMode() {
  document.body.classList.toggle('dark', themeSwitch.checked);
  localStorage.setItem(state.darkModeKey, themeSwitch.checked ? 'true' : 'false');
}

function restoreTheme() {
  const savedColor = localStorage.getItem(state.themeKey);
  if (savedColor) {
    applyTheme(savedColor);
    themeDots.forEach(dot => dot.classList.toggle('active', dot.dataset.color === savedColor));
  }
}

function restoreDarkMode() {
  const savedDark = localStorage.getItem(state.darkModeKey) === 'true';
  themeSwitch.checked = savedDark;
  document.body.classList.toggle('dark', savedDark);
}

taskForm.addEventListener('submit', addTask);
filterButtons.forEach(button => button.addEventListener('click', () => setFilter(button.dataset.filter)));
taskSearch.addEventListener('input', handleSearch);
globalSearch.addEventListener('input', handleSearch);

themeDots.forEach(dot => dot.addEventListener('click', () => {
  themeDots.forEach(item => item.classList.remove('active'));
  dot.classList.add('active');
  applyTheme(dot.dataset.color);
}));

themeSwitch.addEventListener('change', toggleDarkMode);

window.editTask = editTask;
window.deleteTask = deleteTask;
window.completeTask = completeTask;

function init() {
  loadTasks();
  restoreTheme();
  restoreDarkMode();
  renderTasks();
}

init();
