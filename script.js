// Get current date
function updateDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date();
    document.getElementById('dateDisplay').textContent = today.toLocaleDateString('en-US', options);
}

// Load habits from localStorage
function loadHabits() {
    const saved = localStorage.getItem('dailyHabits');
    return saved ? JSON.parse(saved) : [];
}

// Save habits to localStorage
function saveHabits(habits) {
    localStorage.setItem('dailyHabits', JSON.stringify(habits));
}

let habits = loadHabits();

// Update statistics
function updateStats() {
    const total = habits.length;
    const completed = habits.filter(h => h.completed).length;
    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById('totalHabits').textContent = total;
    document.getElementById('completedHabits').textContent = completed;
    document.getElementById('progressPercent').textContent = progress + '%';
}

// Render habits list
function renderHabits() {
    const habitsList = document.getElementById('habitsList');
    
    if (habits.length === 0) {
        habitsList.innerHTML = `
            <div class="empty-state">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M9 11l3 3L22 4"></path>
                    <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"></path>
                </svg>
                <h3>No habits yet</h3>
                <p>Start building your daily routine</p>
            </div>
        `;
        return;
    }

    habitsList.innerHTML = habits.map((habit, index) => `
        <div class="habit-item ${habit.completed ? 'completed' : ''}" data-index="${index}">
            <div class="checkbox"></div>
            <div class="habit-text">${habit.text}</div>
            <div class="habit-time">${habit.time}</div>
            <button class="delete-btn" onclick="deleteHabit(${index})">×</button>
        </div>
    `).join('');

    // Add click listeners
    document.querySelectorAll('.habit-item').forEach(item => {
        item.addEventListener('click', function(e) {
            if (!e.target.classList.contains('delete-btn')) {
                const index = this.dataset.index;
                toggleHabit(index);
            }
        });
    });

    updateStats();
}

// Add new habit
function addHabit(text) {
    if (!text.trim()) return;

    const now = new Date();
    const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    habits.unshift({
        text: text.trim(),
        completed: false,
        time: time,
        id: Date.now()
    });

    saveHabits(habits);
    renderHabits();
    document.getElementById('habitInput').value = '';
}

// Toggle habit completion
function toggleHabit(index) {
    habits[index].completed = !habits[index].completed;
    saveHabits(habits);
    renderHabits();
}

// Delete habit
function deleteHabit(index) {
    habits.splice(index, 1);
    saveHabits(habits);
    renderHabits();
}

// Event Listeners
document.getElementById('addBtn').addEventListener('click', () => {
    const input = document.getElementById('habitInput');
    addHabit(input.value);
});

document.getElementById('habitInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addHabit(e.target.value);
    }
});

// Category button clicks
document.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const category = this.dataset.category;
        document.getElementById('habitInput').value = category;
        document.getElementById('habitInput').focus();
    });
});

// Initialize
updateDate();
renderHabits();

// Reset completed status at midnight
function checkNewDay() {
    const lastDate = localStorage.getItem('lastDate');
    const today = new Date().toDateString();
    
    if (lastDate !== today) {
        habits.forEach(habit => habit.completed = false);
        saveHabits(habits);
        renderHabits();
        localStorage.setItem('lastDate', today);
    }
}

checkNewDay();
// Check every minute for new day
setInterval(checkNewDay, 60000);