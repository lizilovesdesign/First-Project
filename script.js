document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    let todos = JSON.parse(localStorage.getItem('premiumTodos')) || [];
    let currentFilter = 'all';

    // --- DOM Elements ---
    const todoInput = document.getElementById('todo-input');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');
    const itemsLeftEl = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // --- Core Functions ---
    const saveTodos = () => {
        localStorage.setItem('premiumTodos', JSON.stringify(todos));
    };

    const generateId = () => {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    };

    const addTodo = (text) => {
        if (!text.trim()) return;
        const newTodo = {
            id: generateId(),
            text: text.trim(),
            completed: false,
            createdAt: Date.now()
        };
        todos.unshift(newTodo); // Add to beginning
        saveTodos();
        renderTodos();
        todoInput.value = '';
    };

    const toggleTodo = (id) => {
        todos = todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        saveTodos();
        renderTodos();
    };

    const deleteTodo = (id) => {
        const li = document.getElementById(`todo-${id}`);
        if (li) {
            // Apply fade-out animation before actual removal
            li.classList.add('fade-out');
            setTimeout(() => {
                todos = todos.filter(todo => todo.id !== id);
                saveTodos();
                renderTodos();
            }, 300); // Wait for animation to finish
        } else {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodos();
        }
    };

    const clearCompleted = () => {
        todos = todos.filter(todo => !todo.completed);
        saveTodos();
        renderTodos();
    };

    const updateItemsLeft = () => {
        const activeCount = todos.filter(todo => !todo.completed).length;
        itemsLeftEl.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
    };

    // --- Render ---
    const renderTodos = () => {
        todoList.innerHTML = '';
        
        let filteredTodos = todos;
        if (currentFilter === 'active') {
            filteredTodos = todos.filter(todo => !todo.completed);
        } else if (currentFilter === 'completed') {
            filteredTodos = todos.filter(todo => todo.completed);
        }

        if (filteredTodos.length === 0) {
            todoList.innerHTML = `<div class="empty-state">No tasks found.</div>`;
        } else {
            filteredTodos.forEach(todo => {
                const li = document.createElement('li');
                li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
                li.id = `todo-${todo.id}`;
                
                li.innerHTML = `
                    <label class="checkbox-container">
                        <input type="checkbox" ${todo.completed ? 'checked' : ''} aria-label="Toggle task">
                        <span class="checkmark"></span>
                    </label>
                    <span class="todo-text">${escapeHTML(todo.text)}</span>
                    <button class="delete-btn" aria-label="Delete task">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M19 7L18.1327 19.1425C18.0579 20.1891 17.187 21 16.1378 21H7.86224C6.81296 21 5.94208 20.1891 5.86732 19.1425L5 7M10 11V17M14 11V17M15 7V4C15 3.44772 14.5523 3 14 3H10C9.44772 3 9 3.44772 9 4V7M4 7H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                `;

                // Add event listeners within the created element to avoid event delegation complexity here
                const checkbox = li.querySelector('input[type="checkbox"]');
                checkbox.addEventListener('change', () => toggleTodo(todo.id));

                const deleteButton = li.querySelector('.delete-btn');
                deleteButton.addEventListener('click', () => deleteTodo(todo.id));

                todoList.appendChild(li);
            });
        }
        
        updateItemsLeft();
    };

    // Utility to prevent XSS
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // --- Event Listeners ---
    addBtn.addEventListener('click', () => {
        addTodo(todoInput.value);
    });

    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo(todoInput.value);
        }
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active class
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update filter state and render
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    // --- Initial Render ---
    renderTodos();
});
