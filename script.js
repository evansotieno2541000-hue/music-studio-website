<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Vocal Recording | MJ STUDIOS</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://unpkg.com/lucide@latest"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'sans-serif'],
            display: ['Plus Jakarta Sans', 'sans-serif'],
            mono: ['JetBrains Mono', 'monospace'],
          },
          colors: {
            studio: {
              bg: '#09090b',
              panel: '#121216',
              card: '#18181d',
              border: '#27272f',
              accent: '#8b5cf6',
              accentHover: '#7c3aed',
            }
          }
        }
      }
    }
  </script>
  <style>
    body {
      background-color: #09090b;
      color: #f4f4f5;
      background-image:
        radial-gradient(circle at 15% 0%, rgba(139, 92, 246, 0.08) 0%, transparent 45%),
        radial-gradient(circle at 85% 15%, rgba(6, 182, 212, 0.06) 0%, transparent 40%);
      min-height: 100vh;
    }
    ::-webkit-scrollbar { width: 8px; height: 8px; }
    ::-webkit-scrollbar-track { background: #09090b; }
    ::-webkit-scrollbar-thumb { background: #27272f; border-radius: 4px; }
    ::-webkit-scrollbar-thumb:hover { background: #3f3f46; }
  </style>
</head>
<body data-page="vocal" class="antialiased selection:bg-violet-500/30 selection:text-violet-200 flex flex-col">

  <!-- Top Navigation Header -->
  <header id="site-header" class="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      <a href="index.html" class="flex items-center gap-3">
        <div class="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-600/20">
          <i data-lucide="audio-waveform" class="w-5 h-5 text-white"></i>
        </div>
        <div>
          <span class="font-display font-extrabold tracking-tight text-lg text-white">MJ STUDIOS</span>
          <span class="hidden sm:inline-block ml-2 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-zinc-800 text-zinc-400 rounded border border-zinc-700/60">Workspace v2.0</span>
        </div>
      </a>

      <nav class="hidden lg:flex items-center gap-6 text-sm font-medium text-zinc-400">
        <a href="beat-creator.html" class="hover:text-white transition">01 / Beat Creator</a>
        <a href="vocal-recording.html" class="text-white flex items-center gap-1.5">
          <span class="w-1.5 h-1.5 rounded-full bg-violet-500"></span>
          02 / Vocals
        </a>
        <a href="mixing-studio.html" class="hover:text-white transition">03 / Mixing</a>
        <a href="mastering-studio.html" class="hover:text-white transition">04 / Mastering</a>
        <a href="projects.html" class="hover:text-white transition">My Projects</a>
      </nav>

      <div class="flex items-center gap-2">
        <a href="beat-creator.html" class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition">
          <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
          <span>Beat Studio</span>
        </a>
        <a href="mixing-studio.html" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-600/20 transition">
          <span>Mixing</span>
          <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
        </a>

        <!-- Mobile Menu Toggle -->
        <button id="menuBtn" type="button" aria-label="Toggle navigation" class="lg:hidden p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition cursor-pointer">
          <i data-lucide="menu" class="w-4 h-4"></i>
        </button>
      </div>
    </div>

    <!-- Mobile Navigation Drawer -->
    <div id="navigation" class="hidden lg:hidden border-t border-zinc-800/80 bg-zinc-950/95 px-4 py-3 space-y-1 text-sm font-medium text-zinc-300">
      <a href="index.html" class="block px-3 py-2 rounded-lg hover:bg-zinc-900 hover:text-white">Home</a>
      <a href="beat-creator.html" class="block px-3 py-2 rounded-lg hover:bg-zinc-900 hover:text-white">01 / Beat Creator</a>
      <a href="vocal-recording.html" class="block px-3 py-2 rounded-lg bg-violet-500/10 text-violet-300">02 / Vocal Recording</a>
      <a href="mixing-studio.html" class="block px-3 py-2 rounded-lg hover:bg-zinc-900 hover:text-white">03 / Mixing Studio</a>
      <a href="mastering-studio.html" class="block px-3 py-2 rounded-lg hover:bg-zinc-900 hover:text-white">04 / Mastering Studio</a>
      <a href="projects.html" class="block px-3 py-2 rounded-lg hover:bg-zinc-900 hover:text-white">My Projects</a>
    </div>
  </header>

  <!-- Main Workspace -->
  <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">

    <!-- Page Heading & Recording Telemetry -->
    <section class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-zinc-800/80">
      <div>
        <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-mono uppercase tracking-widest mb-3">
          <span class="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse"></span>
          02 / RECORD
        </div>
        <h1 class="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">Vocal Recording Room</h1>
        <p class="mt-2 text-zinc-400 text-sm sm:text-base max-w-2xl">
          Load your instrumental beat, set your session length, monitor live vocal waveforms, and record your performance mixed directly with your track.
        </p>
      </div>

      <!-- Quick Telemetry Pills -->
      <div class="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
        <div class="bg-zinc-900/90 border border-zinc-800/90 rounded-xl px-4 py-3">
          <div class="text-[11px] font-mono uppercase text-zinc-500">Status</div>
          <div id="status" class="text-sm sm:text-base font-mono font-semibold text-white mt-1 truncate">STUDIO READY</div>
        </div>
        <div class="bg-zinc-900/90 border border-zinc-800/90 rounded-xl px-4 py-3">
          <div class="text-[11px] font-mono uppercase text-violet-400/80">Elapsed</div>
          <div id="elapsedTime" class="text-lg sm:text-xl font-mono font-semibold text-violet-300 mt-0.5">00:00</div>
        </div>
        <div class="bg-zinc-900/90 border border-zinc-800/90 rounded-xl px-4 py-3">
          <div class="text-[11px] font-mono uppercase text-cyan-400/80">Remaining</div>
          <div id="remainingTime" class="text-lg sm:text-xl font-mono font-semibold text-cyan-400 mt-0.5">03:00</div>
        </div>
      </div>
    </section>

    <!-- Recording Studio Grid -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

      <!-- Left Column: Beat & Session Setup -->
      <div class="lg:col-span-5 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm space-y-5">
        <div class="flex items-center justify-between">
          <h2 class="font-display text-lg font-bold text-white flex items-center gap-2">
            <i data-lucide="settings-2" class="w-5 h-5 text-violet-400"></i>
            Session Setup
          </h2>
          <span class="text-[11px] font-mono text-zinc-500">BOOTH INPUT</span>
        </div>

        <!-- Instrumental Beat File Picker -->
        <div>
          <label for="beatInput" class="block text-xs font-medium uppercase tracking-wider text-zinc-400 mb-2">
            Instrumental Beat <span class="text-violet-400">*</span>
          </label>
          <label for="beatInput" class="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-700 hover:border-violet-500 bg-zinc-950/80 hover:bg-zinc-900/80 px-4 py-5 text-center cursor-pointer transition">
            <div class="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center">
              <i data-lucide="file-audio" class="w-5 h-5"></i>
            </div>
            <div>
              <span class="text-xs font-semibold text-white">Choose an audio beat file</span>
              <span class="block text-[11px] font-mono text-zinc-500 mt-0.5">MP3, WAV, OGG, M4A · Loops automatically</span>
            </div>
          </label>
          <input id="beatInput" type="file" accept="audio/*" class="hidden">

          <div id="beatDetails" class="hidden mt-3 rounded-xl bg-zinc-950 border border-zinc-800 p-3 space-y-2.5">
            <div class="flex items-center justify-between gap-2 text-xs">
              <span class="text-zinc-500 font-mono">LOADED BEAT:</span>
              <span id="beatName" class="font-mono font-medium text-cyan-300 truncate">No file selected</span>
            </div>
            <audio id="beatPlayer" controls class="w-full h-9 rounded-lg"></audio>
          </div>
        </div>

        <!-- Session Duration -->
        <div>
          <label for="songMinutes" class="block text-xs font-medium uppercase tracking-wider text-zinc-400 mb-1.5">
            Song Duration (Minutes)
          </label>
          <input
            id="songMinutes"
            type="number"
            min="0.1"
            max="60"
            step="0.1"
            value="3"
            class="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
          >
        </div>

        <!-- Microphone Status Pill -->
        <div class="rounded-xl bg-zinc-950/90 border border-zinc-800 p-3.5 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <span id="micIndicator" class="w-2.5 h-2.5 rounded-full bg-zinc-600 shrink-0 transition"></span>
            <span id="micStatus" class="text-xs font-mono text-zinc-400 truncate">Microphone standby</span>
          </div>
          <i data-lucide="mic" class="w-4 h-4 text-zinc-500 shrink-0"></i>
        </div>
      </div>

      <!-- Right Column: Live Booth, Waveform & Output -->
      <div class="lg:col-span-7 space-y-6">
        <div class="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span id="recordingLabel" class="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-zinc-400">
                STANDBY BOOTH
              </span>
              <h2 class="font-display text-xl font-bold text-white mt-0.5">Live Vocal Monitor</h2>
            </div>

            <div class="flex items-center gap-2.5">
              <button
                id="startBtn"
                type="button"
                disabled
                class="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:pointer-events-none text-white font-semibold text-xs uppercase tracking-wider px-4 py-2.5 shadow-lg shadow-violet-600/20 transition cursor-pointer"
              >
                <i data-lucide="mic" class="w-4 h-4"></i>
                <span>START RECORDING</span>
              </button>

              <button
                id="stopBtn"
                type="button"
                disabled
                class="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 hover:bg-rose-950/60 text-rose-300 border border-rose-500/30 disabled:opacity-40 disabled:pointer-events-none font-semibold text-xs uppercase tracking-wider px-4 py-2.5 transition cursor-pointer"
              >
                <i data-lucide="square" class="w-3.5 h-3.5"></i>
                <span>STOP</span>
              </button>
            </div>
          </div>

          <!-- Progress Bar -->
          <div class="space-y-1.5">
            <div class="w-full h-2 rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden">
              <div id="progressBar" class="h-full w-0 bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-200"></div>
            </div>
            <p id="recordingHint" class="text-xs font-mono text-zinc-400">
              Please select your instrumental beat.
            </p>
          </div>

          <!-- Live Waveform Canvas -->
          <div class="rounded-xl bg-zinc-950 border border-zinc-800/90 p-3">
            <canvas id="waveform" class="w-full h-44 rounded-lg block"></canvas>
          </div>
        </div>

        <!-- Recorded Take Output Container -->
        <div id="recordingResults"></div>
      </div>

    </section>
  </main>

  <!-- Footer -->
  <footer id="site-footer" class="border-t border-zinc-800/80 mt-16 py-6 text-center text-xs text-zinc-500">
    <div class="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
      <span>&copy; <span id="year"></span> MJ STUDIOS. Creative Production Suite.</span>
      <span class="font-mono text-zinc-600">CRAFTED FOR SOUND DESIGNERS &amp; ARTISTS</span>
    </div>
  </footer>

  <!-- MJ STUDIOS - RECORDING ENGINE -->
  <script>
    "use strict";

    (function () {
      const songMinutes = document.getElementById("songMinutes");

      const beatInput = document.getElementById("beatInput");
      const beatPlayer = document.getElementById("beatPlayer");
      const beatDetails = document.getElementById("beatDetails");
      const beatName = document.getElementById("beatName");

      const startBtn = document.getElementById("startBtn");
      const stopBtn = document.getElementById("stopBtn");

      const micStatus = document.getElementById("micStatus");
      const micIndicator = document.getElementById("micIndicator");

      const status = document.getElementById("status");

      const elapsedTime = document.getElementById("elapsedTime");
      const remainingTime = document.getElementById("remainingTime");
      const progressBar = document.getElementById("progressBar");

      const recordingLabel = document.getElementById("recordingLabel");
      const recordingHint = document.getElementById("recordingHint");

      const recordingResults = document.getElementById("recordingResults");

      const waveformCanvas = document.getElementById("waveform");
      const canvasContext = waveformCanvas.getContext("2d");

      const menuBtn = document.getElementById("menuBtn");
      const navigation = document.getElementById("navigation");

      document.getElementById("year").textContent = new Date().getFullYear();

      let audioContext = null;

      let microphoneStream = null;
      let microphoneSource = null;

      let beatSource = null;

      let analyser = null;
      let analyserData = null;

      let recordingDestination = null;

      let mediaRecorder = null;
      let recordingChunks = [];

      let beatObjectURL = null;

      let recordingActive = false;

      let recordingStartTime = 0;
      let recordingDuration = 0;

      let timerInterval = null;
      let animationFrame = null;

      let lastRecordingURL = null;

      /* =================================
         MOBILE NAVIGATION
      ================================= */

      if (menuBtn && navigation) {
        menuBtn.addEventListener("click", () => {
          navigation.classList.toggle("hidden");
          navigation.classList.toggle("active");
        });

        navigation.querySelectorAll("a").forEach(link => {
          link.addEventListener("click", () => {
            navigation.classList.add("hidden");
            navigation.classList.remove("active");
          });
        });
      }

      /* =================================
         HELPER: FORMAT TIME
      ================================= */

      function formatTime(totalSeconds) {
        const seconds = Math.max(0, Math.floor(totalSeconds));
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return (
          String(minutes).padStart(2, "0") +
          ":" +
          String(remainingSeconds).padStart(2, "0")
        );
      }

      /* =================================
         UPDATE RECORDING READINESS
      ================================= */

      function updateReadiness() {
        const minutes = Number(songMinutes.value);

        const validDuration =
          Number.isFinite(minutes) &&
          minutes >= 0.1 &&
          minutes <= 60;

        const beatSelected = beatInput.files.length > 0;

        startBtn.disabled =
          recordingActive ||
          !validDuration ||
          !beatSelected;

        if (!validDuration) {
          recordingHint.textContent =
            "Enter a duration between 0.1 and 60 minutes.";
        } else if (!beatSelected) {
          recordingHint.textContent =
            "Please select your instrumental beat.";
        } else {
          recordingHint.textContent =
            "Your studio is ready. Press START RECORDING.";
        }

        if (validDuration && !recordingActive) {
          remainingTime.textContent =
            formatTime(minutes * 60);
        }
      }

      songMinutes.addEventListener("input", updateReadiness);

      /* =================================
         SELECT INSTRUMENTAL BEAT
      ================================= */

      beatInput.addEventListener("change", () => {
        const file = beatInput.files[0];

        if (!file) return;

        if (!file.type.startsWith("audio/")) {
          alert("Please select a valid audio file.");
          beatInput.value = "";
          updateReadiness();
          return;
        }

        if (beatObjectURL) {
          URL.revokeObjectURL(beatObjectURL);
        }

        beatObjectURL = URL.createObjectURL(file);

        beatPlayer.src = beatObjectURL;
        beatPlayer.loop = true;
        beatPlayer.load();

        beatName.textContent = file.name;
        beatDetails.classList.remove("hidden");

        status.textContent = "BEAT SELECTED";

        updateReadiness();
      });

      /* =================================
         PREPARE AUDIO ENGINE
      ================================= */

      async function prepareAudioEngine() {
        if (!navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia) {
          throw new Error(
            "Microphone access requires HTTPS and a supported browser."
          );
        }

        if (!window.MediaRecorder) {
          throw new Error(
            "Your browser does not support audio recording."
          );
        }

        if (!audioContext) {
          const AudioContextClass =
            window.AudioContext ||
            window.webkitAudioContext;

          if (!AudioContextClass) {
            throw new Error(
              "Web Audio is not supported by your browser."
            );
          }

          audioContext = new AudioContextClass();

          analyser = audioContext.createAnalyser();
          analyser.fftSize = 2048;
          analyser.smoothingTimeConstant = 0.75;
          analyserData = new Uint8Array(analyser.fftSize);

          recordingDestination =
            audioContext.createMediaStreamDestination();

          beatSource =
            audioContext.createMediaElementSource(beatPlayer);

          beatSource.connect(audioContext.destination);
          beatSource.connect(recordingDestination);
        }

        await audioContext.resume();
      }

      /* =================================
         CONNECT MICROPHONE
      ================================= */

      async function connectMicrophone() {
        micStatus.textContent =
          "Waiting for microphone permission...";

        microphoneStream =
          await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true
            }
          });

        microphoneSource =
          audioContext.createMediaStreamSource(
            microphoneStream
          );

        microphoneSource.connect(analyser);
        microphoneSource.connect(recordingDestination);

        micStatus.textContent =
          "Microphone connected successfully.";

        micIndicator.classList.remove("bg-zinc-600");
        micIndicator.classList.add("bg-emerald-400", "shadow-sm", "shadow-emerald-400/70", "connected");
      }

      async function cleanupSession() {
        clearInterval(timerInterval);
        cancelAnimationFrame(animationFrame);

        if (microphoneSource) {
          microphoneSource.disconnect();
          microphoneSource = null;
        }

        if (microphoneStream) {
          microphoneStream.getTracks().forEach(track => track.stop());
          microphoneStream = null;
        }

        micIndicator.classList.remove("bg-emerald-400", "shadow-sm", "shadow-emerald-400/70", "connected");
        micIndicator.classList.add("bg-zinc-600");
      }

      /* =================================
         START RECORDING
      ================================= */

      startBtn.addEventListener("click", async () => {
        if (recordingActive) return;

        const minutes = Number(songMinutes.value);

        if (
          !Number.isFinite(minutes) ||
          minutes < 0.1 ||
          minutes > 60
        ) {
          alert("Choose a valid song duration.");
          return;
        }

        if (!beatInput.files.length) {
          alert("Please select your instrumental beat first.");
          return;
        }

        recordingDuration = minutes * 60;

        startBtn.disabled = true;

        status.textContent = "PREPARING STUDIO";

        recordingHint.textContent =
          "Preparing your recording session...";

        try {
          await prepareAudioEngine();
          await connectMicrophone();

          recordingChunks = [];

          const supportedFormats = [
            "audio/webm;codecs=opus",
            "audio/webm",
            "audio/mp4"
          ];

          const selectedFormat = supportedFormats.find(format => {
            return MediaRecorder.isTypeSupported(format);
          });

          const recorderOptions = selectedFormat
            ? { mimeType: selectedFormat }
            : {};

          mediaRecorder = new MediaRecorder(
            recordingDestination.stream,
            recorderOptions
          );

          mediaRecorder.addEventListener(
            "dataavailable",
            event => {
              if (event.data && event.data.size > 0) {
                recordingChunks.push(event.data);
              }
            }
          );

          mediaRecorder.addEventListener(
            "stop",
            saveRecording
          );

          beatPlayer.currentTime = 0;
          await beatPlayer.play();

          mediaRecorder.start();

          recordingActive = true;
          recordingStartTime = Date.now();

          startBtn.disabled = true;
          stopBtn.disabled = false;

          status.textContent = "RECORDING";
          status.className = "text-sm sm:text-base font-mono font-semibold text-rose-400 mt-1 truncate";

          recordingLabel.innerHTML = `<span class="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span> LIVE RECORDING`;
          recordingLabel.className = "inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-rose-400 active";

          recordingHint.textContent =
            "Your song is being recorded. Sing into your microphone!";

          startTimer();
          drawWaveform();
        } catch (error) {
          console.error("Recording error:", error);

          alert(
            "Could not start recording: " + error.message
          );

          await cleanupSession();

          status.textContent = "STUDIO READY";
          status.className = "text-sm sm:text-base font-mono font-semibold text-white mt-1 truncate";

          recordingHint.textContent =
            "Check microphone permission and try again.";

          updateReadiness();
        }
      });

      /* =================================
         RECORDING TIMER
      ================================= */

      function startTimer() {
