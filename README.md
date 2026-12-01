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
