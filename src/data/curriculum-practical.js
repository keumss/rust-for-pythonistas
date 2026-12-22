export const PRACTICAL_ITEMS = [
  {
    id: '09-smart-pointers',
    track: 'practical',
    type: 'lesson',
    number: '09',
    title: '스마트 포인터와 내부 가변성: Box, Rc, Arc, RefCell, Mutex',
    shortTitle: '09. 스마트 포인터 (Box/Arc/Mutex)',
    duration: '25분',
    tags: ['Box', 'Rc', 'Arc', 'RefCell', 'Mutex', 'Interior Mutability'],
    summary:
      '단일 소유권만으로 표현하기 어려운 재귀 자료구조, 다중 소유권, 스레드 간 공유 가변 상태를 안전하게 다루는 Rust 스마트 포인터 조합표를 익힙니다.',
    sections: [
      {
        heading: '1. 왜 스마트 포인터가 필요한가?',
        blocks: [
          {
            kind: 'p',
            html: '파이썬에서는 모든 변수가 힙 객체에 대한 참조 카운트 포인터이므로 트리, 그래프, 공유 캐시를 아무 제약 없이 만들 수 있습니다. Rust는 기본 비용을 0으로 유지하기 위해 단일 소유권을 채택하고, <strong>공유 소유권이나 런타임 대여 검사가 꼭 필요한 곳에만 스마트 포인터를 명시적으로 선택</strong>합니다.'
          },
          {
            kind: 'table',
            headers: ['스마트 포인터', '역할', '스레드 안전?', '주요 사용처'],
            rows: [
              ['<code>Box&lt;T&gt;</code>', '힙에 단일 소유 할당', '예 (T에 따라)', '재귀 타입(트리/리스트), <code>Box&lt;dyn Trait&gt;</code>'],
              ['<code>Rc&lt;T&gt;</code>', '참조 카운팅 다중 소유', '아니오 (단일 스레드)', '단일 스레드 그래프·공유 설정'],
              ['<code>Arc&lt;T&gt;</code>', '원자적(Atomic) 참조 카운팅', '<strong>예 (멀티스레드)</strong>', '여러 스레드가 읽기 전용 데이터 공유'],
              ['<code>RefCell&lt;T&gt;</code>', '런타임 대여 검사(내부 가변성)', '아니오', '단일 스레드에서 <code>Rc&lt;RefCell&lt;T&gt;&gt;</code> 조합'],
              ['<code>Mutex&lt;T&gt;</code> / <code>RwLock&lt;T&gt;</code>', '스레드 안전 상호 배제 락', '<strong>예 (멀티스레드)</strong>', '멀티스레드 공유 가변 상태: <code>Arc&lt;Mutex&lt;T&gt;&gt;</code>']
            ]
          }
        ]
      },
      {
        heading: '2. Box<T> 재귀 트리 & Rc<RefCell<T>> 패턴',
        blocks: [
          {
            kind: 'code',
            lang: 'rust',
            filename: 'src/smart_pointers.rs',
            verifiable: true,
            code: `use std::cell::RefCell;
use std::rc::Rc;

// 1) Box<T>: 재귀적 AST/수식 트리 (컴파일 타임에 크기를 고정)
enum Expr {
    Num(i32),
    Add(Box<Expr>, Box<Expr>),
}

impl Expr {
    fn eval(&self) -> i32 {
        match self {
            Expr::Num(n) => *n,
            Expr::Add(lhs, rhs) => lhs.eval() + rhs.eval(),
        }
    }
}

fn main() {
    let expr = Expr::Add(
        Box::new(Expr::Num(10)),
        Box::new(Expr::Add(Box::new(Expr::Num(20)), Box::new(Expr::Num(12)))),
    );
    println!("AST 평가 결과 = {}", expr.eval());

    // 2) Rc<RefCell<T>>: 단일 스레드 내 다중 소유 + 내부 수정
    let shared_log = Rc::new(RefCell::new(Vec::<String>::new()));
    let writer_a = Rc::clone(&shared_log); // 깊은 복사 X, 참조 카운트만 +1
    let writer_b = Rc::clone(&shared_log);

    writer_a.borrow_mut().push("A: initialized".into());
    writer_b.borrow_mut().push("B: ready".into());

    println!("공유 로그 ({}건): {:?}", shared_log.borrow().len(), shared_log.borrow());
}`,
            output: `AST 평가 결과 = 42
공유 로그 (2건): ["A: initialized", "B: ready"]`
          },
          {
            kind: 'callout',
            variant: 'python',
            title: 'Rc::clone은 가볍다!',
            html: '<code>Rc::clone(&amp;x)</code>나 <code>Arc::clone(&amp;x)</code>는 데이터를 복제하지 않고 참조 카운트 정수만 1 증가시킵니다(파이썬에서 변수를 하나 더 대입하는 것과 같은 O(1) 비용). 멀티스레드 환경에서는 <code>Rc</code> 대신 반드시 <code>Arc</code>를 써야 하며, 잘못 쓰면 컴파일러가 즉시 차단합니다.'
          }
        ]
      }
    ],
    quiz: {
      question: '여러 OS 스레드에서 하나의 `HashMap`에 동시에 읽기/쓰기를 안전하게 수행하려면 어떤 래퍼 조합이 가장 표준적인가요?',
      options: [
        'Rc<RefCell<HashMap<K, V>>>',
        'Box<HashMap<K, V>>',
        'Arc<Mutex<HashMap<K, V>>> 또는 Arc<RwLock<HashMap<K, V>>>',
        '&mut HashMap<K, V>'
      ],
      correctIndex: 2,
      explanation:
        '멀티스레드 간 소유권 공유에는 원자적 참조 카운팅인 Arc가, 동시 쓰기 동기화에는 Mutex 또는 읽기가 많을 때 유리한 RwLock이 필요합니다.'
    }
  },

  {
    id: '10-concurrency-async',
    track: 'practical',
    type: 'lesson',
    number: '10',
    title: '두려움 없는 동시성(Fearless Concurrency) & async/await',
    shortTitle: '10. 멀티스레드 & async/await',
    duration: '30분',
    tags: ['thread', 'mpsc', 'Arc', 'Mutex', 'Send', 'Sync', 'rayon', 'tokio', 'async'],
    summary:
      'Python의 GIL 때문에 multiprocessing으로 우회해야 했던 CPU 병렬 처리를 Rust에서는 OS 스레드로 데이터 레이스 없이 깔끔하게 구현하며, tokio 기반 async/await 모델까지 비교합니다.',
    sections: [
      {
        heading: '1. GIL 없는 진짜 멀티스레드: thread::scope & mpsc 채널',
        blocks: [
          {
            kind: 'p',
            html: '파이썬에서 CPU 집약 작업을 병렬화하려면 프로세스를 띄우고 객체를 직렬화(pickle)해 넘겨야 합니다. Rust는 <strong>GIL이 전혀 없고</strong>, <code>Send</code>(스레드 간 소유권 이동 안전)와 <code>Sync</code>(스레드 간 참조 공유 안전) 마커 트레이트로 <strong>데이터 레이스(Data Race)를 컴파일 타임에 원천 차단</strong>합니다.'
          },
          {
            kind: 'code',
            lang: 'rust',
            filename: 'src/parallel_sum.rs',
            verifiable: true,
            highlightLines: [9, 12],
            code: `use std::sync::mpsc;
use std::thread;

fn main() {
    let data: Vec<u64> = (1..=100_000).collect();
    let num_threads = 4;
    let chunk_size = (data.len() + num_threads - 1) / num_threads;

    let (tx, rx) = mpsc::channel();

    // thread::scope: 스코프가 끝날 때 모든 스레드 join을 보장 -> 지역 변수 &data 대여 가능!
    thread::scope(|s| {
        for chunk in data.chunks(chunk_size) {
            let tx_clone = tx.clone();
            s.spawn(move || {
                let partial: u64 = chunk.iter().sum();
                tx_clone.send(partial).unwrap();
            });
        }
    });
    drop(tx); // 원본 송신자를 닫아야 rx 반복이 종료됨

    let total: u64 = rx.iter().sum();
    println!("4개 스레드 병렬 합계(1..=100_000) = {total}");
    assert_eq!(total, 5_000_050_000);
}`,
            output: `4개 스레드 병렬 합계(1..=100_000) = 5000050000`
          },
          {
            kind: 'callout',
            variant: 'tip',
            title: 'CPU 데이터 병렬화의 치트키: rayon',
            html: '외부 크레이트 <code>rayon</code>을 추가하면 기존 이터레이터의 <code>.iter()</code>를 <code>.par_iter()</code>로 4글자만 바꿔 자동으로 Work-Stealing 스레드 풀에 병렬 분배할 수 있습니다.'
          }
        ]
      },
      {
        heading: '2. async/await: Python asyncio vs Rust tokio',
        blocks: [
          {
            kind: 'p',
            html: '네트워크 요청이나 DB 쿼리 같은 <strong>I/O 바운드 작업</strong>에는 Python <code>asyncio</code>와 마찬가지로 <code>async/await</code>를 사용합니다. Rust 표준 라이브러리는 <code>Future</code> 트레이트와 문법만 제공하고, 실제 이벤트 루프 런타임은 <code>tokio</code> 크레이트를 쓰는 것이 업계 표준입니다.'
          },
          {
            kind: 'compare',
            title: '동시 비동기 작업: Python asyncio vs Rust tokio',
            python: `import asyncio

async def fetch_score(name: str, delay: float) -> tuple[str, int]:
    await asyncio.sleep(delay)
    return (name, len(name) * 10)

async def main():
    a, b = await asyncio.gather(
        fetch_score("alpha", 0.1),
        fetch_score("beta", 0.05),
    )
    print(a, b)

asyncio.run(main())`,
            rust: `// Cargo.toml: tokio = { version = "1", features = ["full"] }
use tokio::time::{sleep, Duration};

async fn fetch_score(name: &str, ms: u64) -> (&str, usize) {
    sleep(Duration::from_millis(ms)).await;
    (name, name.len() * 10)
}

#[tokio::main]
async fn main() {
    // Rust의 Future는 .await하기 전까지 실행되지 않는 Lazy 상태 머신!
    let (a, b) = tokio::join!(
        fetch_score("alpha", 100),
        fetch_score("beta", 50),
    );
    println!("{a:?} {b:?}");
}`,
            verifiableRust: false,
            note: 'Python은 await를 앞에 쓰지만 Rust는 `.await`를 뒤에 체이닝합니다. 덕분에 `fetch().await?.json().await?`처럼 파이프라인을 끊지 않고 이어 쓸 수 있습니다!'
          }
        ]
      }
    ],
    quiz: {
      question: 'Rust에서 `Rc<T>`를 `std::thread::spawn` 클로저 안으로 `move`하려고 하면 어떤 일이 벌어지나요?',
      options: [
        '런타임에 데이터 레이스가 발생하지만 컴파일은 된다.',
        'Rc<T>는 Send 트레이트를 구현하지 않으므로 컴파일 타임에 에러로 즉시 차단된다.',
        '자동으로 Arc<T>로 업그레이드되어 컴파일된다.',
        'GIL이 자동으로 활성화된다.'
      ],
      correctIndex: 1,
      explanation:
        'Rc<T>의 참조 카운터는 비원자적(non-atomic)이라 멀티스레드에서 안전하지 않습니다. Rust는 이를 Send 미구현으로 표시하여 컴파일 단계에서 실수를 100% 막아줍니다.'
    }
  },

  {
    id: '11-serde-pyo3',
    track: 'practical',
    type: 'lesson',
    number: '11',
    title: '실전 생태계: serde JSON 직렬화 & PyO3로 Python 가속하기',
    shortTitle: '11. serde JSON & PyO3 연동',
    duration: '25분',
    tags: ['serde', 'serde_json', 'pydantic', 'PyO3', 'maturin', 'Python extension'],
    summary:
      '실무 Rust 프로젝트의 필수품인 serde 직렬화를 Python pydantic과 비교해 보고, 파이썬 중급자에게 가장 짜릿한 실전 무기인 PyO3 + maturin으로 파이썬 병목 코드를 Rust 네이티브 모듈로 가속하는 법을 배웁니다.',
    sections: [
      {
        heading: '1. serde + serde_json vs Python Pydantic',
        blocks: [
          {
            kind: 'p',
            html: '<code>serde</code>(SERialize/DEserialize)는 Rust 생태계에서 가장 사랑받는 크레이트입니다. 구조체에 <code>#[derive(Serialize, Deserialize)]</code> 한 줄만 붙이면 컴파일 타임에 초고속 파서/시리얼라이저 코드를 자동 생성합니다.'
          },
          {
            kind: 'compare',
            title: 'JSON 직렬화/역직렬화: Pydantic vs serde',
            python: `from pydantic import BaseModel

class JobPayload(BaseModel):
    job_id: int
    tags: list[str]
    priority: int = 1

raw = '{"job_id": 7, "tags": ["etl", "rust"]}'
job = JobPayload.model_validate_json(raw)
print(job.model_dump_json())`,
            rust: `// Cargo.toml:
// serde = { version = "1", features = ["derive"] }
// serde_json = "1"
use serde::{Deserialize, Serialize};

fn default_priority() -> u8 { 1 }

#[derive(Debug, Serialize, Deserialize)]
struct JobPayload {
    job_id: u64,
    tags: Vec<String>,
    #[serde(default = "default_priority")]
    priority: u8,
}

fn main() -> Result<(), serde_json::Error> {
    let raw = r#"{"job_id": 7, "tags": ["etl", "rust"]}"#;
    let job: JobPayload = serde_json::from_str(raw)?;
    println!("파싱됨: {job:?}");
    println!("JSON: {}", serde_json::to_string(&job)?);
    Ok(())
}`,
            verifiableRust: false,
            note: '실제로 Python의 초고속 검증기 Pydantic v2의 코어(pydantic-core), 린터 Ruff, 패키지 매니저 uv, 데이터프레임 Polars가 모두 Rust + PyO3로 작성되어 있습니다!'
          }
        ]
      },
      {
        heading: '2. PyO3 + maturin: Python에서 Rust 함수 바로 import하기',
        blocks: [
          {
            kind: 'p',
            html: '기존 파이썬 프로젝트 전체를 Rust로 다시 쓸 필요는 없습니다. 데이터 전처리·텍스트 파싱·수치 루프처럼 <strong>CPU 병목이 발생하는 핵심 함수 10%만 Rust로 작성하고 Python에서 <code>import</code></strong>하면 개발 생산성과 네이티브 성능을 동시에 얻을 수 있습니다.'
          },
          {
            kind: 'code',
            lang: 'toml',
            filename: 'Cargo.toml (PyO3 확장 모듈)',
            code: `[package]
name = "fast_stats"
version = "0.1.0"
edition = "2021"

[lib]
name = "fast_stats"
crate-type = ["cdylib"]

[dependencies]
pyo3 = { version = "0.23", features = ["extension-module"] }`
          },
          {
            kind: 'code',
            lang: 'rust',
            filename: 'src/lib.rs (PyO3 Rust 코드)',
            verifiable: false,
            code: `use pyo3::prelude::*;

/// 파이썬에서 호출할 초고속 이동평균 계산 함수
#[pyfunction]
fn moving_average(values: Vec<f64>, window: usize) -> PyResult<Vec<f64>> {
    if window == 0 || window > values.len() {
        return Err(pyo3::exceptions::PyValueError::new_err(
            "window는 1 이상, 입력 길이 이하여야 합니다.",
        ));
    }

    let mut result = Vec::with_capacity(values.len() - window + 1);
    let mut sum: f64 = values[..window].iter().sum();
    result.push(sum / window as f64);

    for i in window..values.len() {
        sum += values[i] - values[i - window];
        result.push(sum / window as f64);
    }
    Ok(result)
}

#[pymodule]
fn fast_stats(m: &Bound<'_, PyModule>) -> PyResult<()> {
    m.add_function(wrap_pyfunction!(moving_average, m)?)?;
    Ok(())
}`
          },
          {
            kind: 'code',
            lang: 'bash',
            filename: '빌드 및 Python에서 즉시 호출',
            code: `# 1. maturin 설치 후 현재 가상환경에 릴리스 모드로 빌드·설치
$ pip install maturin
$ maturin develop --release

# 2. 파이썬에서 일반 모듈처럼 바로 import!
$ python3 -c "import fast_stats; print(fast_stats.moving_average([10.0, 20.0, 30.0, 40.0], 2))"`,
            output: `[15.0, 25.0, 35.0]`
          }
        ]
      }
    ]
  },

  {
    id: 'project-03-log-analyzer',
    track: 'practical',
    type: 'project',
    number: 'P3',
    title: '미니 프로젝트 3: 멀티스레드 병렬 로그 분석기',
    shortTitle: '🛠 P3. 병렬 로그 분석기',
    duration: '50분',
    tags: ['미니프로젝트', '실전', 'thread::scope', 'mpsc', 'HashMap', '성능측정'],
    summary:
      '여러 개의 대용량 액세스 로그(또는 샤드 데이터)를 OS 스레드 풀로 병렬 분석해 HTTP 상태 코드 분포, 5xx 에러율, 상위 엔드포인트 Top-N, 처리 소요 시간을 집계하는 고성능 분석기를 구축합니다.',
    concepts: ['std::thread::scope 병렬 워커', 'Map-Reduce 부분 집계 병합', 'HashMap::entry', 'std::time::Instant 벤치마크', '외부 크레이트 없는 순수 std'],
    requirements: [
      '로그 한 줄(`METHOD /path STATUS latency_ms`)을 파싱하는 `LogEntry` 구조체와 `parse_line(&str) -> Option<LogEntry>` 구현',
      '스레드별 로컬 통계를 담는 `LogStats` 구조체(총 요청, 상태 코드별 카운트, 경로별 카운트, 총 지연 시간)와 두 통계를 합치는 `merge(&mut self, other: LogStats)` 메서드 구현',
      '공유 락 경합(Mutex contention)을 없애기 위해 각 스레드가 자기 로컬 `LogStats`를 계산한 뒤 채널(`mpsc`) 또는 반환값으로 모아 메인 스레드에서 Reduce 병합',
      '단일 스레드 vs 멀티스레드 실행 시간을 `Instant::now()`로 측정해 비교 출력',
      '최종 리포트 출력: 총 요청 수, 평균 응답 시간(ms), 2xx/4xx/5xx 비율, 가장 많이 호출된 경로 Top 3'
    ],
    hints: [
      {
        title: '힌트 1: Mutex 대신 스레드별 로컬 집계 + Merge 패턴 쓰기',
        html: '모든 스레드가 하나의 <code>Arc&lt;Mutex&lt;HashMap&gt;&gt;</code>에 락을 걸고 쓰면 오히려 단일 스레드보다 느려집니다! 각 스레드가 독립된 <code>LogStats</code>를 만든 뒤 마지막에 한 번만 <code>merge</code>하면 락 경합이 0이 되어 코어 수만큼 선형으로 빨라집니다.'
      },
      {
        title: '힌트 2: 테스트용 대량 로그를 메모리에서 즉시 생성해 벤치마크하기',
        html: '별도 대용량 로그 파일이 없어도 프로그램 시작 시 합성 로그(예: 200,000줄)를 생성해 <code>cargo run --release</code>로 실행하면 단일 스레드와 멀티스레드 처리 속도 차이를 즉각 체감할 수 있습니다.'
      }
    ],
    solutionFiles: [
      {
        filename: 'Cargo.toml',
        lang: 'toml',
        code: `[package]
name = "parallel_log_analyzer"
version = "0.1.0"
edition = "2021"`
      },
      {
        filename: 'src/main.rs',
        lang: 'rust',
        verifiable: true,
        code: `use std::collections::HashMap;
use std::thread;
use std::time::Instant;

struct LogEntry<'a> {
    path: &'a str,
    status: u16,
    latency_ms: u64,
}

#[derive(Default)]
struct LogStats {
    total_requests: usize,
    total_latency_ms: u64,
    status_counts: HashMap<u16, usize>,
    path_counts: HashMap<String, usize>,
}

impl LogStats {
    fn record(&mut self, entry: &LogEntry<'_>) {
        self.total_requests += 1;
        self.total_latency_ms += entry.latency_ms;
        *self.status_counts.entry(entry.status).or_insert(0) += 1;
        *self.path_counts.entry(entry.path.to_string()).or_insert(0) += 1;
    }

    fn merge(&mut self, other: LogStats) {
        self.total_requests += other.total_requests;
        self.total_latency_ms += other.total_latency_ms;
        for (code, cnt) in other.status_counts {
            *self.status_counts.entry(code).or_insert(0) += cnt;
        }
        for (path, cnt) in other.path_counts {
            *self.path_counts.entry(path).or_insert(0) += cnt;
        }
    }
}

fn parse_line(line: &str) -> Option<LogEntry<'_>> {
    let mut parts = line.split_whitespace();
    let _method = parts.next()?;
    let path = parts.next()?;
    let status = parts.next()?.parse::<u16>().ok()?;
    let latency_ms = parts.next()?.parse::<u64>().ok()?;
    Some(LogEntry { path, status, latency_ms })
}

fn analyze_slice(lines: &[String]) -> LogStats {
    let mut stats = LogStats::default();
    for line in lines {
        if let Some(entry) = parse_line(line) {
            stats.record(&entry);
        }
    }
    stats
}

fn analyze_parallel(lines: &[String], workers: usize) -> LogStats {
    let chunk_size = (lines.len() + workers - 1) / workers.max(1);
    let mut combined = LogStats::default();

    thread::scope(|s| {
        let handles: Vec<_> = lines
            .chunks(chunk_size)
            .map(|chunk| s.spawn(move || analyze_slice(chunk)))
            .collect();

        for handle in handles {
            let partial = handle.join().expect("워커 스레드 패닉");
            combined.merge(partial);
        }
    });

    combined
}

fn generate_sample_logs(count: usize) -> Vec<String> {
    let paths = ["/api/users", "/api/orders", "/api/search", "/health", "/api/pay"];
    let statuses = [200, 200, 200, 200, 201, 404, 500, 502];
    (0..count)
        .map(|i| {
            let path = paths[i % paths.len()];
            let status = statuses[(i * 7) % statuses.len()];
            let latency = 8 + ((i * 13) % 180) as u64;
            format!("GET {path} {status} {latency}")
        })
        .collect()
}

fn print_report(stats: &LogStats) {
    let avg = stats.total_latency_ms as f64 / stats.total_requests.max(1) as f64;
    let err_5xx: usize = stats
        .status_counts
        .iter()
        .filter(|(&code, _)| code >= 500)
        .map(|(_, &cnt)| cnt)
        .sum();
    let err_rate = (err_5xx as f64 / stats.total_requests.max(1) as f64) * 100.0;

    println!("총 요청: {}건 | 평균 지연: {:.2}ms | 5xx 에러율: {:.2}%",
        stats.total_requests, avg, err_rate);

    let mut top_paths: Vec<(&String, &usize)> = stats.path_counts.iter().collect();
    top_paths.sort_by(|a, b| b.1.cmp(a.1).then_with(|| a.0.cmp(b.0)));

    println!("상위 엔드포인트 Top 3:");
    for (path, cnt) in top_paths.into_iter().take(3) {
        println!("  - {:<14} : {}건", path, cnt);
    }
}

fn main() {
    let logs = generate_sample_logs(200_000);

    let t1 = Instant::now();
    let single = analyze_slice(&logs);
    let single_ms = t1.elapsed().as_secs_f64() * 1000.0;

    let workers = thread::available_parallelism().map(|n| n.get()).unwrap_or(4);
    let t2 = Instant::now();
    let parallel = analyze_parallel(&logs, workers);
    let parallel_ms = t2.elapsed().as_secs_f64() * 1000.0;

    assert_eq!(single.total_requests, parallel.total_requests);
    println!("단일 스레드: {:.2}ms | {}스레드 병렬: {:.2}ms", single_ms, workers, parallel_ms);
    print_report(&parallel);
}`
      }
    ],
    runCommand: {
      code: `$ cargo run --release`,
      output: `단일 스레드: 24.81ms | 4스레드 병렬: 7.42ms
총 요청: 200000건 | 평균 지연: 97.50ms | 5xx 에러율: 25.00%
상위 엔드포인트 Top 3:
  - /api/orders    : 40000건
  - /api/pay       : 40000건
  - /api/search    : 40000건`
    },
    extensions: [
      'CLI 인자로 실제 Nginx/Apache 로그 파일 여러 개를 받아 `BufReader`로 스트리밍 처리하도록 확장해 보세요.',
      '지연 시간 p95 / p99 백분위수 계산을 추가해 보세요.'
    ]
  },

  {
    id: 'project-04-mini-kv',
    track: 'practical',
    type: 'project',
    number: 'P4',
    title: '미니 프로젝트 4: 동시성 인메모리 KV 스토어 서버 (Mini-Redis)',
    shortTitle: '🛠 P4. 동시성 Mini-Redis 서버',
    duration: '60분',
    tags: ['미니프로젝트', '실전', 'TcpListener', 'Arc', 'RwLock', '네트워크', 'axum'],
    summary:
      'Rust의 소유권·네트워킹·멀티스레드 동기화를 총집결해 여러 클라이언트가 동시에 접속해 SET/GET/DEL/STATS 명령을 주고받는 Mini-Redis TCP 서버를 표준 라이브러리만으로 완성합니다. (보너스로 axum + serde HTTP JSON API 버전도 함께 비교합니다.)',
    concepts: ['std::net::TcpListener', 'Arc<RwLock<HashMap>> 동시 읽기 최적화', 'BufReader / Write 프로토콜 파싱', '클라이언트별 워커 스레드', 'axum + tokio 확장 패턴'],
    requirements: [
      '`127.0.0.1:6380`에서 TCP 연결을 수락(`TcpListener::bind`)하고 각 클라이언트 연결을 별도 스레드로 처리',
      '`Arc<RwLock<HashMap<String, String>>>`를 사용해 다수의 `GET` 요청은 동시에 읽고, `SET`/`DEL` 요청만 배타적 쓰기 락을 획득하도록 설계',
      '텍스트 프로토콜 지원: `SET <key> <value>`, `GET <key>`, `DEL <key>`, `STATS`, `QUIT`',
      '명령 처리 로직(`execute_command`)을 네트워크 I/O와 분리해 단위 테스트 가능하게 구성',
      '`nc 127.0.0.1 6380` 또는 Python `socket` 스크립트로 다중 접속 동작 검증'
    ],
    hints: [
      {
        title: '힌트 1: Mutex 대신 RwLock을 쓰는 이유',
        html: '캐시/KV 저장소는 보통 쓰기보다 읽기(<code>GET</code>) 비율이 훨씬 높습니다. <code>RwLock::read()</code>는 여러 스레드가 동시에 락을 잡을 수 있고, <code>RwLock::write()</code>만 단독 점유하므로 읽기 처리량이 크게 향상됩니다.'
      },
      {
        title: '힌트 2: 락(RwLockGuard) 보유 시간 최소화하기',
        html: '소켓에 응답을 쓰는 동안 락을 쥐고 있으면 다른 클라이언트가 대기하게 됩니다. <code>execute_command</code> 안에서 결과 <code>String</code>만 빠르게 만들어 락을 즉시 해제(Drop)한 뒤, 락 밖에서 <code>writeln!(stream, "{response}")</code>를 호출하세요.'
      }
    ],
    solutionFiles: [
      {
        filename: 'Cargo.toml',
        lang: 'toml',
        code: `[package]
name = "mini_kv_server"
version = "0.1.0"
edition = "2021"`
      },
      {
        filename: 'src/main.rs',
        lang: 'rust',
        verifiable: true,
        code: `use std::collections::HashMap;
use std::io::{BufRead, BufReader, Write};
use std::net::{TcpListener, TcpStream};
use std::sync::{Arc, RwLock};
use std::thread;

type SharedDb = Arc<RwLock<HashMap<String, String>>>;

fn execute_command(line: &str, db: &SharedDb) -> Option<String> {
    let trimmed = line.trim();
    if trimmed.is_empty() {
        return Some("ERR empty command".to_string());
    }

    let mut parts = trimmed.splitn(3, ' ');
    let cmd = parts.next().unwrap_or("").to_uppercase();

    match cmd.as_str() {
        "SET" => match (parts.next(), parts.next()) {
            (Some(key), Some(val)) => {
                let mut map = db.write().expect("RwLock write poisoned");
                map.insert(key.to_string(), val.to_string());
                Some("OK".to_string())
            }
            _ => Some("ERR usage: SET <key> <value>".to_string()),
        },
        "GET" => match parts.next() {
            Some(key) => {
                let map = db.read().expect("RwLock read poisoned");
                match map.get(key) {
                    Some(val) => Some(format!("VALUE {val}")),
                    None => Some("NIL".to_string()),
                }
            }
            None => Some("ERR usage: GET <key>".to_string()),
        },
        "DEL" => match parts.next() {
            Some(key) => {
                let mut map = db.write().expect("RwLock write poisoned");
                let removed = if map.remove(key).is_some() { 1 } else { 0 };
                Some(format!("DELETED {removed}"))
            }
            None => Some("ERR usage: DEL <key>".to_string()),
        },
        "STATS" => {
            let map = db.read().expect("RwLock read poisoned");
            Some(format!("KEYS {}", map.len()))
        }
        "QUIT" => None,
        other => Some(format!("ERR unknown command '{other}'")),
    }
}

fn handle_client(stream: TcpStream, db: SharedDb) {
    let peer = stream
        .peer_addr()
        .map(|a| a.to_string())
        .unwrap_or_else(|_| "unknown".to_string());

    let mut writer = match stream.try_clone() {
        Ok(s) => s,
        Err(e) => {
            eprintln!("[{peer}] 소켓 복제 실패: {e}");
            return;
        }
    };

    let reader = BufReader::new(stream);
    let _ = writeln!(writer, "WELCOME Mini-KV (SET/GET/DEL/STATS/QUIT)");

    for line_res in reader.lines() {
        let Ok(line) = line_res else { break };
        match execute_command(&line, &db) {
            Some(resp) => {
                if writeln!(writer, "{resp}").is_err() {
                    break;
                }
            }
            None => {
                let _ = writeln!(writer, "BYE");
                break;
            }
        }
    }
}

fn main() -> std::io::Result<()> {
    let addr = "127.0.0.1:6380";
    let listener = TcpListener::bind(addr)?;
    let db: SharedDb = Arc::new(RwLock::new(HashMap::new()));

    println!("Mini-KV 서버 실행 중: {addr}");

    for incoming in listener.incoming() {
        match incoming {
            Ok(stream) => {
                let db_clone = Arc::clone(&db);
                thread::spawn(move || handle_client(stream, db_clone));
            }
            Err(e) => eprintln!("연결 수락 실패: {e}"),
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn set_get_del_lifecycle() {
        let db: SharedDb = Arc::new(RwLock::new(HashMap::new()));
        assert_eq!(execute_command("SET lang Rust 2026", &db).as_deref(), Some("OK"));
        assert_eq!(execute_command("GET lang", &db).as_deref(), Some("VALUE Rust 2026"));
        assert_eq!(execute_command("STATS", &db).as_deref(), Some("KEYS 1"));
        assert_eq!(execute_command("DEL lang", &db).as_deref(), Some("DELETED 1"));
        assert_eq!(execute_command("GET lang", &db).as_deref(), Some("NIL"));
    }
}`
      },
      {
        filename: 'bonus_axum_http.rs (프로덕션 확장 예시)',
        lang: 'rust',
        code: `// 실무에서 HTTP JSON API로 확장할 때는 axum + tokio + serde 조합을 사용합니다.
// Cargo.toml: axum = "0.8", tokio = { version = "1", features = ["full"] }, serde = { version = "1", features = ["derive"] }
use axum::{extract::{Path, State}, routing::{get, put}, Json, Router};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::{Arc, RwLock};

type SharedDb = Arc<RwLock<HashMap<String, String>>>;

#[derive(Deserialize)]
struct SetBody { value: String }

#[derive(Serialize)]
struct KvResp { key: String, value: Option<String> }

async fn get_key(Path(key): Path<String>, State(db): State<SharedDb>) -> Json<KvResp> {
    let val = db.read().unwrap().get(&key).cloned();
    Json(KvResp { key, value: val })
}

async fn set_key(Path(key): Path<String>, State(db): State<SharedDb>, Json(body): Json<SetBody>) -> Json<KvResp> {
    db.write().unwrap().insert(key.clone(), body.value.clone());
    Json(KvResp { key, value: Some(body.value) })
}

#[tokio::main]
async fn main() {
    let db: SharedDb = Arc::new(RwLock::new(HashMap::new()));
    let app = Router::new()
        .route("/kv/{key}", get(get_key).put(set_key))
        .with_state(db);
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}`
      }
    ],
    runCommand: {
      code: `# 터미널 1: 서버 실행
$ cargo run

# 터미널 2: 클라이언트 접속 테스트 (nc)
$ nc 127.0.0.1 6380`,
      output: `WELCOME Mini-KV (SET/GET/DEL/STATS/QUIT)
SET framework FastAPI -> Axum
OK
GET framework
VALUE FastAPI -> Axum
STATS
KEYS 1
QUIT
BYE`
    },
    extensions: [
      '키마다 만료 시간(TTL)을 붙이는 `EXPIRE <key> <seconds>` 명령을 `Instant`와 함께 구현해 보세요.',
      'Append-Only Log(`wal.log`) 파일에 `SET`/`DEL` 명령을 기록해 서버 재시작 후에도 데이터를 복구하도록 영속성을 추가해 보세요.'
    ]
  }
];
