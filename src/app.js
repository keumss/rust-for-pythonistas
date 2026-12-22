import { escapeHtml, highlightCodeByLines } from './highlighter.js?v=2';
import { TRACKS, BASICS_ITEMS } from './data/curriculum-basics.js';
import { INTERMEDIATE_ITEMS } from './data/curriculum-intermediate.js';
import { PRACTICAL_ITEMS } from './data/curriculum-practical.js';
import { CHEATSHEET_CATEGORIES } from './data/cheatsheet.js';

const ALL_ITEMS = [...BASICS_ITEMS, ...INTERMEDIATE_ITEMS, ...PRACTICAL_ITEMS];
const ITEM_MAP = new Map(ALL_ITEMS.map((item) => [item.id, item]));
const TRACK_MAP = new Map(TRACKS.map((t) => [t.id, t]));

const STORAGE_KEYS = {
  completed: 'rfp_completed_v1',
  checklist: 'rfp_project_checks_v1',
  theme: 'rfp_theme_v1'
};

// Safe storage helpers (handles sandboxed iframe restrictions gracefully)
function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

const state = {
  currentView: 'home', // 'home' | item.id
  searchQuery: '',
  completed: new Set(readStorage(STORAGE_KEYS.completed, [])),
  projectChecks: readStorage(STORAGE_KEYS.checklist, {}),
  quizAnswers: {}, // itemId -> selectedIndex
  theme: null
};

// Code registry for safe clipboard copying by ID
let codeRegistry = new Map();
let codeSeq = 0;

function registerCode(rawCode) {
  const id = `code_${++codeSeq}`;
  codeRegistry.set(id, rawCode);
  return id;
}

function langDisplayName(lang) {
  const l = String(lang || 'text').toLowerCase();
  if (l === 'rust' || l === 'rs') return { label: 'Rust', cls: 'lang-rust' };
  if (l === 'python' || l === 'py') return { label: 'Python', cls: 'lang-python' };
  if (l === 'toml') return { label: 'TOML', cls: 'lang-toml' };
  if (l === 'bash' || l === 'sh' || l === 'shell') return { label: 'Shell', cls: 'lang-bash' };
  return { label: l.toUpperCase(), cls: '' };
}

function renderCodeBlock({
  code,
  lang = 'rust',
  filename = '',
  highlightLines = [],
  output = '',
  errorOutput = ''
}) {
  const cleanCode = String(code || '').replace(/\n$/, '');
  const codeId = registerCode(cleanCode);
  const { label, cls } = langDisplayName(lang);
  const linesHtml = highlightCodeByLines(cleanCode, lang, highlightLines);

  let outputSection = '';
  if (errorOutput) {
    const outId = `${codeId}_err`;
    outputSection = `
      <div class="code-output-wrap">
        <button class="code-output-toggle is-error" type="button" data-toggle-output="${outId}" aria-expanded="true">
          <span>✕ rustc 컴파일 에러 출력 (클릭하여 접기/펼치기)</span>
          <span>▾</span>
        </button>
        <pre id="${outId}" class="code-output-pre is-error">${escapeHtml(errorOutput)}</pre>
      </div>`;
  } else if (output) {
    const outId = `${codeId}_out`;
    outputSection = `
      <div class="code-output-wrap">
        <button class="code-output-toggle" type="button" data-toggle-output="${outId}" aria-expanded="false">
          <span>▶ 실행 결과 보기</span>
          <span>▾</span>
        </button>
        <pre id="${outId}" class="code-output-pre" hidden>${escapeHtml(output)}</pre>
      </div>`;
  }

  return `
    <div class="code-block">
      <div class="code-header">
        <div class="code-header-left">
          <span class="code-lang-badge ${cls}">${label}</span>
          ${filename ? `<span class="code-filename">${escapeHtml(filename)}</span>` : ''}
        </div>
        <div class="code-actions">
          <button class="code-btn" type="button" data-copy-id="${codeId}">복사</button>
        </div>
      </div>
      <div class="code-body" role="region" aria-label="${label} 코드 블록">${linesHtml}</div>
      ${outputSection}
    </div>`;
}

