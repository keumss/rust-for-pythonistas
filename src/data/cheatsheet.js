export const CHEATSHEET_CATEGORIES = [
  {
    title: '1. 개발 환경 & 도구',
    rows: [
      { py: 'pyenv / uv python', rs: 'rustup', note: '버전 및 툴체인 설치·전환' },
      { py: 'pyproject.toml + poetry.lock', rs: 'Cargo.toml + Cargo.lock', note: '프로젝트 설정 및 의존성 잠금' },
      { py: 'pip install pkg / uv add pkg', rs: 'cargo add crate_name', note: '외부 크레이트 추가' },
      { py: 'ruff check & black', rs: 'cargo clippy & cargo fmt', note: '정적 린트 및 자동 포매팅' },
      { py: 'pytest', rs: 'cargo test', note: '단위·통합 테스트 실행' }
    ]
  },
  {
    title: '2. 변수, 문자열, 컬렉션',
    rows: [
      { py: 'x = 10', rs: 'let x = 10; / let mut x = 10;', note: '기본 불변, 수정 시 mut 명시' },
      { py: 'str (단일 문자열 타입)', rs: 'String (소유) / &str (빌림)', note: '함수 인자는 &str 권장' },
      { py: 'f"hi {name}"', rs: 'format!("hi {name}")', note: '컴파일 타임 포맷 검증' },
      { py: 'list[T] -> [1, 2, 3]', rs: 'Vec<T> -> vec![1, 2, 3]', note: '힙 동적 배열' },
      { py: 'dict[K, V] / defaultdict', rs: 'HashMap<K, V> + entry().or_insert()', note: '키-값 해시 맵' },
      { py: 'set[T]', rs: 'HashSet<T>', note: '중복 없는 집합' }
    ]
  },
  {
    title: '3. Null/에러 처리 & 분기',
    rows: [
      { py: 'Optional[T] (T | None)', rs: 'Option<T> (Some(v) | None)', note: 'None 체크를 컴파일러가 강제' },
      { py: 'try / except / raise', rs: 'Result<T, E> (Ok(v) | Err(e)) + ?', note: '예외 대신 값으로 에러 전파' },
      { py: 'x if cond else y', rs: 'if cond { x } else { y }', note: 'if 자체가 표현식' },
      { py: 'match / case (3.10+)', rs: 'match val { ... }', note: '모든 분기 완전성(Exhaustiveness) 검사' },
      { py: 'with open(p) as f:', rs: 'RAII / Drop 트레이트 (스코프 종료 시 자동 해제)', note: '파일·락·메모리 모두 자동 정리' }
    ]
  },
  {
    title: '4. 추상화, 반복자, 동시성',
    rows: [
      { py: '@dataclass + methods', rs: 'struct + impl + #[derive(Debug)]', note: '상속 대신 조합(Composition)' },
      { py: 'Protocol / ABC', rs: 'trait + impl Trait for Type', note: '정적(impl) / 동적(dyn) 디스패치 선택' },
      { py: '[x*2 for x in nums if x > 0]', rs: 'nums.iter().filter(|&&x| x > 0).map(|&x| x * 2).collect()', note: '지연 평가, Zero-cost 추상화' },
      { py: 'multiprocessing (GIL 우회)', rs: 'std::thread / rayon (.par_iter())', note: 'GIL 없는 진짜 멀티스레드 + 데이터 레이스 컴파일 차단' },
      { py: 'asyncio + aiohttp', rs: 'tokio + reqwest / axum', note: '고성능 비동기 런타임' },
      { py: 'pydantic BaseModel', rs: 'serde (#[derive(Serialize, Deserialize)])', note: '제로 오버헤드 타입 안전 직렬화' }
    ]
  }
];
