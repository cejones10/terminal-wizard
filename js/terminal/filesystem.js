// Virtual in-memory filesystem

export class VirtualFS {
  constructor(savedState = null) {
    if (savedState) {
      this.root = savedState;
    } else {
      this.root = this._createDefaultFS();
    }
    this.cwd = '/home/user';
    this.homeDir = '/home/user';
  }

  _createDefaultFS() {
    return this._dir('/', [
      this._dir('home', [
        this._dir('user', [
          this._dir('documents', [
            this._file('readme.txt', 'Welcome to Terminal Wizard!\nThis is your virtual filesystem.\nFeel free to explore and experiment.'),
            this._file('notes.txt', 'Terminal Tips:\n- Use tab for auto-completion\n- Up/Down arrows for history\n- Ctrl+C to cancel a command'),
            this._file('todo.txt', '1. Learn basic navigation\n2. Master file operations\n3. Understand pipes and redirects\n4. Practice with text processing'),
            this._dir('projects', [
              this._dir('website', [
                this._file('index.html', '<!DOCTYPE html>\n<html>\n<head><title>My Site</title></head>\n<body><h1>Hello World</h1></body>\n</html>'),
                this._file('style.css', 'body { font-family: sans-serif; margin: 0; padding: 20px; }'),
                this._file('app.js', 'console.log("Hello from app.js");'),
              ]),
              this._dir('python-app', [
                this._file('main.py', 'def greet(name):\n    return f"Hello, {name}!"\n\nprint(greet("World"))'),
                this._file('requirements.txt', 'flask==2.0\nrequests==2.28\npytest==7.1'),
              ]),
            ]),
          ]),
          this._dir('downloads', [
            this._file('archive.tar.gz', '[binary data]'),
            this._file('photo.jpg', '[binary data]'),
            this._file('report.pdf', '[binary data]'),
          ]),
          this._dir('music', [
            this._file('track01.mp3', '[binary data]'),
            this._file('track02.mp3', '[binary data]'),
          ]),
          this._dir('.config', [
            this._file('.bashrc', '# Bash configuration\nexport PS1="\\u@\\h:\\w$ "\nalias ll="ls -la"\nalias gs="git status"'),
            this._file('.vimrc', '" Vim configuration\nset number\nset tabstop=4\nsyntax on'),
          ]),
          this._file('.bash_history', 'ls\ncd documents\ncat readme.txt\npwd'),
        ]),
      ]),
      this._dir('etc', [
        this._file('hostname', 'terminal-wizard'),
        this._file('passwd', 'root:x:0:0:root:/root:/bin/bash\nuser:x:1000:1000:User:/home/user:/bin/bash'),
        this._file('hosts', '127.0.0.1 localhost\n::1 localhost'),
      ]),
      this._dir('tmp', [
        this._file('scratch.txt', 'Temporary file'),
      ]),
      this._dir('var', [
        this._dir('log', [
          this._file('syslog', 'Jan 1 00:00:01 wizard kernel: System initialized\nJan 1 00:00:02 wizard systemd: Started Terminal Wizard\nJan 1 00:00:03 wizard login: User logged in'),
          this._file('auth.log', 'Jan 1 00:00:01 wizard sshd: Server listening on port 22\nJan 1 00:00:05 wizard sudo: user authenticated'),
        ]),
      ]),
      this._dir('usr', [
        this._dir('bin', []),
        this._dir('local', [
          this._dir('bin', []),
        ]),
      ]),
      this._dir('bin', []),
    ]);
  }

  _dir(name, children = []) {
    return { name, type: 'dir', children };
  }

  _file(name, content = '') {
    return { name, type: 'file', content };
  }

  // Serialize for localStorage
  serialize() {
    return this.root;
  }

  // Resolve a path string to an absolute path
  resolvePath(pathStr) {
    if (!pathStr || pathStr === '') return this.cwd;

    // Handle ~
    let path = pathStr.replace(/^~/, this.homeDir);

    // Handle relative vs absolute
    if (!path.startsWith('/')) {
      path = this.cwd + '/' + path;
    }

    // Normalize: split, handle . and .., rejoin
    const parts = path.split('/').filter(p => p !== '' && p !== '.');
    const resolved = [];
    for (const part of parts) {
      if (part === '..') {
        resolved.pop();
      } else {
        resolved.push(part);
      }
    }

    return '/' + resolved.join('/');
  }

  // Get node at absolute path
  getNode(absPath) {
    if (absPath === '/') return this.root;

    const parts = absPath.split('/').filter(Boolean);
    let current = this.root;

    for (const part of parts) {
      if (!current || current.type !== 'dir') return null;
      const child = current.children.find(c => c.name === part);
      if (!child) return null;
      current = child;
    }
    return current;
  }

