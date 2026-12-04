(() => {
  "use strict";

  // Автообновление работает на GitHub Pages / HTTPS. При открытии HTML как file://
  // браузер обычно блокирует сетевые запросы, поэтому проверка там отключена.
  if (!/^https?:$/.test(location.protocol)) return;

  const VERSION = "1.0.0";
  const VERSION_URL = new URL("./version.json", location.href);
  let noticeShown = false;

  async function checkForUpdate() {
    try {
      const url = new URL(VERSION_URL.href);
      url.searchParams.set("_", String(Date.now()));
      const response = await fetch(url.href, {
        cache: "no-store",
        headers: { "Accept": "application/json" }
      });
      if (!response.ok) return;

      const data = await response.json();
      if (!data || typeof data.version !== "string" || data.version === VERSION || noticeShown) return;

      noticeShown = true;
      showUpdateNotice(data.message || "Доступна новая версия игры.");
    } catch (error) {
      // Сеть недоступна или GitHub Pages ещё публикует обновление — попробуем позже.
    }
  }

  function showUpdateNotice(message) {
    if (!document.body || document.getElementById("railmotion-update-notice")) return;

    const style = document.createElement("style");
    style.textContent = `
      #railmotion-update-notice {
        position: fixed; z-index: 999999; left: 50%; bottom: 22px;
        transform: translateX(-50%); width: min(460px, calc(100vw - 28px));
        box-sizing: border-box; padding: 14px 16px; border-radius: 14px;
        background: #171d27; color: #fff; border: 1px solid #53647b;
        box-shadow: 0 12px 40px #0009; font: 14px/1.4 Arial, sans-serif;
      }
      #railmotion-update-notice button {
        margin-top: 10px; padding: 9px 14px; border: 0; border-radius: 8px;
        background: #e6b94f; color: #171717; font-weight: 700; cursor: pointer;
      }`;
    document.head.appendChild(style);

    const box = document.createElement("div");
    box.id = "railmotion-update-notice";
    const text = document.createElement("div");
    text.textContent = message + " Текущий прогресс в этом браузере сохраняется.";
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Обновить игру";
    button.addEventListener("click", () => {
      const target = new URL(location.href);
      target.searchParams.set(" обновление", Date.now().toString());
      location.replace(target.href);
    });
    box.append(text, button);
    document.body.appendChild(box);
  }

  // Проверка сразу после загрузки и затем раз в минуту.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", checkForUpdate, { once: true });
  } else {
    checkForUpdate();
  }
  window.setInterval(checkForUpdate, 60 * 1000);
})();
