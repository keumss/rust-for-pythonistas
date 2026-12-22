import test from 'node:test';
import assert from 'node:assert/strict';
import { highlightCode, highlightCodeByLines, tokenize } from '../src/highlighter.js';

test('Rust highlighter distinguishes keywords, lifetimes, chars, macros, attributes, and raw strings', () => {
  const sample = `#[derive(Debug, Clone)]
fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    let ch = 'a';
    let raw = r#"hello "rust""#;
    println!("len={}", x.len());
    if x.len() > y.len() { x } else { y }
}`;
  const tokens = tokenize(sample, 'rust');
  assert.ok(tokens.some((t) => t.cls === 'attr' && t.text === '#[derive(Debug, Clone)]'));
  assert.ok(tokens.some((t) => t.cls === 'kw' && t.text === 'fn'));
  assert.ok(tokens.some((t) => t.cls === 'lifetime' && t.text === "'a"));
  assert.ok(tokens.some((t) => t.cls === 'str' && t.text === "'a'"));
  assert.ok(tokens.some((t) => t.cls === 'str' && t.text === 'r#"hello "rust""#'));
  assert.ok(tokens.some((t) => t.cls === 'macro' && t.text === 'println!'));
  assert.ok(tokens.some((t) => t.cls === 'type' && t.text === 'str'));
  assert.ok(tokens.some((t) => t.cls === 'fn' && t.text === 'longest'));
});

test('Rust highlighter escapes HTML special characters safely for generics and references', () => {
  const html = highlightCode('fn parse(v: &Vec<Option<&str>>) -> Result<i32, String>', 'rust');
  assert.ok(!html.includes('<Option'), 'Generics must be HTML-escaped');
  assert.ok(html.includes('&lt;'));
  assert.ok(html.includes('&gt;'));
  assert.ok(html.includes('&amp;'));
});

test('Rust range expression 0..10 does not swallow dots as float', () => {
  const tokens = tokenize('for i in 0..10 {}', 'rust');
  assert.ok(tokens.some((t) => t.cls === 'num' && t.text === '0'));
  assert.ok(tokens.some((t) => t.cls === 'op' && t.text === '..'));
  assert.ok(tokens.some((t) => t.cls === 'num' && t.text === '10'));
});

test('Python highlighter handles decorators, f-strings, keywords, and builtins', () => {
  const py = `@dataclass
def greet(name: str) -> str:
    # 인사 문자열
    return f"Hello, {name}!"`;
  const tokens = tokenize(py, 'python');
  assert.ok(tokens.some((t) => t.cls === 'attr' && t.text === '@dataclass'));
  assert.ok(tokens.some((t) => t.cls === 'kw' && t.text === 'def'));
  assert.ok(tokens.some((t) => t.cls === 'type' && t.text === 'str'));
  assert.ok(tokens.some((t) => t.cls === 'comment' && t.text.includes('인사')));
  assert.ok(tokens.some((t) => t.cls === 'str' && t.text === 'f"Hello, {name}!"'));
});

test('TOML and Bash highlighters tokenize sections, keys, prompts, commands, and flags', () => {
  const tomlTokens = tokenize('[package]\nname = "minigrep"\nedition = "2021"', 'toml');
  assert.ok(tomlTokens.some((t) => t.cls === 'attr' && t.text === '[package]'));
  assert.ok(tomlTokens.some((t) => t.cls === 'fn' && t.text === 'name'));
  assert.ok(tomlTokens.some((t) => t.cls === 'str' && t.text === '"minigrep"'));

  const bashTokens = tokenize('$ cargo build --release # 빌드', 'bash');
  assert.ok(bashTokens.some((t) => t.cls === 'prompt' && t.text === '$ '));
  assert.ok(bashTokens.some((t) => t.cls === 'kw' && t.text === 'cargo'));
  assert.ok(bashTokens.some((t) => t.cls === 'attr' && t.text === '--release'));
  assert.ok(bashTokens.some((t) => t.cls === 'comment' && t.text === '# 빌드'));
});

test('highlightCodeByLines produces accurate line numbers and highlighted line markers', () => {
  const html = highlightCodeByLines('let x = 1;\nlet mut y = 2;\nprintln!("{}", x + y);', 'rust', [2]);
  assert.match(html, /class="line-no" aria-hidden="true">1<\/span>/);
  assert.match(html, /class="code-line is-highlighted"><span class="line-no" aria-hidden="true">2<\/span>/);
  assert.match(html, /class="line-no" aria-hidden="true">3<\/span>/);
});

test('Bash highlighter handles URLs and file paths with slashes without hanging', () => {
  const cmd = '$ curl -sSf https://sh.rustup.rs | sh\n$ ls src/main.rs target/release/';
  const html = highlightCodeByLines(cmd, 'bash');
  assert.ok(html.includes('https://sh.rustup.rs'));
  assert.ok(html.includes('src/main.rs'));
});

test('Every single code block across all 15 curriculum lessons and projects highlights cleanly', async () => {
  const [{ BASICS_ITEMS }, { INTERMEDIATE_ITEMS }, { PRACTICAL_ITEMS }] = await Promise.all([
    import('../src/data/curriculum-basics.js'),
    import('../src/data/curriculum-intermediate.js'),
    import('../src/data/curriculum-practical.js')
  ]);
  const all = [...BASICS_ITEMS, ...INTERMEDIATE_ITEMS, ...PRACTICAL_ITEMS];
  let count = 0;

  for (const item of all) {
    if (item.sections) {
      for (const sec of item.sections) {
        for (const b of sec.blocks) {
          if (b.kind === 'code') {
            const out = highlightCodeByLines(b.code, b.lang, b.highlightLines || []);
            assert.ok(out.length > 0, `Empty highlight output in ${item.id}`);
            count++;
          } else if (b.kind === 'compare') {
            assert.ok(highlightCodeByLines(b.python, 'python').length > 0);
            assert.ok(highlightCodeByLines(b.rust, 'rust').length > 0);
            count += 2;
          }
        }
      }
    }
    if (item.quiz?.code) {
      assert.ok(highlightCodeByLines(item.quiz.code, item.quiz.lang || 'rust').length > 0);
      count++;
    }
    if (item.hints) {
      for (const h of item.hints) {
        if (h.code) {
          assert.ok(highlightCodeByLines(h.code, h.lang || 'rust').length > 0);
          count++;
        }
      }
    }
    if (item.solutionFiles) {
      for (const f of item.solutionFiles) {
        assert.ok(highlightCodeByLines(f.code, f.lang).length > 0);
        count++;
      }
    }
    if (item.runCommand) {
      assert.ok(highlightCodeByLines(item.runCommand.code, 'bash').length > 0);
      count++;
    }
  }

  assert.ok(count >= 30, `Expected >= 30 highlighted blocks across curriculum, got ${count}`);
});

