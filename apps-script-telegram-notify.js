const TELEGRAM_API_BASE = "https://api.telegram.org/bot";

function onFormSubmit(e) {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty("TELEGRAM_BOT_TOKEN");
  const chatId = props.getProperty("TELEGRAM_CHAT_ID");

  if (!token || !chatId) {
    throw new Error("Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID in Script properties.");
  }

  const namedValues = (e && e.namedValues) || {};
  const spreadsheetUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl();

  const message = buildSpaceResetMessage_(namedValues, spreadsheetUrl);
  sendTelegramMessage_(token, chatId, message);
}

function testTelegramNotification() {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty("TELEGRAM_BOT_TOKEN");
  const chatId = props.getProperty("TELEGRAM_CHAT_ID");

  if (!token || !chatId) {
    throw new Error("Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID in Script properties.");
  }

  const testMessage = [
    "<b>Space Reset 測試通知</b>",
    "",
    "如果你看到這則訊息，代表 Telegram 通知已經接通。",
  ].join("\n");

  sendTelegramMessage_(token, chatId, testMessage);
}

function getTelegramChatId() {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty("TELEGRAM_BOT_TOKEN");

  if (!token) {
    throw new Error("Missing TELEGRAM_BOT_TOKEN in Script properties.");
  }

  const response = UrlFetchApp.fetch(`${TELEGRAM_API_BASE}${token}/getUpdates`, {
    method: "get",
    muteHttpExceptions: true,
  });

  Logger.log(response.getContentText());
}

function buildSpaceResetMessage_(namedValues, spreadsheetUrl) {
  const line = (label, key) => {
    const value = valueFromNamedValues_(namedValues, key);
    if (!value) return "";
    return `<b>${escapeHtml_(label)}：</b>${escapeHtml_(value)}`;
  };

  const lines = [
    "<b>Space Reset 有新的空間資料上傳</b>",
    "",
    line("填寫身份", "填寫身份"),
    line("姓名", "姓名"),
    line("聯絡方式", "聯絡方式"),
    line("希望回覆方式", "希望怎麼回覆你"),
    line("空間類型", "空間類型"),
    line("空間名稱或所在區域", "空間名稱或所在區域"),
    line("想看的重點", ["你最想請我們看的重點", "你最想請 " + "E" + "rick" + " 看的重點"]),
    line("目前狀況", "請用幾句話描述目前狀況"),
    line("影片或雲端連結", "影片或雲端連結"),
    line("備註", "備註"),
    "",
    `<b>回覆表：</b>${escapeHtml_(spreadsheetUrl)}`,
    "",
    "請到 Google Sheets 查看照片、平面圖與補充資料。",
  ].filter(Boolean);

  return lines.join("\n");
}

function sendTelegramMessage_(token, chatId, text) {
  const url = `${TELEGRAM_API_BASE}${token}/sendMessage`;
  const payload = {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
  };

  const response = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  });

  const status = response.getResponseCode();
  if (status < 200 || status >= 300) {
    throw new Error(`Telegram send failed: ${status} ${response.getContentText()}`);
  }
}

function valueFromNamedValues_(namedValues, key) {
  if (Array.isArray(key)) {
    for (const candidate of key) {
      const candidateValue = valueFromNamedValues_(namedValues, candidate);
      if (candidateValue) return candidateValue;
    }
    return "";
  }

  const value = namedValues[key];
  if (Array.isArray(value)) return value.filter(Boolean).join("、").trim();
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function escapeHtml_(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
