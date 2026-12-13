# 영어 공부 대시보드 (english-hub)

흩어진 영어 공부 사이트 7개를 한 화면에서 여는 대시보드예요.

**주소:** https://gywn000929-bot.github.io/english-hub/

- **오늘 할 것:** 오늘 아직 안 연 앱 중에서 가장 오래 쉰 앱 3개를 추천해요.
- **연속 학습일 · 이번 주 달력:** 앱들의 기록을 모아서 날마다 몇 개 앱을 공부했는지 보여 줘요.
- **영역 탭:** 말하기 · 쓰기 · 시험 · 읽기로 나눠 볼 수 있어요.
- **앱 카드:** 앱마다 진도, 마지막 공부한 날, 하위 화면 바로가기가 있어요.
- **꺼내 쓰기 복습 (`review.html`):** 아래에 따로 설명했어요.
- **내 이야기 영어로 (`talk.html`):** 쉬운 일상 문장을 말하는 연습이에요. 10개 주제에 60문장(`data/daily.json`, 직접 쓴 내용)이 있어요. 한국어 상황을 보고 말한 뒤, 자연스러운 문장, 한국 사람이 자주 하는 어색한 표현과 그 이유, 통째로 외울 덩어리 표현을 봐요. "내 문장 고치기"에서는 내 API 키로 Claude가 내 문장을 고쳐 줘요. 키는 Speaking 앱과 같은 `ded-anthropic-key`에 저장돼요. 고친 기록은 `hub_mine`에 남고, 연습한 문장(`e:`)과 저장한 문장(`m:`)은 꺼내 쓰기 복습으로 들어가요.
- 휴대폰 홈 화면에 앱처럼 설치할 수 있어요(PWA).

## 꺼내 쓰기 복습

7개 앱에서 **배웠다고 표시한** 단어·표현·문장을 한 곳에 모아, 잊어버릴 때쯤 다시 **내 입으로 꺼내 쓰게** 하는 화면이에요.

1. 한국어 문장을 보고 영어로 소리 내어 말하거나(🎤 음성 인식) 써요.
2. 정답과 단어 단위로 비교해요. 맞힌 단어는 초록, 빠진 단어는 빨강, 핵심 표현은 밑줄이에요.
3. 원어민 발음(🔊)을 듣고 따라 말해요(🎤 따라 말하기 점수).
4. 다시 / 어려움 / 좋음 / 쉬움 중에 고르면 다음 복습 날짜가 정해져요. 간격은 1일 → 2일 → 4일 → 1주 → 2주 → 한 달 → 두 달이에요.

이 방식을 고른 이유:
- **꺼내 쓰기(인출 연습):** 다시 읽기보다 직접 떠올려 보는 쪽이 기억에 훨씬 오래 남아요.
- **간격 반복:** 잊어버릴 때쯤 다시 보면 적은 시간으로 오래 기억해요.
- **말하기(산출):** 기존 앱들은 대부분 보고 알아보는 공부라서, 직접 말로 꺼내는 연습이 빠져 있었어요.
- 하루 최대 25장(새 카드 8장)이라 10분 안팎이면 끝나요.

| 어디서 모으나 | 저장 키 | 카드 모양 |
|---|---|---|
| 토익 보카 30일 | `hv_checked` (체크한 단어) | 한국어 예문 → 영어 예문 전체 (핵심 단어 뜻 힌트) |
| OPIc IH 1000 | `opic-ih-1000` 의 `done` | 단어·표현은 예문 전체, 문장은 문장 그대로 |
| Book Study | `bookstudy_v1` 의 `words` (뜻 있는 것) | 뜻 → 단어, 그리고 그 단어로 내 문장 만들기 |
| WSJ | `wsj_vocab` (뜻 있는 것) | 뜻 → 단어 |
| 매일 영어 사전 | `ded-mine` | 한국어 → 영어 문장 |

- 아직 아무 앱에서도 배운 표시가 없으면 OPIc 핵심 문장 5개로 시작해요.
- 토익·OPIc 카드 내용은 `data/bank.json`에 들어 있어요. 원본 앱 내용이 바뀌면 `node tools/build-bank.js <toeic-opic-hub 폴더>`로 다시 만들어요.
- 복습 일정은 `hub_review` 키 하나에만 저장해요. 다른 앱의 기록은 읽기만 해요.

<img src="docs/screenshot.png" width="320" alt="휴대폰 화면 예시 (테스트 기록)">

## 어떻게 진도를 읽나

모든 앱이 같은 주소(`gywn000929-bot.github.io`) 아래에 있어서, 각 앱이 이 기기 브라우저(localStorage)에 저장한 기록을 대시보드가 읽을 수 있어요.

- 대시보드는 **읽기만** 하고 다른 앱의 기록을 고치지 않아요.
- 다른 기기에서 한 공부는 그 기기에서만 보여요.

대시보드가 직접 쓰는 키는 `hub_seen`과 `hub_review`(꺼내 쓰기 복습 일정) 두 개예요. `hub_seen`은 앱을 연 날을 `{앱: {날짜: 1}}` 모양으로 남기고, 120일이 지난 날짜는 지워요. 이 키는 아래 두 곳에서 기록해요.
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

- `index.html`: 대시보드
- `review.html`, `review-core.js`: 꺼내 쓰기 복습
- `talk.html`, `data/daily.json`: 내 이야기 영어로
- `data/bank.json`, `tools/build-bank.js`: 토익·OPIc 복습 문제 은행
- `manifest.webmanifest`, `sw.js`, `icons/`: 홈 화면 설치용
- `fonts/`: Pretendard (SIL OFL, `fonts/OFL-Pretendard.txt`)
