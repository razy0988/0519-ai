# AI 拔河比賽－小學數學乘法

這是可部署到 Vercel 的版本，包含：

- `index.html`：遊戲主畫面
- `api/feedback.js`：OpenRouter AI 個別學習建議
- `api/log.js`：將遊戲紀錄轉送到 Google Apps Script
- `vercel.json`：Vercel 設定
- `.env.example`：環境變數範例

## 部署方式

1. 把整個資料夾上傳到 GitHub。
2. 到 Vercel 匯入 GitHub 專案。
3. 在 Vercel Project Settings → Environment Variables 新增：

```text
AI_KEY=你的 OpenRouter API Key
GAS_URL=你的 Google Apps Script Web App URL
```

`GAS_URL` 可以先不設定，遊戲仍能運作，只是不會寫入 Google Sheet。

## 注意

`AI_KEY` 不要放在前端 `index.html`，只能放在 Vercel Environment Variables。
