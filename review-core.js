/* 꺼내 쓰기 복습 — 대시보드와 복습 화면이 같이 쓰는 부분.
   각 앱에서 "배웠다"고 표시한 단어·문장을 모아, 간격 반복(SRS) 일정으로 다시 꺼내 쓰게 한다.
   다른 앱의 저장 키는 읽기만 하고, 복습 일정은 hub_review 하나에만 쓴다. */
(function (root) {
  'use strict';
  var STATE_KEY = 'hub_review';
  var INTERVALS = [0, 1, 2, 4, 7, 15, 30, 60];   // 상자 번호별 다음 복습까지 날 수
  var DAILY_NEW = 8;                              // 하루에 새로 들이는 카드 수
  var DAILY_MAX = 25;                             // 하루 복습 최대 장 수
  var STARTER_NEW = 5;                            // 배운 게 없을 때 추천 문장 수

  function J(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function pad(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ymd(new Date()); }
  function addDays(s, n) { var d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); }

  function loadState() {
    var s = J(STATE_KEY) || {};
    s.items = s.items || {};
    s.days = s.days || {};
    return s;
  }
  function saveState(s) { try { localStorage.setItem(STATE_KEY, JSON.stringify(s)); } catch (e) {} }

  /* 각 앱에서 배운 것 모으기. 문제 은행(bank)에 있는 앱은 id만, 나머지는 내용까지 만든다. */
  function learnedItems() {
    var out = [];
    var hv = J('hv_checked') || {};
    Object.keys(hv).forEach(function (k) { if (hv[k]) out.push({ id: 't:' + k, src: '토익 보카' }); });
    var oi = (J('opic-ih-1000') || {}).done || {};
    Object.keys(oi).forEach(function (k) { if (oi[k]) out.push({ id: 'o:' + k, src: 'OPIc IH' }); });
    var bw = (J('bookstudy_v1') || {}).words || {};
    Object.keys(bw).forEach(function (k) {
      var w = bw[k]; if (w && w.ko) out.push({ id: 'b:' + k, src: 'Book Study', en: w.w || w.base || k, kr: w.ko });
    });
    var wv = J('wsj_vocab') || {};
    Object.keys(wv).forEach(function (k) {
      var w = wv[k]; if (w && w.ko) out.push({ id: 'w:' + k, src: 'WSJ', en: w.word || k, kr: w.ko, def: w.en || '' });
    });
    var dm = J('ded-mine') || [];
    if (Array.isArray(dm)) dm.forEach(function (m) {
      if (m && m.en && (m.ko || m.q)) out.push({ id: 'd:' + (m.id || m.at || m.en), src: '매일 영어 사전', en: m.en, kr: m.ko || m.q, sentence: true });
    });
    return out;
  }

  /* 오늘 할 복습: 기한이 된 카드 + 새 카드(하루 DAILY_NEW장까지) */
  function plan(bank) {
    var st = loadState(), t = today();
    var day = st.days[t] || { done: 0, new: 0, ok: 0 };
    var learned = learnedItems();
    var byId = {}; learned.forEach(function (x) { byId[x.id] = x; });
    var ok = function (id) { return !bank || id.charAt(1) !== ':' || 'to'.indexOf(id.charAt(0)) < 0 || !!bank[id]; };

    var due = Object.keys(st.items).filter(function (id) { return st.items[id].due <= t && ok(id); })
      .sort(function (a, b) { return st.items[a].due < st.items[b].due ? -1 : st.items[a].due > st.items[b].due ? 1 : st.items[a].b - st.items[b].b; });
    var fresh = learned.filter(function (x) { return !st.items[x.id] && ok(x.id); });
    var newLeft = Math.max(0, DAILY_NEW - day.new);
    var starter = false;
    if (!fresh.length && bank && !Object.keys(st.items).length) {
      /* 아직 아무 앱에서도 "배웠다" 표시가 없으면 OPIc 핵심 문장부터 */
      starter = true;
      fresh = Object.keys(bank).filter(function (id) { return /^o:\d+\.s\.\d+$/.test(id) && !st.items[id]; })
        .slice(0, 200).map(function (id) { return { id: id, src: 'OPIc IH 추천' }; });
      newLeft = Math.max(0, STARTER_NEW - day.new);
    }
    shuffle(fresh);
    var news = fresh.slice(0, newLeft);
    var room = Math.max(0, DAILY_MAX - day.done);
    var queue = due.map(function (id) {
      if (byId[id]) return byId[id];
      var c = st.items[id].c;   // 앱에서 지운 단어는 보관해 둔 내용으로
      if ('to'.indexOf(id.charAt(0)) < 0 && !c) return null;
      var x = { id: id, src: srcName(id) };
      if (c) Object.keys(c).forEach(function (k) { x[k] = c[k]; });
      return x;
    }).filter(Boolean).slice(0, room);
    queue = queue.concat(news.map(function (x) { x.isNew = true; return x; })).slice(0, room);
    return {
      queue: queue, due: due.length, newCount: news.length, learned: learned.length,
      tracked: Object.keys(st.items).length, day: day, starter: starter
    };
  }

  function srcName(id) {
    return { t: '토익 보카', o: 'OPIc IH', b: 'Book Study', w: 'WSJ', d: '매일 영어 사전', e: '내 이야기 영어로', m: '내가 고친 문장' }[id.charAt(0)] || '';
  }

  /* 평가 반영: 0 다시 · 1 어려움 · 2 좋음 · 3 쉬움 */
  function grade(item, g, snapshot) {
    var st = loadState(), t = today();
    var it = st.items[item.id] || { b: 0, n: 0, lapses: 0 };
    var wasNew = !st.items[item.id];
    if (g === 0) { it.b = 0; it.due = t; it.lapses++; }
    else if (g === 1) { it.b = Math.max(1, it.b); it.due = addDays(t, 1); }
    else if (g === 2) { it.b = Math.min(INTERVALS.length - 1, it.b + 1); it.due = addDays(t, INTERVALS[it.b]); }
    else { it.b = Math.min(INTERVALS.length - 1, it.b + 2); it.due = addDays(t, INTERVALS[it.b]); }
    it.n++; it.last = t;
    if (snapshot) it.c = snapshot;   // 앱 밖 카드(Book Study·WSJ·사전)는 내용도 같이 보관
    st.items[item.id] = it;
    var day = st.days[t] || { done: 0, new: 0, ok: 0 };
    day.done++; if (wasNew) day.new++; if (g >= 2) day.ok++;
    st.days[t] = day;
    /* 오래된 하루 기록은 120일까지만 */
    var cut = addDays(t, -120);
    Object.keys(st.days).forEach(function (d) { if (d < cut) delete st.days[d]; });
    saveState(st);
    markSeen();
    return it;
  }

  /* 복습 목록에 바로 넣기 (내 이야기 영어로에서 고친 문장 등). 이미 있으면 내용만 새로 */
  function add(id, snapshot, inDays) {
    var st = loadState();
    var it = st.items[id] || { b: 0, n: 0, lapses: 0, due: addDays(today(), inDays == null ? 1 : inDays) };
    it.c = snapshot;
    st.items[id] = it;
    saveState(st);
    return it;
  }

  function markSeen() {
    try {
      var o = J('hub_seen') || {};
      (o.review = o.review || {})[today()] = 1;
      localStorage.setItem('hub_seen', JSON.stringify(o));
    } catch (e) {}
  }

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  root.HubReview = {
    plan: plan, grade: grade, add: add, srcName: srcName, loadState: loadState, learnedItems: learnedItems, today: today,
    INTERVALS: INTERVALS, DAILY_NEW: DAILY_NEW, DAILY_MAX: DAILY_MAX
  };
})(this);
