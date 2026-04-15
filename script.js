document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const taskCounter = document.getElementById('task-counter');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const emptyState = document.getElementById('empty-state');

    // State array for tasks
    let tasks = JSON.parse(localStorage.getItem('ignite_tasks')) || [];

    // Initialize App
    function init() {
        renderTasks();
        updateStats();
    }

    // Save tasks to LocalStorage
    function saveTasks() {
        localStorage.setItem('ignite_tasks', JSON.stringify(tasks));
        updateStats();
    }

    // Get a unique ID
    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Handle Form Submission
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        
        if (text !== '') {
            addTask(text);
            todoInput.value = '';
            todoInput.focus();
        }
    });

    // Add a new task
    function addTask(text) {
        const newTask = {
            id: generateId(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        tasks.unshift(newTask); // Add to the beginning of the array
        saveTasks();
        
        // Render specifically the new task to the top
        const taskElement = createTaskElement(newTask);
        const firstChild = todoList.firstChild;
        if(firstChild) {
             todoList.insertBefore(taskElement, firstChild);
        } else {
             todoList.appendChild(taskElement);
        }
        
        // Ensure animation delay for staggered effect is reset
        taskElement.style.animationDelay = '0s';
    }

    // Create a DOM element for a task
    function createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;

        li.innerHTML = `
            <label class="checkbox-container" aria-label="Toggle task status">
                <input type="checkbox" ${task.completed ? 'checked' : ''}>
                <span class="checkmark"></span>
            </label>
            <span class="task-content">${escapeHTML(task.text)}</span>
            <button class="delete-btn" aria-label="Delete task">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 6h18"></path>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
            </button>
        `;

        // Event Listeners for the generated elements
        const checkbox = li.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', () => toggleTask(task.id, li));

        const deleteBtn = li.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteTask(task.id, li));

        return li;
    }

    // Toggle Task Status
    function toggleTask(id, element) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        
        saveTasks();
        
        // Add or remove completed class for styling
        if (element.classList.contains('completed')) {
            element.classList.remove('completed');
        } else {
            element.classList.add('completed');
        }
    }

    // Delete Task
    function deleteTask(id, element) {
        // Trigger exit animation
        element.classList.add('removing');
        
        // Wait for animation to complete before removing from DOM and state
        setTimeout(() => {
            tasks = tasks.filter(task => task.id !== id);
            saveTasks();
            element.remove();
            checkEmptyState();
        }, 300); // 300ms matches the slideOut animation duration
    }

    // Clear all completed tasks
    clearCompletedBtn.addEventListener('click', () => {
        const completedIds = tasks.filter(t => t.completed).map(t => t.id);
        if (completedIds.length === 0) return;

        // Iterate backwards through children to prevent index shifting issues while removing
        Array.from(todoList.children).forEach(element => {
            if (completedIds.includes(element.dataset.id)) {
                element.classList.add('removing');
            }
        });

        setTimeout(() => {
            tasks = tasks.filter(task => !task.completed);
            saveTasks();
            renderTasks();
        }, 300);
    });

    // Render all tasks from state
    function renderTasks() {
        todoList.innerHTML = '';
        
        tasks.forEach((task, index) => {
            const taskElement = createTaskElement(task);
            // Stagger animation delay slightly for initial render
            taskElement.style.animationDelay = `${index * 0.05}s`;
            todoList.appendChild(taskElement);
        });

        checkEmptyState();
    }

    // Check if we need to show the empty state
    function checkEmptyState() {
        if (tasks.length === 0) {
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
        }
    }

    // Update Counter and UI Stats
    function updateStats() {
        const activeTasks = tasks.filter(task => !task.completed).length;
        
        if (activeTasks === 1) {
            taskCounter.textContent = '1 task remaining';
        } else {
            taskCounter.textContent = `${activeTasks} tasks remaining`;
        }

        const completedTasksCount = tasks.length - activeTasks;
        if (completedTasksCount > 0) {
            clearCompletedBtn.style.opacity = '1';
            clearCompletedBtn.style.pointerEvents = 'auto';
        } else {
            clearCompletedBtn.style.opacity = '0.5';
            clearCompletedBtn.style.pointerEvents = 'none';
        }
        
        checkEmptyState();
    }

    // Utility to prevent XSS
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag])
        );
    }

    // Start
    init();
});
