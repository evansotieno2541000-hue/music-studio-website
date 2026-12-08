const express = require("express");
const { execFile, spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

const YTDLP_BIN = process.env.YTDLP_BIN || "yt-dlp";
const FFMPEG_BIN = process.env.FFMPEG_BIN || "ffmpeg";

const VIDEO_FORMAT_MAP = {
  "1080p": "bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[height<=1080][ext=mp4]/best",
  "720p": "bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/best",
  "480p": "bestvideo[height<=480][ext=mp4]+bestaudio[ext=m4a]/best[height<=480][ext=mp4]/best",
  "360p": "bestvideo[height<=360][ext=mp4]+bestaudio[ext=m4a]/best[height<=360][ext=mp4]/best"
};

function sanitizeSlug(name) {
  return String(name || "mj-studios-media")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "") || "mj-studios-media";
}

function formatDuration(seconds) {
  const total = Number(seconds);
  if (!Number.isFinite(total) || total <= 0) return "00:00";
  const mins = Math.floor(total / 60);
  const secs = Math.floor(total % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function runYtDlpJson(args) {
  return new Promise((resolve, reject) => {
    execFile(YTDLP_BIN, args, { maxBuffer: 15 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) {
        return reject(new Error((stderr && stderr.trim()) || err.message || "yt-dlp failed"));
      }
      const entries = stdout
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          try {
            return JSON.parse(line);
          } catch (_) {
            return null;
          }
        })
        .filter(Boolean);
      resolve(entries);
    });
  });
}

app.post("/api/send-sms", async (req, res) => {
  const { to, message, type } = req.body || {};
  const rawRecipient = (to || process.env.DEFAULT_SMS_PHONE || "").trim();
  const cleanRecipient = rawRecipient.replace(/[^+\d]/g, "").replace(/^\+/, "");

  if (!cleanRecipient || !message) {
    return res.status(400).json({ ok: false, error: "Recipient phone and message are required." });
  }

  const apiUrl = process.env.SMS_API_URL;
  const apiKey =
    process.env.SMS_AUTH_TOKEN ||
    (type === "onboarding" ? process.env.SMS_ONBOARDING_KEY : process.env.SMS_AUTO_KEY);

  if (!apiUrl || !apiKey) {
    return res.status(500).json({ ok: false, error: "SMS_API_URL or SMS API key is not configured on the server." });
  }

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": `App ${apiKey}`
      },
      body: JSON.stringify({
        messages: [
          {
            destinations: [{ to: cleanRecipient }],
            from: process.env.SMS_SENDER_ID || "MJSTUDIOS",
            text: message
          }
        ]
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const errMsg =
        (data.requestError &&
          data.requestError.serviceException &&
          data.requestError.serviceException.text) ||
        data.message ||
        "Infobip SMS API rejected request.";
      return res.status(response.status).json({ ok: false, error: errMsg, details: data });
    }

    return res.json({ ok: true, data });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || "Failed to reach Infobip SMS API." });
  }
});

app.get("/api/yt/suggest", async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (!q) {
    return res.json({ ok: true, suggestions: [] });
  }

  try {
    const suggestUrl = `https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=${encodeURIComponent(q)}`;
    const response = await fetch(suggestUrl);
    const data = await response.json().catch(() => []);
    const list = Array.isArray(data) && Array.isArray(data[1]) ? data[1].slice(0, 8) : [];
    return res.json({ ok: true, suggestions: list });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || "Failed to fetch suggestions." });
  }
});

app.get("/api/yt/search", async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (!q) {
    return res.status(400).json({ ok: false, error: "Query or YouTube URL is required." });
  }

  const isUrl = /^https?:\/\//i.test(q);
  const target = isUrl ? q : `ytsearch6:${q}`;
  const args = ["--dump-single-json", "--flat-playlist", "--no-warnings", target];

  try {
    const rawList = await runYtDlpJson(args);
    const root = rawList[0] || {};
    const entries = Array.isArray(root.entries) && root.entries.length ? root.entries : rawList;

    const items = entries.slice(0, 6).map((entry, idx) => {
      const id = entry.id || `yt-${idx}`;
      const videoUrl = entry.webpage_url || entry.url || (entry.id ? `https://www.youtube.com/watch?v=${entry.id}` : q);
      const title = entry.title || q;
      const lowerTitle = title.toLowerCase();
      const kind = lowerTitle.includes("beat") || lowerTitle.includes("instrumental")
        ? "BEAT"
        : lowerTitle.includes("song") || lowerTitle.includes("audio") || lowerTitle.includes("lyrics")
          ? "SONG"
          : "VIDEO";

      return {
        id,
        kind,
        title,
        channel: entry.uploader || entry.channel || "YouTube",
        duration: formatDuration(entry.duration),
        thumbnail:
          entry.thumbnail ||
          (Array.isArray(entry.thumbnails) && entry.thumbnails[0] && entry.thumbnails[0].url) ||
          (entry.id ? `https://i.ytimg.com/vi/${entry.id}/hqdefault.jpg` : ""),
        url: videoUrl
      };
    });

    return res.json({ ok: true, items });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || "Failed to search YouTube." });
  }
});

