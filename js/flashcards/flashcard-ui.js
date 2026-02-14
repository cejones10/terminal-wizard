// Flashcard review UI component

import { DeckManager } from './deck.js';

export class FlashcardUI {
  constructor() {
    this.deck = new DeckManager();
    this.currentCards = [];
    this.currentIndex = 0;
    this.sessionStats = { reviewed: 0, correct: 0, incorrect: 0 };
    this.isFlipped = false;
  }

  // Render the flashcard overview (deck selection)
  renderOverview(containerEl) {
    const decks = this.deck.getDecks();
    containerEl.innerHTML = '';

    if (decks.every(d => !d.unlocked)) {
      containerEl.innerHTML = `
        <div class="text-center mt-16">
          <p>Complete lessons to unlock flashcard decks!</p>
          <p class="mt-8" style="color: var(--fg-dim)">Each module unlocks its own flashcard deck.</p>
        </div>
      `;
      return;
    }

    decks.forEach(d => {
      const div = document.createElement('div');
      div.className = `fc-deck-item ${d.unlocked ? '' : 'locked'}`;
      div.innerHTML = `
        <span class="fc-deck-name">${d.title}</span>
        <span class="fc-deck-due">${d.unlocked ? (d.due > 0 ? `${d.due} due` : 'All caught up!') : 'Locked'}</span>
      `;
      if (d.unlocked && d.due > 0) {
        div.addEventListener('click', () => {
          this.startReview(d.module);
        });
      }
      containerEl.appendChild(div);
    });

    // Review all button
    const totalDue = decks.reduce((sum, d) => sum + (d.unlocked ? d.due : 0), 0);
    if (totalDue > 0) {
      const btn = document.createElement('button');
      btn.className = 'pixel-btn highlight mt-16';
      btn.textContent = `REVIEW ALL (${totalDue} due)`;
      btn.style.display = 'block';
      btn.style.margin = '16px auto 0';
      btn.addEventListener('click', () => this.startReview(null));
      containerEl.appendChild(btn);
    }
  }

  startReview(module) {
    this.currentCards = this.deck.getDueCards(module);
    this.currentIndex = 0;
    this.sessionStats = { reviewed: 0, correct: 0, incorrect: 0 };
    this.isFlipped = false;

    // Switch to flashcard view
    this._switchToReview();
    this._showCard();
  }

  _switchToReview() {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById('view-flashcards').classList.add('active');

    // Wire up controls
    document.getElementById('fc-show').onclick = () => this._flipCard();
    document.getElementById('fc-back').onclick = () => this._exitReview();

    document.querySelectorAll('.rating-btn').forEach(btn => {
      btn.onclick = () => this._rateCard(parseInt(btn.dataset.quality, 10));
    });

    document.getElementById('fc-summary-done').onclick = () => this._exitReview();

    this._updateRemaining();
  }

  _showCard() {
    if (this.currentIndex >= this.currentCards.length) {
      this._showSummary();
      return;
    }

    const card = this.currentCards[this.currentIndex];
    const cardData = this.deck.getCard(card.id);

    document.getElementById('fc-module-tag').textContent = this.deck._moduleTitle(cardData.module);
    document.getElementById('fc-question').innerHTML = cardData.front;
    document.getElementById('fc-answer').innerHTML = cardData.back;

    // Reset flip state
    this.isFlipped = false;
    document.getElementById('fc-card').classList.remove('flipped');
    document.getElementById('fc-show').classList.remove('hidden');
    document.getElementById('fc-rating-buttons').classList.add('hidden');
    document.getElementById('fc-summary').classList.add('hidden');
    document.getElementById('fc-card-container').classList.remove('hidden');
    document.getElementById('fc-controls').classList.remove('hidden');

    this._updateRemaining();
  }

  _flipCard() {
    this.isFlipped = true;
    document.getElementById('fc-card').classList.add('flipped');
    document.getElementById('fc-show').classList.add('hidden');
    document.getElementById('fc-rating-buttons').classList.remove('hidden');
  }

  _rateCard(quality) {
    const card = this.currentCards[this.currentIndex];
    this.deck.reviewCard(card.id, quality);

    this.sessionStats.reviewed++;
    if (quality >= 3) {
      this.sessionStats.correct++;
    } else {
      this.sessionStats.incorrect++;
    }

    this.currentIndex++;
    this._showCard();
  }

  _showSummary() {
    document.getElementById('fc-card-container').classList.add('hidden');
    document.getElementById('fc-controls').classList.add('hidden');
    document.getElementById('fc-summary').classList.remove('hidden');

    const pct = this.sessionStats.reviewed > 0
      ? Math.round((this.sessionStats.correct / this.sessionStats.reviewed) * 100)
      : 0;

    document.getElementById('fc-summary-content').innerHTML = `
      <p>Session Complete!</p>
      <p>Cards reviewed: ${this.sessionStats.reviewed}</p>
      <p>Correct: ${this.sessionStats.correct} | Incorrect: ${this.sessionStats.incorrect}</p>
      <p>Accuracy: ${pct}%</p>
    `;
  }

  _updateRemaining() {
    const remaining = this.currentCards.length - this.currentIndex;
    document.getElementById('fc-remaining').textContent = `${remaining} remaining`;
  }

  _exitReview() {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById('view-menu').classList.add('active');
    // Refresh overview
    const overview = document.getElementById('flashcard-overview');
    if (overview) this.renderOverview(overview);
  }

  getTotalDue() {
    return this.deck.getTotalDue();
  }
}
