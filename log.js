function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

module.exports = async function handler(req, res) {
  setCors(res);

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Only POST is allowed." });
  }

  try {
    const data = req.body || {};
    const gasUrl = process.env.GAS_URL;

    // 沒有設定 GAS_URL 時，仍回傳成功，方便先部署測試遊戲。
    if (!gasUrl) {
      return res.status(200).json({
        ok: true,
        saved: false,
        message: "GAS_URL is not set. Game can run, but data was not sent to Google Sheet."
      });
    }

    const gasResponse = await fetch(gasUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const text = await gasResponse.text();

    return res.status(200).json({
      ok: gasResponse.ok,
      saved: gasResponse.ok,
      gasStatus: gasResponse.status,
      gasResponse: text
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      saved: false,
      error: error.message
    });
  }
};
