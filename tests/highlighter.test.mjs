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