app.post("/api/yt/download", async (req, res) => {
  const { url, type, quality, title } = req.body || {};
  if (!url || !/^https?:\/\//i.test(String(url))) {
    return res.status(400).json({ ok: false, error: "Valid YouTube video URL is required." });
  }

  const mediaType = type === "audio" ? "audio" : "video";
  const chosenQuality = String(quality || (mediaType === "audio" ? "320k" : "720p"));
  const baseSlug = sanitizeSlug(title || "mj-studios-media");
  const tempId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const tmpDir = os.tmpdir();

  try {
    if (mediaType === "audio") {
      const ext = chosenQuality === "wav" ? "wav" : chosenQuality === "256k" ? "m4a" : "mp3";
      const outPath = path.join(tmpDir, `${tempId}.${ext}`);
      const args = [
        "-x",
        "--audio-format",
        ext,
        "--ffmpeg-location",
        FFMPEG_BIN,
        "--no-warnings",
        "-o",
        outPath,
        String(url)
      ];

      if (ext === "mp3" || ext === "m4a") {
        const bitrate = ["320k", "256k", "192k", "128k"].includes(chosenQuality) ? chosenQuality : "320k";
        args.splice(2, 0, "--audio-quality", bitrate);
      }

      await new Promise((resolve, reject) => {
        execFile(YTDLP_BIN, args, { maxBuffer: 15 * 1024 * 1024 }, (err, _stdout, stderr) => {
          if (err) return reject(new Error((stderr && stderr.trim()) || err.message || "Audio conversion failed"));
          resolve();
        });
      });

      const finalFile = fs.existsSync(outPath)
        ? outPath
        : fs.readdirSync(tmpDir).map((f) => path.join(tmpDir, f)).find((p) => p.startsWith(path.join(tmpDir, tempId)));

      if (!finalFile || !fs.existsSync(finalFile)) {
        return res.status(500).json({ ok: false, error: "Converted audio file was not generated." });
      }

      const filename = `${baseSlug}-${chosenQuality}.${ext}`;
      const mimeType = ext === "wav" ? "audio/wav" : ext === "m4a" ? "audio/mp4" : "audio/mpeg";
      res.setHeader("Content-Type", mimeType);
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

      const stream = fs.createReadStream(finalFile);
      stream.on("close", () => fs.unlink(finalFile, () => {}));
      stream.pipe(res);
      return;
    }

    const outPath = path.join(tmpDir, `${tempId}.mp4`);
    const fmtSelector = VIDEO_FORMAT_MAP[chosenQuality] || VIDEO_FORMAT_MAP["720p"];
    const args = [
      "-f",
      fmtSelector,
      "--merge-output-format",
      "mp4",
      "--ffmpeg-location",
      FFMPEG_BIN,
      "--no-warnings",
      "-o",
      outPath,
      String(url)
    ];

    const child = spawn(YTDLP_BIN, args);
    let errText = "";
    child.stderr.on("data", (chunk) => {
      errText += chunk.toString();
    });

    child.on("close", (code) => {
      if (code !== 0 || !fs.existsSync(outPath)) {
        if (fs.existsSync(outPath)) fs.unlink(outPath, () => {});
        return res.status(500).json({ ok: false, error: errText.trim() || "Video download failed." });
      }

      const filename = `${baseSlug}-${chosenQuality}.mp4`;
      res.setHeader("Content-Type", "video/mp4");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

      const stream = fs.createReadStream(outPath);
      stream.on("close", () => fs.unlink(outPath, () => {}));
      stream.pipe(res);
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || "Download handler error." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`MJ STUDIOS server running on port ${port}`));
