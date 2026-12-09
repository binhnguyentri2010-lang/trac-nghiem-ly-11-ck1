/* ==========================================================================
   WAVE ATELIER — FOCUS STAGE ENGINE (bai-8.html .. bai-13.html)
   One question per screen · Instant/Exam modes · Progressive TF Grading
   Wrong-Question Drill · Lightbox (intrinsic W/H) · KaTeX Offline Rendering
   ========================================================================== */
(function () {
  "use strict";

  var CORE = window.WAVE_CORE;
  if (!CORE) return;

  var lessonId = document.body.getAttribute("data-lesson-id") || "bai-8";
  var lesson = CORE.getLesson(lessonId);
  if (!lesson) return;

  var allQuestions = lesson.questions || [];
  var questionMap = {};
  var hasBasicAndDeep = false;
  var basicCount = 0;
  var deepCount = 0;

  allQuestions.forEach(function (q) {
    questionMap[q.uid] = q;
    var isDeep = q.source_group && q.source_group.indexOf("Chủ đề") === 0;
    q._isDeep = isDeep;
    if (isDeep) deepCount++;
    else basicCount++;
  });
  hasBasicAndDeep = basicCount > 0 && deepCount > 0;

  var state = CORE.loadLessonState(lesson);
  if (!hasBasicAndDeep) state.scope = "all";

  var transientHint = "";
  var highlightMissingTf = false;
  var lastRenderedUid = "";
  var reviewVisibleLimit = 25;
  var lastFocusedBeforeModal = null;
  var currentLightboxNatW = 0;
  var currentLightboxNatH = 0;
  var activeDialogConfirm = null;

  function scrollTopSafe() {
    var reduced = false;
    try { reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_e) {}
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  var dom = {
    lessonCodeTag: document.getElementById("lesson-code-tag"),
    lessonDesktopTitle: document.getElementById("lesson-desktop-title"),
    stageCounter: document.getElementById("stage-counter"),
    btnThemeTop: document.getElementById("btn-theme-top"),
    btnShareTop: document.getElementById("btn-share-top"),
    btnMapTrigger: document.getElementById("btn-map-trigger"),
    mapTriggerLabel: document.getElementById("map-trigger-label"),
    progressFill: document.getElementById("wave-progress-fill"),
    stageSubbar: document.getElementById("stage-subbar"),
    partPillsWrap: document.getElementById("part-pills"),
    scopePillsWrap: document.getElementById("scope-pills"),
    modeSwitchWrap: document.getElementById("mode-switch-group"),
    btnSubmitInline: document.getElementById("btn-submit-inline"),
    drillBanner: document.getElementById("drill-banner"),
    drillBannerText: document.getElementById("drill-banner-text"),
    btnExitDrill: document.getElementById("btn-exit-drill"),
    focusMain: document.getElementById("focus-main"),
    resultsContainer: document.getElementById("results-container"),
    reflexDock: document.getElementById("reflex-dock"),
    btnPrev: document.getElementById("btn-prev-q"),
    btnNext: document.getElementById("btn-next-q"),
    btnPrimaryReflex: document.getElementById("btn-primary-reflex"),

    drawerBackdrop: document.getElementById("drawer-backdrop"),
    drawerTitle: document.getElementById("drawer-title"),
    btnCloseDrawer: document.getElementById("btn-close-drawer"),
    drawerBody: document.getElementById("drawer-body"),
    btnSubmitDrawer: document.getElementById("btn-submit-drawer"),
    btnResetDrawer: document.getElementById("btn-reset-drawer"),

    dialogBackdrop: document.getElementById("dialog-backdrop"),
    dialogTitle: document.getElementById("dialog-title"),
    dialogDesc: document.getElementById("dialog-desc"),
    btnDialogCancel: document.getElementById("btn-dialog-cancel"),
    btnDialogConfirm: document.getElementById("btn-dialog-confirm"),

    lightboxBackdrop: document.getElementById("lightbox-backdrop"),
    lightboxTitle: document.getElementById("lightbox-title"),
    lightboxViewport: document.getElementById("lightbox-viewport"),
    lightboxImg: document.getElementById("lightbox-img"),
    btnCloseLightbox: document.getElementById("btn-close-lightbox")
  };

  function persist() {
    CORE.saveLessonState(lesson.id, state);
  }

  function syncThemeBtn() {
    if (!dom.btnThemeTop) return;
    var t = CORE.getTheme();
    dom.btnThemeTop.innerHTML = CORE.themeIconSvg(t);
    dom.btnThemeTop.setAttribute("aria-label", t === "dark" ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối");
  }

  /* --------------------------------------------------------------------------
     Active Deck Helpers (Normal / Scoped vs Wrong Drill)
     -------------------------------------------------------------------------- */
  function isDrillActive() {
    return Boolean(state.drill && Array.isArray(state.drill.queue) && state.drill.queue.length > 0);
  }

  function getScopedQuestions() {
    if (state.scope === "basic") return allQuestions.filter(function (q) { return !q._isDeep; });
    if (state.scope === "deep") return allQuestions.filter(function (q) { return q._isDeep; });
    return allQuestions;
  }

  function getActiveQuestions() {
    if (isDrillActive()) {
      return state.drill.queue.map(function (uid) { return questionMap[uid]; }).filter(Boolean);
    }
    var scoped = getScopedQuestions();
    return scoped.length ? scoped : allQuestions;
  }

  function getCurrentIndex(activeQs) {
    if (!activeQs.length) return 0;
    if (isDrillActive()) {
      var idx = state.drill.idx || 0;
      if (idx < 0 || idx >= activeQs.length) idx = 0;
      return idx;
    }
    for (var i = 0; i < activeQs.length; i++) {
      if (activeQs[i].uid === state.currentUid) return i;
    }
    state.currentUid = activeQs[0].uid;
    return 0;
  }

  function getActiveAnswer(uid) {
    return isDrillActive() ? state.drill.answers[uid] : state.answers[uid];
  }

  function setActiveAnswer(uid, val) {
    if (isDrillActive()) state.drill.answers[uid] = val;
    else state.answers[uid] = val;
  }

  function isActiveChecked(uid) {
    if (isDrillActive()) return Boolean(state.drill.checked[uid]);
    return state.submitted || Boolean(state.checked[uid]);
  }

  function setActiveChecked(uid) {
    if (isDrillActive()) state.drill.checked[uid] = true;
    else state.checked[uid] = true;
  }

  /* --------------------------------------------------------------------------
     Modals & Lightbox (EXP-WEB-03 Intrinsic Width/Height Hardened)
     -------------------------------------------------------------------------- */
  function anyOverlayOpen() {
    return Boolean(
      (dom.drawerBackdrop && !dom.drawerBackdrop.hidden) ||
      (dom.dialogBackdrop && !dom.dialogBackdrop.hidden) ||
      (dom.lightboxBackdrop && !dom.lightboxBackdrop.hidden)
    );
  }

  function syncScrollLock() {
    document.body.style.overflow = anyOverlayOpen() ? "hidden" : "";
  }

  function captureFocus() {
    if (!anyOverlayOpen() && document.activeElement && document.activeElement !== document.body) {
      lastFocusedBeforeModal = document.activeElement;
    }
  }

  function restoreFocus() {
    syncScrollLock();
    if (!anyOverlayOpen() && lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === "function") {
      try { if (document.contains(lastFocusedBeforeModal)) lastFocusedBeforeModal.focus(); } catch (_e) {}
      lastFocusedBeforeModal = null;
    }
  }

  function openDialog(title, desc, confirmLabel, onConfirm) {
    captureFocus();
    dom.dialogTitle.textContent = title;
    dom.dialogDesc.textContent = desc;
    dom.btnDialogConfirm.textContent = confirmLabel || "Đồng ý";
    activeDialogConfirm = onConfirm || null;
    dom.dialogBackdrop.hidden = false;
    syncScrollLock();
    dom.btnDialogConfirm.focus();
  }

  function closeDialog() {
    dom.dialogBackdrop.hidden = true;
    activeDialogConfirm = null;
    restoreFocus();
  }

  function applyLightboxZoom(mode) {
    if (!dom.lightboxImg || !dom.lightboxViewport) return;
    var btns = dom.lightboxBackdrop.querySelectorAll("[data-lightbox-zoom]");
    btns.forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-lightbox-zoom") === mode);
    });
    var natW = currentLightboxNatW || dom.lightboxImg.naturalWidth || 640;
    var natH = currentLightboxNatH || dom.lightboxImg.naturalHeight || 320;
    if (mode === "fit") {
      dom.lightboxViewport.classList.remove("is-scrollable");
      dom.lightboxImg.style.width = "";
      dom.lightboxImg.style.height = "";
      dom.lightboxImg.setAttribute("width", String(natW));
      dom.lightboxImg.setAttribute("height", String(natH));
    } else {
      var scale = mode === "zoom180" ? 1.8 : 1.0;
      dom.lightboxViewport.classList.add("is-scrollable");
      dom.lightboxImg.style.width = Math.round(natW * scale) + "px";
      dom.lightboxImg.style.height = Math.round(natH * scale) + "px";
    }
  }

  function openLightbox(src, label, natW, natH) {
    captureFocus();
    currentLightboxNatW = parseInt(natW, 10) || 640;
    currentLightboxNatH = parseInt(natH, 10) || 320;
    dom.lightboxTitle.textContent = label || "Soi chi tiết hình vẽ";
    dom.lightboxImg.setAttribute("width", String(currentLightboxNatW));
    dom.lightboxImg.setAttribute("height", String(currentLightboxNatH));
    dom.lightboxImg.src = src;
    dom.lightboxBackdrop.hidden = false;
    applyLightboxZoom("fit");
    syncScrollLock();
    dom.btnCloseLightbox.focus();
  }

  function closeLightbox() {
    dom.lightboxBackdrop.hidden = true;
    restoreFocus();
  }

  /* --------------------------------------------------------------------------
     Render Topbar, Subbar, Question Card, Drawer & Results
     -------------------------------------------------------------------------- */
  function renderTopAndSubbar(activeQs, curIdx) {
    var metrics = CORE.computeLessonMetrics(lesson, state);
    var total = activeQs.length;
    var curQ = activeQs[curIdx];

    if (dom.lessonCodeTag) dom.lessonCodeTag.textContent = lesson.short_code;
    if (dom.lessonDesktopTitle) dom.lessonDesktopTitle.textContent = lesson.short_name;
    if (dom.stageCounter) {
      dom.stageCounter.textContent = state.view === "results"
        ? (lesson.short_code + " · Tổng kết")
        : (lesson.short_code + " · " + (curIdx + 1) + "/" + total);
    }
    if (dom.mapTriggerLabel) {
      dom.mapTriggerLabel.innerHTML =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>' +
        '<span class="map-word">Bản đồ </span><span>' + metrics.answeredCount + "/" + metrics.total + "</span>";
    }
    if (dom.progressFill) {
      var pct = metrics.total > 0 ? Math.round((metrics.answeredCount / metrics.total) * 100) : 0;
      dom.progressFill.style.width = pct + "%";
    }

    if (state.view === "results") {
      dom.stageSubbar.hidden = true;
      dom.drillBanner.hidden = true;
      return;
    }
    dom.stageSubbar.hidden = false;

    // Part pills (within current active deck)
    var mcqQs = activeQs.filter(function (q) { return q.part === "mcq"; });
    var tfQs = activeQs.filter(function (q) { return q.part === "tf"; });
    var pillsHtml = [];
    if (mcqQs.length > 0) {
      pillsHtml.push(
        '<button type="button" class="part-pill' + (curQ && curQ.part === "mcq" ? " is-active" : "") + '" data-jump-part="mcq">' +
          "Phần I · Trắc nghiệm (" + mcqQs.length + ")" +
        "</button>"
      );
    }
    if (tfQs.length > 0) {
      pillsHtml.push(
        '<button type="button" class="part-pill' + (curQ && curQ.part === "tf" ? " is-active" : "") + '" data-jump-part="tf">' +
          "Phần II · Đúng/Sai (" + tfQs.length + ")" +
        "</button>"
      );
    }
    dom.partPillsWrap.innerHTML = pillsHtml.join("");

    // Scope pills (Toàn bài / Cơ bản / Chuyên sâu) when lesson merges both
    if (dom.scopePillsWrap) {
      if (hasBasicAndDeep && !isDrillActive()) {
        dom.scopePillsWrap.hidden = false;
        dom.scopePillsWrap.innerHTML =
          '<button type="button" class="scope-pill' + (state.scope === "all" ? " is-active" : "") + '" data-set-scope="all">Toàn bài (' + allQuestions.length + ")</button>" +
          '<button type="button" class="scope-pill' + (state.scope === "basic" ? " is-active" : "") + '" data-set-scope="basic">Đề cương (' + basicCount + ")</button>" +
          '<button type="button" class="scope-pill' + (state.scope === "deep" ? " is-active" : "") + '" data-set-scope="deep">Chuyên sâu (' + deepCount + ")</button>";
      } else {
        dom.scopePillsWrap.hidden = true;
      }
    }

    // Mode switch
    dom.modeSwitchWrap.innerHTML =
      '<button type="button" class="btn-mode-opt' + (state.mode === "instant" ? " is-active" : "") + '" data-set-mode="instant">Phản hồi tức thì</button>' +
      '<button type="button" class="btn-mode-opt' + (state.mode === "exam" ? " is-active" : "") + '" data-set-mode="exam">Thi trọn bài</button>';

    if (dom.btnSubmitInline) {
      dom.btnSubmitInline.textContent = state.submitted ? "Bảng kết quả" : "Nộp bài";
    }

    if (isDrillActive()) {
      dom.drillBanner.hidden = false;
      dom.drillBannerText.textContent =
        "Vòng gỡ câu sai #" + state.drill.round + " · Còn " + state.drill.queue.length + " câu (đã gỡ " + state.drill.masteredTotal + "/" + state.drill.initialTotal + ")";
    } else {
      dom.drillBanner.hidden = true;
    }
  }

  function renderFiguresHtml(q) {
    if (!q.figs || !q.figs.length) return "";
    var out = [];
    for (var i = 0; i < q.figs.length; i++) {
      var f = q.figs[i];
      var w = f.width || 600;
      var h = f.height || 300;
      var lbl = (q.part === "mcq" ? "Phần I · Câu " : "Phần II · Câu ") + q.part_num;
      out.push(
        '<figure class="specimen-figure">' +
          '<button type="button" class="btn-zoom-image" data-zoom-src="' + CORE.escapeHtml(f.src) + '" data-zoom-label="' + CORE.escapeHtml(lbl) + '" data-natural-w="' + w + '" data-natural-h="' + h + '" aria-label="Phóng to hình minh họa">' +
            '<img src="' + CORE.escapeHtml(f.src) + '" width="' + w + '" height="' + h + '" alt="' + CORE.escapeHtml(lbl + " — Hình vẽ Vật lí") + '" loading="eager" />' +
            '<span class="zoom-caption">' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg>' +
              "<span>Chạm để phóng to hình gốc</span>" +
            "</span>" +
          "</button>" +
        "</figure>"
      );
    }
    return out.join("");
  }

  function renderSolutionBlock(q, ev) {
    var html = [];
    if (q.part === "mcq") {
      html.push(
        '<div class="verdict-banner ' + (ev.isCorrect ? "is-ok" : "is-bad") + '">' +
          "<span>" + (ev.isCorrect ? "✓ Chính xác! Bạn chọn " + ev.userAnswer : "✗ Chưa đúng — Đáp án đúng là " + ev.expectedAnswer + (ev.userAnswer ? " (bạn chọn " + ev.userAnswer + ")" : " (chưa chọn)")) + "</span>" +
          '<span class="verdict-score-pill">+' + CORE.formatViNumber(ev.points, 2) + " / 0,25 đ</span>" +
        "</div>"
      );
    } else {
      var cls = ev.subCorrect === 4 ? "is-ok" : ev.subCorrect === 0 ? "is-bad" : "is-partial";
      html.push(
        '<div class="verdict-banner ' + cls + '">' +
          "<span>Đúng " + ev.subCorrect + " / " + ev.subTotal + " mệnh đề" + (ev.subCorrect === 4 ? " — Trọn điểm!" : "") + "</span>" +
          '<span class="verdict-score-pill">+' + CORE.formatViNumber(ev.points, 2) + " / 1,00 đ</span>" +
        "</div>"
      );
    }

    html.push(
      '<section class="solution-card" aria-label="Lời giải chi tiết">' +
        '<div class="solution-head">' +
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>' +
          "<span>Lời giải chi tiết</span>" +
        "</div>" +
        '<div class="solution-body">' + CORE.formatParagraphsHtml(q.solution || "Đang cập nhật lời giải.") + "</div>" +
        (q.casio
          ? '<div class="casio-box"><div class="casio-head">Mẹo Casio fx&#8209;880BTG</div><div class="casio-text">' + CORE.formatInlineRichText(q.casio) + "</div></div>"
          : "") +
        (q.errata
          ? '<div class="errata-box"><strong>Lưu ý đề gốc PDF:</strong> ' + CORE.formatInlineRichText(q.errata) + "</div>"
          : "") +
      "</section>"
    );

    return html.join("");
  }

  function renderStageCard(activeQs, curIdx) {
    var q = activeQs[curIdx];
    if (!q) return;

    var ans = getActiveAnswer(q.uid);
    var graded = isActiveChecked(q.uid);
    var ev = CORE.evaluateQuestion(q, ans);
    var isFlagged = Boolean(state.flagged[q.uid]);
    var locked = graded;
    var isNewCard = lastRenderedUid !== q.uid;
    lastRenderedUid = q.uid;

    var partLabel = (q.part === "mcq" ? "Phần I · Câu " : "Phần II · Câu ") + q.part_num;
    var tagsHtml = (q.tags || []).slice(0, 2).map(function (t) {
      return '<span class="q-tag-chip">' + CORE.escapeHtml(t) + "</span>";
    }).join("");

    var bodyHtml = "";
    if (q.part === "mcq") {
      var optsHtml = ["A", "B", "C", "D"].map(function (k) {
        var isSel = ans === k;
        var isRightOpt = q.answer === k;
        var cls = "mcq-opt-btn";
        var mark = "";
        if (graded) {
          if (isRightOpt) { cls += " is-correct"; mark = "✓"; }
          else if (isSel) { cls += " is-wrong"; mark = "✗"; }
        } else if (isSel) {
          cls += " is-selected";
        }
        return (
          '<button type="button" class="' + cls + '" data-pick-mcq="' + k + '"' + (locked ? " disabled" : "") + ' aria-pressed="' + (isSel ? "true" : "false") + '">' +
            '<span class="mcq-opt-key">' + k + "</span>" +
            '<span class="mcq-opt-body">' + CORE.formatInlineRichText(q.options[k] || "") + "</span>" +
            (mark ? '<span class="mcq-opt-mark" aria-hidden="true">' + mark + "</span>" : "") +
          "</button>"
        );
      }).join("");
      bodyHtml = '<div class="mcq-options-list">' + optsHtml + "</div>";
    } else {
      var obj = ans && typeof ans === "object" ? ans : {};
      var tfRows = (q.statements || []).map(function (st) {
        var picked = typeof obj[st.key] === "boolean" ? obj[st.key] : null;
        var expected = Boolean(q.answer && q.answer[st.key]);
        var rowCls = "tf-row";
        var verdictHtml = "";
        if (graded) {
          var isMatch = picked !== null && picked === expected;
          rowCls += isMatch ? " is-right" : " is-wrong";
          verdictHtml = '<div class="tf-row-verdict ' + (isMatch ? "ok" : "bad") + '">' +
            (isMatch ? "✓ Đúng ý (" + (expected ? "Đúng" : "Sai") + ")" : "✗ Đáp án: " + (expected ? "Đúng" : "Sai") + (picked === null ? " (chưa chọn)" : "")) +
            "</div>";
        } else if (highlightMissingTf && picked === null) {
          rowCls += " is-missing";
        }

        function btnCls(val) {
          var c = "tf-toggle-btn";
          if (graded) {
            if (expected === val) c += " is-answer-true";
            else if (picked === val) c += " is-picked-wrong";
          } else if (picked === val) {
            c += " is-picked";
          }
          return c;
        }

        return (
          '<div class="' + rowCls + '">' +
            '<div class="tf-stmt-line">' +
              '<span class="tf-key-badge">' + CORE.escapeHtml(st.key) + ")</span>" +
              '<span class="tf-stmt-text">' + CORE.formatInlineRichText(st.text) + "</span>" +
            "</div>" +
            '<div class="tf-controls">' +
              '<button type="button" class="' + btnCls(true) + '" data-pick-tf-key="' + st.key + '" data-pick-tf-val="true"' + (locked ? " disabled" : "") + ' aria-pressed="' + (picked === true ? "true" : "false") + '">Đúng</button>' +
              '<button type="button" class="' + btnCls(false) + '" data-pick-tf-key="' + st.key + '" data-pick-tf-val="false"' + (locked ? " disabled" : "") + ' aria-pressed="' + (picked === false ? "true" : "false") + '">Sai</button>' +
            "</div>" +
            verdictHtml +
          "</div>"
        );
      }).join("");

      bodyHtml =
        '<p class="tf-scoring-note">Chọn Đúng hoặc Sai cho cả 4 ý · Barem lũy tiến: 1 ý = 0,10đ · 2 ý = 0,25đ · 3 ý = 0,50đ · 4 ý = 1,00đ</p>' +
        '<div class="tf-list">' + tfRows + "</div>";
    }

    dom.focusMain.innerHTML =
      '<article class="question-card' + (isNewCard ? " is-entering" : "") + '" data-q-uid="' + CORE.escapeHtml(q.uid) + '">' +
        '<div class="q-meta-bar">' +
          '<div class="q-meta-left">' +
            '<span class="q-part-badge">' + CORE.escapeHtml(partLabel) + "</span>" +
            '<span class="q-source-chip">' + CORE.escapeHtml(q.source_group || "") + " · Tr." + q.page + "</span>" +
            tagsHtml +
          "</div>" +
          '<button type="button" class="btn-flag' + (isFlagged ? " is-flagged" : "") + '" id="btn-flag-current" aria-pressed="' + (isFlagged ? "true" : "false") + '" aria-label="' + (isFlagged ? "Bỏ đánh dấu câu này" : "Đánh dấu câu này") + '">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="' + (isFlagged ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>' +
            '<span class="btn-flag-text">' + (isFlagged ? "Đã đánh dấu" : "Đánh dấu") + "</span>" +
          "</button>" +
        "</div>" +
        '<div class="q-stem">' + CORE.formatParagraphsHtml(q.stem) + "</div>" +
        renderFiguresHtml(q) +
        bodyHtml +
        (transientHint ? '<div class="transient-hint" role="alert">' + CORE.escapeHtml(transientHint) + "</div>" : "") +
        (graded ? renderSolutionBlock(q, ev) : "") +
      "</article>";

    CORE.typesetMath(dom.focusMain);

    // Update bottom reflex dock
    dom.btnPrev.disabled = curIdx <= 0;
    dom.btnNext.disabled = curIdx >= activeQs.length - 1;

    if (isDrillActive()) {
      if (!graded) {
        dom.btnPrimaryReflex.textContent = "Kiểm tra đáp án";
      } else if (curIdx < activeQs.length - 1) {
        dom.btnPrimaryReflex.textContent = "Xem lời giải ↓";
      } else {
        dom.btnPrimaryReflex.textContent = "Hoàn tất vòng gỡ";
      }
    } else if (state.submitted) {
      dom.btnPrimaryReflex.textContent = "Bảng kết quả";
    } else if (state.mode === "instant") {
      if (!graded) {
        dom.btnPrimaryReflex.textContent = "Kiểm tra đáp án";
      } else if (curIdx < activeQs.length - 1) {
        dom.btnPrimaryReflex.textContent = "Xem lời giải ↓";
      } else {
        dom.btnPrimaryReflex.textContent = "Nộp bài";
      }
    } else {
      dom.btnPrimaryReflex.textContent = curIdx < activeQs.length - 1 ? "Câu tiếp →" : "Nộp bài";
    }
  }

  function renderDrawer(activeQs, curIdx) {
    var metrics = CORE.computeLessonMetrics(lesson, state);
    dom.drawerTitle.textContent = "Bản đồ " + allQuestions.length + " câu · " + lesson.short_code;

    var curUid = activeQs[curIdx] ? activeQs[curIdx].uid : "";
    var mcqList = allQuestions.filter(function (q) { return q.part === "mcq"; });
    var tfList = allQuestions.filter(function (q) { return q.part === "tf"; });

    function buildSection(title, list) {
      if (!list.length) return "";
      var cells = list.map(function (q) {
        var ev = CORE.evaluateQuestion(q, state.answers[q.uid]);
        var isGraded = state.submitted || Boolean(state.checked[q.uid]);
        var cls = "drawer-cell";
        if (q.uid === curUid) cls += " is-current";
        else if (isGraded) cls += ev.isCorrect ? " is-right" : " is-wrong";
        else if (ev.answered) cls += " is-answered";
        else if (ev.partial) cls += " is-partial";
        if (state.flagged[q.uid]) cls += " is-flagged";
        return '<button type="button" class="' + cls + '" data-jump-uid="' + CORE.escapeHtml(q.uid) + '" aria-label="Tới câu ' + q.part_num + '">' + q.part_num + "</button>";
      }).join("");
      return '<h3 class="drawer-part-title">' + CORE.escapeHtml(title) + '</h3><div class="drawer-grid">' + cells + "</div>";
    }

    dom.drawerBody.innerHTML =
      buildSection("Phần I · Trắc nghiệm 4 lựa chọn (" + metrics.mcqAnswered + "/" + metrics.mcqTotal + ")", mcqList) +
      buildSection("Phần II · Trắc nghiệm Đúng/Sai (" + metrics.tfAnswered + "/" + metrics.tfTotal + ")", tfList);

    dom.btnSubmitDrawer.textContent = state.submitted ? "Xem bảng kết quả" : "Nộp bài & Xem tổng kết";
  }

  function renderResults() {
    var m = CORE.computeLessonMetrics(lesson, state);
    var filter = state.reviewFilter || "all";

    var filteredQs = allQuestions.filter(function (q) {
      var ev = CORE.evaluateQuestion(q, state.answers[q.uid]);
      if (filter === "wrong") return !ev.isCorrect;
      if (filter === "right") return ev.isCorrect;
      return true;
    });

    var visibleQs = filteredQs.slice(0, reviewVisibleLimit);
    var remaining = filteredQs.length - visibleQs.length;

    var listHtml = visibleQs.map(function (q) {
      var ev = CORE.evaluateQuestion(q, state.answers[q.uid]);
      var label = (q.part === "mcq" ? "Phần I · Câu " : "Phần II · Câu ") + q.part_num;
      var statusText = q.part === "mcq"
        ? (ev.isCorrect ? "✓ Đúng (" + ev.expectedAnswer + ")" : "✗ Sai — Đáp án " + ev.expectedAnswer + (ev.userAnswer ? " (chọn " + ev.userAnswer + ")" : " (bỏ trống)"))
        : ("Đúng " + ev.subCorrect + "/4 ý (+" + CORE.formatViNumber(ev.points, 2) + "đ)");
      return (
        '<article class="review-item ' + (ev.isCorrect ? "is-ok" : "is-bad") + '">' +
          '<div class="review-item-head">' +
            '<strong>' + CORE.escapeHtml(label) + " · " + CORE.escapeHtml(statusText) + "</strong>" +
            '<button type="button" class="review-jump-btn" data-review-jump="' + CORE.escapeHtml(q.uid) + '">Mở lại câu này</button>' +
          "</div>" +
          '<div class="q-stem" style="font-size:0.93rem;margin-bottom:8px;">' + CORE.formatParagraphsHtml(q.stem) + "</div>" +
          '<div class="solution-body" style="font-size:0.88rem;color:var(--ink-secondary);">' + CORE.formatParagraphsHtml(q.solution || "") + "</div>" +
          (q.casio ? '<div class="casio-box"><div class="casio-head">Mẹo Casio fx&#8209;880BTG</div><div class="casio-text">' + CORE.formatInlineRichText(q.casio) + "</div></div>" : "") +
        "</article>"
      );
    }).join("");

    dom.resultsContainer.innerHTML =
      '<section class="results-hero">' +
        '<div class="results-score-row">' +
          '<div>' +
            '<div class="overall-stat-label">' + CORE.escapeHtml(lesson.title_full) + "</div>" +
            '<div class="results-big-score">' + CORE.formatViNumber(m.score10, 2) + " / 10 điểm</div>" +
          "</div>" +
          '<div class="results-score-sub">Điểm thô barem: ' + CORE.formatViNumber(m.rawPoints, 2) + " / " + CORE.formatViNumber(m.maxRawPoints, 2) + " đ</div>" +
        "</div>" +
        '<div class="results-grid-stats">' +
          '<div class="res-stat-box"><div class="res-stat-label">Đúng trọn vẹn</div><div class="res-stat-val">' + m.correctTotal + " / " + m.total + "</div></div>" +
          '<div class="res-stat-box"><div class="res-stat-label">Phần I (ABCD)</div><div class="res-stat-val">' + m.mcqCorrect + " / " + m.mcqTotal + "</div></div>" +
          '<div class="res-stat-box"><div class="res-stat-label">Phần II (Ý Đ/S)</div><div class="res-stat-val">' + m.tfSubCorrect + " / " + m.tfSubTotal + "</div></div>" +
          '<div class="res-stat-box"><div class="res-stat-label">Cần ôn lại</div><div class="res-stat-val">' + m.wrongUids.length + " câu</div></div>" +
        "</div>" +
        '<div class="results-actions">' +
          (m.wrongUids.length > 0
            ? '<button type="button" class="btn-res-primary" id="btn-start-wrong-drill">Luyện riêng ' + m.wrongUids.length + " câu sai</button>"
            : "") +
          '<button type="button" class="btn-res-secondary" id="btn-back-to-stage">Xem lại từng câu</button>' +
          '<button type="button" class="btn-res-secondary" id="btn-reset-from-results">Làm lại từ đầu</button>' +
          '<a class="btn-res-secondary" href="./index.html">← Chọn bài khác</a>' +
        "</div>" +
      "</section>" +
      '<div class="review-toolbar">' +
        '<h2 class="review-heading">Chi tiết bài làm (' + filteredQs.length + " câu)</h2>" +
        '<div class="review-filters">' +
          '<button type="button" class="btn-rev-filter' + (filter === "all" ? " is-active" : "") + '" data-rev-filter="all">Tất cả (' + m.total + ")</button>" +
          '<button type="button" class="btn-rev-filter' + (filter === "wrong" ? " is-active" : "") + '" data-rev-filter="wrong">Sai / Chưa trọn (' + m.wrongUids.length + ")</button>" +
          '<button type="button" class="btn-rev-filter' + (filter === "right" ? " is-active" : "") + '" data-rev-filter="right">Đúng (' + m.rightUids.length + ")</button>" +
        "</div>" +
      "</div>" +
      '<div class="review-list">' + (listHtml || '<p class="plates-note">Không có câu nào trong bộ lọc này.</p>') + "</div>" +
      (remaining > 0 ? '<button type="button" class="btn-load-more-review" id="btn-load-more-review">Xem thêm ' + Math.min(30, remaining) + " câu nữa (còn " + remaining + ")</button>" : "");

    CORE.typesetMath(dom.resultsContainer);
  }

  function render() {
    syncThemeBtn();
    var activeQs = getActiveQuestions();
    var curIdx = getCurrentIndex(activeQs);
    renderTopAndSubbar(activeQs, curIdx);

    if (state.view === "results") {
      dom.focusMain.hidden = true;
      dom.reflexDock.hidden = true;
      dom.resultsContainer.hidden = false;
      renderResults();
    } else {
      dom.resultsContainer.hidden = true;
      dom.focusMain.hidden = false;
      dom.reflexDock.hidden = false;
      renderStageCard(activeQs, curIdx);
    }
  }

  /* --------------------------------------------------------------------------
     Actions: Navigate, Check, Submit, Wrong-Drill, Reset
     -------------------------------------------------------------------------- */
  function goStep(delta) {
    var activeQs = getActiveQuestions();
    var curIdx = getCurrentIndex(activeQs);
    var nextIdx = curIdx + delta;
    if (nextIdx < 0 || nextIdx >= activeQs.length) return;
    transientHint = "";
    highlightMissingTf = false;
    if (isDrillActive()) state.drill.idx = nextIdx;
    else state.currentUid = activeQs[nextIdx].uid;
    persist();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function jumpToUid(uid) {
    if (!questionMap[uid]) return;
    state.drill = null;
    state.view = "stage";
    // Ensure scope includes target question
    var q = questionMap[uid];
    if ((state.scope === "basic" && q._isDeep) || (state.scope === "deep" && !q._isDeep)) {
      state.scope = "all";
    }
    state.currentUid = uid;
    transientHint = "";
    highlightMissingTf = false;
    persist();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startWrongDrill(uids) {
    if (!uids || !uids.length) {
      CORE.showToast("Tuyệt vời! Hiện không có câu sai nào để luyện.");
      return;
    }
    state.view = "stage";
    state.drill = {
      round: 1,
      queue: uids.slice(),
      idx: 0,
      answers: {},
      checked: {},
      masteredTotal: 0,
      initialTotal: uids.length
    };
    transientHint = "";
    highlightMissingTf = false;
    persist();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function finishDrillRound() {
    if (!isDrillActive()) return;
    var stillWrong = [];
    var newlyMastered = 0;
    state.drill.queue.forEach(function (uid) {
      var q = questionMap[uid];
      var ev = CORE.evaluateQuestion(q, state.drill.answers[uid]);
      if (ev.isCorrect) {
        newlyMastered++;
        // Sync mastered answer back into main state if desired
        state.answers[uid] = state.drill.answers[uid];
        state.checked[uid] = true;
      } else {
        stillWrong.push(uid);
      }
    });

    if (stillWrong.length === 0) {
      state.drill = null;
      if (state.submitted) state.view = "results";
      persist();
      CORE.showToast("Xuất sắc! Bạn đã gỡ sạch toàn bộ câu sai.");
      render();
      return;
    }

    state.drill.round += 1;
    state.drill.masteredTotal += newlyMastered;
    state.drill.queue = stillWrong;
    state.drill.idx = 0;
    state.drill.answers = {};
    state.drill.checked = {};
    persist();
    CORE.showToast("Vòng mới: còn " + stillWrong.length + " câu cần gỡ tiếp!");
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function requestSubmit() {
    if (state.submitted) {
      state.drill = null;
      state.view = "results";
      persist();
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    var m = CORE.computeLessonMetrics(lesson, state);
    var unanswered = m.total - m.answeredCount;
    var msg = unanswered > 0
      ? "Bạn đã trả lời trọn vẹn " + m.answeredCount + "/" + m.total + " câu (còn " + unanswered + " câu chưa xong). Nộp bài để chấm điểm toàn bài theo barem chuẩn và mở toàn bộ lời giải?"
      : "Bạn đã hoàn thành đủ " + m.total + "/" + m.total + " câu. Nộp bài để xem bảng điểm và lời giải chi tiết?";
    openDialog("Nộp bài " + lesson.short_code, msg, "Nộp bài ngay", function () {
      state.submitted = true;
      state.drill = null;
      state.view = "results";
      persist();
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function requestReset() {
    openDialog(
      "Làm mới " + lesson.short_code + " từ đầu?",
      "Toàn bộ đáp án đã chọn, đánh dấu và bảng kết quả của riêng bài này sẽ được xóa để bạn luyện lại từ đầu.",
      "Xóa & Làm lại",
      function () {
        state = CORE.clearLessonState(lesson);
        transientHint = "";
        highlightMissingTf = false;
        render();
        CORE.showToast("Đã làm mới bài " + lesson.short_code + "!");
      }
    );
  }

  function handlePrimaryReflex() {
    var activeQs = getActiveQuestions();
    var curIdx = getCurrentIndex(activeQs);
    var q = activeQs[curIdx];
    if (!q) return;

    if (!isDrillActive() && state.submitted) {
      state.view = "results";
      persist();
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    var graded = isActiveChecked(q.uid);
    if (isDrillActive() || state.mode === "instant") {
      if (!graded) {
        var ans = getActiveAnswer(q.uid);
        if (!CORE.isQuestionAnswered(q, ans)) {
          if (q.part === "tf") {
            highlightMissingTf = true;
            var picked = CORE.countTfPicked(q, ans);
            transientHint = "Bạn mới chọn " + picked + "/4 ý — hãy chọn đủ cả 4 ý a, b, c, d trước khi kiểm tra!";
          } else {
            transientHint = "Hãy chọn một phương án A, B, C hoặc D trước khi kiểm tra đáp án!";
          }
          render();
          return;
        }
        transientHint = "";
        highlightMissingTf = false;
        setActiveChecked(q.uid);
        persist();
        render();
        return;
      }
      if (curIdx < activeQs.length - 1) {
        var solEl = dom.focusMain.querySelector(".solution-card");
        if (solEl) {
          var rect = solEl.getBoundingClientRect();
          if (rect.top > window.innerHeight * 0.65 || rect.bottom > window.innerHeight - 60) {
            solEl.scrollIntoView({ behavior: "smooth", block: "start" });
            return;
          }
        }
        goStep(1);
      } else if (isDrillActive()) {
        finishDrillRound();
      } else {
        requestSubmit();
      }
    } else {
      if (curIdx < activeQs.length - 1) goStep(1);
      else requestSubmit();
    }
  }

  /* --------------------------------------------------------------------------
     Event Listeners
     -------------------------------------------------------------------------- */
  function bindEvents() {
    if (dom.btnThemeTop) {
      dom.btnThemeTop.addEventListener("click", function () {
        CORE.toggleTheme();
        syncThemeBtn();
      });
    }

    if (dom.btnShareTop) {
      dom.btnShareTop.addEventListener("click", function () {
        CORE.shareLink({
          url: "./" + lesson.slug,
          title: lesson.title_full + " — Vật lí 11 Cuối kì I",
          text: "Cùng luyện " + lesson.title_full + " (" + allQuestions.length + " câu MCQ & Đúng/Sai):"
        });
      });
    }

    if (dom.btnMapTrigger) {
      dom.btnMapTrigger.addEventListener("click", function () {
        captureFocus();
        var activeQs = getActiveQuestions();
        renderDrawer(activeQs, getCurrentIndex(activeQs));
        dom.drawerBackdrop.hidden = false;
        syncScrollLock();
        dom.btnCloseDrawer.focus();
      });
    }

    if (dom.btnCloseDrawer) {
      dom.btnCloseDrawer.addEventListener("click", function () {
        dom.drawerBackdrop.hidden = true;
        restoreFocus();
      });
    }

    if (dom.drawerBackdrop) {
      dom.drawerBackdrop.addEventListener("click", function (ev) {
        if (ev.target === dom.drawerBackdrop) {
          dom.drawerBackdrop.hidden = true;
          restoreFocus();
        }
        var cell = ev.target.closest("[data-jump-uid]");
        if (cell) {
          dom.drawerBackdrop.hidden = true;
          restoreFocus();
          jumpToUid(cell.getAttribute("data-jump-uid"));
        }
      });
    }

    if (dom.btnSubmitDrawer) {
      dom.btnSubmitDrawer.addEventListener("click", function () {
        dom.drawerBackdrop.hidden = true;
        restoreFocus();
        requestSubmit();
      });
    }

    if (dom.btnResetDrawer) {
      dom.btnResetDrawer.addEventListener("click", function () {
        dom.drawerBackdrop.hidden = true;
        restoreFocus();
        requestReset();
      });
    }

    if (dom.btnSubmitInline) dom.btnSubmitInline.addEventListener("click", requestSubmit);
    if (dom.btnPrev) dom.btnPrev.addEventListener("click", function () { goStep(-1); });
    if (dom.btnNext) dom.btnNext.addEventListener("click", function () { goStep(1); });
    if (dom.btnPrimaryReflex) dom.btnPrimaryReflex.addEventListener("click", handlePrimaryReflex);

    if (dom.btnExitDrill) {
      dom.btnExitDrill.addEventListener("click", function () {
        state.drill = null;
        persist();
        render();
      });
    }

    if (dom.btnDialogCancel) dom.btnDialogCancel.addEventListener("click", closeDialog);
    if (dom.btnDialogConfirm) {
      dom.btnDialogConfirm.addEventListener("click", function () {
        var cb = activeDialogConfirm;
        closeDialog();
        if (cb) cb();
      });
    }
    if (dom.dialogBackdrop) {
      dom.dialogBackdrop.addEventListener("click", function (ev) {
        if (ev.target === dom.dialogBackdrop) closeDialog();
      });
    }

    if (dom.btnCloseLightbox) dom.btnCloseLightbox.addEventListener("click", closeLightbox);
    if (dom.lightboxBackdrop) {
      dom.lightboxBackdrop.addEventListener("click", function (ev) {
        if (ev.target === dom.lightboxBackdrop) closeLightbox();
        var zBtn = ev.target.closest("[data-lightbox-zoom]");
        if (zBtn) applyLightboxZoom(zBtn.getAttribute("data-lightbox-zoom"));
      });
    }

    // Delegated clicks inside stage, subbar, and results
    document.addEventListener("click", function (ev) {
      var zoomBtn = ev.target.closest("[data-zoom-src]");
      if (zoomBtn) {
        openLightbox(
          zoomBtn.getAttribute("data-zoom-src"),
          zoomBtn.getAttribute("data-zoom-label"),
          zoomBtn.getAttribute("data-natural-w"),
          zoomBtn.getAttribute("data-natural-h")
        );
        return;
      }

      var partBtn = ev.target.closest("[data-jump-part]");
      if (partBtn) {
        var targetPart = partBtn.getAttribute("data-jump-part");
        var activeQs = getActiveQuestions();
        for (var i = 0; i < activeQs.length; i++) {
          if (activeQs[i].part === targetPart) {
            if (isDrillActive()) state.drill.idx = i;
            else state.currentUid = activeQs[i].uid;
            transientHint = "";
            highlightMissingTf = false;
            persist();
            render();
            return;
          }
        }
        return;
      }

      var scopeBtn = ev.target.closest("[data-set-scope]");
      if (scopeBtn) {
        state.scope = scopeBtn.getAttribute("data-set-scope");
        var scoped = getActiveQuestions();
        if (scoped.length) state.currentUid = scoped[0].uid;
        transientHint = "";
        highlightMissingTf = false;
        persist();
        render();
        return;
      }

      var modeBtn = ev.target.closest("[data-set-mode]");
      if (modeBtn) {
        state.mode = modeBtn.getAttribute("data-set-mode") === "exam" ? "exam" : "instant";
        transientHint = "";
        persist();
        render();
        return;
      }

      var flagBtn = ev.target.closest("#btn-flag-current");
      if (flagBtn) {
        var aqs = getActiveQuestions();
        var cq = aqs[getCurrentIndex(aqs)];
        if (cq) {
          if (state.flagged[cq.uid]) delete state.flagged[cq.uid];
          else state.flagged[cq.uid] = true;
          persist();
          render();
        }
        return;
      }

      var mcqBtn = ev.target.closest("[data-pick-mcq]");
      if (mcqBtn && !mcqBtn.disabled) {
        var aqs2 = getActiveQuestions();
        var cq2 = aqs2[getCurrentIndex(aqs2)];
        if (cq2) {
          setActiveAnswer(cq2.uid, mcqBtn.getAttribute("data-pick-mcq"));
          transientHint = "";
          persist();
          render();
        }
        return;
      }

      var tfBtn = ev.target.closest("[data-pick-tf-key]");
      if (tfBtn && !tfBtn.disabled) {
        var aqs3 = getActiveQuestions();
        var cq3 = aqs3[getCurrentIndex(aqs3)];
        if (cq3) {
          var prev = getActiveAnswer(cq3.uid);
          var nextObj = prev && typeof prev === "object" ? Object.assign({}, prev) : {};
          nextObj[tfBtn.getAttribute("data-pick-tf-key")] = tfBtn.getAttribute("data-pick-tf-val") === "true";
          setActiveAnswer(cq3.uid, nextObj);
          transientHint = "";
          highlightMissingTf = false;
          persist();
          render();
        }
        return;
      }

      var revFilter = ev.target.closest("[data-rev-filter]");
      if (revFilter) {
        state.reviewFilter = revFilter.getAttribute("data-rev-filter");
        reviewVisibleLimit = 25;
        persist();
        render();
        return;
      }

      if (ev.target.closest("#btn-load-more-review")) {
        reviewVisibleLimit += 30;
        renderResults();
        return;
      }

      var revJump = ev.target.closest("[data-review-jump]");
      if (revJump) {
        jumpToUid(revJump.getAttribute("data-review-jump"));
        return;
      }

      if (ev.target.closest("#btn-start-wrong-drill")) {
        var m = CORE.computeLessonMetrics(lesson, state);
        startWrongDrill(m.wrongUids);
        return;
      }

      if (ev.target.closest("#btn-back-to-stage")) {
        state.view = "stage";
        persist();
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (ev.target.closest("#btn-reset-from-results")) {
        requestReset();
      }
    });

    // Keyboard shortcuts (Desktop): 1-4 / A-D, Left/Right, Enter, Esc
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        if (!dom.lightboxBackdrop.hidden) { closeLightbox(); return; }
        if (!dom.dialogBackdrop.hidden) { closeDialog(); return; }
        if (!dom.drawerBackdrop.hidden) { dom.drawerBackdrop.hidden = true; restoreFocus(); return; }
      }
      if (anyOverlayOpen() || state.view === "results") return;
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select") return;

      if (ev.key === "ArrowLeft") { ev.preventDefault(); goStep(-1); return; }
      if (ev.key === "ArrowRight") { ev.preventDefault(); goStep(1); return; }
      if (ev.key === "Enter") {
        var interactive = ev.target && ev.target.closest ? ev.target.closest("button, a") : null;
        if (interactive && interactive.id !== "btn-primary-reflex") return;
        ev.preventDefault();
        handlePrimaryReflex();
        return;
      }

      var k = ev.key.toUpperCase();
      var mapKey = { "1": "A", "2": "B", "3": "C", "4": "D", A: "A", B: "B", C: "C", D: "D" }[k];
      if (mapKey) {
        var aqs = getActiveQuestions();
        var cq = aqs[getCurrentIndex(aqs)];
        if (cq && cq.part === "mcq" && !isActiveChecked(cq.uid)) {
          setActiveAnswer(cq.uid, mapKey);
          transientHint = "";
          persist();
          render();
        }
      }
    });
  }

  // Handle URL query params (?view=results, ?retry=wrong)
  function applyInitialParams() {
    try {
      var params = new URLSearchParams(window.location.search);
      var hadParam = false;
      if (params.get("view") === "results" && state.submitted) {
        state.view = "results";
        hadParam = true;
      } else if (params.get("retry") === "wrong") {
        hadParam = true;
        if (!isDrillActive()) {
          var m = CORE.computeLessonMetrics(lesson, state);
          var targetWrong = state.submitted ? m.wrongUids : m.checkedWrongUids;
          if (targetWrong.length > 0) {
            try { window.history.replaceState(null, "", window.location.pathname); } catch (_h1) {}
            startWrongDrill(targetWrong);
            return;
          }
        }
      }
      if (hadParam) {
        try { window.history.replaceState(null, "", window.location.pathname); } catch (_h2) {}
      }
    } catch (_e) {}
    render();
  }

  bindEvents();
  applyInitialParams();
})();
