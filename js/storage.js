// localStorage wrapper with namespacing

const PREFIX = 'tw_';

export const storage = {
  get(key, defaultValue = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw === null) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (e) {
      console.warn('localStorage write failed:', e);
    }
  },

  remove(key) {
    localStorage.removeItem(PREFIX + key);
  },

  clear() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith(PREFIX)) keys.push(k);
    }
    keys.forEach(k => localStorage.removeItem(k));
  },

  // Progress helpers
  getProgress() {
    return this.get('progress', {
      xp: 0,
      completedModules: [],
      moduleSteps: {},  // { moduleId: lastCompletedStep }
      streak: 0,
      lastActiveDate: null,
    });
  },

  saveProgress(progress) {
    this.set('progress', progress);
  },

  getSettings() {
    return this.get('settings', {
      theme: 'green',
      sound: true,
      fontSize: 20,
      crtEffect: true,
    });
  },

  saveSettings(settings) {
    this.set('settings', settings);
  },

  getFilesystem() {
    return this.get('filesystem', null);
  },

  saveFilesystem(fs) {
    this.set('filesystem', fs);
  },

  getFlashcardState() {
    return this.get('flashcards', {});
  },

  saveFlashcardState(state) {
    this.set('flashcards', state);
  },
};