function renderCompareBlock(block, idx) {
  const cid = `cmp_${idx}_${codeSeq}`;
  const pyCode = renderCodeBlock({ code: block.python, lang: 'python', filename: 'Python' });
  const rsCode = renderCodeBlock({ code: block.rust, lang: 'rust', filename: 'Rust' });

  return `
    <div class="compare-block" data-compare-id="${cid}">
      <div class="compare-header">
        <span class="compare-title">Python ↔ Rust 비교 · ${escapeHtml(block.title)}</span>
        <div class="compare-tabs" role="tablist">
          <button class="compare-tab-btn is-active" type="button" data-compare-tab="rust" data-compare-target="${cid}">Rust</button>
          <button class="compare-tab-btn" type="button" data-compare-tab="python" data-compare-target="${cid}">Python</button>
        </div>
      </div>
      <div class="compare-grid">
        <div class="compare-pane" data-pane="python">${pyCode}</div>
        <div class="compare-pane" data-pane="rust">${rsCode}</div>
      </div>
      ${block.note ? `<div class="compare-note">💡 ${escapeHtml(block.note)}</div>` : ''}
    </div>`;
}

function renderBlock(block, idx) {
  switch (block.kind) {
    case 'p':
      return `<p>${block.html}</p>`;
    case 'ul':
      return `<ul>${block.items.map((li) => `<li>${li}</li>`).join('')}</ul>`;
    case 'table':
      return `
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>${block.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${block.rows
                .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`)
                .join('')}
            </tbody>
          </table>
        </div>`;
    case 'callout': {
      const icon = block.variant === 'python' ? '🐍' : block.variant === 'warn' ? '⚠' : '✦';
      return `
        <div class="callout type-${block.variant || 'tip'}">
          <div class="callout-title">${icon} ${escapeHtml(block.title)}</div>
          <div>${block.html}</div>
        </div>`;
    }
    case 'code':
      return renderCodeBlock(block);
    case 'compare':
      return renderCompareBlock(block, idx);
    default:
      return '';
  }
}

function renderQuiz(item) {
  if (!item.quiz) return '';
  const q = item.quiz;
  const chosen = state.quizAnswers[item.id];
  const answered = chosen !== undefined;
  const isCorrect = answered && chosen === q.correctIndex;

  return `
    <section class="quiz-box" aria-label="이해도 확인 퀴즈">
      <div class="quiz-header">
        <span class="quiz-kicker">Check · 컴파일 & 개념 퀴즈</span>
        ${answered ? `<button class="code-btn" type="button" data-quiz-reset="${item.id}">다시 풀기</button>` : ''}
      </div>
      <p class="quiz-question">${escapeHtml(q.question)}</p>
      ${q.code ? renderCodeBlock({ code: q.code, lang: q.lang || 'rust', filename: 'quiz.rs' }) : ''}
      <div class="quiz-options">
        ${q.options
          .map((opt, idx) => {
            let extraCls = '';
            if (answered) {
              if (idx === q.correctIndex) extraCls = ' is-correct';
              else if (idx === chosen) extraCls = ' is-wrong';
            }
            return `
              <button
                class="quiz-opt${extraCls}"
                type="button"
                data-quiz-item="${item.id}"
                data-quiz-opt="${idx}"
                ${answered ? 'disabled' : ''}
              >
                ${idx + 1}. ${escapeHtml(opt)}
              </button>`;
          })
          .join('')}
      </div>
      ${
        answered
          ? `<div class="quiz-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}">
              <strong>${isCorrect ? '정답입니다!' : '아쉽네요, 다시 확인해 보세요.'}</strong><br />
              ${escapeHtml(q.explanation)}
            </div>`
          : ''
      }
    </section>`;
}

function renderPrevNextFooter(item) {
  const idx = ALL_ITEMS.findIndex((x) => x.id === item.id);
  const prev = idx > 0 ? ALL_ITEMS[idx - 1] : null;
  const next = idx < ALL_ITEMS.length - 1 ? ALL_ITEMS[idx + 1] : null;
  const isDone = state.completed.has(item.id);

  return `
    <footer class="lesson-footer">
      <div class="complete-bar">
        <div>
          <strong>${isDone ? '학습을 완료했습니다!' : '이 단원 학습을 마치셨나요?'}</strong>
          <div style="font-size:0.83rem;color:var(--text-secondary);">완료 표시를 누르면 사이드바 진도율에 자동 반영됩니다.</div>
        </div>
        <button id="toggle-complete-btn" class="btn-complete${isDone ? ' is-done' : ''}" type="button" data-complete-id="${item.id}">
          ${isDone ? '✓ 완료됨' : '○ 완료로 표시'}
        </button>
      </div>
      <div class="prev-next-row">
        ${
          prev
            ? `<button class="nav-card-btn" type="button" data-nav-item="${prev.id}">
                 <span class="nav-card-dir">← 이전</span>
                 <span class="nav-card-title">${escapeHtml(prev.shortTitle)}</span>
               </button>`
            : '<div></div>'
        }
        ${
          next
            ? `<button class="nav-card-btn is-next" type="button" data-nav-item="${next.id}">
                 <span class="nav-card-dir">다음 →</span>
                 <span class="nav-card-title">${escapeHtml(next.shortTitle)}</span>
               </button>`
            : `<button class="nav-card-btn is-next" type="button" data-nav-home="true">
                 <span class="nav-card-dir">커리큘럼 완주 →</span>
                 <span class="nav-card-title">로드맵 홈으로</span>
               </button>`
        }
      </div>
    </footer>`;
}

function renderLessonView(item) {
  const track = TRACK_MAP.get(item.track);
  const sectionsHtml = item.sections
    .map(
      (sec) => `
      <section class="lesson-section">
        <h2>${escapeHtml(sec.heading)}</h2>
        ${sec.blocks.map((b, i) => renderBlock(b, i)).join('')}
      </section>`
    )
    .join('');

  return `
    <div class="lesson-meta-bar">
      <span class="meta-tag track-${item.track}">${escapeHtml(track.name)} 트랙</span>
      <span class="meta-tag">예상 ${escapeHtml(item.duration)}</span>
      ${item.tags
        .slice(0, 4)
        .map((t) => `<span class="meta-tag">#${escapeHtml(t)}</span>`)
        .join('')}
    </div>
    <h1 class="lesson-title">${escapeHtml(item.title)}</h1>
    <p class="lesson-summary">${escapeHtml(item.summary)}</p>
    ${sectionsHtml}
    ${renderQuiz(item)}
    ${renderPrevNextFooter(item)}
  `;
}

function renderProjectView(item) {
  const track = TRACK_MAP.get(item.track);
  const checks = state.projectChecks[item.id] || {};
  const checkedCount = item.requirements.filter((_, i) => Boolean(checks[i])).length;

  const checklistHtml = item.requirements
    .map((req, i) => {
      const checked = Boolean(checks[i]);
      return `
        <li>
          <label class="project-check-item${checked ? ' is-checked' : ''}">
            <input type="checkbox" data-proj-id="${item.id}" data-req-idx="${i}" ${checked ? 'checked' : ''} />
            <span>${escapeHtml(req)}</span>
          </label>
        </li>`;
    })
    .join('');

  const hintsHtml = item.hints
    .map(
      (h) => `
      <details class="hint-item">
        <summary>${escapeHtml(h.title)}</summary>
        <div class="hint-body">
          <p>${h.html}</p>
          ${h.code ? renderCodeBlock({ code: h.code, lang: h.lang || 'rust' }) : ''}
        </div>
      </details>`
    )
    .join('');

  const solutionTabsHtml = item.solutionFiles
    .map(
      (f, idx) => `
      <button
        class="solution-tab-btn${idx === 0 ? ' is-active' : ''}"
        type="button"
        data-sol-tab="${idx}"
      >${escapeHtml(f.filename)}</button>`
    )
    .join('');

  const solutionPanelsHtml = item.solutionFiles
    .map(
      (f, idx) => `
      <div class="solution-panel" data-sol-panel="${idx}" ${idx === 0 ? '' : 'hidden'}>
        ${renderCodeBlock({ code: f.code, lang: f.lang, filename: f.filename })}
      </div>`
    )
    .join('');

  return `
    <div class="lesson-meta-bar">
      <span class="meta-tag track-${item.track}">${escapeHtml(track.name)} · 미니 프로젝트</span>
      <span class="meta-tag">예상 ${escapeHtml(item.duration)}</span>
    </div>
    <h1 class="lesson-title">${escapeHtml(item.title)}</h1>
    <p class="lesson-summary">${escapeHtml(item.summary)}</p>

    <section class="lesson-section">
      <h2>핵심 활용 개념</h2>
      <div class="lesson-meta-bar">
        ${item.concepts.map((c) => `<span class="meta-tag">${escapeHtml(c)}</span>`).join('')}
      </div>
    </section>

    <section class="lesson-section">
      <h2>구현 요구사항 체크리스트 (${checkedCount}/${item.requirements.length})</h2>
      <p>직접 <code>cargo new</code>로 프로젝트를 만들고 아래 요구사항을 하나씩 구현해 체크해 보세요.</p>
      <ul class="project-checklist">${checklistHtml}</ul>
    </section>

    <section class="lesson-section">
      <h2>단계별 설계 힌트</h2>
      <div class="hints-list">${hintsHtml}</div>
    </section>

    <section class="lesson-section">
      <h2>레퍼런스 완성 코드</h2>
      <p>막히거나 구현 후 Rust다운 패턴과 비교하고 싶을 때 파일 탭을 눌러 확인해 보세요. (표준 라이브러리 기반 코드는 <code>rustc</code>로 실제 컴파일 검증을 마쳤습니다.)</p>
      <div class="solution-tabs" role="tablist">${solutionTabsHtml}</div>
      ${solutionPanelsHtml}
    </section>

    <section class="lesson-section">
      <h2>실행 및 테스트 예시</h2>
      ${renderCodeBlock({
        code: item.runCommand.code,
        lang: 'bash',
        filename: 'Terminal',
        output: item.runCommand.output
      })}
    </section>

    <section class="lesson-section">
      <h2>심화 확장 미션</h2>
      <ul>
        ${item.extensions.map((ext) => `<li>${escapeHtml(ext)}</li>`).join('')}
      </ul>
    </section>

    ${renderPrevNextFooter(item)}
  `;
}

function renderHomeView() {
  const nextUnread = ALL_ITEMS.find((item) => !state.completed.has(item.id)) || ALL_ITEMS[0];
  const doneCount = state.completed.size;

  const trackCardsHtml = TRACKS.map((track) => {
    const items = ALL_ITEMS.filter((i) => i.track === track.id);
    const trackDone = items.filter((i) => state.completed.has(i.id)).length;
    return `
      <section class="track-card">
        <div class="track-card-top">
          <h2 class="track-card-title">
            <span class="track-dot ${track.id}"></span>
            ${escapeHtml(track.fullTitle)}
          </h2>
          <span class="track-card-stat">${trackDone} / ${items.length} 완료</span>
        </div>
        <p class="track-card-desc">${escapeHtml(track.description)}</p>
        <div class="track-lesson-list">
          ${items
            .map((item) => {
              const isDone = state.completed.has(item.id);
              const isProj = item.type === 'project';
              return `
                <button
                  class="track-lesson-chip${isProj ? ' is-project' : ''}"
                  type="button"
                  data-nav-item="${item.id}"
                >
                  <span>${isDone ? '✓' : isProj ? '🛠' : '→'}</span>
                  <span>${escapeHtml(item.shortTitle.replace(/^🛠\s*/, ''))}</span>
                </button>`;
            })
            .join('')}
        </div>
      </section>`;
  }).join('');

  return `
    <section class="hero-section">
      <div class="hero-kicker">Rust Learning Handbook · Python 중급자 맞춤 과정</div>
      <h1 class="hero-title">파이썬 감각 그대로,<br />Rust를 가장 빠르게 체득하는 실전 가이드</h1>
      <p class="hero-lead">
        기초 문법을 처음부터 훑는 대신, 파이썬 중급자가 이미 아는 개념(<code>dataclass</code>, <code>try/except</code>, <code>Protocol</code>, <code>asyncio</code>, <code>pydantic</code>)을 Rust의 소유권·타입·동시성 모델로 직접 번역해 익힙니다.
        <strong>기초 → 중급 → 실전</strong> 11개 레슨과 <strong>4개의 실전 미니 프로젝트</strong>가 하나의 흐름으로 이어집니다.
      </p>
      <div class="hero-actions">
        <button class="btn-primary" type="button" data-nav-item="${nextUnread.id}">
          ${doneCount > 0 ? `이어서 학습하기 (${escapeHtml(nextUnread.shortTitle)})` : '01. 설치와 첫 실행부터 시작하기 →'}
        </button>
        <button class="btn-secondary" type="button" id="hero-cheatsheet-btn">
          Python ↔ Rust 빠른 치트시트
        </button>
      </div>
    </section>

    <div class="roadmap-grid">${trackCardsHtml}</div>

    <section class="callout type-python">
      <div class="callout-title">🐍 이 사이트를 200% 활용하는 방법</div>
      <div>
        각 레슨의 <strong>Python ↔ Rust 비교 코드</strong>로 멘탈 모델을 먼저 맞춘 뒤, 코드 블록의 <strong>복사 버튼</strong>으로 로컬 Cargo 프로젝트에 붙여넣고 직접 수정해 보세요.
        특히 에러 예시(<code>E0382</code>)를 일부러 컴파일해 보며 컴파일러 메시지를 읽는 습관을 들이면 Rust 학습 속도가 2배 빨라집니다.
      </div>
    </section>
  `;
}

function renderSidebar() {
  const container = document.getElementById('sidebar-tracks');
  const q = state.searchQuery.trim().toLowerCase();

  let matchedTotal = 0;
  const html = TRACKS.map((track) => {
    const items = ALL_ITEMS.filter((item) => {
      if (item.track !== track.id) return false;
      if (!q) return true;
      const haystack = `${item.title} ${item.shortTitle} ${item.summary} ${item.tags.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });

    if (items.length === 0) return '';
    matchedTotal += items.length;

    const listHtml = items
      .map((item) => {
        const isActive = state.currentView === item.id;
        const isDone = state.completed.has(item.id);
        const isProj = item.type === 'project';
        return `
          <button
            class="nav-item${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}"
            type="button"
            data-nav-item="${item.id}"
          >
            <span class="nav-check" aria-hidden="true">${isDone ? '✓' : ''}</span>
            <span class="nav-item-text">
              ${isProj ? '<span class="nav-badge-project">PROJECT</span>' : ''}
              ${escapeHtml(item.shortTitle.replace(/^🛠\s*/, ''))}
            </span>
          </button>`;
      })
      .join('');

    return `
      <div class="track-group">
        <div class="track-group-header">
          <span><span class="track-dot ${track.id}"></span>${escapeHtml(track.name)} 트랙</span>
          <span>${items.length}</span>
        </div>
        ${listHtml}
      </div>`;
  }).join('');

  container.innerHTML =
    matchedTotal > 0
      ? html
      : `<div class="empty-search">'${escapeHtml(state.searchQuery)}'에 일치하는 레슨이 없습니다.</div>`;

  // Progress bar update
  const total = ALL_ITEMS.length;
  const done = state.completed.size;
  const pct = Math.round((done / total) * 100);
  document.getElementById('progress-label').textContent = `${done} / ${total} 완료 (${pct}%)`;
  document.getElementById('progress-fill').style.width = `${pct}%`;

  const homeBtn = document.getElementById('nav-home-btn');
  if (homeBtn) {
    homeBtn.classList.toggle('is-active', state.currentView === 'home');
  }
}

