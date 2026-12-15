/* EasyEnglish — 轻松学英语
 * A phone-first, sentence-based English learning game for Chinese speakers.
 * No build step and no server needed: open index.html.
 */
(function () {
  "use strict";

  const $ = (sel, el = document) => el.querySelector(sel);
  const app = $("#app");
  const LESSONS = window.LESSONS, WORDS = window.WORDS, IPA = window.IPA;

  // ------------------------------------------------------------------ parsing
  // "How^1 much^1 is this^2 bag^3 ?" -> tokens
  function parseEn(src) {
    const out = [];
    src.split(/\s+/).filter(Boolean).forEach(raw => {
      const m = raw.match(/^(.*?)(?:\^(\d))?([?!.,]*)$/);
      let text = m[1], c = m[2] ? +m[2] : 0, punct = m[3];
      if (!text && punct) { out.push({ p: punct }); return; }
      // a marker can also sit before punctuation: "it?^2" is not used, keep simple
      const key = text.toLowerCase().replace(/[’]/g, "'");
      out.push({ text, key, c });
      if (punct) out.push({ p: punct });
    });
    return out;
  }
  function parseZh(src) {
    return src.split(/\s+/).filter(Boolean).map(raw => {
      const m = raw.match(/^(.*?)(?:\^(\d))?$/);
      return { text: m[1], c: m[2] ? +m[2] : 0 };
    });
  }
  function plainEn(tokens) {
    return tokens.map(t => t.p ? t.p : " " + t.text).join("").trim()
      .replace(/\s+([?!.,])/g, "$1");
  }
  const sentenceCache = {};
  function getSentence(topicIdx, i) {
    const k = topicIdx + ":" + i;
    if (!sentenceCache[k]) {
      const [en, zh, tip] = LESSONS[topicIdx].sentences[i];
      const tokens = parseEn(en);
      sentenceCache[k] = { tokens, zh: parseZh(zh), tip, text: plainEn(tokens), zhText: zh.replace(/\^\d/g, "").replace(/\s+/g, "") };
    }
    return sentenceCache[k];
  }
  function lookup(key) {
    let e = WORDS[key];
    if (typeof e === "string" && e[0] === "=") return lookup(e.slice(1));
    return e || null;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ------------------------------------------------------------------ state
  const KEY = "easyenglish.v1";
  const state = Object.assign({
    learned: {},        // "topicId:i" -> true
    stars: 0,
    streak: 0,
    lastDay: "",
    today: { day: "", count: 0 },
    games: {},          // topicId -> best score
    showZh: true,
    showIpa: true,
    rate: 0.9,
    accent: "en-US",
    font: "normal",
    pos: {}             // topicId -> last sentence index
  }, JSON.parse(localStorage.getItem(KEY) || "{}"));
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  const todayStr = () => new Date().toISOString().slice(0, 10);
  const DAILY_GOAL = 5;

  function touchStreak() {
    const t = todayStr();
    if (state.lastDay === t) return;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    state.streak = state.lastDay === y ? state.streak + 1 : 1;
    state.lastDay = t;
    save();
  }
  function todayCount() { return state.today.day === todayStr() ? state.today.count : 0; }
  function addStars(n) {
    state.stars += n;
    save();
    updateStats();
    const el = $("#stars");
    el.parentElement.animate([{ transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 400 });
  }
  function updateStats() {
    $("#stars").textContent = state.stars;
    $("#streak").textContent = state.streak;
  }
  function applyPrefs() {
    document.documentElement.classList.toggle("big", state.font === "big");
    document.documentElement.classList.toggle("huge", state.font === "huge");
  }

  // ------------------------------------------------------------------ speech
  let voices = [];
  function loadVoices() { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
  if (window.speechSynthesis) {
    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;
  }
  function pickVoice() {
    const want = state.accent;
    const en = voices.filter(v => v.lang && v.lang.replace("_", "-").toLowerCase().startsWith("en"));
    const same = en.filter(v => v.lang.replace("_", "-").toLowerCase() === want.toLowerCase());
    const pool = same.length ? same : en;
    const score = v => {
      const n = v.name.toLowerCase();
      let s = 0;
      if (/natural|neural|premium|enhanced/.test(n)) s += 5;
      if (/google/.test(n)) s += 4;
      if (/samantha|ava|allison|serena|daniel|kate|libby|sonia|aria|jenny|zira/.test(n)) s += 3;
      if (v.localService) s += 1;
      if (/compact|novelty|whisper|bad|bells|boing|bubbles|cellos|zarvox|trinoids|albert|jester|organ|superstar|wobble|grandma|grandpa|rocko|shelley|flo|eddy|reed|sandy/.test(n)) s -= 10;
      return s;
    };
    return pool.sort((a, b) => score(b) - score(a))[0] || null;
  }
  function speak(text, { rate = state.rate, onWord, onEnd } = {}) {
    if (!window.speechSynthesis) { toast("😢 这个浏览器不支持朗读，请用 Chrome 或 Safari"); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) u.voice = v;
    u.lang = v ? v.lang : state.accent;
    u.rate = rate;
    if (onWord) u.onboundary = e => { if (e.name === "word" || e.name === undefined) onWord(e.charIndex); };
    u.onend = u.onerror = () => onEnd && onEnd();
    speechSynthesis.speak(u);
  }

  // ------------------------------------------------------------------ fun bits
  const CHEERS = [
    "太棒了！Excellent! 🎉", "真厉害！Great job! 💪", "好极了！Wonderful! 🌟", "你进步好快！Well done! 🚀",
    "完美！Perfect! 💯", "继续加油！Keep going! 🔥", "说得真好！Brilliant! 👏", "孩子们会为你骄傲！So proud! 🥰"
  ];
  const TRY = ["没关系，再试一次！Try again! 💪", "差一点点！Almost! 😉", "错了也是学习哦！Keep trying! 🌱"];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  let toastTimer;
  function toast(msg, ms = 1600) {
    const t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    t.style.animation = "none"; void t.offsetWidth; t.style.animation = "";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), ms);
  }
  function confetti(n = 28) {
    const box = $("#confetti");
    const items = ["🎉", "⭐", "🌸", "🎈", "💖", "✨", "🍀", "🧁"];
    for (let i = 0; i < n; i++) {
      const el = document.createElement("i");
      el.textContent = pick(items);
      el.style.left = Math.random() * 100 + "vw";
      el.style.animationDuration = 1.6 + Math.random() * 1.6 + "s";
      el.style.animationDelay = Math.random() * .4 + "s";
      box.appendChild(el);
      setTimeout(() => el.remove(), 3800);
    }
  }
  function greeting() {
    const h = new Date().getHours();
    if (h < 11) return "早上好！Good morning! ☀️";
    if (h < 14) return "中午好！Good afternoon! 🍱";
    if (h < 18) return "下午好！Good afternoon! ☕";
    return "晚上好！Good evening! 🌙";
  }

  const BADGES = [
    { id: "first", emo: "🌱", name: "第一句", test: n => n >= 1 },
    { id: "ten", emo: "🌿", name: "学会10句", test: n => n >= 10 },
    { id: "thirty", emo: "🌳", name: "学会30句", test: n => n >= 30 },
    { id: "sixty", emo: "🏆", name: "学会60句", test: n => n >= 60 },
    { id: "all", emo: "👑", name: "全部学完", test: n => n >= totalSentences() },
    { id: "streak3", emo: "🔥", name: "连续3天", test: () => state.streak >= 3 },
    { id: "streak7", emo: "💎", name: "连续7天", test: () => state.streak >= 7 },
    { id: "stars100", emo: "⭐", name: "100颗星", test: () => state.stars >= 100 }
  ];
  const totalSentences = () => LESSONS.reduce((s, l) => s + l.sentences.length, 0);
  const learnedCount = () => Object.keys(state.learned).length;
  const topicLearned = t => t.sentences.filter((_, i) => state.learned[t.id + ":" + i]).length;

  // ------------------------------------------------------------------ router
  let current = { view: "home" };
  function go(view, params = {}) {
    if (window.speechSynthesis) speechSynthesis.cancel();
    closeSheet();
    current = Object.assign({ view }, params);
    const hash = view === "home" ? "" : "#" + [view, params.topic ?? "", params.game ?? ""].filter(x => x !== "").join("/");
    if (location.hash !== hash) history.pushState(null, "", hash || location.pathname);
    render();
    window.scrollTo(0, 0);
  }
  window.addEventListener("popstate", () => { fromHash(); render(); });
  function fromHash() {
    const [view, topic, game] = location.hash.slice(1).split("/");
    const t = LESSONS.findIndex(l => l.id === topic);
    if ((view === "lesson" || view === "games" || view === "play") && t >= 0) current = { view, topic: t, game };
    else if (view === "settings") current = { view };
    else current = { view: "home" };
  }

  function render() {
    const backBtn = $("#backBtn");
    backBtn.hidden = current.view === "home" || current.view === "settings";
    ({ home: renderHome, lesson: renderLesson, games: renderGames, play: renderPlay, settings: renderSettings }[current.view] || renderHome)();
    renderTabs();
  }
  $("#backBtn").onclick = () => {
    if (current.view === "play") go("games", { topic: current.topic });
    else go("home");
  };

  function renderTabs() {
    let tabs = $(".tabs");
    if (!tabs) {
      tabs = document.createElement("nav");
      tabs.className = "tabs";
      document.body.appendChild(tabs);
    }
    const inTopic = current.topic != null && current.view !== "home" && current.view !== "settings";
    const items = [["home", "🏠", "首页"]];
    if (inTopic) items.push(["lesson", "📖", "学句子"], ["games", "🎮", "玩游戏"]);
    items.push(["settings", "⚙️", "设置"]);
    tabs.innerHTML = items.map(([v, e, n]) =>
      `<button data-v="${v}" class="${current.view === v || (v === "games" && current.view === "play") ? "on" : ""}"><span>${e}</span>${n}</button>`).join("");
    tabs.querySelectorAll("button").forEach(b => b.onclick = () => go(b.dataset.v, inTopic ? { topic: current.topic } : {}));
  }

  // ------------------------------------------------------------------ home
  function renderHome() {
    $("#title").textContent = "轻松学英语 EasyEnglish";
    const done = todayCount();
    const n = learnedCount();
    app.innerHTML = `
      <div class="hello">
        <div class="mascot">🐼</div>
        <div class="bubble">
          <div><b>${greeting()}</b></div>
          <div>${n === 0 ? "我是熊猫老师。每天学几句，轻轻松松说英语！" : `你已经学会了 <b>${n}</b> 句英语，真棒！`}</div>
          <div class="goal"><i style="width:${Math.min(100, done / DAILY_GOAL * 100)}%"></i></div>
          <div class="goal-txt">今日目标：${Math.min(done, DAILY_GOAL)} / ${DAILY_GOAL} 句 ${done >= DAILY_GOAL ? "✅ 完成啦！" : ""}</div>
        </div>
      </div>
      <h2 class="section-title">选择一个场景 Choose a topic</h2>
      <div class="topics">
        ${LESSONS.map((t, i) => {
          const c = topicLearned(t), all = t.sentences.length;
          return `<button class="topic ${c === all ? "done" : ""}" style="--tc:${t.color}" data-i="${i}">
            <span class="emo">${t.emoji}</span>
            <span class="zh">${t.zh}</span>
            <span class="en">${t.en}</span>
            <span class="bar"><i style="width:${c / all * 100}%"></i></span>
            <span class="count">${c} / ${all} 句 ${state.games[t.id] ? "· 🎮 " + state.games[t.id] + "分" : ""}</span>
          </button>`;
        }).join("")}
      </div>
      <h2 class="section-title">我的奖章 My badges</h2>
      <div class="badges">
        ${BADGES.map(b => `<span class="badge ${b.test(n) ? "" : "locked"}">${b.emo} ${b.name}</span>`).join("")}
      </div>
      <button class="wide-btn" id="randomBtn">🎲 随机复习一句 Random sentence</button>
    `;
    app.querySelectorAll(".topic").forEach(b => b.onclick = () => go("lesson", { topic: +b.dataset.i }));
    $("#randomBtn").onclick = () => {
      const t = Math.floor(Math.random() * LESSONS.length);
      state.pos[LESSONS[t].id] = Math.floor(Math.random() * LESSONS[t].sentences.length);
      save();
      go("lesson", { topic: t });
    };
  }

  // ------------------------------------------------------------------ lesson
  function renderLesson() {
    const ti = current.topic, topic = LESSONS[ti];
    let i = Math.min(state.pos[topic.id] || 0, topic.sentences.length - 1);
    const s = getSentence(ti, i);
    const learnedKey = topic.id + ":" + i;
    const isLearned = !!state.learned[learnedKey];
    $("#title").textContent = `${topic.emoji} ${topic.zh} ${topic.en}`;

    const enHtml = s.tokens.map((t, k) => t.p
      ? `<span class="p">${esc(t.p)}</span>`
      : `<button class="w ${t.c ? "c" + t.c : ""}" data-k="${k}"><span>${esc(t.text)}</span><span class="ipa">${esc(IPA[t.key] ? "/" + IPA[t.key] + "/" : "")}</span></button>`
    ).join("");
    const zhHtml = s.zh.map(z => `<span class="z ${z.c ? "c" + z.c : ""}">${esc(z.text)}</span>`).join("");
    const hasRec = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

    app.innerHTML = `
      <div class="toggles">
        <button class="chip ${state.showZh ? "on" : ""}" id="tZh">${state.showZh ? "✓" : "✗"} 中文</button>
        <button class="chip ${state.showIpa ? "on" : ""}" id="tIpa">${state.showIpa ? "✓" : "✗"} 音标 IPA</button>
        <button class="chip" id="tRate">${state.rate < .8 ? "🐢 慢速" : "🐇 正常"}</button>
      </div>
      <div class="card ${state.showZh ? "" : "hide-zh"} ${state.showIpa ? "" : "hide-ipa"}" id="card">
        <div class="num"><span>第 ${i + 1} 句 / 共 ${topic.sentences.length} 句</span>${isLearned ? '<span class="learned-tag">✓ 已学会</span>' : ""}</div>
        <div class="en-line" id="enLine">${enHtml}</div>
        <div class="zh-line">${zhHtml}</div>
        <div class="zh-hidden-note">中文已隐藏，先猜猜意思？ <button id="peek">👀 看一眼</button></div>
        ${s.tip ? `<div class="tip">💡 ${esc(s.tip)}</div>` : ""}
        <div class="hint">👆 点一下单词，看详细讲解 · 同颜色 = 同意思</div>
      </div>
      <div class="controls">
        <button class="big-btn play" id="play">🔊 朗读</button>
        <button class="big-btn slow" id="slow">🐢 慢读</button>
        ${hasRec ? '<button class="big-btn rec" id="rec">🎤 跟读</button>' : ""}
      </div>
      <div class="controls">
        <button class="big-btn ${isLearned ? "" : "green"}" id="learn">${isLearned ? "✓ 已学会 (再复习)" : "⭐ 我学会了！"}</button>
      </div>
      <div class="nav">
        <button class="big-btn" id="prev" ${i === 0 ? "disabled" : ""}>‹ 上一句</button>
        <button class="big-btn" id="next">${i === topic.sentences.length - 1 ? "🎮 去玩游戏" : "下一句 ›"}</button>
      </div>
      <div class="dots">${topic.sentences.map((_, k) =>
        `<button class="dot ${state.learned[topic.id + ":" + k] ? "learned" : ""} ${k === i ? "cur" : ""}" data-k="${k}" aria-label="第${k + 1}句"></button>`).join("")}</div>
    `;

    const setI = k => { state.pos[topic.id] = k; save(); renderLesson(); };
    $("#tZh").onclick = () => { state.showZh = !state.showZh; save(); renderLesson(); };
    $("#tIpa").onclick = () => { state.showIpa = !state.showIpa; save(); renderLesson(); };
    $("#tRate").onclick = () => { state.rate = state.rate < .8 ? .9 : .65; save(); renderLesson(); };
    $("#peek").onclick = () => { $("#card").classList.remove("hide-zh"); };
    $("#prev").onclick = () => i > 0 && setI(i - 1);
    $("#next").onclick = () => i < topic.sentences.length - 1 ? setI(i + 1) : go("games", { topic: ti });
    app.querySelectorAll(".dot").forEach(d => d.onclick = () => setI(+d.dataset.k));
    app.querySelectorAll(".w").forEach(b => b.onclick = () => openWord(ti, i, +b.dataset.k));
    $("#play").onclick = () => speakSentence(s);
    $("#slow").onclick = () => speakSentence(s, .6);
    if (hasRec) $("#rec").onclick = () => listenAndCheck(s);
    $("#learn").onclick = () => {
      speakSentence(s);
      if (!state.learned[learnedKey]) {
        state.learned[learnedKey] = true;
        touchStreak();
        state.today = { day: todayStr(), count: todayCount() + 1 };
        addStars(3);
        save();
        if (state.today.count === DAILY_GOAL) { confetti(40); toast("🎯 今日目标完成！Daily goal done! 🎉", 2400); }
        else if (topicLearned(topic) === topic.sentences.length) { confetti(40); toast(`🏅 ${topic.zh} 全部学会！`, 2400); }
        else { confetti(14); toast(pick(CHEERS) + " +3⭐"); }
        setTimeout(() => (i < topic.sentences.length - 1 ? setI(i + 1) : renderLesson()), 1300);
      } else {
        toast("复习也很棒！Review is great! 📚");
      }
    };

    // swipe left / right to change sentence
    let sx = null;
    const card = $("#card");
    card.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
    card.addEventListener("touchend", e => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx;
      sx = null;
      if (dx < -70 && i < topic.sentences.length - 1) setI(i + 1);
      else if (dx > 70 && i > 0) setI(i - 1);
    });
  }

  function speakSentence(s, rate) {
    // map character offsets of the spoken text to word buttons, for highlighting
    const starts = [];
    let pos = 0;
    s.tokens.forEach((t, k) => {
      if (t.p) { pos += t.p.length; return; }
      if (pos > 0) pos += 1;
      starts.push([pos, k]);
      pos += t.text.length;
    });
    const clear = () => app.querySelectorAll(".w.speaking").forEach(b => b.classList.remove("speaking"));
    speak(s.text, {
      rate: rate || state.rate,
      onWord: ci => {
        clear();
        let hit = null;
        for (const [st, k] of starts) if (st <= ci) hit = k;
        const b = hit != null && app.querySelector(`.w[data-k="${hit}"]`);
        if (b) b.classList.add("speaking");
      },
      onEnd: clear
    });
  }

  // follow-along speaking: compare what she said with the sentence
  function listenAndCheck(s) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const r = new SR();
    r.lang = state.accent;
    r.interimResults = false;
    r.maxAlternatives = 3;
    const btn = $("#rec");
    btn.textContent = "👂 请说…";
    btn.disabled = true;
    const norm = x => x.toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
    const target = norm(s.text);
    r.onresult = e => {
      let best = 0;
      for (const alt of e.results[0]) {
        const said = norm(alt.transcript);
        const hit = target.filter(w => said.includes(w)).length;
        best = Math.max(best, hit / target.length);
      }
      const pct = Math.round(best * 100);
      if (pct >= 80) { confetti(20); addStars(2); toast(`🎤 ${pct}分！发音很棒！+2⭐`, 2000); }
      else if (pct >= 50) toast(`🎤 ${pct}分，不错！再来一次会更好 💪`, 2000);
      else toast(`🎤 ${pct}分，先听一遍慢读，再试试 🐢`, 2200);
    };
    r.onerror = () => toast("没听清楚，请再试一次 🎤");
    r.onend = () => { btn.textContent = "🎤 跟读"; btn.disabled = false; };
    try { r.start(); } catch (e) { r.onend(); }
  }

  // ------------------------------------------------------------------ word sheet
  function openWord(ti, si, k) {
    const s = getSentence(ti, si);
    const t = s.tokens[k];
    const e = lookup(t.key);
    const ipa = IPA[t.key];
    const inSentence = t.c ? s.zh.filter(z => z.c === t.c).map(z => z.text).join("…") : "";
    const sameColour = t.c ? s.tokens.filter(x => x.c === t.c && !x.p).map(x => x.text).join(" ") : t.text;
    const sheet = $("#sheet");
    sheet.innerHTML = `
      <div class="grab"></div>
      <div class="pic">${e ? e[2] : "📘"}</div>
      <p class="word ${t.c ? "" : ""}">${esc(t.text)}${e && e[1] ? `<span class="pos">${esc(e[1])}</span>` : ""}</p>
      <div class="ipa-big">${ipa ? "/" + esc(ipa) + "/" : ""}</div>
      <div class="row">
        <button class="big-btn play" id="wPlay">🔊 读单词</button>
        <button class="big-btn slow" id="wSlow">🐢 慢一点</button>
      </div>
      ${inSentence ? `<div class="box"><h3>在这句话里 In this sentence</h3>
        <div class="m"><span class="c${t.c}" style="border-radius:6px;padding:0 4px">${esc(sameColour)}</span> = <span class="c${t.c}" style="border-radius:6px;padding:0 4px">${esc(inSentence)}</span></div></div>` : ""}
      ${e ? `<div class="box"><h3>词义 Meaning</h3><div class="m">${esc(e[0])}</div></div>` : ""}
      ${e && e[3] ? `<div class="box memo"><h3>💡 记忆小窍门 Memory tip</h3><div>${esc(e[3])}</div></div>` : ""}
      <div class="box"><h3>例句 Example</h3><div>${esc(s.text)}</div><div style="color:var(--muted)">${esc(s.zhText)}</div></div>
      <button class="big-btn close" id="wClose">知道了 Got it 👍</button>
    `;
    sheet.hidden = false;
    $("#sheetBg").hidden = false;
    const w = t.text.replace(/^I'/, "I'");
    $("#wPlay").onclick = () => speak(w, { rate: .85 });
    $("#wSlow").onclick = () => speak(w, { rate: .5 });
    $("#wClose").onclick = closeSheet;
    speak(w, { rate: .85 });
  }
  function closeSheet() {
    $("#sheet").hidden = true;
    $("#sheetBg").hidden = true;
  }
  $("#sheetBg").onclick = closeSheet;

  // ------------------------------------------------------------------ games
  const GAMES = [
    { id: "listen", emo: "👂", name: "听音选意思", desc: "听英语，选出正确的中文" },
    { id: "build", emo: "🧩", name: "连词成句", desc: "看中文，把英文单词排好顺序" },
    { id: "choose", emo: "🔤", name: "看中文选英文", desc: "选出意思正确的英文句子" },
    { id: "pic", emo: "🖼️", name: "看图猜单词", desc: "看图片，选出对应的英文单词" }
  ];
  function renderGames() {
    const ti = current.topic, topic = LESSONS[ti];
    $("#title").textContent = `🎮 ${topic.zh} 小游戏`;
    app.innerHTML = `
      <div class="hello"><div class="mascot">🐼</div>
        <div class="bubble">玩游戏复习一下吧！每答对一题得 <b>1⭐</b>，全对再奖 <b>5⭐</b>！
        ${state.games[topic.id] ? `<br>最高分：<b>${state.games[topic.id]}</b>` : ""}</div></div>
      <h2 class="section-title">选一个游戏 Pick a game</h2>
      <div class="game-list">
        ${GAMES.map(g => `<button class="game-item" data-g="${g.id}"><span class="gi">${g.emo}</span><span><b>${g.name}</b><small>${g.desc}</small></span></button>`).join("")}
        <button class="game-item" data-g="mix"><span class="gi">🎲</span><span><b>大混合挑战</b><small>四种游戏随机出题</small></span></button>
      </div>
    `;
    app.querySelectorAll(".game-item").forEach(b => b.onclick = () => go("play", { topic: ti, game: b.dataset.g }));
  }

  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // words with pictures that appear in a topic
  function topicWords(ti) {
    const seen = new Set(), out = [];
    LESSONS[ti].sentences.forEach((_, i) => getSentence(ti, i).tokens.forEach(t => {
      if (t.p || !t.c || seen.has(t.key)) return;
      const e = lookup(t.key);
      if (e && e[2] && e[1] !== "缩写" && e[1] !== "代词") { seen.add(t.key); out.push({ key: t.key, text: t.text.toLowerCase(), e }); }
    }));
    return out;
  }

  function makeQuestions(ti, game) {
    const n = LESSONS[ti].sentences.length;
    const order = shuffle([...Array(n).keys()]);
    const qs = [];
    const types = game === "mix" ? ["listen", "build", "choose", "pic"] : [game];
    const words = shuffle(topicWords(ti));
    for (let q = 0; q < 8; q++) {
      const type = types[q % types.length];
      const si = order[q % n];
      const others = shuffle(order.filter(x => x !== si)).slice(0, 2);
      if (type === "pic") {
        const w = words[q % words.length];
        const wrong = shuffle(words.filter(x => x.key !== w.key && x.e[2] !== w.e[2])).slice(0, 2);
        qs.push({ type, word: w, options: shuffle([w, ...wrong]) });
      } else {
        qs.push({ type, si, options: shuffle([si, ...others]) });
      }
    }
    return game === "mix" ? shuffle(qs) : qs;
  }

  let play = null;
  function renderPlay() {
    const ti = current.topic;
    if (!play || play.topic !== ti || play.game !== current.game) {
      play = { topic: ti, game: current.game, qs: makeQuestions(ti, current.game), q: 0, right: 0, hearts: 3, done: false };
    }
    $("#title").textContent = "🎮 " + (GAMES.find(g => g.id === play.game) || { name: "大混合挑战" }).name;
    if (play.done) return renderResult();
    const Q = play.qs[play.q];
    const head = `<div class="game-head"><span class="hearts">${"❤️".repeat(play.hearts)}${"🤍".repeat(3 - play.hearts)}</span>
      <div class="progress"><i style="width:${play.q / play.qs.length * 100}%"></i></div><span>${play.q + 1}/${play.qs.length}</span></div>`;

    if (Q.type === "build") return renderBuild(head, Q);

    let body = "";
    if (Q.type === "listen") {
      body = `<p class="q-title">👂 听一听，这句话是什么意思？</p>
        <div class="controls" style="margin-bottom:14px"><button class="big-btn play" id="qPlay">🔊 再听一遍</button><button class="big-btn slow" id="qSlow">🐢 慢速</button></div>
        <div class="options">${Q.options.map(o => `<button class="opt" data-o="${o}">${esc(getSentence(ti, o).zhText)}</button>`).join("")}</div>`;
    } else if (Q.type === "choose") {
      body = `<p class="q-title">🔤 这句中文用英语怎么说？</p>
        <div class="q-main">${esc(getSentence(ti, Q.si).zhText)}</div>
        <div class="options">${Q.options.map(o => `<button class="opt" data-o="${o}">${esc(getSentence(ti, o).text)}</button>`).join("")}</div>`;
    } else if (Q.type === "pic") {
      body = `<p class="q-title">🖼️ 这张图是哪个单词？（${esc(Q.word.e[0])}）</p>
        <div class="q-pic">${Q.word.e[2]}</div>
        <div class="options">${Q.options.map((o, k) => `<button class="opt" data-o="${k}">${esc(o.text)} <span style="color:var(--muted);font-size:.8em">${IPA[o.key] ? "/" + esc(IPA[o.key]) + "/" : ""}</span></button>`).join("")}</div>`;
    }
    app.innerHTML = `<div class="card">${head}${body}<div class="feedback" id="fb"></div></div>`;

    if (Q.type === "listen") {
      const s = getSentence(ti, Q.si);
      $("#qPlay").onclick = () => speak(s.text);
      $("#qSlow").onclick = () => speak(s.text, { rate: .6 });
      setTimeout(() => speak(s.text), 300);
    }
    let answered = false;
    app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      if (answered) return;
      const ok = Q.type === "pic" ? Q.options[+b.dataset.o].key === Q.word.key : +b.dataset.o === Q.si;
      if (ok) {
        answered = true;
        b.classList.add("right");
        if (Q.type === "pic") speak(Q.word.text); else speak(getSentence(ti, Q.si).text);
        answerResult(true);
      } else {
        b.classList.add("wrong");
        b.disabled = true;
        answerResult(false);
        if (play.hearts === 0) { answered = true; }
      }
    });
  }

  function renderBuild(head, Q) {
    const ti = current.topic;
    const s = getSentence(ti, Q.si);
    const words = s.tokens.filter(t => !t.p).map((t, k) => ({ text: t.text, k }));
    const pool = shuffle(words);
    const picked = [];
    app.innerHTML = `<div class="card">${head}
      <p class="q-title">🧩 把单词排成正确的句子：</p>
      <div class="q-main">${esc(s.zhText)}</div>
      <div class="answer-area" id="ans"></div>
      <div class="pool" id="pool">${pool.map((w, p) => `<button class="tile" data-p="${p}">${esc(w.text)}</button>`).join("")}</div>
      <div class="controls"><button class="big-btn" id="undo">↩️ 撤销</button><button class="big-btn green" id="check" disabled>✓ 检查</button></div>
      <div class="feedback" id="fb"></div></div>`;
    const ans = $("#ans");
    const drawAns = () => {
      ans.innerHTML = picked.map(p => `<button class="tile" data-p="${p}">${esc(pool[p].text)}</button>`).join("");
      ans.querySelectorAll(".tile").forEach(b => b.onclick = () => unpick(+b.dataset.p));
      $("#check").disabled = picked.length !== pool.length;
      app.querySelectorAll("#pool .tile").forEach(b => b.classList.toggle("used", picked.includes(+b.dataset.p)));
    };
    const unpick = p => { picked.splice(picked.indexOf(p), 1); ans.className = "answer-area"; drawAns(); };
    app.querySelectorAll("#pool .tile").forEach(b => b.onclick = () => {
      const p = +b.dataset.p;
      if (picked.includes(p)) return;
      picked.push(p);
      speak(pool[p].text, { rate: .9 });
      drawAns();
    });
    $("#undo").onclick = () => { if (picked.length) unpick(picked[picked.length - 1]); };
    $("#check").onclick = () => {
      const said = picked.map(p => pool[p].text.toLowerCase()).join(" ");
      const want = words.map(w => w.text.toLowerCase()).join(" ");
      if (said === want) {
        ans.className = "answer-area right";
        $("#check").disabled = true;
        $("#undo").disabled = true;
        speak(s.text);
        answerResult(true);
      } else {
        ans.className = "answer-area wrong";
        answerResult(false);
        if (play.hearts > 0) $("#fb").textContent += "  正确答案：" + s.text;
      }
    };
  }

  function answerResult(ok) {
    const fb = $("#fb");
    if (ok) {
      play.right++;
      fb.className = "feedback good";
      fb.textContent = pick(CHEERS);
      addStars(1);
      setTimeout(nextQuestion, 1400);
    } else {
      play.hearts--;
      fb.className = "feedback bad";
      fb.textContent = pick(TRY);
      if (navigator.vibrate) navigator.vibrate(120);
      const h = $(".hearts");
      if (h) h.textContent = "❤️".repeat(play.hearts) + "🤍".repeat(3 - play.hearts);
      if (play.hearts <= 0) setTimeout(() => { play.done = true; renderPlay(); }, 1600);
    }
  }
  function nextQuestion() {
    play.q++;
    if (play.q >= play.qs.length) play.done = true;
    renderPlay();
  }
  function renderResult() {
    const topic = LESSONS[play.topic];
    const score = Math.round(play.right / play.qs.length * 100);
    const perfect = play.right === play.qs.length;
    if (!play.saved) {
      play.saved = true;
      touchStreak();
      if (perfect) addStars(5);
      if (score > (state.games[topic.id] || 0)) state.games[topic.id] = score;
      save();
      if (score >= 75) confetti(50);
    }
    const msg = perfect ? "全对！你是英语小达人！👑" : score >= 75 ? "非常好！Great job! 🌟" : score >= 50 ? "不错哦！再练一次会更好 💪" : "别灰心，先回去复习句子吧 📖";
    app.innerHTML = `<div class="card result">
      <div class="big">${perfect ? "🏆" : score >= 75 ? "🥳" : score >= 50 ? "😊" : "🌱"}</div>
      <div class="score">${score} 分</div>
      <p>答对 ${play.right} / ${play.qs.length} 题 ${perfect ? "· 额外奖励 +5⭐" : ""}</p>
      <p><b>${msg}</b></p>
      <div class="controls"><button class="big-btn play" id="again">🔁 再玩一次</button></div>
      <div class="controls"><button class="big-btn" id="other">🎮 换个游戏</button><button class="big-btn" id="study">📖 复习句子</button></div>
    </div>`;
    $("#again").onclick = () => { play = null; renderPlay(); };
    $("#other").onclick = () => { play = null; go("games", { topic: current.topic }); };
    $("#study").onclick = () => { play = null; go("lesson", { topic: current.topic }); };
  }

  // ------------------------------------------------------------------ settings
  function renderSettings() {
    $("#title").textContent = "⚙️ 设置 Settings";
    const seg = (name, opts, val) => `<div class="seg">${opts.map(([v, l]) =>
      `<button class="chip ${String(val) === String(v) ? "on" : ""}" data-set="${name}" data-v="${v}">${l}</button>`).join("")}</div>`;
    const v = pickVoice();
    app.innerHTML = `<div class="card">
      <div class="set-row"><span>🔠 字体大小</span>${seg("font", [["normal", "标准"], ["big", "大"], ["huge", "特大"]], state.font)}</div>
      <div class="set-row"><span>🗣️ 口音</span>${seg("accent", [["en-US", "🇺🇸 美式"], ["en-GB", "🇬🇧 英式"]], state.accent)}</div>
      <div class="set-row"><span>⏩ 朗读速度</span>${seg("rate", [[0.65, "🐢 慢"], [0.9, "🐇 正常"], [1.05, "🚀 快"]], state.rate)}</div>
      <div class="set-row"><span>🇨🇳 显示中文</span>${seg("showZh", [[true, "显示"], [false, "隐藏"]], state.showZh)}</div>
      <div class="set-row"><span>🔤 显示音标</span>${seg("showIpa", [[true, "显示"], [false, "隐藏"]], state.showIpa)}</div>
      <div class="set-row"><span>🔊 试听</span><button class="chip" id="testVoice">▶ Hello! Nice to meet you.</button></div>
      <p class="hint">当前声音：${v ? esc(v.name) : "（未找到英语声音）"}<br>声音不自然？在手机设置里下载“增强/高级”英语语音。音标为美式发音。</p>
      </div>
      <button class="wide-btn" id="reset">🗑️ 清除学习记录</button>
      <p class="hint">学习记录只保存在这部手机上。<br>📲 用浏览器“添加到主屏幕”，就能像 App 一样打开。</p>`;
    app.querySelectorAll("[data-set]").forEach(b => b.onclick = () => {
      const k = b.dataset.set;
      let val = b.dataset.v;
      if (k === "rate") val = +val;
      if (k === "showZh" || k === "showIpa") val = val === "true";
      state[k] = val;
      save();
      applyPrefs();
      renderSettings();
    });
    $("#testVoice").onclick = () => speak("Hello! Nice to meet you.");
    $("#reset").onclick = () => {
      if (confirm("确定要清除所有学习记录和星星吗？")) {
        Object.assign(state, { learned: {}, stars: 0, streak: 0, lastDay: "", today: { day: "", count: 0 }, games: {}, pos: {} });
        save(); updateStats(); toast("已清除，重新开始吧！🌱");
      }
    };
  }

  // ------------------------------------------------------------------ start
  applyPrefs();
  { // a missed day breaks the streak
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    if (state.lastDay && state.lastDay !== todayStr() && state.lastDay !== y) { state.streak = 0; save(); }
  }
  updateStats();
  fromHash();
  render();
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
