/* ============================================================
   客户评价：评分统计 / 提交 / 筛选 / 本地持久化
   ============================================================ */
(function () {
  "use strict";
  const listHost = document.getElementById("reviewList");
  if (!listHost) return;

  const KEY = "pb_reviews";
  const SEED = [
    { name: "李女士", area: "碧桂园 · 128㎡", score: 5, title: "通顶衣柜收口很干净", text: "柜体做到梁下，收口条把缝隙藏得很彻底，安装师傅把每块板都调平了，抽屉推拉几乎没有声音。", at: "2026-12-18", tag: "衣柜" },
    { name: "陈先生", area: "阳光城 · 96㎡", score: 5, title: "报价和结算一分不差", text: "在线测量先给了初稿，设计师上门只微调了两处；报价单逐项写清，最后结算没有多收一分钱。", at: "2026-12-12", tag: "全屋定制" },
    { name: "黄女士", area: "恒大名都 · 143㎡", score: 5, title: "720 选的门板没色差", text: "在 720 展厅里定的门板颜色，实物基本一致，孩子房的榻榻米做工也不错，边缘都做了圆角。", at: "2026-12-05", tag: "榻榻米" },
    { name: "黄先生", area: "万达公寓 · 65㎡", score: 4, title: "小户型收纳翻倍", text: "65 平做了整墙柜和玄关柜，收纳量比想象中大。唯一想改进的是安装排期能再快一点。", at: "2026-11-26", tag: "小户型" },
    { name: "韦女士", area: "锦绣花园 · 168㎡", score: 5, title: "橱柜动线设计很专业", text: "设计师按洗、切、炒的动线排了台面和插座，用起来很顺手，岩板台面也很好打理。", at: "2026-11-19", tag: "橱柜" },
    { name: "罗先生", area: "老城小区 · 75㎡", score: 4, title: "旧房翻新效果满意", text: "老房子墙面不平，师傅先做了找平再装柜，装完整体很正。工期比预期多了三天，但可以理解。", at: "2026-11-08", tag: "旧房翻新" },
    { name: "梁女士", area: "江滨新城 · 118㎡", score: 5, title: "封边细节看得出用心", text: "特意检查了封边，边缘很光滑没有毛刺，柜内也没有刺鼻味道，检测报告也给了。", at: "2026-10-30", tag: "工艺" },
    { name: "周先生", area: "城东花园 · 89㎡", score: 5, title: "售后响应很快", text: "有一扇门板合页有点松，报修第二天就上门调好了，没收费用，态度也好。", at: "2026-10-21", tag: "售后" }
  ];

  const ICON = window.PB_ICONS ? window.PB_ICONS.star : "";
  const starPath = ICON.replace(/^<svg[^>]*>|<\/svg>$/g, "");

  let reviews = [];
  let filter = "all";
  let sort = "new";

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
      reviews = saved.concat(SEED);
    } catch (e) { reviews = SEED.slice(); }
  }
  function persist() {
    try {
      const mine = reviews.filter(function (r) { return r.mine; });
      localStorage.setItem(KEY, JSON.stringify(mine));
    } catch (e) {}
  }

  function starsHTML(score, size) {
    let out = "";
    for (let i = 1; i <= 5; i++) {
      out += '<svg viewBox="0 0 24 24" style="width:' + (size || 15) + "px;height:" + (size || 15) + 'px" fill="' +
        (i <= Math.round(score) ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="1.5">' + starPath + "</svg>";
    }
    return out;
  }

  /* ---------- 统计 ---------- */
  function renderSummary() {
    const total = reviews.length;
    const sum = reviews.reduce(function (s, r) { return s + r.score; }, 0);
    const avg = total ? sum / total : 0;
    document.getElementById("avgScore").textContent = avg.toFixed(1);
    document.getElementById("avgStars").innerHTML = starsHTML(avg, 18);
    document.getElementById("totalCount").textContent = total;

    const dist = [0, 0, 0, 0, 0];
    reviews.forEach(function (r) { dist[5 - Math.round(r.score)]++; });
    document.getElementById("dist").innerHTML = dist.map(function (n, i) {
      const star = 5 - i;
      const pct = total ? Math.round((n / total) * 100) : 0;
      return '<div class="d-row"><span class="d-label">' + star + " 星</span>" +
        '<span class="d-bar"><i style="width:' + pct + '%"></i></span>' +
        '<span class="d-num">' + n + "</span></div>";
    }).join("");

    document.getElementById("satisfy").textContent = (total ? Math.round((reviews.filter(function (r) { return r.score >= 4; }).length / total) * 100) : 0) + "%";
  }

  /* ---------- 列表 ---------- */
  function renderList() {
    let list = reviews.slice();
    if (filter !== "all") list = list.filter(function (r) { return Math.round(r.score) === Number(filter); });
    if (sort === "new") list.sort(function (a, b) { return (b.at || "").localeCompare(a.at || ""); });
    else if (sort === "high") list.sort(function (a, b) { return b.score - a.score; });
    else list.sort(function (a, b) { return a.score - b.score; });

    document.getElementById("shownCount").textContent = list.length;

    const RV_PHOTOS = ["real-16.jpg", "real-19.jpg", "real-10.jpg", "real-04.jpg", "real-18.jpg", "real-08.jpg", "real-14.jpg", "real-05.jpg"];
    listHost.innerHTML = list.length ? list.map(function (r, idx) {
      const initial = (r.name || "客").slice(0, 1);
      return '<article class="glass lift g-card rv-card">' +
        '<div class="rv-thumb"><img src="assets/images/real/' + RV_PHOTOS[idx % RV_PHOTOS.length] + '" alt="" loading="lazy" decoding="async"></div>' +
        '<div class="rv-head">' +
          '<span class="rv-avatar">' + initial + "</span>" +
          "<div><b>" + r.name + "</b><p class='tiny'>" + (r.area || "浦北") + " · " + (r.at || "") + "</p></div>" +
          (r.tag ? '<span class="chip chip-blue" style="margin-left:auto">' + r.tag + "</span>" : "") +
        "</div>" +
        '<div class="stars mt-s">' + starsHTML(r.score) + "</div>" +
        '<h3 class="h-card mt-s" style="font-size:16px">' + (r.title || "客户评价") + "</h3>" +
        '<p class="mt-s">' + r.text + "</p>" +
        (r.mine ? '<p class="tiny mt-s" style="color:var(--blue-600)">· 我提交的评价</p>' : "") +
      "</article>";
    }).join("") : '<div class="glass g-card center"><p class="muted">当前筛选下还没有评价</p></div>';
  }

  /* ---------- 评分输入 ---------- */
  let myScore = 5;
  const inputStars = document.getElementById("inputStars");
  function paintInput() {
    Array.prototype.forEach.call(inputStars.children, function (b, i) {
      b.classList.toggle("on", i < myScore);
      b.setAttribute("aria-label", (i + 1) + " 星");
    });
    document.getElementById("scoreText").textContent = myScore + ".0";
  }
  if (inputStars) {
    inputStars.innerHTML = [1, 2, 3, 4, 5].map(function () {
      return '<button type="button"><svg viewBox="0 0 24 24" fill="currentColor">' + starPath + "</svg></button>";
    }).join("");
    inputStars.addEventListener("click", function (e) {
      const b = e.target.closest("button");
      if (!b) return;
      myScore = Array.prototype.indexOf.call(inputStars.children, b) + 1;
      paintInput();
    });
    inputStars.addEventListener("mouseover", function (e) {
      const b = e.target.closest("button");
      if (!b) return;
      const idx = Array.prototype.indexOf.call(inputStars.children, b);
      Array.prototype.forEach.call(inputStars.children, function (x, i) { x.classList.toggle("on", i <= idx); });
    });
    inputStars.addEventListener("mouseleave", paintInput);
    paintInput();
  }

  /* ---------- 提交 ---------- */
  const form = document.getElementById("reviewForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = form.querySelector('[name="rname"]');
      const area = form.querySelector('[name="rarea"]');
      const title = form.querySelector('[name="rtitle"]');
      const text = form.querySelector('[name="rtext"]');
      const err = form.querySelector(".err-msg");
      const honey = form.querySelector('[name="company_website"]');

      const fail = function (msg, el) {
        err.textContent = msg;
        [name, area, title, text].forEach(function (f) { f.classList.remove("err"); });
        if (el) el.classList.add("err");
      };
      if (honey && honey.value) return;
      if (!name.value.trim()) return fail("请填写您的称呼", name);
      if (!area.value.trim()) return fail("请填写小区与面积，例如「碧桂园 · 128㎡」", area);
      if (text.value.trim().length < 10) return fail("评价内容至少 10 个字，写点具体的更有参考价值", text);
      if (localStorage.getItem("pb_review_done")) {
        return fail("本浏览器已提交过评价，如需修改请联系客服", text);
      }
      err.textContent = "";

      const now = new Date();
      reviews.unshift({
        name: name.value.trim(),
        area: area.value.trim(),
        title: (title.value.trim() || "整体满意"),
        text: text.value.trim(),
        score: myScore,
        at: now.toISOString().slice(0, 10),
        tag: "新评价",
        mine: true
      });
      localStorage.setItem("pb_review_done", "1");
      renderSummary();
      renderList();
      form.reset();
      myScore = 5;
      paintInput();
      pbToast("评价已提交，感谢你的反馈");
      document.getElementById("reviewList").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ---------- 筛选与排序 ---------- */
  document.querySelectorAll("[data-filter]").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("[data-filter]").forEach(function (x) { x.classList.remove("on"); });
      b.classList.add("on");
      filter = b.dataset.filter;
      renderList();
    });
  });
  const sortSel = document.getElementById("sortSel");
  if (sortSel) sortSel.addEventListener("change", function () { sort = sortSel.value; renderList(); });

  load();
  renderSummary();
  renderList();
})();
