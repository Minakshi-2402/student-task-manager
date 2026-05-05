// Advanced Task Manager JavaScript

// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskTitle = document.getElementById('taskTitle');
const taskDescription = document.getElementById('taskDescription');
const taskDueDate = document.getElementById('taskDueDate');
const taskPriority = document.getElementById('taskPriority');
const taskCategory = document.getElementById('taskCategory');
const tasksContainer = document.getElementById('tasksContainer');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const priorityFilter = document.getElementById('priorityFilter');
const sortBy = document.getElementById('sortBy');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const darkModeToggle = document.getElementById('darkModeToggle');
const exportBtn = document.getElementById('exportBtn');
const importFile = document.getElementById('importFile');

// Edit modal elements
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const editTitle = document.getElementById('editTitle');
const editDescription = document.getElementById('editDescription');
const editDueDate = document.getElementById('editDueDate');
const editPriority = document.getElementById('editPriority');
const editCategory = document.getElementById('editCategory');
const closeModal = document.querySelector('.close');

// Load tasks from localStorage
let tasks = JSON.parse(localStorage.getItem('studentTasks')) || [];
let currentEditIndex = -1;

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('studentTasks', JSON.stringify(tasks));
}

// Update progress bar
function updateProgress() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `${completed}/${total} (${percentage}%)`;
}

// Render all tasks with filters
function renderTasks() {
    const searchTerm = searchInput.value.toLowerCase();
    const statusValue = statusFilter.value;
    const priorityValue = priorityFilter.value;
    const sortValue = sortBy.value;
    
    let filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(searchTerm) || 
                            task.description.toLowerCase().includes(searchTerm) ||
                            (task.category && task.category.toLowerCase().includes(searchTerm));
        
        const matchesStatus = statusValue === 'all' || 
                            (statusValue === 'completed' && task.completed) || 
                            (statusValue === 'pending' && !task.completed);
        
        const matchesPriority = priorityValue === 'all' || task.priority === priorityValue;
        
        return matchesSearch && matchesStatus && matchesPriority;
    });
    
    // Sort tasks
    filteredTasks.sort((a, b) => {
        switch(sortValue) {
            case 'dueDate':
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
            case 'priority':
                const priorityOrder = { high: 3, medium: 2, low: 1 };
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            case 'created':
            default:
                return new Date(b.createdAt) - new Date(a.createdAt);
        }
    });
    
    tasksContainer.innerHTML = '';
    
    if (filteredTasks.length === 0) {
        const message = tasks.length === 0 ? 'No tasks yet. Add your first task above!' : 'No tasks match your filters.';
        tasksContainer.innerHTML = `<p>${message}</p>`;
        return;
    }
    
    filteredTasks.forEach((task, index) => {
        const taskElement = createTaskElement(task, tasks.indexOf(task));
        tasksContainer.appendChild(taskElement);
    });
    
    updateProgress();
}

// Create a task element
function createTaskElement(task, index) {
    const taskDiv = document.createElement('div');
    taskDiv.className = `task-item ${task.completed ? 'completed' : ''} priority-${task.priority}`;
    
    const taskContent = document.createElement('div');
    taskContent.className = 'task-content';
    
    const titleElement = document.createElement('div');
    titleElement.className = 'task-title';
    titleElement.textContent = task.title;
    
    const descriptionElement = document.createElement('div');
    descriptionElement.className = 'task-description';
    descriptionElement.textContent = task.description || 'No description';
    
    const metaElement = document.createElement('div');
    metaElement.className = 'task-meta';
    const dueDateText = task.dueDate ? `Due: ${new Date(task.dueDate).toLocaleDateString()}` : 'No due date';
    const priorityText = `Priority: ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}`;
    const categoryText = task.category ? ` | Subject: ${task.category}` : '';
    metaElement.innerHTML = `${dueDateText} | ${priorityText}${categoryText}`;
    
    // Check if overdue
    if (task.dueDate && !task.completed && new Date(task.dueDate) < new Date()) {
        metaElement.innerHTML += ' <span style="color: #e74c3c; font-weight: bold;">⚠️ OVERDUE</span>';
    }
    
    taskContent.appendChild(titleElement);
    taskContent.appendChild(descriptionElement);
    taskContent.appendChild(metaElement);
    
    const taskActions = document.createElement('div');
    taskActions.className = 'task-actions';
    
    const completeBtn = document.createElement('button');
    completeBtn.className = 'complete-btn';
    completeBtn.textContent = task.completed ? 'Undo' : 'Complete';
    completeBtn.onclick = () => toggleTaskCompletion(index);
    
    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn';
    editBtn.textContent = 'Edit';
    editBtn.onclick = () => openEditModal(index);
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.onclick = () => deleteTask(index);
    
    taskActions.appendChild(completeBtn);
    taskActions.appendChild(editBtn);
    taskActions.appendChild(deleteBtn);
    
    taskDiv.appendChild(taskContent);
    taskDiv.appendChild(taskActions);
    
    return taskDiv;
}

