// Command implementations

export function createCommands(fs, processTable, terminal) {
  const commands = {};

  // ---- Navigation ----

  commands.cd = (args) => {
    const target = args[0] || '~';
    const result = fs.cd(target);
    if (result.error) return { error: result.error };
    return { output: '' };
  };

  commands.pwd = () => {
    return { output: fs.cwd };
  };

  commands.ls = (args) => {
    const flags = { all: false, long: false };
    const paths = [];

    for (const arg of args) {
      if (arg.startsWith('-')) {
        if (arg.includes('a')) flags.all = true;
        if (arg.includes('l')) flags.long = true;
      } else {
        paths.push(arg);
      }
    }

    if (paths.length === 0) paths.push('.');

    const allOutput = [];
    for (const p of paths) {
      const absPath = fs.resolvePath(p);
      const result = fs.ls(absPath);
      if (result.error) return { error: result.error };

      let entries = result.entries;
      if (!flags.all) {
        entries = entries.filter(e => !e.name.startsWith('.'));
      }

      if (paths.length > 1) {
        allOutput.push({ text: `${p}:`, className: 'info' });
      }

      if (flags.long) {
        for (const entry of entries) {
          const type = entry.type === 'dir' ? 'd' : '-';
          const perms = entry.type === 'dir' ? 'rwxr-xr-x' : 'rw-r--r--';
          const size = entry.type === 'file' ? (entry.content || '').length : 4096;
          const line = `${type}${perms}  1 user user  ${String(size).padStart(6)} Jan  1 00:00 `;
          const className = entry.type === 'dir' ? 'ls-dir' : 'ls-file';
          allOutput.push({
            text: line,
            suffix: entry.name,
            suffixClass: className,
          });
        }
      } else {
        const line = entries.map(e => ({
          text: e.name,
          className: e.type === 'dir' ? 'ls-dir' : 'ls-file',
        }));
        allOutput.push({ inline: line });
      }
    }
    return { structured: allOutput };
  };

  commands.clear = () => {
    terminal.clear();
    return { output: '', silent: true };
  };

  // ---- File Operations ----

  commands.touch = (args) => {
    if (args.length === 0) return { error: 'touch: missing file operand' };
    for (const arg of args) {
      if (arg.startsWith('-')) continue;
      const absPath = fs.resolvePath(arg);
      const result = fs.touch(absPath);
      if (result.error) return { error: result.error };
    }
    return { output: '' };
  };

  commands.mkdir = (args) => {
    if (args.length === 0) return { error: 'mkdir: missing operand' };
    const recursive = args.includes('-p');
    const paths = args.filter(a => !a.startsWith('-'));
    for (const p of paths) {
      const absPath = fs.resolvePath(p);
      const result = fs.mkdir(absPath, recursive);
      if (result.error) return { error: result.error };
    }
    return { output: '' };
  };

  commands.cp = (args) => {
    const recursive = args.includes('-r') || args.includes('-R');
    const paths = args.filter(a => !a.startsWith('-'));
    if (paths.length < 2) return { error: 'cp: missing destination file operand' };
    const dest = paths.pop();
    for (const src of paths) {
      const result = fs.cp(fs.resolvePath(src), fs.resolvePath(dest), recursive);
      if (result.error) return { error: result.error };
    }
    return { output: '' };
  };

  commands.mv = (args) => {
    const paths = args.filter(a => !a.startsWith('-'));
    if (paths.length < 2) return { error: 'mv: missing destination file operand' };
    const dest = paths.pop();
    for (const src of paths) {
      const result = fs.mv(fs.resolvePath(src), fs.resolvePath(dest));
      if (result.error) return { error: result.error };
    }
    return { output: '' };
  };

  commands.rm = (args) => {
    const recursive = args.includes('-r') || args.includes('-R') || args.includes('-rf') || args.includes('-fr');
    const force = args.includes('-f') || args.includes('-rf') || args.includes('-fr');
    const paths = args.filter(a => !a.startsWith('-'));
    if (paths.length === 0 && !force) return { error: 'rm: missing operand' };
    for (const p of paths) {
      const result = fs.rm(fs.resolvePath(p), recursive, force);
      if (result.error) return { error: result.error };
    }
    return { output: '' };
  };

  commands.rmdir = (args) => {
    if (args.length === 0) return { error: 'rmdir: missing operand' };
    const paths = args.filter(a => !a.startsWith('-'));
    for (const p of paths) {
      const result = fs.rmdir(fs.resolvePath(p));
      if (result.error) return { error: result.error };
    }
    return { output: '' };
  };

  commands.cat = (args, stdin) => {
    if (args.length === 0 && stdin !== undefined) {
      return { output: stdin };
    }
    if (args.length === 0) return { error: 'cat: missing file operand' };
    const outputs = [];
    const paths = args.filter(a => !a.startsWith('-'));
    for (const p of paths) {
      const result = fs.cat(fs.resolvePath(p));
      if (result.error) return { error: result.error };
      outputs.push(result.content);
    }
    return { output: outputs.join('\n') };
  };

  commands.echo = (args) => {
    return { output: args.join(' ') };
  };

  // ---- Text Processing ----

  commands.grep = (args, stdin) => {
    const flags = { ignoreCase: false, lineNumbers: false, count: false, recursive: false, invert: false };
    const positional = [];

    for (const arg of args) {
      if (arg.startsWith('-') && !arg.startsWith('--')) {
        if (arg.includes('i')) flags.ignoreCase = true;
        if (arg.includes('n')) flags.lineNumbers = true;
        if (arg.includes('c')) flags.count = true;
        if (arg.includes('r') || arg.includes('R')) flags.recursive = true;
        if (arg.includes('v')) flags.invert = true;
      } else {
        positional.push(arg);
      }
    }

    if (positional.length === 0) return { error: 'grep: missing pattern' };
    const pattern = positional[0];
    let regex;
    try {
      regex = new RegExp(pattern, flags.ignoreCase ? 'i' : '');
    } catch {
      return { error: `grep: invalid regex: ${pattern}` };
    }

    const searchInContent = (content, filename) => {
      const lines = content.split('\n');
      const matches = [];
      for (let i = 0; i < lines.length; i++) {
        const match = regex.test(lines[i]);
        if (match !== flags.invert) {
          let line = '';
          if (filename) line += filename + ':';
          if (flags.lineNumbers) line += (i + 1) + ':';
          line += lines[i];
          matches.push(line);
        }
      }
      return matches;
    };

    // If stdin is available and no file args
    if (positional.length === 1 && stdin !== undefined) {
      const matches = searchInContent(stdin, null);
      if (flags.count) return { output: String(matches.length) };
      return { output: matches.join('\n') };
    }

    const files = positional.slice(1);
    if (files.length === 0) return { error: 'grep: no input files' };

    const allMatches = [];

    const grepFile = (path, displayName) => {
      const node = fs.getNode(path);
      if (!node) return;
      if (node.type === 'dir') {
        if (flags.recursive) {
          for (const child of node.children) {
            grepFile(path + '/' + child.name, (displayName || path) + '/' + child.name);
          }
        }
        return;
      }
      const matches = searchInContent(node.content, files.length > 1 || flags.recursive ? displayName : null);
      allMatches.push(...matches);
    };

    for (const file of files) {
      grepFile(fs.resolvePath(file), file);
    }

    if (flags.count) return { output: String(allMatches.length) };
    if (allMatches.length === 0) return { output: '', exitCode: 1 };
    return { output: allMatches.join('\n') };
  };

  commands.head = (args, stdin) => {
    let n = 10;
    const files = [];
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-n' && args[i + 1]) {
        n = parseInt(args[++i], 10);
      } else if (!args[i].startsWith('-')) {
        files.push(args[i]);
      }
    }

    const headContent = (content) => content.split('\n').slice(0, n).join('\n');

    if (files.length === 0 && stdin !== undefined) {
      return { output: headContent(stdin) };
    }
    if (files.length === 0) return { error: 'head: missing file operand' };

    const outputs = [];
    for (const f of files) {
      const result = fs.cat(fs.resolvePath(f));
      if (result.error) return { error: result.error };
      if (files.length > 1) outputs.push(`==> ${f} <==`);
      outputs.push(headContent(result.content));
    }
    return { output: outputs.join('\n') };
  };

  commands.tail = (args, stdin) => {
    let n = 10;
    const files = [];
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-n' && args[i + 1]) {
        n = parseInt(args[++i], 10);
      } else if (!args[i].startsWith('-')) {
        files.push(args[i]);
      }
    }

    const tailContent = (content) => {
      const lines = content.split('\n');
      return lines.slice(Math.max(0, lines.length - n)).join('\n');
    };

    if (files.length === 0 && stdin !== undefined) {
      return { output: tailContent(stdin) };
    }
    if (files.length === 0) return { error: 'tail: missing file operand' };

    const outputs = [];
    for (const f of files) {
      const result = fs.cat(fs.resolvePath(f));
      if (result.error) return { error: result.error };
      if (files.length > 1) outputs.push(`==> ${f} <==`);
      outputs.push(tailContent(result.content));
    }
    return { output: outputs.join('\n') };
  };

  commands.sort = (args, stdin) => {
    const flags = { reverse: false, numeric: false };
    const files = [];
    for (const arg of args) {
      if (arg === '-r') flags.reverse = true;
      else if (arg === '-n') flags.numeric = true;
      else if (!arg.startsWith('-')) files.push(arg);
    }

    let content;
    if (files.length === 0 && stdin !== undefined) {
      content = stdin;
    } else if (files.length > 0) {
      const result = fs.cat(fs.resolvePath(files[0]));
      if (result.error) return { error: result.error };
      content = result.content;
    } else {
      return { error: 'sort: missing file operand' };
    }

    let lines = content.split('\n');
    if (flags.numeric) {
      lines.sort((a, b) => parseFloat(a) - parseFloat(b));
    } else {
      lines.sort();
    }
    if (flags.reverse) lines.reverse();
    return { output: lines.join('\n') };
  };

  commands.wc = (args, stdin) => {
    const flags = { lines: false, words: false, chars: false };
    const files = [];
    let anyFlag = false;

    for (const arg of args) {
      if (arg.startsWith('-')) {
        if (arg.includes('l')) { flags.lines = true; anyFlag = true; }
        if (arg.includes('w')) { flags.words = true; anyFlag = true; }
        if (arg.includes('c')) { flags.chars = true; anyFlag = true; }
      } else {
        files.push(arg);
      }
    }

    if (!anyFlag) { flags.lines = true; flags.words = true; flags.chars = true; }

    const wcContent = (content, name) => {
      const lines = content.split('\n').length;
      const words = content.split(/\s+/).filter(Boolean).length;
      const chars = content.length;
      const parts = [];
      if (flags.lines) parts.push(String(lines).padStart(6));
      if (flags.words) parts.push(String(words).padStart(6));
      if (flags.chars) parts.push(String(chars).padStart(6));
      if (name) parts.push(' ' + name);
      return parts.join(' ');
    };

    if (files.length === 0 && stdin !== undefined) {
      return { output: wcContent(stdin, null) };
    }
    if (files.length === 0) return { error: 'wc: missing file operand' };

    const outputs = [];
    for (const f of files) {
      const result = fs.cat(fs.resolvePath(f));
      if (result.error) return { error: result.error };
      outputs.push(wcContent(result.content, f));
    }
    return { output: outputs.join('\n') };
  };

  commands.find = (args) => {
    let startPath = '.';
    const options = {};
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-name' && args[i + 1]) {
        options.name = args[++i];
      } else if (args[i] === '-type' && args[i + 1]) {
        options.type = args[++i];
      } else if (!args[i].startsWith('-')) {
        startPath = args[i];
      }
    }

    const absPath = fs.resolvePath(startPath);
    const result = fs.find(absPath, options);
    if (result.error) return { error: result.error };
    return { output: result.results.join('\n') };
  };

  commands.sed = (args, stdin) => {
    // Only supports s/pattern/replacement/flags
    if (args.length === 0) return { error: 'sed: missing script' };

    const script = args[0];
    const match = script.match(/^s(.)(.*?)\1(.*?)\1([gi]*)$/);
    if (!match) return { error: `sed: invalid script: ${script}` };

    const [, , pattern, replacement, sedFlags] = match;
    const regex = new RegExp(pattern, sedFlags.includes('i') ? 'gi' : sedFlags.includes('g') ? 'g' : '');

    const files = args.slice(1).filter(a => !a.startsWith('-'));

    let content;
    if (files.length === 0 && stdin !== undefined) {
      content = stdin;
    } else if (files.length > 0) {
      const result = fs.cat(fs.resolvePath(files[0]));
      if (result.error) return { error: result.error };
      content = result.content;
    } else {
      return { error: 'sed: no input' };
    }

    const output = content.split('\n').map(line => line.replace(regex, replacement)).join('\n');
    return { output };
  };

  // ---- Process Control ----

  commands.ps = (args) => {
    const showAll = args.includes('-e') || args.includes('-A') || args.includes('aux');
    const procs = processTable.ps(showAll);
    const header = `${'PID'.padStart(5)}  ${'USER'.padEnd(8)}  ${'STAT'.padEnd(8)}  COMMAND`;
    const lines = procs.map(p =>
      `${String(p.pid).padStart(5)}  ${p.user.padEnd(8)}  ${p.status.padEnd(8)}  ${p.name}`
    );
    return { output: [header, ...lines].join('\n') };
  };

  commands.kill = (args) => {
    if (args.length === 0) return { error: 'kill: usage: kill [-signal] pid' };

    let signal = 'TERM';
    let pids = [];
    for (const arg of args) {
      if (arg.startsWith('-') && isNaN(arg)) {
        signal = arg.slice(1).toUpperCase();
      } else {
        const pid = parseInt(arg, 10);
        if (isNaN(pid)) return { error: `kill: invalid pid: ${arg}` };
        pids.push(pid);
      }
    }

    const outputs = [];
    for (const pid of pids) {
      const result = processTable.kill(pid, signal);
      if (result.error) return { error: result.error };
      outputs.push(result.message);
    }
    return { output: outputs.join('\n') };
  };

  commands.jobs = () => {
    const jobList = processTable.getJobs();
    if (jobList.length === 0) return { output: '' };
    const lines = jobList.map(j =>
      `[${j.id}]  ${j.status.padEnd(10)}  ${j.name}`
    );
    return { output: lines.join('\n') };
  };

  // ---- Utilities ----

  commands.whoami = () => ({ output: 'user' });

  commands.date = () => ({ output: new Date().toString() });

  commands.history = () => {
    const hist = terminal.getHistory();
    const lines = hist.map((cmd, i) => `  ${String(i + 1).padStart(4)}  ${cmd}`);
    return { output: lines.join('\n') };
  };

  commands.help = () => {
    const lines = [
      'Available commands:',
      '',
      '  Navigation:    cd, pwd, ls, clear',
      '  File ops:      touch, mkdir, cp, mv, rm, rmdir, cat, echo',
      '  Text:          grep, head, tail, sort, wc, find, sed',
      '  Process:       ps, kill, jobs',
      '  Utilities:     help, man, history, whoami, date',
      '',
      'Use "man <command>" for detailed usage.',
      'Use pipes (|), redirects (>, >>), and chains (&&, ||).',
    ];
    return { output: lines.join('\n') };
  };

  commands.man = (args) => {
    if (args.length === 0) return { error: 'What manual page do you want?' };
    const cmd = args[0];
    const manPages = {
      cd: {
        name: 'cd - change directory',
        synopsis: 'cd [directory]',
        description: 'Change the current working directory.\n  cd        Go to home directory\n  cd ~      Go to home directory\n  cd ..     Go up one level\n  cd -      Go to previous directory (not implemented)\n  cd /path  Go to absolute path',
      },
      pwd: {
        name: 'pwd - print working directory',
        synopsis: 'pwd',
        description: 'Print the full path of the current working directory.',
      },
      ls: {
        name: 'ls - list directory contents',
        synopsis: 'ls [-la] [path...]',
        description: 'List files and directories.\n  -a    Show hidden files (starting with .)\n  -l    Long listing format (permissions, size, date)',
      },
      clear: {
        name: 'clear - clear terminal screen',
        synopsis: 'clear',
        description: 'Clear all output from the terminal screen.',
      },
      touch: {
        name: 'touch - create empty file',
        synopsis: 'touch <file...>',
        description: 'Create an empty file, or update timestamp if it exists.',
      },
      mkdir: {
        name: 'mkdir - create directory',
        synopsis: 'mkdir [-p] <directory...>',
        description: 'Create new directories.\n  -p    Create parent directories as needed',
      },
      cp: {
        name: 'cp - copy files',
        synopsis: 'cp [-r] <source...> <dest>',
        description: 'Copy files or directories.\n  -r    Copy directories recursively',
      },
      mv: {
        name: 'mv - move/rename files',
        synopsis: 'mv <source...> <dest>',
        description: 'Move or rename files and directories.',
      },
      rm: {
        name: 'rm - remove files',
        synopsis: 'rm [-rf] <file...>',
        description: 'Remove files or directories.\n  -r    Remove directories recursively\n  -f    Force removal without errors',
      },
      rmdir: {
        name: 'rmdir - remove empty directory',
        synopsis: 'rmdir <directory...>',
        description: 'Remove empty directories only.',
      },
      cat: {
        name: 'cat - concatenate and display files',
        synopsis: 'cat <file...>',
        description: 'Read and display file contents. Multiple files are concatenated.',
      },
      echo: {
        name: 'echo - display text',
        synopsis: 'echo [text...]',
        description: 'Display text to the terminal. Often used with redirects:\n  echo "hello" > file.txt\n  echo "more" >> file.txt',
      },
      grep: {
        name: 'grep - search text patterns',
        synopsis: 'grep [-incvr] <pattern> [file...]',
        description: 'Search for lines matching a pattern.\n  -i    Case-insensitive\n  -n    Show line numbers\n  -c    Count matches only\n  -v    Invert match\n  -r    Recursive search',
      },
      head: {
        name: 'head - display first lines',
        synopsis: 'head [-n count] [file...]',
        description: 'Show the first N lines of a file (default 10).',
      },
      tail: {
        name: 'tail - display last lines',
        synopsis: 'tail [-n count] [file...]',
        description: 'Show the last N lines of a file (default 10).',
      },
      sort: {
        name: 'sort - sort lines',
        synopsis: 'sort [-rn] [file]',
        description: 'Sort lines of text.\n  -r    Reverse order\n  -n    Numeric sort',
      },
      wc: {
        name: 'wc - word count',
        synopsis: 'wc [-lwc] [file...]',
        description: 'Count lines, words, and characters.\n  -l    Lines only\n  -w    Words only\n  -c    Characters only',
      },
      find: {
        name: 'find - search for files',
        synopsis: 'find [path] [-name pattern] [-type f|d]',
        description: 'Search for files in a directory tree.\n  -name   Match filename pattern (supports * and ?)\n  -type f Files only\n  -type d Directories only',
      },
      sed: {
        name: 'sed - stream editor',
        synopsis: 'sed "s/pattern/replacement/flags" [file]',
        description: 'Transform text using substitution.\n  s/old/new/     Replace first match per line\n  s/old/new/g    Replace all matches per line\n  s/old/new/i    Case-insensitive',
      },
      ps: {
        name: 'ps - process status',
        synopsis: 'ps [-e]',
        description: 'List running processes.\n  -e    Show all processes (not just user)',
      },
      kill: {
        name: 'kill - terminate process',
        synopsis: 'kill [-signal] <pid>',
        description: 'Send a signal to a process.\n  kill 123       Terminate process 123\n  kill -STOP 123 Stop (pause) process\n  kill -CONT 123 Continue stopped process',
      },
      jobs: {
        name: 'jobs - list background jobs',
        synopsis: 'jobs',
        description: 'List all background and stopped jobs.',
      },
    };

    const page = manPages[cmd];
    if (!page) return { error: `No manual entry for ${cmd}` };

    const lines = [
      `NAME`,
      `    ${page.name}`,
      ``,
      `SYNOPSIS`,
      `    ${page.synopsis}`,
      ``,
      `DESCRIPTION`,
      ...page.description.split('\n').map(l => `    ${l}`),
    ];
    return { output: lines.join('\n') };
  };

  return commands;
}
