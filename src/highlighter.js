/**
 * Zero-dependency, CSP-safe single-pass syntax highlighter
 * Supports: Rust (rust/rs), Python (python/py), TOML (toml), Bash (bash/sh/shell)
 */

const RUST_KEYWORDS = new Set([
  'as', 'async', 'await', 'break', 'const', 'continue', 'crate', 'dyn', 'else',
  'enum', 'extern', 'false', 'fn', 'for', 'if', 'impl', 'in', 'let', 'loop',
  'match', 'mod', 'move', 'mut', 'pub', 'ref', 'return', 'self', 'Self',
  'static', 'struct', 'super', 'trait', 'true', 'type', 'unsafe', 'use',
  'where', 'while', 'yield'
]);

const RUST_PRIMITIVES = new Set([
  'bool', 'char', 'str', 'i8', 'i16', 'i32', 'i64', 'i128', 'isize',
  'u8', 'u16', 'u32', 'u64', 'u128', 'usize', 'f32', 'f64'
]);

const PYTHON_KEYWORDS = new Set([
  'and', 'as', 'assert', 'async', 'await', 'break', 'case', 'class',
  'continue', 'def', 'del', 'elif', 'else', 'except', 'False', 'finally',
  'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'match',
  'None', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'True',
  'try', 'while', 'with', 'yield'
]);

const PYTHON_BUILTINS = new Set([
  'int', 'float', 'str', 'bool', 'list', 'dict', 'set', 'tuple', 'bytes',
  'object', 'print', 'len', 'range', 'enumerate', 'zip', 'map', 'filter',
  'sum', 'min', 'max', 'sorted', 'open', 'super', 'isinstance', 'type',
  'any', 'all', 'next', 'iter', 'abs', 'round', 'id', 'hash', 'repr'
]);

const BASH_COMMANDS = new Set([
  'cargo', 'rustup', 'rustc', 'rustfmt', 'clippy', 'git', 'curl', 'cd', 'ls',
  'cat', 'echo', 'mkdir', 'rm', 'cp', 'mv', 'python', 'python3', 'pip', 'uv',
  'poetry', 'pytest', 'maturin', 'nc', 'telnet', 'export', 'source', 'sh',
  'bash', 'printf', 'grep', 'rg', 'time', 'xcode-select'
]);

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrap(cls, text) {
  if (!cls) return escapeHtml(text);
  return `<span class="tok-${cls}">${escapeHtml(text)}</span>`;
}

function normalizeLang(lang) {
  const l = String(lang || 'text').toLowerCase().trim();
  if (l === 'rs' || l === 'rust') return 'rust';
  if (l === 'py' || l === 'python') return 'python';
  if (l === 'toml') return 'toml';
  if (l === 'sh' || l === 'shell' || l === 'bash' || l === 'console') return 'bash';
  return 'text';
}

