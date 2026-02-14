// Deck manager - scheduling, persistence, module unlocking

import { sm2 } from './sm2.js';
import { CARDS } from './cards-data.js';
import { storage } from '../storage.js';

export class DeckManager {
  constructor() {
    this.cardState = storage.getFlashcardState();
  }

  // Get decks grouped by module, with unlock status
  getDecks() {
    const progress = storage.getProgress();
    const modules = [...new Set(CARDS.map(c => c.module))];

    return modules.map(mod => {
      const cards = CARDS.filter(c => c.module === mod);
      const unlocked = progress.completedModules.includes(mod);
      const due = cards.filter(c => this.isDue(c.id)).length;
      const total = cards.length;
      const reviewed = cards.filter(c => this.cardState[c.id]).length;

      return {
        module: mod,
        title: this._moduleTitle(mod),
        unlocked,
        due,
        total,
        reviewed,
      };
    });
  }

  // Get due cards for a module (or all if module is null)
  getDueCards(module = null) {
    let cards = CARDS;
    if (module) {
      cards = cards.filter(c => c.module === module);
    }

    // Filter to unlocked modules
    const progress = storage.getProgress();
    cards = cards.filter(c => progress.completedModules.includes(c.module));

    return cards.filter(c => this.isDue(c.id));
  }

  isDue(cardId) {
    const state = this.cardState[cardId];
    if (!state) return true; // New card is due
    const now = new Date();
    const nextReview = new Date(state.nextReview);
    return now >= nextReview;
  }

  // Review a card with a quality rating
  reviewCard(cardId, quality) {
    const currentState = this.cardState[cardId] || {
      easeFactor: 2.5,
      interval: 0,
      repetitions: 0,
    };

    const newState = sm2(currentState, quality);
    this.cardState[cardId] = newState;
    storage.saveFlashcardState(this.cardState);

    return newState;
  }

  // Get card by ID
  getCard(cardId) {
    return CARDS.find(c => c.id === cardId);
  }

  // Get total due count across all unlocked modules
  getTotalDue() {
    return this.getDueCards().length;
  }

  _moduleTitle(mod) {
    const titles = {
      'intro': 'What is the Terminal?',
      'windows-setup': 'Getting Started on Windows',
      'navigation': 'Navigation',
      'file-ops': 'File Manipulation',
      'text-processing': 'Text Processing',
      'process-control': 'Process Control',
      'composition': 'Composition',
    };
    return titles[mod] || mod;
  }
}
