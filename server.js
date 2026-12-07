const express = require("express");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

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

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`MJ STUDIOS server running on http://localhost:${port}`));
