export const TRACKS = [
  {
    id: 'basics',
    name: '기초',
    fullTitle: 'Track 1 · 기초 — Python에서 Rust로 갈아타기',
    description:
      'rustup·Cargo 개발 환경 구축부터 정적 타입, 표현식, Rust의 심장인 소유권(Ownership)·대여(Borrowing), struct/enum/match까지 익힙니다.'
  },
  {
    id: 'intermediate',
    name: '중급',
    fullTitle: 'Track 2 · 중급 — Rust답게 설계하고 추상화하기',
    description:
      '예외 대신 Option/Result 에러 처리, 컬렉션·제네릭·Trait 추상화, Zero-cost 이터레이터와 라이프타임, 모듈 및 단위 테스트를 마스터합니다.'
  },
  {
    id: 'practical',
    name: '실전',
    fullTitle: 'Track 3 · 실전 — 동시성, 성능, 그리고 Python 생태계 연결',
    description:
      '스마트 포인터, GIL 없는 진짜 멀티스레딩과 async/await, serde JSON 직렬화, PyO3로 Python 병목을 Rust로 가속하는 실전 패턴을 다룹니다.'
  }
];

export const BASICS_ITEMS = [
  {
    id: '01-setup',
    track: 'basics',
    type: 'lesson',
    number: '01',
    title: '설치와 첫 실행: rustup과 Cargo 생태계',
    shortTitle: '01. 설치와 첫 실행 (Cargo)',
    duration: '15분',
    tags: ['rustup', 'cargo', 'Cargo.toml', 'clippy', 'rust-analyzer'],
    summary:
      '파이썬에서 pyenv + uv/poetry + ruff + pytest로 흩어져 있던 도구가 Rust에서는 rustup과 cargo로 깔끔하게 통합되어 있습니다. 설치부터 첫 바이너리 빌드·실행까지 한 번에 끝냅니다.',
    sections: [
      {
        heading: '1. Python 생태계와 Rust 툴체인 1:1 대응',
        blocks: [
          {
            kind: 'p',
            html: '파이썬 중급자라면 가상환경(<code>venv</code>), 패키지 관리자(<code>pip</code>/<code>uv</code>/<code>poetry</code>), 포매터(<code>black</code>/<code>ruff</code>), 테스트 러너(<code>pytest</code>)를 조합해 써보셨을 겁니다. Rust는 이 워크플로우 전체를 공식 툴체인 하나로 제공합니다.'
          },
          {
            kind: 'table',
            headers: ['역할', 'Python 생태계', 'Rust 공식 도구'],
            rows: [
              ['버전 / 툴체인 관리', '<code>pyenv</code>, <code>uv python</code>', '<code>rustup</code>'],
              ['프로젝트·패키지·빌드', '<code>pip</code> / <code>poetry</code> / <code>uv</code>', '<code>cargo</code>'],
              ['설정 파일', '<code>pyproject.toml</code>', '<code>Cargo.toml</code> + <code>Cargo.lock</code>'],
              ['패키지 저장소', 'PyPI', '<code>crates.io</code>'],
              ['린터 & 포매터', '<code>ruff</code> / <code>black</code> / <code>mypy</code>', '<code>cargo clippy</code> & <code>cargo fmt</code>'],
              ['단위 테스트', '<code>pytest</code>', '<code>cargo test</code> (내장)'],
              ['에디터 언어 서버', 'Pylance / Pyright', '<code>rust-analyzer</code> (VS Code 필수 확장)']
            ]
          }
        ]
      },
      {
        heading: '2. rustup으로 Rust 설치하기',
        blocks: [
          {
            kind: 'p',
            html: 'macOS와 Linux에서는 아래 한 줄로 <code>rustc</code>(컴파일러), <code>cargo</code>(빌드 도구), <code>rustfmt</code>, <code>clippy</code>가 모두 설치됩니다. Windows 사용자는 <a href="https://rustup.rs" target="_blank" rel="noopener">rustup.rs</a>에서 <code>rustup-init.exe</code>를 받아 실행하세요 (MSVC C++ 빌드 도구가 함께 필요합니다).'
          },
          {
            kind: 'code',
            lang: 'bash',
            filename: 'Terminal (macOS / Linux)',
            code: `# 1. rustup 공식 설치 스크립트 실행 (기본 옵션 1 선택)
$ curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# 2. 셸 환경변수 반영 후 버전 확인
$ source "$HOME/.cargo/env"
$ rustc --version
$ cargo --version`,
            output: `rustc 1.85.0 (4d91de4e4 2025-02-17)
cargo 1.85.0 (d73d2caf9 2024-12-31)`
          },
          {
            kind: 'callout',
            variant: 'tip',
            title: 'VS Code 추천 세팅',
            html: 'VS Code에서 <strong>rust-analyzer</strong> 확장만 설치하면 타입 추론 인레이 힌트(Inlay Hints), 자동 <code>use</code> 임포트, 컴파일 에러 실시간 밑줄 표시가 즉시 활성화됩니다. Rust는 정적 타입 언어이므로 IDE 피드백을 켜고 학습하는 것이 훨씬 빠릅니다.'
          }
        ]
      },
      {
        heading: '3. 첫 프로젝트 생성 및 Cargo 핵심 명령어',
        blocks: [
          {
            kind: 'p',
            html: '파이썬처럼 단일 <code>.py</code> 파일을 바로 실행할 수도 있지만(<code>rustc main.rs</code>), 실무에서는 거의 항상 <code>cargo new</code>로 프로젝트를 만들고 Cargo 명령으로 작업합니다.'
          },
          {
            kind: 'code',
            lang: 'bash',
            filename: 'Terminal',
            code: `$ cargo new hello_rust
$ cd hello_rust
$ ls -la`,
            output: `Cargo.toml   # 프로젝트 메타데이터 & 의존성 (pyproject.toml 역할)
src/
└── main.rs  # 진입점 소스 파일`
          },
          {
            kind: 'code',
            lang: 'toml',
            filename: 'Cargo.toml',
            code: `[package]
name = "hello_rust"
version = "0.1.0"
edition = "2021"

[dependencies]
# 추후 cargo add serde --features derive 처럼 크레이트를 추가합니다`
          },
          {
            kind: 'code',
            lang: 'rust',
            filename: 'src/main.rs',
            verifiable: true,
            code: `fn main() {
    let language = "Rust";
    let year = 2026;
    println!("Hello, {}! ({}년 첫 빌드 성공)", language, year);
}`,
            output: `Hello, Rust! (2026년 첫 빌드 성공)`
          },
          {
            kind: 'p',
            html: '<code>println!</code> 끝에 붙은 느낌표(<code>!</code>)는 일반 함수가 아니라 <strong>매크로(Macro)</strong>임을 뜻합니다. 컴파일 타임에 포맷 문자열 <code>{}</code>의 개수와 타입을 검사해 주기 때문에, 파이썬 <code>f-string</code>이나 <code>.format()</code>에서 런타임에 터질 오타를 실행 전에 잡아냅니다.'
          },
          {
            kind: 'code',
            lang: 'bash',
            filename: '매일 쓰는 Cargo 5대 명령어',
            code: `$ cargo check            # 바이너리 생성 없이 타입/문법만 초고속 검사 (가장 자주 씀!)
$ cargo run              # 디버그 빌드 후 즉시 실행
$ cargo build --release  # 최적화(O3)된 배포용 바이너리 생성 (target/release/)
$ cargo clippy           # 파이썬 ruff처럼 관용적이지 않은 코드를 지적
$ cargo fmt              # 공식 스타일로 자동 포매팅`
          },
          {
            kind: 'callout',
            variant: 'python',
            title: 'Python 개발자를 위한 핵심 팁: 디버그 vs 릴리스 속도',
            html: '<code>cargo run</code>은 디버그 모드(최적화 꺼짐, 정수 오버플로 검사 켜짐)로 실행됩니다. 벤치마크로 Python과 속도를 비교할 때는 반드시 <code>cargo run --release</code>를 사용하세요. 보통 10배~50배 이상 속도 차이가 납니다.'
          }
        ]
      }
    ],
    quiz: {
      question: 'Rust 프로젝트 작업 중 바이너리 파일을 만들지 않고 타입 오류와 문법만 가장 빠르게 검사하고 싶을 때 사용하는 명령어는?',
      options: [
        'cargo build --release',
        'cargo check',
        'rustc --fast src/main.rs',
        'cargo fmt --check'
      ],
      correctIndex: 1,
      explanation:
        'cargo check는 코드 생성(LLVM 백엔드) 단계를 생략하고 타입·소유권 검사만 수행하므로 개발 중 피드백 루프가 가장 빠릅니다.'
    }
  },

  {
    id: '02-basics-syntax',
    track: 'basics',
    type: 'lesson',
    number: '02',
    title: '변수, 정적 타입, 표현식과 제어 흐름',
    shortTitle: '02. 변수·타입·표현식',
    duration: '20분',
    tags: ['let mut', 'shadowing', 'types', 'expression', 'for', 'slice'],
    summary:
      'Rust의 기본 불변성(let), 정적 타입 추론, 세미콜론 하나로 달라지는 표현식(Expression) 중심 문법, 그리고 제어 흐름을 파이썬과 비교해 익힙니다.',
    sections: [
      {
        heading: '1. 기본이 불변(Immutable)인 변수와 Shadowing',
        blocks: [
          {
            kind: 'p',
            html: '파이썬에서는 모든 변수가 기본적으로 재할당 가능합니다. 반면 Rust는 <strong>기본이 불변(<code>let</code>)</strong>이며, 값을 바꿀 의도가 있을 때만 명시적으로 <code>let mut</code>를 붙입니다. 코드만 읽어도 어떤 상태가 변하는지 한눈에 드러납니다.'
          },
          {
            kind: 'compare',
            title: '불변성, 가변성, 그리고 Shadowing',
            python: `# 파이썬은 모든 변수가 기본적으로 가변(재바인딩 가능)
count = 10
count += 1

# 같은 이름으로 다른 타입을 덮어쓸 수도 있음
raw = "42"
raw = int(raw)  # 동적 타이핑으로 런타임에 타입 변경`,
            rust: `fn main() {
    let x = 10;          // 불변 (x = 11; -> 컴파일 에러!)
    let mut count = 10;  // 가변 명시
    count += 1;

    // Shadowing: let을 다시 써서 새 변수로 가림 (타입 변경 가능!)
    let raw = "42";
    let raw: i32 = raw.parse().expect("숫자 변환 실패");
    println!("x={}, count={}, raw={}", x, count, raw);
}`,
            verifiableRust: true,
            note: 'let mut은 같은 타입 안에서 값을 수정할 때, Shadowing(let 재선언)은 입력값을 파싱·변환해 불변으로 고정할 때 자주 씁니다.'
          }
        ]
      },
      {
        heading: '2. 스칼라·복합 타입과 타입 추론',
        blocks: [
          {
            kind: 'p',
            html: 'Rust는 <strong>강한 정적 타입</strong>이지만 컴파일러의 타입 추론이 매우 뛰어나서, 지역 변수에는 파이썬처럼 타입 어노테이션을 생략하는 경우가 많습니다. 단, <strong>함수 매개변수와 반환 타입에는 반드시 타입을 명시</strong>해야 합니다.'
          },
          {
            kind: 'code',
            lang: 'rust',
            filename: 'src/types_demo.rs',
            verifiable: true,
            code: `fn main() {
    // 정수: i8..i128, u8..u128, 인덱스용 usize (기본 추론: i32)
    let port: u16 = 8080;
    let big_num = 1_000_000_u64; // 밑줄로 자리수 구분 가능

    // 실수(f64 기본), 불리언, 유니코드 스칼라 char(4바이트, 작은따옴표!)
    let pi: f64 = 3.14159;
    let active = true;
    let emoji: char = '🦀';

    // 튜플 (고정 길이, 서로 다른 타입 가능 — 파이썬과 유사)
    let point: (i32, f64, &str) = (10, 20.5, "origin");
    let (px, py, label) = point; // 구조 분해(destructuring)

    // 고정 길이 배열 [T; N] (스택 할당) vs 가변 길이 Vec<T> (힙 할당)
    let fixed: [i32; 3] = [10, 20, 30];
    let slice: &[i32] = &fixed[0..2]; // 슬라이스 참조

    println!("{port} {big_num} {pi} {active} {emoji} -> ({px},{py}) {label}, slice={slice:?}");
}`,
            output: `8080 1000000 3.14159 true 🦀 -> (10,20.5) origin, slice=[10, 20]`
          },
          {
            kind: 'callout',
            variant: 'warn',
            title: '작은따옴표 vs 큰따옴표 & 암시적 형변환 금지',
            html: '파이썬과 달리 Rust에서 <code>\'a\'</code>는 단일 문자(<code>char</code>), <code>"a"</code>는 문자열(<code>&str</code>)입니다. 또한 <code>i32 + f64</code> 같은 묵시적 형변환은 허용되지 않으므로 <code>(x as f64) + y</code>처럼 명시적으로 변환해야 합니다.'
          }
        ]
      },
      {
        heading: '3. 표현식(Expression) 중심 언어와 세미콜론의 의미',
        blocks: [
          {
            kind: 'p',
            html: 'Rust는 거의 모든 블록(<code>{ ... }</code>, <code>if</code>, <code>match</code>)이 <strong>값을 반환하는 표현식</strong>입니다. 블록의 마지막 줄에 <strong>세미콜론(<code>;</code>)을 붙이지 않으면</strong> 그 값이 그대로 반환됩니다. 세미콜론을 붙이면 문장(Statement)이 되어 빈 튜플 <code>()</code>(Python의 <code>None</code>과 유사한 Unit 타입)를 반환합니다.'
          },
          {
            kind: 'code',
            lang: 'rust',
            filename: 'src/expressions.rs',
            verifiable: true,
            highlightLines: [3, 9, 13],
            code: `fn classify_score(score: u32) -> &'static str {
    // if 자체가 표현식이므로 변수에 바로 대입 가능 (삼항 연산자 대체)
    let grade = if score >= 90 {
        "A"
    } else if score >= 80 {
        "B"
    } else {
        "C"
    };
    grade // 세미콜론 없음 => 암시적 return!
}

fn sum_evens(limit: i32) -> i32 {
    let mut total = 0;
    for n in 1..=limit { // 1..=limit은 양 끝 포함 (Python range(1, limit + 1))
        if n % 2 == 0 {
            total += n;
        }
    }
    total
}

fn main() {
    println!("점수 88 => {}", classify_score(88));
    println!("1..=10 짝수 합 => {}", sum_evens(10));
}`,
            output: `점수 88 => B
1..=10 짝수 합 => 30`
          }
        ]
      }
    ],
    quiz: {
      question: '다음 함수는 컴파일될까요?',
      lang: 'rust',
      code: `fn double(n: i32) -> i32 {
    n * 2;
}`,
      options: [
        '정상 컴파일되고 n * 2 값을 반환한다.',
        '컴파일 에러: 세미콜론 때문에 표현식이 문장이 되어 ()를 반환하므로 i32와 타입 불일치.',
        '런타임에 None을 반환한다.',
        'mut 키워드가 없어서 컴파일 에러가 난다.'
      ],
      correctIndex: 1,
      explanation:
        '마지막 줄 n * 2 뒤에 세미콜론(;)이 붙으면 반환값이 Unit 타입 ()이 됩니다. 세미콜론을 제거해 `n * 2`로 쓰거나 `return n * 2;`로 명시해야 합니다.'
    }
  },

  {
    id: '03-ownership',
    track: 'basics',
    type: 'lesson',
    number: '03',
    title: '소유권(Ownership), 이동(Move), 대여(Borrowing)',
    shortTitle: '03. 소유권·이동·대여',
    duration: '30분',
    tags: ['ownership', 'move', 'borrowing', 'String', '&str', 'E0382'],
    summary:
      '파이썬 개발자가 Rust에서 가장 먼저 부딪히는 관문이자, Rust가 GC 없이 메모리 안전성과 C/C++급 성능을 동시에 달성하는 핵심 원리입니다.',
    sections: [
      {
        heading: '1. Python GC vs Rust 소유권 3원칙',
        blocks: [
          {
            kind: 'p',
            html: '파이썬은 모든 객체에 참조 카운트(Reference Count)와 가비지 컬렉터(GC)를 두고 런타임에 메모리를 회수합니다. Rust는 런타임 GC 대신 <strong>컴파일 타임에 소유권 규칙 3가지</strong>를 검사하여 스코프가 끝나는 지점에 자동으로 메모리 해제(<code>Drop</code>) 코드를 삽입합니다. 파이썬의 <code>with open(...) as f:</code>가 <strong>모든 변수에 자동으로 적용된다</strong>고 생각하면 이해가 빠릅니다.'
          },
          {
            kind: 'ul',
            items: [
              '<strong>규칙 1</strong>: Rust의 모든 값은 정확히 하나의 <strong>소유자(Owner)</strong> 변수를 가진다.',
              '<strong>규칙 2</strong>: 소유자가 스코프(<code>{ ... }</code>)를 벗어나면 값은 즉시 해제(<code>drop</code>)된다.',
              '<strong>규칙 3</strong>: 힙 데이터(<code>String</code>, <code>Vec</code> 등)를 다른 변수에 대입하거나 함수로 넘기면 소유권이 <strong>이동(Move)</strong>되며, 기존 변수는 더 이상 쓸 수 없다.'
            ]
          },
          {
            kind: 'code',
            lang: 'rust',
            filename: '컴파일 에러 예시: E0382 (Use of moved value)',
            verifiable: false,
            highlightLines: [3, 4],
            code: `fn main() {
    let s1 = String::from("hello");
    let s2 = s1;          // 힙 포인터 소유권이 s1 -> s2로 이동(Move)!
    println!("{s1}");     // ❌ 컴파일 에러! s1은 이미 무효화됨
}`,
            errorOutput: `error[E0382]: borrow of moved value: \`s1\`
 --> src/main.rs:4:15
  |
2 |     let s1 = String::from("hello");
  |         -- move occurs because \`s1\` has type \`String\`, which does not implement the \`Copy\` trait
3 |     let s2 = s1;
  |              -- value moved here
4 |     println!("{s1}");
  |               ^^^^ value borrowed here after move
  |
help: consider cloning the value if the performance cost is acceptable:
  |
3 |     let s2 = s1.clone();`
          },
          {
            kind: 'callout',
            variant: 'python',
            title: '왜 숫자(i32)는 Move되지 않을까?',
            html: '<code>i32</code>, <code>f64</code>, <code>bool</code>, <code>char</code>처럼 스택에 고정 크기로 올라가는 단순 타입은 <code>Copy</code> 트레이트를 구현하고 있어 대입 시 값 전체가 저렴하게 복사됩니다. 반면 힙 메모리를 관리하는 <code>String</code>, <code>Vec&lt;T&gt;</code>, <code>HashMap</code>은 이중 해제(Double Free)를 막기 위해 기본적으로 Move됩니다.'
          }
        ]
      },
      {
        heading: '2. 대여(Borrowing): 소유권을 넘기지 않고 빌려 쓰기',
        blocks: [
          {
            kind: 'p',
            html: '매번 <code>.clone()</code>으로 깊은 복사를 하면 느려집니다. 대신 참조(<code>&T</code>, <code>&mut T</code>)를 사용해 소유권을 유지한 채 잠시 빌려줄 수 있습니다. 대여 규칙은 데이터베이스의 <strong>Read-Write Lock</strong>과 똑같습니다.'
          },
          {
            kind: 'ul',
            items: [
              '<strong>불변 참조(<code>&T</code>)</strong>: 읽기 전용. 동시에 <strong>여러 개</strong> 존재 가능.',
              '<strong>가변 참조(<code>&mut T</code>)</strong>: 쓰기 가능. 같은 스코프에서 <strong>오직 하나만</strong> 존재 가능(불변 참조와도 공존 불가).',
              '참조는 항상 유효한 데이터를 가리켜야 한다(Dangling Pointer 원천 차단).'
            ]
          },
          {
            kind: 'code',
            lang: 'rust',
            filename: 'src/borrowing.rs',
            verifiable: true,
            code: `// 불변 참조(&str): 읽기만 하므로 소유권을 가져가지 않음
fn byte_len(text: &str) -> usize {
    text.len()
}

// 가변 참조(&mut String): 원본 문자열을 제자리에서 수정
fn append_tag(text: &mut String, tag: &str) {
    text.push_str(" [");
    text.push_str(tag);
    text.push(']');
}

fn main() {
    let mut title = String::from("Rust 소유권 입문");

    // 1. 불변 대여 여러 개 OK
    let r1 = &title;
    let r2 = &title;
    println!("읽기: '{}' / 길이: {} bytes", r1, byte_len(r2));
    // (NLL: r1, r2는 이 줄 이후 사용되지 않으므로 대여 종료!)

    // 2. 가변 대여 OK
    append_tag(&mut title, "v1");
    println!("수정 후: {}", title);
}`,
            output: `읽기: 'Rust 소유권 입문' / 길이: 24 bytes
수정 후: Rust 소유권 입문 [v1]`
          }
        ]
      },
      {
        heading: '3. String vs &str: 언제 무엇을 쓸까?',
        blocks: [
          {
            kind: 'p',
            html: '파이썬에는 <code>str</code> 하나뿐이지만 Rust에는 대표적으로 <code>String</code>과 <code>&str</code> 두 가지가 있습니다. 이 차이를 초기에 잡으면 절반은 성공입니다.'
          },
          {
            kind: 'table',
            headers: ['구분', 'String', '&str (문자열 슬라이스)'],
            rows: [
              ['소유권', '힙 메모리를 직접 <strong>소유</strong>함 (수정·확장 가능)', '어딘가에 있는 UTF-8 바이트를 <strong>빌려 봄</strong> (읽기 전용 뷰)'],
              ['메모리 구조', '포인터 + 길이(len) + 용량(capacity)', '포인터 + 길이(len)'],
              ['주로 쓰는 곳', '구조체 필드, 파일/네트워크에서 새로 읽은 문자열 반환', '<strong>함수 매개변수</strong> (<code>String</code>과 문자열 리터럴 모두 수용!)']
            ]
          },
          {
            kind: 'callout',
            variant: 'tip',
            title: '실무 황금률',
            html: '읽기 전용 문자열을 받는 함수 파라미터는 <code>&String</code> 대신 항상 <code>&str</code>로 선언하세요. <code>&String</code>은 자동 역참조 강제(Deref Coercion) 덕분에 <code>&str</code> 자리에 그대로 넘길 수 있고, 문자열 리터럴 <code>"hello"</code>도 추가 할당 없이 바로 넘길 수 있습니다.'
          }
        ]
      }
    ],
    quiz: {
      question: '다음 코드가 컴파일 에러를 일으키는 정확한 이유는?',
      lang: 'rust',
      code: `let mut nums = vec![1, 2, 3];
let first = &nums[0];
nums.push(4);
println!("{}", first);`,
      options: [
        'vec! 매크로는 불변 벡터만 생성하기 때문에',
        '불변 참조(first)가 살아있는 상태에서 nums.push(4)가 가변 대여를 시도했기 때문에 (재할당 시 first가 무효화될 위험 차단)',
        'println!이 정수 참조를 출력할 수 없기 때문에',
        'nums[0]이 Option을 반환하기 때문에'
      ],
      correctIndex: 1,
      explanation:
        'nums.push(4)는 벡터 용량이 부족하면 힙 메모리를 새 주소로 재할당합니다. 그러면 기존 first 참조가 해제된 메모리를 가리키는 댕글링 포인터가 되므로, Borrow Checker가 컴파일 타임에 이를 원천 차단합니다.'
    }
  },

  {
    id: '04-structs-enums',
    track: 'basics',
    type: 'lesson',
    number: '04',
    title: '구조체(struct), 열거형(enum) & 패턴 매칭(match)',
    shortTitle: '04. struct · enum · match',
    duration: '25분',
    tags: ['struct', 'impl', 'enum', 'match', 'if let', 'ADT'],
    summary:
      'Rust에는 클래스 상속이 없습니다. 대신 struct + impl로 데이터와 동작을 묶고, 데이터를 품는 강력한 enum과 완전한 match 분기로 버그 없는 상태 모델을 만듭니다.',
    sections: [
      {
        heading: '1. struct + impl vs Python @dataclass',
        blocks: [
          {
            kind: 'p',
            html: '파이썬의 <code>@dataclass</code>에 메서드를 붙인 형태가 Rust의 <code>struct</code> + <code>impl</code> 블록과 거의 일치합니다. 메서드의 첫 매개변수로 <code>&self</code>(읽기), <code>&mut self</code>(수정), <code>self</code>(소유권 소비)를 명시하는 점이 파이썬의 <code>self</code>보다 훨씬 명확합니다.'
          },
          {
            kind: 'compare',
            title: 'Python dataclass vs Rust struct + impl',
            python: `from dataclasses import dataclass

@dataclass
class User:
    name: str
    credits: int = 0

    def add_credits(self, amount: int) -> None:
        self.credits += amount

    def summary(self) -> str:
        return f"{self.name}: {self.credits}pt"`,
            rust: `#[derive(Debug)]
struct User {
    name: String,
    credits: u32,
}

impl User {
    // 연관 함수 (Python의 @classmethod / 생성자 역할)
    fn new(name: impl Into<String>) -> Self {
        Self { name: name.into(), credits: 0 }
    }

    fn add_credits(&mut self, amount: u32) {
        self.credits += amount;
    }

    fn summary(&self) -> String {
        format!("{}: {}pt", self.name, self.credits)
    }
}

fn main() {
    let mut u = User::new("Ada");
    u.add_credits(120);
    println!("{}", u.summary());
}`,
            verifiableRust: true,
            note: '#[derive(Debug)] 매크로를 붙이면 파이썬 dataclass의 __repr__처럼 {:?} 포맷으로 구조체를 바로 출력할 수 있습니다.'
          }
        ]
      },
      {
        heading: '2. 데이터를 품는 Enum (Algebraic Data Types) & match',
        blocks: [
          {
            kind: 'p',
            html: '파이썬의 <code>enum.Enum</code>은 단순 상수 집합이지만, Rust의 <code>enum</code>은 <strong>각 배리언트(Variant)마다 서로 다른 타입의 데이터를 직접 담을 수 있는 태그드 유니온(Tagged Union)</strong>입니다. 여기에 <code>match</code>를 결합하면 모든 경우의 수를 빠짐없이 처리했는지 컴파일러가 보증합니다.'
          },
          {
            kind: 'code',
            lang: 'rust',
            filename: 'src/enum_match.rs',
            verifiable: true,
            code: `#[derive(Debug)]
enum ApiEvent {
    Connected,
    Message { user: String, body: String },
    RateLimited(u64), // 대기 시간(초)
    Disconnected(String),
}

fn handle(event: &ApiEvent) -> String {
    match event {
        ApiEvent::Connected => "세션 연결됨".to_string(),
        ApiEvent::Message { user, body } => format!("[{user}] {body}"),
        ApiEvent::RateLimited(secs) if *secs > 60 => {
            format!("장기 제한: {secs}초 후 재시도")
        }
        ApiEvent::RateLimited(secs) => format!("{secs}초 대기 필요"),
        ApiEvent::Disconnected(reason) => format!("연결 종료: {reason}"),
    }
}

fn main() {
    let events = vec![
        ApiEvent::Connected,
        ApiEvent::Message {
            user: "py_dev".into(),
            body: "Rust enum 정말 강력하네요!".into(),
        },
        ApiEvent::RateLimited(90),
        ApiEvent::Disconnected("idle timeout".into()),
    ];

    for ev in &events {
        println!("{}", handle(ev));
    }

    // 한 가지 패턴만 관심 있을 때는 if let 사용
    if let ApiEvent::RateLimited(sec) = events[2] {
        println!("백오프 타이머 설정: {sec}s");
    }
}`,
            output: `세션 연결됨
[py_dev] Rust enum 정말 강력하네요!
장기 제한: 90초 후 재시도
연결 종료: idle timeout
백오프 타이머 설정: 90s`
          },
          {
            kind: 'callout',
            variant: 'tip',
            title: '불가능한 상태를 타입으로 원천 차단하기',
            html: '파이썬에서 <code>status: str</code>, <code>error_msg: Optional[str]</code>, <code>retry_after: Optional[int]</code>를 한 클래스에 몰아넣으면 <code>status="ok"</code>인데 <code>error_msg</code>가 차 있는 모순 상태가 생깁니다. Rust에서는 <code>enum</code>으로 각 상태에 필요한 데이터만 묶어 모순 자체를 컴파일 불가능하게 설계합니다.'
          }
        ]
      }
    ],
    quiz: {
      question: 'ApiEvent enum에 새 배리언트 `Timeout`을 추가했는데, 기존 match 블록에 `Timeout` 분기를 추가하지 않으면 어떻게 될까요?',
      options: [
        '런타임에 None을 반환하고 넘어간다.',
        '와일드카드(_)가 없는 한 컴파일 에러가 발생하여 누락된 분기를 즉시 알려준다.',
        '경고(warning)만 출력하고 빌드된다.',
        '패닉(panic!)으로 프로그램이 종료된다.'
      ],
      correctIndex: 1,
      explanation:
        'Rust의 match는 완전성 검사(Exhaustiveness Checking)를 수행합니다. 덕분에 리팩토링 중 새 상태를 추가할 때 처리가 누락된 모든 코드를 컴파일러가 100% 찾아줍니다.'
    }
  },

  {
    id: 'project-01-todo',
    track: 'basics',
    type: 'project',
    number: 'P1',
    title: '미니 프로젝트 1: CLI 인터랙티브 할 일(Todo) 관리자',
    shortTitle: '🛠 P1. CLI Todo 관리자',
    duration: '40분',
    tags: ['미니프로젝트', '기초', 'CLI', 'enum', 'Vec', '소유권', 'std::io'],
    summary:
      '기초 트랙에서 배운 Cargo, String/&str, 소유권·대여, struct/enum/match를 총동원해 터미널에서 명령어를 입력받아 작업을 관리하는 인터랙티브 CLI 앱을 직접 완성합니다.',
    concepts: ['struct + impl', 'enum Command 파싱', 'match 완전성 분기', 'Vec<Task> 가변 대여', 'std::io stdin 처리'],
    requirements: [
      'Task 구조체 정의: id(usize), title(String), done(bool) 필드와 완료 상태 포맷 메서드 구현',
      'Command 열거형 정의: Add(String), List, Done(usize), Remove(usize), Help, Quit 배리언트 구성',
      '사용자 입력 한 줄(&str)을 파싱해 Option<Command> 또는 Result<Command, String>으로 변환하는 parse_command 함수 구현',
      'TodoStore 구조체로 작업 목록(Vec<Task>)과 next_id를 소유하고 add/list/mark_done/remove 메서드 구현',
      'REPL 루프(loop)에서 `todo> ` 프롬프트를 출력하고 quit 입력 시 깔끔하게 종료'
    ],
    hints: [
      {
        title: '힌트 1: 입력 문자열 파싱 시 split_once 활용하기',
        html: '파이썬의 <code>line.strip().split(" ", 1)</code>은 Rust에서 <code>line.trim().split_once(\' \')</code>로 깔끔하게 대응됩니다. 첫 토큰(명령어)과 나머지 인자(제목에 공백이 포함될 수 있음)를 복사 없이 <code>&str</code> 슬라이스로 분리할 수 있습니다.',
        lang: 'rust',
        code: `let trimmed = input.trim();
let (cmd, arg) = match trimmed.split_once(' ') {
    Some((c, rest)) => (c, rest.trim()),
    None => (trimmed, ""),
};`
      },
      {
        title: '힌트 2: ID로 작업 찾기 (iter_mut & position)',
        html: '완료 처리는 <code>self.tasks.iter_mut().find(|t| t.id == id)</code>로 가변 참조를 얻어 <code>task.done = true</code>로 바꾸고, 삭제는 <code>self.tasks.iter().position(|t| t.id == id)</code>로 인덱스를 찾아 <code>self.tasks.remove(idx)</code>를 호출하면 안전합니다.'
      }
    ],
    solutionFiles: [
      {
        filename: 'Cargo.toml',
        lang: 'toml',
        code: `[package]
name = "cli_todo"
version = "0.1.0"
edition = "2021"`
      },
      {
        filename: 'src/main.rs',
        lang: 'rust',
        verifiable: true,
        code: `use std::io::{self, Write};

#[derive(Debug)]
struct Task {
    id: usize,
    title: String,
    done: bool,
}

impl Task {
    fn format_line(&self) -> String {
        let mark = if self.done { "x" } else { " " };
        format!("#{:02} [{}] {}", self.id, mark, self.title)
    }
}

enum Command {
    Add(String),
    List,
    Done(usize),
    Remove(usize),
    Help,
    Quit,
}

struct TodoStore {
    next_id: usize,
    tasks: Vec<Task>,
}

impl TodoStore {
    fn new() -> Self {
        Self {
            next_id: 1,
            tasks: Vec::new(),
        }
    }

    fn add(&mut self, title: String) -> usize {
        let id = self.next_id;
        self.next_id += 1;
        self.tasks.push(Task {
            id,
            title,
            done: false,
        });
        id
    }

    fn list(&self) {
        if self.tasks.is_empty() {
            println!("(등록된 할 일이 없습니다)");
            return;
        }
        for task in &self.tasks {
            println!("  {}", task.format_line());
        }
    }

    fn mark_done(&mut self, id: usize) -> bool {
        if let Some(task) = self.tasks.iter_mut().find(|t| t.id == id) {
            task.done = true;
            true
        } else {
            false
        }
    }

    fn remove(&mut self, id: usize) -> Option<Task> {
        let idx = self.tasks.iter().position(|t| t.id == id)?;
        Some(self.tasks.remove(idx))
    }
}

fn parse_command(input: &str) -> Result<Command, String> {
    let trimmed = input.trim();
    if trimmed.is_empty() {
        return Err("명령어를 입력하세요. (도움말: help)".to_string());
    }

    let (verb, arg) = match trimmed.split_once(' ') {
        Some((v, rest)) => (v, rest.trim()),
        None => (trimmed, ""),
    };

    match verb {
        "add" => {
            if arg.is_empty() {
                Err("사용법: add <할 일 내용>".to_string())
            } else {
                Ok(Command::Add(arg.to_string()))
            }
        }
        "list" | "ls" => Ok(Command::List),
        "done" => arg
            .parse::<usize>()
            .map(Command::Done)
            .map_err(|_| "사용법: done <숫자 ID>".to_string()),
        "rm" | "remove" => arg
            .parse::<usize>()
            .map(Command::Remove)
            .map_err(|_| "사용법: rm <숫자 ID>".to_string()),
        "help" => Ok(Command::Help),
        "quit" | "exit" => Ok(Command::Quit),
        other => Err(format!("알 수 없는 명령어: '{other}' (help 입력)")),
    }
}

fn print_help() {
    println!("명령어: add <내용> | list | done <ID> | rm <ID> | help | quit");
}

fn main() {
    let mut store = TodoStore::new();
    let stdin = io::stdin();
    let mut line = String::new();

    println!("=== Rust CLI Todo 관리자 ===");
    print_help();

    loop {
        print!("todo> ");
        let _ = io::stdout().flush();

        line.clear();
        match stdin.read_line(&mut line) {
            Ok(0) => break, // EOF (Ctrl+D)
            Ok(_) => {}
            Err(e) => {
                eprintln!("입력 오류: {e}");
                break;
            }
        }

        match parse_command(&line) {
            Ok(Command::Add(title)) => {
                let id = store.add(title);
                println!("✓ #{id:02} 항목이 추가되었습니다.");
            }
            Ok(Command::List) => store.list(),
            Ok(Command::Done(id)) => {
                if store.mark_done(id) {
                    println!("✓ #{id:02} 완료 처리됨.");
                } else {
                    println!("! #{id:02} 항목을 찾을 수 없습니다.");
                }
            }
            Ok(Command::Remove(id)) => match store.remove(id) {
                Some(removed) => println!("✓ 삭제됨: {}", removed.title),
                None => println!("! #{id:02} 항목을 찾을 수 없습니다."),
            },
            Ok(Command::Help) => print_help(),
            Ok(Command::Quit) => {
                println!("종료합니다.");
                break;
            }
            Err(msg) => println!("! {msg}"),
        }
    }
}`
      }
    ],
    runCommand: {
      code: `$ cargo run`,
      output: `=== Rust CLI Todo 관리자 ===
명령어: add <내용> | list | done <ID> | rm <ID> | help | quit
todo> add Rust 소유권 복습하기
✓ #01 항목이 추가되었습니다.
todo> add minigrep 설계 초안 쓰기
✓ #02 항목이 추가되었습니다.
todo> done 1
✓ #01 완료 처리됨.
todo> list
  #01 [x] Rust 소유권 복습하기
  #02 [ ] minigrep 설계 초안 쓰기
todo> quit
종료합니다.`
    },
    extensions: [
      '완료된 항목만 숨기는 `list --pending` 옵션을 추가해 보세요.',
      '프로그램 종료 시 작업 목록을 텍스트 파일(`tasks.txt`)에 저장하고 시작 시 불러오도록 확장해 보세요 (중급 레슨 05 학습 후 도전 추천).'
    ]
  }
];
