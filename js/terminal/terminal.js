// Terminal UI component

import { parse } from './parser.js';
import { VirtualFS } from './filesystem.js';
import { createCommands } from './commands.js';
import { PipelineExecutor } from './pipeline.js';
import { ProcessTable } from './process.js';
import { storage } from '../storage.js';
import { WELCOME_MSG } from '../ascii-art.js';

export class Terminal {
  constructor(containerEl, options = {}) {
    this.container = containerEl;
    this.history = [];
    this.historyIndex = -1;
    this.currentInput = '';
    this.onCommand = options.onCommand || null;
    this.showWelcome = options.showWelcome !== false;

    // Initialize filesystem
    const savedFS = storage.getFilesystem();
    this.fs = new VirtualFS(savedFS);
    this.processTable = new ProcessTable();

    // Create commands (pass `this` for terminal-aware commands like clear/history)
    this.commands = createCommands(this.fs, this.processTable, this);
    this.pipeline = new PipelineExecutor(this.fs, this.commands);

    this._build();
    if (this.showWelcome) {
      for (const line of WELCOME_MSG) {
        this._appendOutput(line, 'dim');
      }
    }
    this._focusInput();
  }

  _build() {
    this.container.innerHTML = '';

    // Titlebar
    const titlebar = document.createElement('div');
    titlebar.className = 'terminal-titlebar';
    titlebar.innerHTML = `<span>terminal-wizard</span><span>bash</span>`;
    this.container.appendChild(titlebar);

    // Body
    this.body = document.createElement('div');
    this.body.className = 'terminal-body';
    this.body.tabIndex = 0;
    this.container.appendChild(this.body);

    // Output area
    this.outputEl = document.createElement('div');
    this.outputEl.className = 'terminal-output-area';
    this.body.appendChild(this.outputEl);

    // Input line
    this.inputLine = document.createElement('div');
    this.inputLine.className = 'terminal-input-line';
    this.body.appendChild(this.inputLine);

    this.promptEl = document.createElement('span');
    this.promptEl.className = 'terminal-prompt';
    this._updatePrompt();
    this.inputLine.appendChild(this.promptEl);

    this.inputEl = document.createElement('input');
    this.inputEl.className = 'terminal-input';
    this.inputEl.type = 'text';
    this.inputEl.autocomplete = 'off';
    this.inputEl.spellcheck = false;
    this.inputLine.appendChild(this.inputEl);

    this.cursorEl = document.createElement('span');
    this.cursorEl.className = 'terminal-cursor';
    this.inputLine.appendChild(this.cursorEl);

    // Events
    this.inputEl.addEventListener('keydown', (e) => this._onKeyDown(e));
    this.body.addEventListener('click', () => this._focusInput());

    // Tab completion
    this.tabCompletionEl = null;
  }

  _updatePrompt() {
    const path = this.fs.cwd.replace(this.fs.homeDir, '~');
    this.promptEl.innerHTML = `<span class="prompt-user">user@wizard</span>:<span class="prompt-path">${this._escapeHtml(path)}</span><span class="prompt-symbol">$ </span>`;
  }

  _focusInput() {
    this.inputEl.focus();
  }