function renderCheatsheet() {
  const body = document.getElementById('cheatsheet-body');
  body.innerHTML = CHEATSHEET_CATEGORIES.map(
    (cat) => `
      <section class="cheat-category">
        <h3>${escapeHtml(cat.title)}</h3>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:32%">Python</th>
                <th style="width:36%">Rust</th>
                <th>핵심 포인트</th>
              </tr>
            </thead>
            <tbody>
              ${cat.rows
                .map(
                  (r) => `
                  <tr>
                    <td><code>${escapeHtml(r.py)}</code></td>
                    <td><code>${escapeHtml(r.rs)}</code></td>
                    <td>${escapeHtml(r.note)}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>`
  ).join('');
}

function applyResponsiveComparePanes() {
  const isNarrow = window.innerWidth <= 960;
  document.querySelectorAll('.compare-block').forEach((block) => {
    const activeTabBtn = block.querySelector('.compare-tab-btn.is-active');
    const activeLang = activeTabBtn ? activeTabBtn.dataset.compareTab : 'rust';
    block.querySelectorAll('.compare-pane').forEach((pane) => {
      if (isNarrow) {
        pane.hidden = pane.dataset.pane !== activeLang;
      } else {
        pane.hidden = false;
      }
    });
  });
}

function renderView(scrollToTop = true) {
  codeRegistry = new Map();
  codeSeq = 0;

  const root = document.getElementById('view-root');
  if (state.currentView === 'home') {
    root.innerHTML = renderHomeView();
  } else {
    const item = ITEM_MAP.get(state.currentView);
    if (!item) {
      state.currentView = 'home';
      root.innerHTML = renderHomeView();
    } else if (item.type === 'project') {
      root.innerHTML = renderProjectView(item);
    } else {
      root.innerHTML = renderLessonView(item);
    }
  }

  renderSidebar();
  applyResponsiveComparePanes();

  if (scrollToTop) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

function navigateTo(target, pushHash = true) {
  let nextHash = '#home';
  if (target === 'home' || !ITEM_MAP.has(target)) {
    state.currentView = 'home';
  } else {
    state.currentView = target;
    nextHash = `#item/${target}`;
  }

  if (pushHash) {
    try {
      if (window.location.hash !== nextHash) {
        history.pushState(null, '', nextHash);
      }
    } catch {
      try {
        window.location.hash = nextHash;
      } catch {
        // Ignore in restricted null-origin iframes; in-memory state still navigates
      }
    }
  }

  closeMobileSidebar();
  renderView(true);
}

