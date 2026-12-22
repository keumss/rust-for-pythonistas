# Rust for Pythonistas

파이썬(Python) 중급 개발자를 위한 **Rust 실전 학습 웹사이트**입니다.

- **라이브 사이트 (GitHub Pages)**: https://keumss.github.io/rust-for-pythonistas/
- **대상**: 프로그래밍 입문자가 아닌 Python 중급 개발자
- **구성**: **기초 · 중급 · 실전** 11개 레슨 + **4개 실전 미니 프로젝트** + Python↔Rust 치트시트

## 주요 기능

- **제로 의존성 다국어 신택스 하이라이터** (`Rust`, `Python`, `TOML`, `Bash` 지원 — 라이프타임 `'a`, 매크로 `println!`, 속성 `#[derive]`, 줄 번호, 강조 줄, 원클릭 복사)
- **Python ↔ Rust 비교 뷰**: 데스크톱 나란히 비교 / 모바일 탭 전환
- **컴파일러 에러 & 실행 결과 토글**: `E0382` 등 핵심 `rustc` 에러 해설 포함
- **인터랙티브 퀴즈 & 미니 프로젝트 워크벤치**: 진도율·체크리스트 `localStorage` 자동 저장, 단계별 힌트, 파일별 완성 코드 탭
- **라이트 / 다크 테마** 및 실시간 키워드 검색

## 커리큘럼

### Track 1 · 기초
1. 설치와 첫 실행 (`rustup` & `cargo`)
2. 변수, 정적 타입, 표현식과 제어 흐름
3. 소유권(Ownership), 이동(Move), 대여(Borrowing)
4. 구조체(`struct`), 열거형(`enum`) & 패턴 매칭(`match`)
- **🛠 미니 프로젝트 1**: CLI 인터랙티브 할 일(Todo) 관리자

### Track 2 · 중급
5. 에러 처리: `Option<T>`, `Result<T, E>` 그리고 `?` 연산자
6. 컬렉션(`Vec`·`HashMap`), 제네릭 & 트레이트(`Trait`)
7. 클로저, 이터레이터(`Iterator`) & 라이프타임(`'a`)
8. 모듈 시스템, 내장 테스트 & 크레이트 생태계
- **🛠 미니 프로젝트 2**: `minigrep` — 고속 텍스트·로그 검색 CLI

### Track 3 · 실전
9. 스마트 포인터와 내부 가변성 (`Box`, `Rc`, `Arc`, `RefCell`, `Mutex`)
10. 두려움 없는 동시성 & `async/await` (`thread::scope`, `rayon`, `tokio`)
11. 실전 생태계: `serde` JSON 직렬화 & `PyO3`로 Python 가속하기
- **🛠 미니 프로젝트 3**: 멀티스레드 병렬 로그 분석기
- **🛠 미니 프로젝트 4**: 동시성 인메모리 KV 스토어 서버 (Mini-Redis + `axum` 확장)

## 로컬 검증 및 빌드

```bash
# 신택스 하이라이터 단위 테스트
npm test

# 커리큘럼 내 Rust 예제 & 4개 미니 프로젝트 실제 rustc/cargo 컴파일 검증
npm run verify:rust

# 단일 자립형 HTML 번들(dist/index.html) 생성
npm run build
```
