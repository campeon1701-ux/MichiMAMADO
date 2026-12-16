// ============================================================
// FITNESS APP - Core Application Logic
// ============================================================

(function() {
  'use strict';

  // ---- State ----
  const state = {
    currentProfile: 'sebastian', // 'sebastian' | 'partner'
    currentView: 'workout',
    selectedWeek: 0,
    selectedDay: null,
    activeWorkout: null, // current workout session in progress
    timerInterval: null,
    timerSeconds: 60,
    timerRunning: false,
    timerInitial: 60,
    selectedSound: 'funny', // 'funny' | 'beep' | 'custom'
    customSoundBlob: null,
    cardioProtocol: null,
    cardioPhaseIndex: 0,
    cardioRound: 0,
    cardioRunning: false,
    cardioInterval: null,
    editingRoutine: false,
  };

  // ---- IndexedDB ----
  let db = null;
  const DB_NAME = 'FitTrackDB';
  const DB_VERSION = 2;

  function openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onerror = () => reject(req.error);
      req.onupgradeneeded = (e) => {
        const d = e.target.result;
        // Workout logs
        if (!d.objectStoreNames.contains('workouts')) {
          const ws = d.createObjectStore('workouts', { keyPath: 'id', autoIncrement: true });
          ws.createIndex('profile', 'profile', { unique: false });
          ws.createIndex('date', 'date', { unique: false });
          ws.createIndex('exercise', 'exerciseId', { unique: false });
        }
        // Meal logs
        if (!d.objectStoreNames.contains('meals')) {
          const ms = d.createObjectStore('meals', { keyPath: 'id', autoIncrement: true });
          ms.createIndex('profile', 'profile', { unique: false });
          ms.createIndex('date', 'date', { unique: false });
        }
        // Cardio logs
        if (!d.objectStoreNames.contains('cardio')) {
          const cs = d.createObjectStore('cardio', { keyPath: 'id', autoIncrement: true });
          cs.createIndex('profile', 'profile', { unique: false });
          cs.createIndex('date', 'date', { unique: false });
        }
        // Settings
        if (!d.objectStoreNames.contains('settings')) {
          d.createObjectStore('settings', { keyPath: 'key' });
        }
        // Custom routines
        if (!d.objectStoreNames.contains('customRoutines')) {
          d.createObjectStore('customRoutines', { keyPath: 'id', autoIncrement: true });
        }
        // Custom sounds
        if (!d.objectStoreNames.contains('sounds')) {
          d.createObjectStore('sounds', { keyPath: 'name' });
        }
        // Meal plan checks
        if (!d.objectStoreNames.contains('meal-checks')) {
          const mcs = d.createObjectStore('meal-checks', { keyPath: 'id', autoIncrement: true });
          mcs.createIndex('date', 'date', { unique: false });
          mcs.createIndex('mealKey', 'mealKey', { unique: false });
        }
      };
      req.onsuccess = () => {
        db = req.result;
        resolve(db);
      };
    });
  }

  function dbPut(store, data) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      const s = tx.objectStore(store);
      const req = s.put(data);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function dbGetAll(store, indexName, value) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readonly');
      const s = tx.objectStore(store);
      let req;
      if (indexName && value !== undefined) {
        const idx = s.index(indexName);
        req = idx.getAll(value);
      } else {
        req = s.getAll();
      }
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function dbGet(store, key) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readonly');
      const s = tx.objectStore(store);
      const req = s.get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function dbDelete(store, key) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      const s = tx.objectStore(store);
      const req = s.delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  function dbClear(store) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      const s = tx.objectStore(store);
      const req = s.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  // ---- Helpers ----
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);
  const mainContent = () => $('#main-content');

  function today() {
    return new Date().toISOString().split('T')[0];
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  function showToast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500);
  }

  function escHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ---- Date in header ----
  function updateHeaderDate() {
    const d = new Date();
    $('#header-date').textContent = d.toLocaleDateString('es-ES', {
      weekday: 'long', day: 'numeric', month: 'long'
    });
  }

  // ---- Audio / Timer Sounds ----
  let audioCtx = null;

  function getAudioCtx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playBeepSound() {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    osc.type = 'sine';
    gain.gain.value = 0.5;
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.15);
    // Second beep
    setTimeout(() => {
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.frequency.value = 1100;
      osc2.type = 'sine';
      gain2.gain.value = 0.5;
      osc2.start(ctx.currentTime);
      osc2.stop(ctx.currentTime + 0.3);
    }, 200);
  }

  function playFunnySound() {
    const ctx = getAudioCtx();
    // Descending whoop
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.4);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.5);
    // Spring boing
    setTimeout(() => {
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(300, ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.2);
      osc2.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.4);
      gain2.gain.setValueAtTime(0.3, ctx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc2.start(ctx.currentTime);
      osc2.stop(ctx.currentTime + 0.5);
    }, 500);
  }

  async function playCustomSound() {
    const stored = await dbGet('sounds', 'custom');
    if (stored && stored.data) {
      const ctx = getAudioCtx();
      const arrayBuffer = await stored.data.arrayBuffer();
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.start(0);
    } else {
      playBeepSound(); // fallback
    }
  }

  function playTimerSound() {
    switch (state.selectedSound) {
      case 'funny': playFunnySound(); break;
      case 'beep': playBeepSound(); break;
      case 'custom': playCustomSound(); break;
      default: playBeepSound();
    }
  }

  // ---- Muscle Map SVG Generator ----
  function renderMuscleMap(exerciseId) {
    const ex = EXERCISES[exerciseId];
    if (!ex) return '';

    const primary = ex.primary;
    const secondary = ex.secondary || [];

    function renderSide(side) {
      const data = BODY_SVG[side];
      let paths = '';
      for (const [muscleId, pathD] of Object.entries(data.muscles)) {
        let cls = 'muscle-region';
        if (muscleId === primary) cls += ' active-primary';
        else if (secondary.includes(muscleId)) cls += ' active-secondary';
        paths += `<path class="${cls}" d="${pathD}" data-muscle="${muscleId}"/>`;
      }
      // Simple body outline
      const outline = side === 'front'
        ? 'M100,10 C115,10 125,20 125,35 C125,45 120,50 115,55 L130,65 C155,75 155,85 155,100 L155,145 C155,150 150,155 145,155 L140,185 C140,188 138,190 135,190 L130,190 L130,195 Q100,200 70,195 L70,190 L65,190 C62,190 60,188 60,185 L55,155 C50,155 45,150 45,145 L45,100 C45,85 45,75 70,65 L85,55 C80,50 75,45 75,35 C75,20 85,10 100,10 Z M70,205 L95,200 L92,310 L85,340 Q83,355 80,370 L70,370 L72,340 L70,290 Z M130,205 L105,200 L108,310 L115,340 Q117,355 120,370 L130,370 L128,340 L130,290 Z'
        : 'M100,10 C115,10 125,20 125,35 C125,45 120,50 115,55 L130,65 C155,75 155,85 155,100 L155,145 C155,150 150,155 145,155 L140,185 C140,188 138,190 135,190 L128,185 Q100,190 72,185 L65,190 C62,190 60,188 60,185 L55,155 C50,155 45,150 45,145 L45,100 C45,85 45,75 70,65 L85,55 C80,50 75,45 75,35 C75,20 85,10 100,10 Z M70,225 L95,228 L92,310 L85,340 Q83,355 80,370 L70,370 L72,340 L70,290 Z M130,225 L105,228 L108,310 L115,340 Q117,355 120,370 L130,370 L128,340 L130,290 Z';

      return `<svg viewBox="${data.viewBox}" xmlns="http://www.w3.org/2000/svg">
        <path class="body-outline" d="${outline}"/>
        ${paths}
      </svg>`;
    }

    return `<div class="muscle-map">
      ${renderSide('front')}
      ${renderSide('back')}
    </div>
    <div class="flex gap-8 justify-center flex-wrap mb-8" style="justify-content:center">
      <span class="chip chip-accent">${MUSCLES[primary]?.name || primary}</span>
      ${secondary.map(m => `<span class="chip">${MUSCLES[m]?.name || m}</span>`).join('')}
    </div>`;
  }

  // ---- Double Progression Logic ----
  function getProgressionSuggestion(exerciseId, profile) {
    // For a given exercise, look at the last session's performance
    // If all sets hit the top of the rep range, suggest increasing weight
    return dbGetAll('workouts', 'profile', profile).then(logs => {
      const exLogs = logs.filter(l => l.exerciseId === exerciseId).sort((a, b) => {
        return new Date(b.date) - new Date(a.date);
      });

      if (exLogs.length === 0) return null;

      const lastSession = exLogs[0];
      const ex = EXERCISES[exerciseId];
      if (!ex || ex.type === 'calisthenics') return null;

      const sets = lastSession.sets || [];
      if (sets.length === 0) return null;

      // Parse target rep range from routine
      const lastWeight = sets[0].weight || 0;
      const avgReps = sets.reduce((sum, s) => sum + (s.reps || 0), 0) / sets.length;

      return {
        lastWeight,
        avgReps: Math.round(avgReps * 10) / 10,
        lastDate: lastSession.date,
        sets: sets,
      };
    });
  }

  // ---- Navigation ----
  function switchView(viewName) {
    state.currentView = viewName;
    // Update nav
    $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === viewName));
    renderCurrentView();
  }

  function switchProfile(profile) {
    state.currentProfile = profile;
    $$('.profile-btn').forEach(b => b.classList.toggle('active', b.dataset.profile === profile));

    // Update first nav label for profile
    const firstNav = $$('.nav-item')[0];
    if (profile === 'partner') {
      firstNav.textContent = 'Cardio';
      firstNav.dataset.view = 'workout';
    } else {
      firstNav.textContent = 'Rutina';
      firstNav.dataset.view = 'workout';
    }

    // Show/hide Ejercicios tab based on profile
    const exNav = document.querySelector('.nav-item[data-view="exercises"]');
    if (exNav) exNav.style.display = profile === 'partner' ? 'none' : '';

    state.selectedDay = null;
    state.activeWorkout = null;
    if (state.currentView === 'exercises' && profile === 'partner') {
      state.currentView = 'workout';
      $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === 'workout'));
    }
    renderCurrentView();
  }

  function renderCurrentView() {
    const mc = mainContent();
    if (state.currentProfile === 'partner') {
      switch (state.currentView) {
        case 'workout': renderPartnerCardio(mc); break;
        case 'timer': renderTimer(mc); break;
        case 'meals': renderMeals(mc); break;
        case 'more': renderMore(mc); break;
      }
    } else {
      switch (state.currentView) {
        case 'workout': renderWorkout(mc); break;
        case 'exercises': renderExerciseCatalog(mc); break;
        case 'timer': renderTimer(mc); break;
        case 'meals': renderMeals(mc); break;
        case 'more': renderMore(mc); break;
      }
    }
  }

  // ============================================================
  // VIEWS
  // ============================================================

  // ---- Workout View (Sebastian) ----
  function renderWorkout(container) {
    if (state.activeWorkout) {
      renderActiveWorkout(container);
      return;
    }
    if (state.selectedDay !== null) {
      renderDayDetail(container);
      return;
    }

    const routine = ROUTINES_SEBASTIAN;
    const week = routine.weeks[state.selectedWeek];

    let html = `
      <div class="section-header">
        <h2 class="section-title">${routine.name}</h2>
      </div>

      <div class="week-selector">
        ${routine.weeks.map((_, i) => `
          <button class="week-btn ${i === state.selectedWeek ? 'active' : ''}" data-week="${i}">
            S${i + 1}
          </button>
        `).join('')}
      </div>
    `;

    week.days.forEach((day, i) => {
      const pairCount = day.isCalisthenics
        ? day.blocks.reduce((sum, b) => sum + b.exercises.length, 0)
        : day.pairs.length;

      html += `
        <div class="card day-card" data-day="${i}">
          <div class="flex items-center gap-12">
            <div class="day-number">${day.dayNumber}</div>
            <div class="flex-1">
              <div class="day-name">${day.name}</div>
              <div class="day-focus">${day.focus}</div>
              <div class="day-exercises">${pairCount} ejercicios${day.isCalisthenics ? '' : ' en superseries'}</div>
            </div>
            <span style="font-size:24px;color:var(--text-muted)">&#8250;</span>
          </div>
        </div>
      `;
    });

    html += `
      <div class="mt-16">
        <button class="btn btn-secondary btn-block" id="btn-custom-routine">
          + Crear rutina personalizada
        </button>
      </div>
    `;

    container.innerHTML = html;

    // Events
    $$('.week-btn').forEach(b => {
      b.addEventListener('click', () => {
        state.selectedWeek = parseInt(b.dataset.week);
        renderWorkout(container);
      });
    });

    $$('.day-card').forEach(c => {
      c.addEventListener('click', () => {
        state.selectedDay = parseInt(c.dataset.day);
        renderDayDetail(container);
      });
    });

    const customBtn = $('#btn-custom-routine');
    if (customBtn) {
      customBtn.addEventListener('click', () => {
        showToast('Creador de rutinas - proximamente');
      });
    }
  }

  // ---- Day Detail ----
  function renderDayDetail(container) {
    const week = ROUTINES_SEBASTIAN.weeks[state.selectedWeek];
    const day = week.days[state.selectedDay];

    let html = `
      <div class="flex items-center mb-16">
        <button class="header-btn" id="btn-back" style="margin-right:12px">&#8249;</button>
        <div>
          <div class="card-title">S${state.selectedWeek + 1} - Dia ${day.dayNumber}: ${day.name}</div>
          <div class="card-subtitle" style="margin-bottom:0">${day.focus}</div>
        </div>
      </div>
    `;

    if (day.isCalisthenics) {
      day.blocks.forEach(block => {
        html += `
          <div class="card">
            <div class="flex items-center justify-between mb-8">
              <div class="card-title">${block.name}</div>
              <span class="chip">${block.duration}</span>
            </div>
        `;
        block.exercises.forEach(ex => {
          const exData = EXERCISES[ex.id];
          html += `
            <div class="exercise-item mb-8" data-exercise="${ex.id}">
              <div class="ex-name">${exData ? exData.name : ex.id}</div>
              <div class="ex-info">
                ${ex.sets ? ex.sets + ' x ' : ''}${ex.reps || ex.time || ''}
                ${ex.variant ? `<br><span class="variant-badge">${ex.variant}</span>` : ''}
              </div>
            </div>
          `;
        });
        html += `</div>`;
      });
    } else {
      day.pairs.forEach((pair, i) => {
        const exA = EXERCISES[pair.a.id];
        const exB = EXERCISES[pair.b.id];

        html += `
          <div class="pair-row">
            <div class="pair-label">
              <span class="superset-badge">SS ${i + 1}</span>
            </div>
            <div class="exercise-item" data-exercise="${pair.a.id}">
              <span class="ex-icon">A</span>
              <div class="ex-name">
                ${exA ? exA.name : pair.a.id}
                ${pair.a.optional ? '<span class="optional-tag"> OPC</span>' : ''}
              </div>
              <div class="ex-info">${pair.a.sets} x ${pair.a.reps}</div>
            </div>
            <div class="exercise-item superset-b" data-exercise="${pair.b.id}">
              <span class="ex-icon">B</span>
              <div class="ex-name">${exB ? exB.name : pair.b.id}</div>
              <div class="ex-info">${pair.b.sets} x ${pair.b.reps}</div>
            </div>
          </div>
        `;
      });
    }

    html += `
      <div class="mt-16 btn-group">
        <button class="btn btn-primary flex-1" id="btn-start-workout">Empezar entreno</button>
        <button class="btn btn-secondary" id="btn-reorder" title="Reordenar ejercicios">&#8693;</button>
      </div>
    `;

    container.innerHTML = html;

    // Events
    $('#btn-back').addEventListener('click', () => {
      state.selectedDay = null;
      renderWorkout(container);
    });

    $('#btn-start-workout').addEventListener('click', () => {
      startWorkout(day);
    });

    $('#btn-reorder').addEventListener('click', () => {
      showToast('Arrastra para reordenar - proximamente');
    });

    // Exercise detail taps
    $$('.exercise-item').forEach(el => {
      el.addEventListener('click', () => {
        showExerciseDetail(el.dataset.exercise);
      });
    });
  }

  // ---- Exercise Detail Modal ----
  function showExerciseDetail(exerciseId) {
    const ex = EXERCISES[exerciseId];
    if (!ex) return;

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay open';

    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title">${ex.name}</h3>
          <button class="modal-close">&times;</button>
        </div>

        ${renderMuscleMap(exerciseId)}

        <div class="card-subtitle">${ex.tips}</div>

        ${ex.variants ? `
          <div class="mb-12">
            <div class="form-label">Progresiones:</div>
            <div class="flex gap-8 flex-wrap">
              ${ex.variants.map(v => `<span class="variant-badge">${v}</span>`).join('')}
            </div>
          </div>
        ` : ''}

        <a class="yt-link" href="https://www.youtube.com/results?search_query=${encodeURIComponent(ex.videoSearch || ex.name)}" target="_blank" rel="noopener">
          &#9654; Buscar video en YouTube
        </a>
      </div>
    `;

    document.body.appendChild(overlay);

    overlay.querySelector('.modal-close').addEventListener('click', () => {
      overlay.remove();
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });
  }

  // ---- Active Workout ----
  function startWorkout(day) {
    const exercises = [];

    if (day.isCalisthenics) {
      day.blocks.forEach(block => {
        block.exercises.forEach(ex => {
          exercises.push({
            id: ex.id,
            targetSets: parseInt(ex.sets) || 3,
            targetReps: ex.reps || ex.time || '',
            variant: ex.variant || null,
            sets: [],
            done: false,
          });
        });
      });
    } else {
      day.pairs.forEach(pair => {
        exercises.push({
          id: pair.a.id,
          targetSets: pair.a.sets,
          targetReps: pair.a.reps,
          optional: pair.a.optional || false,
          sets: [],
          done: false,
        });
        exercises.push({
          id: pair.b.id,
          targetSets: pair.b.sets,
          targetReps: pair.b.reps,
          sets: [],
          done: false,
        });
      });
    }

    state.activeWorkout = {
      dayName: day.name,
      dayNumber: day.dayNumber,
      week: state.selectedWeek + 1,
      date: today(),
      startTime: new Date().toISOString(),
      exercises,
      currentExIndex: 0,
    };

    renderActiveWorkout(mainContent());
  }

  function renderActiveWorkout(container) {
    const wo = state.activeWorkout;
    if (!wo) return;

    const currentEx = wo.exercises[wo.currentExIndex];
    const exData = EXERCISES[currentEx.id];

    let html = `
      <div class="flex items-center justify-between mb-12">
        <div>
          <div class="card-title">S${wo.week} Dia ${wo.dayNumber}: ${wo.dayName}</div>
          <div class="text-secondary" style="font-size:12px">Ejercicio ${wo.currentExIndex + 1} de ${wo.exercises.length}</div>
        </div>
        <button class="btn btn-sm btn-danger" id="btn-end-workout">Terminar</button>
      </div>

      <div class="progress-bar mb-16">
        <div class="fill" style="width: ${((wo.currentExIndex) / wo.exercises.length) * 100}%"></div>
      </div>

      <div class="card">
        <div class="flex items-center justify-between">
          <div class="card-title" id="ex-name-display">${currentEx.customName || (exData ? exData.name : currentEx.id)}</div>
          <button class="btn btn-sm btn-secondary" id="btn-edit-exname" title="Editar nombre" style="padding:4px 8px;font-size:12px">&#9998;</button>
        </div>
        ${currentEx.customName ? `<div class="text-secondary" style="font-size:11px;margin-bottom:4px">Original: ${exData ? exData.name : currentEx.id}</div>` : ''}
        <div class="card-subtitle">Objetivo: ${currentEx.targetSets} x ${currentEx.targetReps}</div>
        ${currentEx.variant ? `<span class="variant-badge mb-8">${currentEx.variant}</span>` : ''}
        ${currentEx.optional ? '<span class="optional-tag">OPCIONAL</span>' : ''}

        <div class="mt-12">
          <div class="flex items-center justify-between mb-8">
            <div class="form-label" style="margin-bottom:0">Sets</div>
            <div class="flex gap-8">
              <button class="btn btn-sm btn-secondary" id="btn-remove-set" ${currentEx.sets.length <= 1 ? 'disabled style="opacity:0.4"' : ''}>- Set</button>
              <button class="btn btn-sm btn-secondary" id="btn-add-set">+ Set</button>
            </div>
          </div>

          <div class="flex items-center gap-8 mb-8">
            <div class="set-number" style="width:24px"></div>
            <div class="set-label" style="width:70px;text-align:center;font-size:11px;color:var(--text-muted)">
              ${exData && (exData.type === 'weight') ? 'Peso (kg)' : exData?.progressionType === 'time' ? 'Tiempo (s)' : 'Reps'}
            </div>
            <div class="set-label" style="width:70px;text-align:center;font-size:11px;color:var(--text-muted)">Reps</div>
            <div style="width:32px"></div>
          </div>

          <div id="sets-container">
            ${renderSetsInputs(currentEx, exData)}
          </div>
        </div>
      </div>

      <div class="flex gap-8 mt-12">
        <button class="btn btn-secondary flex-1" id="btn-prev-ex" ${wo.currentExIndex === 0 ? 'disabled style="opacity:0.4"' : ''}>&#8249; Anterior</button>
        <button class="btn btn-primary flex-1" id="btn-next-ex">
          ${wo.currentExIndex === wo.exercises.length - 1 ? 'Guardar entreno' : 'Siguiente &#8250;'}
        </button>
      </div>

      <div class="mt-12">
        <button class="btn btn-secondary btn-block btn-sm" id="btn-view-exercise">Ver ejercicio</button>
      </div>
    `;

    container.innerHTML = html;

    // Events
    $('#btn-end-workout').addEventListener('click', async () => {
      if (confirm('Terminar el entreno? Se guardara lo que llevas.')) {
        await saveWorkout();
        state.activeWorkout = null;
        renderWorkout(container);
        showToast('Entreno guardado');
      }
    });

    $('#btn-add-set').addEventListener('click', () => {
      currentEx.sets.push({ weight: 0, reps: 0, done: false });
      renderActiveWorkout(container);
    });

    $('#btn-remove-set').addEventListener('click', () => {
      if (currentEx.sets.length > 1) {
        currentEx.sets.pop();
        renderActiveWorkout(container);
      }
    });

    $('#btn-prev-ex').addEventListener('click', () => {
      saveCurrentSets(currentEx);
      if (wo.currentExIndex > 0) {
        wo.currentExIndex--;
        renderActiveWorkout(container);
      }
    });

    $('#btn-next-ex').addEventListener('click', async () => {
      saveCurrentSets(currentEx);
      if (wo.currentExIndex < wo.exercises.length - 1) {
        wo.currentExIndex++;
        renderActiveWorkout(container);
      } else {
        await saveWorkout();
        state.activeWorkout = null;
        state.selectedDay = null;
        renderWorkout(container);
        showToast('Entreno guardado con exito!');
      }
    });

    $('#btn-edit-exname').addEventListener('click', () => {
      const originalName = exData ? exData.name : currentEx.id;
      const current = currentEx.customName || originalName;
      const newName = prompt('Nombre del ejercicio (si hiciste otro, escribe cual):', current);
      if (newName !== null && newName.trim() !== '') {
        const trimmed = newName.trim();
        if (trimmed === originalName) {
          delete currentEx.customName;
        } else {
          currentEx.customName = trimmed;
        }
        renderActiveWorkout(container);
      }
    });

    $('#btn-view-exercise').addEventListener('click', () => {
      showExerciseDetail(currentEx.id);
    });

    // Initialize sets if empty
    if (currentEx.sets.length === 0) {
      for (let i = 0; i < currentEx.targetSets; i++) {
        currentEx.sets.push({ weight: 0, reps: 0, done: false });
      }
      $('#sets-container').innerHTML = renderSetsInputs(currentEx, exData);
    }

    bindSetEvents(currentEx, exData);
  }

  function renderSetsInputs(currentEx, exData) {
    const isWeight = exData && exData.type === 'weight';
    const isTime = exData && exData.progressionType === 'time';

    return currentEx.sets.map((s, i) => `
      <div class="set-row" data-set="${i}">
        <div class="set-number">${i + 1}</div>
        ${isWeight ? `
          <input type="number" class="form-input set-weight" value="${s.weight || ''}" placeholder="0" inputmode="decimal" step="0.5">
        ` : isTime ? `
          <input type="number" class="form-input set-time" value="${s.time || ''}" placeholder="seg" inputmode="numeric">
        ` : ''}
        <input type="number" class="form-input set-reps" value="${s.reps || ''}" placeholder="0" inputmode="numeric">
        <button class="set-check ${s.done ? 'done' : ''}" data-set-idx="${i}">&#10003;</button>
      </div>
    `).join('');
  }

  function bindSetEvents(currentEx, exData) {
    $$('.set-check').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.setIdx);
        currentEx.sets[idx].done = !currentEx.sets[idx].done;
        btn.classList.toggle('done');
        if (currentEx.sets[idx].done) {
          // Auto-start timer
          if (!state.timerRunning) {
            startTimer();
          }
        }
      });
    });
  }

  function saveCurrentSets(currentEx) {
    const rows = $$('.set-row');
    rows.forEach((row, i) => {
      if (currentEx.sets[i]) {
        const weightInput = row.querySelector('.set-weight');
        const timeInput = row.querySelector('.set-time');
        const repsInput = row.querySelector('.set-reps');
        if (weightInput) currentEx.sets[i].weight = parseFloat(weightInput.value) || 0;
        if (timeInput) currentEx.sets[i].time = parseInt(timeInput.value) || 0;
        if (repsInput) currentEx.sets[i].reps = parseInt(repsInput.value) || 0;
      }
    });
  }

  async function saveWorkout() {
    const wo = state.activeWorkout;
    if (!wo) return;

    for (const ex of wo.exercises) {
      const doneSets = ex.sets.filter(s => s.done);
      if (doneSets.length > 0) {
        const record = {
          profile: state.currentProfile,
          exerciseId: ex.id,
          date: wo.date,
          week: wo.week,
          dayNumber: wo.dayNumber,
          dayName: wo.dayName,
          sets: doneSets,
          variant: ex.variant || null,
          timestamp: new Date().toISOString(),
        };
        if (ex.customName) record.customName = ex.customName;
        await dbPut('workouts', record);
      }
    }
  }

  // ---- Timer View ----
  function renderTimer(container) {
    const timeClass = state.timerSeconds <= 5 && state.timerSeconds > 0 ? 'danger'
                    : state.timerSeconds <= 10 ? 'warning' : '';

    container.innerHTML = `
      <div class="timer-display">
        <div class="timer-time ${timeClass}">${formatTime(state.timerSeconds)}</div>

        <div class="timer-controls">
          <button class="btn btn-icon btn-secondary" id="btn-timer-reset" title="Reset">&#8634;</button>
          <button class="btn btn-icon ${state.timerRunning ? 'btn-danger' : 'btn-primary'}" id="btn-timer-toggle">
            ${state.timerRunning ? '&#9646;&#9646;' : '&#9654;'}
          </button>
          <button class="btn btn-icon btn-secondary" id="btn-timer-add15" title="+15s">+15</button>
        </div>

        <div class="timer-presets mt-16">
          ${REST_PRESETS.map(p => `
            <button class="timer-preset-btn ${state.timerInitial === p.seconds ? 'active' : ''}" data-seconds="${p.seconds}">
              ${p.icon} ${p.name} ${p.seconds}s
            </button>
          `).join('')}
        </div>

        <div class="mt-16">
          <div class="form-label">Tiempo personalizado</div>
          <div class="flex items-center gap-8" style="justify-content:center">
            <input type="number" class="form-input" id="custom-timer-input" value="${state.timerInitial}" style="width:80px;text-align:center" inputmode="numeric">
            <span class="text-secondary">seg</span>
            <button class="btn btn-sm btn-secondary" id="btn-set-custom-time">OK</button>
          </div>
        </div>
      </div>

      <div class="card mt-16">
        <div class="card-title">Sonido de alarma</div>
        <div class="sound-option ${state.selectedSound === 'funny' ? 'selected' : ''}" data-sound="funny">
          <span class="sound-icon">&#127928;</span>
          <span class="sound-name">Chistoso</span>
          <button class="sound-play" data-play="funny">&#9654;</button>
        </div>
        <div class="sound-option ${state.selectedSound === 'beep' ? 'selected' : ''}" data-sound="beep">
          <span class="sound-icon">&#128276;</span>
          <span class="sound-name">Clasico (beep)</span>
          <button class="sound-play" data-play="beep">&#9654;</button>
        </div>
        <div class="sound-option ${state.selectedSound === 'custom' ? 'selected' : ''}" data-sound="custom">
          <span class="sound-icon">&#127925;</span>
          <span class="sound-name">Personalizado</span>
          <button class="btn btn-sm btn-secondary" id="btn-upload-sound">Subir</button>
        </div>
      </div>
    `;

    // Events
    $('#btn-timer-toggle').addEventListener('click', () => {
      if (state.timerRunning) {
        pauseTimer();
      } else {
        startTimer();
      }
    });

    $('#btn-timer-reset').addEventListener('click', () => {
      resetTimer();
    });

    $('#btn-timer-add15').addEventListener('click', () => {
      state.timerSeconds += 15;
      renderTimer(container);
    });

    $$('.timer-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.timerInitial = parseInt(btn.dataset.seconds);
        state.timerSeconds = state.timerInitial;
        state.timerRunning = false;
        clearInterval(state.timerInterval);
        renderTimer(container);
      });
    });

    $('#btn-set-custom-time').addEventListener('click', () => {
      const val = parseInt($('#custom-timer-input').value) || 60;
      state.timerInitial = Math.max(5, Math.min(600, val));
      state.timerSeconds = state.timerInitial;
      state.timerRunning = false;
      clearInterval(state.timerInterval);
      renderTimer(container);
    });

    $$('.sound-option').forEach(opt => {
      opt.addEventListener('click', (e) => {
        if (e.target.classList.contains('sound-play') || e.target.id === 'btn-upload-sound') return;
        state.selectedSound = opt.dataset.sound;
        renderTimer(container);
      });
    });

    $$('.sound-play').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sound = btn.dataset.play;
        if (sound === 'funny') playFunnySound();
        else if (sound === 'beep') playBeepSound();
      });
    });

    const uploadBtn = $('#btn-upload-sound');
    if (uploadBtn) {
      uploadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'audio/mp3,audio/wav,audio/mpeg,audio/*';
        input.onchange = async (ev) => {
          const file = ev.target.files[0];
          if (file) {
            const blob = new Blob([await file.arrayBuffer()], { type: file.type });
            await dbPut('sounds', { name: 'custom', data: blob, fileName: file.name });
            state.selectedSound = 'custom';
            showToast('Sonido guardado: ' + file.name);
            renderTimer(container);
          }
        };
        input.click();
      });
    }
  }

  function startTimer() {
    if (state.timerRunning) return;
    // Ensure audio context is ready (user interaction)
    getAudioCtx();
    state.timerRunning = true;
    state.timerInterval = setInterval(() => {
      state.timerSeconds--;
      if (state.timerSeconds <= 0) {
        state.timerSeconds = 0;
        pauseTimer();
        playTimerSound();
        // Vibrate if available
        if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      }
      if (state.currentView === 'timer') {
        renderTimer(mainContent());
      }
    }, 1000);
    if (state.currentView === 'timer') renderTimer(mainContent());
  }

  function pauseTimer() {
    state.timerRunning = false;
    clearInterval(state.timerInterval);
    if (state.currentView === 'timer') renderTimer(mainContent());
  }

  function resetTimer() {
    state.timerRunning = false;
    clearInterval(state.timerInterval);
    state.timerSeconds = state.timerInitial;
    if (state.currentView === 'timer') renderTimer(mainContent());
  }

  // ---- Meals View ----
  // ---- Exercise Catalog View ----
  function renderExerciseCatalog(container) {
    // Build unique muscle list from exercises
    const muscleIds = new Set();
    Object.values(EXERCISES).forEach(ex => {
      muscleIds.add(ex.primary);
      if (ex.secondary) ex.secondary.forEach(m => muscleIds.add(m));
    });

    const typeLabels = { compound: 'Compuesto', isolation: 'Aislamiento', calisthenics: 'Calistenia', isometric: 'Isometrico' };

    let chipsHtml = `<button class="muscle-chip active" data-muscle="all">Todos</button>`;
    const sortedMuscles = [...muscleIds].sort((a, b) =>
      (MUSCLES[a]?.name || a).localeCompare(MUSCLES[b]?.name || b)
    );
    sortedMuscles.forEach(mId => {
      const m = MUSCLES[mId];
      if (m) chipsHtml += `<button class="muscle-chip" data-muscle="${mId}">${m.name}</button>`;
    });

    container.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Ejercicios</h2>
      </div>

      <input type="text" class="form-input mb-12" id="ex-catalog-search" placeholder="Buscar ejercicio...">

      <div class="muscle-filter-wrap mb-12" id="muscle-filter-chips">
        ${chipsHtml}
      </div>

      <div id="ex-catalog-list"></div>
    `;

    renderFilteredExercises('all', '');

    // Chip filter
    $$('#muscle-filter-chips .muscle-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        $$('#muscle-filter-chips .muscle-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const q = ($('#ex-catalog-search')?.value || '').toLowerCase().trim();
        renderFilteredExercises(chip.dataset.muscle, q);
      });
    });

    // Search filter
    $('#ex-catalog-search').addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      const activeMuscle = document.querySelector('#muscle-filter-chips .muscle-chip.active')?.dataset.muscle || 'all';
      renderFilteredExercises(activeMuscle, q);
    });
  }

  function renderFilteredExercises(muscleFilter, searchQuery) {
    const list = $('#ex-catalog-list');
    if (!list) return;

    const typeLabels = { compound: 'Compuesto', isolation: 'Aislamiento', calisthenics: 'Calistenia', isometric: 'Isometrico' };

    const entries = Object.entries(EXERCISES).filter(([id, ex]) => {
      // Muscle filter
      if (muscleFilter !== 'all') {
        const allMuscles = [ex.primary, ...(ex.secondary || [])];
        if (!allMuscles.includes(muscleFilter)) return false;
      }
      // Search filter
      if (searchQuery && searchQuery.length >= 2) {
        const haystack = (ex.name + ' ' + (MUSCLES[ex.primary]?.name || '')).toLowerCase();
        if (!haystack.includes(searchQuery)) return false;
      }
      return true;
    });

    if (entries.length === 0) {
      list.innerHTML = `<div class="empty-state"><p>Sin resultados</p></div>`;
      return;
    }

    list.innerHTML = entries.map(([id, ex]) => {
      const primaryName = MUSCLES[ex.primary]?.name || ex.primary;
      const secondaryNames = (ex.secondary || []).map(m => MUSCLES[m]?.name || m).join(', ');
      const typeBadge = typeLabels[ex.type] || ex.type;
      return `
        <div class="exercise-catalog-item" data-exercise="${id}">
          <div class="flex items-center justify-between">
            <div>
              <div class="ex-name" style="font-weight:600">${ex.name}</div>
              <div class="ex-muscle">${primaryName}${secondaryNames ? ' + ' + secondaryNames : ''}</div>
            </div>
            <span class="ex-type-badge">${typeBadge}</span>
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('.exercise-catalog-item').forEach(el => {
      el.addEventListener('click', () => showExerciseDetail(el.dataset.exercise));
    });
  }

  // ---- Meals View (Checklist from menu.json) ----
  function renderMeals(container) {
    container.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Comidas</h2>
      </div>

      <div id="meals-content">
        <div class="text-center text-muted mt-16">
          <div class="spinner" style="margin:0 auto"></div>
          <p class="mt-8">Cargando plan...</p>
        </div>
      </div>
    `;

    loadMealPlan();
  }

  async function loadMealPlan() {
    const mc = $('#meals-content');
    if (!mc) return;

    // Try to fetch menu.json from same directory
    let menuData = null;
    try {
      const resp = await fetch('menu.json');
      if (resp.ok) menuData = await resp.json();
    } catch (e) { /* no menu.json available */ }

    if (!menuData || !menuData.days) {
      mc.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">&#127858;</div>
          <p>No hay plan de comidas.</p>
          <p class="text-secondary" style="font-size:13px;margin-top:8px">
            Sube un archivo <strong>menu.json</strong> a tu repositorio de GitHub junto a la app.
            La app lo detecta automaticamente.
          </p>
          <button class="btn btn-sm btn-secondary mt-12" id="btn-meal-free">Registrar comida libre</button>
        </div>
      `;
      $('#btn-meal-free')?.addEventListener('click', showFreeMealModal);
      return;
    }

    // Determine current day of week (lunes=0 ... domingo=6)
    const dayNames = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
    const jsDay = new Date().getDay(); // 0=sunday
    const currentDayIdx = jsDay === 0 ? 6 : jsDay - 1;

    // Day tabs
    let tabsHtml = '';
    dayNames.forEach((name, i) => {
      const label = name.charAt(0).toUpperCase() + name.slice(1, 3);
      tabsHtml += `<button class="day-tab ${i === currentDayIdx ? 'active' : ''}" data-dayidx="${i}">${label}</button>`;
    });

    // Load today's checks from IndexedDB
    const todayStr = today();
    const checks = await dbGetAll('meal-checks', 'date', todayStr) || [];
    const checkedSet = new Set(checks.map(c => c.mealKey));

    mc.innerHTML = `
      <div class="day-tabs mb-12">${tabsHtml}</div>
      ${menuData.info ? `<div class="meal-plan-info">${escHtml(menuData.info)}</div>` : ''}
      <div id="meal-day-content"></div>
      <div class="mt-12">
        <button class="btn btn-sm btn-secondary" id="btn-meal-free" style="width:100%">+ Registrar comida fuera del plan</button>
      </div>
      <div id="meal-free-log" class="mt-12"></div>
    `;

    state._menuData = menuData;
    state._mealSelectedDay = currentDayIdx;

    renderMealDay(currentDayIdx, checkedSet);
    loadFreeMealLog();

    // Tab switching
    $$('.day-tab').forEach(tab => {
      tab.addEventListener('click', async () => {
        $$('.day-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        state._mealSelectedDay = parseInt(tab.dataset.dayidx);
        const dayChecks = await dbGetAll('meal-checks', 'date', todayStr) || [];
        renderMealDay(state._mealSelectedDay, new Set(dayChecks.map(c => c.mealKey)));
      });
    });

    $('#btn-meal-free')?.addEventListener('click', showFreeMealModal);
  }

  function renderMealDay(dayIdx, checkedSet) {
    const dc = $('#meal-day-content');
    if (!dc || !state._menuData) return;

    const dayNames = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
    const dayKey = dayNames[dayIdx];
    const dayPlan = state._menuData.days[dayKey];

    if (!dayPlan || !dayPlan.meals) {
      dc.innerHTML = `<div class="text-muted text-center mt-16">Sin plan para este dia</div>`;
      return;
    }

    let totalCal = 0;
    dayPlan.meals.forEach(m => { totalCal += m.calories || 0; });

    let html = `
      <div class="card mb-8" style="padding:10px 14px">
        <div class="flex justify-between items-center">
          <span class="text-secondary" style="font-size:13px">${dayKey.charAt(0).toUpperCase() + dayKey.slice(1)}</span>
          <span class="stat-value" style="font-size:14px">${totalCal} kcal total</span>
        </div>
      </div>
    `;

    dayPlan.meals.forEach((meal, i) => {
      const mealKey = `${dayKey}-${i}`;
      const isChecked = checkedSet.has(mealKey);
      html += `
        <div class="meal-plan-item ${isChecked ? 'checked' : ''}">
          <label class="meal-check">
            <input type="checkbox" data-mealkey="${mealKey}" ${isChecked ? 'checked' : ''}>
            <span class="checkmark"></span>
          </label>
          <div style="flex:1;min-width:0">
            <div class="meal-plan-name">${escHtml(meal.name)}</div>
            <div class="meal-plan-detail">${escHtml(meal.detail || '')}</div>
            ${meal.calories ? `<div class="text-secondary" style="font-size:12px">${meal.calories} kcal${meal.protein ? ' - ' + meal.protein + 'g prot' : ''}</div>` : ''}
          </div>
        </div>
      `;
    });

    dc.innerHTML = html;

    // Checkbox handlers
    dc.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', async (e) => {
        const mealKey = e.target.dataset.mealkey;
        const todayStr = today();
        if (e.target.checked) {
          await dbPut('meal-checks', { mealKey, date: todayStr, timestamp: new Date().toISOString() });
          e.target.closest('.meal-plan-item')?.classList.add('checked');
        } else {
          // Remove the check
          const allChecks = await dbGetAll('meal-checks', 'date', todayStr);
          const toRemove = allChecks.find(c => c.mealKey === mealKey);
          if (toRemove) await dbDelete('meal-checks', toRemove.id);
          e.target.closest('.meal-plan-item')?.classList.remove('checked');
        }
      });
    });
  }

  function showFreeMealModal() {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay open';
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title">Comida fuera del plan</h3>
          <button class="modal-close">&times;</button>
        </div>
        <div class="form-group">
          <label class="form-label">Que comiste?</label>
          <textarea class="form-textarea" id="meal-free-text" placeholder="Ej: pizza con amigos, 2 rebanadas..."></textarea>
        </div>
        <button class="btn btn-primary btn-block" id="btn-save-free-meal">Guardar</button>
      </div>
    `;

    document.body.appendChild(overlay);
    overlay.querySelector('.modal-close').addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

    overlay.querySelector('#btn-save-free-meal').addEventListener('click', async () => {
      const text = overlay.querySelector('#meal-free-text').value.trim();
      if (!text) { showToast('Escribe algo'); return; }
      await dbPut('meals', {
        profile: state.currentProfile,
        date: today(),
        timestamp: new Date().toISOString(),
        text,
        type: 'free',
      });
      overlay.remove();
      showToast('Registrado');
      loadFreeMealLog();
    });
  }

  async function loadFreeMealLog() {
    const container = $('#meal-free-log');
    if (!container) return;
    const meals = await dbGetAll('meals', 'profile', state.currentProfile);
    const todayStr = today();
    const freeMeals = meals.filter(m => m.date === todayStr && m.type === 'free').sort((a, b) =>
      new Date(b.timestamp) - new Date(a.timestamp)
    );
    if (freeMeals.length === 0) { container.innerHTML = ''; return; }

    container.innerHTML = `
      <div class="form-label">Comidas fuera del plan hoy:</div>
      ${freeMeals.map(m => {
        const time = new Date(m.timestamp).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
        return `<div class="card mb-8" style="padding:10px 14px">
          <div class="text-secondary" style="font-size:11px">${time}</div>
          <div style="font-size:14px">${escHtml(m.text)}</div>
        </div>`;
      }).join('')}
    `;
  }

  // ---- Progress (inside More) ----
  async function loadProgressSummary() {
    const logs = await dbGetAll('workouts', 'profile', state.currentProfile);
    const pc = $('#progress-content');
    if (!pc) return;

    if (logs.length === 0) {
      pc.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">&#128200;</div>
          <p>Aun no hay datos. Completa tu primer entreno!</p>
        </div>
      `;
      return;
    }

    // Group by exercise for key lifts
    const keyExercises = ['bench-press-barbell', 'squat-barbell', 'pull-ups', 'pull-ups-weighted', 'hip-thrust', 'ohp-barbell'];
    let html = '';

    for (const exId of keyExercises) {
      const exLogs = logs.filter(l => l.exerciseId === exId).sort((a, b) => new Date(b.date) - new Date(a.date));
      const ex = EXERCISES[exId];
      if (!ex || exLogs.length === 0) continue;

      const latest = exLogs[0];
      const bestSet = latest.sets.reduce((best, s) => {
        const vol = (s.weight || 0) * (s.reps || 0);
        return vol > (best.weight || 0) * (best.reps || 0) ? s : best;
      }, { weight: 0, reps: 0 });

      // Check progression vs previous
      let arrow = '';
      if (exLogs.length >= 2) {
        const prev = exLogs[1];
        const prevBest = prev.sets.reduce((best, s) => {
          return ((s.weight || 0) > (best.weight || 0)) ? s : best;
        }, { weight: 0 });
        if (bestSet.weight > prevBest.weight) arrow = '<span class="progression-arrow up">&#9650; Subio</span>';
        else if (bestSet.weight === prevBest.weight) arrow = '<span class="progression-arrow same">&#9654; Igual</span>';
        else arrow = '<span class="progression-arrow down">&#9660; Bajo</span>';
      }

      html += `
        <div class="card">
          <div class="flex items-center justify-between">
            <div class="card-title" style="font-size:14px">${ex.name}</div>
            ${arrow}
          </div>
          <div class="stat-row">
            <span class="stat-label">Mejor set</span>
            <span class="stat-value">${bestSet.weight || 0}kg x ${bestSet.reps || 0}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">Ultimo entreno</span>
            <span class="text-secondary" style="font-size:12px">${formatDate(latest.date)}</span>
          </div>
        </div>
      `;
    }

    // Total workouts
    const dates = [...new Set(logs.map(l => l.date))];
    html = `
      <div class="card">
        <div class="stat-row">
          <span class="stat-label">Entrenos totales</span>
          <span class="stat-value">${dates.length}</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">Ultimo entreno</span>
          <span class="stat-value">${formatDate(dates.sort().reverse()[0])}</span>
        </div>
      </div>
    ` + html;

    pc.innerHTML = html;
  }

  async function loadProgressHistory() {
    const logs = await dbGetAll('workouts', 'profile', state.currentProfile);
    const pc = $('#progress-content');
    if (!pc) return;

    // Group by date
    const byDate = {};
    logs.forEach(l => {
      if (!byDate[l.date]) byDate[l.date] = [];
      byDate[l.date].push(l);
    });

    const dates = Object.keys(byDate).sort().reverse().slice(0, 20);

    if (dates.length === 0) {
      pc.innerHTML = '<div class="empty-state"><p>Sin historial.</p></div>';
      return;
    }

    let html = '';
    dates.forEach(date => {
      const dayLogs = byDate[date];
      html += `<div class="form-label mt-12">${formatDate(date)}</div>`;
      dayLogs.forEach(log => {
        const ex = EXERCISES[log.exerciseId];
        const setsStr = log.sets.map(s => `${s.weight || '-'}kg x ${s.reps || s.time || '-'}`).join(', ');
        html += `
          <div class="log-entry">
            <div class="log-exercise">${log.customName ? log.customName + ' <span style="font-size:11px;color:var(--text-muted)">(orig: ' + (ex ? ex.name : log.exerciseId) + ')</span>' : (ex ? ex.name : log.exerciseId)}</div>
            <div class="log-sets">${setsStr}</div>
          </div>
        `;
      });
    });

    pc.innerHTML = html;
  }

  async function loadProgressReport() {
    const logs = await dbGetAll('workouts', 'profile', state.currentProfile);
    const freeMeals = await dbGetAll('meals', 'profile', state.currentProfile);
    const mealChecks = await dbGetAll('meal-checks') || [];
    const pc = $('#progress-content');
    if (!pc) return;

    // Build report object
    const report = {
      profile: state.currentProfile,
      generatedAt: new Date().toISOString(),
      workouts: logs.map(l => {
        const entry = {
          date: l.date,
          exercise: EXERCISES[l.exerciseId]?.name || l.exerciseId,
          exerciseId: l.exerciseId,
          week: l.week,
          dayName: l.dayName,
          sets: l.sets,
          variant: l.variant,
        };
        if (l.customName) {
          entry.customName = l.customName;
          entry.note = `Cambio: se hizo "${l.customName}" en lugar de "${entry.exercise}"`;
        }
        return entry;
      }),
      mealChecks: mealChecks.map(c => ({
        date: c.date,
        mealKey: c.mealKey,
      })),
      freeMeals: freeMeals.filter(m => m.type === 'free').map(m => ({
        date: m.date,
        time: m.timestamp,
        text: m.text,
      })),
    };

    const reportStr = JSON.stringify(report, null, 2);

    pc.innerHTML = `
      <div class="card">
        <div class="card-title">Reporte para analisis</div>
        <div class="card-subtitle">Copia este texto y pegalo en Claude para que analice tu progreso.</div>
        <div class="report-box" id="report-text">${escHtml(reportStr)}</div>
        <div class="flex gap-8 mt-12">
          <button class="btn btn-primary btn-sm flex-1" id="btn-copy-report">Copiar</button>
          <button class="btn btn-secondary btn-sm flex-1" id="btn-download-report">Descargar JSON</button>
        </div>
      </div>
    `;

    $('#btn-copy-report').addEventListener('click', () => {
      navigator.clipboard.writeText(reportStr).then(() => {
        showToast('Copiado al portapapeles');
      }).catch(() => {
        // Fallback
        const sel = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents($('#report-text'));
        sel.removeAllRanges();
        sel.addRange(range);
        showToast('Selecciona todo y copia');
      });
    });

    $('#btn-download-report').addEventListener('click', () => {
      const blob = new Blob([reportStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fittrack-report-${state.currentProfile}-${today()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Descargado');
    });
  }

  // ---- Partner Cardio View ----
  function renderPartnerCardio(container) {
    if (state.cardioProtocol) {
      renderCardioActive(container);
      return;
    }

    let html = `
      <div class="section-header">
        <h2 class="section-title">Cardio</h2>
      </div>

      <div class="form-group">
        <label class="form-label">Equipo</label>
        <div class="equipment-grid">
          <div class="equipment-option selected" data-eq="cinta">
            <span class="eq-icon">&#127939;</span>
            Cinta
          </div>
          <div class="equipment-option" data-eq="eliptica">
            <span class="eq-icon">&#128692;</span>
            Eliptica
          </div>
          <div class="equipment-option" data-eq="bici">
            <span class="eq-icon">&#128690;</span>
            Bici
          </div>
          <div class="equipment-option" data-eq="stairmaster">
            <span class="eq-icon">&#129406;</span>
            Stairmaster
          </div>
        </div>
      </div>

      <div class="form-label">Protocolos</div>
    `;

    CARDIO_PROTOCOLS.forEach(p => {
      html += `
        <div class="card" data-protocol="${p.id}" style="cursor:pointer">
          <div class="card-title">${p.name}</div>
          <div class="card-subtitle" style="margin-bottom:4px">${p.description}</div>
          <div class="flex items-center gap-8">
            <span class="chip">${p.totalTime}</span>
            <span class="text-muted" style="font-size:11px">${p.suitable.join(', ')}</span>
          </div>
        </div>
      `;
    });

    html += `
      <div class="mt-12">
        <button class="btn btn-secondary btn-block" id="btn-log-manual-cardio">Registrar cardio manual</button>
      </div>
    `;

    container.innerHTML = html;

    // Equipment selection
    $$('.equipment-option').forEach(opt => {
      opt.addEventListener('click', () => {
        $$('.equipment-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
      });
    });

    // Protocol selection
    $$('.card[data-protocol]').forEach(card => {
      card.addEventListener('click', () => {
        const protocol = CARDIO_PROTOCOLS.find(p => p.id === card.dataset.protocol);
        if (protocol) {
          state.cardioProtocol = protocol;
          state.cardioPhaseIndex = 0;
          state.cardioRound = 0;
          renderCardioActive(container);
        }
      });
    });

    const manualBtn = $('#btn-log-manual-cardio');
    if (manualBtn) {
      manualBtn.addEventListener('click', showManualCardioModal);
    }
  }

  function renderCardioActive(container) {
    const p = state.cardioProtocol;
    if (!p) return;

    let currentPhase, totalRounds;

    if (p.custom) {
      currentPhase = p.custom[state.cardioPhaseIndex] || p.custom[0];
      totalRounds = p.custom.length;
    } else {
      const intervalIndex = state.cardioPhaseIndex % p.intervals.length;
      currentPhase = p.intervals[intervalIndex];
      totalRounds = p.rounds * p.intervals.length;
    }

    const phaseLabel = currentPhase.label || currentPhase.type.toUpperCase();

    container.innerHTML = `
      <div class="flex items-center justify-between mb-12">
        <div class="card-title">${p.name}</div>
        <button class="btn btn-sm btn-danger" id="btn-stop-cardio">Parar</button>
      </div>

      <div class="timer-display">
        <div class="cardio-phase ${currentPhase.type}">${phaseLabel}</div>
        <div class="timer-time ${state.timerSeconds <= 5 ? 'danger' : ''}">${formatTime(state.timerSeconds)}</div>
        <div class="cardio-round mt-8">
          Fase ${state.cardioPhaseIndex + 1} de ${totalRounds}
          ${p.sets ? ` | Set ${Math.floor(state.cardioPhaseIndex / (p.rounds * p.intervals.length)) + 1} de ${p.sets}` : ''}
        </div>

        <div class="timer-controls mt-16">
          <button class="btn btn-icon ${state.cardioRunning ? 'btn-danger' : 'btn-primary'}" id="btn-cardio-toggle">
            ${state.cardioRunning ? '&#9646;&#9646;' : '&#9654;'}
          </button>
          <button class="btn btn-icon btn-secondary" id="btn-cardio-skip">&#9197;</button>
        </div>
      </div>
    `;

    $('#btn-stop-cardio').addEventListener('click', async () => {
      clearInterval(state.cardioInterval);
      state.cardioRunning = false;
      // Save cardio log
      await dbPut('cardio', {
        profile: state.currentProfile,
        date: today(),
        timestamp: new Date().toISOString(),
        protocol: p.name,
        phasesCompleted: state.cardioPhaseIndex,
      });
      state.cardioProtocol = null;
      showToast('Cardio guardado');
      renderPartnerCardio(container);
    });

    $('#btn-cardio-toggle').addEventListener('click', () => {
      if (state.cardioRunning) {
        clearInterval(state.cardioInterval);
        state.cardioRunning = false;
      } else {
        getAudioCtx();
        if (state.timerSeconds === 0) {
          state.timerSeconds = currentPhase.duration;
        }
        state.cardioRunning = true;
        state.cardioInterval = setInterval(() => {
          state.timerSeconds--;
          if (state.timerSeconds <= 0) {
            playTimerSound();
            if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
            advanceCardioPhase();
          }
          renderCardioActive(mainContent());
        }, 1000);
      }
      renderCardioActive(container);
    });

    $('#btn-cardio-skip').addEventListener('click', () => {
      advanceCardioPhase();
      renderCardioActive(container);
    });

    // Initialize timer for current phase if needed
    if (state.timerSeconds === 0 || (!state.cardioRunning && state.timerSeconds === state.timerInitial)) {
      state.timerSeconds = currentPhase.duration;
    }
  }

  function advanceCardioPhase() {
    const p = state.cardioProtocol;
    if (!p) return;

    const totalPhases = p.custom ? p.custom.length : p.rounds * p.intervals.length;

    state.cardioPhaseIndex++;
    if (state.cardioPhaseIndex >= totalPhases) {
      // Check for sets
      if (p.sets && state.cardioRound < p.sets - 1) {
        state.cardioRound++;
        state.cardioPhaseIndex = 0;
        state.timerSeconds = p.restBetweenSets || 120;
      } else {
        // Done
        clearInterval(state.cardioInterval);
        state.cardioRunning = false;
        playTimerSound();
        showToast('Cardio completado!');
        dbPut('cardio', {
          profile: state.currentProfile,
          date: today(),
          timestamp: new Date().toISOString(),
          protocol: p.name,
          completed: true,
        });
        state.cardioProtocol = null;
        return;
      }
    }

    const nextPhase = p.custom ? p.custom[state.cardioPhaseIndex] : p.intervals[state.cardioPhaseIndex % p.intervals.length];
    state.timerSeconds = nextPhase.duration;
  }

  function showManualCardioModal() {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay open';
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title">Registrar cardio</h3>
          <button class="modal-close">&times;</button>
        </div>
        <div class="form-group">
          <label class="form-label">Tipo de ejercicio</label>
          <select class="form-select" id="cardio-type">
            <option value="cinta">Cinta</option>
            <option value="eliptica">Eliptica</option>
            <option value="bici">Bici</option>
            <option value="stairmaster">Stairmaster</option>
            <option value="otro">Otro</option>
          </select>
        </div>
        <div class="flex gap-8">
          <div class="form-group flex-1">
            <label class="form-label">Tiempo (min)</label>
            <input type="number" class="form-input" id="cardio-time" placeholder="30" inputmode="numeric">
          </div>
          <div class="form-group flex-1">
            <label class="form-label">Calorias (opcional)</label>
            <input type="number" class="form-input" id="cardio-cal" placeholder="kcal" inputmode="numeric">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Notas (opcional)</label>
          <input type="text" class="form-input" id="cardio-notes" placeholder="Ej: nivel 8 en stairmaster">
        </div>
        <button class="btn btn-primary btn-block" id="btn-save-cardio">Guardar</button>
      </div>
    `;

    document.body.appendChild(overlay);

    overlay.querySelector('.modal-close').addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

    overlay.querySelector('#btn-save-cardio').addEventListener('click', async () => {
      const time = parseInt(overlay.querySelector('#cardio-time').value);
      if (!time || time <= 0) {
        showToast('Ingresa el tiempo');
        return;
      }
      await dbPut('cardio', {
        profile: state.currentProfile,
        date: today(),
        timestamp: new Date().toISOString(),
        type: overlay.querySelector('#cardio-type').value,
        duration: time,
        calories: parseInt(overlay.querySelector('#cardio-cal').value) || 0,
        notes: overlay.querySelector('#cardio-notes').value.trim(),
      });
      overlay.remove();
      showToast('Cardio registrado');
    });
  }

  // ---- Partner Progress ----
  async function loadPartnerProgressInline() {
    const container = $('#partner-progress-content');
    if (!container) return;
    const logs = await dbGetAll('cardio', 'profile', 'partner');
    if (logs.length === 0) {
      container.innerHTML = `<div class="text-muted text-center" style="padding:12px">Sin registros de cardio aun.</div>`;
      return;
    }
    const sorted = logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    let html = `<div class="stat-row mb-8"><span class="stat-label">Sesiones totales</span><span class="stat-value">${logs.length}</span></div>`;
    sorted.slice(0, 5).forEach(log => {
      html += `<div class="log-entry">
        <div class="log-date">${formatDate(log.date)}</div>
        <div class="log-exercise">${log.protocol || log.type || 'Cardio'}</div>
        <div class="log-sets">${log.duration ? log.duration + ' min' : ''}${log.calories ? ' | ' + log.calories + ' kcal' : ''}</div>
      </div>`;
    });
    container.innerHTML = html;
  }

  async function renderPartnerProgress(container) {
    const logs = await dbGetAll('cardio', 'profile', 'partner');
    container.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Progreso Cardio</h2>
      </div>
    `;

    if (logs.length === 0) {
      container.innerHTML += `
        <div class="empty-state">
          <div class="empty-icon">&#127939;</div>
          <p>Aun no hay registros de cardio.</p>
        </div>
      `;
      return;
    }

    const sorted = logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    sorted.slice(0, 20).forEach(log => {
      container.innerHTML += `
        <div class="log-entry">
          <div class="log-date">${formatDate(log.date)}</div>
          <div class="log-exercise">${log.protocol || log.type || 'Cardio'}</div>
          <div class="log-sets">
            ${log.duration ? log.duration + ' min' : ''}
            ${log.calories ? ' | ' + log.calories + ' kcal' : ''}
            ${log.completed ? ' | Completado' : ''}
            ${log.notes ? ' | ' + escHtml(log.notes) : ''}
          </div>
        </div>
      `;
    });
  }

  // ---- More / Settings View ----
  function renderMore(container) {
    container.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Mas</h2>
      </div>

      <div class="card">
        <div class="card-title">Progreso</div>
        ${state.currentProfile === 'partner' ? `
          <div id="partner-progress-content"></div>
        ` : `
          <div class="tabs mb-12">
            <button class="tab active" data-ptab="summary">Resumen</button>
            <button class="tab" data-ptab="history">Historial</button>
            <button class="tab" data-ptab="report">Reporte</button>
          </div>
          <div id="progress-content">
            <div class="text-center text-muted"><div class="spinner" style="margin:0 auto"></div></div>
          </div>
        `}
      </div>

      <div class="card">
        <div class="card-title">Datos</div>

        <div class="settings-item">
          <div>
            <div class="settings-label">Exportar datos</div>
            <div class="settings-desc">Genera un JSON con todo</div>
          </div>
          <button class="btn btn-sm btn-secondary" id="btn-export">Exportar</button>
        </div>

        <div class="settings-item">
          <div>
            <div class="settings-label">Importar datos</div>
            <div class="settings-desc">Restaurar desde un JSON</div>
          </div>
          <button class="btn btn-sm btn-secondary" id="btn-import">Importar</button>
        </div>

        <div class="settings-item">
          <div>
            <div class="settings-label">Archivar datos viejos</div>
            <div class="settings-desc">Borrar registros de hace mas de 3 meses</div>
          </div>
          <button class="btn btn-sm btn-danger" id="btn-archive">Archivar</button>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Fondo de pantalla</div>
        <div class="card-subtitle">Personaliza el fondo de la app</div>
        <div id="wallpaper-preview-container"></div>
        <div class="wallpaper-grid">
          <button class="btn btn-sm btn-primary" id="btn-upload-wallpaper">Subir foto</button>
          <button class="btn btn-sm btn-secondary" id="btn-remove-wallpaper">Quitar fondo</button>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Acerca de</div>
        <div class="text-secondary" style="font-size:13px">
          Michimameitor PWA v1.0<br>
          Funciona offline. Los datos se guardan en tu navegador (IndexedDB).<br>
          Recuerda exportar tus datos como respaldo.
        </div>
      </div>
    `;

    // Export
    $('#btn-export').addEventListener('click', async () => {
      const data = {
        workouts: await dbGetAll('workouts'),
        meals: await dbGetAll('meals'),
        'meal-checks': await dbGetAll('meal-checks'),
        cardio: await dbGetAll('cardio'),
        settings: await dbGetAll('settings'),
        exportDate: new Date().toISOString(),
        version: 2,
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fittrack-backup-${today()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Datos exportados');
    });

    // Import
    $('#btn-import').addEventListener('click', () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          const data = JSON.parse(text);
          if (data.workouts) {
            for (const item of data.workouts) {
              delete item.id;
              await dbPut('workouts', item);
            }
          }
          if (data.meals) {
            for (const item of data.meals) {
              delete item.id;
              await dbPut('meals', item);
            }
          }
          if (data.cardio) {
            for (const item of data.cardio) {
              delete item.id;
              await dbPut('cardio', item);
            }
          }
          if (data['meal-checks']) {
            for (const item of data['meal-checks']) {
              delete item.id;
              await dbPut('meal-checks', item);
            }
          }
          showToast('Datos importados correctamente');
        } catch (err) {
          showToast('Error al importar: archivo invalido');
        }
      };
      input.click();
    });

    // Archive
    $('#btn-archive').addEventListener('click', async () => {
      if (!confirm('Borrar registros de entreno y comidas de hace mas de 3 meses? Esta accion no se puede deshacer.')) return;

      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
      const cutoff = threeMonthsAgo.toISOString().split('T')[0];

      let deleted = 0;
      const workouts = await dbGetAll('workouts');
      for (const w of workouts) {
        if (w.date < cutoff) {
          await dbDelete('workouts', w.id);
          deleted++;
        }
      }
      const meals = await dbGetAll('meals');
      for (const m of meals) {
        if (m.date < cutoff) {
          await dbDelete('meals', m.id);
          deleted++;
        }
      }
      const cardio = await dbGetAll('cardio');
      for (const c of cardio) {
        if (c.date < cutoff) {
          await dbDelete('cardio', c.id);
          deleted++;
        }
      }
      const mealChecks = await dbGetAll('meal-checks');
      for (const mc of mealChecks) {
        if (mc.date < cutoff) {
          await dbDelete('meal-checks', mc.id);
          deleted++;
        }
      }

      showToast(`${deleted} registros archivados`);
    });

    // Progress section
    if (state.currentProfile === 'partner') {
      loadPartnerProgressInline();
    } else {
      loadProgressSummary();
      $$('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
          $$('.tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          switch (tab.dataset.ptab) {
            case 'summary': loadProgressSummary(); break;
            case 'history': loadProgressHistory(); break;
            case 'report': loadProgressReport(); break;
          }
        });
      });
    }

    // Wallpaper preview
    loadWallpaperPreview();

    // Upload wallpaper
    $('#btn-upload-wallpaper').addEventListener('click', () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = async (ev) => {
        const file = ev.target.files[0];
        if (!file) return;
        // Resize to max 1200px wide to save space
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          const maxW = 1200;
          let w = img.width, h = img.height;
          if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
          await dbPut('settings', { key: 'wallpaper', value: dataUrl });
          applyWallpaper(dataUrl);
          loadWallpaperPreview();
          showToast('Fondo aplicado');
        };
        img.src = URL.createObjectURL(file);
      };
      input.click();
    });

    // Remove wallpaper
    $('#btn-remove-wallpaper').addEventListener('click', async () => {
      await dbDelete('settings', 'wallpaper');
      removeWallpaper();
      loadWallpaperPreview();
      showToast('Fondo eliminado');
    });
  }

  // ---- Wallpaper functions ----
  async function loadWallpaperPreview() {
    const container = $('#wallpaper-preview-container');
    if (!container) return;
    const wp = await dbGet('settings', 'wallpaper');
    if (wp && wp.value) {
      container.innerHTML = `<img class="wallpaper-preview" src="${wp.value}" alt="Fondo actual">`;
    } else {
      container.innerHTML = `<div class="text-muted" style="font-size:12px;margin-bottom:8px">Sin fondo personalizado</div>`;
    }
  }

  function applyWallpaper(dataUrl) {
    let el = $('#wallpaper-layer');
    if (!el) {
      el = document.createElement('div');
      el.id = 'wallpaper-layer';
      el.className = 'wallpaper-bg';
      document.body.insertBefore(el, document.body.firstChild);
    }
    el.style.backgroundImage = `url(${dataUrl})`;
  }

  function removeWallpaper() {
    const el = $('#wallpaper-layer');
    if (el) el.remove();
  }

  async function loadSavedWallpaper() {
    const wp = await dbGet('settings', 'wallpaper');
    if (wp && wp.value) {
      applyWallpaper(wp.value);
    }
  }

  // ============================================================
  // INIT
  // ============================================================

  async function init() {
    await openDB();
    updateHeaderDate();

    // Profile switcher
    $$('.profile-btn').forEach(btn => {
      btn.addEventListener('click', () => switchProfile(btn.dataset.profile));
    });

    // Bottom nav
    $$('.nav-item').forEach(nav => {
      nav.addEventListener('click', () => switchView(nav.dataset.view));
    });

    // Settings button
    $('#btn-settings').addEventListener('click', () => switchView('more'));

    // Load saved sound preference
    const soundSetting = await dbGet('settings', 'selectedSound');
    if (soundSetting) state.selectedSound = soundSetting.value;

    // Load saved wallpaper
    await loadSavedWallpaper();

    // Initial render
    renderCurrentView();

    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(err => {
        console.log('SW registration failed:', err);
      });
    }
  }

  // Start
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
