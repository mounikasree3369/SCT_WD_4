/* ==========================================================================
   ZENTASK: APPLICATION LOGIC ENGINE
   ========================================================================== */

// --- 1. Sound Synthesis Engine (Web Audio API) ---
class RetroSynthEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleSound() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  // Play standard note when clicking synth pads
  playNote(frequency, type = 'triangle', duration = 0.2) {
    if (!this.enabled) return;
    this.init();
    try {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
      
      gainNode.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio Context init error:", e);
    }
  }

  // synthesized Coin Sound (Task Added)
  playCoin() {
    if (!this.enabled) return;
    this.init();
    try {
      const now = this.ctx.currentTime;
      const playTone = (freq, start, dur) => {
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        
        gainNode.gain.setValueAtTime(0.12, start);
        gainNode.gain.exponentialRampToValueAtTime(0.001, start + dur);
        
        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);
        
        osc.start(start);
        osc.stop(start + dur);
      };
      // Classic 8-bit double coin sound
      playTone(987.77, now, 0.08); // B5
      playTone(1318.51, now + 0.08, 0.25); // E6
    } catch (e) {
      console.warn(e);
    }
  }

  // synthesized Level up / Completion Chord Arpeggio (Task Completed)
  playComplete() {
    if (!this.enabled) return;
    this.init();
    try {
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5 -> E5 -> G5 -> C6
      notes.forEach((freq, idx) => {
        const start = now + (idx * 0.07);
        const dur = 0.25;
        
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        
        gainNode.gain.setValueAtTime(0.12, start);
        gainNode.gain.exponentialRampToValueAtTime(0.001, start + dur);
        
        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);
        
        osc.start(start);
        osc.stop(start + dur);
      });
    } catch (e) {
      console.warn(e);
    }
  }

  // synthesized Zap / Falloff Frequency Sound (Task Deleted)
  playZap() {
    if (!this.enabled) return;
    this.init();
    try {
      const now = this.ctx.currentTime;
      const duration = 0.3;

      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'sawtooth';
      // Pitch sweeping downwards from 900Hz to 60Hz
      osc.frequency.setValueAtTime(900, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + duration);

      gainNode.gain.setValueAtTime(0.15, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start();
      osc.stop(now + duration);
    } catch (e) {
      console.warn(e);
    }
  }

  // synthesized Epic chord sweep (Level Up Toast)
  playLevelUpChord() {
    if (!this.enabled) return;
    this.init();
    try {
      const now = this.ctx.currentTime;
      const frequencies = [261.63, 329.63, 392.00, 523.25, 659.25, 1046.50]; // Rich harmony
      
      frequencies.forEach((freq, idx) => {
        const start = now + (idx * 0.05);
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);

        gainNode.gain.setValueAtTime(0.08, start);
        gainNode.gain.exponentialRampToValueAtTime(0.001, start + 0.6);

        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        osc.start(start);
        osc.stop(start + 0.6);
      });
    } catch (e) {
      console.warn(e);
    }
  }
}

// Instantiate Synth
const synth = new RetroSynthEngine();

// --- 2. Application Core State Management ---
const state = {
  tasks: [],
  categories: [
    { id: 'deck-all', label: 'ALL DECKS', emoji: '💾', isDefault: true },
    { id: 'deck-work', label: 'Work', emoji: '🏢', isDefault: false },
    { id: 'deck-home', label: 'Home', emoji: '🏠', isDefault: false },
    { id: 'deck-shopping', label: 'Shopping', emoji: '🛒', isDefault: false },
  ],
  activeCategoryFilter: 'deck-all',
  activeStatusFilter: 'all',
  searchQuery: '',
  sortBy: 'date-asc',
  
  // Gamified levels
  xp: 0,
  level: 1,
  
  // Virtual Pet Status comments
  pet: {
    name: 'BYTE-Y',
    mood: 'HAPPY', // HAPPY, HUNGRY, ANXIOUS, EXCITED
    sprite: '👾',
    comments: {
      load: ["Ready to work, user!", "Feed me some completed tasks!", "Have you backed up your database today?", "Looking retro-fresh!"],
      addTask: ["Inserting task into sector 0...", "Added command queue!", "Byte count increased!", "Let's get this done!"],
      completeTask: ["YUM! That task was tasty!", "Chime activated! +15 XP!", "Outstanding performance!", "Level up soon, hopefully!"],
      deleteTask: ["Zapped! Erased from memory.", "Command aborted.", "De-allocated memory space!"],
      idle: ["Scanning systems... OK", "Did you know 8-bit sounds rule?", "Pixel perfect planning!", "Vaporwave sounds good right now.", "A clean task list is a happy mind!"],
      overdue: ["System alert: critical delays! 🚨", "Tasks are clogging the tubes!", "Bytes are burning! Clear schedule!"]
    }
  }
};

