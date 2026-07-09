# Space Reset｜家居・店舖空間清理網站

第一版本地靜態網站。最新基準為：網站 CTA 已接上正式 Google 表單；填表通知採 Google Sheets Apps Script 直發 Telegram；第一版只收初步檢視資料，不直接收款、不承諾正式開案。

## 檔案

- `index.html`：首頁內容與銷售頁結構
- `styles.css`：網站視覺與響應式樣式
- `script.js`：導覽狀態與正式 Google 表單入口
- `assets/`：首屏照片與內部模板截圖
- `Google表單欄位與文案.md`：Google 表單欄位、說明文字與提交後訊息
- `Telegram填表通知設定.md`：有人填表後發 Telegram 通知的設定步驟
- `apps-script-telegram-notify.js`：貼到 Google Apps Script 的通知程式碼
- `一鍵建立Google表單說明.md`：用 Apps Script 自動建立表單與回覆試算表
- `create-space-reset-form-with-telegram.js`：建立 Google 表單、回覆試算表與 Telegram 觸發器的整合腳本

## 表單連結

正式 Google 表單已接入 `script.js`：

```js
const FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLScweYHCScrqhoqUBDGuaKva8L8PAUGy_ZQAuO9qCV2qn1PIew/viewform";
```

若之後重建表單，只需要把這個常數換成新的「表單填寫網址」。

## 第一版設計方向

- 視覺：空間診斷感，避免玄學、風水、室內設計公司感
- 語言：第一層白話，不提 TimeWaver
- CTA：先上傳資料，不要求直接購買；這是初步檢視入口，不等於正式開案
- 入口：家居空間清理 / 店舖空間整理

## 圖片來源

- Hero photo: Lisa Anna on Unsplash
- Diagnostic previews: Space Reset internal first-version templates
