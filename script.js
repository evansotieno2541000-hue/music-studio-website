
"use strict";

/* ==========================
   ELEMENTS
========================== */

const audioInput = document.getElementById("audioInput");
const audioList = document.getElementById("audioList");

const micBtn = document.getElementById("micBtn");
const micStatus = document.getElementById("micStatus");

const recordBtn = document.getElementById("recordBtn");
const stopBtn = document.getElementById("stopBtn");

const recordings = document.getElementById("recordings");

const status = document.getElementById("status");

const recordIndicator =
    document.getElementById("recordIndicator");

const menuBtn = document.getElementById("menuBtn");
const navigation = document.querySelector(".navigation");

/* ==========================
   MOBILE MENU
========================== */

menuBtn.addEventListener("click", () => {
    navigation.classList.toggle("active");
});

navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        navigation.classList.remove("active");
    });
});

/* ==========================
   AUDIO FILE SELECTION
========================== */

let selectedAudioUrls = [];

audioInput.addEventListener("change", event => {

    const files = Array.from(event.target.files || []);

    if (files.length === 0) return;

    files.forEach(file => {

        if (!file.type.startsWith("audio/")) {
            return;
        }

        const audioUrl = URL.createObjectURL(file);

        selectedAudioUrls.push(audioUrl);

        const item = document.createElement("div");
        item.className = "audio-item";

        const fileName = document.createElement("p");
        fileName.textContent = file.name;

        const player = document.createElement("audio");
        player.controls = true;
        player.src = audioUrl;
        player.preload = "metadata";

        item.appendChild(fileName);
        item.appendChild(player);

        if (audioList.querySelector(".empty-message")) {
            audioList.innerHTML = "";
        }

        audioList.appendChild(item);

    });

    status.textContent = "AUDIO LOADED";

});

/* ==========================
   MICROPHONE ACCESS
========================== */

let microphoneStream = null;
let mediaRecorder = null;
let recordingChunks = [];

micBtn.addEventListener("click", async () => {

    if (!navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia) {

        micStatus.textContent =
            "Microphone access is unavailable. Use HTTPS or a supported browser.";

        return;
    }

    try {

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

        micStatus.textContent =
            "Microphone connected successfully!";

        micBtn.textContent = "MICROPHONE CONNECTED";

        micBtn.disabled = true;

        recordBtn.disabled = false;

        status.textContent = "MICROPHONE READY";

    } catch (error) {

        console.error("Microphone error:", error);

        if (error.name === "NotAllowedError") {
            micStatus.textContent =
                "Microphone permission denied. Check your browser settings.";
        } else if (error.name === "NotFoundError") {
            micStatus.textContent =
                "No microphone was detected.";
        } else {
            micStatus.textContent =
                "Could not access microphone: " + error.message;
        }

    }

});

/* ==========================
   AUDIO RECORDER
========================== */

recordBtn.addEventListener("click", () => {

    if (!microphoneStream) {
        micStatus.textContent =
            "Please connect your microphone first.";
        return;
    }

    if (!window.MediaRecorder) {
        micStatus.textContent =
            "Recording is not supported by this browser.";
        return;
    }

    try {

        const mimeTypes = [
            "audio/webm;codecs=opus",
            "audio/webm",
            "audio/mp4"
        ];

        const supportedType = mimeTypes.find(type =>
            MediaRecorder.isTypeSupported(type)
        );

        mediaRecorder = supportedType
            ? new MediaRecorder(microphoneStream, {
                mimeType: supportedType
            })
            : new MediaRecorder(microphoneStream);

        recordingChunks = [];

        mediaRecorder.addEventListener("dataavailable", event => {

            if (event.data && event.data.size > 0) {
                recordingChunks.push(event.data);
            }

        });

        mediaRecorder.addEventListener("stop", saveRecording);

        mediaRecorder.start();

        recordBtn.disabled = true;
        stopBtn.disabled = false;

        recordIndicator.classList.add("recording");
        recordIndicator.innerHTML =
            "<span></span> RECORDING IN PROGRESS";

        status.textContent = "RECORDING";

    } catch (error) {

        console.error(error);

        micStatus.textContent =
            "Could not start recording.";

    }

});

/* ==========================
   STOP RECORDING
========================== */

stopBtn.addEventListener("click", () => {

    if (mediaRecorder &&
        mediaRecorder.state !== "inactive") {

        mediaRecorder.stop();

    }

    recordBtn.disabled = false;
    stopBtn.disabled = true;

    recordIndicator.classList.remove("recording");

    recordIndicator.innerHTML =
        "<span></span> RECORDING STOPPED";

    status.textContent = "RECORDING SAVED";

});

/* ==========================
   SAVE RECORDING
========================== */

function saveRecording() {

    const mimeType =
        mediaRecorder.mimeType || "audio/webm";

    const extension = mimeType.includes("mp4")
        ? "mp4"
        : "webm";

    const audioBlob = new Blob(recordingChunks, {
        type: mimeType
    });

    const audioUrl = URL.createObjectURL(audioBlob);

    const recordingItem = document.createElement("div");

    recordingItem.className = "recording-item";

    const heading = document.createElement("h4");
    heading.textContent = "My Studio Recording";

    const player = document.createElement("audio");
    player.controls = true;
    player.src = audioUrl;

    const downloadLink = document.createElement("a");

    downloadLink.href = audioUrl;
    downloadLink.download =
        "studio-recording-" + Date.now() + "." + extension;

    downloadLink.textContent = "DOWNLOAD RECORDING";

    recordingItem.appendChild(heading);
    recordingItem.appendChild(player);
    recordingItem.appendChild(document.createElement("br"));
    recordingItem.appendChild(downloadLink);

    if (recordings.querySelector(".empty-message")) {
        recordings.innerHTML = "";
    }

    recordings.appendChild(recordingItem);

}

/* ==========================
   CLEAN UP MICROPHONE
========================== */

function releaseMicrophone() {

    if (mediaRecorder &&
        mediaRecorder.state !== "inactive") {

        mediaRecorder.stop();

    }

    if (microphoneStream) {

        microphoneStream.getTracks().forEach(track => {
            track.stop();
        });

        microphoneStream = null;

    }

    micBtn.disabled = false;
    micBtn.textContent = "ENABLE MICROPHONE";

    recordBtn.disabled = true;
    stopBtn.disabled = true;

    micStatus.textContent = "Microphone disconnected";

    status.textContent = "READY";

}

window.addEventListener("pagehide", () => {

    if (microphoneStream) {

        microphoneStream.getTracks().forEach(track => {
            track.stop();
        });

    }

    selectedAudioUrls.forEach(url => {
        URL.revokeObjectURL(url);
    });

});
