// Pipe & redirect execution engine

export class PipelineExecutor {
  constructor(fs, commands) {
    this.fs = fs;
    this.commands = commands;
  }

  // Execute a parsed chain of pipelines
  executeChain(chain) {
    const allOutput = [];
    let lastExitCode = 0;

    for (let i = 0; i < chain.length; i++) {
      const segment = chain[i];

      // Check connector logic
      if (i > 0) {
        const prevConnector = chain[i - 1].connector;
        if (prevConnector === '&&' && lastExitCode !== 0) continue;
        if (prevConnector === '||' && lastExitCode === 0) continue;
      }

      const result = this.executePipeline(segment);
      lastExitCode = result.exitCode || 0;

      if (result.outputs) {
        allOutput.push(...result.outputs);
      }
    }

    return { outputs: allOutput, exitCode: lastExitCode };
  }

  executePipeline(segment) {
    const { commands: cmds } = segment;
    const outputs = [];
    let stdin = undefined;
    let lastExitCode = 0;

    for (let i = 0; i < cmds.length; i++) {
      const cmd = cmds[i];
      const isLast = i === cmds.length - 1;

      const result = this.executeCommand(cmd, stdin);

      if (result.error) {
        outputs.push({ text: result.error, className: 'error' });
        lastExitCode = 1;
        break;
      }

      // Handle structured output (from ls)
      if (result.structured) {
        if (isLast) {
          // Apply redirects
          const redirected = this.applyRedirects(cmd.redirects, null, result.structured);
          if (redirected.error) {
            outputs.push({ text: redirected.error, className: 'error' });
            lastExitCode = 1;
          } else if (redirected.structured) {
            outputs.push(...redirected.structured);
          }
        } else {
          // Convert structured to plain text for piping
          stdin = this.structuredToText(result.structured);
        }
        lastExitCode = result.exitCode || 0;
        continue;
      }

      if (result.silent) continue;

      const output = result.output || '';
      lastExitCode = result.exitCode || 0;

      if (!isLast) {
        // Pipe output to next command
        stdin = output;
      } else {
        // Last command - apply redirects or display
        const redirected = this.applyRedirects(cmd.redirects, output);
        if (redirected.error) {
          outputs.push({ text: redirected.error, className: 'error' });
          lastExitCode = 1;
        } else if (redirected.output && redirected.output.length > 0) {
          outputs.push({ text: redirected.output });
        }
      }
    }

    return { outputs, exitCode: lastExitCode };
  }

  executeCommand(cmd, stdin) {
    if (!cmd.name) return { output: '' };

    const handler = this.commands[cmd.name];
    if (!handler) {
      return { error: `${cmd.name}: command not found` };
    }

    // Handle input redirect
    if (stdin === undefined) {
      const inputRedirect = cmd.redirects.find(r => r.type === '<');
      if (inputRedirect) {
        const absPath = this.fs.resolvePath(inputRedirect.file);
        const result = this.fs.cat(absPath);
        if (result.error) return { error: result.error };
        stdin = result.content;
      }
    }

    try {
      return handler(cmd.args, stdin);
    } catch (e) {
      return { error: `${cmd.name}: internal error: ${e.message}` };
    }
  }

  applyRedirects(redirects, output, structured = null) {
    const outRedirect = redirects.find(r => r.type === '>' || r.type === '>>');

    if (!outRedirect) {
      if (structured) return { structured };
      return { output: output || '' };
    }

    const content = structured ? this.structuredToText(structured) : (output || '');
    const absPath = this.fs.resolvePath(outRedirect.file);
    const append = outRedirect.type === '>>';
    const result = this.fs.writeFile(absPath, content + '\n', append);

    if (result.error) return { error: result.error };
    return { output: '' }; // Redirected output is not displayed
  }

  structuredToText(structured) {
    const lines = [];
    for (const item of structured) {
      if (item.inline) {
        lines.push(item.inline.map(i => i.text).join('  '));
      } else if (item.suffix !== undefined) {
        lines.push(item.text + item.suffix);
      } else {
        lines.push(item.text || '');
      }
    }
    return lines.join('\n');
  }
}
