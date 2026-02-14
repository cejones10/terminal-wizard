// Lesson renderer + challenge validator

import { LESSONS } from './lessons-data.js';
import { storage } from '../storage.js';

export class LessonEngine {
  constructor() {
    this.currentModule = null;
    this.currentStep = 0;
    this.terminal = null;
    this.onComplete = null;
    this.onProgress = null;
    this.stepCompleted = false;
  }

  getModules() {
    const progress = storage.getProgress();
    return LESSONS.map((mod, idx) => {
      const completed = progress.completedModules.includes(mod.id);
      const stepsComplete = progress.moduleSteps[mod.id] || 0;
      const unlocked = idx === 0 || progress.completedModules.includes(LESSONS[idx - 1].id);
      return {
        id: mod.id,
        number: idx + 1,
        title: mod.title,
        description: mod.description,
        totalSteps: mod.steps.length,
        stepsComplete,
        completed,
        unlocked,
        xpReward: mod.xpReward || 50,
      };
    });
  }

  startModule(moduleId, terminal) {
    this.currentModule = LESSONS.find(m => m.id === moduleId);
    if (!this.currentModule) return false;

    this.terminal = terminal;
    const progress = storage.getProgress();
    this.currentStep = Math.min(progress.moduleSteps[moduleId] || 0, this.currentModule.steps.length - 1);
    this.stepCompleted = false;

    return true;
  }

  getCurrentStep() {
    if (!this.currentModule) return null;
    return {
      step: this.currentModule.steps[this.currentStep],
      index: this.currentStep,
      total: this.currentModule.steps.length,
      module: this.currentModule,
      completed: this.stepCompleted,
    };
  }

  renderStep(contentEl) {
    const info = this.getCurrentStep();
    if (!info) return;

    const { step } = info;
    contentEl.innerHTML = '';
    this.stepCompleted = false;

    if (step.type === 'text') {
      contentEl.innerHTML = this._renderText(step);
      this.stepCompleted = true;
    } else if (step.type === 'demo') {
      contentEl.innerHTML = this._renderDemo(step);
      this.stepCompleted = true;
    } else if (step.type === 'challenge') {
      contentEl.innerHTML = this._renderChallenge(step);
    } else if (step.type === 'quiz') {
      contentEl.innerHTML = this._renderQuiz(step, contentEl);
    }

    return info;
  }

  _renderText(step) {
    let html = `<h3>${step.title || ''}</h3>`;
    html += step.content || '';
    return html;
  }

  _renderDemo(step) {
    let html = `<h3>${step.title || ''}</h3>`;
    html += step.content || '';
    if (step.command) {
      html += `<pre>$ ${step.command}</pre>`;
      if (step.expectedOutput) {
        html += `<pre>${step.expectedOutput}</pre>`;
      }
    }
    return html;
  }

  _renderChallenge(step) {
    let html = `<h3>${step.title || 'Challenge'}</h3>`;
    html += step.content || '';
    html += `<div class="challenge-prompt">${step.prompt || 'Complete the challenge in the terminal below.'}</div>`;
    return html;
  }

  _renderQuiz(step, contentEl) {
    let html = `<h3>${step.title || 'Quiz'}</h3>`;
    html += `<p>${step.question}</p>`;

    step.options.forEach((opt, idx) => {
      html += `<button class="quiz-option" data-idx="${idx}">${opt}</button>`;
    });

    // Attach click handlers after render
    setTimeout(() => {
      const buttons = contentEl.querySelectorAll('.quiz-option');
      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.dataset.idx, 10);
          buttons.forEach(b => b.disabled = true);
          if (idx === step.correctIndex) {
            btn.classList.add('correct');
            this.stepCompleted = true;
            contentEl.insertAdjacentHTML('beforeend',
              '<div class="success-msg">Correct!</div>');
            this._notifyProgress();
          } else {
            btn.classList.add('incorrect');
            buttons[step.correctIndex].classList.add('correct');
            contentEl.insertAdjacentHTML('beforeend',
              `<div class="error-msg">Not quite. The answer is: ${step.options[step.correctIndex]}</div>`);
            // Still allow proceeding
            this.stepCompleted = true;
          }
        });
      });
    }, 0);

    return html;
  }

  // Check challenge validation after user runs a command
  checkChallenge(contentEl) {
    const info = this.getCurrentStep();
    if (!info || info.step.type !== 'challenge') return false;

    const step = info.step;
    const state = this.terminal.getState();
    let passed = false;

    if (step.validate) {
      passed = step.validate(state);
    }

    if (passed) {
      this.stepCompleted = true;
      // Remove any existing messages
      const existing = contentEl.querySelector('.success-msg, .error-msg');
      if (existing) existing.remove();
      contentEl.insertAdjacentHTML('beforeend',
        '<div class="success-msg">Challenge completed! Click NEXT to continue.</div>');
      this._notifyProgress();
      return true;
    } else {
      const existing = contentEl.querySelector('.error-msg');
      if (existing) existing.remove();
      if (step.hint) {
        contentEl.insertAdjacentHTML('beforeend',
          `<div class="error-msg">Not quite. Hint: ${step.hint}</div>`);
      }
      return false;
    }
  }

  nextStep() {
    if (!this.currentModule) return false;
    if (this.currentStep >= this.currentModule.steps.length - 1) {
      this._completeModule();
      return false; // No more steps
    }
    this.currentStep++;
    this._saveStepProgress();
    return true;
  }

  prevStep() {
    if (this.currentStep <= 0) return false;
    this.currentStep--;
    return true;
  }

  _saveStepProgress() {
    const progress = storage.getProgress();
    const current = progress.moduleSteps[this.currentModule.id] || 0;
    if (this.currentStep > current) {
      progress.moduleSteps[this.currentModule.id] = this.currentStep;
      storage.saveProgress(progress);
    }
  }

  _completeModule() {
    const progress = storage.getProgress();
    if (!progress.completedModules.includes(this.currentModule.id)) {
      progress.completedModules.push(this.currentModule.id);
      progress.xp += (this.currentModule.xpReward || 50);

      // Update streak
      const today = new Date().toDateString();
      if (progress.lastActiveDate !== today) {
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        if (progress.lastActiveDate === yesterday) {
          progress.streak++;
        } else {
          progress.streak = 1;
        }
        progress.lastActiveDate = today;
      }

      progress.moduleSteps[this.currentModule.id] = this.currentModule.steps.length;
      storage.saveProgress(progress);
    }

    if (this.onComplete) {
      this.onComplete(this.currentModule);
    }
  }

  _notifyProgress() {
    this._saveStepProgress();
    // Update streak on any activity
    const progress = storage.getProgress();
    const today = new Date().toDateString();
    if (progress.lastActiveDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      if (progress.lastActiveDate === yesterday) {
        progress.streak++;
      } else if (!progress.lastActiveDate) {
        progress.streak = 1;
      }
      progress.lastActiveDate = today;
      progress.xp += 5; // XP for daily activity
      storage.saveProgress(progress);
    }
  }

  getOverallProgress() {
    const progress = storage.getProgress();
    const totalModules = LESSONS.length;
    const completed = progress.completedModules.length;
    return {
      percentage: Math.round((completed / totalModules) * 100),
      completed,
      total: totalModules,
      xp: progress.xp,
      streak: progress.streak,
    };
  }
}
