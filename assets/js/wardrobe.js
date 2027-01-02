/* ============================================================
   衣柜安装动画：6 步时序播放
   ============================================================ */
(function () {
  "use strict";
  const stage = document.querySelector(".wardrobe-stage");
  if (!stage) return;

  const parts = Array.from(stage.querySelectorAll(".wd-part"));
  const chips = Array.from(document.querySelectorAll("#wdSteps .step"));
  const hint = document.getElementById("wdHint");
  const playBtn = document.getElementById("wdPlay");
  const resetBtn = document.getElementById("wdReset");

  const COPY = [
    "第 1 步 · 底板找平：先放底板并用水平仪调平，整柜的基准就在这一步。",
    "第 2 步 · 立侧板与顶板：侧板与底板用三合一连接件锁紧，顶板压合固定柜体框架。",
    "第 3 步 · 加层板与竖板：按设计高度划分格位，竖板承托长层板防止下垂。",
    "第 4 步 · 装抽屉滑轨与抽面：滑轨先定孔位，再装抽面并测试顺滑度。",
    "第 5 步 · 上门板与调缝：门板先挂后调，缝隙均匀控制在 2mm 以内。",
    "第 6 步 · 五金调试与收口：拉手、阻尼、封边条逐项检查，最后做整体验收。"
  ];

  let timer = null;
  let current = -1;

  function paint(upto) {
    parts.forEach((p) => {
      const i = Number(p.dataset.step);
      p.classList.toggle("on", i <= upto);
    });
    chips.forEach((c, i) => c.classList.toggle("on", i === upto));
    if (hint && upto >= 0) hint.textContent = COPY[upto];
    const hud = stage.querySelector(".wd-count");
    const bar = stage.querySelector(".wd-bar b");
    if (hud) hud.textContent = "第 " + (upto + 1) + " / " + parts.length + " 步";
    if (bar) bar.style.width = Math.round(((upto + 1) / parts.length) * 100) + "%";
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  function play() {
    stop();
    current = -1;
    paint(-1);
    timer = setInterval(() => {
      current++;
      if (current >= parts.length) { stop(); current = parts.length - 1; paint(current); return; }
      paint(current);
    }, 900);
  }

  function reset() {
    stop();
    current = 0;
    paint(0);

  let autoPlayed = false;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !autoPlayed) { autoPlayed = true; setTimeout(play, 400); }
      });
    }, { threshold: 0.45 }).observe(stage);
  }
    if (hint) hint.textContent = "点击「播放安装动画」逐步查看安装过程";
  }

  paint(0);

  if (playBtn) playBtn.addEventListener("click", play);
  if (resetBtn) resetBtn.addEventListener("click", reset);
  chips.forEach((c) =>
    c.addEventListener("click", () => {
      stop();
      current = Number(c.dataset.i);
      paint(current);
    })
  );

  // 进入视口自动播放一次
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { play(); io.disconnect(); }
        });
      },
      { threshold: 0.45 }
    );
    const host = stage.closest("section");
    if (host) io.observe(host);
  }
})();


/* ============================================================
   视频槽位：若 assets/media/wardrobe-install.mp4 存在，
   自动替换 SVG 拆解动画（柜柜导出视频专用入口）
   ============================================================ */
(function videoSlot() {
  "use strict";
  var stage = document.querySelector(".wardrobe-stage");
  if (!stage) return;
  fetch("assets/media/manifest.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (m) {
      if (!m || !m.wardrobeVideo) return;
      var src = m.src || "assets/media/wardrobe-install.mp4";
      var v = document.createElement("video");
      v.className = "wd-video";
      v.src = src;
      v.muted = true;
      v.loop = true;
      v.autoplay = true;
      v.controls = true;
      v.playsInline = true;
      v.setAttribute("playsinline", "");
      v.setAttribute("aria-label", "衣柜安装实拍演示视频");
      var svg = stage.querySelector(".wardrobe-svg");
      if (svg) svg.remove();
      stage.appendChild(v);
      var p = document.getElementById("wdPlay");
      var r2 = document.getElementById("wdReset");
      if (p) p.style.display = "none";
      if (r2) r2.style.display = "none";
      var hint = document.getElementById("wdHint");
      if (hint) hint.textContent = "柜柜导出的安装实拍演示 · 可暂停查看细节";
    })
    .catch(function () {});
})();
