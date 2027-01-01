/* Lo-fi 畫面共用的互動（prepare_version.py 複製進每一版，不要在畫面頁裡改）。用法見 screen-rules.md。
 *
 * - data-go="SCR-002.html"：按了換頁。網址上的走查參數（persona、width）會帶著走
 * - App.go("SCR-002.html?flash=sent")：在頁面自己的程式裡換頁（例如表單檢查通過後）
 * - data-show-if="flash=sent"：網址帶這個參數時才顯示（換頁後才出現的訊息）
 * - data-state="查無資料"：畫面的一種狀態。頁面上有兩種以上狀態時，左下角出現「情境」切換；
 *   網址帶 ?state=查無資料 時直接顯示那一種
 * - App.show(元素或選擇器)／App.hide(…)：顯示或隱藏
 * - App.check(表單)：檢查 data-required 的欄位，沒填的欄位加 .bad、顯示它的 .field-msg；回傳全部填了沒有
 */
(function () {
  const App = window.App = {};
  const KEEP = ["persona", "width"];
  const $ = s => (typeof s === "string" ? document.querySelector(s) : s);

  App.go = function (href) {
    const u = new URL(href, location.href);
    const q = new URLSearchParams(location.search);
    KEEP.forEach(k => { if (q.has(k) && !u.searchParams.has(k)) u.searchParams.set(k, q.get(k)); });
    location.href = u.href;
  };
  App.show = function (s) { const el = $(s); if (el) el.hidden = false; return el; };
  App.hide = function (s) { const el = $(s); if (el) el.hidden = true; return el; };

  App.check = function (form) {
    form = $(form);
    let ok = true;
    form.querySelectorAll("[data-required]").forEach(input => {
      const v = input.type === "checkbox" ? input.checked : String(input.value || "").trim();
      const field = input.closest(".field");
      const msg = field && field.querySelector(".field-msg");
      if (field) field.classList.toggle("bad", !v);
      if (msg) msg.hidden = !!v;
      if (!v) ok = false;
    });
    return ok;
  };

  // ---------- 換頁 ----------
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-go]");
    if (!b || b.disabled || b.getAttribute("aria-disabled") === "true") return;
    e.preventDefault();
    App.go(b.getAttribute("data-go"));
  });

  function boot() {
    const q = new URLSearchParams(location.search);

    // ---------- 換頁後才出現的訊息 ----------
    document.querySelectorAll("[data-show-if]").forEach(el => {
      const [k, v] = el.getAttribute("data-show-if").split("=");
      el.hidden = q.get(k) !== v;
    });

    // ---------- 狀態切換 ----------
    const names = [];
    document.querySelectorAll("[data-state]").forEach(el => {
      const n = el.getAttribute("data-state");
      if (!names.includes(n)) names.push(n);
    });
    if (names.length < 2) return;
    App.state = function (name) {
      document.querySelectorAll("[data-state]").forEach(el => { el.hidden = el.getAttribute("data-state") !== name; });
      if (sel) sel.value = name;
    };
    const box = document.createElement("div");
    box.className = "state-switch";
    box.innerHTML = "<span>情境</span>";
    const sel = document.createElement("select");
    names.forEach(n => { const o = document.createElement("option"); o.value = o.textContent = n; sel.appendChild(o); });
    sel.addEventListener("change", () => App.state(sel.value));
    box.appendChild(sel);
    document.body.appendChild(box);
    const first = names.includes(q.get("state")) ? q.get("state") : (names.includes("初始") ? "初始" : names[0]);
    App.state(first);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
