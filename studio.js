/* ==========================================================================
   MJ STUDIOS - Unified Studio Engine (Beat Sequencer + Project Workspace)
   ========================================================================== */

(() => {
  "use strict";

  const STEPS = 16;
  const BEAT_STORAGE_KEY = "mj_studios_beat_v2";
  const PROJECT_STORAGE_KEY = "mj_studios_projects_v2";

  const TRACKS = [
    { id: "kick", label: "Kick", sub: "808 Punch", dot: "bg-violet-400", active: "bg-violet-600 border-violet-300 shadow-violet-600/30" },
    { id: "snare", label: "Snare / Rim", sub: "Backbeat", dot: "bg-cyan-400", active: "bg-cyan-500 border-cyan-200 shadow-cyan-500/30" },
    { id: "hi-hat", label: "Hi-Hat", sub: "16th Groove", dot: "bg-amber-400", active: "bg-amber-500 border-amber-200 shadow-amber-500/30" },
    { id: "perc", label: "Log / Perc", sub: "Melodic Hit", dot: "bg-emerald-400", active: "bg-emerald-500 border-emerald-200 shadow-emerald-500/30" }
  ];

  const GROOVE_PRESETS = {
    afrobeats: {
      bpm: 104,
      grid: {
        kick:    [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
        snare:   [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0],
        "hi-hat":[1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
        perc:    [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0]
      }
    },
    drill: {
      bpm: 142,
      grid: {
        kick:    [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0],
        snare:   [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
        "hi-hat":[1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1],
        perc:    [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0]
      }
    },
    amapiano: {
      bpm: 113,
      grid: {
        kick:    [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
        snare:   [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0],
        "hi-hat":[0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
        perc:    [0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 1, 1, 0, 1, 1, 0]
      }
    }
  };

  function escapeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[char]));
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function notify(message) {
    const toast = document.getElementById("toast");
    const toastMsg = document.getElementById("toast-msg");
    if (!toast || !toastMsg) return;
    toastMsg.textContent = message;
    toast.classList.remove("translate-y-20", "opacity-0");
    clearTimeout(window.__mjStudioToastTimer);
    window.__mjStudioToastTimer = setTimeout(() => {
      toast.classList.add("translate-y-20", "opacity-0");
    }, 2400);
  }

  /* ========================================================================
     1. BEAT CREATOR ENGINE
     ======================================================================== */
  const beatGrid = document.getElementById("beat-grid");

  if (beatGrid) {
    const bpmInput = document.getElementById("bpm");
    const playBtn = document.getElementById("play-beat");
    const stopBtn = document.getElementById("stop-beat");
    const clearBtn = document.getElementById("clear-beat");
    const statusEl = document.getElementById("beat-status");
    const bpmReadout = document.getElementById("bpm-readout");
    const hitsReadout = document.getElementById("hits-readout");
    const stepReadout = document.getElementById("step-readout");

    const patterns = {};
    const muted = {};

    function initDefaultPatterns() {
      TRACKS.forEach((t) => {
        patterns[t.id] = Array(STEPS).fill(0);
        muted[t.id] = false;
      });
    }

    function loadBeatData() {
      initDefaultPatterns();
      try {
        const raw = JSON.parse(localStorage.getItem(BEAT_STORAGE_KEY) || "null");
        if (raw && raw.grid) {
          TRACKS.forEach((t) => {
            if (Array.isArray(raw.grid[t.id])) {
              patterns[t.id] = raw.grid[t.id].slice(0, STEPS).map((v) => (v ? 1 : 0));
            }
          });
          if (bpmInput && raw.bpm) bpmInput.value = raw.bpm;
          return;
        }
      } catch (_) {}

      // Default Afrobeats starter groove
      const starter = GROOVE_PRESETS.afrobeats;
      TRACKS.forEach((t) => {
        if (starter.grid[t.id]) patterns[t.id] = [...starter.grid[t.id]];
      });
      if (bpmInput) bpmInput.value = starter.bpm;
    }

    function getBpm() {
      const n = Number(bpmInput ? bpmInput.value : 120);
      if (!Number.isFinite(n)) return 120;
      return Math.min(200, Math.max(40, Math.round(n)));
    }

    function saveBeatData() {
      localStorage.setItem(BEAT_STORAGE_KEY, JSON.stringify({
        bpm: getBpm(),
        grid: patterns
      }));
      updateBeatStats();
    }

    function updateBeatStats() {
      const bpm = getBpm();
      if (bpmReadout) bpmReadout.textContent = `${bpm} BPM`;
      if (hitsReadout) {
        const total = TRACKS.reduce(
          (sum, t) => sum + patterns[t.id].reduce((a, b) => a + (b ? 1 : 0), 0),
          0
        );
        hitsReadout.textContent = `${total} Step${total === 1 ? "" : "s"}`;
      }
    }

    function renderBeatGrid() {
      let header = `
        <div class="grid grid-cols-[170px_1fr] gap-3 items-center mb-2">
          <div class="text-[11px] font-mono uppercase tracking-wider text-zinc-500 pl-2">Channel</div>
          <div class="grid gap-1.5" style="grid-template-columns: repeat(16, minmax(0, 1fr));">
            ${Array.from({ length: STEPS }, (_, i) => `
              <div data-step-head="${i}" class="text-center text-[10px] font-mono py-1 rounded ${i % 4 === 0 ? "text-violet-300 font-bold" : "text-zinc-600"}">
                ${String(i + 1).padStart(2, "0")}
              </div>
            `).join("")}
          </div>
        </div>`;

      const rows = TRACKS.map((track) => {
        const isMuted = Boolean(muted[track.id]);
        const pads = Array.from({ length: STEPS }, (_, i) => {
          const active = patterns[track.id][i] === 1;
          const groupGap = i % 4 === 0 && i !== 0 ? "ml-1" : "";
          const padStyle = active
            ? `${track.active} shadow-md`
            : "bg-zinc-950 hover:bg-zinc-800/90 border-zinc-800";

          return `
            <button
              type="button"
              class="step h-10 rounded-lg border transition-all duration-100 cursor-pointer ${groupGap} ${padStyle}${active ? "active" : ""}"
              aria-label="${escapeText(track.label)} step${i + 1}"
              data-track="${track.id}"
              data-step="${i}"
            ></button>`;
        }).join("");

        return `
          <div class="grid grid-cols-[170px_1fr] gap-3 items-center bg-zinc-950/60 border border-zinc-800/80 rounded-xl p-2 mb-2">
            <div class="track-name flex items-center justify-between gap-2 pl-1.5 pr-1">
              <button type="button" data-preview="${track.id}" class="text-left group cursor-pointer">
                <div class="flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full ${track.dot}"></span>
                  <span class="font-display font-bold text-xs text-white group-hover:text-violet-300 transition">${escapeText(track.label)}</span>
                </div>
                <div class="text-[10px] font-mono text-zinc-500 pl-4">${escapeText(track.sub)}</div>
              </button>
              <button
                type="button"
                data-mute="${track.id}"
                class="px-2 py-1 rounded text-[10px] font-mono uppercase border transition cursor-pointer ${isMuted ? "bg-rose-500/15 text-rose-400 border-rose-500/30" : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white"}"
              >
                ${isMuted ? "M" : "ON"}
              </button>
            </div>
            <div class="step-grid grid gap-1.5" data-track="${track.id}" style="grid-template-columns: repeat(16, minmax(0, 1fr));">
              ${pads}
            </div>
          </div>`;
      }).join("");

      beatGrid.innerHTML = header + rows;
      updateBeatStats();
    }

    let audioContext = null;
    let playing = false;
    let timer = null;
    let currentStep = 0;

    function ensureAudio() {
      if (!audioContext) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) audioContext = new AudioCtx();
      }
      if (audioContext && audioContext.state === "suspended") {
        audioContext.resume();
      }
    }

    function sound(type, time) {
      if (!audioContext || muted[type]) return;

      if (type === "kick") {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(150, time);
        osc.frequency.exponentialRampToValueAtTime(45, time + 0.12);
        gain.gain.setValueAtTime(0.85, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
        osc.connect(gain);
        gain.connect(audioContext.destination);
        osc.start(time);
        osc.stop(time + 0.23);
      } else if (type === "snare") {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(190, time);
        osc.frequency.exponentialRampToValueAtTime(100, time + 0.08);
        gain.gain.setValueAtTime(0.4, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);
        osc.connect(gain);
        gain.connect(audioContext.destination);
        osc.start(time);
        osc.stop(time + 0.12);
      } else if (type === "perc") {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(320, time);
        osc.frequency.exponentialRampToValueAtTime(135, time + 0.1);
        gain.gain.setValueAtTime(0.5, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
        osc.connect(gain);
        gain.connect(audioContext.destination);
        osc.start(time);
        osc.stop(time + 0.17);
      } else {
        const len = Math.floor(audioContext.sampleRate * 0.045);
        const buffer = audioContext.createBuffer(1, len, audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

        const noise = audioContext.createBufferSource();
        const filter = audioContext.createBiquadFilter();
        const gain = audioContext.createGain();

        filter.type = "highpass";
        filter.frequency.value = 7000;
        noise.buffer = buffer;
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(audioContext.destination);

        gain.gain.setValueAtTime(0.18, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
        noise.start(time);
      }
    }

    function highlightPlayhead(stepIdx) {
      if (stepReadout) {
        stepReadout.textContent = `${String(stepIdx + 1).padStart(2, "0")} / 16`;
      }
      beatGrid.querySelectorAll("[data-step-head]").forEach((el) => {
        const s = Number(el.dataset.stepHead);
        el.classList.toggle("bg-violet-500/20", playing && s === stepIdx);
        el.classList.toggle("text-white", playing && s === stepIdx);
      });
      beatGrid.querySelectorAll(".step").forEach((pad) => {
        const s = Number(pad.dataset.step);
        pad.classList.toggle("ring-2", playing && s === stepIdx);
        pad.classList.toggle("ring-white/80", playing && s === stepIdx);
      });
    }

    function tick() {
      if (!playing || !audioContext) return;
      const bpm = getBpm();
      const now = audioContext.currentTime;
      highlightPlayhead(currentStep);

      TRACKS.forEach((t) => {
        if (patterns[t.id][currentStep]) sound(t.id, now);
      });

      currentStep = (currentStep + 1) % STEPS;
      timer = setTimeout(tick, (60000 / bpm) / 4);
    }

    beatGrid.addEventListener("click", (event) => {
      const step = event.target.closest(".step");
      if (step) {
        const key = step.dataset.track;
        const index = Number(step.dataset.step);
        patterns[key][index] = patterns[key][index] ? 0 : 1;
        if (patterns[key][index]) {
          ensureAudio();
          sound(key, audioContext.currentTime);
        }
        saveBeatData();
        renderBeatGrid();
        if (playing) highlightPlayhead((currentStep + STEPS - 1) % STEPS);
        return;
      }

      const previewBtn = event.target.closest("[data-preview]");
      if (previewBtn) {
        ensureAudio();
        sound(previewBtn.dataset.preview, audioContext.currentTime);
        return;
      }

      const muteBtn = event.target.closest("[data-mute]");
      if (muteBtn) {
        const id = muteBtn.dataset.mute;
        muted[id] = !muted[id];
        renderBeatGrid();
        if (playing) highlightPlayhead((currentStep + STEPS - 1) % STEPS);
      }
    });

    if (playBtn) {
      playBtn.addEventListener("click", async () => {
        if (playing) return;
        ensureAudio();
        if (audioContext) await audioContext.resume();
        playing = true;
        currentStep = 0;
        if (statusEl) statusEl.textContent = `Beat playing at ${getBpm()} BPM...`; tick(); }); }  if (stopBtn) { stopBtn.addEventListener("click", () => { playing = false; clearTimeout(timer); currentStep = 0; highlightPlayhead(0); if (stepReadout) stepReadout.textContent = "01 / 16"; if (statusEl) statusEl.textContent = "Playback stopped."; }); }  if (clearBtn) { clearBtn.addEventListener("click", () => { playing = false; clearTimeout(timer); currentStep = 0; initDefaultPatterns(); saveBeatData(); renderBeatGrid(); if (stepReadout) stepReadout.textContent = "01 / 16"; if (statusEl) statusEl.textContent = "Pattern cleared."; notify("Beat pattern cleared"); }); }  if (bpmInput) { bpmInput.addEventListener("change", () => { bpmInput.value = String(getBpm()); saveBeatData(); if (playing) { clearTimeout(timer); tick(); } }); }  document.querySelectorAll("[data-preset]").forEach((btn) => { btn.addEventListener("click", () => { const preset = GROOVE_PRESETS[btn.dataset.preset]; if (!preset) return; TRACKS.forEach((t) => { patterns[t.id] = preset.grid[t.id] ? [...preset.grid[t.id]] : Array(STEPS).fill(0); }); if (bpmInput) bpmInput.value = String(preset.bpm); saveBeatData(); renderBeatGrid(); if (playing) { clearTimeout(timer); tick(); } if (statusEl) statusEl.textContent = `Loaded ${btn.dataset.preset} groove (${preset.bpm} BPM).`; notify(`Loaded ${btn.dataset.preset} preset`);
      });
    });

    loadBeatData();
    renderBeatGrid();
  }

  /* ========================================================================
     2. LOCAL PROJECT WORKSPACE
     ======================================================================== */
  const projectForm = document.getElementById("project-form");
  const projectList = document.getElementById("project-list");

  if (projectForm && projectList) {
    const nameInput = document.getElementById("project-name");
    const noteInput = document.getElementById("project-note");
    const genreInput = document.getElementById("project-genre");
    const statusInput = document.getElementById("project-status");
    const bpmField = document.getElementById("project-bpm");
    const keyField = document.getElementById("project-key");
    const searchInput = document.getElementById("search-input");
    const filterStatus = document.getElementById("filter-status");
    const filterGenre = document.getElementById("filter-genre");

    function readProjects() {
      try {
        const parsed = JSON.parse(localStorage.getItem(PROJECT_STORAGE_KEY) || "null");
        if (Array.isArray(parsed)) return parsed;
      } catch (_) {}

      // Fallback migration if legacy key exists
      try {
        const legacy = JSON.parse(localStorage.getItem("mjStudiosProjects") || "[]");
        if (Array.isArray(legacy) && legacy.length) {
          const migrated = legacy.map((item, idx) => ({
            id: `proj-legacy-${idx}-${Date.now()}`,
            name: item.name || "Untitled Track",
            note: item.note || "",
            genre: "Afrobeats",
            status: "Idea",
            bpm: "",
            musicalKey: "",
            updatedAt: new Date().toISOString()
          }));
          localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(migrated));
          return migrated;
        }
      } catch (_) {}

      return [];
    }

    function writeProjects(items) {
      localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(items));
    }

    function updateProjectStats(allProjects) {
      const totalEl = document.getElementById("stat-total");
      const activeEl = document.getElementById("stat-active");
      const doneEl = document.getElementById("stat-done");
      if (totalEl) totalEl.textContent = String(allProjects.length);
      if (activeEl) {
        activeEl.textContent = String(
          allProjects.filter((p) => p.status === "In Progress" || p.status === "Mixing").length
        );
      }
      if (doneEl) {
        doneEl.textContent = String(allProjects.filter((p) => p.status === "Completed").length);
      }
    }

    function renderProjects() {
      const allProjects = readProjects();
      updateProjectStats(allProjects);

      const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const statusFilter = filterStatus ? filterStatus.value : "ALL";
      const genreFilter = filterGenre ? filterGenre.value : "ALL";

      const visible = allProjects.filter((p) => {
        const matchesQuery =
          !query ||
          (p.name && p.name.toLowerCase().includes(query)) ||
          (p.note && p.note.toLowerCase().includes(query)) ||
          (p.musicalKey && p.musicalKey.toLowerCase().includes(query));
        const matchesStatus = statusFilter === "ALL" || (p.status || "Idea") === statusFilter;
        const matchesGenre = genreFilter === "ALL" || (p.genre || "Afrobeats") === genreFilter;
        return matchesQuery && matchesStatus && matchesGenre;
      });

      const countBadge = document.getElementById("visible-count");
      if (countBadge) countBadge.textContent = String(visible.length);

      if (!visible.length) {
        projectList.innerHTML = `<p class="muted text-sm text-zinc-500 col-span-full py-6 text