// Map notes for the 8-bit Synth Pad keys
const NOTES_FREQ = {
  'C4': 261.63,
  'E4': 329.63,
  'G4': 392.00,
  'C5': 523.25
};

// LocalStorage Engines
function saveStateToStorage() {
  localStorage.setItem('zentask_tasks', JSON.stringify(state.tasks));
  localStorage.setItem('zentask_categories', JSON.stringify(state.categories));
  localStorage.setItem('zentask_xp', state.xp.toString());
  localStorage.setItem('zentask_level', state.level.toString());
  localStorage.setItem('zentask_sound', synth.enabled.toString());
}

function loadStateFromStorage() {
  const storedTasks = localStorage.getItem('zentask_tasks');
  const storedCategories = localStorage.getItem('zentask_categories');
  const storedXP = localStorage.getItem('zentask_xp');
  const storedLevel = localStorage.getItem('zentask_level');
  const storedSound = localStorage.getItem('zentask_sound');

  if (storedTasks) state.tasks = JSON.parse(storedTasks);
  if (storedCategories) state.categories = JSON.parse(storedCategories);
  if (storedXP) state.xp = parseInt(storedXP, 10);
  if (storedLevel) state.level = parseInt(storedLevel, 10);
  if (storedSound !== null) synth.enabled = (storedSound === 'true');
}

// --- 3. UI Rendering & Controllers ---

// Live clock updating
function updateClock() {
  const clockElement = document.getElementById('live-clock');
  if (!clockElement) return;
  const now = new Date();
  const hrs = now.getHours().toString().padStart(2, '0');
  const mins = now.getMinutes().toString().padStart(2, '0');
  const secs = now.getSeconds().toString().padStart(2, '0');
  clockElement.textContent = `${hrs}:${mins}:${secs}`;
}

// Gamified XP system UI
function updateXPBar() {
  const lvlElement = document.getElementById('profile-level');
  const xpElement = document.getElementById('profile-xp');
  const xpNeededElement = document.getElementById('profile-xp-needed');
  const barElement = document.getElementById('profile-xp-bar');

  if (!lvlElement) return;

  const xpNeededForCurrent = 100; // 100 XP per level
  
  lvlElement.textContent = state.level;
  xpElement.textContent = state.xp;
  xpNeededElement.textContent = xpNeededForCurrent;
  
  const percentage = Math.min((state.xp / xpNeededForCurrent) * 100, 100);
  barElement.style.width = `${percentage}%`;
}

// Add XP points (gamification)
function addXP(amount) {
  state.xp += amount;
  if (state.xp >= 100) {
    state.xp -= 100;
    state.level += 1;
    
    // Level Up Celebration
    setTimeout(() => {
      synth.playLevelUpChord();
      triggerLevelUpToast();
    }, 150);
  }
  updateXPBar();
  saveStateToStorage();
}

function triggerLevelUpToast() {
  const toast = document.getElementById('level-up-toast');
  const toastVal = document.getElementById('toast-level-val');
  if (toast && toastVal) {
    toastVal.textContent = state.level;
    toast.classList.remove('hidden');
    
    // Animate Pet to celebrate
    triggerPetSpeech("OH MY GOSH! We leveled up! 🚀");
    updatePetConsole('EXCITED');
  }
}