  // Get parent directory node and target name from absolute path
  getParentAndName(absPath) {
    if (absPath === '/') return { parent: null, name: '' };
    const parts = absPath.split('/').filter(Boolean);
    const name = parts.pop();
    const parentPath = '/' + parts.join('/');
    const parent = this.getNode(parentPath || '/');
    return { parent, name };
  }

  // List directory contents
  ls(absPath) {
    const node = this.getNode(absPath);
    if (!node) return { error: `ls: cannot access '${absPath}': No such file or directory` };
    if (node.type !== 'dir') return { entries: [node] };
    return { entries: node.children.slice().sort((a, b) => a.name.localeCompare(b.name)) };
  }

  // Change directory
  cd(pathStr) {
    const absPath = this.resolvePath(pathStr);
    const node = this.getNode(absPath);
    if (!node) return { error: `cd: ${pathStr}: No such file or directory` };
    if (node.type !== 'dir') return { error: `cd: ${pathStr}: Not a directory` };
    this.cwd = absPath;
    return { success: true };
  }

  // Create file
  touch(absPath) {
    const existing = this.getNode(absPath);
    if (existing) return { success: true }; // touch existing = no-op

    const { parent, name } = this.getParentAndName(absPath);
    if (!parent || parent.type !== 'dir') {
      return { error: `touch: cannot touch '${absPath}': No such file or directory` };
    }
    parent.children.push(this._file(name, ''));
    return { success: true };
  }

  // Create directory
  mkdir(absPath, recursive = false) {
    if (this.getNode(absPath)) {
      return { error: `mkdir: cannot create directory '${absPath}': File exists` };
    }

    if (recursive) {
      const parts = absPath.split('/').filter(Boolean);
      let current = this.root;
      for (const part of parts) {
        let child = current.children.find(c => c.name === part);
        if (!child) {
          child = this._dir(part);
          current.children.push(child);
        } else if (child.type !== 'dir') {
          return { error: `mkdir: cannot create directory '${absPath}': Not a directory` };
        }
        current = child;
      }
      return { success: true };
    }

    const { parent, name } = this.getParentAndName(absPath);
    if (!parent || parent.type !== 'dir') {
      return { error: `mkdir: cannot create directory '${absPath}': No such file or directory` };
    }
    parent.children.push(this._dir(name));
    return { success: true };
  }

  // Read file
  cat(absPath) {
    const node = this.getNode(absPath);
    if (!node) return { error: `cat: ${absPath}: No such file or directory` };
    if (node.type === 'dir') return { error: `cat: ${absPath}: Is a directory` };
    return { content: node.content };
  }

  // Write/append to file
  writeFile(absPath, content, append = false) {
    let node = this.getNode(absPath);
    if (node) {
      if (node.type === 'dir') return { error: `Cannot write to directory` };
      node.content = append ? node.content + content : content;
      return { success: true };
    }
    // Create new file
    const { parent, name } = this.getParentAndName(absPath);
    if (!parent || parent.type !== 'dir') {
      return { error: `No such file or directory` };
    }
    parent.children.push(this._file(name, content));
    return { success: true };
  }

  // Remove file or directory
  rm(absPath, recursive = false, force = false) {
    if (absPath === '/') return { error: `rm: cannot remove '/': Permission denied` };

    const node = this.getNode(absPath);
    if (!node) {
      if (force) return { success: true };
      return { error: `rm: cannot remove '${absPath}': No such file or directory` };
    }

    if (node.type === 'dir' && !recursive) {
      return { error: `rm: cannot remove '${absPath}': Is a directory` };
    }

    const { parent, name } = this.getParentAndName(absPath);
    if (!parent) return { error: `rm: cannot remove '${absPath}'` };

    parent.children = parent.children.filter(c => c.name !== name);
    return { success: true };
  }

  // Remove empty directory
  rmdir(absPath) {
    const node = this.getNode(absPath);
    if (!node) return { error: `rmdir: failed to remove '${absPath}': No such file or directory` };
    if (node.type !== 'dir') return { error: `rmdir: failed to remove '${absPath}': Not a directory` };
    if (node.children.length > 0) return { error: `rmdir: failed to remove '${absPath}': Directory not empty` };

    const { parent, name } = this.getParentAndName(absPath);
    parent.children = parent.children.filter(c => c.name !== name);
    return { success: true };
  }

