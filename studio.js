// MJ STUDIOS - Beat Creator
const beatGrid = document.getElementById("beat-grid");

if (beatGrid) {
  const tracks = ["Kick", "Snare", "Hi-hat"];
  const patterns = {};

  tracks.forEach(track => {
    const key = track.toLowerCase();
    patterns[key] = Array(16).fill(false);
    const row = document.createElement("div");
    row.innerHTML = `
      <div class="track-name">${track}</div>
      <div class="step-grid" data-track="${key}">
        ${Array.from({ length: 16 }, (_, i) =>
          `<button class="step" aria-label="${track} step ${i + 1}" data-step="${i}"></button>`
        ).join("")}
      </div>`;
    beatGrid.appendChild(row);
  });

  beatGrid.addEventListener("click", event => {
    const step = event.target.closest(".step");
    if (!step) return;
    const grid = step.closest(".step-grid");
    const key = grid.dataset.track;
    const index = Number(step.dataset.step);
    patterns[key][index] = !patterns[key][index];
    step.classList.toggle("active", patterns[key][index]);
  });

  let audioContext;
  let playing = false;
  let timer;
  let currentStep = 0;

  function sound(type, time) {
    if (!audioContext) return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);

    if (type === "kick") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(150, time);
      osc.frequency.exponentialRampToValueAtTime(45, time + .12);
      gain.gain.setValueAtTime(.8, time);
      gain.gain.exponentialRampToValueAtTime(.001, time + .18);
      osc.start(time);
      osc.stop(time + .19);
    } else if (type === "snare") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(180, time);
      gain.gain.setValueAtTime(.35, time);
      gain.gain.exponentialRampToValueAtTime(.001, time + .09);
      osc.start(time);
      osc.stop(time + .1);
    } else {
      const buffer = audioContext.createBuffer(1, audioContext.sampleRate * .04, audioContext.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const noise = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = 7000;
      noise.buffer = buffer;
      noise.connect(filter);
      filter.connect(gain);
      gain.gain.setValueAtTime(.12, time);
      gain.gain.exponentialRampToValueAtTime(.001, time + .04);
      noise.start(time);
    }
  }

  function tick() {
    const bpm = Math.max(40, Math.min(200, Number(document.getElementById("bpm").value) || 120));
    const now = audioContext.currentTime;
    ["kick", "snare", "hi-hat"].forEach(key => {
      if (patterns[key][currentStep]) sound(key, now);
    });
    currentStep = (currentStep + 1) % 16;
    timer = setTimeout(tick, 60000 / bpm / 4);
  }

  document.getElementById("play-beat").addEventListener("click", async () => {
    if (playing) return;
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    await audioContext.resume();
    playing = true;
    currentStep = 0;
    document.getElementById("beat-status").textContent = "Beat playing...";
    tick();
  });

  document.getElementById("stop-beat").addEventListener("click", () => {
    playing = false;
    clearTimeout(timer);
    document.getElementById("beat-status").textContent = "Playback stopped.";
  });

  document.getElementById("clear-beat").addEventListener("click", () => {
    Object.keys(patterns).forEach(key => patterns[key].fill(false));
    beatGrid.querySelectorAll(".step").forEach(step => step.classList.remove("active"));
    document.getElementById("beat-status").textContent = "Pattern cleared.";
  });
}

// MJ STUDIOS - Local project list
const projectForm = document.getElementById("project-form");
const projectList = document.getElementById("project-list");

if (projectForm && projectList) {
  const storageKey = "mjStudiosProjects";

  function renderProjects() {
    const projects = JSON.parse(localStorage.getItem(storageKey) || "[]");
    projectList.innerHTML = projects.length
      ? projects.map((project, index) => `
          <article class="project-item">
            <strong>${escapeText(project.name)}</strong>
            <p>${escapeText(project.note || "No notes added.")}</p>
            <button class="btn ghost delete-project" data-index="${index}" type="button">DELETE</button>
          </article>`).join("")
      : "<p class='muted'>Your saved project ideas will appear here.</p>";
  }

  function escapeText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    }[char]));
  }

  projectForm.addEventListener("submit", event => {
    event.preventDefault();
    const name = document.getElementById("project-name").value.trim();
    const note = document.getElementById("project-note").value.trim();
    if (!name) return;
    const projects = JSON.parse(localStorage.getItem(storageKey) || "[]");
    projects.push({ name, note });
    localStorage.setItem(storageKey, JSON.stringify(projects));
    projectForm.reset();
    renderProjects();
  });

  projectList.addEventListener("click", event => {
    const button = event.target.closest(".delete-project");
    if (!button) return;
    const projects = JSON.parse(localStorage.getItem(storageKey) || "[]");
    projects.splice(Number(button.dataset.index), 1);
    localStorage.setItem(storageKey, JSON.stringify(projects));
    renderProjects();
  });

  const clearButton = document.getElementById("clear-projects");
  if (clearButton) {
    clearButton.addEventListener("click", () => {
      localStorage.removeItem(storageKey);
      renderProjects();
    });
  }

  renderProjects();
}
