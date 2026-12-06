// MJ STUDIOS browser tools. Audio stays on the user's device unless they choose to download it.
(() => {
  const $ = (id) => document.getElementById(id);

  // Beat sequencer
  const rows = document.querySelectorAll(".steps");
  if (rows.length) {
    const tracks = ["kick", "snare", "hat"];
    const pattern = {
      kick: [0, 4, 8, 12],
      snare: [4, 12],
      hat: [0, 2, 4, 6, 8, 10, 12, 14]
    };

    const stepNumbers = $("step-numbers");
    if (stepNumbers) {
      stepNumbers.innerHTML = Array.from(
        { length: 16 },
        (_, i) => `<span>${i + 1}</span>`
      ).join("");
    }

    rows.forEach(row => {
      const name = row.dataset.track;

      row.innerHTML = Array.from(
        { length: 16 },
        (_, i) => `<button class="step ${pattern[name].includes(i) ? "on" : ""}" aria-label="${name} step ${i + 1}" aria-pressed="${pattern[name].includes(i)}"></button>`
      ).join("");

      row.querySelectorAll(".step").forEach((btn, i) => {
        btn.addEventListener("click", () => {
          btn.classList.toggle("on");
          btn.setAttribute("aria-pressed", String(btn.classList.contains("on")));

          pattern[name] = [...row.querySelectorAll(".step")].flatMap(
            (b, j) => b.classList.contains("on") ? [j] : []
          );
        });
      });
    });

    let ctx = null;
    let timer = null;
    let current = 0;

    const bpm = $("bpm");
    const bpmValue = $("bpm-value");
    const status = $("beat-status");

    bpm?.addEventListener("input", () => {
      bpmValue.textContent = `${bpm.value} BPM`;
    });

    function sound(type, time) {
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === "kick") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(130, time);
        osc.frequency.exponentialRampToValueAtTime(42, time + .13);
        gain.gain.setValueAtTime(.9, time);
        gain.gain.exponentialRampToValueAtTime(.001, time + .18);
        osc.start(time);
        osc.stop(time + .19);
      } else if (type === "snare") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(190, time);
        gain.gain.setValueAtTime(.28, time);
        gain.gain.exponentialRampToValueAtTime(.001, time + .09);
        osc.start(time);
        osc.stop(time + .1);
      } else {
        osc.type = "square";
        osc.frequency.setValueAtTime(9000, time);
        gain.gain.setValueAtTime(.09, time);
        gain.gain.exponentialRampToValueAtTime(.001, time + .025);
        osc.start(time);
        osc.stop(time + .03);
      }
    }

    function tick() {
      const now = ctx.currentTime;

      tracks.forEach(t => {
        if (pattern[t].includes(current)) sound(t, now);
      });

      rows.forEach(row => {
        row.querySelectorAll(".step").forEach((b, i) => {
          b.classList.toggle("playing", i === current);
        });
      });

      current = (current + 1) % 16;
    }

    $("play-beat")?.addEventListener("click", async () => {
      if (timer) return;

      ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      await ctx.resume();

      current = 0;
      tick();

      timer = setInterval(tick, 60000 / Number(bpm.value) / 4);
      status.textContent = "Playing your loop";
    });

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }

      rows.forEach(r => {
        r.querySelectorAll(".step").forEach(b => b.classList.remove("playing"));
      });

      status.textContent = "Playback stopped";
    }

    $("stop-beat")?.addEventListener("click", stop);

    $("clear-beat")?.addEventListener("click", () => {
      stop();

      rows.forEach(r => {
        r.querySelectorAll(".step").forEach(b => {
          b.classList.remove("on");
          b.setAttribute("aria-pressed", "false");
        });
      });

      tracks.forEach(t => pattern[t] = []);
      status.textContent = "Pattern cleared";
    });
  }

  // Vocal recording: instrumental + microphone are routed to the same recording stream.
  const file = $("instrumental-file");

  if (file) {
    let audioCtx;
    let micStream;
    let micSource;
    let analyser;
    let raf;
    let recorder;
    let chunks = [];
    let mixDest;
    let mediaElementSource;

    const instrumental = $("instrumental-player");
    const micStatus = $("mic-status");
    const start = $("start-record");
    const stop = $("stop-record");
    const canvas = $("waveform");
    const canvasCtx = canvas.getContext("2d");

    let audioUrl = null;
    let recordingStart = 0;
    let clockTimer = null;
    let maxSeconds = 60;

    file.addEventListener("change", () => {
      if (file.files[0]) {
        instrumental.src = URL.createObjectURL(file.files[0]);
        instrumental.load();
        $("record-status").textContent = "Instrumental loaded. Enable your microphone next.";
      }

      updateReady();
    });

    $("duration").addEventListener("change", () => {
      maxSeconds = Number($("duration").value);
    });

    async function setupAudio() {
      if (micStream) return;

      try {
        micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          }
        });

        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        await audioCtx.resume();

        mixDest = audioCtx.createMediaStreamDestination();
        micSource = audioCtx.createMediaStreamSource(micStream);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 1024;

        micSource.connect(analyser);
        micSource.connect(mixDest);

        if (instrumental.src) {
          mediaElementSource = audioCtx.createMediaElementSource(instrumental);
          mediaElementSource.connect(mixDest);
          mediaElementSource.connect(audioCtx.destination);
        }

        micStatus.textContent = "Microphone ready";
        $("record-status").textContent = "Ready to record.";

        drawWave();
        updateReady();

      } catch (e) {
        micStatus.textContent = e.name === "NotAllowedError"
          ? "Microphone permission denied"
          : "Could not access microphone";

        $("record-status").textContent = "Check browser permissions and try again.";
      }
    }

    function drawWave() {
      if (!analyser || !canvas) return;

      const data = new Uint8Array(analyser.fftSize);

      function frame() {
        analyser.getByteTimeDomainData(data);

        const w = canvas.width;
        const h = canvas.height;

        canvasCtx.clearRect(0, 0, w, h);
        canvasCtx.strokeStyle = "#9b6bff";
        canvasCtx.lineWidth = 3;
        canvasCtx.beginPath();

        for (let i = 0; i < data.length; i++) {
          const x = i / data.length * w;
          const y = data[i] / 255 * h;

          if (i === 0) canvasCtx.moveTo(x, y);
          else canvasCtx.lineTo(x, y);
        }

        canvasCtx.stroke();
        raf = requestAnimationFrame(frame);
      }

      frame();
    }

    function updateReady() {
      start.disabled = !(micStream && file.files.length);
    }

    $("mic-check").addEventListener("click", setupAudio);

    start.addEventListener("click", async () => {
      if (!micStream || !file.files.length) return;

      await audioCtx.resume();

      chunks = [];
      instrumental.currentTime = 0;

      const mime = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4"
      ].find(t => MediaRecorder.isTypeSupported(t));

      try {
        recorder = new MediaRecorder(
          mixDest.stream,
          mime ? { mimeType: mime } : undefined
        );
      } catch (e) {
        $("record-status").textContent = "Recording is not supported in this browser.";
        return;
      }

      recorder.ondataavailable = e => {
        if (e.data.size) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, {
          type: recorder.mimeType || "audio/webm"
        });

        if (audioUrl) URL.revokeObjectURL(audioUrl);

        audioUrl = URL.createObjectURL(blob);
        $("recorded-player").src = audioUrl;
        $("download-recording").href = audioUrl;
        $("download-recording").classList.remove("hidden");

        $("record-status").textContent = "Recording ready. Play it back or download your file.";
      };

      recorder.start();
      instrumental.play().catch(() => {});

      recordingStart = Date.now();
      $("record-status").textContent = "Recording…";

      start.disabled = true;
      stop.disabled = false;

      clockTimer = setInterval(() => {
        const elapsed = Math.floor((Date.now() - recordingStart) / 1000);

        $("record-clock").textContent =
          `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;

        if (elapsed >= maxSeconds) finishRecording();
      }, 250);
    });

    function finishRecording() {
      if (recorder && recorder.state !== "inactive") recorder.stop();

      instrumental.pause();
      clearInterval(clockTimer);

      stop.disabled = true;
      start.disabled = false;

      $("record-clock").textContent = "Done";
    }

    stop.addEventListener("click", finishRecording);

    window.addEventListener("beforeunload", () => {
      if (micStream) micStream.getTracks().forEach(t => t.stop());
      if (raf) cancelAnimationFrame(raf);
    });
  }

  // Project list is local to this browser.
  if ($("project-form")) {
    const key = "mj-studios-projects-v1";
    const list = $("project-list");

    let projects = [];

    try {
      projects = JSON.parse(localStorage.getItem(key) || "[]");
    } catch (e) {}

    function render() {
      list.innerHTML = "";

      if (!projects.length) {
        list.innerHTML = '<p class="muted">No projects added yet.</p>';
        return;
      }

      projects.forEach((p, i) => {
        const item = document.createElement("div");
        item.className = "project-item";

        const info = document.createElement("span");
        const strong = document.createElement("strong");
        strong.textContent = p.name;

        const small = document.createElement("small");
        small.textContent = p.note || "No note added";

        info.append(strong, small);

        const del = document.createElement("button");
        del.className = "btn ghost small-btn";
        del.textContent = "Remove";

        del.addEventListener("click", () => {
          projects.splice(i, 1);
          save();
        });

        item.append(info, del);
        list.append(item);
      });
    }

    function save() {
      localStorage.setItem(key, JSON.stringify(projects));
      render();
    }

    $("project-form").addEventListener("submit", e => {
      e.preventDefault();

      projects.push({
        name: $("project-name").value.trim(),
        note: $("project-note").value.trim()
      });

      save();
      e.target.reset();
    });

    $("clear-projects").addEventListener("click", () => {
      if (confirm("Clear your project list from this browser?")) {
        projects = [];
        save();
      }
    });

    render();
  }

  // Opens a pre-filled email draft; no form data is sent by this website.
  $("sponsor-form")?.addEventListener("submit", e => {
    e.preventDefault();

    const value = id => $(id).value.trim();

    const subject = encodeURIComponent(
      "MJ STUDIOS partnership enquiry — " + value("company")
    );

    const body = encodeURIComponent(
      `Organisation: ${value("company")}\nContact: ${value("contact-name")}\nEmail: ${value("email")}\nInterest: ${value("interest")}\n\nMessage:\n${value("message")}`
    );

    window.location.href =
      `mailto:partnerships@mjstudios.example?subject=${subject}&body=${body}`;
  });
})();
