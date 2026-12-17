const { onRequest } = require("firebase-functions/v2/https");
const crypto = require("node:crypto");

function applyCors(req, res) {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return true;
  }
  return false;
}

function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID || process.env.key_id || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || process.env.key_secret || "";
  return { keyId, keySecret };
}

exports.createRazorpayOrder = onRequest({ secrets: ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET"] }, async (req, res) => {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { keyId, keySecret } = getRazorpayCredentials();
  if (!keyId || !keySecret) {
    res.status(500).json({ error: "Razorpay server credentials are not configured." });
    return;
  }

  const { amountInRupees, currency = "INR", receipt, notes = {} } = req.body || {};
  const numericAmount = Number(amountInRupees);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    res.status(400).json({ error: "Invalid payment amount." });
    return;
  }

  try {
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Math.round(numericAmount * 100),
        currency,
        receipt: String(receipt || `NIV-${Date.now()}`).slice(0, 40),
        notes,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      res.status(response.status).json({ error: data?.error?.description || "Failed to create Razorpay order." });
      return;
    }

    res.status(200).json({
      orderId: data.id,
      amount: data.amount,
      currency: data.currency,
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : "Order creation error." });
  }
});

exports.verifyRazorpayPayment = onRequest({ secrets: ["RAZORPAY_KEY_SECRET"] }, async (req, res) => {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { keySecret } = getRazorpayCredentials();
  if (!keySecret) {
    res.status(500).json({ verified: false, error: "Razorpay secret is not configured." });
    return;
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    res.status(400).json({ verified: false, error: "Missing Razorpay payment verification fields." });
    return;
  }

  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedSignature, "utf8");
  const actualBuf = Buffer.from(String(razorpay_signature), "utf8");
  const verified =
    expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);

  if (!verified) {
    res.status(400).json({ verified: false, error: "Invalid payment signature." });
    return;
  }

  res.status(200).json({ verified: true });
});