  _onKeyDown(e) {
    // Remove tab completion on any key
    if (this.tabCompletionEl && e.key !== 'Tab') {
      this.tabCompletionEl.remove();
      this.tabCompletionEl = null;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const cmd = this.inputEl.value;
      this._submitCommand(cmd);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this._navigateHistory(-1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      this._navigateHistory(1);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      this._tabComplete();
    } else if (e.key === 'c' && e.ctrlKey) {
      e.preventDefault();
      this._appendInputLine(this.inputEl.value + '^C');
      this.inputEl.value = '';
      this.historyIndex = -1;
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      this.clear();
    }
  }

  _submitCommand(cmdStr) {
    // Show the typed command in output
    this._appendInputLine(cmdStr);
    this.inputEl.value = '';

    if (cmdStr.trim()) {
      this.history.push(cmdStr);
      this.historyIndex = -1;
      this._execute(cmdStr);
    }

    this._updatePrompt();
    this._scrollToBottom();
  }

  _execute(input) {
    const chain = parse(input);
    if (!chain) return;

    const result = this.pipeline.executeChain(chain);

    if (result.outputs) {
      for (const item of result.outputs) {
        if (item.structured) {
          // Nested structured output (shouldn't happen normally)
          for (const s of item.structured) {
            this._renderStructuredItem(s);
          }
        } else if (item.inline) {
          this._renderInline(item.inline);
        } else if (item.suffix !== undefined) {
          this._renderSuffixLine(item);
        } else {
          this._appendOutput(item.text || '', item.className || '');
        }
      }
    }

    // Save filesystem state
    storage.saveFilesystem(this.fs.serialize());

    // Notify callback
    if (this.onCommand) {
      this.onCommand(input, result);
    }
  }

  _renderStructuredItem(item) {
    if (item.inline) {
      this._renderInline(item.inline);
    } else if (item.suffix !== undefined) {
      this._renderSuffixLine(item);
    } else {
      this._appendOutput(item.text || '', item.className || '');
    }
  }

  _renderInline(items) {
    const div = document.createElement('div');
    div.className = 'terminal-line';
    const spans = items.map(item => {
      return `<span class="${item.className || ''}">${this._escapeHtml(item.text)}</span>`;
    });
    div.innerHTML = spans.join('  ');
    this.outputEl.appendChild(div);
  }

  _renderSuffixLine(item) {
    const div = document.createElement('div');
    div.className = 'terminal-line';
    div.innerHTML = `${this._escapeHtml(item.text)}<span class="${item.suffixClass || ''}">${this._escapeHtml(item.suffix)}</span>`;
    this.outputEl.appendChild(div);
  }

  _appendOutput(text, className = '') {
    if (text === '' && !className) return;
    const lines = text.split('\n');
    for (const line of lines) {
      const div = document.createElement('div');
      div.className = `terminal-line terminal-output ${className}`;
      div.textContent = line;
      this.outputEl.appendChild(div);
    }
  }

  _appendInputLine(text) {
    const div = document.createElement('div');
    div.className = 'terminal-line';
    div.innerHTML = this.promptEl.innerHTML + this._escapeHtml(text);
    this.outputEl.appendChild(div);
  }

  _navigateHistory(direction) {
    if (this.history.length === 0) return;

    if (this.historyIndex === -1) {
      this.currentInput = this.inputEl.value;
    }

    if (direction === -1) {
      // Up
      if (this.historyIndex === -1) {
        this.historyIndex = this.history.length - 1;
      } else if (this.historyIndex > 0) {
        this.historyIndex--;
      }
    } else {
      // Down
      if (this.historyIndex >= this.history.length - 1) {
        this.historyIndex = -1;
        this.inputEl.value = this.currentInput;
        return;
      }
      this.historyIndex++;
    }

    this.inputEl.value = this.history[this.historyIndex];
  }

  _tabComplete() {
    const input = this.inputEl.value;
    const parts = input.split(/\s+/);
    const lastPart = parts[parts.length - 1] || '';

    // Command completion
    if (parts.length <= 1) {
      const cmdNames = Object.keys(this.commands);
      const matches = cmdNames.filter(c => c.startsWith(lastPart));
      if (matches.length === 1) {
        this.inputEl.value = matches[0] + ' ';
      } else if (matches.length > 1) {
        this._showTabCompletions(matches);
      }
      return;
    }

    // Path completion
    const completions = this.fs.getCompletions(lastPart);
    if (completions.length === 1) {
      const prefix = input.substring(0, input.length - lastPart.length);
      const lastSlash = lastPart.lastIndexOf('/');
      const basePath = lastSlash >= 0 ? lastPart.substring(0, lastSlash + 1) : '';
      this.inputEl.value = prefix + basePath + completions[0].name;
    } else if (completions.length > 1) {
      this._showTabCompletions(completions.map(c => c.name));
    }
  }

  _showTabCompletions(items) {
    if (this.tabCompletionEl) {
      this.tabCompletionEl.remove();
    }
    this.tabCompletionEl = document.createElement('div');
    this.tabCompletionEl.className = 'terminal-line tab-completion';
    this.tabCompletionEl.textContent = items.join('  ');
    this.outputEl.appendChild(this.tabCompletionEl);
    this._scrollToBottom();
  }

  clear() {
    this.outputEl.innerHTML = '';
  }

  getHistory() {
    return [...this.history];
  }

  // Write output programmatically (for lessons)
  writeOutput(text, className = '') {
    this._appendOutput(text, className);
    this._scrollToBottom();
  }

  _scrollToBottom() {
    this.body.scrollTop = this.body.scrollHeight;
  }

  _escapeHtml(text) {
    const div = document.createElement('span');
    div.textContent = text;
    return div.innerHTML;
  }

  // Get current state for challenge validation
  getState() {
    return {
      cwd: this.fs.cwd,
      lastCommand: this.history.length > 0 ? this.history[this.history.length - 1] : '',
      fs: this.fs,
    };
  }

  // Reset filesystem
  resetFilesystem() {
    this.fs = new VirtualFS();
    this.commands = createCommands(this.fs, this.processTable, this);
    this.pipeline = new PipelineExecutor(this.fs, this.commands);
    storage.saveFilesystem(this.fs.serialize());
    this.clear();
    this._updatePrompt();
  }

  destroy() {
    this.container.innerHTML = '';
  }
}