function tokenizeRust(code) {
  const tokens = [];
  let i = 0;
  const len = code.length;

  while (i < len) {
    const ch = code[i];
    const next = code[i + 1];

    // 1. Line / doc comment
    if (ch === '/' && next === '/') {
      const start = i;
      while (i < len && code[i] !== '\n') i++;
      tokens.push({ cls: 'comment', text: code.slice(start, i) });
      continue;
    }

    // 2. Block comment (supports nesting)
    if (ch === '/' && next === '*') {
      const start = i;
      i += 2;
      let depth = 1;
      while (i < len && depth > 0) {
        if (code[i] === '/' && code[i + 1] === '*') {
          depth++;
          i += 2;
        } else if (code[i] === '*' && code[i + 1] === '/') {
          depth--;
          i += 2;
        } else {
          i++;
        }
      }
      tokens.push({ cls: 'comment', text: code.slice(start, i) });
      continue;
    }

    // 3. Attribute: #[...] or #![...]
    if (ch === '#' && (next === '[' || (next === '!' && code[i + 2] === '['))) {
      const start = i;
      i += next === '!' ? 3 : 2;
      let depth = 1;
      let inStr = false;
      while (i < len && depth > 0) {
        if (code[i] === '"' && code[i - 1] !== '\\') {
          inStr = !inStr;
        } else if (!inStr) {
          if (code[i] === '[') depth++;
          else if (code[i] === ']') depth--;
        }
        i++;
      }
      tokens.push({ cls: 'attr', text: code.slice(start, i) });
      continue;
    }

    // 4. Raw string: r"...", r#"..."#, br#"..."#
    if ((ch === 'r' || (ch === 'b' && next === 'r')) && (code[i + 1] === '"' || code[i + 1] === '#' || (ch === 'b' && (code[i + 2] === '"' || code[i + 2] === '#')))) {
      const slice = code.slice(i);
      const rawMatch = slice.match(/^b?r(#*)"/);
      if (rawMatch) {
        const hashes = rawMatch[1];
        const openLen = rawMatch[0].length;
        const closeDelim = '"' + hashes;
        const endIdx = slice.indexOf(closeDelim, openLen);
        const totalLen = endIdx === -1 ? slice.length : endIdx + closeDelim.length;
        tokens.push({ cls: 'str', text: code.slice(i, i + totalLen) });
        i += totalLen;
        continue;
      }
    }

    // 5. Byte string b"..." or regular string "..."
    if (ch === '"' || (ch === 'b' && next === '"')) {
      const start = i;
      i += ch === 'b' ? 2 : 1;
      while (i < len) {
        if (code[i] === '\\') {
          i += 2;
          continue;
        }
        if (code[i] === '"') {
          i++;
          break;
        }
        i++;
      }
      tokens.push({ cls: 'str', text: code.slice(start, i) });
      continue;
    }

    // 6. Char literal or Lifetime
    if (ch === '\'' || (ch === 'b' && next === '\'')) {
      const slice = code.slice(i);
      // Byte char or char literal
      const charMatch = slice.match(/^b?'(?:\\(?:x[0-9a-fA-F]{2}|u\{[0-9a-fA-F_]+\}|.)|[^'\\\n])'/);
      if (charMatch) {
        tokens.push({ cls: 'str', text: charMatch[0] });
        i += charMatch[0].length;
        continue;
      }
      // Lifetime ('a, 'static, '_)
      if (ch === '\'') {
        const ltMatch = slice.match(/^'(?:[a-zA-Z_][a-zA-Z0-9_]*)/);
        if (ltMatch) {
          tokens.push({ cls: 'lifetime', text: ltMatch[0] });
          i += ltMatch[0].length;
          continue;
        }
      }
    }

    // 7. Numbers (hex, bin, oct, float, int with type suffix; avoid eating '..' range)
    if (/[0-9]/.test(ch)) {
      const slice = code.slice(i);
      const numMatch = slice.match(
        /^(?:0x[0-9a-fA-F_]+|0b[01_]+|0o[0-7_]+|\d[\d_]*(?:\.(?!\.)\d[\d_]*)?(?:[eE][+-]?\d[\d_]*)?)(?:i8|i16|i32|i64|i128|isize|u8|u16|u32|u64|u128|usize|f32|f64)?/
      );
      if (numMatch) {
        tokens.push({ cls: 'num', text: numMatch[0] });
        i += numMatch[0].length;
        continue;
      }
    }

    // 8. Identifiers, keywords, macros, types, functions
    if (/[a-zA-Z_]/.test(ch)) {
      const start = i;
      while (i < len && /[a-zA-Z0-9_]/.test(code[i])) i++;
      const word = code.slice(start, i);

      // Macro invocation: word!
      if (code[i] === '!' && code[i + 1] !== '=') {
        i++;
        tokens.push({ cls: 'macro', text: word + '!' });
        continue;
      }

      if (RUST_KEYWORDS.has(word)) {
        tokens.push({ cls: 'kw', text: word });
      } else if (RUST_PRIMITIVES.has(word) || /^[A-Z][a-zA-Z0-9_]*$/.test(word)) {
        // Distinguish CONSTANTS (ALL_CAPS with len >= 2 and not single-letter generic like T, E, K, V)
        if (/^[A-Z][A-Z0-9_]+$/.test(word) && word.length >= 2) {
          tokens.push({ cls: 'const', text: word });
        } else {
          tokens.push({ cls: 'type', text: word });
        }
      } else {
        // Check if this identifier is a function declaration (`fn foo<...>(...)`)
        // or a function call (`foo(` / `foo::<`)
        let prevSig = null;
        for (let k = tokens.length - 1; k >= 0; k--) {
          if (tokens[k].text.trim() !== '') {
            prevSig = tokens[k];
            break;
          }
        }
        let j = i;
        while (j < len && code[j] === ' ') j++;
        const isFnDecl = prevSig && prevSig.cls === 'kw' && prevSig.text === 'fn';
        const isFnCall = code[j] === '(' || (code[j] === ':' && code[j + 1] === ':' && code[j + 2] === '<');
        if (isFnDecl || isFnCall) {
          tokens.push({ cls: 'fn', text: word });
        } else {
          tokens.push({ cls: '', text: word });
        }
      }
      continue;
    }

    // 9. Operators & punctuation
    const opMatch = code.slice(i).match(/^(?:->|=>|::|\.\.=|\.\.|&&|\|\||==|!=|<=|>=|\+=|-=|\*=|\/=|%=|\?|[&*+\-/%^=<>!|])/);
    if (opMatch) {
      tokens.push({ cls: 'op', text: opMatch[0] });
      i += opMatch[0].length;
      continue;
    }

    // Fallback single char (whitespace, brackets, etc.)
    tokens.push({ cls: '', text: ch });
    i++;
  }

  return tokens;
}

function tokenizePython(code) {
  const tokens = [];
  let i = 0;
  const len = code.length;

  while (i < len) {
    const ch = code[i];

    // 1. Comment
    if (ch === '#') {
      const start = i;
      while (i < len && code[i] !== '\n') i++;
      tokens.push({ cls: 'comment', text: code.slice(start, i) });
      continue;
    }

    // 2. Decorator
    if (ch === '@') {
      const slice = code.slice(i);
      const decMatch = slice.match(/^@[a-zA-Z_][a-zA-Z0-9_.]*/);
      if (decMatch) {
        tokens.push({ cls: 'attr', text: decMatch[0] });
        i += decMatch[0].length;
        continue;
      }
    }

    // 3. Strings (including f/r/b/u prefixes and triple-quoted)
    const strPrefixMatch = code.slice(i).match(/^[furbFURB]{0,2}(?:"""|'''|"|')/);
    if (strPrefixMatch && (strPrefixMatch[0].endsWith('"') || strPrefixMatch[0].endsWith("'"))) {
      // Ensure prefix isn't part of an identifier (check previous char)
      const prevCh = i > 0 ? code[i - 1] : '';
      const hasPrefix = strPrefixMatch[0].length > (strPrefixMatch[0].endsWith('"""') || strPrefixMatch[0].endsWith("'''") ? 3 : 1);
      if (!hasPrefix || !/[a-zA-Z0-9_]/.test(prevCh)) {
        const delim = strPrefixMatch[0].endsWith('"""')
          ? '"""'
          : strPrefixMatch[0].endsWith("'''")
            ? "'''"
            : strPrefixMatch[0].slice(-1);
        const start = i;
        i += strPrefixMatch[0].length;
        if (delim.length === 3) {
          const endIdx = code.indexOf(delim, i);
          i = endIdx === -1 ? len : endIdx + 3;
        } else {
          while (i < len) {
            if (code[i] === '\\') {
              i += 2;
              continue;
            }
            if (code[i] === delim || code[i] === '\n') {
              if (code[i] === delim) i++;
              break;
            }
            i++;
          }
        }
        tokens.push({ cls: 'str', text: code.slice(start, i) });
        continue;
      }
    }

    // 4. Numbers
    if (/[0-9]/.test(ch)) {
      const numMatch = code.slice(i).match(/^(?:0x[0-9a-fA-F_]+|0b[01_]+|0o[0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d[\d_]*)?)/);
      if (numMatch) {
        tokens.push({ cls: 'num', text: numMatch[0] });
        i += numMatch[0].length;
        continue;
      }
    }

    // 5. Identifiers
    if (/[a-zA-Z_]/.test(ch)) {
      const start = i;
      while (i < len && /[a-zA-Z0-9_]/.test(code[i])) i++;
      const word = code.slice(start, i);

      if (PYTHON_KEYWORDS.has(word)) {
        tokens.push({ cls: 'kw', text: word });
      } else if (PYTHON_BUILTINS.has(word)) {
        tokens.push({ cls: 'type', text: word });
      } else if (/^[A-Z][A-Z0-9_]+$/.test(word) && word.length >= 2) {
        tokens.push({ cls: 'const', text: word });
      } else if (/^[A-Z][a-zA-Z0-9_]*$/.test(word)) {
        tokens.push({ cls: 'type', text: word });
      } else {
        let j = i;
        while (j < len && code[j] === ' ') j++;
        if (code[j] === '(') {
          tokens.push({ cls: 'fn', text: word });
        } else {
          tokens.push({ cls: '', text: word });
        }
      }
      continue;
    }

    // 6. Operators
    const opMatch = code.slice(i).match(/^(?:->|==|!=|<=|>=|\*\*|\/\/|\+=|-=|\*=|\/=|:=|[+\-*/%=<>|&^~])/);
    if (opMatch) {
      tokens.push({ cls: 'op', text: opMatch[0] });
      i += opMatch[0].length;
      continue;
    }

    tokens.push({ cls: '', text: ch });
    i++;
  }

  return tokens;
}

function tokenizeToml(code) {
  const tokens = [];
  const lines = code.split('\n');

  lines.forEach((line, lineIdx) => {
    let i = 0;
    const len = line.length;

    // Section header [package] or [[bin]]
    const secMatch = line.match(/^(\s*)(\[+[^\]]+\]+)/);
    if (secMatch) {
      if (secMatch[1]) tokens.push({ cls: '', text: secMatch[1] });
      tokens.push({ cls: 'attr', text: secMatch[2] });
      i = secMatch[0].length;
    }

    while (i < len) {
      const ch = line[i];

      if (ch === '#') {
        tokens.push({ cls: 'comment', text: line.slice(i) });
        break;
      }

      if (ch === '"' || ch === "'") {
        const start = i;
        i++;
        while (i < len) {
          if (ch === '"' && line[i] === '\\') {
            i += 2;
            continue;
          }
          if (line[i] === ch) {
            i++;
            break;
          }
          i++;
        }
        tokens.push({ cls: 'str', text: line.slice(start, i) });
        continue;
      }

      // Key before '='
      if (/[a-zA-Z0-9_-]/.test(ch)) {
        const slice = line.slice(i);
        const keyMatch = slice.match(/^([a-zA-Z0-9_.-]+)(\s*=)/);
        if (keyMatch) {
          tokens.push({ cls: 'fn', text: keyMatch[1] });
          tokens.push({ cls: 'op', text: keyMatch[2] });
          i += keyMatch[0].length;
          continue;
        }
        const boolMatch = slice.match(/^(?:true|false)\b/);
        if (boolMatch) {
          tokens.push({ cls: 'kw', text: boolMatch[0] });
          i += boolMatch[0].length;
          continue;
        }
        const numMatch = slice.match(/^\d[\d_]*(?:\.\d[\d_]*)?/);
        if (numMatch) {
          tokens.push({ cls: 'num', text: numMatch[0] });
          i += numMatch[0].length;
          continue;
        }
      }

      tokens.push({ cls: '', text: ch });
      i++;
    }

    if (lineIdx < lines.length - 1) {
      tokens.push({ cls: '', text: '\n' });
    }
  });

  return tokens;
}

function tokenizeBash(code) {
  const tokens = [];
  const lines = code.split('\n');

  lines.forEach((line, lineIdx) => {
    let i = 0;
    const len = line.length;

    // Leading shell prompt `$ `
    const promptMatch = line.match(/^(\s*)(\$ )/);
    if (promptMatch) {
      if (promptMatch[1]) tokens.push({ cls: '', text: promptMatch[1] });
      tokens.push({ cls: 'prompt', text: promptMatch[2] });
      i = promptMatch[0].length;
    }

    while (i < len) {
      const ch = line[i];

      if (ch === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
        tokens.push({ cls: 'comment', text: line.slice(i) });
        break;
      }

      if (ch === '"' || ch === "'") {
        const start = i;
        i++;
        while (i < len) {
          if (ch === '"' && line[i] === '\\') {
            i += 2;
            continue;
          }
          if (line[i] === ch) {
            i++;
            break;
          }
          i++;
        }
        tokens.push({ cls: 'str', text: line.slice(start, i) });
        continue;
      }

      // Env var $VAR or ${VAR}
      if (ch === '$') {
        const varMatch = line.slice(i).match(/^\$(?:\{[a-zA-Z_][a-zA-Z0-9_]*\}|[a-zA-Z_][a-zA-Z0-9_]*)/);
        if (varMatch) {
          tokens.push({ cls: 'lifetime', text: varMatch[0] });
          i += varMatch[0].length;
          continue;
        }
      }

      // Flags --release, -i
      if (ch === '-' && (i === 0 || /\s/.test(line[i - 1]))) {
        const flagMatch = line.slice(i).match(/^--?[a-zA-Z0-9_-]+/);
        if (flagMatch) {
          tokens.push({ cls: 'attr', text: flagMatch[0] });
          i += flagMatch[0].length;
          continue;
        }
      }

      // Commands / paths / words
      if (/[a-zA-Z0-9_./-]/.test(ch)) {
        const start = i;
        while (i < len && /[a-zA-Z0-9_./-]/.test(line[i])) i++;
        if (i === start) i++;
        const word = line.slice(start, i);
        if (BASH_COMMANDS.has(word)) {
          tokens.push({ cls: 'kw', text: word });
        } else {
          tokens.push({ cls: '', text: word });
        }
        continue;
      }

      // Pipes & redirection
      const opMatch = line.slice(i).match(/^(?:&&|\|\||>>|[|><;])/);
      if (opMatch) {
        tokens.push({ cls: 'op', text: opMatch[0] });
        i += opMatch[0].length;
        continue;
      }

      tokens.push({ cls: '', text: ch });
      i++;
    }

    if (lineIdx < lines.length - 1) {
      tokens.push({ cls: '', text: '\n' });
    }
  });

  return tokens;
}

export function tokenize(code, lang) {
  const norm = normalizeLang(lang);
  if (norm === 'rust') return tokenizeRust(code);
  if (norm === 'python') return tokenizePython(code);
  if (norm === 'toml') return tokenizeToml(code);
  if (norm === 'bash') return tokenizeBash(code);
  return [{ cls: '', text: String(code || '') }];
}

/**
 * Highlight code into an HTML string (preserving newlines).
 */
export function highlightCode(code, lang) {
  const tokens = tokenize(code, lang);
  return tokens.map((t) => wrap(t.cls, t.text)).join('');
}

/**
 * Highlight code split into per-line HTML rows for crisp line-number gutters
 * and optional emphasized lines.
 */
export function highlightCodeByLines(code, lang, highlightLines = []) {
  const tokens = tokenize(String(code || '').replace(/\n$/, ''), lang);
  const hlSet = new Set(highlightLines);
  const lines = [[]];

  for (const tok of tokens) {
    if (!tok.text.includes('\n')) {
      lines[lines.length - 1].push(wrap(tok.cls, tok.text));
    } else {
      const parts = tok.text.split('\n');
      parts.forEach((part, idx) => {
        if (part.length > 0) {
          lines[lines.length - 1].push(wrap(tok.cls, part));
        }
        if (idx < parts.length - 1) {
          lines.push([]);
        }
      });
    }
  }

  return lines
    .map((parts, idx) => {
      const lineNo = idx + 1;
      const isHighlighted = hlSet.has(lineNo);
      const inner = parts.length > 0 ? parts.join('') : ' ';
      return `<div class="code-line${isHighlighted ? ' is-highlighted' : ''}"><span class="line-no" aria-hidden="true">${lineNo}</span><span class="line-text">${inner}</span></div>`;
    })
    .join('');
}
