export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const { to, message, type } = req.body || {};
  const rawRecipient = (to || process.env.DEFAULT_SMS_PHONE || "").trim();
  const cleanRecipient = rawRecipient.replace(/[^+\d]/g, "").replace(/^\+/, "");
  const apiUrl = process.env.SMS_API_URL;
  const apiKey =
    process.env.SMS_AUTH_TOKEN ||
    (type === "onboarding" ? process.env.SMS_ONBOARDING_KEY : process.env.SMS_AUTO_KEY);

  if (!cleanRecipient || !message) {
    return res.status(400).json({ ok: false, error: "Recipient phone and message are required." });
  }

  if (!apiUrl || !apiKey) {
    return res.status(500).json({ ok: false, error: "SMS environment variables are not set." });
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
    return res.status(response.status).json({ ok: response.ok, data });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || "Failed to reach SMS provider." });
  }
}
