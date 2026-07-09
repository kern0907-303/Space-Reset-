const FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLScweYHCScrqhoqUBDGuaKva8L8PAUGy_ZQAuO9qCV2qn1PIew/viewform";

const header = document.querySelector("[data-header]");
const formLink = document.querySelector("[data-form-link]");
const formStatus = document.querySelector("[data-form-status]");

const updateHeader = () => {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 24);
};

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

document.querySelectorAll("[data-upload-trigger]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    if (!formStatus) return;
    formStatus.textContent = "你正在查看上傳入口。按下「開啟上傳表單」會前往正式 Google 表單。";
  });
});

if (formLink) {
  formLink.addEventListener("click", (event) => {
    if (FORM_URL) {
      formLink.setAttribute("href", FORM_URL);
      formLink.setAttribute("target", "_blank");
      formLink.setAttribute("rel", "noopener");
      return;
    }

    event.preventDefault();
    if (formStatus) {
      formStatus.textContent = "目前還沒接 Google 表單網址。第一版先用來確認頁面流程與文案。";
    }
  });
}
