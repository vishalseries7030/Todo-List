// Todo List Application
class TodoApp {
    constructor() {
        this.tasks = this.loadTasks();
        this.initializeEventListeners();
        this.renderTasks();
        this.setMinDate();
    }

    // Load tasks from localStorage
    loadTasks() {
        const savedTasks = localStorage.getItem('todoTasks');
        return savedTasks ? JSON.parse(savedTasks) : [];
    }

    // Save tasks to localStorage
    saveTasks() {
        localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
    }

    // Set minimum date to today
    setMinDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('taskDate').min = today;
    }

    // Initialize event listeners
    initializeEventListeners() {
        const form = document.getElementById('addTaskForm');
        form.addEventListener('submit', (e) => this.handleAddTask(e));
    }

    // Handle adding new task
    handleAddTask(e) {
        e.preventDefault();
        
        const taskName = document.getElementById('taskName').value.trim();
        const taskDate = document.getElementById('taskDate').value;
        const taskPriority = document.getElementById('taskPriority').value;

        // Validation
        if (!taskName || !taskDate || !taskPriority) {
            this.showAlert('Please fill in all fields!', 'error');
            return;
        }

        // Create new task
        const newTask = {
            id: Date.now(),
            name: taskName,
            date: taskDate,
            priority: taskPriority,
            completed: false,
            createdAt: new Date().toISOString()
        };

        // Add to tasks array
        this.tasks.push(newTask);
        this.saveTasks();
        this.renderTasks();

        // Reset form
        document.getElementById('addTaskForm').reset();
        this.showAlert('Task added successfully!', 'success');
    }

    // Show alert messages
    showAlert(message, type) {
        // Remove existing alerts
        const existingAlert = document.querySelector('.alert');
        if (existingAlert) {
            existingAlert.remove();
        }

        const alert = document.createElement('div');
        alert.className = `alert alert-${type}`;
        alert.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 10px;
            color: white;
            font-weight: 600;
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
            box-shadow: 0 4px 20px rgba(0,0,0,0.2);
            ${type === 'success' ? 'background: #28a745;' : 'background: #dc3545;'}
        `;
        alert.textContent = message;

        document.body.appendChild(alert);

        // Auto remove after 3 seconds
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 3000);
    }

    // Get today's date in YYYY-MM-DD format
    getTodaysDate() {
        return new Date().toISOString().split('T')[0];
    }

    // Check if date is today
    isToday(date) {
        return date === this.getTodaysDate();
    }

    // Check if date is in the future
    isFuture(date) {
        return date > this.getTodaysDate();
    }

    // Filter tasks for today
    getTodayTasks() {
        return this.tasks.filter(task => 
            !task.completed && this.isToday(task.date)
        );
    }

    // Filter future tasks and incomplete past tasks
    getFutureTasks() {
        return this.tasks.filter(task => 
            !task.completed && (this.isFuture(task.date) || task.date < this.getTodaysDate())
        );
    }

    // Filter completed tasks
    getCompletedTasks() {
        return this.tasks.filter(task => task.completed);
    }

    // Format date for display
    formatDate(dateString) {
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (dateString === this.getTodaysDate()) {
            return 'Today';
        } else if (dateString === tomorrow.toISOString().split('T')[0]) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
            });
        }
    }

    // Create task HTML element
    createTaskElement(task) {
        const taskElement = document.createElement('div');
        taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        const isOverdue = task.date < this.getTodaysDate() && !task.completed;
        const dateColor = isOverdue ? '#dc3545' : '#6c757d';
        const overdueText = isOverdue ? ' (Overdue)' : '';

        taskElement.innerHTML = `
            <div class="task-header">
                <div class="task-name">${this.escapeHtml(task.name)}</div>
                <div class="task-actions">
                    <button class="action-btn complete-btn ${task.completed ? 'completed' : ''}" 
                            onclick="todoApp.toggleComplete(${task.id})"
                            title="${task.completed ? 'Mark as incomplete' : 'Mark as complete'}">
                        <i class="fas ${task.completed ? 'fa-check' : 'fa-circle'}"></i>
                    </button>
                    <button class="action-btn delete-btn" 
                            onclick="todoApp.deleteTask(${task.id})"
                            title="Delete task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="task-info">
                <div class="task-date" style="color: ${dateColor}">
                    <i class="fas fa-calendar"></i>
                    ${this.formatDate(task.date)}${overdueText}
                </div>
                <div class="task-priority priority-${task.priority}">
                    ${task.priority}
                </div>
            </div>
        `;

        return taskElement;
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Create empty state element
    createEmptyState(message, icon) {
        const emptyElement = document.createElement('div');
        emptyElement.className = 'empty-state';
        emptyElement.innerHTML = `
            <i class="fas ${icon}"></i>
            <div>${message}</div>
        `;
        return emptyElement;
    }

    // Render tasks in their respective sections
    renderTasks() {
        const todayContainer = document.getElementById('todayTasks');
        const futureContainer = document.getElementById('futureTasks');
        const completedContainer = document.getElementById('completedTasks');

        // Clear containers
        todayContainer.innerHTML = '';
        futureContainer.innerHTML = '';
        completedContainer.innerHTML = '';

        // Get categorized tasks
        const todayTasks = this.getTodayTasks();
        const futureTasks = this.getFutureTasks();
        const completedTasks = this.getCompletedTasks();

        // Render today's tasks
        if (todayTasks.length === 0) {
            todayContainer.appendChild(
                this.createEmptyState("No tasks for today", "fa-calendar-check")
            );
        } else {
            todayTasks
                .sort((a, b) => this.getPriorityValue(b.priority) - this.getPriorityValue(a.priority))
                .forEach(task => {
                    todayContainer.appendChild(this.createTaskElement(task));
                });
        }

        // Render future tasks
        if (futureTasks.length === 0) {
            futureContainer.appendChild(
                this.createEmptyState("No upcoming tasks", "fa-calendar-plus")
            );
        } else {
            futureTasks
                .sort((a, b) => {
                    // Sort by date first, then by priority
                    if (a.date !== b.date) {
                        return a.date.localeCompare(b.date);
                    }
                    return this.getPriorityValue(b.priority) - this.getPriorityValue(a.priority);
                })
                .forEach(task => {
                    futureContainer.appendChild(this.createTaskElement(task));
                });
        }

        // Render completed tasks
        if (completedTasks.length === 0) {
            completedContainer.appendChild(
                this.createEmptyState("No completed tasks yet", "fa-check-circle")
            );
        } else {
            completedTasks
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .forEach(task => {
                    completedContainer.appendChild(this.createTaskElement(task));
                });
        }

        // Update task counts in section titles
        this.updateTaskCounts(todayTasks.length, futureTasks.length, completedTasks.length);
    }

    // Get priority numeric value for sorting
    getPriorityValue(priority) {
        const priorities = { high: 3, medium: 2, low: 1 };
        return priorities[priority] || 0;
    }

    // Update task counts in section titles
    updateTaskCounts(todayCount, futureCount, completedCount) {
        const sections = document.querySelectorAll('.section-title');
        if (sections[0]) sections[0].innerHTML = `<i class="fas fa-calendar-day"></i> Today's Tasks (${todayCount})`;
        if (sections[1]) sections[1].innerHTML = `<i class="fas fa-calendar-alt"></i> Future Tasks (${futureCount})`;
        if (sections[2]) sections[2].innerHTML = `<i class="fas fa-check-circle"></i> Completed Tasks (${completedCount})`;
    }

    // Toggle task completion status
    toggleComplete(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            
            const action = task.completed ? 'completed' : 'marked as incomplete';
            this.showAlert(`Task ${action}!`, 'success');
        }
    }

    // Delete task
    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.saveTasks();
            this.renderTasks();
            this.showAlert('Task deleted successfully!', 'success');
        }
    }

    // Get task statistics
    getStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = total - completed;
        const overdue = this.tasks.filter(t => 
            !t.completed && t.date < this.getTodaysDate()
        ).length;

        return { total, completed, pending, overdue };
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.todoApp = new TodoApp();
});

// Add some helper functions for debugging (optional)
window.clearAllTasks = function() {
    if (confirm('Are you sure you want to clear all tasks? This cannot be undone.')) {
        localStorage.removeItem('todoTasks');
        window.location.reload();
    }
};

window.exportTasks = function() {
    const tasks = JSON.parse(localStorage.getItem('todoTasks') || '[]');
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'todo-tasks-' + new Date().toISOString().split('T')[0] + '.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
};