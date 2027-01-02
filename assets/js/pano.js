/* ============================================================
   720° 全景引擎：程序化生成样板间全景，支持拖拽 / 缩放 / 热点
   ============================================================ */
(function () {
  "use strict";
  const cv = document.getElementById("panoCanvas");
  if (!cv) return;

  const ctx = cv.getContext("2d");
  const PANO_W = 3600;          // 全景图宽度（10px / 度）
  const PANO_H = 900;
  const pano = document.createElement("canvas");
  pano.width = PANO_W;
  pano.height = PANO_H;
  const p = pano.getContext("2d");


  /* ---------- 实景照片全景（镜像无缝平铺） ---------- */
  const ROOMS = [
    { name: "客厅", src: "assets/images/real/real-16.jpg" },
    { name: "厨房", src: "assets/images/real/real-04.jpg" },
    { name: "卧室", src: "assets/images/real/real-19.jpg" },
    { name: "书房", src: "assets/images/real/real-08.jpg" }
  ];
  const roomCache = {};
  let curRoom = 0;

  function paintPhoto(img) {
    p.clearRect(0, 0, PANO_W, PANO_H);
    const scale = PANO_H / img.height;
    const w = Math.max(1, Math.round(img.width * scale));
    let x = 0, flip = false;
    while (x < PANO_W) {
      p.save();
      if (flip) { p.translate(x + w, 0); p.scale(-1, 1); p.drawImage(img, 0, 0, w, PANO_H); }
      else { p.drawImage(img, x, 0, w, PANO_H); }
      p.restore();
      x += w; flip = !flip;
    }
  }

  function markRooms() {
    const btns = document.querySelectorAll(".pano-rooms button");
    btns.forEach(function (b, k) { b.classList.toggle("on", k === curRoom); });
  }

  function setRoom(k) {
    curRoom = k;
    const r = ROOMS[k];
    if (roomCache[r.src]) {
      paintPhoto(roomCache[r.src]);
      if (typeof render === "function") render();
      markRooms();
      return;
    }
    const im = new Image();
    im.onload = function () {
      roomCache[r.src] = im;
      paintPhoto(im);
      if (typeof render === "function") render();
      markRooms();
    };
    im.onerror = function () {
      drawPano();
      if (typeof render === "function") render();
      markRooms();
    };
    im.src = r.src;
  }

  function buildRoomBar() {
    const host = cv.parentNode;
    if (!host || host.querySelector(".pano-rooms")) return;
    const bar = document.createElement("div");
    bar.className = "pano-rooms";
    ROOMS.forEach(function (r, k) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = r.name;
      b.addEventListener("click", function (e) { e.stopPropagation(); setRoom(k); });
      bar.appendChild(b);
    });
    host.appendChild(bar);
  }

  /* ---------- 1. 绘制全景底图（兜底） ---------- */
  function drawPano() {
    const horizon = PANO_H * 0.58;

    // 天花板
    let g = p.createLinearGradient(0, 0, 0, horizon * 0.42);
    g.addColorStop(0, "#f7f9ff");
    g.addColorStop(1, "#e6ecf7");
    p.fillStyle = g;
    p.fillRect(0, 0, PANO_W, horizon * 0.42);

    // 墙面基色（分段，模拟四面墙）
    const walls = ["#eef3fb", "#e9eef8", "#f2eef9", "#e8f1f4"];
    const segW = PANO_W / walls.length;
    walls.forEach(function (c, i) {
      const wg = p.createLinearGradient(i * segW, 0, (i + 1) * segW, horizon);
      wg.addColorStop(0, c);
      wg.addColorStop(1, shade(c, -8));
      p.fillStyle = wg;
      p.fillRect(i * segW, horizon * 0.42, segW, horizon - horizon * 0.42);
      // 墙缝
      p.fillStyle = "rgba(255,255,255,.55)";
      p.fillRect(i * segW - 2, horizon * 0.42, 4, horizon - horizon * 0.42);
    });

    // 踢脚线
    p.fillStyle = "rgba(255,255,255,.75)";
    p.fillRect(0, horizon - 12, PANO_W, 12);

    // 地板
    g = p.createLinearGradient(0, horizon, 0, PANO_H);
    g.addColorStop(0, "#dfe6f2");
    g.addColorStop(1, "#c9d4e6");
    p.fillStyle = g;
    p.fillRect(0, horizon, PANO_W, PANO_H - horizon);
    // 地板纹理线
    p.strokeStyle = "rgba(255,255,255,.35)";
    p.lineWidth = 2;
    for (let i = 0; i < 60; i++) {
      const y = horizon + Math.pow(i / 60, 1.7) * (PANO_H - horizon);
      p.beginPath(); p.moveTo(0, y); p.lineTo(PANO_W, y); p.stroke();
    }

    // 顶部灯带
    p.fillStyle = "rgba(255,244,214,.55)";
    p.fillRect(0, horizon * 0.40, PANO_W, 8);

    // 窗户（在 90° 附近）
    drawWindow(p, deg(70), horizon);
    // 衣柜组（0° 与 200°）
    drawCabinet(p, deg(-15), horizon, 240, "#f3e7d6", "#e2d0b6");
    drawCabinet(p, deg(160), horizon, 260, "#eef2f8", "#dbe3ef");
    // 沙发（270°）
    drawSofa(p, deg(268), horizon);
    // 电视墙（200°）
    drawTVWall(p, deg(205), horizon);
    // 绿植（120°、330°）
    drawPlant(p, deg(122), horizon);
    drawPlant(p, deg(332), horizon);
    // 岛台（45°）
    drawIsland(p, deg(43), horizon);
  }

  function deg(d) { return ((d % 360) + 360) % 360 * (PANO_W / 360); }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.max(0, (n >> 16) + amt));
    const g2 = Math.min(255, Math.max(0, ((n >> 8) & 255) + amt));
    const b = Math.min(255, Math.max(0, (n & 255) + amt));
    return "rgb(" + r + "," + g2 + "," + b + ")";
  }

  function drawWindow(c, x, horizon) {
    const w = 300, h = 300, y = horizon - h - 40;
    const g = c.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, "rgba(210,232,255,.95)");
    g.addColorStop(1, "rgba(238,248,255,.7)");
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
    c.strokeStyle = "#ffffff"; c.lineWidth = 8;
    c.strokeRect(x, y, w, h);
    c.lineWidth = 5;
    c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h);
    c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke();
    // 阳光
    const s = c.createLinearGradient(x, y + h, x + w, y + h + 180);
    s.addColorStop(0, "rgba(255,246,214,.5)");
    s.addColorStop(1, "rgba(255,246,214,0)");
    c.fillStyle = s;
    c.beginPath();
    c.moveTo(x, y + h); c.lineTo(x + w, y + h);
    c.lineTo(x + w + 120, y + h + 180); c.lineTo(x - 90, y + h + 180);
    c.closePath(); c.fill();
  }

  function drawCabinet(c, x, horizon, w, face, edge) {
    const h = 300, y = horizon - h;
    const g = c.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, face); g.addColorStop(1, edge);
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
    c.strokeStyle = "#ffffff"; c.lineWidth = 6;
    c.strokeRect(x, y, w, h);
    // 分格
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h);
    c.moveTo(x, y + h * 0.34); c.lineTo(x + w, y + h * 0.34);
    c.stroke();
    // 拉手
    c.fillStyle = "#b99a6d";
    c.fillRect(x + w / 2 - 34, y + h * 0.52, 14, 4);
    c.fillRect(x + w / 2 + 20, y + h * 0.52, 14, 4);
    // 投影阴影
    const sg = c.createLinearGradient(x, y + h, x, y + h + 60);
    sg.addColorStop(0, "rgba(60,80,110,.22)");
    sg.addColorStop(1, "rgba(60,80,110,0)");
    c.fillStyle = sg;
    c.fillRect(x - 6, y + h, w + 12, 60);
  }

  function drawSofa(c, x, horizon) {
    const w = 340, h = 96, y = horizon - h;
    c.fillStyle = "#dbe4f3";
    roundRect(c, x, y, w, h, 26); c.fill();
    c.fillStyle = "#eaf0fa";
    roundRect(c, x + 10, y - 46, w - 20, 58, 22); c.fill();
    c.fillStyle = "#c9d6ea";
    roundRect(c, x + 40, y + 16, 80, 40, 12); c.fill();
    roundRect(c, x + 220, y + 16, 80, 40, 12); c.fill();
  }

  function drawTVWall(c, x, horizon) {
    const w = 380, h = 280, y = horizon - h;
    c.fillStyle = "rgba(255,255,255,.45)";
    roundRect(c, x, y, w, h, 14); c.fill();
    c.fillStyle = "#20303f";
    roundRect(c, x + 70, y + 40, 240, 140, 10); c.fill();
    c.fillStyle = "rgba(120,180,255,.28)";
    roundRect(c, x + 82, y + 52, 216, 116, 8); c.fill();
    c.fillStyle = "#efe3d2";
    roundRect(c, x + 20, y + 196, w - 40, 60, 10); c.fill();
  }

  function drawPlant(c, x, horizon) {
    c.fillStyle = "#cbd6e6";
    roundRect(c, x - 26, horizon - 54, 52, 54, 8); c.fill();
    c.strokeStyle = "#84c2a9"; c.lineWidth = 7; c.lineCap = "round";
    [[-34, -120], [4, -150], [36, -110]].forEach(function (v) {
      c.beginPath();
      c.moveTo(x, horizon - 54);
      c.quadraticCurveTo(x + v[0] * 0.6, horizon - 54 + v[1] * 0.6, x + v[0], horizon - 54 + v[1]);
      c.stroke();
    });
  }

  function drawIsland(c, x, horizon) {
    const w = 300, h = 120, y = horizon - h + 40;
    c.fillStyle = "#e9eef7";
    roundRect(c, x, y, w, h, 10); c.fill();
    c.fillStyle = "#ffffff";
    roundRect(c, x - 16, y - 14, w + 32, 20, 8); c.fill();
    c.fillStyle = "#d7e0ee";
    roundRect(c, x + 30, y + 26, w - 60, 12, 6); c.fill();
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  drawPano();
  buildRoomBar();
  setRoom(0);

  /* ---------- 2. 视图状态 ---------- */
  const state = {
    angle: 0,        // 0-360
    tilt: 0,         // -60 ~ 60 px 垂直偏移
    zoom: 1,         // 1 ~ 2.2
    auto: true,
    dragging: false,
    lastX: 0,
    lastY: 0
  };

  const HOTSPOTS = [
    { a: 345, y: 0.55, title: "通顶衣柜", desc: "柜体通顶到梁下，顶部收口条隐藏缝隙；内部三层挂衣区 + 两组抽屉。" },
    { a: 160, y: 0.52, title: "嵌入式书柜", desc: "18mm ENF 颗粒板柜体，层板承重 25kg，暗藏灯带营造层次。" },
    { a: 90, y: 0.34, title: "落地窗", desc: "双层中空玻璃 + 断桥铝，采光面最大化，纱帘暗藏于吊顶槽内。" },
    { a: 268, y: 0.62, title: "模块沙发", desc: "可自由组合的三人位，坐深 62cm，面料可拆洗。" },
    { a: 205, y: 0.5, title: "悬浮电视墙", desc: "护墙板 + 悬浮柜，底部留 15cm 灯槽，线缆全部暗埋。" },
    { a: 43, y: 0.66, title: "中岛台", desc: "岩板台面 + 双面收纳，兼顾备餐与早餐吧功能。" }
  ];

  /* ---------- 3. 渲染 ---------- */
  let W = 0, H = 0, dpr = 1;

  function resize() {
    const rect = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = rect.width;
    H = rect.height;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render();
  }

  function render() {
    if (!W) return;
    ctx.clearRect(0, 0, W, H);

    const visibleDeg = 100 / state.zoom;              // 可视角度
    const pxPerDeg = W / visibleDeg;
    const srcW = visibleDeg * (PANO_W / 360);         // 源像素宽度

    let srcX = (state.angle / 360) * PANO_W - srcW / 2;
    // 环绕取模
    srcX = ((srcX % PANO_W) + PANO_W) % PANO_W;

    const srcH = PANO_H / state.zoom;
    const maxTilt = (PANO_H - srcH) / 2;
    const srcY = Math.max(0, Math.min(PANO_H - srcH, (PANO_H - srcH) / 2 + (state.tilt / H) * srcH));

    // 分段绘制（处理环绕）
    const firstW = Math.min(srcW, PANO_W - srcX);
    const ratio = W / srcW;
    ctx.drawImage(pano, srcX, srcY, firstW, srcH, 0, 0, firstW * ratio, H);
    if (firstW < srcW) {
      const restW = srcW - firstW;
      ctx.drawImage(pano, 0, srcY, restW, srcH, firstW * ratio, 0, restW * ratio, H);
    }

    // 暗角
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, Math.max(W, H) * 0.78);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(12,22,38,.18)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    // 热点
    HOTSPOTS.forEach(function (h, i) {
      let diff = ((h.a - state.angle + 540) % 360) - 180;
      if (Math.abs(diff) > visibleDeg / 2) return;
      const x = W / 2 + diff * pxPerDeg;
      const y = H * h.y + state.tilt;
      const r = 9;
      ctx.beginPath(); ctx.arc(x, y, r + 7, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(224,54,47,.18)"; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff"; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = "#e0362f"; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = "#e0362f"; ctx.fill();
      h._x = x; h._y = y; h._i = i;
    });

    // 方位指示
    ctx.fillStyle = "rgba(255,255,255,.72)";
    ctx.fillRect(W / 2 - 1, H - 26, 2, 14);
  }

  /* ---------- 4. 交互 ---------- */
  function pointerDown(e) {
    state.dragging = true;
    state.auto = false;
    syncAutoBtn();
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
    cv.style.cursor = "grabbing";
  }
  function pointerMove(e) {
    if (!state.dragging) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    state.angle = ((state.angle - dx * (100 / state.zoom) / W) % 360 + 360) % 360;
    state.tilt = Math.max(-H * 0.16, Math.min(H * 0.16, state.tilt + dy * 0.6));
    render();
  }
  function pointerUp(e) {
    state.dragging = false;
    cv.style.cursor = "grab";
    if (Math.abs(e.clientX - state.lastX) < 3) handleClick(e);
  }

  function handleClick(e) {
    const rect = cv.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    let hit = null;
    HOTSPOTS.forEach(function (h) {
      if (h._x == null) return;
      if (Math.hypot(x - h._x, y - h._y) < 18) hit = h;
    });
    if (hit) showHotspot(hit);
  }

  const panel = document.getElementById("panoInfo");
  function showHotspot(h) {
    if (!panel) return;
    panel.innerHTML = '<span class="chip chip-blue">' + (h.title) + "</span><p class='mt-s' style='font-size:14px'>" + h.desc + "</p>";
    panel.classList.add("on");
    clearTimeout(panel._t);
    panel._t = setTimeout(function () { panel.classList.remove("on"); }, 5200);
  }

  cv.addEventListener("pointerdown", pointerDown);
  cv.addEventListener("pointermove", pointerMove);
  cv.addEventListener("pointerup", pointerUp);
  cv.addEventListener("pointercancel", function () { state.dragging = false; });
  cv.addEventListener("wheel", function (e) {
    e.preventDefault();
    state.zoom = Math.max(1, Math.min(2.2, state.zoom - e.deltaY * 0.0016));
    const slider = document.getElementById("zoomRange");
    if (slider) slider.value = String(Math.round(state.zoom * 100));
    render();
  }, { passive: false });

  /* 缩放滑杆 */
  const zoomRange = document.getElementById("zoomRange");
  if (zoomRange) {
    zoomRange.addEventListener("input", function () {
      state.zoom = parseFloat(zoomRange.value) / 100;
      render();
    });
  }

  /* 自动旋转 */
  function syncAutoBtn() {
    const b = document.getElementById("autoBtn");
    if (!b) return;
    b.textContent = state.auto ? "暂停自动旋转" : "自动旋转";
    b.classList.toggle("btn-ghost", state.auto);
  }
  const autoBtn = document.getElementById("autoBtn");
  if (autoBtn) {
    autoBtn.addEventListener("click", function () {
      state.auto = !state.auto;
      syncAutoBtn();
    });
  }

  /* 视角快捷按钮 */
  document.querySelectorAll("[data-view]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.angle = parseFloat(b.dataset.view) || 0;
      state.tilt = 0;
      state.auto = false;
      syncAutoBtn();
      render();
    });
  });

  /* 重置 */
  const resetBtn = document.getElementById("panoReset");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      state.angle = 0; state.tilt = 0; state.zoom = 1; state.auto = true;
      if (zoomRange) zoomRange.value = "100";
      syncAutoBtn();
      render();
      pbToast("视角已重置");
    });
  }

  /* 全屏 */
  const fsBtn = document.getElementById("panoFull");
  if (fsBtn) {
    fsBtn.addEventListener("click", function () {
      const box = cv.closest(".pano-box");
      if (!document.fullscreenElement) {
        (box.requestFullscreen ? box.requestFullscreen() : Promise.reject()).catch(function () {
          pbToast("当前浏览器不支持全屏", "bad");
        });
      } else {
        document.exitFullscreen();
      }
    });
  }

  /* 动画循环 */
  let last = performance.now();
  function loop(t) {
    const dt = (t - last) / 1000;
    last = t;
    if (state.auto && !state.dragging) {
      state.angle = (state.angle + dt * 6) % 360;
      render();
    }
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", resize);
  resize();
  syncAutoBtn();
  requestAnimationFrame(loop);
})();
