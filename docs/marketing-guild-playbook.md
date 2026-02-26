# Marketing Guild Playbook

## 1) 목표

- 1차 목표: `팔로워 성장`
- 2차 목표: `개인 브랜딩 강화(Web3 + AI + 마케팅 자동화 + 스타트업 전략)`

## 2) 운영 방식

- 채널: X(Twitter) 1개 계정
- 운영 모드: 반자동
- 생성: AI 길드 5전략
- 발행: 사람(수동 업로드)
- 평가: 6시간 뒤 성과 입력 + 점수 계산

## 3) 길드 구성

- `POLARIZER`: 강한 훅/의견 대립 포맷
- `EDUCATOR`: 프레임워크/실행 가이드
- `DATA`: 숫자/구조/근거 중심
- `STORY`: 경험/실패/교훈 중심
- `TREND`: 최신 이슈 해석

## 4) 일일 루프 (20~30분)

1. 오늘 주제 1개 선정
2. 전략 5개 초안 생성
3. 3개 선별 후 발행
4. 6시간 뒤 성과 입력
5. 점수 계산
6. 하위 전략 1개 프롬프트 개선

## 5) 점수 규칙

- 기본식:
  `score = followers_gained*0.4 + profile_click_rate*0.2 + engagement_rate*0.2 + reply_depth*0.2`
- `engagement_rate = (likes + replies + reposts) / impressions`
- `profile_click_rate = profile_clicks / impressions`
- `reply_depth`: 토론형 댓글 비율(0~1)

## 6) 생존/진화 규칙

- 3회 연속 하위 전략: 톤/구조 수정
- 5회 연속 하위 전략: 전략 교체
- 상위 전략: 다음날 발행 우선권 + 스레드 길이 확장

## 7) 안전 규칙

- 자동 포스팅 금지(초기)
- 하루 발행량 상한 설정
- 논쟁형 포맷(`POLARIZER`)은 1일 1회 제한
- 브랜드 금칙어/금지주제 사전 등록

## 8) 산출물

- `templates/strategy-prompts.md`: 전략 프롬프트 원본
- `templates/score-template.csv`: 성과 입력 및 점수 계산용 템플릿

## 9) 점수 계산 커맨드

- 기본 템플릿 계산: `npm run score:calc`
- 다른 파일 계산: `npm run score:calc -- ./path/to/your-score.csv`