function closeLevelUpToast() {
  const toast = document.getElementById('level-up-toast');
  if (toast) {
    toast.classList.add('hidden');
    updatePetConsole('HAPPY');
  }
}

// Pet Speech Console update
function triggerPetSpeech(speechText) {
  const speechBubble = document.getElementById('pet-speech');
  if (speechBubble) {
    speechBubble.textContent = speechText ? `"${speechText}"` : '"Ready to work!"';
  }
}

// Pet Mood and Emoji Sprite toggles
function updatePetConsole(mood) {
  state.pet.mood = mood;
  const spriteEl = document.getElementById('pet-sprite');
  const statusEl = document.getElementById('pet-status');

  if (!spriteEl || !statusEl) return;

  statusEl.textContent = mood;
  
  // Set retro character design sprites
  if (mood === 'HAPPY') {
    state.pet.sprite = '👾';
    spriteEl.style.animation = 'pet-bounce 1s infinite alternate ease-in-out';
  } else if (mood === 'HUNGRY') {
    state.pet.sprite = '💀';
    spriteEl.style.animation = 'none';
  } else if (mood === 'ANXIOUS') {
    state.pet.sprite = '👽';
    spriteEl.style.animation = 'wobble 0.5s infinite linear';
  } else if (mood === 'EXCITED') {
    state.pet.sprite = '🤖';
    spriteEl.style.animation = 'pet-bounce 0.4s infinite alternate ease-in-out';
  }
  spriteEl.textContent = state.pet.sprite;
}

// Periodic idle chat for the retro character
function triggerIdleSpeech() {
  // If anxious/overdue, keep warning comments
  const overdueCount = state.tasks.filter(t => !t.completed && isOverdue(t)).length;
  if (overdueCount > 0) {
    updatePetConsole('ANXIOUS');
    const idx = Math.floor(Math.random() * state.pet.comments.overdue.length);
    triggerPetSpeech(state.pet.comments.overdue[idx]);
    return;
  }

  // Normal random chats
  const idx = Math.floor(Math.random() * state.pet.comments.idle.length);
  triggerPetSpeech(state.pet.comments.idle[idx]);
  updatePetConsole('HAPPY');
}

// Helper to determine if a scheduled task is overdue
function isOverdue(task) {
  if (!task.dueDateTime) return false;
  const now = new Date();
  const due = new Date(task.dueDateTime);
  return due < now;
}

// Compute Statistics Terminal Card data
function renderStatsTerminal() {
  const total = state.tasks.length;
  const completed = state.tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const percentVal = total > 0 ? Math.round((completed / total) * 100) : 0;

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-completed').textContent = completed;
  document.getElementById('stat-pending').textContent = pending;
  document.getElementById('stat-percentage').textContent = `${percentVal}%`;

  const barEl = document.getElementById('stat-progress-bar');
  if (barEl) barEl.style.width = `${percentVal}%`;
}

