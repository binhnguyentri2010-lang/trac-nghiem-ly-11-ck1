/* ==========================================================================
   WAVE ATELIER — LOBBY CONTROLLER (index.html)
   5 Independent Physics Lessons (Bài 8, 9, 11, 12, 13)
   ========================================================================== */
(function () {
  "use strict";

  var CORE = window.WAVE_CORE;

  function syncThemeBtn() {
    var btn = document.getElementById("btn-theme-lobby");
    if (!btn || !CORE) return;
    var t = CORE.getTheme();
    btn.innerHTML = CORE.themeIconSvg(t) + "<span>" + (t === "dark" ? "Sáng" : "Tối") + "</span>";
    btn.setAttribute("aria-label", t === "dark" ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối");
  }

  function renderLobby() {
    if (!CORE) return;
    syncThemeBtn();
    var data = CORE.getData();
    var lessons = data.lessons || [];
    var grid = document.getElementById("specimen-plates-grid");
    var ledgerList = document.getElementById("independent-ledger-list");
    var ledgerCaption = document.getElementById("overall-stat-caption");
    var notesEl = document.getElementById("plates-note");
    if (!grid) return;

    var completedLessons = 0;
    var startedLessons = 0;
    var cardsHtml = [];
    var ledgerRowsHtml = [];
    var noteParts = [];

    for (var i = 0; i < lessons.length; i++) {
      var lesson = lessons[i];
      var state = CORE.loadLessonState(lesson);
      var m = CORE.computeLessonMetrics(lesson, state);

      if (state.submitted) completedLessons++;
      if (m.touchedCount > 0 || state.submitted) startedLessons++;

      var pct = m.total > 0 ? Math.round((m.answeredCount / m.total) * 100) : 0;
      var statusLeft = "Chưa bắt đầu";
      var statusRight = "0 / " + m.total + " câu";
      var ledgerStatus = "0 / " + m.total + " câu";
      var primaryLabel = "Bắt đầu " + lesson.short_code;
      var primaryHref = "./" + lesson.slug;

      if (state.submitted) {
        statusLeft = "Đã nộp · " + CORE.formatViNumber(m.score10, 2) + "/10 đ (" + m.correctTotal + "/" + m.total + " câu)";
        statusRight = m.tfSubCorrect + "/" + m.tfSubTotal + " ý Đ/S";
        ledgerStatus = CORE.formatViNumber(m.score10, 2) + "/10 đ";
        primaryLabel = m.wrongUids.length === 0 ? "Xem lại bài (100%)" : "Mở lại " + lesson.short_code;
      } else if (m.answeredCount > 0) {
        statusLeft = state.drill ? "Đang luyện câu sai" : "Đang làm dở";
        statusRight = m.answeredCount + " / " + m.total + " câu";
        ledgerStatus = "Đã làm " + m.answeredCount + "/" + m.total;
        primaryLabel = "Làm tiếp (" + m.answeredCount + "/" + m.total + ")";
      } else if (m.partialCount > 0) {
        statusLeft = "Đang chọn dở Đ/S";
        statusRight = m.partialCount + " câu chọn dở";
        ledgerStatus = "Chọn dở " + m.partialCount + " câu";
        primaryLabel = "Làm tiếp " + lesson.short_code;
      }

      noteParts.push(lesson.short_code + " (" + m.total + " câu)");

      ledgerRowsHtml.push(
        '<a class="ledger-lesson-row" href="' + CORE.escapeHtml(primaryHref) + '">' +
          '<span class="ledger-lesson-name">' + CORE.escapeHtml(lesson.short_code) + " · " + CORE.escapeHtml(lesson.short_name) + "</span>" +
          '<span class="ledger-lesson-right">' +
            '<span class="ledger-lesson-val' + (state.submitted ? " is-done" : m.touchedCount > 0 ? " is-active" : "") + '">' +
              CORE.escapeHtml(ledgerStatus) +
            "</span>" +
            '<span class="ledger-chevron" aria-hidden="true">›</span>' +
          "</span>" +
        "</a>"
      );

      var secondaryButtons = [];
      if (state.submitted) {
        secondaryButtons.push(
          '<a class="btn-results-plate" href="./' + CORE.escapeHtml(lesson.slug) + '?view=results">Bảng kết quả</a>'
        );
        if (m.wrongUids.length > 0) {
          secondaryButtons.push(
            '<a class="btn-retry-plate" href="./' + CORE.escapeHtml(lesson.slug) + '?retry=wrong">Luyện riêng ' + m.wrongUids.length + " câu sai</a>"
          );
        }
      } else if (m.checkedWrongUids.length > 0) {
        secondaryButtons.push(
          '<a class="btn-retry-plate" href="./' + CORE.escapeHtml(lesson.slug) + '?retry=wrong">Luyện ' + m.checkedWrongUids.length + " câu vừa sai</a>"
        );
      }

      cardsHtml.push(
        '<article class="specimen-plate" data-lesson-card="' + CORE.escapeHtml(lesson.id) + '">' +
          '<div class="plate-top-group">' +
            '<div class="plate-header">' +
              '<span class="plate-badge">' + CORE.escapeHtml(lesson.short_code.toUpperCase()) + "</span>" +
              '<span class="plate-count-pill">' + m.total + " câu độc lập</span>" +
            "</div>" +
            '<div class="plate-illustration">' + CORE.getPhysicsSvg(lesson.id) + "</div>" +
            '<h2 class="plate-title">' + CORE.escapeHtml(lesson.title_full) + "</h2>" +
            '<p class="plate-desc">' + CORE.escapeHtml(lesson.subtitle || "") + "</p>" +
            '<div class="plate-parts-breakdown">' +
              '<span class="part-chip">Phần I: ' + m.mcqTotal + " câu ABCD</span>" +
              '<span class="part-chip">Phần II: ' + m.tfTotal + " câu Đ/S (" + m.tfSubTotal + " ý)</span>" +
            "</div>" +
          "</div>" +
          '<div class="plate-bottom-group">' +
            '<div class="plate-progress-box">' +
              '<div class="plate-progress-meta">' +
                "<span>" + CORE.escapeHtml(statusLeft) + "</span>" +
                '<span class="plate-progress-right">' + CORE.escapeHtml(statusRight) + "</span>" +
              "</div>" +
              '<div class="plate-vein-bar"><div class="plate-vein-fill" style="width:' + pct + '%"></div></div>' +
            "</div>" +
            '<div class="plate-actions">' +
              '<div class="plate-primary-row">' +
                '<a class="btn-open-plate" href="' + CORE.escapeHtml(primaryHref) + '">' + CORE.escapeHtml(primaryLabel) + "</a>" +
                '<button type="button" class="btn-share-plate" data-share-lesson="' + CORE.escapeHtml(lesson.slug) + '" data-share-title="' + CORE.escapeHtml(lesson.title_full + " — Vật lí 11 Cuối kì I") + '" aria-label="Chia sẻ ' + CORE.escapeHtml(lesson.title_full) + '">' +
                  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/></svg>' +
                  "<span>Chia sẻ</span>" +
                "</button>" +
              "</div>" +
              (secondaryButtons.length > 0 ? '<div class="plate-secondary-row">' + secondaryButtons.join("") + "</div>" : "") +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }

    grid.innerHTML = cardsHtml.join("");
    if (ledgerList) ledgerList.innerHTML = ledgerRowsHtml.join("");
    if (notesEl) notesEl.textContent = noteParts.join(" · ");
    if (ledgerCaption) {
      if (startedLessons === 0) {
        ledgerCaption.textContent = "Mỗi bài lưu tiến độ và chấm điểm (thang Đ/S lũy tiến 0,1–0,25–0,5–1,0) độc lập ngay trên máy.";
      } else {
        ledgerCaption.textContent = "Đã mở " + startedLessons + "/" + lessons.length + " bài · Hoàn tất nộp " + completedLessons + "/" + lessons.length + " bài.";
      }
    }
  }

  function bindLobbyEvents() {
    var themeBtn = document.getElementById("btn-theme-lobby");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        CORE.toggleTheme();
        syncThemeBtn();
      });
    }

    var shareMainBtn = document.getElementById("btn-share-lobby");
    if (shareMainBtn) {
      shareMainBtn.addEventListener("click", function () {
        CORE.shareLink({
          url: "./index.html",
          title: "WAVE ATELIER — Ôn tập Vật lí 11 Cuối kì I",
          text: "Bộ 550 câu Trắc nghiệm & Đúng/Sai Vật lí 11 Cuối kì I (5 Bài độc lập, có lời giải chi tiết + mẹo Casio fx-880BTG):"
        });
      });
    }

    document.addEventListener("click", function (ev) {
      var shareBtn = ev.target.closest("[data-share-lesson]");
      if (shareBtn) {
        ev.preventDefault();
        CORE.shareLink({
          url: "./" + shareBtn.getAttribute("data-share-lesson"),
          title: shareBtn.getAttribute("data-share-title"),
          text: "Cùng luyện đề " + shareBtn.getAttribute("data-share-title")
        });
      }
    });

    window.addEventListener("pageshow", renderLobby);
    window.addEventListener("storage", renderLobby);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      renderLobby();
      bindLobbyEvents();
    });
  } else {
    renderLobby();
    bindLobbyEvents();
  }
})();