// Add a new task
function addTask(title, description, dueDate, priority, category) {
    const newTask = {
        id: Date.now(),
        title: title,
        description: description,
        dueDate: dueDate,
        priority: priority,
        category: category,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    saveTasks();
    renderTasks();
}

// Toggle task completion
function toggleTaskCompletion(index) {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
}

// Delete a task
function deleteTask(index) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
    }
}

// Open edit modal
function openEditModal(index) {
    currentEditIndex = index;
    const task = tasks[index];
    
    editTitle.value = task.title;
    editDescription.value = task.description || '';
    editDueDate.value = task.dueDate || '';
    editPriority.value = task.priority;
    editCategory.value = task.category || '';
    
    editModal.style.display = 'block';
}

// Close edit modal
function closeEditModal() {
    editModal.style.display = 'none';
    currentEditIndex = -1;
}

// Update task
function updateTask(title, description, dueDate, priority, category) {
    if (currentEditIndex >= 0) {
        tasks[currentEditIndex] = {
            ...tasks[currentEditIndex],
            title,
            description,
            dueDate,
            priority,
            category
        };
        saveTasks();
        renderTasks();
        closeEditModal();
    }
}

// Toggle dark mode
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    darkModeToggle.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
    localStorage.setItem('darkMode', isDark);
}

// Export tasks
function exportTasks() {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'student_tasks.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// Import tasks
function importTasks(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedTasks = JSON.parse(e.target.result);
            if (Array.isArray(importedTasks)) {
                tasks = [...tasks, ...importedTasks];
                saveTasks();
                renderTasks();
                alert('Tasks imported successfully!');
            } else {
                alert('Invalid file format.');
            }
        } catch (error) {
            alert('Error reading file: ' + error.message);
        }
    };
    reader.readAsText(file);
}

// Event listeners
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = taskTitle.value.trim();
    const description = taskDescription.value.trim();
    const dueDate = taskDueDate.value;
    const priority = taskPriority.value;
    const category = taskCategory.value.trim();
    
    if (title) {
        addTask(title, description, dueDate, priority, category);
        
        // Clear form
        taskTitle.value = '';
        taskDescription.value = '';
        taskDueDate.value = '';
        taskPriority.value = 'low';
        taskCategory.value = '';
    }
});

editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = editTitle.value.trim();
    const description = editDescription.value.trim();
    const dueDate = editDueDate.value;
    const priority = editPriority.value;
    const category = editCategory.value.trim();
    
    if (title) {
        updateTask(title, description, dueDate, priority, category);
    }
});

searchInput.addEventListener('input', renderTasks);
statusFilter.addEventListener('change', renderTasks);
priorityFilter.addEventListener('change', renderTasks);
sortBy.addEventListener('change', renderTasks);

darkModeToggle.addEventListener('click', toggleDarkMode);
exportBtn.addEventListener('click', exportTasks);
importFile.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        importTasks(e.target.files[0]);
    }
});

closeModal.addEventListener('click', closeEditModal);
window.addEventListener('click', (e) => {
    if (e.target === editModal) {
        closeEditModal();
    }
});

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    // Load dark mode preference
    const darkMode = localStorage.getItem('darkMode') === 'true';
    if (darkMode) {
        document.body.classList.add('dark-mode');
        darkModeToggle.textContent = '☀️ Light Mode';
    }
    
    renderTasks();
});