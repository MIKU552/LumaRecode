(() => {
  const hosts = ["www.miku552.top", "lumarecode.miku552.top", "hexo.miku552.top"];
  if (location.protocol !== "https:" || !hosts.includes(location.hostname)) return;

  const id = "G-4VVQZXGPJ8";
  const storageKey = "miku552.analytics-consent.v1";
  const optOut = "ga-disable-" + id;
  const cookiePrefix = "miku552";
  const denied = {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied"
  };
  const labels = {
    en: {
      settings: "Cookie settings",
      summary: "Allow Google Analytics to measure visits and how the site is used. You can change your choice here at any time.",
      detailsLabel: "Analytics details",
      details: "Cloudflare Web Analytics measures traffic and performance without analytics cookies.",
      privacy: "Google’s data use",
      allow: "Allow analytics",
      deny: "Decline analytics",
      close: "Close cookie settings"
    },
    zh: {
      settings: "Cookie 设置",
      summary: "允许 Google Analytics 统计访问和页面使用情况。你可以随时在这里更改选择。",
      detailsLabel: "统计详情",
      details: "Cloudflare Web Analytics 提供访问量和网页性能统计，无需使用统计 Cookie。",
      privacy: "Google 如何使用数据",
      allow: "允许统计",
      deny: "拒绝统计",
      close: "关闭 Cookie 设置"
    },
    ja: {
      settings: "Cookie の設定",
      summary: "Google Analytics によるアクセス数とサイトの利用状況の測定を許可できます。設定はいつでも変更できます。",
      detailsLabel: "アクセス解析の詳細",
      details: "Cloudflare Web Analytics は、アクセス数とページのパフォーマンスの測定に解析用 Cookie を使用しません。",
      privacy: "Google によるデータの利用",
      allow: "解析を許可",
      deny: "解析を拒否",
      close: "Cookie の設定を閉じる"
    },
    es: {
      settings: "Preferencias de cookies",
      summary: "Permite que Google Analytics mida las visitas y el uso del sitio. Puedes cambiar tu elección aquí en cualquier momento.",
      detailsLabel: "Detalles del análisis",
      details: "Cloudflare Web Analytics mide el tráfico y el rendimiento sin cookies de analítica.",
      privacy: "Uso de datos por Google",
      allow: "Permitir análisis",
      deny: "Rechazar análisis",
      close: "Cerrar las preferencias"
    }
  };

  let choice = "";
  let googleTag;
  let lastPage = "";
  let opener;
  let dismissed = false;

  const panel = document.createElement("section");
  panel.className = "cookie-panel";
  panel.id = "cookie-preferences";
  panel.hidden = true;
  panel.tabIndex = -1;
  panel.setAttribute("aria-labelledby", "cookie-title");
  panel.innerHTML = `
    <div class="cookie-header">
      <h2 id="cookie-title"></h2>
      <button class="cookie-close" type="button">×</button>
    </div>
    <p class="cookie-summary"></p>
    <details class="cookie-details">
      <summary></summary>
      <p><span></span> <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer"></a></p>
    </details>
    <div class="cookie-actions">
      <button type="button" data-cookie-choice="deny"></button>
      <button type="button" data-cookie-choice="allow"></button>
    </div>`;
  document.body.append(panel);

  const triggers = document.querySelectorAll("[data-analytics-settings]");
  const allow = panel.querySelector('[data-cookie-choice="allow"]');
  const decline = panel.querySelector('[data-cookie-choice="deny"]');
  const close = panel.querySelector(".cookie-close");

  function render() {
    const section = document.getElementById(location.hash.slice(1));
    const lang = section?.lang || document.documentElement.lang;
    const copy = labels[lang.toLowerCase().split("-")[0]] || labels.en;
    panel.lang = lang || "en";
    panel.querySelector("h2").textContent = copy.settings;
    panel.querySelector(".cookie-summary").textContent = copy.summary;
    panel.querySelector(".cookie-details summary").textContent = copy.detailsLabel;
    panel.querySelector(".cookie-details span").textContent = copy.details;
    panel.querySelector(".cookie-details a").textContent = copy.privacy;
    allow.textContent = copy.allow;
    decline.textContent = copy.deny;
    close.setAttribute("aria-label", copy.close);
    for (const trigger of triggers) {
      trigger.textContent = copy.settings;
      trigger.setAttribute("aria-controls", panel.id);
      trigger.setAttribute("aria-expanded", String(!panel.hidden));
      trigger.hidden = false;
    }
  }

  function readChoice() {
    try {
      const value = localStorage.getItem(storageKey);
      return value === "allow" || value === "deny" ? value : "";
    } catch {
      return "";
    }
  }

  function clearAnalyticsCookies() {
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.split("=")[0].trim();
      if (name === cookiePrefix + "_ga" || name === cookiePrefix + "_ga_" + id.slice(2)) {
        document.cookie = name + "=; Max-Age=0; Path=/; Secure; SameSite=Lax";
      }
    }
  }

  function clearLegacyCookies() {
    const streamCookie = "_ga_" + id.slice(2);
    if (!document.cookie.split(";").some(cookie => cookie.trim().startsWith(streamCookie + "="))) return;
    for (const name of ["_ga", streamCookie]) {
      document.cookie = name + "=; Max-Age=0; Domain=miku552.top; Path=/; Secure; SameSite=Lax";
    }
  }

  function pageFields() {
    return {
      page_location: location.origin + location.pathname,
      page_referrer: lastPage || (document.referrer ? new URL(document.referrer).origin + "/" : ""),
      page_title: document.title
    };
  }

  function trackPage() {
    if (choice !== "allow") return;
    const page = pageFields();
    if (lastPage === page.page_location) return;
    window.gtag("set", page);
    window.gtag("event", "page_view", { ...page, send_to: id });
    lastPage = page.page_location;
  }

  function applyChoice(next) {
    choice = next;
    allow.setAttribute("aria-pressed", String(choice === "allow"));
    decline.setAttribute("aria-pressed", String(choice === "deny"));
    window[optOut] = choice !== "allow";
    clearLegacyCookies();

    if (choice !== "allow") {
      clearAnalyticsCookies();
      return;
    }

    if (!googleTag) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
      window.gtag("consent", "default", denied);
      window.gtag("consent", "update", { ...denied, analytics_storage: "granted" });
      window.gtag("set", {
        ...pageFields(),
        cookie_domain: "none",
        cookie_prefix: cookiePrefix,
        cookie_flags: "Secure;SameSite=Lax",
        cookie_expires: 180 * 24 * 60 * 60,
        cookie_update: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false
      });
      window.gtag("js", new Date());
      window.gtag("config", id, { send_page_view: false });
      googleTag = document.createElement("script");
      googleTag.async = true;
      googleTag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
      document.head.append(googleTag);
    }

    trackPage();
  }

  function hidePanel() {
    panel.hidden = true;
    render();
    opener?.focus({ preventScroll: true });
    opener = undefined;
  }

  panel.addEventListener("click", event => {
    const next = event.target.closest?.("button[data-cookie-choice]")?.dataset.cookieChoice;
    if (!next) return;
    applyChoice(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // Apply the choice to this page when storage is unavailable.
    }
    hidePanel();
  });
  close.addEventListener("click", () => {
    dismissed = true;
    hidePanel();
  });
  panel.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    close.click();
  });
  for (const trigger of triggers) {
    trigger.addEventListener("click", () => {
      opener = trigger;
      panel.hidden = false;
      render();
      panel.focus({ preventScroll: true });
    });
  }

  function applySavedChoice() {
    applyChoice(readChoice());
    panel.hidden = Boolean(choice) || dismissed;
    render();
  }

  window.addEventListener("storage", event => {
    if (event.key === storageKey || event.key === null) applySavedChoice();
  });
  window.addEventListener("pagehide", event => {
    if (event.persisted) window[optOut] = true;
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) applySavedChoice();
  });
  window.addEventListener("hashchange", render);
  document.addEventListener("analytics:page", trackPage);
  document.addEventListener("click", event => {
    if (choice === "allow" && event.target.closest?.("[data-analytics-download]")) {
      window.gtag("event", "download_click", {
        page_location: location.origin + location.pathname,
        send_to: id,
        download_channel: "github"
      });
    }
  });
  applySavedChoice();
})();