function parseHashRoute() {
  const h = window.location.hash || '';
  const match = h.match(/^#item\/(.+)$/);
  if (match && ITEM_MAP.has(match[1])) {
    return match[1];
  }
  return 'home';
}

// Theme management
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  writeStorage(STORAGE_KEYS.theme, theme);
}

function initTheme() {
  const saved = readStorage(STORAGE_KEYS.theme, null);
  if (saved === 'dark' || saved === 'light') {
    applyTheme(saved);
    return;
  }
  if (document.documentElement.classList.contains('dark')) {
    applyTheme('dark');
  } else if (document.documentElement.classList.contains('light')) {
    applyTheme('light');
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
  } else {
    applyTheme('light');
  }
}

function toggleTheme() {
  applyTheme(state.theme === 'dark' ? 'light' : 'dark');
}

// Mobile Sidebar Controls
function openMobileSidebar() {
  document.getElementById('sidebar').classList.add('is-open');
  document.getElementById('sidebar-backdrop').classList.add('is-open');
}

function closeMobileSidebar() {
  document.getElementById('sidebar').classList.remove('is-open');
  document.getElementById('sidebar-backdrop').classList.remove('is-open');
}

// Cheatsheet Modal Controls
function openCheatsheet() {
  document.getElementById('cheatsheet-modal').hidden = false;
  closeMobileSidebar();
}

