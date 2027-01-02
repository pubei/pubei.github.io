/* ============================================================
   公共脚本：导航 / 滚动动画 / 提示 / 表单校验 / 数字滚动
   ============================================================ */
(function () {
  "use strict";

  /* ---------- 图标 ---------- */
  const ICONS = {
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    bad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5L2.6 9.4l6.5-.9z"/></svg>'
  };
  window.PB_ICONS = ICONS;

  /* ---------- 提示 ---------- */
  function toast(message, type) {
    let host = document.querySelector(".toast-host");
    if (!host) {
      host = document.createElement("div");
      host.className = "toast-host";
      document.body.appendChild(host);
    }
    const ok = type !== "bad";
    const el = document.createElement("div");
    el.className = "toast " + (ok ? "ok" : "bad");
    el.innerHTML = '<span class="ti">' + (ok ? ICONS.ok : ICONS.bad) + "</span><span>" + message + "</span>";
    host.appendChild(el);
    setTimeout(() => {
      el.classList.add("out");
      setTimeout(() => el.remove(), 420);
    }, 3200);
  }
  window.pbToast = toast;

  /* ---------- 手机号校验（11 位国内手机号） ---------- */
  function isPhone(v) {
    return /^1[3-9]\d{9}$/.test(String(v || "").replace(/[\s-]/g, ""));
  }
  window.pbIsPhone = isPhone;

  /* ---------- 页头滚动 + 移动导航 ---------- */
  const head = document.querySelector(".site-head");
  const onScroll = () => {
    if (head) head.classList.toggle("scrolled", window.scrollY > 12);
    const top = document.querySelector(".scroll-top");
    if (top) top.classList.toggle("on", window.scrollY > 620);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", document.body.classList.contains("nav-open") ? "true" : "false");
    });
    document.querySelectorAll(".nav a").forEach((a) =>
      a.addEventListener("click", () => document.body.classList.remove("nav-open"))
    );
  }

  /* ---------- 当前页高亮 ---------- */
  (function markActive() {
    const path = location.pathname.replace(/\/$/, "/index.html").split("/").pop() || "index.html";
    document.querySelectorAll(".nav a[href]").forEach((a) => {
      const href = a.getAttribute("href").split("/").pop();
      if (href && href === path) a.classList.add("active");
    });
  })();

  /* ---------- 滚动揭示 ---------- */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (revealEls.length) {
    if (!("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("in"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              io.unobserve(e.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      revealEls.forEach((el) => io.observe(el));
    }
  }

  /* ---------- 数字滚动 ---------- */
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target;
          const target = parseFloat(el.dataset.count);
          const dec = (el.dataset.dec | 0);
          const suffix = el.dataset.suffix || "";
          const dur = 1400;
          const t0 = performance.now();
          const tick = (t) => {
            const p = Math.min(1, (t - t0) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            const v = target * eased;
            el.textContent = (dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-US")) + suffix;
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          cio.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((el) => cio.observe(el));
  }

  /* ---------- 按钮水波纹 ---------- */
  document.addEventListener("pointerdown", (e) => {
    const btn = e.target.closest(".btn");
    if (!btn || btn.disabled) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const span = document.createElement("span");
    span.className = "ripple";
    span.style.width = span.style.height = size + "px";
    span.style.left = e.clientX - rect.left - size / 2 + "px";
    span.style.top = e.clientY - rect.top - size / 2 + "px";
    btn.appendChild(span);
    setTimeout(() => span.remove(), 640);
  });

  /* ---------- 回到顶部 ---------- */
  document.querySelectorAll(".scroll-top").forEach((el) =>
    el.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }))
  );

  /* ---------- 年份 ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- 折叠面板 ---------- */
  document.querySelectorAll("[data-acc] .acc-item").forEach((item) => {
    const q = item.querySelector(".acc-q");
    if (!q) return;
    q.addEventListener("click", () => {
      const open = item.classList.contains("open");
      item.parentElement.querySelectorAll(".acc-item").forEach((i) => i.classList.remove("open"));
      if (!open) item.classList.add("open");
    });
  });

  /* ---------- 预约表单（通用） ---------- */
  const bookForm = document.querySelector("[data-book-form]");
  if (bookForm) {
    bookForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = bookForm.querySelector('[name="name"]');
      const phone = bookForm.querySelector('[name="phone"]');
      const errBox = bookForm.querySelector(".err-msg");
      const setErr = (msg, field) => {
        if (errBox) errBox.textContent = msg;
        [name, phone].forEach((f) => f && f.classList.remove("err"));
        if (field) field.classList.add("err");
      };
      if (!name.value.trim()) return setErr("请填写您的称呼", name);
      if (!isPhone(phone.value)) return setErr("请填写 11 位手机号", phone);
      // 反垃圾：蜜罐字段被填写则静默丢弃
      const honey = bookForm.querySelector('[name="company_website"]');
      if (honey && honey.value) return;
      setErr("");
      const data = Object.fromEntries(new FormData(bookForm).entries());
      delete data.company_website;
      const list = JSON.parse(localStorage.getItem("pb_bookings") || "[]");
      list.unshift({ ...data, at: new Date().toISOString() });
      localStorage.setItem("pb_bookings", JSON.stringify(list.slice(0, 30)));
      bookForm.reset();
      toast("预约已提交，我们将在 2 小时内与您联系");
    });
  }


  /* ---------- 深色模式 ---------- */
  (function theme() {
    var KEY = "pb_theme";
    var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M21 12.8A8.5 8.5 0 1111.2 3a6.6 6.6 0 009.8 9.8z"/></svg>';
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    var prefers = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    var current = saved || (prefers ? "dark" : "light");
    function apply(t) {
      document.documentElement.setAttribute("data-theme", t);
      var b = document.querySelector(".theme-toggle");
      if (b) {
        b.innerHTML = t === "dark" ? SUN : MOON;
        b.setAttribute("aria-label", t === "dark" ? "切换到浅色模式" : "切换到深色模式");
      }
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", t === "dark" ? "#0c0f14" : "#f7f8fa");
    }
    apply(current);
    var bar = document.querySelector(".site-head .bar");
    if (!bar) return;
    var btn = document.createElement("button");
    btn.className = "theme-toggle";
    btn.type = "button";
    var anchor = bar.querySelector(".nav-toggle");
    if (anchor) bar.insertBefore(btn, anchor); else bar.appendChild(btn);
    apply(current);
    btn.addEventListener("click", function () {
      current = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      apply(current);
      try { localStorage.setItem(KEY, current); } catch (e) {}
    });
  })();


  /* ---------- 滚动叙事：吸顶舞台分步切换 ---------- */
  (function story() {
    var sec = document.getElementById("story");
    if (!sec) return;
    var steps = [].slice.call(sec.querySelectorAll(".story-step"));
    var scenes = [].slice.call(sec.querySelectorAll(".scene"));
    var bar = sec.querySelector(".stage-bar i");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var narrow = window.innerWidth <= 860;
    if (reduce) {
      steps.forEach(function (s) { s.classList.add("on"); });
      scenes.forEach(function (s, k) { if (k === 0) s.classList.add("on"); });
      if (bar) bar.style.width = "100%";
      return;
    }
    var current = -1, ticking = false;
    function update() {
      ticking = false;
      if (window.innerWidth <= 860) {
        if (current !== 0) {
          steps.forEach(function (s, k) { s.classList.toggle("on", k === 0); });
          scenes.forEach(function (s, k) { s.classList.toggle("on", k === 0); });
          current = 0;
        }
        return;
      }
      var rect = sec.getBoundingClientRect();
      var total = sec.offsetHeight - window.innerHeight;
      var p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      var idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
      if (idx !== current) {
        current = idx;
        steps.forEach(function (s, k) { s.classList.toggle("on", k === idx); });
        scenes.forEach(function (s, k) { s.classList.toggle("on", k === idx); });
      }
      if (bar) bar.style.width = (p * 100).toFixed(1) + "%";
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  })();


  /* ---------- 页面转场（无原生 View Transitions 时的淡出兜底） ---------- */
  (function pageTransition() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.CSS && CSS.supports && CSS.supports("view-transition-name: root")) return;
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest ? e.target.closest("a") : null;
      if (!a) return;
      var href = a.getAttribute("href");
      if (!href || /^(#|https?:|mailto:|tel:|javascript:)/i.test(href)) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      if (href.indexOf("#") > -1) return;
      e.preventDefault();
      document.documentElement.classList.add("leaving");
      window.setTimeout(function () { window.location.href = a.href; }, 165);
    }, true);
    window.addEventListener("pageshow", function () {
      document.documentElement.classList.remove("leaving");
    });
  })();

  /* ---------- 站点小工具：读取 URL 参数 ---------- */
  window.pbParam = (k) => new URLSearchParams(location.search).get(k);
})();


/* ---------- PWA：注册 Service Worker ---------- */
if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  });
}
