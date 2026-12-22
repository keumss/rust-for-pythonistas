import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { BASICS_ITEMS } from '../src/data/curriculum-basics.js';
import { INTERMEDIATE_ITEMS } from '../src/data/curriculum-intermediate.js';
import { PRACTICAL_ITEMS } from '../src/data/curriculum-practical.js';

const ALL_ITEMS = [...BASICS_ITEMS, ...INTERMEDIATE_ITEMS, ...PRACTICAL_ITEMS];
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rfp-verify-'));

let passed = 0;
let failed = 0;

function checkSingleFile(label, code, runTests = false) {
  const safeName = label.replace(/[^a-zA-Z0-9_-]/g, '_');
  const srcPath = path.join(tmpDir, `${safeName}.rs`);
  const outPath = path.join(tmpDir, `${safeName}.bin`);
  fs.writeFileSync(srcPath, code, 'utf8');

  try {
    const args = ['--edition', '2021', '-D', 'warnings', srcPath, '-o', outPath];
    if (runTests) args.unshift('--test');
    execFileSync('rustc', args, { stdio: 'pipe' });
    if (runTests) {
      execFileSync(outPath, [], { stdio: 'pipe' });
    }
    console.log(`  [PASS] ${label}${runTests ? ' (rustc --test + run)' : ''}`);
    passed++;
  } catch (err) {
    console.error(`  [FAIL] ${label}`);
    console.error(err.stderr?.toString() || err.message);
    failed++;
  }
}

function checkCargoProject(label, files) {
  const projDir = path.join(tmpDir, label.replace(/[^a-zA-Z0-9_-]/g, '_'));
  fs.mkdirSync(path.join(projDir, 'src'), { recursive: true });
  for (const f of files) {
    if (f.filename.includes('bonus')) continue;
    const dest = path.join(projDir, f.filename);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, f.code, 'utf8');
  }

  try {
    execFileSync('cargo', ['test', '--quiet'], { cwd: projDir, stdio: 'pipe' });
    console.log(`  [PASS] ${label} (cargo test)`);
    passed++;
  } catch (err) {
    console.error(`  [FAIL] ${label} (cargo test)`);
    console.error(err.stderr?.toString() || err.stdout?.toString() || err.message);
    failed++;
  }
}

console.log('Verifying Rust snippets and mini-projects with rustc/cargo...');

for (const item of ALL_ITEMS) {
  if (item.type === 'lesson') {
    item.sections.forEach((sec, sIdx) => {
      sec.blocks.forEach((b, bIdx) => {
        if (b.kind === 'code' && b.lang === 'rust' && b.verifiable) {
          const hasTests = b.code.includes('#[test]');
          checkSingleFile(`${item.id}_s${sIdx}_b${bIdx}`, b.code, false);
          if (hasTests) {
            checkSingleFile(`${item.id}_s${sIdx}_b${bIdx}_tests`, b.code, true);
          }
        }
        if (b.kind === 'compare' && b.verifiableRust) {
          checkSingleFile(`${item.id}_cmp_s${sIdx}_b${bIdx}`, b.rust, false);
        }
      });
    });
  } else if (item.type === 'project') {
    const hasCargoToml = item.solutionFiles.some((f) => f.filename === 'Cargo.toml');
    const hasLib = item.solutionFiles.some((f) => f.filename === 'src/lib.rs');
    if (hasCargoToml && hasLib) {
      checkCargoProject(item.id, item.solutionFiles);
    } else {
      for (const f of item.solutionFiles) {
        if (f.lang === 'rust' && f.verifiable) {
          checkSingleFile(`${item.id}_${f.filename}`, f.code, false);
          if (f.code.includes('#[test]')) {
            checkSingleFile(`${item.id}_${f.filename}_tests`, f.code, true);
          }
        }
      }
    }
  }
}

fs.rmSync(tmpDir, { recursive: true, force: true });

console.log(`\nVerification summary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
