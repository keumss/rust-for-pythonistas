export const INTERMEDIATE_ITEMS = [
  {
    id: '05-error-handling',
    track: 'intermediate',
    type: 'lesson',
    number: '05',
    title: '에러 처리: Option<T>, Result<T, E> 그리고 ? 연산자',
    shortTitle: '05. Option · Result · ?',
    duration: '25분',
    tags: ['Option', 'Result', '? operator', 'unwrap', 'custom error', 'From'],
    summary:
      'Rust에는 None 참조 오류(AttributeError)도, 예측 불가능한 런타임 예외(try/except)도 없습니다. 실패 가능성을 타입 시스템에 담아 컴파일러와 함께 안전하게 전파하는 방법을 배웁니다.',
    sections: [
      {
        heading: '1. None과 try/except가 사라진 자리',
        blocks: [
          {
            kind: 'p',
            html: '파이썬에서는 함수가 <code>None</code>을 반환할 수도 있고, 문서에 안 적힌 <code>ValueError</code>나 <code>FileNotFoundError</code>를 던질 수도 있습니다. Rust는 두 가지 표준 <code>enum</code>으로 이 불확실성을 타입 시그니처에 명시합니다.'
          },
          {
            kind: 'ul',
            items: [
              '<code>Option&lt;T&gt;</code>: 값이 있을 수도(<code>Some(T)</code>), 없을 수도(<code>None</code>) 있음. (파이썬 <code>T | None</code>을 강제 체크)',
              '<code>Result&lt;T, E&gt;</code>: 성공 값(<code>Ok(T)</code>) 또는 실패 이유(<code>Err(E)</code>)를 반환. (예외 대신 반환값으로 에러 전달)'
            ]
          },
          {
            kind: 'compare',
            title: 'Python try/except vs Rust Result + ? 연산자',
            python: `def read_port(path: str) -> int:
    try:
        with open(path, encoding="utf-8") as f:
            text = f.read().strip()
        return int(text)
    except (OSError, ValueError) as exc:
        raise RuntimeError(f"설정 읽기 실패: {exc}") from exc`,
            rust: `use std::fs;
use std::num::ParseIntError;

#[derive(Debug)]
enum ConfigError {
    Io(std::io::Error),
    Parse(ParseIntError),
}

impl From<std::io::Error> for ConfigError {
    fn from(e: std::io::Error) -> Self { Self::Io(e) }
}
impl From<ParseIntError> for ConfigError {
    fn from(e: ParseIntError) -> Self { Self::Parse(e) }
}

fn read_port(path: &str) -> Result<u16, ConfigError> {
    let text = fs::read_to_string(path)?; // 실패 시 Err(Io)로 즉시 반환!
    let port = text.trim().parse::<u16>()?; // 실패 시 Err(Parse)로 자동 변환 후 반환!
    Ok(port)
}

fn main() {
    match read_port("missing_port.txt") {
        Ok(p) => println!("포트: {p}"),
        Err(ConfigError::Io(e)) => println!("파일 I/O 오류: {e}"),
        Err(ConfigError::Parse(e)) => println!("포트 숫자 파싱 오류: {e}"),
    }
}`,
            verifiableRust: true,
            note: '`?` 연산자는 Result가 Ok(v)면 v를 꺼내고, Err(e)면 From 트레이트로 에러 타입을 자동 변환한 뒤 함수에서 즉시 return Err(...) 합니다.'
          }
        ]
      },
      {
        heading: '2. 콤비네이터(.map, .and_then, .unwrap_or)와 unwrap 규칙',
        blocks: [
          {
            kind: 'p',
            html: '<code>match</code>를 매번 길게 쓰지 않아도 <code>Option</code>과 <code>Result</code>는 함수형 콤비네이터 메서드를 풍부하게 제공합니다.'
          },
          {
            kind: 'code',
            lang: 'rust',
            filename: 'src/combinators.rs',
            verifiable: true,
            code: `fn parse_timeout(raw: Option<&str>) -> u64 {
    raw.map(str::trim)                  // Option<&str>
        .and_then(|s| s.parse().ok())   // Result -> Option 변환 후 평탄화
        .filter(|&sec| sec > 0)         // 0 이하 제외
        .unwrap_or(30)                  // 기본값 30초
}

fn main() {
    assert_eq!(parse_timeout(Some(" 15 ")), 15);
    assert_eq!(parse_timeout(Some("0")), 30);
    assert_eq!(parse_timeout(Some("abc")), 30);
    assert_eq!(parse_timeout(None), 30);
    println!("모든 타임아웃 파싱 검증 완료!");
}`,
            output: `모든 타임아웃 파싱 검증 완료!`
          },
          {
            kind: 'callout',
            variant: 'warn',
            title: '.unwrap() / .expect()는 언제 써도 될까?',
            html: '<code>.unwrap()</code>은 값이 <code>None</code>/<code>Err</code>이면 프로그램을 즉시 크래시(<code>panic!</code>)시킵니다. 프로덕션 코드에서는 <code>?</code>나 <code>unwrap_or</code>를 쓰고, <code>.expect("명확한 불변식 이유")</code>는 테스트 코드나 프로토타입, 논리적으로 절대 실패할 수 없는 경우에만 제한적으로 사용하세요. 실무 앱에서는 <code>anyhow</code>(애플리케이션)와 <code>thiserror</code>(라이브러리) 크레이트가 에러 보일러플레이트를 크게 줄여줍니다.'
          }
        ]
      }
    ],
    quiz: {
      question: '`?` 연산자를 사용할 수 있는 함수의 조건으로 올바른 것은?',
      options: [
        '아무 함수에서나 사용할 수 있으며 에러 시 자동으로 panic!을 일으킨다.',
        '반환 타입이 Result 또는 Option(호환 가능한 타입)인 함수 내부에서만 사용할 수 있다.',
        'unsafe 블록 내부에서만 사용할 수 있다.',
        'async 함수 내부에서만 사용할 수 있다.'
      ],
      correctIndex: 1,
      explanation:
        '`?`는 에러를 호출자에게 조기 반환(early return)하는 연산자이므로, 감싸고 있는 함수 역시 Result(또는 Option)를 반환해야 합니다. (`fn main() -> Result<(), Box<dyn std::error::Error>>`처럼 main에서도 활용 가능합니다!)'
    }
  },

  {
    id: '06-collections-traits',
    track: 'intermediate',
    type: 'lesson',
    number: '06',
    title: '컬렉션(Vec·HashMap), 제네릭 & 트레이트(Trait)',
    shortTitle: '06. 컬렉션 · 제네릭 · Trait',
    duration: '30분',
    tags: ['Vec', 'HashMap', 'entry', 'generics', 'trait', 'impl Trait', 'dyn Trait'],
    summary:
      'Python의 dict/defaultdict/Counter를 대체하는 HashMap의 entry API와, 상속 대신 Rust 다형성의 핵심을 담당하는 제네릭·Trait 시스템을 이해합니다.',
    sections: [
      {
        heading: '1. HashMap::entry — Python Counter & defaultdict의 Rust 버전',
        blocks: [
          {
            kind: 'compare',
            title: '단어 빈도 집계: Python Counter vs Rust HashMap::entry',
            python: `from collections import Counter

text = "rust python rust cargo python rust"
counts = Counter(text.split())
for word, n in counts.most_common():
    print(f"{word}: {n}")`,
            rust: `use std::collections::HashMap;

fn main() {
    let text = "rust python rust cargo python rust";
    let mut counts: HashMap<&str, usize> = HashMap::new();

    for word in text.split_whitespace() {
        // 키가 없으면 0을 삽입하고, 값의 가변 참조(&mut usize)를 반환
        *counts.entry(word).or_insert(0) += 1;
    }

    let mut pairs: Vec<(&&str, &usize)> = counts.iter().collect();
    pairs.sort_by(|a, b| b.1.cmp(a.1).then_with(|| a.0.cmp(b.0)));

    for (word, n) in pairs {
        println!("{word}: {n}");
    }
}`,
            verifiableRust: true,
            note: 'entry API는 해시 조회를 딱 한 번만 수행하면서 조회·삽입·수정을 동시에 처리하므로, 파이썬에서 if key in d: ... else: ... 보다 간결하고 빠릅니다.'
          }
        ]
      },
      {
        heading: '2. Trait: Python Protocol + 믹스인, 그리고 정적 vs 동적 디스패치',
        blocks: [
          {
            kind: 'p',
            html: 'Rust의 <code>trait</code>은 파이썬의 <code>typing.Protocol</code>이나 <code>ABC</code>와 비슷하지만 훨씬 강력합니다. 이미 존재하는 외부 타입에도 내가 정의한 트레이트를 구현할 수 있고, 기본 메서드 구현도 제공할 수 있습니다.'
          },
          {
            kind: 'code',
            lang: 'rust',
            filename: 'src/traits_demo.rs',
            verifiable: true,
            highlightLines: [1, 21, 26],
            code: `trait Summarizable {
    fn headline(&self) -> String;

    // 기본 구현 제공 가능
    fn preview(&self) -> String {
        format!("[요약] {}", self.headline())
    }
}

struct Article { title: String, author: String }
struct Metric { name: String, latency_ms: f64 }

impl Summarizable for Article {
    fn headline(&self) -> String {
        format!("{} (by {})", self.title, self.author)
    }
}

impl Summarizable for Metric {
    fn headline(&self) -> String {
        format!("{}: {:.1}ms", self.name, self.latency_ms)
    }
}

// 1) 정적 디스패치 (제네릭 / impl Trait): 컴파일 시 타입별로 특수화 -> 런타임 비용 0!
fn print_static(item: &impl Summarizable) {
    println!("Static  => {}", item.preview());
}

// 2) 동적 디스패치 (트레이트 객체 &dyn Trait): 서로 다른 타입을 하나의 Vec에 담을 때!
fn print_all(items: &[Box<dyn Summarizable>]) {
    for item in items {
        println!("Dynamic => {}", item.preview());
    }
}

fn main() {
    let a = Article { title: "Rust 입문".into(), author: "Kim".into() };
    print_static(&a);

    let mixed: Vec<Box<dyn Summarizable>> = vec![
        Box::new(a),
        Box::new(Metric { name: "api_p99".into(), latency_ms: 12.4 }),
    ];
    print_all(&mixed);
}`,
            output: `Static  => [요약] Rust 입문 (by Kim)
Dynamic => [요약] Rust 입문 (by Kim)
Dynamic => [요약] api_p99: 12.4ms`
          },
          {
            kind: 'callout',
            variant: 'python',
            title: '단형화(Monomorphization)가 빠른 이유',
            html: '파이썬은 모든 메서드 호출이 런타임 딕셔너리 조회를 거칩니다. 반면 Rust의 제네릭(<code>fn f&lt;T: Summarizable&gt;</code> 또는 <code>&amp;impl Summarizable</code>)은 컴파일 타임에 <code>Article</code>용·<code>Metric</code>용 기계어 함수를 따로 생성하고 인라이닝하므로 추상화 비용이 0입니다. 이종 컬렉션(<code>Vec&lt;Box&lt;dyn Trait&gt;&gt;</code>)이 필요할 때만 동적 디스패치를 선택합니다.'
          }
        ]
      }
    ],
    quiz: {
      question: '서로 다른 구조체 `Article`과 `Metric`(둘 다 `Summarizable` 구현)을 하나의 `Vec`에 함께 담으려면 어떤 타입을 써야 할까요?',
      options: [
        'Vec<Summarizable>',
        'Vec<impl Summarizable>',
        'Vec<Box<dyn Summarizable>>',
        'Vec<&mut Summarizable>'
      ],
      correctIndex: 2,
      explanation:
        'Article과 Metric은 메모리 크기가 다르므로 Vec에 직접 넣을 수 없습니다. 힙 포인터(Box)와 가상 함수 테이블을 묶은 트레이트 객체 `Box<dyn Summarizable>`로 크기를 고정(Sized)해야 이종 컬렉션을 구성할 수 있습니다.'
    }
  },

  {
    id: '07-iterators-lifetimes',
    track: 'intermediate',
    type: 'lesson',
    number: '07',
    title: '클로저, 이터레이터(Iterator) & 라이프타임(\'a)',
    shortTitle: '07. 이터레이터 & 라이프타임',
    duration: '30분',
    tags: ['iterator', 'closure', 'zero-cost', 'lifetime', 'elision'],
    summary:
      'Python의 List Comprehension보다 빠르면서도 똑같이 표현력 있는 Rust Iterator 파이프라인과, 많은 초심자가 두려워하는 라이프타임(\'a)을 실전 감각으로 명쾌하게 정리합니다.',
    sections: [
      {
        heading: '1. Python Comprehension ↔ Rust Iterator 체이닝',
        blocks: [
          {
            kind: 'p',
            html: 'Rust의 이터레이터는 파이썬의 제너레이터처럼 <strong>지연 평가(Lazy)</strong>되며, <code>.collect()</code>·<code>.sum()</code> 같은 소비자를 호출하기 전까지 아무 일도 하지 않습니다. 놀라운 점은 컴파일러가 체이닝된 <code>.filter().map().sum()</code>을 손으로 짠 단일 <code>for</code> 루프와 동일한 기계어로 최적화한다는 것입니다(Zero-cost Abstraction).'
          },
          {
            kind: 'compare',
            title: '필터링 + 변환 + 집계 파이프라인',
            python: `prices = [1200, 500, 3400, 800, 2100]
# 1000원 이상 상품에 10% 할인을 적용한 총합
discounted = [int(p * 0.9) for p in prices if p >= 1000]
total = sum(discounted)`,
            rust: `fn main() {
    let prices = vec![1200, 500, 3400, 800, 2100];

    // 중간 Vec 할당 없이 단일 루프로 최적화됨!
    let total: i32 = prices
        .iter()                      // &i32 빌림 (prices 소유권 유지)
        .copied()                    // i32 값으로 복사
        .filter(|&p| p >= 1000)      // 클로저 필터
        .map(|p| p * 9 / 10)         // 10% 할인
        .sum();

    println!("총합: {total}원 (원본 길이 유지: {})", prices.len());
}`,
            verifiableRust: true,
            note: '`.iter()`는 &T를, `.iter_mut()`은 &mut T를, `.into_iter()`는 소유권(T)을 소비하며 순회합니다.'
          }
        ]
      },
      {
        heading: '2. 라이프타임(\'a) 완벽 감각 잡기',
        blocks: [
          {
            kind: 'p',
            html: '라이프타임 어노테이션(<code>\'a</code>)은 변수의 수명을 <strong>늘리는 기능이 아닙니다</strong>. "반환되는 참조가 입력 참조들 중 어느 것보다 오래 살지 않는다"는 <strong>관계(계약)를 컴파일러에게 알려주는 라벨</strong>입니다.'
          },
          {
            kind: 'code',
            lang: 'rust',
            filename: 'src/lifetimes.rs',
            verifiable: true,
            highlightLines: [2, 11],
            code: `// x와 y 중 어느 쪽이 반환될지 컴파일러는 본문을 보지 않고 시그니처만 검사한다.
// => 반환 참조는 x와 y 중 '더 짧은' 수명 'a 동안만 유효함을 명시!
fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

// 구조체가 참조를 품을 때도 구조체가 참조 대상보다 오래 살 수 없음을 표시
struct LogExcerpt<'a> {
    first_line: &'a str,
}

fn main() {
    let a = String::from("rust-analyzer");
    let b = String::from("cargo");
    println!("더 긴 문자열: {}", longest(&a, &b));

    let raw = String::from("ERROR 502 Bad Gateway\nretry=3");
    let excerpt = LogExcerpt {
        first_line: raw.lines().next().unwrap_or(""),
    };
    println!("요약: {}", excerpt.first_line);
}`,
            output: `더 긴 문자열: rust-analyzer
요약: ERROR 502 Bad Gateway`
          },
          {
            kind: 'callout',
            variant: 'tip',
            title: '실전 판단 기준: 구조체에 &str을 넣을까, String을 넣을까?',
            html: '초중급 단계에서는 <strong>구조체 필드는 기본적으로 소유 타입(<code>String</code>, <code>Vec&lt;T&gt;</code>)으로 설계</strong>하세요. 라이프타임 전염을 피하면서 코드가 훨씬 단순해집니다. 반대로 대용량 파일 파서나 제로-카피 뷰처럼 할당 비용을 극한으로 줄여야 하는 경우에만 구조체에 <code>&amp;\'a str</code>을 도입하는 것이 Rust 실무의 정석입니다.'
          }
        ]
      }
    ],
    quiz: {
      question: '함수 `fn first_word(s: &str) -> &str`에는 왜 라이프타임 `\'a`를 쓰지 않아도 컴파일될까요?',
      options: [
        '&str은 항상 \'static 수명을 가지기 때문에',
        '입력 참조가 하나뿐이면 출력 참조가 그 입력 참조와 같은 수명을 가진다는 라이프타임 생략 규칙(Elision Rule)이 자동 적용되기 때문에',
        '함수가 String을 내부적으로 복사해 반환하기 때문에',
        '라이프타임은 struct에서만 필수이기 때문에'
      ],
      correctIndex: 1,
      explanation:
        'Rust 컴파일러는 3가지 라이프타임 생략 규칙을 적용합니다. 입력 참조가 1개이거나 메서드가 &self를 받으면 출력 참조의 라이프타임을 자동으로 추론하므로, 모호한 경우(입력 참조가 2개 이상이고 출력도 참조인 경우)에만 `\'a`를 명시합니다.'
    }
  },

  {
    id: '08-modules-tests',
    track: 'intermediate',
    type: 'lesson',
    number: '08',
    title: '모듈 시스템, 내장 테스트 & 크레이트 생태계',
    shortTitle: '08. 모듈 · 테스트 · 크레이트',
    duration: '20분',
    tags: ['mod', 'pub', 'use', 'lib.rs', 'cargo test', 'crates.io'],
    summary:
      '코드를 lib.rs와 main.rs로 깔끔하게 분리하는 법, pytest 없이도 강력한 내장 #[test] 프레임워크, 그리고 실무에서 꼭 알아야 할 핵심 크레이트 지도를 정리합니다.',
    sections: [
      {
        heading: '1. Python 패키지 구조 vs Rust 모듈 트리',
        blocks: [
          {
            kind: 'p',
            html: '파이썬은 디렉터리에 <code>.py</code> 파일을 두면 바로 <code>import</code>할 수 있지만, Rust는 <strong>모듈 트리(<code>main.rs</code> 또는 <code>lib.rs</code>)에서 <code>mod 이름;</code>으로 명시적으로 선언</strong>해야 컴파일 대상에 포함됩니다. 또한 모든 항목은 기본이 비공개(private)이며 외부 공개 시 <code>pub</code>을 붙입니다.'
          },
          {
            kind: 'code',
            lang: 'bash',
            filename: '권장 프로젝트 레이아웃 (바이너리 + 라이브러리 분리)',
            code: `my_cli/
├── Cargo.toml
├── src/
│   ├── main.rs        # CLI 인자 파싱 & run() 호출만 담당 (얇게 유지!)
│   ├── lib.rs         # 핵심 비즈니스 로직 & 단위 테스트 대상
│   └── parser.rs      # lib.rs에서 \`pub mod parser;\`로 연결
└── tests/
    └── integration.rs # 외부 사용자 관점 통합 테스트 (cargo test 자동 실행)`
          }
        ]
      },
      {
        heading: '2. 내장 단위 테스트 (#[cfg(test)]) vs pytest',
        blocks: [
          {
            kind: 'p',
            html: 'Rust는 같은 파일 맨 아래에 <code>#[cfg(test)] mod tests</code>를 두고 단위 테스트를 바로 작성하는 것이 관례입니다. <code>#[cfg(test)]</code> 덕분에 테스트 코드는 <code>cargo build --release</code> 배포 바이너리에는 아예 포함되지 않으며, 비공개(private) 함수까지 직접 테스트할 수 있습니다.'
          },
          {
            kind: 'code',
            lang: 'rust',
            filename: 'src/lib.rs (단위 테스트 예시)',
            verifiable: true,
            code: `pub fn normalize_slug(input: &str) -> String {
    input
        .trim()
        .to_lowercase()
        .split_whitespace()
        .collect::<Vec<_>>()
        .join("-")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn converts_spaces_to_hyphens() {
        assert_eq!(normalize_slug("  Hello   Rust World "), "hello-rust-world");
    }

    #[test]
    fn handles_empty_input() {
        assert_eq!(normalize_slug("   "), "");
    }
}

fn main() {
    println!("{}", normalize_slug("  Rust for Pythonistas  "));
}`,
            output: `$ cargo test
running 2 tests
test tests::handles_empty_input ... ok
test tests::converts_spaces_to_hyphens ... ok
test result: ok. 2 passed; 0 failed`
          }
        ]
      },
      {
        heading: '3. Python 개발자를 위한 Rust 핵심 크레이트 지도',
        blocks: [
          {
            kind: 'p',
            html: 'Rust 표준 라이브러리(<code>std</code>)는 의도적으로 작고 탄탄하게 유지되며(배터리 미포함 철학), 대신 아래 사실상 표준(de-facto) 크레이트들이 빈자리를 채웁니다.'
          },
          {
            kind: 'table',
            headers: ['분야', 'Python 대표 라이브러리', 'Rust 대표 크레이트'],
            rows: [
              ['CLI 인자 파싱', '<code>argparse</code> / <code>click</code> / <code>typer</code>', '<code>clap</code> (derive 매크로 지원)'],
              ['JSON/YAML 직렬화', '<code>json</code> / <code>pydantic</code>', '<code>serde</code> + <code>serde_json</code>'],
              ['비동기 런타임', '<code>asyncio</code>', '<code>tokio</code>'],
              ['HTTP 클라이언트 / 서버', '<code>httpx</code> / <code>FastAPI</code>', '<code>reqwest</code> / <code>axum</code>'],
              ['데이터 병렬 처리', '<code>multiprocessing</code>', '<code>rayon</code> (<code>.par_iter()</code>)'],
              ['에러 처리 간소화', '커스텀 <code>Exception</code>', '<code>anyhow</code> (앱) / <code>thiserror</code> (라이브러리)'],
              ['정규표현식 / 날짜', '<code>re</code> / <code>datetime</code>', '<code>regex</code> / <code>chrono</code> 또는 <code>jiff</code>'],
              ['Python 확장 모듈', 'Cython / CFFI', '<code>PyO3</code> + <code>maturin</code>']
            ]
          }
        ]
      }
    ]
  },

  {
    id: 'project-02-minigrep',
    track: 'intermediate',
    type: 'project',
    number: 'P2',
    title: '미니 프로젝트 2: minigrep — 고속 텍스트·로그 검색 CLI',
    shortTitle: '🛠 P2. minigrep 검색 CLI',
    duration: '50분',
    tags: ['미니프로젝트', '중급', 'Result', 'Iterator', 'lifetime', 'unit test', 'std::fs'],
    summary:
      '중급 트랙의 핵심인 Result/? 에러 전파, 라이프타임(\'a), Iterator 체이닝, lib/main 모듈 분리, 내장 단위 테스트를 결합해 리눅스 grep의 핵심 기능을 직접 구현합니다.',
    concepts: ['Result<T, E> & ? 전파', '제로 카피 라이프타임 Vec<(usize, &\'a str)>', 'Iterator 체이닝', '파일 I/O (std::fs)', '#[cfg(test)] 단위 테스트'],
    requirements: [
      'CLI 인자 파싱: `minigrep <검색어> <파일경로> [-i]` 형태로 Config 구조체 생성 (인자 부족 시 친절한 에러 메시지 반환)',
      '대소문자 구분 검색(`search`)과 대소문자 무시 검색(`search_case_insensitive`) 함수 분리 구현',
      '검색 결과는 원문 텍스트 슬라이스를 빌려오는 `Vec<(usize, &\'a str)>` (1-based 줄 번호, 해당 줄 참조)로 반환하여 불필요한 String 복제 방지',
      '매칭된 줄을 `[줄번호] 내용` 형식으로 출력하고 마지막에 총 매칭 건수 요약 출력',
      '정상 매칭, 대소문자 무시 매칭, 결과 없음 케이스를 검증하는 단위 테스트 3개 이상 작성'
    ],
    hints: [
      {
        title: '힌트 1: enumerate()로 1-based 줄 번호와 함께 필터링하기',
        html: '<code>contents.lines().enumerate()</code>는 <code>(0, line0)</code>, <code>(1, line1)</code>을 지연 생성합니다. 여기에 <code>.filter(...)</code>와 <code>.map(|(i, line)| (i + 1, line))</code>을 연결하면 원문에서 한 글자도 복사하지 않고 결과를 수집합니다.',
        lang: 'rust',
        code: `pub fn search<'a>(query: &str, contents: &'a str) -> Vec<(usize, &'a str)> {
    contents
        .lines()
        .enumerate()
        .filter(|(_, line)| line.contains(query))
        .map(|(idx, line)| (idx + 1, line))
        .collect()
}`
      },
      {
        title: '힌트 2: main()에서 에러 종료 코드(ExitCode / process::exit) 처리',
        html: '<code>run(config)</code>가 <code>Result&lt;usize, Box&lt;dyn Error&gt;&gt;</code>를 반환하게 만들면 <code>main()</code>에서는 에러 시 <code>eprintln!</code>으로 표준 에러에 출력하고 <code>std::process::exit(1)</code>로 종료하는 깔끔한 CLI 구조를 만들 수 있습니다.'
      }
    ],
    solutionFiles: [
      {
        filename: 'Cargo.toml',
        lang: 'toml',
        code: `[package]
name = "minigrep"
version = "0.1.0"
edition = "2021"`
      },
      {
        filename: 'src/lib.rs',
        lang: 'rust',
        code: `use std::error::Error;
use std::fs;

#[derive(Debug, PartialEq)]
pub struct Config {
    pub query: String,
    pub file_path: String,
    pub ignore_case: bool,
}

impl Config {
    pub fn build(args: &[String]) -> Result<Self, String> {
        let mut ignore_case = std::env::var("IGNORE_CASE").is_ok();
        let mut positional = Vec::new();

        for arg in args.iter().skip(1) {
            if arg == "-i" || arg == "--ignore-case" {
                ignore_case = true;
            } else {
                positional.push(arg.clone());
            }
        }

        if positional.len() < 2 {
            return Err("사용법: minigrep <검색어> <파일경로> [-i]".to_string());
        }

        Ok(Self {
            query: positional[0].clone(),
            file_path: positional[1].clone(),
            ignore_case,
        })
    }
}

pub fn search<'a>(query: &str, contents: &'a str) -> Vec<(usize, &'a str)> {
    contents
        .lines()
        .enumerate()
        .filter(|(_, line)| line.contains(query))
        .map(|(idx, line)| (idx + 1, line))
        .collect()
}

pub fn search_case_insensitive<'a>(query: &str, contents: &'a str) -> Vec<(usize, &'a str)> {
    let query_lower = query.to_lowercase();
    contents
        .lines()
        .enumerate()
        .filter(|(_, line)| line.to_lowercase().contains(&query_lower))
        .map(|(idx, line)| (idx + 1, line))
        .collect()
}

pub fn run(config: &Config) -> Result<usize, Box<dyn Error>> {
    let contents = fs::read_to_string(&config.file_path)?;
    let matches = if config.ignore_case {
        search_case_insensitive(&config.query, &contents)
    } else {
        search(&config.query, &contents)
    };

    for (line_no, line) in &matches {
        println!("{:>4} | {}", line_no, line);
    }
    println!("--- 총 {}건 매칭 ---", matches.len());
    Ok(matches.len())
}

#[cfg(test)]
mod tests {
    use super::*;

    const SAMPLE: &str = "\
INFO  Server started on :8080
ERROR Timeout contacting DB
warn  Slow query detected (420ms)
error Connection reset by peer";

    #[test]
    fn case_sensitive_search() {
        let res = search("ERROR", SAMPLE);
        assert_eq!(res, vec![(2, "ERROR Timeout contacting DB")]);
    }

    #[test]
    fn case_insensitive_search() {
        let res = search_case_insensitive("error", SAMPLE);
        assert_eq!(
            res,
            vec![
                (2, "ERROR Timeout contacting DB"),
                (4, "error Connection reset by peer")
            ]
        );
    }

    #[test]
    fn parses_config_with_flag() {
        let args: Vec<String> = vec!["minigrep", "-i", "error", "app.log"]
            .into_iter()
            .map(String::from)
            .collect();
        let cfg = Config::build(&args).unwrap();
        assert!(cfg.ignore_case);
        assert_eq!(cfg.query, "error");
        assert_eq!(cfg.file_path, "app.log");
    }
}`
      },
      {
        filename: 'src/main.rs',
        lang: 'rust',
        code: `use std::{env, process};
use minigrep::{Config, run};

fn main() {
    let args: Vec<String> = env::args().collect();

    let config = Config::build(&args).unwrap_or_else(|err| {
        eprintln!("인자 오류: {err}");
        process::exit(2);
    });

    if let Err(e) = run(&config) {
        eprintln!("실행 오류 ('{}'): {e}", config.file_path);
        process::exit(1);
    }
}`
      }
    ],
    runCommand: {
      code: `$ cargo test
$ cargo run -- error sample.log -i`,
      output: `   2 | ERROR Timeout contacting DB
   4 | error Connection reset by peer
--- 총 2건 매칭 ---`
    },
    extensions: [
      '매칭된 키워드 부분만 터미널 ANSI 색상(`\\x1b[31m...\\x1b[0m`)으로 강조 표시해 보세요.',
      '파일 경로 대신 디렉터리를 넘기면 내부 `.log` 파일을 재귀적으로 순회하도록 `std::fs::read_dir`을 추가해 보세요.'
    ]
  }
];
