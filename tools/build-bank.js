/* 복습 문제 은행 만들기 — 토익 보카 30일과 OPIc IH 1000의 내용을 data/bank.json 으로 뽑는다.
   쓰는 법: node tools/build-bank.js <toeic-opic-hub 폴더>
   키는 각 앱이 저장하는 키와 똑같이 맞춘다:
     토익 보카  hv_checked 의 "일차_번호"      → "t:1_3"
     OPIc IH   opic-ih-1000 done 의 "주제.w|p|s.번호" → "o:0.s.4"  */
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = process.argv[2];
if (!src) { console.error('toeic-opic-hub 폴더를 넣어 주세요'); process.exit(1); }

const clean = s => (s || '').replace(/<(?!\/?b>)[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const bank = {};
const put = (id, x) => {
  const it = { en: clean(x.en), kr: clean(x.kr) };
  if (x.ex) it.ex = clean(x.ex);
  if (x.exkr) it.exkr = clean(x.exkr);
  if (x.pos) it.pos = clean(x.pos);
  bank[id] = it;
};

/* 토익 보카: hackers_toeic_vocab_30.html 안의 const DAYS = [...] */
const html = fs.readFileSync(path.join(src, 'hackers_toeic_vocab_30.html'), 'utf8');
const start = html.indexOf('const DAYS =');
let i = html.indexOf('[', start), depth = 0, j = i, q = null;
for (; j < html.length; j++) {
  const c = html[j];
  if (q) { if (c === '\\') j++; else if (c === q) q = null; continue; }
  if (c === '"' || c === "'" || c === '`') q = c;
  else if (c === '[') depth++;
  else if (c === ']' && --depth === 0) break;
}
const DAYS = vm.runInNewContext('(' + html.slice(i, j + 1) + ')');
let tN = 0;
DAYS.forEach(d => (d.words || []).forEach(w => { put(`t:${d.num}_${w.n}`, w); tN++; }));

/* OPIc IH: src/data/t*.js 가 window.TOPICS.push({...}) 를 한다 */
const ctx = { window: { TOPICS: [] } };
fs.readdirSync(path.join(src, 'src/data')).filter(f => /^t\d+\.js$/.test(f)).sort()
  .forEach(f => vm.runInNewContext(fs.readFileSync(path.join(src, 'src/data', f), 'utf8'), ctx));
const KINDS = { w: 'words', p: 'phrases', s: 'sents' };
let oN = 0;
ctx.window.TOPICS.forEach((t, ti) => Object.keys(KINDS).forEach(k =>
  (t[KINDS[k]] || []).forEach((x, n) => { put(`o:${ti}.${k}.${n}`, Object.assign({ topic: t.title }, x)); bank[`o:${ti}.${k}.${n}`].topic = t.title; oN++; })));

fs.writeFileSync(path.join(__dirname, '..', 'data', 'bank.json'), JSON.stringify(bank));
console.log(`토익 ${tN}개, OPIc ${oN}개, 모두 ${Object.keys(bank).length}개`);
