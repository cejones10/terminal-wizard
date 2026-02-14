// All lesson content - 7 modules

export const LESSONS = [
  // ====== MODULE 1: What is the Terminal? ======
  {
    id: 'intro',
    title: 'What is the Terminal?',
    description: 'CLI vs GUI, shell vs terminal, and why developers use the command line.',
    xpReward: 30,
    steps: [
      {
        type: 'text',
        title: 'Welcome to the Terminal',
        content: `
          <p>The <strong>terminal</strong> (also called the command line or console) is a text-based interface for communicating with your computer.</p>
          <p>Instead of clicking buttons and icons in a graphical interface (GUI), you type commands as text and the computer responds with text output.</p>
          <p>Think of it as having a conversation with your computer — you type an instruction, press Enter, and the computer executes it.</p>
        `,
      },
      {
        type: 'text',
        title: 'CLI vs GUI',
        content: `
          <p><strong>GUI</strong> (Graphical User Interface): What you normally use — windows, menus, icons, mouse clicks. Examples: File Explorer, web browsers.</p>
          <p><strong>CLI</strong> (Command Line Interface): Text-only. You type commands, the computer responds with text. Examples: Terminal, Command Prompt.</p>
          <p>Both achieve the same goals, but CLI is often:</p>
          <p>• <strong>Faster</strong> — one command can do what takes many clicks</p>
          <p>• <strong>More powerful</strong> — combine commands in ways GUIs can't</p>
          <p>• <strong>Automatable</strong> — save commands as scripts to repeat later</p>
          <p>• <strong>Universal</strong> — works on servers without screens</p>
        `,
      },
      {
        type: 'text',
        title: 'Shell vs Terminal',
        content: `
          <p>These terms are often used interchangeably, but they're different:</p>
          <p><strong>Terminal</strong>: The window/application that displays text. It's the "screen" you type into. Think of it as the TV set.</p>
          <p><strong>Shell</strong>: The program that interprets your commands. It's the "brain" that understands what you type. Think of it as the TV channel.</p>
          <p>Common shells:</p>
          <p>• <code>bash</code> — The most common shell on Linux/Mac</p>
          <p>• <code>zsh</code> — Default on modern macOS</p>
          <p>• <code>PowerShell</code> — Microsoft's modern shell</p>
          <p>• <code>cmd.exe</code> — Windows Command Prompt (legacy)</p>
        `,
      },
      {
        type: 'quiz',
        title: 'Quick Check',
        question: 'What is the difference between a terminal and a shell?',
        options: [
          'They are exactly the same thing',
          'The terminal is the window; the shell interprets commands',
          'The shell is the window; the terminal interprets commands',
          'Terminals are for Linux; shells are for Windows',
        ],
        correctIndex: 1,
      },
      {
        type: 'text',
        title: 'Why Learn the Terminal?',
        content: `
          <p>Almost every developer uses the terminal daily. Here's why:</p>
          <p>• <strong>Programming tools</strong> — Git, npm, pip, Docker all use the CLI</p>
          <p>• <strong>Server management</strong> — Most servers have no GUI at all</p>
          <p>• <strong>Automation</strong> — Scripts let you automate repetitive tasks</p>
          <p>• <strong>Speed</strong> — Experienced users work much faster in the terminal</p>
          <p>• <strong>Problem solving</strong> — When GUIs break, the terminal still works</p>
          <p>Ready to start your journey? Let's go!</p>
        `,
      },
      {
        type: 'quiz',
        title: 'Knowledge Check',
        question: 'Which of these is NOT a common reason to learn the terminal?',
        options: [
          'Most programming tools require it',
          'It makes your computer run faster',
          'Servers often have no GUI',
          'You can automate repetitive tasks',
        ],
        correctIndex: 1,
      },
    ],
  },

  // ====== MODULE 2: Getting Started on Windows ======
  {
    id: 'windows-setup',
    title: 'Getting Started on Windows',
    description: 'CMD, PowerShell, Git Bash, WSL — choosing your shell environment.',
    xpReward: 40,
    steps: [
      {
        type: 'text',
        title: 'Terminal Options on Windows',
        content: `
          <p>Windows has several terminal environments:</p>
          <p><strong>Command Prompt (cmd.exe)</strong> — The original Windows CLI. Limited and uses different commands than Linux/Mac. Still useful for basic tasks.</p>
          <p><strong>PowerShell</strong> — Microsoft's modern shell. More powerful than CMD, with its own syntax. Good for Windows administration.</p>
          <p><strong>Git Bash</strong> — Comes with Git for Windows. Gives you a bash shell with Linux-style commands. Great for development.</p>
          <p><strong>WSL (Windows Subsystem for Linux)</strong> — Runs a real Linux environment inside Windows. The most complete solution.</p>
        `,
      },
      {
        type: 'text',
        title: 'Which Should You Use?',
        content: `
          <p>For learning universal terminal skills, we recommend:</p>
          <p>1. <strong>Git Bash</strong> — Easy to install, works right away, most commands match Linux/Mac</p>
          <p>2. <strong>WSL</strong> — For a full Linux experience on Windows</p>
          <p>This tutorial teaches <strong>bash-style commands</strong> that work in Git Bash, WSL, Linux, and macOS. These are the industry standard.</p>
          <p>The terminal simulator on this page works exactly like bash, so you can practice everything here!</p>
        `,
      },
      {
        type: 'quiz',
        title: 'Quick Check',
        question: 'Which Windows terminal option provides bash-style commands without a full Linux installation?',
        options: [
          'Command Prompt (cmd.exe)',
          'PowerShell',
          'Git Bash',
          'Notepad',
        ],
        correctIndex: 2,
      },
      {
        type: 'demo',
        title: 'Your First Command',
        content: `
          <p>Let's try your first command! The <code>echo</code> command simply prints text back to the screen.</p>
          <p>Type the following command in the terminal below:</p>
        `,
        command: 'echo Hello, World!',
        expectedOutput: 'Hello, World!',
      },
      {
        type: 'challenge',
        title: 'Try It Yourself',
        content: '<p>Now you try! Use <code>echo</code> to print your own message.</p>',
        prompt: 'Type: echo followed by any message, then press Enter.',
        validate: (state) => {
          return state.lastCommand.startsWith('echo ');
        },
        hint: 'Type "echo" followed by a space and any text, then press Enter.',
      },
      {
        type: 'text',
        title: 'Command Structure',
        content: `
          <p>Every command follows this basic pattern:</p>
          <pre>command [options] [arguments]</pre>
          <p>• <strong>command</strong> — The program to run (e.g., <code>echo</code>, <code>ls</code>, <code>cd</code>)</p>
          <p>• <strong>options</strong> — Modify behavior, usually start with <code>-</code> (e.g., <code>-l</code>, <code>-a</code>)</p>
          <p>• <strong>arguments</strong> — What to act on (e.g., filenames, text)</p>
          <p>Example: <code>ls -l /home</code></p>
          <p>• Command: <code>ls</code> (list files)</p>
          <p>• Option: <code>-l</code> (long format)</p>
          <p>• Argument: <code>/home</code> (which directory)</p>
        `,
      },
    ],
  },

  // ====== MODULE 3: Navigation ======
  {
    id: 'navigation',
    title: 'Navigation',
    description: 'Learn pwd, ls, cd, and how paths work — absolute, relative, and shortcuts.',
    xpReward: 60,
    steps: [
      {
        type: 'text',
        title: 'Where Am I?',
        content: `
          <p>When you open a terminal, you're always "in" a directory — your <strong>working directory</strong>.</p>
          <p>Think of it like being in a room in a building. You can see what's in the room, go to other rooms, or go up a level.</p>
          <p>The <code>pwd</code> command (<strong>p</strong>rint <strong>w</strong>orking <strong>d</strong>irectory) shows you where you are.</p>
        `,
      },
      {
        type: 'challenge',
        title: 'Find Your Location',
        content: '<p>Use <code>pwd</code> to see your current directory.</p>',
        prompt: 'Type: pwd',
        validate: (state) => state.lastCommand.trim() === 'pwd',
        hint: 'Type exactly: pwd',
      },
      {
        type: 'text',
        title: 'Listing Files',
        content: `
          <p>The <code>ls</code> command (<strong>l</strong>i<strong>s</strong>t) shows the files and folders in a directory.</p>
          <p>By itself, <code>ls</code> shows the current directory. You can also give it a path: <code>ls /home</code></p>
          <p>Useful options:</p>
          <p>• <code>ls -l</code> — Long format (permissions, size, date)</p>
          <p>• <code>ls -a</code> — Show hidden files (starting with .)</p>
          <p>• <code>ls -la</code> — Both at once</p>
        `,
      },
      {
        type: 'challenge',
        title: 'List Your Files',
        content: '<p>Use <code>ls</code> to see what files are in your current directory.</p>',
        prompt: 'Type: ls',
        validate: (state) => state.lastCommand.trim().startsWith('ls'),
        hint: 'Type: ls',
      },
      {
        type: 'challenge',
        title: 'Long Listing',
        content: '<p>Now try <code>ls -la</code> to see all files including hidden ones, in detailed format.</p>',
        prompt: 'Type: ls -la',
        validate: (state) => {
          const cmd = state.lastCommand.trim();
          return cmd.includes('ls') && cmd.includes('-') && (cmd.includes('a') && cmd.includes('l'));
        },
        hint: 'Type: ls -la',
      },
      {
        type: 'text',
        title: 'Changing Directories',
        content: `
          <p>The <code>cd</code> command (<strong>c</strong>hange <strong>d</strong>irectory) moves you to a different directory.</p>
          <p>Special shortcuts:</p>
          <p>• <code>cd</code> or <code>cd ~</code> — Go to your home directory</p>
          <p>• <code>cd ..</code> — Go up one level (parent directory)</p>
          <p>• <code>cd .</code> — Stay in current directory (not useful alone)</p>
          <p>• <code>.</code> means "current directory", <code>..</code> means "parent directory"</p>
        `,
      },
      {
        type: 'challenge',
        title: 'Navigate Down',
        content: '<p>Move into the <code>documents</code> directory.</p>',
        prompt: 'Type: cd documents',
        validate: (state) => state.cwd.endsWith('/documents'),
        hint: 'Type: cd documents',
      },
      {
        type: 'challenge',
        title: 'Look Around',
        content: '<p>List the files in your new location.</p>',
        prompt: 'Type: ls',
        validate: (state) => state.lastCommand.trim().startsWith('ls'),
        hint: 'Type: ls',
      },
      {
        type: 'challenge',
        title: 'Navigate Up',
        content: '<p>Go back up to the parent directory using <code>cd ..</code></p>',
        prompt: 'Type: cd ..',
        validate: (state) => state.cwd === '/home/user',
        hint: 'Type: cd ..',
      },
      {
        type: 'text',
        title: 'Absolute vs Relative Paths',
        content: `
          <p><strong>Absolute path</strong>: Starts from the root <code>/</code> — the full address.</p>
          <p>Example: <code>/home/user/documents/readme.txt</code></p>
          <p><strong>Relative path</strong>: Starts from your current location.</p>
          <p>Example: If you're in <code>/home/user</code>, then <code>documents/readme.txt</code> is the same as the absolute path above.</p>
          <p>Use absolute paths when you need to be precise. Use relative paths for convenience.</p>
        `,
      },
      {
        type: 'challenge',
        title: 'Absolute Path Navigation',
        content: '<p>Navigate to <code>/var/log</code> using an absolute path.</p>',
        prompt: 'Type: cd /var/log',
        validate: (state) => state.cwd === '/var/log',
        hint: 'Type: cd /var/log',
      },
      {
        type: 'challenge',
        title: 'Go Home',
        content: '<p>Return to your home directory. You can use <code>cd</code>, <code>cd ~</code>, or <code>cd /home/user</code>.</p>',
        prompt: 'Navigate to your home directory.',
        validate: (state) => state.cwd === '/home/user',
        hint: 'Type: cd ~ (or just cd)',
      },
      {
        type: 'quiz',
        title: 'Path Quiz',
        question: 'If you are in /home/user, what does "cd ../..\" take you?',
        options: [
          '/home/user (nowhere)',
          '/home',
          '/ (root)',
          'An error',
        ],
        correctIndex: 2,
      },
    ],
  },

  // ====== MODULE 4: File Manipulation ======
  {
    id: 'file-ops',
    title: 'File Manipulation',
    description: 'Create, copy, move, rename, and delete files and directories.',
    xpReward: 70,
    steps: [
      {
        type: 'text',
        title: 'Creating Files and Directories',
        content: `
          <p><code>touch filename</code> — Creates an empty file (or updates its timestamp if it exists)</p>
          <p><code>mkdir dirname</code> — Creates a new directory</p>
          <p><code>mkdir -p path/to/nested</code> — Creates nested directories in one go</p>
          <p>Let's practice creating files and directories!</p>
        `,
      },
      {
        type: 'challenge',
        title: 'Create a File',
        content: '<p>Create a new file called <code>hello.txt</code> using <code>touch</code>.</p>',
        prompt: 'Type: touch hello.txt',
        validate: (state) => {
          const node = state.fs.getNode(state.fs.resolvePath('hello.txt'));
          return node !== null && node.type === 'file';
        },
        hint: 'Type: touch hello.txt',
      },
      {
        type: 'challenge',
        title: 'Create a Directory',
        content: '<p>Create a new directory called <code>myproject</code>.</p>',
        prompt: 'Type: mkdir myproject',
        validate: (state) => {
          const node = state.fs.getNode(state.fs.resolvePath('myproject'));
          return node !== null && node.type === 'dir';
        },
        hint: 'Type: mkdir myproject',
      },
      {
        type: 'challenge',
        title: 'Nested Directories',
        content: '<p>Create nested directories <code>myproject/src/components</code> in one command.</p>',
        prompt: 'Type: mkdir -p myproject/src/components',
        validate: (state) => {
          const node = state.fs.getNode(state.fs.resolvePath('myproject/src/components'));
          return node !== null && node.type === 'dir';
        },
        hint: 'Use mkdir -p to create the full path at once.',
      },
      {
        type: 'text',
        title: 'Writing to Files',
        content: `
          <p>You can write text to files using <code>echo</code> with redirection:</p>
          <p><code>echo "text" > file.txt</code> — Write (overwrite) to a file</p>
          <p><code>echo "more" >> file.txt</code> — Append to a file</p>
          <p><code>cat file.txt</code> — Display file contents</p>
          <p>The <code>></code> operator creates or overwrites the file. The <code>>></code> operator adds to the end.</p>
        `,
      },
      {
        type: 'challenge',
        title: 'Write to a File',
        content: '<p>Write "Hello World" to <code>hello.txt</code> using echo and redirection.</p>',
        prompt: 'Type: echo Hello World > hello.txt',
        validate: (state) => {
          const node = state.fs.getNode(state.fs.resolvePath('hello.txt'));
          return node && node.content && node.content.trim().length > 0;
        },
        hint: 'Type: echo Hello World > hello.txt',
      },
      {
        type: 'challenge',
        title: 'Read a File',
        content: '<p>Use <code>cat</code> to display the contents of <code>hello.txt</code>.</p>',
        prompt: 'Type: cat hello.txt',
        validate: (state) => state.lastCommand.includes('cat') && state.lastCommand.includes('hello.txt'),
        hint: 'Type: cat hello.txt',
      },
      {
        type: 'text',
        title: 'Copying and Moving',
        content: `
          <p><code>cp source dest</code> — Copy a file</p>
          <p><code>cp -r source dest</code> — Copy a directory recursively</p>
          <p><code>mv source dest</code> — Move or rename a file/directory</p>
          <p>If the destination is a directory, the file goes inside it. If it's a new name, the file is renamed.</p>
        `,
      },
      {
        type: 'challenge',
        title: 'Copy a File',
        content: '<p>Copy <code>hello.txt</code> to <code>hello_backup.txt</code>.</p>',
        prompt: 'Type: cp hello.txt hello_backup.txt',
        validate: (state) => {
          const node = state.fs.getNode(state.fs.resolvePath('hello_backup.txt'));
          return node !== null && node.type === 'file';
        },
        hint: 'Type: cp hello.txt hello_backup.txt',
      },
      {
        type: 'challenge',
        title: 'Move a File',
        content: '<p>Move <code>hello_backup.txt</code> into the <code>myproject</code> directory.</p>',
        prompt: 'Type: mv hello_backup.txt myproject/',
        validate: (state) => {
          const node = state.fs.getNode(state.fs.resolvePath('myproject/hello_backup.txt'));
          return node !== null;
        },
        hint: 'Type: mv hello_backup.txt myproject/',
      },
      {
        type: 'text',
        title: 'Removing Files and Directories',
        content: `
          <p><code>rm file</code> — Remove a file (permanent! no recycle bin)</p>
          <p><code>rm -r directory</code> — Remove a directory and all its contents</p>
          <p><code>rm -rf directory</code> — Force remove without confirmation</p>
          <p><code>rmdir directory</code> — Remove an empty directory only</p>
          <p><strong>Warning:</strong> <code>rm</code> is permanent. There is no undo! Always double-check before deleting.</p>
        `,
      },
      {
        type: 'challenge',
        title: 'Remove a File',
        content: '<p>Remove <code>hello.txt</code>.</p>',
        prompt: 'Type: rm hello.txt',
        validate: (state) => {
          const node = state.fs.getNode(state.fs.resolvePath('hello.txt'));
          return node === null;
        },
        hint: 'Type: rm hello.txt',
      },
      {
        type: 'challenge',
        title: 'Clean Up',
        content: '<p>Remove the <code>myproject</code> directory and everything inside it.</p>',
        prompt: 'Type: rm -r myproject',
        validate: (state) => {
          const node = state.fs.getNode(state.fs.resolvePath('myproject'));
          return node === null;
        },
        hint: 'Use rm -r to recursively remove a directory.',
      },
      {
        type: 'quiz',
        title: 'File Operations Quiz',
        question: 'What is the difference between > and >> when redirecting output?',
        options: [
          '> appends, >> overwrites',
          '> overwrites, >> appends',
          'They are the same',
          '>> is for errors only',
        ],
        correctIndex: 1,
      },
    ],
  },

  // ====== MODULE 5: Text Processing ======
  {
    id: 'text-processing',
    title: 'Text Processing',
    description: 'Search, filter, sort, and transform text with grep, head, tail, sort, wc, and sed.',
    xpReward: 80,
    steps: [
      {
        type: 'text',
        title: 'Text Processing Power',
        content: `
          <p>One of the terminal's greatest strengths is processing text. Unix was built around the idea that <strong>everything is text</strong>.</p>
          <p>You can:</p>
          <p>• Search for patterns with <code>grep</code></p>
          <p>• View parts of files with <code>head</code> and <code>tail</code></p>
          <p>• Sort data with <code>sort</code></p>
          <p>• Count with <code>wc</code></p>
          <p>• Find files with <code>find</code></p>
          <p>• Transform text with <code>sed</code></p>
        `,
      },
      {
        type: 'text',
        title: 'grep - Search Text',
        content: `
          <p><code>grep</code> searches for patterns in files or input.</p>
          <p><code>grep pattern file</code> — Find lines containing "pattern"</p>
          <p>Useful flags:</p>
          <p>• <code>-i</code> — Case-insensitive search</p>
          <p>• <code>-n</code> — Show line numbers</p>
          <p>• <code>-c</code> — Count matches only</p>
          <p>• <code>-r</code> — Search recursively in directories</p>
          <p>• <code>-v</code> — Invert (show lines that DON'T match)</p>
        `,
      },
      {
        type: 'challenge',
        title: 'Search with grep',
        content: '<p>Use <code>grep</code> to find lines containing "Terminal" in <code>documents/readme.txt</code>.</p>',
        prompt: 'Type: grep Terminal documents/readme.txt',
        validate: (state) => {
          const cmd = state.lastCommand.trim();
          return cmd.startsWith('grep') && cmd.includes('documents/readme.txt');
        },
        hint: 'Type: grep Terminal documents/readme.txt',
      },
      {
        type: 'challenge',
        title: 'Case-insensitive Search',
        content: '<p>Search for "terminal" (case-insensitive) with line numbers in <code>documents/readme.txt</code>.</p>',
        prompt: 'Type: grep -in terminal documents/readme.txt',
        validate: (state) => {
          const cmd = state.lastCommand.trim();
          return cmd.startsWith('grep') && cmd.includes('-') && (cmd.includes('i') || cmd.includes('n'));
        },
        hint: 'Type: grep -in terminal documents/readme.txt',
      },
      {
        type: 'text',
        title: 'head and tail',
        content: `
          <p><code>head</code> shows the first lines of a file. <code>tail</code> shows the last lines.</p>
          <p><code>head -n 5 file.txt</code> — First 5 lines</p>
          <p><code>tail -n 3 file.txt</code> — Last 3 lines</p>
          <p>By default, both show 10 lines.</p>
        `,
      },
      {
        type: 'challenge',
        title: 'View File Start',
        content: '<p>View the first 2 lines of <code>documents/todo.txt</code>.</p>',
        prompt: 'Type: head -n 2 documents/todo.txt',
        validate: (state) => {
          const cmd = state.lastCommand.trim();
          return cmd.startsWith('head') && cmd.includes('todo.txt');
        },
        hint: 'Type: head -n 2 documents/todo.txt',
      },
      {
        type: 'text',
        title: 'sort and wc',
        content: `
          <p><code>sort</code> sorts lines alphabetically (or numerically with <code>-n</code>).</p>
          <p><code>sort -r</code> — Reverse order</p>
          <p><code>wc</code> (<strong>w</strong>ord <strong>c</strong>ount) counts lines, words, and characters.</p>
          <p><code>wc -l</code> — Lines only</p>
          <p><code>wc -w</code> — Words only</p>
        `,
      },
      {
        type: 'challenge',
        title: 'Count Lines',
        content: '<p>Count the number of lines in <code>documents/todo.txt</code>.</p>',
        prompt: 'Type: wc -l documents/todo.txt',
        validate: (state) => {
          const cmd = state.lastCommand.trim();
          return cmd.startsWith('wc') && cmd.includes('todo.txt');
        },
        hint: 'Type: wc -l documents/todo.txt',
      },
      {
        type: 'challenge',
        title: 'Sort File',
        content: '<p>Display <code>documents/projects/python-app/requirements.txt</code> sorted alphabetically.</p>',
        prompt: 'Type: sort documents/projects/python-app/requirements.txt',
        validate: (state) => state.lastCommand.trim().startsWith('sort') && state.lastCommand.includes('requirements.txt'),
        hint: 'Type: sort documents/projects/python-app/requirements.txt',
      },
      {
        type: 'text',
        title: 'find - Locate Files',
        content: `
          <p><code>find</code> searches for files by name or type in a directory tree.</p>
          <p><code>find . -name "*.txt"</code> — Find all .txt files from current directory</p>
          <p><code>find . -type d</code> — Find directories only</p>
          <p><code>find . -type f</code> — Find files only</p>
        `,
      },
      {
        type: 'challenge',
        title: 'Find Text Files',
        content: '<p>Find all <code>.txt</code> files starting from the current directory.</p>',
        prompt: 'Type: find . -name "*.txt"',
        validate: (state) => state.lastCommand.includes('find') && state.lastCommand.includes('.txt'),
        hint: 'Type: find . -name "*.txt"',
      },
      {
        type: 'text',
        title: 'sed - Stream Editor',
        content: `
          <p><code>sed</code> transforms text using patterns. The most common use is search-and-replace:</p>
          <p><code>sed "s/old/new/" file</code> — Replace first "old" with "new" on each line</p>
          <p><code>sed "s/old/new/g" file</code> — Replace ALL occurrences on each line</p>
          <p>The <code>g</code> flag means "global" (all matches, not just the first per line).</p>
        `,
      },
      {
        type: 'challenge',
        title: 'Text Replacement',
        content: '<p>Use <code>sed</code> to replace "Terminal" with "Console" in <code>documents/readme.txt</code>.</p>',
        prompt: 'Type: sed "s/Terminal/Console/" documents/readme.txt',
        validate: (state) => state.lastCommand.includes('sed') && state.lastCommand.includes('documents/readme.txt'),
        hint: 'Type: sed "s/Terminal/Console/" documents/readme.txt',
      },
      {
        type: 'quiz',
        title: 'Text Processing Quiz',
        question: 'What does grep -c "error" log.txt do?',
        options: [
          'Shows colored output of matches',
          'Counts the number of lines containing "error"',
          'Creates a file called error',
          'Copies matching lines to the clipboard',
        ],
        correctIndex: 1,
      },
    ],
  },

  // ====== MODULE 6: Process Control ======
  {
    id: 'process-control',
    title: 'Process Control',
    description: 'View and manage running processes with ps, kill, and keyboard shortcuts.',
    xpReward: 60,
    steps: [
      {
        type: 'text',
        title: 'What Are Processes?',
        content: `
          <p>Every running program is a <strong>process</strong>. When you run a command, the shell creates a process to execute it.</p>
          <p>Processes have:</p>
          <p>• <strong>PID</strong> — Process ID (unique number)</p>
          <p>• <strong>User</strong> — Who started it</p>
          <p>• <strong>Status</strong> — Running, stopped, etc.</p>
          <p>• <strong>Command</strong> — The program name</p>
          <p>You can view, stop, and manage processes from the terminal.</p>
        `,
      },
      {
        type: 'challenge',
        title: 'View Processes',
        content: '<p>Use <code>ps</code> to see your running processes.</p>',
        prompt: 'Type: ps',
        validate: (state) => state.lastCommand.trim().startsWith('ps'),
        hint: 'Type: ps',
      },
      {
        type: 'challenge',
        title: 'All Processes',
        content: '<p>Use <code>ps -e</code> to see ALL processes (including system processes).</p>',
        prompt: 'Type: ps -e',
        validate: (state) => {
          const cmd = state.lastCommand.trim();
          return cmd.startsWith('ps') && (cmd.includes('-e') || cmd.includes('-A') || cmd.includes('aux'));
        },
        hint: 'Type: ps -e',
      },
      {
        type: 'text',
        title: 'Killing Processes',
        content: `
          <p>The <code>kill</code> command sends signals to processes:</p>
          <p><code>kill PID</code> — Politely ask a process to stop (SIGTERM)</p>
          <p><code>kill -9 PID</code> — Force kill (SIGKILL, for unresponsive processes)</p>
          <p><code>kill -STOP PID</code> — Pause a process</p>
          <p><code>kill -CONT PID</code> — Resume a paused process</p>
          <p>In a real terminal, <code>Ctrl+C</code> sends SIGINT to the current running command.</p>
        `,
      },
      {
        type: 'challenge',
        title: 'Stop a Process',
        content: '<p>The <code>vim</code> process (PID 305) is stopped. Terminate it with <code>kill</code>.</p>',
        prompt: 'Type: kill 305',
        validate: (state) => state.lastCommand.includes('kill') && state.lastCommand.includes('305'),
        hint: 'Type: kill 305',
      },
      {
        type: 'text',
        title: 'Background Jobs',
        content: `
          <p>In a real terminal, you can:</p>
          <p>• <code>Ctrl+Z</code> — Suspend the current command (move to background)</p>
          <p>• <code>bg</code> — Resume a suspended job in the background</p>
          <p>• <code>fg</code> — Bring a background job to the foreground</p>
          <p>• <code>command &</code> — Start a command in the background</p>
          <p>The <code>jobs</code> command shows all background/suspended jobs.</p>
        `,
      },
      {
        type: 'challenge',
        title: 'View Jobs',
        content: '<p>Use <code>jobs</code> to see background/stopped jobs.</p>',
        prompt: 'Type: jobs',
        validate: (state) => state.lastCommand.trim() === 'jobs',
        hint: 'Type: jobs',
      },
      {
        type: 'quiz',
        title: 'Process Quiz',
        question: 'What does Ctrl+C do in a terminal?',
        options: [
          'Copies selected text',
          'Closes the terminal window',
          'Sends SIGINT to interrupt the current process',
          'Clears the screen',
        ],
        correctIndex: 2,
      },
    ],
  },

  // ====== MODULE 7: Composition ======
  {
    id: 'composition',
    title: 'Composition',
    description: 'Combine commands with pipes, redirects, and chaining to build powerful one-liners.',
    xpReward: 100,
    steps: [
      {
        type: 'text',
        title: 'The Unix Philosophy',
        content: `
          <p>Unix tools follow a simple philosophy: <strong>Do one thing well, and work together.</strong></p>
          <p>Each command is like a Lego brick — simple on its own, but powerful when combined.</p>
          <p>We combine commands using:</p>
          <p>• <strong>Pipes</strong> (<code>|</code>) — Feed output of one command into another</p>
          <p>• <strong>Redirects</strong> (<code>></code>, <code>>></code>, <code><</code>) — Send output to/from files</p>
          <p>• <strong>Chaining</strong> (<code>&&</code>, <code>||</code>, <code>;</code>) — Run commands in sequence</p>
        `,
      },
      {
        type: 'text',
        title: 'Pipes',
        content: `
          <p>The pipe <code>|</code> takes the output of one command and feeds it as input to the next.</p>
          <p><code>command1 | command2 | command3</code></p>
          <p>Data flows left to right, like an assembly line.</p>
          <p>Examples:</p>
          <p><code>ls | sort</code> — List files, then sort them</p>
          <p><code>cat file.txt | grep "error"</code> — Search file for "error"</p>
          <p><code>ls | wc -l</code> — Count how many files exist</p>
        `,
      },
      {
        type: 'challenge',
        title: 'Your First Pipe',
        content: '<p>List the files in the current directory and pipe the result to <code>sort</code>.</p>',
        prompt: 'Type: ls | sort',
        validate: (state) => state.lastCommand.includes('|') && state.lastCommand.includes('ls'),
        hint: 'Type: ls | sort',
      },
      {
        type: 'challenge',
        title: 'Count Files',
        content: '<p>Count how many items are in the current directory using <code>ls</code> and <code>wc -l</code>.</p>',
        prompt: 'Type: ls | wc -l',
        validate: (state) => state.lastCommand.includes('|') && state.lastCommand.includes('wc'),
        hint: 'Type: ls | wc -l',
      },
      {
        type: 'challenge',
        title: 'Filter + Count',
        content: '<p>Find all <code>.txt</code> files in <code>documents/</code> and count them. Use <code>find</code>, pipe to <code>wc -l</code>.</p>',
        prompt: 'Type: find documents -name "*.txt" | wc -l',
        validate: (state) => {
          const cmd = state.lastCommand;
          return cmd.includes('find') && cmd.includes('|') && cmd.includes('wc');
        },
        hint: 'Type: find documents -name "*.txt" | wc -l',
      },
      {
        type: 'text',
        title: 'Output Redirection',
        content: `
          <p><code>></code> sends output to a file (overwriting it).</p>
          <p><code>>></code> appends output to a file.</p>
          <p><code><</code> reads input from a file.</p>
          <p>Examples:</p>
          <p><code>echo "hello" > greeting.txt</code> — Write to file</p>
          <p><code>ls > filelist.txt</code> — Save file listing</p>
          <p><code>grep error log.txt >> errors.txt</code> — Append matches</p>
        `,
      },
      {
        type: 'challenge',
        title: 'Save Output',
        content: '<p>Save a sorted listing of your files to <code>sorted_files.txt</code>.</p>',
        prompt: 'Type: ls | sort > sorted_files.txt',
        validate: (state) => {
          const node = state.fs.getNode(state.fs.resolvePath('sorted_files.txt'));
          return node !== null && node.content.trim().length > 0;
        },
        hint: 'Combine a pipe and redirect: ls | sort > sorted_files.txt',
      },
      {
        type: 'text',
        title: 'Command Chaining',
        content: `
          <p><code>&&</code> — Run next command only if previous <strong>succeeded</strong></p>
          <p><code>||</code> — Run next command only if previous <strong>failed</strong></p>
          <p><code>;</code> — Run next command regardless</p>
          <p>Examples:</p>
          <p><code>mkdir newdir && cd newdir</code> — Create dir, then enter it (only if created)</p>
          <p><code>rm file.txt || echo "File not found"</code> — Delete or show error</p>
        `,
      },
      {
        type: 'challenge',
        title: 'Chain Commands',
        content: '<p>Create a directory <code>testdir</code> AND navigate into it in one line.</p>',
        prompt: 'Type: mkdir testdir && cd testdir',
        validate: (state) => state.cwd.endsWith('/testdir'),
        hint: 'Type: mkdir testdir && cd testdir',
      },
      {
        type: 'challenge',
        title: 'Capstone: Multi-pipe',
        content: `
          <p>Navigate home first (<code>cd ~</code>), then build a pipeline:</p>
          <p>List all files recursively in <code>documents</code>, filter for <code>.txt</code> files, sort them, and save to <code>text_files.txt</code>.</p>
        `,
        prompt: 'Build: find documents -name "*.txt" | sort > text_files.txt',
        validate: (state) => {
          const node = state.fs.getNode(state.fs.resolvePath('text_files.txt'));
          return node !== null && node.content.trim().length > 0;
        },
        hint: 'Try: find documents -name "*.txt" | sort > text_files.txt (make sure you\'re in ~)',
      },
      {
        type: 'quiz',
        title: 'Composition Quiz',
        question: 'What does "ls | grep .txt | wc -l" do?',
        options: [
          'Counts total files in the system',
          'Lists all .txt files and counts them',
          'Creates a .txt file with line count',
          'Searches for "wc" inside .txt files',
        ],
        correctIndex: 1,
      },
      {
        type: 'text',
        title: 'Congratulations!',
        content: `
          <p>You've completed all the modules! You now know:</p>
          <p>• How to navigate the filesystem</p>
          <p>• How to create, copy, move, and delete files</p>
          <p>• How to search and process text</p>
          <p>• How to manage processes</p>
          <p>• How to combine commands into powerful pipelines</p>
          <p>Keep practicing in the free terminal, and use the flashcards to reinforce what you've learned!</p>
        `,
      },
    ],
  },
];