// Render left panel category list (tapes list)
function renderCategoryLists() {
  const container = document.getElementById('category-lists');
  const selectDropdown = document.getElementById('task-category-select');
  const editDropdown = document.getElementById('edit-category-select');

  if (!container) return;

  container.innerHTML = '';
  
  // Update select fields inside forms
  let selectHTML = '';
  let activeSelectHTML = '';
  
  state.categories.forEach(cat => {
    // Add to HTML selectors (filter out the meta filter 'ALL DECKS' for adding/editing tasks)
    if (cat.id !== 'deck-all') {
      selectHTML += `<option value="${cat.id}">${cat.emoji} ${cat.label.toUpperCase()}</option>`;
    }
    
    // Sidebar list buttons
    let taskCount = 0;
    if (cat.id === 'deck-all') {
      taskCount = state.tasks.length;
    } else {
      taskCount = state.tasks.filter(t => t.category === cat.id).length;
    }

    const isActive = (state.activeCategoryFilter === cat.id) ? 'active' : '';

    const listElement = document.createElement('div');
    listElement.className = `list-deck-item ${isActive}`;
    listElement.setAttribute('data-id', cat.id);
    listElement.innerHTML = `
      <div class="list-item-meta">
        <span class="emoji-indicator">${cat.emoji}</span>
        <span class="label-indicator">${cat.label}</span>
      </div>
      <span class="badge-count">${taskCount}</span>
    `;

    // Filter trigger
    listElement.addEventListener('click', () => {
      synth.playNote(349.23, 'triangle', 0.1); // Play high-tech select sound
      state.activeCategoryFilter = cat.id;
      renderCategoryLists();
      renderTasks();
    });

    container.appendChild(listElement);
  });

  if (selectDropdown) selectDropdown.innerHTML = selectHTML;
  if (editDropdown) editDropdown.innerHTML = selectHTML;
  
  document.getElementById('total-lists-count').textContent = state.categories.length;
}

// Main task card renderer
function renderTasks() {
  const container = document.getElementById('tasks-list');
  const emptyState = document.getElementById('empty-state');
  if (!container) return;

  container.innerHTML = '';

  // 1. FILTERING
  let filtered = [...state.tasks];

  // Filter by search text
  if (state.searchQuery.trim() !== '') {
    const q = state.searchQuery.toLowerCase();
    filtered = filtered.filter(t => 
      t.title.toLowerCase().includes(q) || 
      (t.description && t.description.toLowerCase().includes(q))
    );
  }

  // Filter by deck category
  if (state.activeCategoryFilter !== 'deck-all') {
    filtered = filtered.filter(t => t.category === state.activeCategoryFilter);
  }

  // Filter by active status filter (ALL, PENDING, COMPLETED, OVERDUE)
  if (state.activeStatusFilter === 'pending') {
    filtered = filtered.filter(t => !t.completed);
  } else if (state.activeStatusFilter === 'completed') {
    filtered = filtered.filter(t => t.completed);
  } else if (state.activeStatusFilter === 'overdue') {
    filtered = filtered.filter(t => !t.completed && isOverdue(t));
  }

  // 2. SORTING
  filtered.sort((a, b) => {
    if (state.sortBy === 'date-asc') {
      if (!a.dueDateTime) return 1;
      if (!b.dueDateTime) return -1;
      return new Date(a.dueDateTime) - new Date(b.dueDateTime);
    } else if (state.sortBy === 'date-desc') {
      if (!a.dueDateTime) return 1;
      if (!b.dueDateTime) return -1;
      return new Date(b.dueDateTime) - new Date(a.dueDateTime);
    } else if (state.sortBy === 'priority-desc') {
      const pMap = { 'high': 3, 'medium': 2, 'low': 1 };
      return pMap[b.priority] - pMap[a.priority];
    } else if (state.sortBy === 'priority-asc') {
      const pMap = { 'high': 3, 'medium': 2, 'low': 1 };
      return pMap[a.priority] - pMap[b.priority];
    } else if (state.sortBy === 'alphabetical') {
      return a.title.localeCompare(b.title);
    }
    return 0;
  });

  // Empty state handling
  if (filtered.length === 0) {
    if (emptyState) emptyState.classList.remove('hidden');
  } else {
    if (emptyState) emptyState.classList.add('hidden');
  }

  // 3. GENERATING CARDS
  filtered.forEach(task => {
    const card = document.createElement('div');
    const isTaskCompleted = task.completed ? 'task-completed' : '';
    card.className = `task-card brutalist-card ${isTaskCompleted}`;
    card.setAttribute('data-id', task.id);

    // Find category details
    const categoryInfo = state.categories.find(c => c.id === task.category) || { emoji: '💾', label: 'SYSTEM' };

    // Format Scheduled DateTime
    let scheduleHTML = '';
    if (task.dueDateTime) {
      const dt = new Date(task.dueDateTime);
      const isCritical = isOverdue(task) && !task.completed;
      const criticalClass = isCritical ? 'critical-time' : '';
      
      const formattedDate = dt.toLocaleDateString([], { month: 'short', day: 'numeric' });
      const formattedTime = dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      scheduleHTML = `
        <span class="card-badge badge-schedule ${criticalClass}">
          📅 ${formattedDate} @ ${formattedTime} ${isCritical ? ' (CRITICAL_ALERT)' : ''}
        </span>
      `;
    }

    card.innerHTML = `
      <!-- Column 1: Custom Tactile Checkbox -->
      <label class="checkbox-container">
        <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTaskComplete('${task.id}')">
        <span class="checkmark"></span>
      </label>

      <!-- Column 2: Details & Badges -->
      <div class="task-details">
        <div class="task-title">${escapeHTML(task.title)}</div>
        ${task.description ? `<div class="task-desc">${escapeHTML(task.description)}</div>` : ''}
        <div class="task-meta-badges">
          <span class="card-badge badge-deck">
            ${categoryInfo.emoji} ${categoryInfo.label.toUpperCase()}
          </span>
          <span class="card-badge badge-priority prio-${task.priority}">
            🔥 ${task.priority.toUpperCase()}
          </span>
          ${scheduleHTML}
        </div>
      </div>

      <!-- Column 3: Edit / Delete Operations -->
      <div class="task-actions">
        <button class="btn-icon btn-edit" onclick="openEditTaskModal('${task.id}')" title="Edit Parameters">
          ✏️
        </button>
        <button class="btn-icon btn-delete" onclick="deleteTask('${task.id}')" title="Wipe Task">
          🗑️
        </button>
      </div>
    `;

    container.appendChild(card);
  });

  renderStatsTerminal();
}

