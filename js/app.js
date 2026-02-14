// Main application - Router, view switching, initialization

import { Terminal } from './terminal/terminal.js';
import { LessonEngine } from './lessons/lesson-engine.js';
import { FlashcardUI } from './flashcards/flashcard-ui.js';
import { storage } from './storage.js';
import { sound } from './sound.js';
import { TITLE_BANNER, COMPLETION_ART } from './ascii-art.js';

class App {
  constructor() {
    this.terminal = null;        // Free terminal instance
    this.lessonTerminal = null;  // Lesson terminal instance
    this.lessonEngine = new LessonEngine();
    this.flashcardUI = new FlashcardUI();
    this.currentSection = 'dashboard';

    this._init();
  }

  _init() {
    // Render ASCII title
    document.getElementById('ascii-title').textContent = TITLE_BANNER;

    // Apply saved settings
    this._applySettings();

    // Nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        this._switchSection(view);
        sound.navigate();
      });
    });

    // Lesson view controls
    document.getElementById('lesson-back').addEventListener('click', () => {
      this._exitLesson();
    });
    document.getElementById('lesson-prev').addEventListener('click', () => {
      this._lessonPrev();
    });
    document.getElementById('lesson-next').addEventListener('click', () => {
      this._lessonNext();
    });
    document.getElementById('lesson-check').addEventListener('click', () => {
      this._lessonCheck();
    });

    // Initialize dashboard
    this._renderDashboard();
    this._renderLessonList();
    this._renderFlashcardOverview();
    this._renderSettings();

    // Handle hash routing
    window.addEventListener('hashchange', () => this._handleHash());
    this._handleHash();
  }

  _handleHash() {
    const hash = location.hash;
    if (hash.startsWith('#/lesson/')) {
      const moduleId = hash.replace('#/lesson/', '');
      this._startLesson(moduleId);
    } else if (hash === '#/flashcards') {
      this._switchSection('flashcards');
    } else if (hash === '#/terminal') {
      this._switchSection('terminal');
    } else if (hash === '#/settings') {
      this._switchSection('settings');
    }
  }

  _switchSection(name) {
    this.currentSection = name;

    // Update nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === name);
    });

    // Hide all sections
    document.querySelectorAll('#view-menu .section').forEach(s => s.classList.add('hidden'));

    // Show target section
    const sectionEl = document.getElementById(`${name}-section`);
    if (sectionEl) sectionEl.classList.remove('hidden');

    // Ensure menu view is active
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById('view-menu').classList.add('active');

    // Lazy init
    if (name === 'terminal' && !this.terminal) {
      this.terminal = new Terminal(document.getElementById('free-terminal'));
    }

    if (name === 'dashboard') {
      this._renderDashboard();
    }

    if (name === 'flashcards') {
      this._renderFlashcardOverview();
    }
  }

  // ---- Dashboard ----

  _renderDashboard() {
    const progress = this.lessonEngine.getOverallProgress();
    const modules = this.lessonEngine.getModules();

    document.getElementById('stat-xp').textContent = progress.xp;
    document.getElementById('stat-streak').textContent = `${progress.streak} day${progress.streak !== 1 ? 's' : ''}`;
    document.getElementById('stat-cards-due').textContent = this.flashcardUI.getTotalDue();
    document.getElementById('stat-progress').textContent = `${progress.percentage}%`;
    document.getElementById('overall-progress-bar').style.width = `${progress.percentage}%`;

    const grid = document.getElementById('module-grid');
    grid.innerHTML = '';

    modules.forEach(mod => {
      const card = document.createElement('div');
      const statusClass = mod.completed ? 'completed' : (mod.unlocked ? '' : 'locked');
      card.className = `module-card ${statusClass}`;

      const pct = mod.totalSteps > 0 ? Math.round((mod.stepsComplete / mod.totalSteps) * 100) : 0;

      card.innerHTML = `
        <div class="module-number">MODULE ${mod.number}</div>
        <div class="module-name">${mod.title}</div>
        <div class="module-desc">${mod.description}</div>
        <div class="module-progress">${mod.completed ? 'COMPLETED' : (mod.unlocked ? `${pct}% complete` : 'LOCKED')}</div>
        ${mod.completed ? '<span class="module-badge complete-badge">★</span>' : ''}
        ${!mod.unlocked ? '<span class="module-badge locked-badge">🔒</span>' : ''}
      `;

      if (mod.unlocked) {
        card.addEventListener('click', () => {
          location.hash = `#/lesson/${mod.id}`;
        });
      }

      grid.appendChild(card);
    });
  }

  // ---- Lesson List ----

  _renderLessonList() {
    const modules = this.lessonEngine.getModules();
    const list = document.getElementById('lesson-list');
    list.innerHTML = '';

    modules.forEach(mod => {
      const item = document.createElement('div');
      item.className = `lesson-item ${mod.unlocked ? '' : 'locked'}`;

      const status = mod.completed ? '★ DONE' : (mod.unlocked ? '▶ START' : '🔒 LOCKED');

      item.innerHTML = `
        <span class="lesson-item-number">${String(mod.number).padStart(2, '0')}</span>
        <span class="lesson-item-title">${mod.title}</span>
        <span class="lesson-item-status">${status}</span>
      `;

      if (mod.unlocked) {
        item.addEventListener('click', () => {
          location.hash = `#/lesson/${mod.id}`;
        });
      }

      list.appendChild(item);
    });
  }

  // ---- Flashcard Overview ----

  _renderFlashcardOverview() {
    this.flashcardUI.renderOverview(document.getElementById('flashcard-overview'));
  }

  // ---- Lesson View ----

  _startLesson(moduleId) {
    // Create lesson terminal
    const termContainer = document.getElementById('lesson-terminal');
    if (this.lessonTerminal) this.lessonTerminal.destroy();
    this.lessonTerminal = new Terminal(termContainer, {
      showWelcome: false,
      onCommand: () => {
        // Auto-check challenges after each command
        const info = this.lessonEngine.getCurrentStep();
        if (info && info.step.type === 'challenge') {
          this._lessonCheck();
        }
      },
    });

    if (!this.lessonEngine.startModule(moduleId, this.lessonTerminal)) {
      return;
    }

    // Switch to lesson view
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById('view-lesson').classList.add('active');

    // Set completion callback
    this.lessonEngine.onComplete = (mod) => {
      sound.complete();
      const contentEl = document.getElementById('lesson-content');
      contentEl.innerHTML = `
        <div class="text-center">
          <pre style="color: var(--fg-bright)">${COMPLETION_ART}</pre>
          <h3>Module Complete!</h3>
          <p>${mod.title} — finished!</p>
          <p>+${mod.xpReward} XP earned</p>
          <p class="mt-8" style="color: var(--fg-dim)">Flashcards for this module are now unlocked.</p>
        </div>
      `;
      document.getElementById('lesson-check').classList.add('hidden');
      document.getElementById('lesson-next').textContent = 'FINISH';
      document.getElementById('lesson-next').onclick = () => this._exitLesson();
    };

    this._renderCurrentStep();
  }

  _renderCurrentStep() {
    const contentEl = document.getElementById('lesson-content');
    const info = this.lessonEngine.renderStep(contentEl);
    if (!info) return;

    // Update header
    document.getElementById('lesson-title').textContent = info.module.title;
    document.getElementById('lesson-step-count').textContent =
      `Step ${info.index + 1} / ${info.total}`;

    const pct = ((info.index + 1) / info.total) * 100;
    document.getElementById('lesson-progress-bar').style.width = `${pct}%`;

    // Update button visibility
    const prevBtn = document.getElementById('lesson-prev');
    const nextBtn = document.getElementById('lesson-next');
    const checkBtn = document.getElementById('lesson-check');

    prevBtn.disabled = info.index === 0;
    nextBtn.classList.remove('hidden');
    nextBtn.textContent = 'NEXT →';
    nextBtn.onclick = () => this._lessonNext();

    if (info.step.type === 'challenge') {
      checkBtn.classList.remove('hidden');
      // Show terminal, maybe hide for text-only steps
      document.getElementById('lesson-terminal').classList.remove('hidden');
    } else {
      checkBtn.classList.add('hidden');
      if (info.step.type === 'text' || info.step.type === 'quiz') {
        document.getElementById('lesson-terminal').classList.add('hidden');
      } else {
        document.getElementById('lesson-terminal').classList.remove('hidden');
      }
    }
  }

  _lessonNext() {
    const info = this.lessonEngine.getCurrentStep();
    if (info && info.step.type === 'challenge' && !this.lessonEngine.stepCompleted) {
      // Don't advance if challenge not completed
      const contentEl = document.getElementById('lesson-content');
      const existing = contentEl.querySelector('.error-msg');
      if (!existing) {
        contentEl.insertAdjacentHTML('beforeend',
          '<div class="error-msg">Complete the challenge first!</div>');
      }
      return;
    }

    if (this.lessonEngine.nextStep()) {
      sound.navigate();
      this._renderCurrentStep();
    }
  }

  _lessonPrev() {
    if (this.lessonEngine.prevStep()) {
      sound.navigate();
      this._renderCurrentStep();
    }
  }

  _lessonCheck() {
    const contentEl = document.getElementById('lesson-content');
    const passed = this.lessonEngine.checkChallenge(contentEl);
    if (passed) {
      sound.success();
    }
  }

  _exitLesson() {
    if (this.lessonTerminal) {
      this.lessonTerminal.destroy();
      this.lessonTerminal = null;
    }
    location.hash = '';
    this._switchSection('dashboard');
    this._renderLessonList();
  }

  // ---- Settings ----

  _renderSettings() {
    const settings = storage.getSettings();
    const panel = document.getElementById('settings-panel');

    panel.innerHTML = `
      <div class="setting-row">
        <span class="setting-label">THEME</span>
        <div class="setting-control">
          <button class="pixel-btn theme-btn ${settings.theme === 'green' ? 'highlight' : ''}" data-theme="green">GREEN</button>
          <button class="pixel-btn theme-btn ${settings.theme === 'amber' ? 'highlight' : ''}" data-theme="amber">AMBER</button>
        </div>
      </div>
      <div class="setting-row">
        <span class="setting-label">SOUND</span>
        <div class="setting-control">
          <div class="toggle ${settings.sound ? 'on' : ''}" id="sound-toggle"></div>
        </div>
      </div>
      <div class="setting-row">
        <span class="setting-label">FONT SIZE</span>
        <div class="setting-control">
          <button class="font-size-btn" id="font-decrease">−</button>
          <span class="font-size-display" id="font-size-val">${settings.fontSize}px</span>
          <button class="font-size-btn" id="font-increase">+</button>
        </div>
      </div>
      <div class="setting-row">
        <span class="setting-label">CRT EFFECT</span>
        <div class="setting-control">
          <div class="toggle ${settings.crtEffect ? 'on' : ''}" id="crt-toggle"></div>
        </div>
      </div>
      <div class="setting-row">
        <span class="setting-label">RESET</span>
        <div class="setting-control">
          <button class="pixel-btn" id="reset-progress">RESET PROGRESS</button>
          <button class="pixel-btn" id="reset-all">RESET ALL</button>
        </div>
      </div>
    `;

    // Theme buttons
    panel.querySelectorAll('.theme-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const theme = btn.dataset.theme;
        settings.theme = theme;
        storage.saveSettings(settings);
        this._applySettings();
        this._renderSettings();
        sound.navigate();
      });
    });

    // Sound toggle
    panel.querySelector('#sound-toggle').addEventListener('click', function() {
      settings.sound = !settings.sound;
      this.classList.toggle('on', settings.sound);
      storage.saveSettings(settings);
      sound.setEnabled(settings.sound);
    });

    // Font size
    panel.querySelector('#font-decrease').addEventListener('click', () => {
      if (settings.fontSize > 14) {
        settings.fontSize -= 2;
        storage.saveSettings(settings);
        this._applySettings();
        document.getElementById('font-size-val').textContent = `${settings.fontSize}px`;
      }
    });

    panel.querySelector('#font-increase').addEventListener('click', () => {
      if (settings.fontSize < 32) {
        settings.fontSize += 2;
        storage.saveSettings(settings);
        this._applySettings();
        document.getElementById('font-size-val').textContent = `${settings.fontSize}px`;
      }
    });

    // CRT toggle
    panel.querySelector('#crt-toggle').addEventListener('click', function() {
      settings.crtEffect = !settings.crtEffect;
      this.classList.toggle('on', settings.crtEffect);
      storage.saveSettings(settings);
      document.getElementById('crt-overlay').style.display = settings.crtEffect ? '' : 'none';
    });

    // Reset buttons
    panel.querySelector('#reset-progress').addEventListener('click', () => {
      if (confirm('Reset all lesson progress and flashcard state? This cannot be undone.')) {
        storage.set('progress', null);
        storage.set('flashcards', null);
        this._renderDashboard();
        this._renderLessonList();
        sound.success();
      }
    });

    panel.querySelector('#reset-all').addEventListener('click', () => {
      if (confirm('Reset everything including filesystem? This cannot be undone.')) {
        storage.clear();
        location.reload();
      }
    });
  }

  _applySettings() {
    const settings = storage.getSettings();

    // Theme
    if (settings.theme === 'amber') {
      document.documentElement.setAttribute('data-theme', 'amber');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }

    // Font size
    document.documentElement.style.setProperty('--font-size-base', `${settings.fontSize}px`);

    // Sound
    sound.setEnabled(settings.sound);

    // CRT
    document.getElementById('crt-overlay').style.display = settings.crtEffect ? '' : 'none';
  }
}

// Start the app
document.addEventListener('DOMContentLoaded', () => {
  new App();
});