function closeCheatsheet() {
  document.getElementById('cheatsheet-modal').hidden = true;
}

// Clipboard copy helper with textarea fallback
async function copyText(text, btn) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      throw new Error('fallback');
    }
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
  const orig = btn.textContent;
  btn.textContent = '✓ 복사됨';
  btn.classList.add('is-copied');
  setTimeout(() => {
    btn.textContent = orig;
    btn.classList.remove('is-copied');
  }, 1500);
}

function bindEvents() {
  document.getElementById('brand-home-btn').addEventListener('click', () => navigateTo('home'));
  document.getElementById('mobile-brand-btn').addEventListener('click', () => navigateTo('home'));
  document.getElementById('nav-home-btn').addEventListener('click', () => navigateTo('home'));

  document.getElementById('theme-toggle-btn').addEventListener('click', toggleTheme);
  document.getElementById('mobile-theme-btn').addEventListener('click', toggleTheme);

  document.getElementById('mobile-menu-btn').addEventListener('click', openMobileSidebar);
  document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);

  document.getElementById('open-cheatsheet-btn').addEventListener('click', openCheatsheet);
  document.getElementById('close-cheatsheet-btn').addEventListener('click', closeCheatsheet);
  document.getElementById('cheatsheet-modal').addEventListener('click', (e) => {
    if (e.target.id === 'cheatsheet-modal') closeCheatsheet();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCheatsheet();
      closeMobileSidebar();
    }
  });

  document.getElementById('curriculum-search').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderSidebar();
  });

  // Event delegation across sidebar & view-root
  document.addEventListener('click', (e) => {
    const navItemBtn = e.target.closest('[data-nav-item]');
    if (navItemBtn) {
      navigateTo(navItemBtn.dataset.navItem);
      return;
    }

    if (e.target.closest('[data-nav-home]')) {
      navigateTo('home');
      return;
    }

    if (e.target.closest('#hero-cheatsheet-btn')) {
      openCheatsheet();
      return;
    }

    const copyBtn = e.target.closest('[data-copy-id]');
    if (copyBtn) {
      const code = codeRegistry.get(copyBtn.dataset.copyId);
      if (code !== undefined) copyText(code, copyBtn);
      return;
    }

    const toggleOutBtn = e.target.closest('[data-toggle-output]');
    if (toggleOutBtn) {
      const targetPre = document.getElementById(toggleOutBtn.dataset.toggleOutput);
      if (targetPre) {
        const nextHidden = !targetPre.hidden;
        targetPre.hidden = nextHidden;
        toggleOutBtn.setAttribute('aria-expanded', String(!nextHidden));
      }
      return;
    }

    const cmpTabBtn = e.target.closest('[data-compare-tab]');
    if (cmpTabBtn) {
      const container = document.querySelector(`[data-compare-id="${cmpTabBtn.dataset.compareTarget}"]`);
      if (container) {
        container.querySelectorAll('.compare-tab-btn').forEach((b) => b.classList.remove('is-active'));
        cmpTabBtn.classList.add('is-active');
        applyResponsiveComparePanes();
      }
      return;
    }

    const solTabBtn = e.target.closest('[data-sol-tab]');
    if (solTabBtn) {
      const idx = solTabBtn.dataset.solTab;
      const section = solTabBtn.closest('.lesson-section');
      if (section) {
        section.querySelectorAll('.solution-tab-btn').forEach((b) => b.classList.remove('is-active'));
        solTabBtn.classList.add('is-active');
        section.querySelectorAll('.solution-panel').forEach((panel) => {
          panel.hidden = panel.dataset.solPanel !== idx;
        });
      }
      return;
    }

    const quizOptBtn = e.target.closest('[data-quiz-opt]');
    if (quizOptBtn) {
      const itemId = quizOptBtn.dataset.quizItem;
      const optIdx = Number(quizOptBtn.dataset.quizOpt);
      state.quizAnswers[itemId] = optIdx;
      renderView(false);
      return;
    }

    const quizResetBtn = e.target.closest('[data-quiz-reset]');
    if (quizResetBtn) {
      delete state.quizAnswers[quizResetBtn.dataset.quizReset];
      renderView(false);
      return;
    }

    const completeBtn = e.target.closest('[data-complete-id]');
    if (completeBtn) {
      const id = completeBtn.dataset.completeId;
      if (state.completed.has(id)) {
        state.completed.delete(id);
      } else {
        state.completed.add(id);
      }
      writeStorage(STORAGE_KEYS.completed, [...state.completed]);
      renderView(false);
      return;
    }
  });

  // Mini-project checklist persistence
  document.addEventListener('change', (e) => {
    const cb = e.target.closest('input[data-proj-id]');
    if (!cb) return;
    const pid = cb.dataset.projId;
    const idx = cb.dataset.reqIdx;
    if (!state.projectChecks[pid]) state.projectChecks[pid] = {};
    state.projectChecks[pid][idx] = cb.checked;
    writeStorage(STORAGE_KEYS.checklist, state.projectChecks);
    renderView(false);
  });

  window.addEventListener('hashchange', () => {
    const next = parseHashRoute();
    if (next !== state.currentView) {
      state.currentView = next;
      renderView(true);
    }
  });

  window.addEventListener('resize', applyResponsiveComparePanes);
  window.addEventListener('themechange', () => {
    if (document.documentElement.classList.contains('dark')) applyTheme('dark');
    else if (document.documentElement.classList.contains('light')) applyTheme('light');
  });
}

function init() {
  initTheme();
  renderCheatsheet();
  bindEvents();
  state.currentView = parseHashRoute();
  renderView(true);
}

init();
