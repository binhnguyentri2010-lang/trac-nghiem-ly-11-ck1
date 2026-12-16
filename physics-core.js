/* ==========================================================================
   WAVE ATELIER — CORE ENGINE (Storage, Grading, Math Rendering, Physics SVGs)
   Progressive Part II Scoring: [0, 0.10, 0.25, 0.50, 1.00]
   3-Tier Resilient Storage: localStorage -> sessionStorage -> window.name
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_PREFIX = "wave_ly11_ck1_v2_";
  var THEME_KEY = "wave_ly11_ck1_theme_v1";
  var WN_PREFIX = "WAVE_LY11_WN_V2:";
  var PART2_POINTS = [0, 0.1, 0.25, 0.5, 1.0];
  var memoryFallback = {};
  var storageWarnShown = false;

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* Render safe inline markdown (**bold**, *italic*) while preserving $...$ KaTeX untouched */
  function formatInlineRichText(raw) {
    var s = String(raw == null ? "" : raw);
    var segments = s.split(/(\$[^$]+\$)/g);
    var out = [];
    for (var i = 0; i < segments.length; i++) {
      var seg = segments[i];
      if (!seg) continue;
      if (i % 2 === 1) {
        out.push(escapeHtml(seg));
      } else {
        var safe = escapeHtml(seg);
        safe = safe.replace(/`([^`]+)`/g, '<code class="inline-key">$1</code>');
        safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
        safe = safe.replace(/\*([^*]+)\*/g, "<em>$1</em>");
        out.push(safe);
      }
    }
    return out.join("");
  }

  function formatParagraphsHtml(raw) {
    var lines = String(raw == null ? "" : raw).split(/\n+/);
    var html = [];
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i].trim();
      if (!ln) continue;
      html.push("<p>" + formatInlineRichText(ln) + "</p>");
    }
    return html.join("");
  }

  function typesetMath(container) {
    if (!container) return;
    if (typeof window.renderMathInElement === "function") {
      try {
        window.renderMathInElement(container, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false }
          ],
          throwOnError: false,
          strict: false
        });
      } catch (_e) {}
    }
  }

  function getData() {
    var d = window.WAVE_DATA;
    if (!d || !Array.isArray(d.lessons)) {
      return { title: "", subtitle: "", lessons: [] };
    }
    return d;
  }

  function getLesson(lessonId) {
    var lessons = getData().lessons;
    for (var i = 0; i < lessons.length; i++) {
      if (lessons[i].id === lessonId) return lessons[i];
    }
    return null;
  }

  /* --------------------------------------------------------------------------
     Theme Controller (Light default / Dark toggle, Safari Private Safe)
     -------------------------------------------------------------------------- */
  var currentTheme = "light";

  function getTheme() {
    try {
      var t = window.localStorage.getItem(THEME_KEY);
      if (t === "dark" || t === "light") {
        currentTheme = t;
        return t;
      }
    } catch (_e) {}
    return currentTheme;
  }

  function applyTheme(theme) {
    var next = theme === "dark" ? "dark" : "light";
    currentTheme = next;
    document.documentElement.setAttribute("data-theme", next);
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", next === "dark" ? "#0c141f" : "#162b42");
    }
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch (_e) {}
    return next;
  }

  function toggleTheme() {
    return applyTheme(getTheme() === "dark" ? "light" : "dark");
  }

  function themeIconSvg(theme) {
    if (theme === "dark") {
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
    }
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>';
  }

  /* --------------------------------------------------------------------------
     3-Tier Resilient Storage (Safari Private Mode Safe)
     -------------------------------------------------------------------------- */
  function readWindowNameMap() {
    try {
      var raw = window.name || "";
      if (raw.indexOf(WN_PREFIX) === 0) {
        var parsed = JSON.parse(raw.slice(WN_PREFIX.length));
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
      }
    } catch (_e) {}
    return {};
  }

  function writeWindowNameMap(mapObj) {
    try {
      window.name = WN_PREFIX + JSON.stringify(mapObj || {});
    } catch (_e) {}
  }

  function createDefaultState(lessonId, firstUid) {
    return {
      version: 2,
      lessonId: lessonId,
      mode: "instant",
      scope: "all", // "all" | "basic" | "deep"
      currentUid: firstUid || "",
      answers: {},
      checked: {},
      flagged: {},
      submitted: false,
      view: "stage",
      reviewFilter: "all",
      drill: null,
      updatedAt: Date.now()
    };
  }

  function sanitizeAnswersMap(rawAnswers, validUids) {
    var clean = {};
    if (!rawAnswers || typeof rawAnswers !== "object" || Array.isArray(rawAnswers)) return clean;
    Object.keys(rawAnswers).forEach(function (uid) {
      var q = validUids[uid];
      if (!q) return;
      var val = rawAnswers[uid];
      if (q.part === "mcq") {
        if (val === "A" || val === "B" || val === "C" || val === "D") clean[uid] = val;
      } else if (q.part === "tf") {
        if (val && typeof val === "object" && !Array.isArray(val)) {
          var cleanTf = {};
          ["a", "b", "c", "d"].forEach(function (k) {
            if (typeof val[k] === "boolean") cleanTf[k] = val[k];
          });
          if (Object.keys(cleanTf).length > 0) clean[uid] = cleanTf;
        }
      }
    });
    return clean;
  }

  function sanitizeBoolMap(rawMap, validUids) {
    var clean = {};
    if (!rawMap || typeof rawMap !== "object" || Array.isArray(rawMap)) return clean;
    Object.keys(rawMap).forEach(function (uid) {
      if (validUids[uid] && rawMap[uid] === true) clean[uid] = true;
    });
    return clean;
  }

  function sanitizeState(raw, lesson) {
    var firstUid = lesson && lesson.questions && lesson.questions[0] ? lesson.questions[0].uid : "";
    var base = createDefaultState(lesson ? lesson.id : "", firstUid);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;

    var validUids = {};
    if (lesson && Array.isArray(lesson.questions)) {
      for (var i = 0; i < lesson.questions.length; i++) {
        validUids[lesson.questions[i].uid] = lesson.questions[i];
      }
    }

    base.mode = raw.mode === "exam" ? "exam" : "instant";
    base.scope = raw.scope === "basic" || raw.scope === "deep" ? raw.scope : "all";
    base.currentUid = typeof raw.currentUid === "string" && validUids[raw.currentUid] ? raw.currentUid : firstUid;
    base.submitted = Boolean(raw.submitted);
    base.view = raw.view === "results" && base.submitted ? "results" : "stage";
    base.reviewFilter = raw.reviewFilter === "wrong" || raw.reviewFilter === "right" ? raw.reviewFilter : "all";
    base.answers = sanitizeAnswersMap(raw.answers, validUids);
    base.checked = sanitizeBoolMap(raw.checked, validUids);
    base.flagged = sanitizeBoolMap(raw.flagged, validUids);

    if (raw.drill && typeof raw.drill === "object" && Array.isArray(raw.drill.queue)) {
      var cleanQueue = raw.drill.queue.filter(function (uid) {
        return typeof uid === "string" && Boolean(validUids[uid]);
      });
      if (cleanQueue.length > 0) {
        var idx = Number(raw.drill.idx);
        if (!Number.isFinite(idx) || idx < 0 || idx >= cleanQueue.length) idx = 0;
        else idx = Math.floor(idx);
        base.drill = {
          round: Math.max(1, parseInt(raw.drill.round, 10) || 1),
          queue: cleanQueue,
          idx: idx,
          answers: sanitizeAnswersMap(raw.drill.answers, validUids),
          checked: sanitizeBoolMap(raw.drill.checked, validUids),
          masteredTotal: Math.max(0, parseInt(raw.drill.masteredTotal, 10) || 0),
          initialTotal: Math.max(cleanQueue.length, parseInt(raw.drill.initialTotal, 10) || cleanQueue.length)
        };
      }
    }
    return base;
  }

  function loadLessonState(lesson) {
    if (!lesson) return createDefaultState("", "");
    var key = STORAGE_PREFIX + lesson.id;
    try {
      var rawLocal = window.localStorage.getItem(key);
      if (rawLocal) return sanitizeState(JSON.parse(rawLocal), lesson);
    } catch (_e1) {}
    try {
      var rawSession = window.sessionStorage.getItem(key);
      if (rawSession) return sanitizeState(JSON.parse(rawSession), lesson);
    } catch (_e2) {}
    var wnMap = readWindowNameMap();
    if (wnMap[key]) return sanitizeState(wnMap[key], lesson);
    if (memoryFallback[key]) return sanitizeState(memoryFallback[key], lesson);
    return createDefaultState(lesson.id, lesson.questions[0] ? lesson.questions[0].uid : "");
  }

  function saveLessonState(lessonId, state) {
    if (!lessonId || !state) return;
    var key = STORAGE_PREFIX + lessonId;
    state.updatedAt = Date.now();
    memoryFallback[key] = state;
    var serialized = JSON.stringify(state);
    var savedLocal = false;
    try {
      window.localStorage.setItem(key, serialized);
      savedLocal = true;
    } catch (_errLocal) {
      savedLocal = false;
    }
    if (!savedLocal) {
      try { window.sessionStorage.setItem(key, serialized); } catch (_errS) {}
      var wnMap = readWindowNameMap();
      wnMap[key] = state;
      writeWindowNameMap(wnMap);
      if (!storageWarnShown && typeof document !== "undefined" && document.body) {
        storageWarnShown = true;
        showToast("Chế độ riêng tư — tiến độ vẫn giữ trong tab này.");
      }
    }
  }

  function clearLessonState(lesson) {
    if (!lesson) return createDefaultState("", "");
    var key = STORAGE_PREFIX + lesson.id;
    delete memoryFallback[key];
    try { window.localStorage.removeItem(key); } catch (_e1) {}
    try { window.sessionStorage.removeItem(key); } catch (_e2) {}
    var wnMap = readWindowNameMap();
    if (wnMap[key]) {
      delete wnMap[key];
      writeWindowNameMap(wnMap);
    }
    return createDefaultState(lesson.id, lesson.questions[0] ? lesson.questions[0].uid : "");
  }

  /* --------------------------------------------------------------------------
     Grading Logic (Part I: 0.25pt, Part II Progressive: 0 / 0.1 / 0.25 / 0.5 / 1.0)
     -------------------------------------------------------------------------- */
  function countTfPicked(q, ans) {
    if (!q || q.part !== "tf" || !ans || typeof ans !== "object") return 0;
    var stmts = q.statements || [];
    var count = 0;
    for (var i = 0; i < stmts.length; i++) {
      if (typeof ans[stmts[i].key] === "boolean") count++;
    }
    return count;
  }

  function isQuestionAnswered(q, ans) {
    if (!q || ans == null) return false;
    if (q.part === "mcq") return ans === "A" || ans === "B" || ans === "C" || ans === "D";
    if (q.part === "tf") {
      var stmts = q.statements || [];
      return stmts.length > 0 && countTfPicked(q, ans) === stmts.length;
    }
    return false;
  }

  function evaluateQuestion(q, ans) {
    var answered = isQuestionAnswered(q, ans);
    if (q.part === "mcq") {
      var isRight = answered && ans === q.answer;
      return {
        answered: answered,
        partial: false,
        isCorrect: isRight,
        points: isRight ? 0.25 : 0,
        maxPoints: 0.25,
        userAnswer: answered ? ans : null,
        expectedAnswer: q.answer
      };
    }
    if (q.part === "tf") {
      var stmts = q.statements || [];
      var subCorrect = 0;
      var pickedCount = 0;
      var details = [];
      var obj = ans && typeof ans === "object" ? ans : {};
      var keyObj = q.answer || {};
      for (var i = 0; i < stmts.length; i++) {
        var s = stmts[i];
        var picked = typeof obj[s.key] === "boolean" ? obj[s.key] : null;
        if (picked !== null) pickedCount++;
        var expected = Boolean(keyObj[s.key]);
        var match = picked !== null && picked === expected;
        if (match) subCorrect++;
        details.push({
          key: s.key,
          text: s.text,
          picked: picked,
          expected: expected,
          match: match
        });
      }
      var pts = PART2_POINTS[Math.min(4, subCorrect)] || 0;
      return {
        answered: answered,
        partial: pickedCount > 0 && pickedCount < stmts.length,
        pickedCount: pickedCount,
        isCorrect: answered && subCorrect === stmts.length,
        subCorrect: subCorrect,
        subTotal: stmts.length,
        points: pts,
        maxPoints: 1.0,
        details: details
      };
    }
    return { answered: false, partial: false, isCorrect: false, points: 0, maxPoints: 0 };
  }

  function computeLessonMetrics(lesson, state) {
    var questions = (lesson && lesson.questions) || [];
    var answers = (state && state.answers) || {};
    var checked = (state && state.checked) || {};
    var submitted = Boolean(state && state.submitted);

    var total = questions.length;
    var answeredCount = 0;
    var partialCount = 0;
    var gradedCount = 0;
    var correctTotal = 0;

    var mcqTotal = 0, mcqCorrect = 0, mcqAnswered = 0;
    var tfTotal = 0, tfFullCorrect = 0, tfSubTotal = 0, tfSubCorrect = 0, tfAnswered = 0, tfPartial = 0;

    var rawPoints = 0;
    var maxRawPoints = 0;

    var wrongUids = [];
    var rightUids = [];
    var checkedWrongUids = [];

    for (var i = 0; i < questions.length; i++) {
      var q = questions[i];
      var ev = evaluateQuestion(q, answers[q.uid]);
      var isGraded = submitted || Boolean(checked[q.uid]);

      rawPoints += ev.points;
      maxRawPoints += ev.maxPoints;

      if (ev.answered) answeredCount++;
      else if (ev.partial) partialCount++;
      if (isGraded) gradedCount++;

      if (q.part === "mcq") {
        mcqTotal++;
        if (ev.answered) mcqAnswered++;
        if (ev.isCorrect) mcqCorrect++;
      } else if (q.part === "tf") {
        tfTotal++;
        tfSubTotal += ev.subTotal;
        if (ev.answered) tfAnswered++;
        else if (ev.partial) tfPartial++;
        tfSubCorrect += ev.subCorrect;
        if (ev.isCorrect) tfFullCorrect++;
      }

      if (ev.isCorrect) {
        correctTotal++;
        rightUids.push(q.uid);
      } else {
        wrongUids.push(q.uid);
        if (isGraded) checkedWrongUids.push(q.uid);
      }
    }

    var score10 = maxRawPoints > 0 ? (rawPoints / maxRawPoints) * 10 : 0;

    return {
      total: total,
      answeredCount: answeredCount,
      partialCount: partialCount,
      touchedCount: answeredCount + partialCount,
      gradedCount: gradedCount,
      correctTotal: correctTotal,
      mcqTotal: mcqTotal,
      mcqCorrect: mcqCorrect,
      mcqAnswered: mcqAnswered,
      tfTotal: tfTotal,
      tfFullCorrect: tfFullCorrect,
      tfSubTotal: tfSubTotal,
      tfSubCorrect: tfSubCorrect,
      tfAnswered: tfAnswered,
      tfPartial: tfPartial,
      rawPoints: Math.round(rawPoints * 100) / 100,
      maxRawPoints: Math.round(maxRawPoints * 100) / 100,
      score10: Math.round(score10 * 100) / 100,
      wrongUids: wrongUids,
      rightUids: rightUids,
      checkedWrongUids: checkedWrongUids
    };
  }

  function formatViNumber(num, decimals) {
    var d = typeof decimals === "number" ? decimals : 2;
    var s = Number(num || 0).toFixed(d);
    s = s.replace(/\.?0+$/, "");
    if (!s || s === "-0") s = "0";
    return s.replace(".", ",");
  }

  /* --------------------------------------------------------------------------
     Toast & Resilient Share
     -------------------------------------------------------------------------- */
  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById("wave-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "wave-toast";
      el.className = "wave-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.hidden = true;
    }, 2800);
  }

  function shareLink(opts) {
    var relUrl = (opts && opts.url) || window.location.href;
    var absUrl = relUrl;
    try { absUrl = new URL(relUrl, window.location.href).href; } catch (_e) {}
    var title = (opts && opts.title) || document.title;
    var text = (opts && opts.text) || title;

    if (navigator.share && /^https?:/i.test(absUrl)) {
      navigator.share({ title: title, text: text, url: absUrl }).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(absUrl).then(
        function () { showToast("Đã sao chép liên kết chia sẻ!"); },
        function () { fallbackCopy(absUrl); }
      );
      return;
    }
    fallbackCopy(absUrl);
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast("Đã sao chép liên kết chia sẻ!");
    } catch (_e) {
      showToast("Không sao chép tự động được — hãy sao chép trực tiếp từ thanh địa chỉ.");
    }
  }

  /* --------------------------------------------------------------------------
     5 Precision Physics SVG Plates (1 per Lesson — Clean Scientific Graphics)
     -------------------------------------------------------------------------- */
  function getPhysicsSvg(lessonId) {
    if (lessonId === "bai-8") {
      return (
        '<svg viewBox="0 0 320 76" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<line x1="12" y1="38" x2="308" y2="38" stroke="currentColor" stroke-opacity="0.22" stroke-dasharray="4 4"/>' +
        '<path d="M16 38 C 36 8, 56 8, 76 38 C 96 68, 116 68, 136 38 C 156 8, 176 8, 196 38 C 216 68, 236 68, 256 38 C 276 8, 296 8, 306 24" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round"/>' +
        '<line x1="46" y1="15" x2="166" y2="15" stroke="var(--brass)" stroke-width="1.5"/>' +
        '<circle cx="46" cy="15" r="3" fill="var(--brass)"/><circle cx="166" cy="15" r="3" fill="var(--brass)"/>' +
        '<text x="106" y="11" text-anchor="middle" fill="var(--brass)" font-size="11" font-weight="700" font-family="serif">λ</text>' +
        '<line x1="226" y1="38" x2="226" y2="61" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="2 2"/>' +
        '<text x="235" y="54" fill="var(--accent)" font-size="10" font-weight="700">A</text>' +
        "</svg>"
      );
    }
    if (lessonId === "bai-9") {
      return (
        '<svg viewBox="0 0 320 76" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<path d="M16 24 Q 40 4, 64 24 T 112 24 T 160 24" stroke="var(--accent)" stroke-width="2.2" fill="none"/>' +
        '<line x1="40" y1="24" x2="40" y2="10" stroke="var(--brass)" stroke-width="1.6"/>' +
        '<polygon points="40,7 37,12 43,12" fill="var(--brass)"/>' +
        '<g stroke="var(--accent)" stroke-opacity="0.72" stroke-width="1.6">' +
        '<line x1="184" y1="42" x2="184" y2="64"/><line x1="190" y1="42" x2="190" y2="64"/><line x1="195" y1="42" x2="195" y2="64"/>' +
        '<line x1="206" y1="42" x2="206" y2="64"/><line x1="220" y1="42" x2="220" y2="64"/><line x1="234" y1="42" x2="234" y2="64"/>' +
        '<line x1="246" y1="42" x2="246" y2="64"/><line x1="252" y1="42" x2="252" y2="64"/><line x1="257" y1="42" x2="257" y2="64"/>' +
        '<line x1="268" y1="42" x2="268" y2="64"/><line x1="284" y1="42" x2="284" y2="64"/><line x1="298" y1="42" x2="298" y2="64"/>' +
        "</g>" +
        '<line x1="184" y1="53" x2="304" y2="53" stroke="var(--brass)" stroke-width="1.2" stroke-dasharray="3 3"/>' +
        '<text x="20" y="62" fill="var(--ink-muted)" font-size="10" font-weight="600">u ⊥ v</text>' +
        '<text x="250" y="24" fill="var(--ink-muted)" font-size="10" font-weight="600">u ∥ v</text>' +
        "</svg>"
      );
    }
    if (lessonId === "bai-11") {
      return (
        '<svg viewBox="0 0 320 76" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs><linearGradient id="visSpec" x1="0" x2="1" y1="0" y2="0">' +
        '<stop offset="0%" stop-color="#6b46c1"/><stop offset="25%" stop-color="#2b6cb0"/>' +
        '<stop offset="50%" stop-color="#2f855a"/><stop offset="75%" stop-color="#d69e2e"/><stop offset="100%" stop-color="#c53030"/>' +
        "</linearGradient></defs>" +
        '<rect x="136" y="14" width="44" height="46" rx="4" fill="url(#visSpec)" opacity="0.32"/>' +
        '<path d="M14 38 Q 18 14 22 38 T 30 38 T 38 38 T 48 38 T 60 38 T 76 38 T 96 38 T 122 38 T 156 38 T 198 38 T 250 38 T 308 38" stroke="var(--accent)" stroke-width="2.1" fill="none"/>' +
        '<text x="26" y="69" fill="var(--ink-muted)" font-size="9.5" font-weight="700">γ · X</text>' +
        '<text x="158" y="69" text-anchor="middle" fill="var(--brass)" font-size="9.5" font-weight="700">380–760 nm</text>' +
        '<text x="278" y="69" text-anchor="middle" fill="var(--ink-muted)" font-size="9.5" font-weight="700">Vô tuyến</text>' +
        "</svg>"
      );
    }
    if (lessonId === "bai-12") {
      return (
        '<svg viewBox="0 0 320 76" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<circle cx="116" cy="58" r="14" stroke="var(--accent)" stroke-opacity="0.45" stroke-width="1.4"/>' +
        '<circle cx="116" cy="58" r="28" stroke="var(--accent)" stroke-opacity="0.35" stroke-width="1.4"/>' +
        '<circle cx="116" cy="58" r="42" stroke="var(--accent)" stroke-opacity="0.25" stroke-width="1.4"/>' +
        '<circle cx="204" cy="58" r="14" stroke="var(--accent)" stroke-opacity="0.45" stroke-width="1.4"/>' +
        '<circle cx="204" cy="58" r="28" stroke="var(--accent)" stroke-opacity="0.35" stroke-width="1.4"/>' +
        '<circle cx="204" cy="58" r="42" stroke="var(--accent)" stroke-opacity="0.25" stroke-width="1.4"/>' +
        '<line x1="160" y1="8" x2="160" y2="68" stroke="var(--brass)" stroke-width="1.8"/>' +
        '<circle cx="116" cy="58" r="3.5" fill="var(--accent)"/><circle cx="204" cy="58" r="3.5" fill="var(--accent)"/>' +
        '<text x="104" y="62" fill="var(--ink-muted)" font-size="9.5" font-weight="700">S₁</text>' +
        '<text x="212" y="62" fill="var(--ink-muted)" font-size="9.5" font-weight="700">S₂</text>' +
        "</svg>"
      );
    }
    return (
      '<svg viewBox="0 0 320 76" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<line x1="20" y1="38" x2="300" y2="38" stroke="currentColor" stroke-opacity="0.22" stroke-dasharray="3 3"/>' +
      '<path d="M20 38 Q 66.7 6, 113.3 38 Q 160 70, 206.7 38 Q 253.3 6, 300 38" stroke="var(--accent)" stroke-width="2.3"/>' +
      '<path d="M20 38 Q 66.7 70, 113.3 38 Q 160 6, 206.7 38 Q 253.3 70, 300 38" stroke="var(--accent)" stroke-opacity="0.48" stroke-width="1.8" stroke-dasharray="5 4"/>' +
      '<circle cx="20" cy="38" r="3.5" fill="var(--brass)"/><circle cx="113.3" cy="38" r="3.5" fill="var(--brass)"/>' +
      '<circle cx="206.7" cy="38" r="3.5" fill="var(--brass)"/><circle cx="300" cy="38" r="3.5" fill="var(--brass)"/>' +
      '<text x="160" y="68" text-anchor="middle" fill="var(--ink-muted)" font-size="9.5" font-weight="700">ℓ = k·λ/2</text>' +
      "</svg>"
    );
  }

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && toastTimer) {
        window.clearTimeout(toastTimer);
        toastTimer = null;
      }
    });
  }

  // Apply saved theme immediately on script parse
  applyTheme(getTheme());

  window.WAVE_CORE = {
    PART2_POINTS: PART2_POINTS,
    escapeHtml: escapeHtml,
    formatInlineRichText: formatInlineRichText,
    formatParagraphsHtml: formatParagraphsHtml,
    typesetMath: typesetMath,
    getData: getData,
    getLesson: getLesson,
    getTheme: getTheme,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    themeIconSvg: themeIconSvg,
    loadLessonState: loadLessonState,
    saveLessonState: saveLessonState,
    clearLessonState: clearLessonState,
    countTfPicked: countTfPicked,
    isQuestionAnswered: isQuestionAnswered,
    evaluateQuestion: evaluateQuestion,
    computeLessonMetrics: computeLessonMetrics,
    formatViNumber: formatViNumber,
    showToast: showToast,
    shareLink: shareLink,
    getPhysicsSvg: getPhysicsSvg
  };
})();