// Escape tags helper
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

// --- 4. Interactions & Event Handlers ---

// Create new task
function handleAddTask(e) {
  e.preventDefault();
  
  const titleInput = document.getElementById('task-title-input');
  const descInput = document.getElementById('task-desc-input');
  const categorySelect = document.getElementById('task-category-select');
  const priorityRadio = document.querySelector('input[name="priority"]:checked');
  const dateTimeInput = document.getElementById('task-datetime-input');

  if (!titleInput.value.trim()) return;

  const newTask = {
    id: Date.now().toString(),
    title: titleInput.value.trim(),
    description: descInput.value.trim(),
    category: categorySelect.value,
    priority: priorityRadio.value,
    dueDateTime: dateTimeInput.value || null,
    completed: false,
    createdAt: new Date().toISOString()
  };

  state.tasks.push(newTask);
  
  // Play retro synth coin sound
  synth.playCoin();

  // Gamification reward
  addXP(5);

  // Trigger pet commentary
  const commentIdx = Math.floor(Math.random() * state.pet.comments.addTask.length);
  triggerPetSpeech(state.pet.comments.addTask[commentIdx]);
  updatePetConsole('EXCITED');

  // Reset inputs
  titleInput.value = '';
  descInput.value = '';
  dateTimeInput.value = '';
  
  saveStateToStorage();
  renderCategoryLists(); // Recalculate badge counts
  renderTasks();
  
  // Reset pet mood back to happy after a small delay
  setTimeout(() => {
    updatePetConsole('HAPPY');
  }, 1500);
}

// Toggle status of a task
window.toggleTaskComplete = function(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;

  task.completed = !task.completed;

  if (task.completed) {
    // Play complete chord sound arpeggio
    synth.playComplete();
    
    // Add XP points (completing gives substantial XP)
    addXP(15);

    // Comment
    const commentIdx = Math.floor(Math.random() * state.pet.comments.completeTask.length);
    triggerPetSpeech(state.pet.comments.completeTask[commentIdx]);
    updatePetConsole('EXCITED');

    // Trigger visual confetti/pulse effect on card
    const cardEl = document.querySelector(`.task-card[data-id="${id}"]`);
    if (cardEl) {
      cardEl.classList.add('task-completed');
    }
  } else {
    // Simple buzz tone
    synth.playNote(220, 'sine', 0.15);
    triggerPetSpeech("Oh, uncompleted commands?");
    updatePetConsole('HAPPY');
  }

  saveStateToStorage();
  renderCategoryLists();
  renderTasks();

  setTimeout(() => {
    updatePetConsole('HAPPY');
  }, 2000);
};

