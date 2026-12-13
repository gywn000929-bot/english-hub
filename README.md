# 영어 공부 대시보드 (english-hub)

흩어진 영어 공부 사이트 7개를 한 화면에서 여는 대시보드예요.

**주소:** https://gywn000929-bot.github.io/english-hub/

- **오늘 할 것:** 오늘 아직 안 연 앱 중에서 가장 오래 쉰 앱 3개를 추천해요.
- **연속 학습일 · 이번 주 달력:** 앱들의 기록을 모아서 날마다 몇 개 앱을 공부했는지 보여 줘요.
- **영역 탭:** 말하기 · 쓰기 · 시험 · 읽기로 나눠 볼 수 있어요.
- **앱 카드:** 앱마다 진도, 마지막 공부한 날, 하위 화면 바로가기가 있어요.
- 휴대폰 홈 화면에 앱처럼 설치할 수 있어요(PWA).

<img src="docs/screenshot.png" width="320" alt="휴대폰 화면 예시 (테스트 기록)">

## 어떻게 진도를 읽나

모든 앱이 같은 주소(`gywn000929-bot.github.io`) 아래에 있어서, 각 앱이 이 기기 브라우저(localStorage)에 저장한 기록을 대시보드가 읽을 수 있어요.

- 대시보드는 **읽기만** 하고 다른 앱의 기록을 고치지 않아요.
- 다른 기기에서 한 공부는 그 기기에서만 보여요.

대시보드가 직접 쓰는 키는 `hub_seen` 하나예요. 앱을 연 날을 `{앱: {날짜: 1}}` 모양으로 남기고, 120일이 지난 날짜는 지워요. 이 키는 아래 두 곳에서 기록해요.
- 대시보드에서 앱 링크를 누를 때
- 각 앱 화면 왼쪽 가장자리에 넣은 **'대시보드'** 탭 스크립트가 앱을 열 때

## 앱별 저장 키 조사표

| 앱 | 저장 키 | 내용 | 대시보드에서 쓰는 곳 |
|---|---|---|---|
| english-speak (Speak Up!) | `speakup_progress_v2` | `{유닛id: true}` 끝낸 유닛 | 유닛 n / 145 진도 막대 |
| english-speak 문제 은행 | `qmaster_v2` | `{wrong, read}` | 틀린 문제 수 |
| speaking 매일 영어 사전 | `ded-mine` | 내가 모은 표현 배열 | 내 표현 개수 |
| speaking 상황 회화 | `et-scene`, `et-voice` | 마지막 장면, 음성 | (쓰지 않음) |
| English-writing | `esmt-v2` | `{items, days: {YYYY-MM-DD: 횟수}, best, alts}` | 연습한 문장 수, 공부한 날짜 |
| opic-study (OPIc 포켓) | `opic-pocket-v2` | `{done, activity: {YYYY-MM-DD: [카드id]}, goal, srs, ...}` | 익힌 카드 수, 오늘 목표 진도, 공부한 날짜 |
| toeic-opic-hub OPIc IH 1000 | `opic-ih-1000` | `{done, streak: {n, last}, today: {d, ids}, ...}` | 문장 n / 1000, 공부한 날짜 |
| toeic-opic-hub 토익 보카 | `hv_checked`, `hv_today`, `hv_write` | 체크한 단어, 오늘 익힌 단어 `{d: 'Y-M-D', keys}` | 체크한 단어 수, 공부한 날짜 |
| WSJ | `wsj_activity`, `wsj_read`, `wsj_vocab` | 활동 기록 `[{t, text}]`, 읽은 기사, 단어장 | 읽은 기사 수, 단어장 수, 공부한 날짜 |
| read (Book Study) | `bookstudy_v1` | `{read: {책:장: 1}, words, ...}` | 읽은 장 수, 저장한 단어 수 |

날짜가 남지 않는 앱(Speak Up!, Speaking 연습실, Book Study)은 `hub_seen`의 "열어 본 날"로 공부한 날을 셉니다.

## 파일

- `index.html`: 대시보드 (빌드 없음, 정적 파일 하나)
- `manifest.webmanifest`, `sw.js`, `icons/`: 홈 화면 설치용
- `fonts/`: Pretendard (SIL OFL, `fonts/OFL-Pretendard.txt`)
