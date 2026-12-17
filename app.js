/**
 * ============================================================================
 * ACS Course Catalog & Classroom Application Logic
 * ============================================================================
 */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    CUSTOM_COURSES: "acs_custom_courses_v1",
    CUSTOM_VIDEOS: "acs_custom_videos_v1",
    COMPLETED_VIDEOS: "acs_completed_videos_v1"
  };

  // Application State
  const state = {
    courses: [],
    completedVideoIds: new Set(),
    expandedCourseIds: new Set(),
    activeNav: "home", // "home" | "shop" | "teachers" | "enroll"
    activeClassroom: null, // { courseId: string, videoIndex: number } | null
    filters: {
      search: "",
      batch: "All courses",
      exam: "Any exam",
      subject: "All",
      sort: "recommended"
    },
    modalTab: "add-video" // "add-video" | "create-course"
  };

  // DOM References
  const els = {
    brandHomeLink: document.getElementById("brandHomeLink"),
    navLinks: document.querySelectorAll(".nav-link, .mobile-nav-link"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    mobileNavDrawer: document.getElementById("mobileNavDrawer"),
    openAddModalBtn: document.getElementById("openAddModalBtn"),

    // Views
    catalogView: document.getElementById("catalogView"),
    classroomView: document.getElementById("classroomView"),
    shopView: document.getElementById("shopView"),
    teachersView: document.getElementById("teachersView"),
    enrollView: document.getElementById("enrollView"),

    // Catalog elements
    heroStats: document.getElementById("heroStats"),
    searchInput: document.getElementById("searchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    searchKbdHint: document.getElementById("searchKbdHint"),
    sortSelect: document.getElementById("sortSelect"),
    batchChips: document.getElementById("batchChips"),
    filterSidebar: document.getElementById("filterSidebar"),
    mobileFilterToggle: document.getElementById("mobileFilterToggle"),
    closeSidebarBtn: document.getElementById("closeSidebarBtn"),
    examFilterList: document.getElementById("examFilterList"),
    subjectFilterList: document.getElementById("subjectFilterList"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    resultsCount: document.getElementById("resultsCount"),
    activeFiltersSummary: document.getElementById("activeFiltersSummary"),
    courseGrid: document.getElementById("courseGrid"),
    emptyCatalogState: document.getElementById("emptyCatalogState"),
    emptyResetBtn: document.getElementById("emptyResetBtn"),

    // Classroom elements
    backToCatalogBtn: document.getElementById("backToCatalogBtn"),
    classroomBatchBadge: document.getElementById("classroomBatchBadge"),
    classroomSubjectBadge: document.getElementById("classroomSubjectBadge"),
    classroomCourseName: document.getElementById("classroomCourseName"),
    classroomAddVideoBtn: document.getElementById("classroomAddVideoBtn"),
    youtubeIframe: document.getElementById("youtubeIframe"),
    playerFallback: document.getElementById("playerFallback"),
    playerFallbackMsg: document.getElementById("playerFallbackMsg"),
    classroomClassNumber: document.getElementById("classroomClassNumber"),
    classroomDuration: document.getElementById("classroomDuration"),
    watchOnYoutubeLink: document.getElementById("watchOnYoutubeLink"),
    classroomVideoTitle: document.getElementById("classroomVideoTitle"),
    classroomTeacherLine: document.getElementById("classroomTeacherLine"),
    classroomCourseDesc: document.getElementById("classroomCourseDesc"),
    markCompleteBtn: document.getElementById("markCompleteBtn"),
    markCompleteText: document.getElementById("markCompleteText"),
    prevVideoBtn: document.getElementById("prevVideoBtn"),
    nextVideoBtn: document.getElementById("nextVideoBtn"),
    playlistProgressText: document.getElementById("playlistProgressText"),
    playlistPercentBadge: document.getElementById("playlistPercentBadge"),
    playlistProgressBar: document.getElementById("playlistProgressBar"),
    playlistItems: document.getElementById("playlistItems"),

    // Secondary views
    shopGrid: document.getElementById("shopGrid"),
    teachersGrid: document.getElementById("teachersGrid"),

    // Modal
    addModalBackdrop: document.getElementById("addModalBackdrop"),
    closeAddModalBtn: document.getElementById("closeAddModalBtn"),
    tabBtnAddVideo: document.getElementById("tabBtnAddVideo"),
    tabBtnCreateCourse: document.getElementById("tabBtnCreateCourse"),
    addVideoForm: document.getElementById("addVideoForm"),
    createCourseForm: document.getElementById("createCourseForm"),
    videoCourseSelect: document.getElementById("videoCourseSelect"),
    videoTitleInput: document.getElementById("videoTitleInput"),
    videoUrlInput: document.getElementById("videoUrlInput"),
    videoUrlHint: document.getElementById("videoUrlHint"),
    videoDurationInput: document.getElementById("videoDurationInput"),
    addVideoError: document.getElementById("addVideoError"),
    cancelAddVideoBtn: document.getElementById("cancelAddVideoBtn"),
    courseTitleInput: document.getElementById("courseTitleInput"),
    courseBatchInput: document.getElementById("courseBatchInput"),
    courseExamSelect: document.getElementById("courseExamSelect"),
    courseSubjectInput: document.getElementById("courseSubjectInput"),
    courseTeacherInput: document.getElementById("courseTeacherInput"),
    createCourseError: document.getElementById("createCourseError"),
    cancelCreateCourseBtn: document.getElementById("cancelCreateCourseBtn"),

    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  /* ==========================================================================
     Utilities
     ========================================================================== */

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeStorageGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeStorageSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota or private mode failures
    }
  }

  function slugify(text) {
    return String(text)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "item";
  }

  function getInitials(name) {
    const parts = String(name || "A")
      .replace(/&/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) return "A";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function formatNumber(num) {
    return Number(num || 0).toLocaleString("en-US");
  }

  /**
   * Parses YouTube watch, share (youtu.be), shorts, live, embed URLs or raw 11-char IDs.
   * Returns { id, embedUrl, watchUrl } or null if invalid.
   */
  function parseYouTubeUrl(input) {
    const raw = String(input || "").trim();
    if (!raw) return null;

    const idPattern = /^[a-zA-Z0-9_-]{11}$/;
    let videoId = null;

    if (idPattern.test(raw)) {
      videoId = raw;
    } else {
      try {
        const normalized = /^https?:\/\//i.test(raw) ? raw : "https://" + raw;
        const parsed = new URL(normalized);
        const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();

        if (host === "youtu.be") {
          const seg = parsed.pathname.split("/").filter(Boolean)[0];
          if (seg && idPattern.test(seg)) videoId = seg;
        } else if (
          host === "youtube.com" ||
          host === "m.youtube.com" ||
          host === "music.youtube.com" ||
          host === "youtube-nocookie.com"
        ) {
          const vParam = parsed.searchParams.get("v");
          if (vParam && idPattern.test(vParam)) {
            videoId = vParam;
          } else {
            const parts = parsed.pathname.split("/").filter(Boolean);
            // /embed/ID, /shorts/ID, /live/ID, /v/ID
            if (
              parts.length >= 2 &&
              ["embed", "shorts", "live", "v"].includes(parts[0]) &&
              idPattern.test(parts[1])
            ) {
              videoId = parts[1];
            }
          }
        }
      } catch {
        // Fallback regex if URL constructor rejects malformed strings
        const match = raw.match(/(?:v=|youtu\.be\/|\/embed\/|\/shorts\/|\/live\/)([a-zA-Z0-9_-]{11})/);
        if (match) videoId = match[1];
      }
    }

    if (!videoId) return null;

    return {
      id: videoId,
      embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0`,
      watchUrl: `https://www.youtube.com/watch?v=${videoId}`
    };
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 3000);
  }

  /* ==========================================================================
     Data Loading & Persistence
     ========================================================================== */

  function loadPersistedState() {
    const baseCourses = (typeof defaultCourses !== "undefined" ? defaultCourses : []).map((c) => ({
      ...c,
      videos: Array.isArray(c.videos) ? c.videos.map((v) => ({ ...v })) : []
    }));

    const customCourses = safeStorageGet(STORAGE_KEYS.CUSTOM_COURSES, []);
    const customVideosByCourse = safeStorageGet(STORAGE_KEYS.CUSTOM_VIDEOS, {});
    const completedIds = safeStorageGet(STORAGE_KEYS.COMPLETED_VIDEOS, []);

    const mergedCourses = [...baseCourses];

    if (Array.isArray(customCourses)) {
      customCourses.forEach((cc) => {
        if (!mergedCourses.some((existing) => existing.id === cc.id)) {
          mergedCourses.push({
            ...cc,
            videos: Array.isArray(cc.videos) ? cc.videos.map((v) => ({ ...v })) : []
          });
        }
      });
    }

    mergedCourses.forEach((course) => {
      const extraVideos = customVideosByCourse[course.id];
      if (Array.isArray(extraVideos)) {
        extraVideos.forEach((vid) => {
          if (!course.videos.some((existing) => existing.id === vid.id)) {
            course.videos.push({ ...vid });
          }
        });
      }
    });

    state.courses = mergedCourses;
    state.completedVideoIds = new Set(Array.isArray(completedIds) ? completedIds : []);
  }

  function saveCompletedVideos() {
    safeStorageSet(STORAGE_KEYS.COMPLETED_VIDEOS, Array.from(state.completedVideoIds));
  }

  function addCourseToPersistence(course) {
    const existing = safeStorageGet(STORAGE_KEYS.CUSTOM_COURSES, []);
    existing.push(course);
    safeStorageSet(STORAGE_KEYS.CUSTOM_COURSES, existing);
  }

  function addVideoToPersistence(courseId, video) {
    const map = safeStorageGet(STORAGE_KEYS.CUSTOM_VIDEOS, {});
    if (!Array.isArray(map[courseId])) {
      map[courseId] = [];
    }
    map[courseId].push(video);
    safeStorageSet(STORAGE_KEYS.CUSTOM_VIDEOS, map);
  }

  function getCourseById(courseId) {
    return state.courses.find((c) => c.id === courseId) || null;
  }

  function getCourseCompletionStats(course) {
    const total = course.videos.length;
    if (total === 0) return { completed: 0, total: 0, percent: 0 };
    let completed = 0;
    course.videos.forEach((v) => {
      if (state.completedVideoIds.has(v.id)) completed += 1;
    });
    return {
      completed,
      total,
      percent: Math.round((completed / total) * 100)
    };
  }

  /* ==========================================================================
     Filtering & Sorting
     ========================================================================== */

  function matchesSearch(course, query) {
    if (!query) return { matched: true, matchedVideoIds: new Set() };
    const q = query.toLowerCase();

    const courseFieldsMatch =
      course.title.toLowerCase().includes(q) ||
      course.teacher.toLowerCase().includes(q) ||
      course.subject.toLowerCase().includes(q) ||
      course.batch.toLowerCase().includes(q) ||
      course.exam.toLowerCase().includes(q);

    const matchedVideoIds = new Set();
    course.videos.forEach((v) => {
      if (v.title.toLowerCase().includes(q)) {
        matchedVideoIds.add(v.id);
      }
    });

    return {
      matched: courseFieldsMatch || matchedVideoIds.size > 0,
      matchedVideoIds
    };
  }

  function getFilteredCourses(options = {}) {
    const {
      ignoreBatch = false,
      ignoreExam = false,
      ignoreSubject = false
    } = options;

    const query = state.filters.search.trim();

    const filtered = state.courses.filter((course) => {
      if (!ignoreBatch && state.filters.batch !== "All courses" && course.batch !== state.filters.batch) {
        return false;
      }
      if (!ignoreExam && state.filters.exam !== "Any exam" && course.exam !== state.filters.exam) {
        return false;
      }
      if (!ignoreSubject && state.filters.subject !== "All" && course.subject !== state.filters.subject) {
        return false;
      }
      return matchesSearch(course, query).matched;
    });

    // Sort
    const sortMode = state.filters.sort;
    filtered.sort((a, b) => {
      if (sortMode === "most-videos") {
        if (b.videos.length !== a.videos.length) {
          return b.videos.length - a.videos.length;
        }
        return (b.enrolled || 0) - (a.enrolled || 0);
      }
      if (sortMode === "newest") {
        return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
      }
      // Recommended: featuredOrder ascending, then enrolled descending
      const orderA = typeof a.featuredOrder === "number" ? a.featuredOrder : 999;
      const orderB = typeof b.featuredOrder === "number" ? b.featuredOrder : 999;
      if (orderA !== orderB) return orderA - orderB;
      return (b.enrolled || 0) - (a.enrolled || 0);
    });

    return filtered;
  }

  /* ==========================================================================
     View Navigation
     ========================================================================== */

  function switchView(navName) {
    state.activeNav = navName;
    if (navName !== "home") {
      state.activeClassroom = null;
      stopIframePlayback();
    }

    // Update top nav active state
    els.navLinks.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.nav === navName && !state.activeClassroom);
    });

    // Close mobile nav drawer
    els.mobileNavDrawer.hidden = true;
    els.mobileMenuBtn.setAttribute("aria-expanded", "false");

    const showClassroom = Boolean(state.activeClassroom);
    els.catalogView.hidden = showClassroom || navName !== "home";
    els.classroomView.hidden = !showClassroom;
    els.shopView.hidden = showClassroom || navName !== "shop";
    els.teachersView.hidden = showClassroom || navName !== "teachers";
    els.enrollView.hidden = showClassroom || navName !== "enroll";

    if (navName === "shop") renderShopView();
    if (navName === "teachers") renderTeachersView();
  }

  function stopIframePlayback() {
    els.youtubeIframe.removeAttribute("src");
  }

  /* ==========================================================================
     Catalog Rendering
     ========================================================================== */

  function renderHeroStats() {
    const totalCourses = state.courses.length;
    const totalVideos = state.courses.reduce((sum, c) => sum + c.videos.length, 0);
    const completedCount = state.courses.reduce(
      (sum, c) => sum + c.videos.filter((v) => state.completedVideoIds.has(v.id)).length,
      0
    );

    els.heroStats.innerHTML = `
      <div class="hero-stat-pill">
        <span class="hero-stat-value">${totalCourses}</span>
        <span class="hero-stat-label">Active Courses</span>
      </div>
      <div class="hero-stat-pill">
        <span class="hero-stat-value">${totalVideos}</span>
        <span class="hero-stat-label">Class Videos</span>
      </div>
      <div class="hero-stat-pill">
        <span class="hero-stat-value">${completedCount}</span>
        <span class="hero-stat-label">Completed</span>
      </div>
    `;
  }

  function renderBatchChips() {
    const preferredOrder = ["HSC 28", "HSC 27", "SSC 27"];
    const uniqueBatches = Array.from(new Set(state.courses.map((c) => c.batch))).sort((a, b) => {
      const ia = preferredOrder.indexOf(a);
      const ib = preferredOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });

    const chips = ["All courses", ...uniqueBatches];
    if (!chips.includes(state.filters.batch)) {
      state.filters.batch = "All courses";
    }

    els.batchChips.innerHTML = chips
      .map((batch) => {
        const isActive = state.filters.batch === batch;
        return `
          <button
            type="button"
            class="batch-chip ${isActive ? "active" : ""}"
            data-batch="${escapeHtml(batch)}"
          >
            ${escapeHtml(batch)}
          </button>
        `;
      })
      .join("");
  }

  function renderSidebarFilters() {
    // Exam options (computed against current batch + search)
    const baseForExam = getFilteredCourses({ ignoreExam: true, ignoreSubject: true });
    const examList = ["Any exam", "HSC", "SSC", "Others"];

    els.examFilterList.innerHTML = examList
      .map((exam) => {
        const count =
          exam === "Any exam"
            ? baseForExam.length
            : baseForExam.filter((c) => c.exam === exam).length;
        const isActive = state.filters.exam === exam;
        return `
          <button
            type="button"
            class="exam-option-btn ${isActive ? "active" : ""}"
            role="radio"
            aria-checked="${isActive}"
            data-exam="${escapeHtml(exam)}"
          >
            <span class="exam-option-left">
              <span class="exam-radio-dot" aria-hidden="true"></span>
              <span>${escapeHtml(exam)}</span>
            </span>
            <span class="exam-count">${count}</span>
          </button>
        `;
      })
      .join("");

    // Subject filter pills (computed against current batch + exam + search)
    const baseForSubject = getFilteredCourses({ ignoreSubject: true });
    const allSubjects = Array.from(new Set(state.courses.map((c) => c.subject))).sort((a, b) =>
      a.localeCompare(b)
    );

    if (state.filters.subject !== "All" && !allSubjects.includes(state.filters.subject)) {
      state.filters.subject = "All";
    }

    const allPillHtml = `
      <button
        type="button"
        class="subject-pill-btn ${state.filters.subject === "All" ? "active" : ""}"
        data-subject="All"
      >
        <span>All Subjects</span>
        <span class="subject-count-badge">${baseForSubject.length}</span>
      </button>
    `;

    const subjectPillsHtml = allSubjects
      .map((subject) => {
        const count = baseForSubject.filter((c) => c.subject === subject).length;
        const isActive = state.filters.subject === subject;
        return `
          <button
            type="button"
            class="subject-pill-btn ${isActive ? "active" : ""}"
            data-subject="${escapeHtml(subject)}"
          >
            <span>${escapeHtml(subject)}</span>
            <span class="subject-count-badge">${count}</span>
          </button>
        `;
      })
      .join("");

    els.subjectFilterList.innerHTML = allPillHtml + subjectPillsHtml;

    const hasActiveFilters =
      state.filters.search.trim() !== "" ||
      state.filters.batch !== "All courses" ||
      state.filters.exam !== "Any exam" ||
      state.filters.subject !== "All";

    els.resetFiltersBtn.hidden = !hasActiveFilters;
  }

  function highlightMatch(text, query) {
    const safe = escapeHtml(text);
    if (!query) return safe;
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(${escapedQuery})`, "ig");
    return safe.replace(regex, "<mark>$1</mark>");
  }

  function getBannerIconSvg(subject) {
    const s = String(subject || "").toLowerCase();
    if (s.includes("phys")) {
      return `<svg class="course-banner-pattern" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5"><ellipse cx="32" cy="32" rx="24" ry="10" transform="rotate(30 32 32)"/><ellipse cx="32" cy="32" rx="24" ry="10" transform="rotate(-30 32 32)"/><circle cx="32" cy="32" r="4" fill="currentColor"/></svg>`;
    }
    if (s.includes("chem")) {
      return `<svg class="course-banner-pattern" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M24 12h16M27 12v14L14 48a4 4 0 003.4 6h29.2a4 4 0 003.4-6L37 26V12"/><path d="M20 40h24"/></svg>`;
    }
    if (s.includes("math")) {
      return `<svg class="course-banner-pattern" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 46c8-24 16-24 24 0s16 2 16-28"/><path d="M10 32h44M32 10v44" stroke-dasharray="4 4"/></svg>`;
    }
    if (s.includes("bio")) {
      return `<svg class="course-banner-pattern" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 12c0 16 24 24 24 40M44 12c0 16-24 24-24 40M22 22h20M22 42h20"/></svg>`;
    }
    return `<svg class="course-banner-pattern" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="12" y="14" width="40" height="36" rx="4"/><path d="M22 26l8 6-8 6M34 38h10"/></svg>`;
  }

  function renderCourseGrid() {
    const courses = getFilteredCourses();
    const query = state.filters.search.trim();

    els.resultsCount.textContent = `Showing ${courses.length} ${courses.length === 1 ? "course" : "courses"}`;

    // Active filter tags
    const tags = [];
    if (state.filters.batch !== "All courses") tags.push(`Batch: ${state.filters.batch}`);
    if (state.filters.exam !== "Any exam") tags.push(`Exam: ${state.filters.exam}`);
    if (state.filters.subject !== "All") tags.push(`Subject: ${state.filters.subject}`);
    if (query) tags.push(`Search: "${query}"`);

    els.activeFiltersSummary.innerHTML = tags
      .map((t) => `<span class="active-filter-tag">${escapeHtml(t)}</span>`)
      .join("");

    if (courses.length === 0) {
      els.courseGrid.innerHTML = "";
      els.emptyCatalogState.hidden = false;
      return;
    }

    els.emptyCatalogState.hidden = true;

    els.courseGrid.innerHTML = courses
      .map((course) => {
        const stats = getCourseCompletionStats(course);
        const searchInfo = matchesSearch(course, query);
        const isExpanded =
          state.expandedCourseIds.has(course.id) || (query !== "" && searchInfo.matchedVideoIds.size > 0);

        const themeClass = `banner-${course.theme || "emerald"}`;
        const codeLabel = course.code || course.subject.slice(0, 4).toUpperCase();

        const videoRowsHtml =
          course.videos.length === 0
            ? `<p class="no-videos-note">No class videos yet. Click "+ Add Course / Video" to add one.</p>`
            : course.videos
                .map((vid, idx) => {
                  const isDone = state.completedVideoIds.has(vid.id);
                  const num = String(idx + 1).padStart(2, "0");
                  return `
                    <button
                      type="button"
                      class="course-video-row ${isDone ? "completed" : ""}"
                      data-action="open-video"
                      data-course-id="${escapeHtml(course.id)}"
                      data-video-index="${idx}"
                    >
                      <span class="video-row-left">
                        <span class="video-num">${isDone ? "✓" : num}</span>
                        <span class="video-row-title">${highlightMatch(vid.title, query)}</span>
                      </span>
                      <span class="video-row-right">
                        ${isDone ? `<span class="video-check-pill">Done</span>` : ""}
                        <span class="video-row-duration">${escapeHtml(vid.duration || "00:00")}</span>
                      </span>
                    </button>
                  `;
                })
                .join("");

        return `
          <article class="course-card" data-course-id="${escapeHtml(course.id)}">
            <div class="course-banner ${escapeHtml(themeClass)}">
              ${getBannerIconSvg(course.subject)}
              <div class="banner-top">
                <div class="banner-badges">
                  <span class="badge badge-batch-glass">${escapeHtml(course.batch)}</span>
                  <span class="badge badge-subject-glass">${escapeHtml(course.subject)}</span>
                </div>
                ${
                  stats.completed > 0
                    ? `<span class="banner-progress-chip">${stats.completed}/${stats.total} completed</span>`
                    : ""
                }
              </div>
              <div class="banner-bottom">
                <span class="banner-code">${escapeHtml(codeLabel)}</span>
                <span class="banner-exam-tag">${escapeHtml(course.exam)}</span>
              </div>
            </div>

            <div class="course-body">
              <h3 class="course-title">${highlightMatch(course.title, query)}</h3>

              <div class="course-teacher">
                <span class="teacher-avatar-mini" aria-hidden="true">${escapeHtml(getInitials(course.teacher))}</span>
                <span>${highlightMatch(course.teacher, query)}</span>
              </div>

              <div class="course-meta-row">
                <span class="meta-item">
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <path d="M13 7a3 3 0 11-6 0 3 3 0 016 0zM4 16a6 6 0 0112 0" stroke-linecap="round" />
                  </svg>
                  ${formatNumber(course.enrolled)} enrolled
                </span>
                <span class="meta-item">
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
                    <path d="M8.5 8l4 2-4 2V8z" fill="currentColor" stroke="none" />
                  </svg>
                  ${course.videos.length} ${course.videos.length === 1 ? "video" : "videos"}
                </span>
              </div>

              <div class="course-actions">
                <button
                  type="button"
                  class="btn btn-outline btn-toggle-videos"
                  data-action="toggle-videos"
                  data-course-id="${escapeHtml(course.id)}"
                  aria-expanded="${isExpanded}"
                >
                  <span>${isExpanded ? "Hide classes & videos" : "Show classes & videos"}</span>
                  <svg class="chevron-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M5 7.5L10 12.5L15 7.5" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </button>

                <button
                  type="button"
                  class="btn btn-primary btn-course-details"
                  data-action="open-course"
                  data-course-id="${escapeHtml(course.id)}"
                >
                  Course details &rarr;
                </button>
              </div>
            </div>

            <div class="course-videos-drawer" ${isExpanded ? "" : "hidden"}>
              <div class="course-videos-list">
                ${videoRowsHtml}
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderCatalog() {
    renderHeroStats();
    renderBatchChips();
    renderSidebarFilters();
    renderCourseGrid();
  }

  /* ==========================================================================
     Classroom Video Player View
     ========================================================================== */

  function openClassroom(courseId, requestedVideoIndex) {
    const course = getCourseById(courseId);
    if (!course) return;

    let targetIndex = 0;
    if (typeof requestedVideoIndex === "number" && requestedVideoIndex >= 0 && requestedVideoIndex < course.videos.length) {
      targetIndex = requestedVideoIndex;
    } else if (course.videos.length > 0) {
      // Start on first incomplete class if available
      const firstIncomplete = course.videos.findIndex((v) => !state.completedVideoIds.has(v.id));
      targetIndex = firstIncomplete !== -1 ? firstIncomplete : 0;
    }

    state.activeClassroom = {
      courseId: course.id,
      videoIndex: targetIndex
    };

    switchView("home");
    renderClassroom();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeClassroom() {
    state.activeClassroom = null;
    stopIframePlayback();
    switchView("home");
    renderCatalog();
  }

  function renderClassroom() {
    if (!state.activeClassroom) return;
    const course = getCourseById(state.activeClassroom.courseId);
    if (!course) {
      closeClassroom();
      return;
    }

    const totalVideos = course.videos.length;
    if (state.activeClassroom.videoIndex >= totalVideos) {
      state.activeClassroom.videoIndex = Math.max(0, totalVideos - 1);
    }

    els.classroomBatchBadge.textContent = course.batch;
    els.classroomSubjectBadge.textContent = course.subject;
    els.classroomCourseName.textContent = course.title;

    const currentVideo = course.videos[state.activeClassroom.videoIndex] || null;
    const parsedYt = currentVideo ? parseYouTubeUrl(currentVideo.url) : null;

    if (currentVideo && parsedYt) {
      els.playerFallback.hidden = true;
      els.youtubeIframe.hidden = false;
      if (els.youtubeIframe.getAttribute("src") !== parsedYt.embedUrl) {
        els.youtubeIframe.setAttribute("src", parsedYt.embedUrl);
      }
      els.watchOnYoutubeLink.href = parsedYt.watchUrl;
      els.watchOnYoutubeLink.hidden = false;
    } else {
      stopIframePlayback();
      els.youtubeIframe.hidden = true;
      els.playerFallback.hidden = false;
      els.watchOnYoutubeLink.hidden = true;
      els.playerFallbackMsg.textContent =
        totalVideos === 0
          ? 'This course has no class videos yet. Click "+ Add Video to Course" above to add your first lecture.'
          : "This video's YouTube link could not be parsed into an embed URL.";
    }

    if (currentVideo) {
      const classNum = state.activeClassroom.videoIndex + 1;
      const isDone = state.completedVideoIds.has(currentVideo.id);

      els.classroomClassNumber.textContent = `Class ${classNum} of ${totalVideos}`;
      els.classroomDuration.textContent = currentVideo.duration || "00:00";
      els.classroomVideoTitle.textContent = currentVideo.title;
      els.classroomTeacherLine.textContent = `Instructor: ${course.teacher}`;
      els.classroomCourseDesc.textContent = course.description || "";

      els.markCompleteBtn.disabled = false;
      els.markCompleteBtn.classList.toggle("is-completed", isDone);
      els.markCompleteText.textContent = isDone ? "Completed" : "Mark Complete";

      els.prevVideoBtn.disabled = state.activeClassroom.videoIndex <= 0;
      els.nextVideoBtn.disabled = state.activeClassroom.videoIndex >= totalVideos - 1;
    } else {
      els.classroomClassNumber.textContent = "0 classes";
      els.classroomDuration.textContent = "--:--";
      els.classroomVideoTitle.textContent = course.title;
      els.classroomTeacherLine.textContent = `Instructor: ${course.teacher}`;
      els.classroomCourseDesc.textContent = course.description || "";
      els.markCompleteBtn.disabled = true;
      els.markCompleteBtn.classList.remove("is-completed");
      els.markCompleteText.textContent = "Mark Complete";
      els.prevVideoBtn.disabled = true;
      els.nextVideoBtn.disabled = true;
    }

    // Playlist Sidebar & Progress
    const stats = getCourseCompletionStats(course);
    els.playlistProgressText.textContent = `${stats.completed} / ${stats.total} ${
      stats.total === 1 ? "class" : "classes"
    } completed`;
    els.playlistPercentBadge.textContent = `${stats.percent}%`;
    els.playlistProgressBar.style.width = `${stats.percent}%`;

    if (totalVideos === 0) {
      els.playlistItems.innerHTML = `<p class="no-videos-note">No videos added to this course yet.</p>`;
    } else {
      els.playlistItems.innerHTML = course.videos
        .map((vid, idx) => {
          const isActive = idx === state.activeClassroom.videoIndex;
          const isDone = state.completedVideoIds.has(vid.id);
          return `
            <div
              class="playlist-item ${isActive ? "active" : ""} ${isDone ? "completed" : ""}"
              data-action="select-playlist-video"
              data-video-index="${idx}"
              role="button"
              tabindex="0"
            >
              <button
                type="button"
                class="playlist-check-btn"
                data-action="toggle-playlist-complete"
                data-video-id="${escapeHtml(vid.id)}"
                aria-label="${isDone ? "Mark incomplete" : "Mark complete"}"
                title="${isDone ? "Completed — click to undo" : "Mark as complete"}"
              >
                <svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4">
                  <path d="M5 10.5l3.2 3.2L15 7" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
              <div class="playlist-item-info">
                <span class="playlist-item-title">${escapeHtml(vid.title)}</span>
                <div class="playlist-item-meta">
                  <span>Class ${String(idx + 1).padStart(2, "0")}</span>
                  <span>&bull;</span>
                  <span>${escapeHtml(vid.duration || "00:00")}</span>
                </div>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  function toggleVideoComplete(videoId) {
    if (!videoId) return;
    if (state.completedVideoIds.has(videoId)) {
      state.completedVideoIds.delete(videoId);
    } else {
      state.completedVideoIds.add(videoId);
    }
    saveCompletedVideos();
    renderHeroStats();
    if (state.activeClassroom) {
      renderClassroom();
    } else {
      renderCourseGrid();
    }
  }

  /* ==========================================================================
     Secondary Nav Views (Shop & Teachers)
     ========================================================================== */

  function renderShopView() {
    const items = typeof acsShopItems !== "undefined" ? acsShopItems : [];
    els.shopGrid.innerHTML = items
      .map(
        (item) => `
        <article class="shop-card">
          <div class="shop-card-top">
            <span class="shop-category">${escapeHtml(item.category)}</span>
            <span class="badge badge-batch">${escapeHtml(item.badge)}</span>
          </div>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
          <div class="shop-price">${escapeHtml(item.price)}</div>
        </article>
      `
      )
      .join("");
  }

  function renderTeachersView() {
    const teacherMap = new Map();
    state.courses.forEach((course) => {
      const name = course.teacher;
      if (!teacherMap.has(name)) {
        teacherMap.set(name, {
          name,
          subjects: new Set(),
          courseCount: 0,
          videoCount: 0
        });
      }
      const entry = teacherMap.get(name);
      entry.subjects.add(course.subject);
      entry.courseCount += 1;
      entry.videoCount += course.videos.length;
    });

    els.teachersGrid.innerHTML = Array.from(teacherMap.values())
      .map(
        (t) => `
        <article class="teacher-card" data-teacher-name="${escapeHtml(t.name)}" tabindex="0">
          <span class="teacher-avatar-lg">${escapeHtml(getInitials(t.name))}</span>
          <h3>${escapeHtml(t.name)}</h3>
          <p>${escapeHtml(Array.from(t.subjects).join(", "))}</p>
          <p><strong>${t.courseCount}</strong> ${t.courseCount === 1 ? "course" : "courses"} &bull; <strong>${
          t.videoCount
        }</strong> videos</p>
        </article>
      `
      )
      .join("");
  }

  /* ==========================================================================
     Add Course / Video Modal
     ========================================================================== */

  function populateCourseDropdown(preselectCourseId) {
    els.videoCourseSelect.innerHTML = state.courses
      .map(
        (c) =>
          `<option value="${escapeHtml(c.id)}">${escapeHtml(c.batch)} — ${escapeHtml(c.title)}</option>`
      )
      .join("");

    if (preselectCourseId && getCourseById(preselectCourseId)) {
      els.videoCourseSelect.value = preselectCourseId;
    }
  }

  function setModalTab(tabName) {
    state.modalTab = tabName;
    const isAddVideo = tabName === "add-video";

    els.tabBtnAddVideo.classList.toggle("active", isAddVideo);
    els.tabBtnAddVideo.setAttribute("aria-selected", String(isAddVideo));
    els.tabBtnCreateCourse.classList.toggle("active", !isAddVideo);
    els.tabBtnCreateCourse.setAttribute("aria-selected", String(!isAddVideo));

    els.addVideoForm.hidden = !isAddVideo;
    els.createCourseForm.hidden = isAddVideo;

    els.addVideoError.hidden = true;
    els.createCourseError.hidden = true;
  }

  function openAddModal(options = {}) {
    const { tab = "add-video", courseId = null } = options;
    populateCourseDropdown(courseId);
    setModalTab(tab);
    els.addModalBackdrop.hidden = false;

    setTimeout(() => {
      if (tab === "add-video") {
        els.videoTitleInput.focus();
      } else {
        els.courseTitleInput.focus();
      }
    }, 30);
  }

  function closeAddModal() {
    els.addModalBackdrop.hidden = true;
    els.addVideoForm.reset();
    els.videoDurationInput.value = "35:00";
    els.videoUrlHint.textContent = "Supports watch, youtu.be share, shorts, live, and embed URLs.";
    els.videoUrlHint.className = "field-hint";
    els.createCourseForm.reset();
    els.addVideoError.hidden = true;
    els.createCourseError.hidden = true;
  }

  function handleVideoUrlPreview() {
    const raw = els.videoUrlInput.value.trim();
    if (!raw) {
      els.videoUrlHint.textContent = "Supports watch, youtu.be share, shorts, live, and embed URLs.";
      els.videoUrlHint.className = "field-hint";
      return;
    }
    const parsed = parseYouTubeUrl(raw);
    if (parsed) {
      els.videoUrlHint.textContent = `Valid YouTube video detected (ID: ${parsed.id})`;
      els.videoUrlHint.className = "field-hint valid";
    } else {
      els.videoUrlHint.textContent = "Could not detect a valid YouTube video ID from this URL.";
      els.videoUrlHint.className = "field-hint invalid";
    }
  }

  function handleAddVideoSubmit(e) {
    e.preventDefault();
    const courseId = els.videoCourseSelect.value;
    const title = els.videoTitleInput.value.trim();
    const url = els.videoUrlInput.value.trim();
    const duration = els.videoDurationInput.value.trim() || "30:00";

    if (!courseId || !getCourseById(courseId)) {
      els.addVideoError.textContent = "Please select a target course.";
      els.addVideoError.hidden = false;
      return;
    }
    if (!title) {
      els.addVideoError.textContent = "Please enter a class or video title.";
      els.addVideoError.hidden = false;
      return;
    }

    const parsedYt = parseYouTubeUrl(url);
    if (!parsedYt) {
      els.addVideoError.textContent = "Please enter a valid YouTube watch, share (youtu.be), or embed URL.";
      els.addVideoError.hidden = false;
      return;
    }

    const newVideo = {
      id: `vid-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      url: parsedYt.watchUrl,
      duration
    };

    const targetCourse = getCourseById(courseId);
    targetCourse.videos.push(newVideo);
    addVideoToPersistence(courseId, newVideo);

    state.expandedCourseIds.add(courseId);
    closeAddModal();
    renderCatalog();
    if (state.activeClassroom && state.activeClassroom.courseId === courseId) {
      state.activeClassroom.videoIndex = targetCourse.videos.length - 1;
      renderClassroom();
    }
    showToast(`Added "${title}" to ${targetCourse.batch} ${targetCourse.subject}`);
  }

  function handleCreateCourseSubmit(e) {
    e.preventDefault();
    const title = els.courseTitleInput.value.trim();
    const batch = els.courseBatchInput.value.trim();
    const exam = els.courseExamSelect.value;
    const subject = els.courseSubjectInput.value.trim();
    const teacher = els.courseTeacherInput.value.trim();

    if (!title || !batch || !subject || !teacher) {
      els.createCourseError.textContent = "Please fill in Title, Batch, Subject, and Teacher.";
      els.createCourseError.hidden = false;
      return;
    }

    const themes = ["emerald", "teal", "indigo", "rose", "amber", "slate"];
    const chosenTheme = themes[state.courses.length % themes.length];
    const todayIso = new Date().toISOString().slice(0, 10);

    const newCourse = {
      id: `course-${slugify(batch)}-${slugify(subject)}-${Date.now().toString(36)}`,
      title,
      batch,
      exam,
      subject,
      teacher,
      enrolled: 1,
      featuredOrder: 0,
      createdAt: todayIso,
      theme: chosenTheme,
      code: subject.slice(0, 6).toUpperCase(),
      description: `${batch} ${subject} course instructed by ${teacher}.`,
      videos: []
    };

    state.courses.unshift(newCourse);
    addCourseToPersistence(newCourse);

    // Reset filters to show the newly created course right away
    state.filters.batch = "All courses";
    state.filters.exam = "Any exam";
    state.filters.subject = "All";
    state.filters.search = "";
    els.searchInput.value = "";
    updateSearchInputUi();

    closeAddModal();
    if (state.activeClassroom) {
      closeClassroom();
    } else {
      switchView("home");
      renderCatalog();
    }
    showToast(`Created course "${title}"`);
  }

  /* ==========================================================================
     Search & Filter Helpers
     ========================================================================== */

  function updateSearchInputUi() {
    const hasText = els.searchInput.value.length > 0;
    const isFocused = document.activeElement === els.searchInput;
    els.clearSearchBtn.hidden = !hasText;
    els.searchKbdHint.hidden = hasText || isFocused;
  }

  function resetAllFilters() {
    state.filters.search = "";
    state.filters.batch = "All courses";
    state.filters.exam = "Any exam";
    state.filters.subject = "All";
    els.searchInput.value = "";
    updateSearchInputUi();
    renderCatalog();
  }

  /* ==========================================================================
     Event Bindings
     ========================================================================== */

  function bindEvents() {
    // Brand logo -> Home
    els.brandHomeLink.addEventListener("click", (e) => {
      e.preventDefault();
      state.activeClassroom = null;
      stopIframePlayback();
      switchView("home");
      renderCatalog();
    });

    // Top Navigation Links
    document.addEventListener("click", (e) => {
      const navTarget = e.target.closest("[data-nav]");
      if (navTarget) {
        const dest = navTarget.dataset.nav;
        if (dest === "home" && state.activeClassroom) {
          closeClassroom();
        } else {
          switchView(dest);
          if (dest === "home") renderCatalog();
        }
      }
    });

    // Mobile nav toggle
    els.mobileMenuBtn.addEventListener("click", () => {
      const isHidden = els.mobileNavDrawer.hidden;
      els.mobileNavDrawer.hidden = !isHidden;
      els.mobileMenuBtn.setAttribute("aria-expanded", String(isHidden));
    });

    // Search input & "/" shortcut
    els.searchInput.addEventListener("input", () => {
      state.filters.search = els.searchInput.value;
      updateSearchInputUi();
      renderSidebarFilters();
      renderCourseGrid();
    });

    els.searchInput.addEventListener("focus", updateSearchInputUi);
    els.searchInput.addEventListener("blur", updateSearchInputUi);

    els.clearSearchBtn.addEventListener("click", () => {
      els.searchInput.value = "";
      state.filters.search = "";
      updateSearchInputUi();
      renderSidebarFilters();
      renderCourseGrid();
      els.searchInput.focus();
    });

    // Global keyboard shortcuts ("/" to focus search, "Escape" to close modals/blur)
    document.addEventListener("keydown", (e) => {
      const activeTag = document.activeElement ? document.activeElement.tagName : "";
      const isTyping =
        activeTag === "INPUT" ||
        activeTag === "TEXTAREA" ||
        activeTag === "SELECT" ||
        (document.activeElement && document.activeElement.isContentEditable);

      if (e.key === "/" && !isTyping && els.addModalBackdrop.hidden) {
        e.preventDefault();
        if (state.activeClassroom) {
          closeClassroom();
        } else if (state.activeNav !== "home") {
          switchView("home");
          renderCatalog();
        }
        els.searchInput.focus();
      } else if (e.key === "Escape") {
        if (!els.addModalBackdrop.hidden) {
          closeAddModal();
        } else if (els.filterSidebar.classList.contains("open")) {
          els.filterSidebar.classList.remove("open");
        } else if (document.activeElement === els.searchInput) {
          els.searchInput.blur();
        }
      }
    });

    // Sort select
    els.sortSelect.addEventListener("change", () => {
      state.filters.sort = els.sortSelect.value;
      renderCourseGrid();
    });

    // Batch chips
    els.batchChips.addEventListener("click", (e) => {
      const chip = e.target.closest(".batch-chip");
      if (!chip) return;
      state.filters.batch = chip.dataset.batch;
      renderBatchChips();
      renderSidebarFilters();
      renderCourseGrid();
    });

    // Exam filter
    els.examFilterList.addEventListener("click", (e) => {
      const btn = e.target.closest(".exam-option-btn");
      if (!btn) return;
      state.filters.exam = btn.dataset.exam;
      renderSidebarFilters();
      renderCourseGrid();
    });

    // Subject filter
    els.subjectFilterList.addEventListener("click", (e) => {
      const btn = e.target.closest(".subject-pill-btn");
      if (!btn) return;
      state.filters.subject = btn.dataset.subject;
      renderSidebarFilters();
      renderCourseGrid();
    });

    // Reset filters
    els.resetFiltersBtn.addEventListener("click", resetAllFilters);
    els.emptyResetBtn.addEventListener("click", resetAllFilters);

    // Mobile filter drawer
    els.mobileFilterToggle.addEventListener("click", () => {
      els.filterSidebar.classList.add("open");
    });
    els.closeSidebarBtn.addEventListener("click", () => {
      els.filterSidebar.classList.remove("open");
    });

    // Course grid actions (expand videos, open course, open specific video)
    els.courseGrid.addEventListener("click", (e) => {
      const actionBtn = e.target.closest("[data-action]");
      if (!actionBtn) return;

      const action = actionBtn.dataset.action;
      const courseId = actionBtn.dataset.courseId;

      if (action === "toggle-videos") {
        if (state.expandedCourseIds.has(courseId)) {
          state.expandedCourseIds.delete(courseId);
        } else {
          state.expandedCourseIds.add(courseId);
        }
        renderCourseGrid();
      } else if (action === "open-course") {
        openClassroom(courseId);
      } else if (action === "open-video") {
        const videoIndex = Number(actionBtn.dataset.videoIndex || 0);
        openClassroom(courseId, videoIndex);
      }
    });

    // Classroom view controls
    els.backToCatalogBtn.addEventListener("click", closeClassroom);

    els.classroomAddVideoBtn.addEventListener("click", () => {
      if (state.activeClassroom) {
        openAddModal({ tab: "add-video", courseId: state.activeClassroom.courseId });
      }
    });

    els.markCompleteBtn.addEventListener("click", () => {
      if (!state.activeClassroom) return;
      const course = getCourseById(state.activeClassroom.courseId);
      if (!course) return;
      const vid = course.videos[state.activeClassroom.videoIndex];
      if (vid) toggleVideoComplete(vid.id);
    });

    els.prevVideoBtn.addEventListener("click", () => {
      if (!state.activeClassroom || state.activeClassroom.videoIndex <= 0) return;
      state.activeClassroom.videoIndex -= 1;
      renderClassroom();
    });

    els.nextVideoBtn.addEventListener("click", () => {
      if (!state.activeClassroom) return;
      const course = getCourseById(state.activeClassroom.courseId);
      if (!course || state.activeClassroom.videoIndex >= course.videos.length - 1) return;
      state.activeClassroom.videoIndex += 1;
      renderClassroom();
    });

    // Playlist item clicks & checkbox clicks
    els.playlistItems.addEventListener("click", (e) => {
      const checkBtn = e.target.closest("[data-action='toggle-playlist-complete']");
      if (checkBtn) {
        e.stopPropagation();
        toggleVideoComplete(checkBtn.dataset.videoId);
        return;
      }

      const row = e.target.closest("[data-action='select-playlist-video']");
      if (row && state.activeClassroom) {
        state.activeClassroom.videoIndex = Number(row.dataset.videoIndex || 0);
        renderClassroom();
      }
    });

    els.playlistItems.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const row = e.target.closest("[data-action='select-playlist-video']");
        if (row && state.activeClassroom) {
          e.preventDefault();
          state.activeClassroom.videoIndex = Number(row.dataset.videoIndex || 0);
          renderClassroom();
        }
      }
    });

    // Teachers card click -> filter catalog to that teacher
    els.teachersGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".teacher-card");
      if (!card) return;
      const teacherName = card.dataset.teacherName || "";
      state.filters.batch = "All courses";
      state.filters.exam = "Any exam";
      state.filters.subject = "All";
      state.filters.search = teacherName;
      els.searchInput.value = teacherName;
      updateSearchInputUi();
      switchView("home");
      renderCatalog();
    });

    // Add Course / Video Modal events
    els.openAddModalBtn.addEventListener("click", () => {
      const preselectId = state.activeClassroom ? state.activeClassroom.courseId : null;
      openAddModal({ tab: "add-video", courseId: preselectId });
    });

    els.closeAddModalBtn.addEventListener("click", closeAddModal);
    els.cancelAddVideoBtn.addEventListener("click", closeAddModal);
    els.cancelCreateCourseBtn.addEventListener("click", closeAddModal);

    els.addModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.addModalBackdrop) closeAddModal();
    });

    els.tabBtnAddVideo.addEventListener("click", () => setModalTab("add-video"));
    els.tabBtnCreateCourse.addEventListener("click", () => setModalTab("create-course"));

    els.videoUrlInput.addEventListener("input", handleVideoUrlPreview);
    els.addVideoForm.addEventListener("submit", handleAddVideoSubmit);
    els.createCourseForm.addEventListener("submit", handleCreateCourseSubmit);
  }

  /* ==========================================================================
     Init
     ========================================================================== */

  function init() {
    loadPersistedState();
    bindEvents();
    updateSearchInputUi();
    renderCatalog();
  }

  init();
})();
