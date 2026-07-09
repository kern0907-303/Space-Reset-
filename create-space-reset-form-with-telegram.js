const SPACE_RESET_FORM_TITLE = "Space Reset｜空間初步檢視資料上傳";
const SPACE_RESET_SHEET_TITLE = "Space Reset｜空間初步檢視回覆";
const TELEGRAM_API_BASE = "https://api.telegram.org/bot";

function setupSpaceResetForm() {
  const form = FormApp.create(SPACE_RESET_FORM_TITLE);
  form.setDescription([
    "請上傳你想請我們初步檢視的空間資料。",
    "",
    "你不需要先準備完整報告。照片、平面圖或手繪圖都可以。我們收到後會先看資料是否足夠，再回覆下一步。",
    "",
    "這份表單不是醫療、心理治療、裝修設計或風水保證；它的目的，是協助我們先了解空間現況與你最想看的問題。",
  ].join("\n"));
  form.setConfirmationMessage([
    "已收到你的 Space Reset 空間資料。",
    "",
    "我們會先看資料是否足夠，再回覆下一步。如果照片、平面圖或描述不足，可能會請你補充資料。",
    "",
    "提醒：這是初步檢視資料上傳，並不代表已正式開案。",
  ].join("\n"));
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(false);
  form.setAcceptingResponses(true);

  addMultipleChoice_(form, "填寫身份", ["客戶本人", "合作夥伴代填", "其他"], true);
  addText_(form, "姓名", "請填寫方便我們或夥伴辨識的姓名。", true);
  addText_(form, "聯絡方式", "WhatsApp、Email、電話或其他可聯絡方式。", true);
  addMultipleChoice_(form, "希望怎麼回覆你", ["WhatsApp", "Email", "由合作夥伴聯絡", "其他"], true);
  addMultipleChoice_(form, "空間類型", ["家居空間", "店舖", "工作室", "辦公室", "診所或美容院", "其他商業空間", "先不確定"], true);
  addText_(form, "空間名稱或所在區域", "例：銅鑼灣工作室、九龍住宅、尖沙咀店舖。", true);
  addCheckbox_(form, "你最想請我們看的重點", [
    "家裡很悶、回家不放鬆",
    "睡不安或容易累",
    "家人之間容易煩躁或起摩擦",
    "某個區域總是亂、卡住或不想靠近",
    "有人進店，卻很快離開",
    "收款、成交或預約容易卡",
    "員工或自己在現場很容易消耗",
    "空間搬遷、裝修或重新整理前想先看",
    "說不上來，但覺得這個空間不太對",
    "其他",
  ], "可複選。先選最有感的幾項即可，不需要全部都選。", true);
  addParagraph_(form, "請用幾句話描述目前狀況", "讓我們先知道你為什麼想看這個空間。", true);
  addParagraph_(form, "平面圖或手繪圖連結", "請貼 Google Drive、Dropbox、iCloud 或其他雲端連結。PDF / JPG / PNG 都可以。", false);
  addParagraph_(form, "空間照片連結", [
    "請盡量包含：",
    "1. 入口或大門",
    "2. 主要活動區域",
    "3. 走道或動線",
    "4. 收納、櫃台、床位、座位或工作區",
    "5. 你覺得最卡、最悶、最不舒服的位置",
    "",
    "請貼 Google Drive、Dropbox、iCloud 或其他雲端資料夾連結。照片不用修圖，能看清楚現場即可。",
  ].join("\n"), true);
  addParagraph_(form, "影片或其他雲端連結", "如果有影片、走拍、YouTube 私人連結或其他補充雲端資料，請貼在這裡。", false);
  addParagraph_(form, "補充資料連結", "舊平面圖、裝修圖、舊報告、其他資料。請貼 Google Drive、Dropbox、iCloud 或其他雲端連結。", false);
  addCheckbox_(form, "資料提供同意", [
    "我確認已取得空間資料提供同意，並同意我們使用這些資料做初步檢視",
  ], "", true);
  addParagraph_(form, "備註", "其他想補充的內容。", false);

  const spreadsheet = SpreadsheetApp.create(SPACE_RESET_SHEET_TITLE);
  form.setDestination(FormApp.DestinationType.SPREADSHEET, spreadsheet.getId());

  ScriptApp.newTrigger("onFormSubmit")
    .forSpreadsheet(spreadsheet)
    .onFormSubmit()
    .create();

  Logger.log(`表單編輯網址：${form.getEditUrl()}`);
  Logger.log(`表單填寫網址：${form.getPublishedUrl()}`);
  Logger.log(`回覆試算表：${spreadsheet.getUrl()}`);
}

function onFormSubmit(e) {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty("TELEGRAM_BOT_TOKEN");
  const chatId = props.getProperty("TELEGRAM_CHAT_ID");

  if (!token || !chatId) {
    Logger.log("Telegram token/chat id not set. Skipping Telegram notification.");
    return;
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

  sendTelegramMessage_(token, chatId, [
    "<b>Space Reset 測試通知</b>",
    "",
    "如果你看到這則訊息，代表 Telegram 通知已經接通。",
  ].join("\n"));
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

function addText_(form, title, helpText, required) {
  form.addTextItem()
    .setTitle(title)
    .setHelpText(helpText || "")
    .setRequired(required);
}

function addParagraph_(form, title, helpText, required) {
  form.addParagraphTextItem()
    .setTitle(title)
    .setHelpText(helpText || "")
    .setRequired(required);
}

function addMultipleChoice_(form, title, choices, required) {
  form.addMultipleChoiceItem()
    .setTitle(title)
    .setChoiceValues(choices)
    .setRequired(required);
}

function addCheckbox_(form, title, choices, helpText, required) {
  form.addCheckboxItem()
    .setTitle(title)
    .setHelpText(helpText || "")
    .setChoiceValues(choices)
    .setRequired(required);
}

function buildSpaceResetMessage_(namedValues, spreadsheetUrl) {
  const line = (label, key) => {
    const value = valueFromNamedValues_(namedValues, key);
    if (!value) return "";
    return `<b>${escapeHtml_(label)}：</b>${escapeHtml_(value)}`;
  };

  return [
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
    line("平面圖或手繪圖連結", "平面圖或手繪圖連結"),
    line("空間照片連結", "空間照片連結"),
    line("影片或其他雲端連結", "影片或其他雲端連結"),
    line("補充資料連結", "補充資料連結"),
    line("備註", "備註"),
    "",
    `<b>回覆表：</b>${escapeHtml_(spreadsheetUrl)}`,
    "",
    "請到 Google Sheets 查看完整回覆與雲端資料連結。",
  ].filter(Boolean).join("\n");
}

function sendTelegramMessage_(token, chatId, text) {
  const response = UrlFetchApp.fetch(`${TELEGRAM_API_BASE}${token}/sendMessage`, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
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