  // Copy
  cp(srcPath, destPath, recursive = false) {
    const srcNode = this.getNode(srcPath);
    if (!srcNode) return { error: `cp: cannot stat '${srcPath}': No such file or directory` };
    if (srcNode.type === 'dir' && !recursive) {
      return { error: `cp: -r not specified; omitting directory '${srcPath}'` };
    }

    const clone = JSON.parse(JSON.stringify(srcNode));

    // Check if dest is existing directory
    const destNode = this.getNode(destPath);
    if (destNode && destNode.type === 'dir') {
      clone.name = srcPath.split('/').pop();
      destNode.children.push(clone);
      return { success: true };
    }

    // Dest doesn't exist or is a file - place clone at destPath
    const { parent, name } = this.getParentAndName(destPath);
    if (!parent || parent.type !== 'dir') {
      return { error: `cp: cannot create '${destPath}': No such file or directory` };
    }

    // Remove existing file with same name
    parent.children = parent.children.filter(c => c.name !== name);
    clone.name = name;
    parent.children.push(clone);
    return { success: true };
  }

  // Move
  mv(srcPath, destPath) {
    const srcNode = this.getNode(srcPath);
    if (!srcNode) return { error: `mv: cannot stat '${srcPath}': No such file or directory` };

    const destNode = this.getNode(destPath);
    const clone = JSON.parse(JSON.stringify(srcNode));

    if (destNode && destNode.type === 'dir') {
      clone.name = srcPath.split('/').pop();
      destNode.children.push(clone);
    } else {
      const { parent, name } = this.getParentAndName(destPath);
      if (!parent || parent.type !== 'dir') {
        return { error: `mv: cannot move '${srcPath}' to '${destPath}': No such file or directory` };
      }
      parent.children = parent.children.filter(c => c.name !== name);
      clone.name = name;
      parent.children.push(clone);
    }

    // Remove source
    const { parent: srcParent, name: srcName } = this.getParentAndName(srcPath);
    srcParent.children = srcParent.children.filter(c => c.name !== srcName);

    // Update cwd if we moved a directory we're in
    if (this.cwd.startsWith(srcPath)) {
      const suffix = this.cwd.slice(srcPath.length);
      if (destNode && destNode.type === 'dir') {
        this.cwd = destPath + '/' + srcNode.name + suffix;
      } else {
        this.cwd = destPath + suffix;
      }
    }

    return { success: true };
  }

  // Find files matching criteria
  find(startPath, options = {}) {
    const results = [];
    const startNode = this.getNode(startPath);
    if (!startNode) return { error: `find: '${startPath}': No such file or directory` };

    const walk = (node, currentPath) => {
      const fullPath = currentPath === '/' ? '/' + node.name : currentPath;

      let match = true;
      if (options.name) {
        const pattern = options.name.replace(/\*/g, '.*').replace(/\?/g, '.');
        const regex = new RegExp('^' + pattern + '$');
        match = match && regex.test(node.name);
      }
      if (options.type) {
        if (options.type === 'f') match = match && node.type === 'file';
        if (options.type === 'd') match = match && node.type === 'dir';
      }

      if (match && fullPath !== startPath) results.push(fullPath);

      if (node.type === 'dir') {
        for (const child of node.children) {
          walk(child, fullPath === '/' ? '/' + child.name : fullPath + '/' + child.name);
        }
      }
    };

    // Walk from the startNode
    if (startNode.type === 'dir') {
      // Include the startPath itself
      let match = true;
      if (options.name) {
        const pattern = options.name.replace(/\*/g, '.*').replace(/\?/g, '.');
        const regex = new RegExp('^' + pattern + '$');
        match = match && regex.test(startNode.name);
      }
      if (options.type) {
        if (options.type === 'f') match = false; // start dir is always dir
        if (options.type === 'd') match = true;
      }
      if (match) results.push(startPath);

      for (const child of startNode.children) {
        const childPath = startPath === '/' ? '/' + child.name : startPath + '/' + child.name;
        walk(child, childPath);
      }
    }

    return { results };
  }

  // Get completions for tab
  getCompletions(partialPath) {
    let dirPath, prefix;
    const lastSlash = partialPath.lastIndexOf('/');
    if (lastSlash >= 0) {
      dirPath = this.resolvePath(partialPath.substring(0, lastSlash) || '/');
      prefix = partialPath.substring(lastSlash + 1);
    } else {
      dirPath = this.cwd;
      prefix = partialPath;
    }

    const dirNode = this.getNode(dirPath);
    if (!dirNode || dirNode.type !== 'dir') return [];

    return dirNode.children
      .filter(c => c.name.startsWith(prefix))
      .map(c => ({
        name: c.name + (c.type === 'dir' ? '/' : ''),
        type: c.type,
      }));
  }
}
