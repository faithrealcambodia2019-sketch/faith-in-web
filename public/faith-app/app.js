/* Faith App on the web (faithin.co/faith-app). Same content and look as the iPhone app, step by step.
   Home, Bible (through faithin.co's own Bible service), Learn (Bible quiz) and Me (settings).
   Every word on screen comes in Khmer and English: T("ខ្មែរ", "English"). */
(function () {
  "use strict";

  // ---------- Settings kept on this phone ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem("fa." + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("fa." + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  const S = {
    lang: store.get("lang", "km"),
    version: store.get("version", "KHMER_OLD_1954"),
    size: store.get("size", 20),
    roundLength: store.get("roundLength", 10),
    timer: store.get("timer", 20),
  };
  const T = (km, en) => (S.lang === "km" ? km : en);
  const KD = "០១២៣៤៥៦៧៨៩";
  const num = (n) => (S.lang === "km" ? String(n).replace(/[0-9]/g, (d) => KD[d]) : String(n));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const $app = document.getElementById("app");
  const $tabs = document.getElementById("tabs");

  // ---------- Data ----------
  const cache = {};
  const json = (url) => cache[url] || (cache[url] = fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { delete cache[url]; throw e; }));
  const data = (name) => json("/faith-app/data/" + name + ".json");
  let BOOKS = [];
  const bookOf = (c) => BOOKS.find((b) => b.c === c) || BOOKS.find((b) => b.c === "JHN");
  const bookName = (b) => (S.lang === "km" ? b.km.replace(/​/g, "") : b.en);
  const VERSIONS = {
    KHMER_OLD_1954: { km: "១៩៥៤", en: "1954", credit: "© 1954, 1962 Bible Society in Cambodia", name: T("ព្រះគម្ពីរខ្មែរបកប្រែចាស់ ១៩៥៤", "Khmer Old Version 1954") },
    WEB: { km: "WEB", en: "WEB", credit: "World English Bible · Public domain", name: "World English Bible" },
  };

  // ---------- Dates and the same pick for everyone each day ----------
  const MONTHS_KM = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"];
  const DAYS_KM = ["អាទិត្យ", "ច័ន្ទ", "អង្គារ", "ពុធ", "ព្រហស្បតិ៍", "សុក្រ", "សៅរ៍"];
  const today = () => new Date();
  const dayKey = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const dayNumber = (d) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2024, 0, 1)) / 86400000);
  const longDate = (d) => S.lang === "km"
    ? "ថ្ងៃ" + DAYS_KM[d.getDay()] + " ទី" + num(d.getDate()) + " ខែ" + MONTHS_KM[d.getMonth()] + " ឆ្នាំ" + num(d.getFullYear())
    : d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  function rng(seed) {   // small fixed random numbers (mulberry32)
    let a = seed >>> 0;
    return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffle(list, rand) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // ---------- Icons: plain outlines, like the iPhone app's tab bar ----------
  const ICON = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg>',
    bible: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/><path d="M12 6.5v7M9.5 9h5"/></svg>',
    learn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v5c0 1.2 2.5 3 5.5 3s5.5-1.8 5.5-3v-5"/><path d="M21.5 9v5"/></svg>',
    me: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="10" r="3.2"/><path d="M6.3 18.3c1.3-2 3.3-3 5.7-3s4.4 1 5.7 3"/></svg>',
    quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.3 2.4c-.6.3-.9.8-.9 1.4v.6"/><path d="M12 17h.01"/></svg>',
    practice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 15l3-4 3 2 4-6"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    books: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="4.5" height="16" rx="1"/><rect x="9.5" y="4" width="4.5" height="16" rx="1"/><path d="m15.5 5.2 3.9-1 2.6 14.8-3.9 1z"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5c.6 3-1.2 4.6-2.6 6.2C8 10.3 7 11.8 7 14a5 5 0 0 0 10 0c0-2.3-1.1-3.6-2-4.7-.2 1.3-.9 2.2-1.8 2.6.3-3.6-.4-6.9-1.2-9.4z"/></svg>',
    chevDown: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  };

  // ---------- Tab bar ----------
  const TABS = [
    { id: "home", km: "ទំព័រដើម", en: "Home", icon: ICON.home },
    { id: "bible", km: "ព្រះគម្ពីរ", en: "Bible", icon: ICON.bible },
    { id: "learn", km: "សិក្សា", en: "Learn", icon: ICON.learn },
    { id: "me", km: "ខ្ញុំ", en: "Me", icon: ICON.me },
  ];
  function tabs(active) {
    $tabs.innerHTML = '<div class="in">' + TABS.map((t) =>
      '<a href="#/' + t.id + '" class="' + (t.id === active ? "on" : "") + '"' + (t.id === active ? ' aria-current="page"' : "") + ">" + t.icon + "<span>" + T(t.km, t.en) + "</span></a>").join("") + "</div>";
  }
  function page(html, tab) {
    document.body.classList.toggle("no-tabs", !tab);
    if (tab) tabs(tab);
    $app.innerHTML = html;
    window.scrollTo(0, 0);
  }

  // ---------- Home ----------
  async function home() {
    const [verses] = await Promise.all([data("verses")]);
    const d = today(), n = dayNumber(d);
    const order = shuffle([...verses.keys()], rng(Math.floor(n / verses.length) + 77));
    const v = verses[order[n % verses.length]];
    const pos = store.get("pos", { b: "JHN", c: 1 });
    const b = bookOf(pos.b);
    const daily = store.get("daily", {});
    const doneToday = daily.last === dayKey(d);
    const streak = dailyStreak(daily);
    const lamp = verses.find((x) => x.en === "Psalm 119:105");
    const hour = d.getHours();
    const hello = hour < 12 ? T("អរុណសួស្ដី", "Good morning") : hour < 18 ? T("ទិវាសួស្ដី", "Good afternoon") : T("សាយណ្ហសួស្ដី", "Good evening");
    page(
      '<p class="eyebrow">' + esc(longDate(d)) + "</p>" +
      '<h1 class="title">' + esc(hello) + "</h1>" +
      '<a class="brand-card" href="#/bible/' + b.c + "/" + pos.c + '">' +
        '<div class="small">' + T("បន្តអាន", "Continue reading") + "</div>" +
        '<div class="big">' + esc(bookName(b)) + " " + num(pos.c) + "</div>" +
        '<div class="small">' + T("ជំពូក " + num(pos.c) + " នៃ " + num(b.ch), "Chapter " + pos.c + " of " + b.ch) + "</div>" +
        '<div class="bar"><i style="width:' + Math.round((pos.c / b.ch) * 100) + '%"></i></div>' +
      "</a>" +
      '<div class="card">' +
        '<div class="label">' + T("ខគម្ពីរប្រចាំថ្ងៃ", "Verse of the day") + "</div>" +
        '<p class="verse">' + esc(S.lang === "km" ? v.text.replace(/​/g, "") : v.text_en) + "</p>" +
        '<p class="ref">' + esc(S.lang === "km" ? v.book + " " + v.ref : v.en) + "</p>" +
      "</div>" +
      '<div class="grid2">' +
        '<a class="card tap" href="#/quiz/daily">' +
          '<div class="label">' + ICON.calendar.replace("<svg ", '<svg width="18" height="18" ') + T("ប្រចាំថ្ងៃ", "Daily") + "</div>" +
          '<div style="font-weight:700">' + T("ការប្រកួតប្រចាំថ្ងៃ", "Daily challenge") + "</div>" +
          '<div class="small">' + (doneToday ? T("រួចហើយសម្រាប់ថ្ងៃនេះ", "Done for today") : T(num(5) + " សំណួរ", "5 questions")) + "</div>" +
          (streak > 0 ? '<div class="pill" style="margin-top:10px;color:var(--gold)">' + ICON.flame.replace("<svg ", '<svg width="15" height="15" ') + num(streak) + " " + T("ថ្ងៃ", streak === 1 ? "day" : "days") + "</div>" : "") +
        "</a>" +
        '<a class="card tap" href="#/quiz/quick">' +
          '<div class="label">' + ICON.quiz.replace("<svg ", '<svg width="18" height="18" ') + T("សំណួរ", "Quiz") + "</div>" +
          '<div style="font-weight:700">' + T("សំណួររហ័ស", "Quick quiz") + "</div>" +
          '<div class="small">' + T(num(S.roundLength) + " សំណួរពីព្រះគម្ពីរទាំងមូល", S.roundLength + " questions from the whole Bible") + "</div>" +
        "</a>" +
      "</div>" +
      (lamp ? '<p class="footer-verse">“' + esc(S.lang === "km" ? lamp.text.replace(/​/g, "") : lamp.text_en) + "”<br>" + esc(S.lang === "km" ? lamp.book + " " + lamp.ref : lamp.en) + "</p>" : ""),
      "home");
  }

  // ---------- Bible ----------
  async function bible(code, chapter) {
    const pos = store.get("pos", { b: "JHN", c: 1 });
    const b = bookOf(code || pos.b);
    const c = Math.max(1, Math.min(b.ch, Number(chapter) || (code ? 1 : pos.c)));
    store.set("pos", { b: b.c, c });
    const ver = VERSIONS[S.version] ? S.version : "KHMER_OLD_1954";
    page(
      '<div class="reader-top">' +
        '<button class="where" data-act="pick" aria-label="' + T("ជ្រើសរើសសៀវភៅ និងជំពូក", "Choose book and chapter") + '">' + esc(bookName(b)) + " " + num(c) + ICON.chevDown + "</button>" +
        '<button class="pill" data-act="version" aria-label="' + T("ប្ដូរកំណែព្រះគម្ពីរ", "Change Bible version") + '">' + esc(T(VERSIONS[ver].km, VERSIONS[ver].en)) + "</button>" +
        '<button class="pill" data-act="size" aria-label="' + T("ទំហំអក្សរ", "Text size") + '">Aa</button>' +
      "</div>" +
      '<div class="reader-text" id="reader" style="--reader-size:' + S.size + 'px"><div class="loading">' + T("កំពុងបើក…", "Loading…") + "</div></div>" +
      '<div class="reader-nav">' +
        (c > 1 || BOOKS.indexOf(b) > 0 ? '<a class="btn secondary" href="#/bible/' + prevChapter(b, c) + '">‹ ' + T("មុន", "Previous") + "</a>" : "") +
        (c < b.ch || BOOKS.indexOf(b) < BOOKS.length - 1 ? '<a class="btn secondary" href="#/bible/' + nextChapter(b, c) + '">' + T("បន្ទាប់", "Next") + " ›</a>" : "") +
      "</div>" +
      '<p class="credit">' + esc(VERSIONS[ver].credit) + "</p>",
      "bible");
    try {
      const r = await json("/api/bible/chapter?book=" + b.c + "&chapter=" + c + "&version=" + ver);
      const items = (r && r.items) || [];
      if (!items.length) throw new Error("empty");
      const el = document.getElementById("reader");
      if (!el) return;
      el.innerHTML = "<p>" + items.map((it) => "<sup>" + num(it.v) + "</sup>" + esc(it.text)).join(" ") + "</p>";
    } catch (e) {
      const el = document.getElementById("reader");
      if (el) el.innerHTML = '<div class="loading">' + T("មិនអាចបើកជំពូកនេះបានទេ។ សូមពិនិត្យអ៊ីនធឺណិត ហើយព្យាយាមម្ដងទៀត។", "Could not open this chapter. Check the internet and try again.") +
        '<br><br><button class="pill" data-act="retry">' + T("ព្យាយាមម្ដងទៀត", "Try again") + "</button></div>";
    }
  }
  function prevChapter(b, c) { if (c > 1) return b.c + "/" + (c - 1); const p = BOOKS[BOOKS.indexOf(b) - 1]; return p.c + "/" + p.ch; }
  function nextChapter(b, c) { if (c < b.ch) return b.c + "/" + (c + 1); const n = BOOKS[BOOKS.indexOf(b) + 1]; return n.c + "/1"; }

  function picker(testament, chosen) {
    const ot = testament !== "nt";
    if (chosen) {
      const b = bookOf(chosen);
      const pos = store.get("pos", {});
      page(
        '<div class="sheet-head"><h1 class="title" style="margin:0">' + esc(bookName(b)) + '</h1><a class="close" href="#/pick/' + (BOOKS.indexOf(b) >= 39 ? "nt" : "ot") + '" aria-label="' + T("ថយក្រោយ", "Back") + '">‹</a></div>' +
        '<p class="small" style="margin-bottom:12px">' + T("ជ្រើសរើសជំពូក", "Choose a chapter") + "</p>" +
        '<div class="chapters">' + Array.from({ length: b.ch }, (_, i) =>
          '<a class="' + (pos.b === b.c && pos.c === i + 1 ? "on" : "") + '" href="#/bible/' + b.c + "/" + (i + 1) + '">' + num(i + 1) + "</a>").join("") + "</div>",
        null);
      return;
    }
    const list = ot ? BOOKS.slice(0, 39) : BOOKS.slice(39);
    page(
      '<div class="sheet-head"><h1 class="title" style="margin:0">' + T("សៀវភៅ", "Books") + '</h1><a class="close" href="#/bible" aria-label="' + T("បិទ", "Close") + '">✕</a></div>' +
      '<div class="seg"><button class="' + (ot ? "on" : "") + '" data-go="#/pick/ot">' + T("សញ្ញាចាស់", "Old Testament") + '</button><button class="' + (ot ? "" : "on") + '" data-go="#/pick/nt">' + T("សញ្ញាថ្មី", "New Testament") + "</button></div>" +
      '<div class="list">' + list.map((b) =>
        '<a class="row" href="#/pick/' + (ot ? "ot" : "nt") + "/" + b.c + '"><span class="grow">' + esc(bookName(b)) +
        '<br><span class="small">' + esc(S.lang === "km" ? b.en : b.km.replace(/​/g, "")) + " · " + T(num(b.ch) + " ជំពូក", b.ch + (b.ch === 1 ? " chapter" : " chapters")) + '</span></span><span class="chev">›</span></a>').join("") + "</div>",
      null);
  }

  // ---------- Learn ----------
  async function learn() {
    const best = store.get("best", {});
    page(
      '<h1 class="title">' + T("សិក្សា", "Learn") + "</h1>" +
      '<div class="tiles">' +
        tile("#/quiz/quick", ICON.quiz, T("សំណួររហ័ស", "Quick quiz"), T(num(S.roundLength) + " សំណួរ", S.roundLength + " questions")) +
        tile("#/quiz/practice", ICON.practice, T("ហាត់", "Practice"), T(num(20) + " សំណួរ គ្មានម៉ោង", "20 questions, no timer")) +
        tile("#/quiz/daily", ICON.calendar, T("ការប្រកួតប្រចាំថ្ងៃ", "Daily challenge"), T(num(5) + " សំណួរ ដូចគ្នាសម្រាប់គ្រប់គ្នា", "5 questions, the same for everyone")) +
        tile("#/books", ICON.books, T("តាមសៀវភៅ", "By book"), T("ជ្រើសរើសសៀវភៅមួយ", "Pick one book")) +
      "</div>" +
      (best.quick ? '<p class="small center">' + T("ពិន្ទុល្អបំផុត: " + num(best.quick) + "%", "Best quick quiz: " + best.quick + "%") + "</p>" : ""),
      "learn");
  }
  function tile(href, icon, name, sub) {
    return '<a class="tile" href="' + href + '"><span class="icon-tile">' + icon + '</span><span class="name">' + name + '</span><span class="small">' + sub + "</span></a>";
  }
  async function booksForQuiz(testament) {
    const qs = await data("questions");
    const count = {};
    qs.forEach((q) => { count[q.book] = (count[q.book] || 0) + 1; });
    const ot = testament !== "nt";
    const list = ot ? BOOKS.slice(0, 39) : BOOKS.slice(39);
    page(
      '<div class="sheet-head"><h1 class="title" style="margin:0">' + T("តាមសៀវភៅ", "By book") + '</h1><a class="close" href="#/learn" aria-label="' + T("បិទ", "Close") + '">✕</a></div>' +
      '<div class="seg"><button class="' + (ot ? "on" : "") + '" data-go="#/books/ot">' + T("សញ្ញាចាស់", "Old Testament") + '</button><button class="' + (ot ? "" : "on") + '" data-go="#/books/nt">' + T("សញ្ញាថ្មី", "New Testament") + "</button></div>" +
      '<div class="list">' + list.map((b) =>
        '<a class="row" href="#/quiz/book/' + b.c + '"><span class="grow">' + esc(bookName(b)) + '</span><span class="small">' + T(num(count[b.q] || 0) + " សំណួរ", (count[b.q] || 0) + " questions") + '</span><span class="chev">›</span></a>').join("") + "</div>",
      null);
  }

  // ---------- A quiz round ----------
  let Q = null;      // the round being played
  let tick = null;
  function stopTimer() { if (tick) { clearInterval(tick); tick = null; } }

  async function startQuiz(kind, code) {
    stopTimer();
    const all = await data("questions");
    const d = today();
    let list, timed = S.timer > 0, title, lifelines = true;
    if (kind === "daily") {
      list = shuffle(all, rng(dayNumber(d) * 2654435761)).slice(0, 5);
      title = T("ការប្រកួតប្រចាំថ្ងៃ", "Daily challenge"); lifelines = false;
    } else if (kind === "practice") {
      list = shuffle(all, Math.random).slice(0, 20); timed = false; title = T("ហាត់", "Practice");
    } else if (kind === "book") {
      const b = bookOf(code);
      list = shuffle(all.filter((q) => q.book === b.q), Math.random).slice(0, S.roundLength);
      title = bookName(b);
    } else {
      list = shuffle(all, Math.random).slice(0, S.roundLength); title = T("សំណួររហ័ស", "Quick quiz");
    }
    Q = {
      kind, code, title, timed, lifelines, i: 0, score: 0, run: 0, bestRun: 0, used: { half: false, time: false },
      items: list.map((q) => ({ q, options: shuffle([q.answer].concat(q.wrong).map((a, k) => ({ km: a, en: k === 0 ? q.a_en : q.w_en[k - 1], right: k === 0 })), Math.random), picked: null, hidden: [] })),
    };
    showQuestion();
  }

  function showQuestion(resume) {
    const it = Q.items[Q.i], q = it.q;
    const done = it.picked !== null;
    const b = BOOKS.find((x) => x.q === q.book);
    const refText = (b ? bookName(b) : q.book) + " " + num(q.ref.replace(/[០-៩]/g, (c) => KD.indexOf(c)));
    page(
      '<div class="quiz-top"><a class="close" href="#/learn" data-act="quit" aria-label="' + T("ចេញ", "Quit") + '">✕</a><span class="count">' + esc(Q.title) + " · " + num(Q.i + 1) + "/" + num(Q.items.length) + '</span><span class="pill">' + T("ពិន្ទុ ", "Score ") + num(Q.score) + "</span></div>" +
      '<div class="progress">' + Q.items.map((x, k) => '<i class="' + (x.picked === null ? (k === Q.i ? "now" : "") : (x.options[x.picked] && x.options[x.picked].right ? "ok" : "no")) + '"></i>').join("") + "</div>" +
      (Q.timed && !done ? '<div class="timer" id="timer"><i style="width:100%"></i></div>' : "") +
      '<div class="qcard"><span class="ref">' + esc(refText) + '</span><p class="q">' + esc(S.lang === "km" ? q.question : q.q_en) + "</p></div>" +
      '<div class="answers">' + it.options.map((o, k) => {
        let cls = "answer";
        if (done) { if (o.right) cls += " right"; else if (k === it.picked) cls += " bad"; else cls += " gone"; }
        else if (it.hidden.includes(k)) cls += " gone";
        return '<button class="' + cls + '" data-answer="' + k + '"' + (done || it.hidden.includes(k) ? " disabled" : "") + '><span class="k">' + (S.lang === "km" ? "កខគឃ" : "ABCD")[k] + "</span><span>" + esc(S.lang === "km" ? o.km : o.en) + "</span></button>";
      }).join("") + "</div>" +
      (done ? feedback(it) : (Q.lifelines ? '<div class="lifelines">' +
        '<button class="pill" data-act="half"' + (Q.used.half ? " disabled style=\"opacity:.4\"" : "") + ">" + T("៥០/៥០", "50/50") + "</button>" +
        (Q.timed ? '<button class="pill" data-act="time"' + (Q.used.time ? " disabled style=\"opacity:.4\"" : "") + ">" + T("+១០ វិនាទី", "+10 s") + "</button>" : "") + "</div>" : "")),
      null);
    if (!done && Q.timed) runTimer(resume && Q.left > 0 ? Q.left : S.timer, resume && Q.total ? Q.total : S.timer);
  }
  function feedback(it) {
    const ok = it.picked >= 0 && it.options[it.picked].right;
    const last = Q.i === Q.items.length - 1;
    const right = it.options.find((o) => o.right);
    return '<div class="feedback"><p class="msg ' + (ok ? "ok" : "no") + '">' + (ok ? T("ត្រឹមត្រូវ!", "Correct!") : it.picked === -1 ? T("អស់ម៉ោង", "Time's up") : T("មិនត្រឹមត្រូវទេ", "Not quite")) + "</p>" +
      (ok ? "" : '<p class="small" style="margin-bottom:10px">' + T("ចម្លើយ: ", "Answer: ") + esc(S.lang === "km" ? right.km : right.en) + "</p>") +
      '<button class="btn primary" data-act="next">' + (last ? T("មើលលទ្ធផល", "See results") : T("បន្ទាប់", "Next")) + "</button></div>";
  }
  function runTimer(left, total) {
    stopTimer();
    Q.left = left; Q.total = total;
    const bar = () => {
      const el = document.getElementById("timer");
      if (!el) return;
      el.firstChild.style.width = Math.max(0, (Q.left / Q.total) * 100) + "%";
      el.classList.toggle("low", Q.left / Q.total <= 0.25);
    };
    bar();
    tick = setInterval(() => {
      Q.left -= 0.1;
      bar();
      if (Q.left <= 0) { stopTimer(); answer(-1); }
    }, 100);
  }
  function answer(k) {
    const it = Q.items[Q.i];
    if (!it || it.picked !== null) return;
    stopTimer();
    it.picked = k;
    const ok = k >= 0 && it.options[k].right;
    if (ok) { Q.score++; Q.run++; Q.bestRun = Math.max(Q.bestRun, Q.run); } else Q.run = 0;
    if (navigator.vibrate) navigator.vibrate(ok ? 10 : [20, 40, 20]);
    showQuestion();
  }
  function next() {
    if (Q.i < Q.items.length - 1) { Q.i++; showQuestion(); } else result();
  }

  function result() {
    stopTimer();
    const total = Q.items.length, pct = Math.round((Q.score / total) * 100);
    const head = pct >= 90 ? T("ល្អឥតខ្ចោះ!", "Excellent!") : pct >= 70 ? T("ល្អណាស់!", "Great job!") : pct >= 50 ? T("ល្អ!", "Good!") : T("ព្យាយាមទៀត!", "Keep trying!");
    const best = store.get("best", {});
    if (Q.kind === "quick" && pct > (best.quick || 0)) { best.quick = pct; store.set("best", best); }
    let streakLine = "";
    if (Q.kind === "daily") {
      const daily = store.get("daily", {});
      const k = dayKey(today());
      if (daily.last !== k) {
        const y = new Date(); y.setDate(y.getDate() - 1);
        daily.streak = daily.last === dayKey(y) ? (daily.streak || 0) + 1 : 1;
        daily.last = k; daily.score = Q.score;
        store.set("daily", daily);
      }
      streakLine = '<div class="center" style="margin-bottom:12px"><span class="pill" style="color:var(--gold)">' + ICON.flame.replace("<svg ", '<svg width="15" height="15" ') + T("ជាប់គ្នា " + num(daily.streak) + " ថ្ងៃ", daily.streak + (daily.streak === 1 ? " day" : " days") + " in a row") + "</span></div>";
    }
    const R = 72, C = 2 * Math.PI * R;
    const color = pct >= 70 ? "var(--correct)" : "var(--brand-solid)";
    const missed = Q.items.filter((x) => !(x.picked >= 0 && x.options[x.picked].right));
    page(
      '<div class="quiz-top"><span class="count">' + esc(Q.title) + '</span><a class="close" href="#/learn" aria-label="' + T("បិទ", "Close") + '">✕</a></div>' +
      '<div class="card center">' +
        '<div class="ring"><svg viewBox="0 0 170 170"><circle cx="85" cy="85" r="' + R + '" fill="none" stroke="var(--fill)" stroke-width="14"/>' +
        '<circle cx="85" cy="85" r="' + R + '" fill="none" stroke="' + color + '" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - pct / 100) + '"/></svg>' +
        '<div class="num"><div><b>' + num(pct) + "%</b><span class=\"small\">" + num(Q.score) + "/" + num(total) + "</span></div></div></div>" +
        '<p class="big" style="margin-bottom:6px">' + head + "</p>" +
        (Q.bestRun >= 3 ? '<p class="small" style="margin-bottom:12px">' + T("ត្រូវជាប់គ្នា " + num(Q.bestRun) + " សំណួរ", Q.bestRun + " right in a row") + "</p>" : "") +
        streakLine +
        (Q.kind === "daily" ? '<p class="small" style="margin-bottom:12px">' + T("ការប្រកួតថ្មីនឹងមកនៅថ្ងៃស្អែក", "A new daily challenge comes tomorrow") + "</p>"
          : '<button class="btn primary" data-act="again">' + T("លេងម្ដងទៀត", "Play again") + "</button>") +
        '<a class="btn secondary" href="#/home">' + T("ទំព័រដើម", "Home") + "</a>" +
      "</div>" +
      '<h2 class="section">' + T("ពិនិត្យចម្លើយ", "Review answers") + "</h2>" +
      '<div class="list review">' + Q.items.map((x) => {
        const ok = x.picked >= 0 && x.options[x.picked].right, right = x.options.find((o) => o.right);
        return '<div class="row"><span class="dot ' + (ok ? "ok" : "no") + '">' + (ok ? "✓" : "✕") + '</span><span class="grow">' + esc(S.lang === "km" ? x.q.question : x.q.q_en) +
          '<br><span class="small">' + T("ចម្លើយ: ", "Answer: ") + esc(S.lang === "km" ? right.km : right.en) + "</span></span></div>";
      }).join("") + "</div>" +
      (missed.length && Q.kind !== "daily" ? '<button class="btn secondary" data-act="missed">' + T("ហាត់សំណួរដែលខុស", "Practise the ones I missed") + "</button>" : ""),
      null);
    Q.missed = missed.map((x) => x.q);
  }
  function practiseMissed() {
    const list = Q.missed || [];
    if (!list.length) return;
    Q = {
      kind: "missed", title: T("សំណួរដែលខុស", "Missed questions"), timed: false, lifelines: false, i: 0, score: 0, run: 0, bestRun: 0, used: {},
      items: list.map((q) => ({ q, options: shuffle([q.answer].concat(q.wrong).map((a, k) => ({ km: a, en: k === 0 ? q.a_en : q.w_en[k - 1], right: k === 0 })), Math.random), picked: null, hidden: [] })),
    };
    showQuestion();
  }
  function dailyStreak(daily) {
    if (!daily.last) return 0;
    const y = new Date(); y.setDate(y.getDate() - 1);
    return daily.last === dayKey(today()) || daily.last === dayKey(y) ? daily.streak || 0 : 0;
  }

  // ---------- Me ----------
  function me() {
    const seg = (key, values) => '<div class="seg">' + values.map(([v, label]) => '<button class="' + (S[key] === v ? "on" : "") + '" data-set="' + key + '" data-val="' + v + '">' + label + "</button>").join("") + "</div>";
    page(
      '<h1 class="title">' + T("ខ្ញុំ", "Me") + "</h1>" +
      '<h2 class="section">' + T("ភាសា", "Language") + "</h2>" + seg("lang", [["km", "ខ្មែរ"], ["en", "English"]]) +
      '<h2 class="section">' + T("ព្រះគម្ពីរ", "Bible") + "</h2>" +
      seg("version", [["KHMER_OLD_1954", T("ខ្មែរ ១៩៥៤", "Khmer 1954")], ["WEB", "English WEB"]]) +
      '<p class="small" style="margin:0 2px 8px">' + T("ទំហំអក្សរ", "Text size") + "</p>" + seg("size", [[17, "A"], [20, "A+"], [23, "A++"], [27, "A+++"]]) +
      '<h2 class="section">' + T("សំណួរ", "Quiz") + "</h2>" +
      '<p class="small" style="margin:0 2px 8px">' + T("ចំនួនសំណួរក្នុងមួយជុំ", "Questions in a round") + "</p>" + seg("roundLength", [[10, num(10)], [15, num(15)], [20, num(20)]]) +
      '<p class="small" style="margin:0 2px 8px">' + T("ម៉ោងសម្រាប់មួយសំណួរ", "Time for each question") + "</p>" + seg("timer", [[0, T("គ្មាន", "Off")], [10, T(num(10) + " វិនាទី", "10 s")], [20, T(num(20) + " វិនាទី", "20 s")], [30, T(num(30) + " វិនាទី", "30 s")]]) +
      '<h2 class="section">' + T("ដាក់លើអេក្រង់ដើម", "Add to Home Screen") + "</h2>" +
      '<div class="note">' + T("នៅលើ iPhone: ចុចប៊ូតុង ចែករំលែក (ការ៉េមានព្រួញ) ក្នុង Safari រួចជ្រើស «បន្ថែមទៅអេក្រង់ដើម»។ Faith App នឹងបើកដូចកម្មវិធីមួយ។",
        "On iPhone: tap the Share button (the square with an arrow) in Safari, then “Add to Home Screen”. Faith App then opens like an app.") + "</div>" +
      '<h2 class="section">' + T("ប្រភព", "Sources") + "</h2>" +
      '<div class="list">' +
        '<div class="row"><span class="grow">' + T("ព្រះគម្ពីរខ្មែរបកប្រែចាស់ ១៩៥៤", "Khmer Old Version 1954") + '<br><span class="small">© 1954, 1962 Bible Society in Cambodia · ' + T("តាមរយៈសេវាព្រះគម្ពីររបស់ faithin.co", "through faithin.co’s Bible service") + "</span></span></div>" +
        '<div class="row"><span class="grow">World English Bible<br><span class="small">' + T("សាធារណៈ", "Public domain") + "</span></span></div>" +
        '<div class="row"><span class="grow">' + T("សំណួរ និងខគម្ពីរប្រចាំថ្ងៃ", "Quiz questions and verse of the day") + '<br><span class="small">Faith App</span></span></div>' +
      "</div>" +
      '<p class="small center" style="margin-top:16px">' + T("កំណែវេបសាយ · កម្មវិធី iPhone មានច្រើនទៀត ហើយនឹងមកលើវេបសាយបន្តិចម្ដងៗ។", "Web version · The iPhone app has more; it comes to the web step by step.") + "</p>",
      "me");
  }

  // ---------- Taps ----------
  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) { location.hash = go.dataset.go; return; }
    const set = e.target.closest("[data-set]");
    if (set) {
      const key = set.dataset.set, raw = set.dataset.val;
      S[key] = /^\d+$/.test(raw) ? Number(raw) : raw;
      store.set(key, S[key]);
      if (key === "lang") { document.documentElement.lang = S.lang; VERSIONS.KHMER_OLD_1954.name = T("ព្រះគម្ពីរខ្មែរបកប្រែចាស់ ១៩៥៤", "Khmer Old Version 1954"); }
      route();
      return;
    }
    const ans = e.target.closest("[data-answer]");
    if (ans && !ans.disabled) { answer(Number(ans.dataset.answer)); return; }
    const act = e.target.closest("[data-act]");
    if (!act) return;
    const a = act.dataset.act;
    if (a === "next") next();
    else if (a === "again") startQuiz(Q.kind, Q.code);
    else if (a === "missed") practiseMissed();
    else if (a === "quit") { stopTimer(); Q = null; }
    else if (a === "half" && Q && !Q.used.half) {
      Q.used.half = true;
      const it = Q.items[Q.i];
      it.hidden = shuffle(it.options.map((o, k) => (o.right ? -1 : k)).filter((k) => k >= 0), Math.random).slice(0, 2);
      showQuestion(true);
    } else if (a === "time" && Q && !Q.used.time) {
      Q.used.time = true; Q.left += 10; Q.total = Math.max(Q.total, Q.left); act.disabled = true; act.style.opacity = ".4";
    } else if (a === "pick") location.hash = "#/pick/" + (BOOKS.indexOf(bookOf(store.get("pos", { b: "JHN" }).b)) >= 39 ? "nt" : "ot");
    else if (a === "version") { S.version = S.version === "WEB" ? "KHMER_OLD_1954" : "WEB"; store.set("version", S.version); route(); }
    else if (a === "size") { const sizes = [17, 20, 23, 27]; S.size = sizes[(sizes.indexOf(S.size) + 1) % sizes.length]; store.set("size", S.size); const r = document.getElementById("reader"); if (r) r.style.setProperty("--reader-size", S.size + "px"); }
    else if (a === "retry") route();
  });

  // ---------- Pages by address (#/home, #/bible/JHN/3, #/quiz/quick …) ----------
  async function route() {
    const parts = (location.hash || "#/home").replace(/^#\/?/, "").split("/");
    if (parts[0] !== "quiz") stopTimer();
    try {
      if (!BOOKS.length) BOOKS = await data("books");
      switch (parts[0]) {
        case "bible": return bible(parts[1], parts[2]);
        case "pick": return picker(parts[1], parts[2]);
        case "learn": return learn();
        case "books": return booksForQuiz(parts[1]);
        case "quiz": return startQuiz(parts[1] || "quick", parts[2]);
        case "me": return me();
        default: return home();
      }
    } catch (e) {
      page('<div class="loading">' + T("មិនអាចបើកបានទេ។ សូមពិនិត្យអ៊ីនធឺណិត។", "Could not open. Please check the internet.") + '<br><br><button class="pill" data-act="retry">' + T("ព្យាយាមម្ដងទៀត", "Try again") + "</button></div>", "home");
    }
  }
  document.documentElement.lang = S.lang;
  window.addEventListener("hashchange", route);
  route();
})();