// Soft Delete task
window.deleteTask = function(id) {
  // Find task index
  const index = state.tasks.findIndex(t => t.id === id);
  if (index === -1) return;

  // Visual collapse effect before real DOM remove
  const cardEl = document.querySelector(`.task-card[data-id="${id}"]`);
  if (cardEl) {
    cardEl.style.transform = 'scale(0.85) rotate(-3deg)';
    cardEl.style.opacity = '0';
    cardEl.style.transition = 'all 0.25s ease-in-out';
  }

  // Play zap audio sound
  synth.playZap();

  setTimeout(() => {
    state.tasks.splice(index, 1);
    
    // Comment
    const commentIdx = Math.floor(Math.random() * state.pet.comments.deleteTask.length);
    triggerPetSpeech(state.pet.comments.deleteTask[commentIdx]);
    
    saveStateToStorage();
    renderCategoryLists();
    renderTasks();
  }, 250);
};

// Open Edit Task Overlay dialog modal
window.openEditTaskModal = function(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;

  synth.playNote(440, 'triangle', 0.1);

  document.getElementById('edit-task-id').value = task.id;
  document.getElementById('edit-title-input').value = task.title;
  document.getElementById('edit-desc-input').value = task.description || '';
  document.getElementById('edit-category-select').value = task.category;
  document.getElementById('edit-datetime-input').value = task.dueDateTime || '';
  
  // Set priority radios
  document.getElementById('edit-prio-low').checked = (task.priority === 'low');
  document.getElementById('edit-prio-medium').checked = (task.priority === 'medium');
  document.getElementById('edit-prio-high').checked = (task.priority === 'high');

  // Reveal Modal
  document.getElementById('edit-task-modal').classList.remove('hidden');
};

// Complete task updates
function handleUpdateTask(e) {
  e.preventDefault();

  const id = document.getElementById('edit-task-id').value;
  const task = state.tasks.find(t => t.id === id);
  
  if (!task) return;

  task.title = document.getElementById('edit-title-input').value.trim();
  task.description = document.getElementById('edit-desc-input').value.trim();
  task.category = document.getElementById('edit-category-select').value;
  task.dueDateTime = document.getElementById('edit-datetime-input').value || null;
  
  const priorityRadio = document.querySelector('input[name="edit-priority"]:checked');
  task.priority = priorityRadio.value;

  // Close modal and refresh
  document.getElementById('edit-task-modal').classList.add('hidden');
  
  synth.playCoin(); // confirm synth sound
  triggerPetSpeech("Task parameters optimized! 🛠️");

  saveStateToStorage();
  renderCategoryLists();
  renderTasks();
}

// Add lists decks (categories) modal handlers
function handleCreateList(e) {
  e.preventDefault();

  const nameInput = document.getElementById('list-name-input');
  const emojiSelect = document.getElementById('list-emoji-input');

  const newId = 'deck-' + Date.now();
  const newCat = {
    id: newId,
    label: nameInput.value.trim(),
    emoji: emojiSelect.value,
    isDefault: false
  };

  state.categories.push(newCat);
  addXP(10); // Reward list creators!

  synth.playCoin();
  triggerPetSpeech(`Initialized tape deck: ${newCat.emoji} ${newCat.label.toUpperCase()}!`);

  // Close and reset
  document.getElementById('add-list-modal').classList.add('hidden');
  nameInput.value = '';
  
  saveStateToStorage();
  renderCategoryLists();
}

