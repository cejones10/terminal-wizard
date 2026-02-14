// Command parser: tokenize → parse redirects → parse pipes → parse chains

export function tokenize(input) {
  const tokens = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;
  let escape = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    if (escape) {
      current += ch;
      escape = false;
      continue;
    }

    if (ch === '\\' && !inSingle) {
      escape = true;
      continue;
    }

    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
      continue;
    }

    if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
      continue;
    }

    if (!inSingle && !inDouble) {
      // Check for special operators
      if (ch === '|') {
        if (current) { tokens.push(current); current = ''; }
        if (input[i + 1] === '|') {
          tokens.push('||');
          i++;
        } else {
          tokens.push('|');
        }
        continue;
      }

      if (ch === '&') {
        if (current) { tokens.push(current); current = ''; }
        if (input[i + 1] === '&') {
          tokens.push('&&');
          i++;
        } else {
          tokens.push('&');
        }
        continue;
      }

      if (ch === '>') {
        if (current) { tokens.push(current); current = ''; }
        if (input[i + 1] === '>') {
          tokens.push('>>');
          i++;
        } else {
          tokens.push('>');
        }
        continue;
      }

      if (ch === '<') {
        if (current) { tokens.push(current); current = ''; }
        tokens.push('<');
        continue;
      }

      if (ch === ';') {
        if (current) { tokens.push(current); current = ''; }
        tokens.push(';');
        continue;
      }

      if (ch === ' ' || ch === '\t') {
        if (current) { tokens.push(current); current = ''; }
        continue;
      }
    }

    current += ch;
  }

  if (current) tokens.push(current);
  return tokens;
}

// Parse a full command line into a chain of pipeline groups
export function parse(input) {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const tokens = tokenize(trimmed);
  if (tokens.length === 0) return null;

  // Split into chain segments by && || ;
  const chains = [];
  let currentTokens = [];

  for (const token of tokens) {
    if (token === '&&' || token === '||' || token === ';') {
      if (currentTokens.length > 0) {
        chains.push({ tokens: currentTokens, connector: token });
        currentTokens = [];
      }
    } else {
      currentTokens.push(token);
    }
  }
  if (currentTokens.length > 0) {
    chains.push({ tokens: currentTokens, connector: null });
  }

  // Parse each chain segment into a pipeline
  return chains.map(segment => parsePipeline(segment.tokens, segment.connector));
}

function parsePipeline(tokens, connector) {
  // Split by pipe
  const commands = [];
  let currentCmd = [];

  for (const token of tokens) {
    if (token === '|') {
      if (currentCmd.length > 0) {
        commands.push(parseCommand(currentCmd));
        currentCmd = [];
      }
    } else {
      currentCmd.push(token);
    }
  }
  if (currentCmd.length > 0) {
    commands.push(parseCommand(currentCmd));
  }

  return {
    commands,
    connector,
    pipe: commands.length > 1,
  };
}

function parseCommand(tokens) {
  const cmd = {
    name: null,
    args: [],
    redirects: [],
    background: false,
  };

  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i];

    if (token === '>' || token === '>>' || token === '<') {
      if (i + 1 < tokens.length) {
        cmd.redirects.push({ type: token, file: tokens[i + 1] });
        i += 2;
        continue;
      }
    }

    if (token === '&') {
      cmd.background = true;
      i++;
      continue;
    }

    if (!cmd.name) {
      cmd.name = token;
    } else {
      cmd.args.push(token);
    }
    i++;
  }

  return cmd;
}
