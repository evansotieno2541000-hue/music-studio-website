
"use strict";

/* =================================
   MJ STUDIOS - RECORDING ENGINE
================================= */


/* =================================
   GET WEBSITE ELEMENTS
================================= */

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


/* =================================
   RECORDING VARIABLES
================================= */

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

menuBtn.addEventListener("click", () => {

    navigation.classList.toggle("active");

});

navigation.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

        navigation.classList.remove("active");

    });

});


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

    /* Create audio context once */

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

        /* Create microphone analyser */

        analyser = audioContext.createAnalyser();

        analyser.fftSize = 2048;

        analyser.smoothingTimeConstant = 0.75;

        analyserData = new Uint8Array(
            analyser.fftSize
        );

        /* Create destination for final mixed recording */

        recordingDestination =
            audioContext.createMediaStreamDestination();

        /* Connect instrumental beat to audio engine */

        beatSource =
            audioContext.createMediaElementSource(beatPlayer);

        /* Send beat to speakers */

        beatSource.connect(audioContext.destination);

        /* Also send beat into the recording */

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

    /* Analyse microphone sound for waveform */

    microphoneSource.connect(analyser);

    /* Mix microphone into final recording */

    microphoneSource.connect(recordingDestination);

    micStatus.textContent =
        "Microphone connected successfully.";

    micIndicator.classList.add("connected");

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

        /* Prepare the audio system */

        await prepareAudioEngine();

        /* Ask user for microphone permission */

        await connectMicrophone();

        /* Reset previous recording data */

        recordingChunks = [];

        /* Select a recording format supported by the browser */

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

        /* Create recorder for microphone + instrumental mix */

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

        /* Start instrumental playback */

        beatPlayer.currentTime = 0;

        await beatPlayer.play();

        /* Start recording */

        mediaRecorder.start();

        recordingActive = true;

        recordingStartTime = Date.now();

        startBtn.disabled = true;

        stopBtn.disabled = false;

        status.textContent = "RECORDING";

        recordingLabel.textContent = "● LIVE RECORDING";

        recordingLabel.classList.add("active");

        recordingHint.textContent =
            "Your song is being recorded. Sing into your microphone!";

        /* Start timer */

        startTimer();

        /* Start live waveform */

        drawWaveform();

    } catch (error) {

        console.error("Recording error:", error);

        alert(
            "Could not start recording: " + error.message
        );

        await cleanupSession();

        status.textContent = "STUDIO READY";

        recordingHint.textContent =
            "Check microphone permission and try again.";

        updateReadiness();

    }

});


/* =================================
   RECORDING TIMER
================================= */

function startTimer() {

    clearInterval(timerInterval);

    timerInterval = setInterval(() => {

        if (!recordingActive) return;

        const elapsed =
            (Date.now() - recordingStartTime) / 1000;

        const remaining = Math.max(
            0,
            recordingDuration - elapsed
        );

        elapsedTime.textContent =
            formatTime(elapsed);

        remainingTime.textContent =
            formatTime(remaining);

        const progress = Math.min(
            100,
            (elapsed / recordingDuration) * 100
        );

        progressBar.style.width = progress + "%";

        /* Automatically stop at selected duration */

        if (elapsed >= recordingDuration) {

            stopRecording(true);

        }

    }, 200);

}


/* =================================
   LIVE AUDIO WAVEFORM
================================= */

function drawWaveform() {

    if (!recordingActive || !analyser) return;

    animationFrame = requestAnimationFrame(
        drawWaveform
    );

    const width = waveformCanvas.clientWidth;

    const height = waveformCanvas.clientHeight;

    const pixelRatio = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    const requiredWidth = Math.round(width * pixelRatio);

    const requiredHeight = Math.round(height * pixelRatio);

    if (
        waveformCanvas.width !== requiredWidth ||
        waveformCanvas.height !== requiredHeight
    ) {

        waveformCanvas.width = requiredWidth;

        waveformCanvas.height = requiredHeight;

    }

    canvasContext.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );

    /* Read actual microphone waveform */

    analyser.getByteTimeDomainData(analyserData);

    canvasContext.clearRect(0, 0, width, height);

    const center = height / 2;

    /* Center line */

    canvasContext.beginPath();

    canvasContext.strokeStyle = "#493455";

    canvasContext.lineWidth = 1;

    canvasContext.moveTo(0, center);

    canvasContext.lineTo(width, center);

    canvasContext.stroke();

    /* Draw sound wave */

    canvasContext.beginPath();

    canvasContext.strokeStyle = "#c084fc";

    canvasContext.lineWidth = 2.5;

    canvasContext.shadowBlur = 12;

    canvasContext.shadowColor = "#a855f7";

    const step = width / analyserData.length;

    for (
        let i = 0;
        i < analyserData.length;
        i++
    ) {

        const sample = (analyserData[i] - 128) / 128;

        /*
          Loud sounds have larger deviations
          from the center line.

          Quiet sounds have smaller deviations.
        */

        const y = center + sample * center * 0.95;

        const x = i * step;

        if (i === 0) {

            canvasContext.moveTo(x, y);

        } else {

            canvasContext.lineTo(x, y);

        }

    }

    canvasContext.stroke();

    canvasContext.shadowBlur = 0;

}