// --- 5. DOM Initialization and Events Bindings ---
document.addEventListener('DOMContentLoaded', () => {
  // Load State from persistence
  loadStateFromStorage();

  // Setup Sound Toggle Panel
  const soundToggle = document.getElementById('sound-toggle-btn');
  const soundIcon = document.getElementById('sound-icon');
  const soundText = document.getElementById('sound-text');
  
  const updateSoundButtonUI = () => {
    if (synth.enabled) {
      soundToggle.classList.remove('muted');
      soundIcon.textContent = '🔊';
      soundText.textContent = 'SOUNDS: ON';
    } else {
      soundToggle.classList.add('muted');
      soundIcon.textContent = '🔇';
      soundText.textContent = 'SOUNDS: OFF';
    }
  };

  updateSoundButtonUI();

  soundToggle.addEventListener('click', () => {
    const isEnabled = synth.toggleSound();
    if (isEnabled) {
      // Play brief test sound when toggled back on
      synth.playNote(523.25, 'triangle', 0.1);
    }
    updateSoundButtonUI();
    saveStateToStorage();
  });

  // Clock ticks
  setInterval(updateClock, 1000);
  updateClock();

  // Initial XP values
  updateXPBar();

  // Sidebar widget initial pet states
  const randomLoadComment = state.pet.comments.load[Math.floor(Math.random() * state.pet.comments.load.length)];
  triggerPetSpeech(randomLoadComment);
  updatePetConsole('HAPPY');

  // Idle cycle chatter for pet Byte-y (every 25 seconds)
  setInterval(triggerIdleSpeech, 25000);

  // Bind add list modals
  const addListBtn = document.getElementById('open-add-list-modal');
  const closeListModalBtn = document.getElementById('close-list-modal');
  const cancelListModalBtn = document.getElementById('cancel-list-modal');
  const listModal = document.getElementById('add-list-modal');

  addListBtn.addEventListener('click', () => {
    synth.playNote(440, 'triangle', 0.1);
    listModal.classList.remove('hidden');
  });

  const closeListModal = () => {
    listModal.classList.add('hidden');
  };
  closeListModalBtn.addEventListener('click', closeListModal);
  cancelListModalBtn.addEventListener('click', closeListModal);

  // Bind edit task modals
  const editModal = document.getElementById('edit-task-modal');
  const closeEditModalBtn = document.getElementById('close-edit-modal');
  const cancelEditModalBtn = document.getElementById('cancel-edit-modal');

  const closeEditModal = () => {
    editModal.classList.add('hidden');
  };
  closeEditModalBtn.addEventListener('click', closeEditModal);
  cancelEditModalBtn.addEventListener('click', closeEditModal);

  // Form actions hooks
  document.getElementById('create-list-form').addEventListener('submit', handleCreateList);
  document.getElementById('edit-task-form').addEventListener('submit', handleUpdateTask);

  // Interactive manual synth keyboard controller
  const synthPads = document.querySelectorAll('.synth-pad');
  synthPads.forEach(pad => {
    pad.addEventListener('click', () => {
      const note = pad.getAttribute('data-note');
      const freq = NOTES_FREQ[note] || 261.63;
      synth.playNote(freq, 'triangle', 0.25);
    });
  });

  // Sound SFX boards buttons
  document.getElementById('btn-sfx-coin').addEventListener('click', () => synth.playCoin());
  document.getElementById('btn-sfx-complete').addEventListener('click', () => synth.playLevelUpChord());
  document.getElementById('btn-sfx-zap').addEventListener('click', () => synth.playZap());

  // Search input actions
  const searchInput = document.getElementById('search-input');
  searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderTasks();
  });

  // Sort dropdown selectors
  const sortSelect = document.getElementById('sort-select');
  sortSelect.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    renderTasks();
  });

  // Status Filter tabs click hooks
  const filterTabs = document.querySelectorAll('.filter-tab');
  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      synth.playNote(392.00, 'triangle', 0.08);
      filterTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      state.activeStatusFilter = tab.getAttribute('data-filter');
      renderTasks();
    });
  });

  // Render initial layouts
  renderCategoryLists();
  renderTasks();
});
