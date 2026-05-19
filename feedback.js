const MODEL = "openrouter/free";

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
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
    const apiKey = process.env.AI_KEY;

    if (!apiKey) {
      return res.status(200).json({
        feedback: "目前尚未設定 AI_KEY，因此先顯示本機學習摘要。"
      });
    }

    const data = req.body || {};
    const student = data.student || {};
    const result = data.result || {};
    const history = Array.isArray(data.history) ? data.history : [];

    const wrongItems = history
      .filter(item => !item.correct)
      .slice(0, 8)
      .map(item => `${item.question} 學生答案：${item.userAnswer}，正確答案：${item.answer}`)
      .join("；");

    const prompt = `
你是國小低年級數學老師。請根據學生的乘法拔河遊戲紀錄，給一段簡短、溫和、具體的學習建議。
請使用繁體中文，80字以內，不要列太多點，不要責備學生。

學生資料：
班級：${student.className || ""}
座號：${student.seat || ""}
姓名：${student.name || ""}

遊戲結果：
玩家分數：${result.playerScore}
電腦分數：${result.computerScore}
正確率：${result.accuracy}%
總題數：${result.totalQuestions}
答對題數：${result.correctCount}
超時題數：${result.skippedCount}

需要注意的題目：
${wrongItems || "沒有明顯錯題"}
`;

    const openRouterResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://vercel.com",
        "X-Title": "Tug Of War Math Game"
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: "你是一位友善的國小數學老師。" },
          { role: "user", content: prompt }
        ],
        temperature: 0.7
      })
    });

    if (!openRouterResponse.ok) {
      const errorText = await openRouterResponse.text();
      return res.status(200).json({
        feedback: "AI 回饋暫時無法產生，但遊戲紀錄已完成。",
        detail: errorText
      });
    }

    const responseData = await openRouterResponse.json();
    const feedback = responseData?.choices?.[0]?.message?.content?.trim();

    return res.status(200).json({
      feedback: feedback || "這次表現不錯，下一次可以繼續練習不熟的乘法題。"
    });
  } catch (error) {
    return res.status(200).json({
      feedback: "AI 回饋暫時無法產生，但可以先依照錯題與超時題目練習。",
      error: error.message
    });
  }
};