/* =================================
   STOP RECORDING
================================= */

stopBtn.addEventListener("click", () => {

    stopRecording(false);

});


function stopRecording(automatic = false) {

    if (!recordingActive) return;

    recordingActive = false;

    clearInterval(timerInterval);

    cancelAnimationFrame(animationFrame);

    stopBtn.disabled = true;

    recordingLabel.textContent = "RECORDING FINISHED";

    recordingLabel.classList.remove("active");

    status.textContent = "PROCESSING AUDIO";

    recordingHint.textContent = automatic
        ? "Your selected recording duration has been reached."
        : "You stopped the recording.";

    beatPlayer.pause();

    /* Stop MediaRecorder and preserve final audio data */

    if (
        mediaRecorder &&
        mediaRecorder.state !== "inactive"
    ) {

        mediaRecorder.stop();

    }

    /* Disconnect and stop microphone */

    if (microphoneSource) {

        microphoneSource.disconnect();

        microphoneSource = null;

    }

    if (microphoneStream) {

        microphoneStream.getTracks().forEach(track => {

            track.stop();

        });

        microphoneStream = null;

    }

    micIndicator.classList.remove("connected");

    micStatus.textContent = "Microphone disconnected";

    /* Reset buttons */

    updateReadiness();

    startBtn.disabled = !beatInput.files.length;

}


/* =================================
   SAVE FINISHED RECORDING
================================= */

function saveRecording() {

    if (!recordingChunks.length) {

        status.textContent = "NO AUDIO RECORDED";

        return;

    }

    const mimeType =
        mediaRecorder.mimeType || "audio/webm";

    const extension = mimeType.includes("mp4")
        ? "mp4"
        : "webm";

    /* Combine microphone and beat into one file */

    const audioBlob = new Blob(recordingChunks, {

        type: mimeType

    });

    const recordingURL =
        URL.createObjectURL(audioBlob);

    if (lastRecordingURL) {

        URL.revokeObjectURL(lastRecordingURL);

    }

    lastRecordingURL = recordingURL;

    /* Create result interface */

    const result = document.createElement("div");

    result.className = "recording-result";

    const heading = document.createElement("h4");

    heading.textContent = "MJ STUDIOS - MY NEW SONG";

    const description = document.createElement("p");

    description.textContent =
        "Your vocals and instrumental recording are ready.";

    description.style.color = "#b6a5c1";

    description.style.fontSize = "12px";

    description.style.marginBottom = "15px";

    const player = document.createElement("audio");

    player.controls = true;

    player.src = recordingURL;

    const download = document.createElement("a");

    download.href = recordingURL;

    download.download =
        "MJ-STUDIOS-RECORDING-" +
        Date.now() +
        "." +
        extension;

    download.className = "download-btn";

    download.textContent = "⬇ DOWNLOAD MY SONG";

    result.appendChild(heading);

    result.appendChild(description);

    result.appendChild(player);

    result.appendChild(download);

    recordingResults.innerHTML = "";

    recordingResults.appendChild(result);

    status.textContent = "RECORDING COMPLETE";

    recordingHint.textContent =
        "Your song is ready. Listen or download it!";

    elapsedTime.textContent =
        formatTime(recordingDuration);

    remainingTime.textContent = "00:00";

    progressBar.style.width = "100%";

}


/* =================================
   CLEAN UP WHEN PAGE IS CLOSED
================================= */

window.addEventListener("pagehide", () => {

    clearInterval(timerInterval);

    cancelAnimationFrame(animationFrame);

    if (microphoneStream) {

        microphoneStream.getTracks().forEach(track => {

            track.stop();

        });

    }

    if (audioContext && audioContext.state !== "closed") {

        audioContext.close();

    }

    if (beatObjectURL) {

        URL.revokeObjectURL(beatObjectURL);

    }

    if (lastRecordingURL) {

        URL.revokeObjectURL(lastRecordingURL);

    }

});


/* =================================
   INITIALIZE WEBSITE
================================= */

function drawIdleWaveform() {

    const width = waveformCanvas.clientWidth;

    const height = waveformCanvas.clientHeight;

    const pixelRatio = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    waveformCanvas.width = Math.round(width * pixelRatio);

    waveformCanvas.height = Math.round(height * pixelRatio);

    canvasContext.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );

    canvasContext.clearRect(0, 0, width, height);

    canvasContext.beginPath();

    canvasContext.strokeStyle = "#624477";

    canvasContext.lineWidth = 2;

    canvasContext.moveTo(0, height / 2);

    canvasContext.lineTo(width, height / 2);

    canvasContext.stroke();

}

window.addEventListener("resize", () => {

    if (!recordingActive) {

        drawIdleWaveform();

    }

});

drawIdleWaveform();

updateReadiness();
