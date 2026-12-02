# MLIP for BIOCC

[학습 대시보드](https://skylark51.github.io/MLIPforBIOCC/)

생물무기화학 MLIP의 분야별 학습, 날짜별 변화와 논문용 평가 자료를 관리해요.

분야: Carbamate BDE, 곡률 및 최적화, SCF 전자밀도, Co–Me3-TPADP, Mn–peroxo, 기존 Gaussian archive.

## 사용

GitHub Pages에서 main 브랜치의 루트(/)를 배포해요. 외부 JS 라이브러리, npm 설치, 빌드가 필요 없어요. 로컬 확인: 저장소 루트에서 `python -B -m http.server 8765`를 실행하고 http://localhost:8765 를 열어요.

## 자료

- records.json: 정규화된 관측값, 분할, 비교 계열, 단위, 모델 시점, 출처
- evidence.json: 원본 보고서 SHA256와 발췌 수치
- METHODS.md: 비교 조건과 논문 반영 기준
- validate.py: 자료 무결성과 계산 규칙 검사

매일 observations에 실제 평가일의 기록을 추가해요. 평가 자료나 조건이 바뀌면 새 series를 부여해요. 관측이 없는 날은 빈 상태로 유지하며 날짜를 추정해 채우지 않아요. 날짜가 확인된 캠페인의 첫 기록은 2026-12-01이에요. 기존 archive의 최초 학습일은 미확인이므로 날짜별 그래프와 분리해요.

자동 계산 제출, 원격 서버 주기 조회, 임의 재학습은 포함하지 않아요.

검사: `python -B validate.py`, `node --check dashboard.js`.

## Mn workflow 현황

workflow.json에 네 Gaussian workflow의 52단계, 카바메이트별 새 프레임 수, 12개 학습기 업데이트, CPU 배정과 실측 사용량을 기록해요. 고정 8구조의 checkpoint 선택 평가는 기존 30프레임 검증과 분리해서 표시해요.

현황은 서버에서 수집해 배포한 스냅샷이에요. 화면에 수집 시각을 표시하고, 현황 새로고침은 배포된 JSON을 다시 읽어요. 서버 추적기의 15초 수집과 웹사이트 배포는 별도예요. 재수집용 프로그램과 출력은 Lion의 기존 YoungCC 경로 바로 아래에 있어요. METHODS.md의 재수집 절차와 비교 기준을 따라 workflow.json, records.json, evidence.json을 함께 갱신해요.
